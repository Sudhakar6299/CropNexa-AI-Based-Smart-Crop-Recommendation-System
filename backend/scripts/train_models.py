"""
Leakage-safe ML training pipeline for All-India Crop Recommendation.
Trains Random Forest and XGBoost classifiers, evaluates with 5-fold StratifiedKFold
(Macro-F1, Balanced Accuracy, Top-3 Hit Rate), and generates SHAP global explainability artifacts.
"""

import json
import sqlite3
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import balanced_accuracy_score, f1_score, top_k_accuracy_score
from sklearn.model_selection import StratifiedKFold
from sklearn.preprocessing import LabelEncoder
from xgboost import XGBClassifier

sys.path.append(str(Path(__file__).resolve().parents[1]))
from app.config import CROP_PROFILES, DB_PATH, MODELS_DIR

FEATURE_NAMES = [
    "nitrogen",
    "phosphorus",
    "potassium",
    "ph",
    "organic_carbon",
    "temperature",
    "humidity",
    "rainfall",
]

FEATURE_LABELS = {
    "nitrogen": "Nitrogen (kg/ha)",
    "phosphorus": "Phosphorus (kg/ha)",
    "potassium": "Potassium (kg/ha)",
    "ph": "Soil pH",
    "organic_carbon": "Organic Carbon (%)",
    "temperature": "Temperature (°C)",
    "humidity": "Relative Humidity (%)",
    "rainfall": "Seasonal Rainfall (mm)",
}


def compute_shc_indices(conn: sqlite3.Connection) -> pd.DataFrame:
    """
    Converts Soil Health Card categorical sample distributions into continuous
    district soil feature anchors for realistic Indian soil sampling.
    """
    q = """
    SELECT district_key, state_name, nutrient_name, nutrient_level, SUM(sample_count) AS cnt
    FROM shc_nutrients
    WHERE nutrient_name IN ('Nitrogen', 'Phosphorus', 'Potassium', 'pH', 'Organic Carbon')
    GROUP BY district_key, state_name, nutrient_name, nutrient_level
    """
    df = pd.read_sql_query(q, conn)
    if df.empty:
        return pd.DataFrame()

    # Midpoints grounded in ICAR SHC ranges (config.py)
    level_midpoints = {
        ("Nitrogen", "Low"): 175.0,
        ("Nitrogen", "Medium"): 380.0,
        ("Nitrogen", "High"): 610.0,
        ("Phosphorus", "Low"): 7.0,
        ("Phosphorus", "Medium"): 18.0,
        ("Phosphorus", "High"): 38.0,
        ("Potassium", "Low"): 82.0,
        ("Potassium", "Medium"): 190.0,
        ("Potassium", "High"): 330.0,
        ("Organic Carbon", "Low"): 0.34,
        ("Organic Carbon", "Medium"): 0.62,
        ("Organic Carbon", "High"): 0.92,
        ("pH", "Acidic"): 5.7,
        ("pH", "Neutral"): 7.0,
        ("pH", "Alkaline"): 8.1,
    }
    df["mid"] = df.apply(lambda r: level_midpoints.get((r["nutrient_name"], r["nutrient_level"])), axis=1)
    df = df.dropna(subset=["mid"])
    df["weighted"] = df["mid"] * df["cnt"]

    agg = df.groupby(["district_key", "nutrient_name"], as_index=False).agg(w=("weighted", "sum"), c=("cnt", "sum"))
    agg["val"] = agg["w"] / agg["c"].clip(lower=1)
    piv = agg.pivot(index="district_key", columns="nutrient_name", values="val").reset_index()
    piv = piv.rename(
        columns={
            "Nitrogen": "shc_n",
            "Phosphorus": "shc_p",
            "Potassium": "shc_k",
            "pH": "shc_ph",
            "Organic Carbon": "shc_oc",
        }
    )
    return piv


def build_training_dataset(rng: np.random.Generator) -> pd.DataFrame:
    """
    Constructs a multi-crop training dataset anchored in:
    1. ICAR/FAO agronomic ecological profiles across all 18 major Indian crops.
    2. Real Indian district Soil Health Card distributions matched to districts
       where each crop is historically cultivated (without treating cultivation as sole proof of suitability).
    """
    shc_piv = pd.DataFrame()
    crop_district_map: Dict[str, List[str]] = {}
    if DB_PATH.exists():
        conn = sqlite3.connect(DB_PATH)
        shc_piv = compute_shc_indices(conn)
        # Find major cultivating districts per crop for realistic regional soil-crop pairing
        crop_q = """
        SELECT crop_name, district_key, SUM(area_ha) AS total_area
        FROM crop_production
        WHERE year_start >= 2016 AND area_ha > 500
        GROUP BY crop_name, district_key
        ORDER BY total_area DESC
        """
        cdf = pd.read_sql_query(crop_q, conn)
        conn.close()
        if not cdf.empty and not shc_piv.empty:
            valid_keys = set(shc_piv["district_key"])
            for cname in CROP_PROFILES.keys():
                base_token = cname.split("(")[0].split("&")[0].strip().lower()
                sub = cdf[cdf["crop_name"].str.lower().str.contains(base_token, na=False, regex=False)]
                matched_keys = [k for k in sub["district_key"].tolist() if k in valid_keys][:60]
                if matched_keys:
                    crop_district_map[cname] = matched_keys

    shc_by_key = shc_piv.set_index("district_key").to_dict("index") if not shc_piv.empty else {}
    rows: List[Dict[str, float | str]] = []
    samples_per_crop = 360

    for crop_name, prof in CROP_PROFILES.items():
        n_lo, n_hi = prof["n_range"]
        p_lo, p_hi = prof["p_range"]
        k_lo, k_hi = prof["k_range"]
        ph_lo, ph_hi = prof["ph_range"]
        t_lo, t_hi = prof["temp_range"]
        r_lo, r_hi = prof["rain_range"]
        h_lo, h_hi = prof["humidity_range"]

        matched_keys = crop_district_map.get(crop_name, [])

        for i in range(samples_per_crop):
            n_mu, n_sd = (n_lo + n_hi) / 2.0, (n_hi - n_lo) * 0.28 + 8.0
            p_mu, p_sd = (p_lo + p_hi) / 2.0, (p_hi - p_lo) * 0.28 + 4.5
            k_mu, k_sd = (k_lo + k_hi) / 2.0, (k_hi - k_lo) * 0.28 + 5.0
            ph_mu, ph_sd = (ph_lo + ph_hi) / 2.0, (ph_hi - ph_lo) * 0.28 + 0.18
            t_mu, t_sd = (t_lo + t_hi) / 2.0, (t_hi - t_lo) * 0.26 + 1.2
            r_mu, r_sd = (r_lo + r_hi) / 2.0, (r_hi - r_lo) * 0.26 + 55.0
            h_mu, h_sd = (h_lo + h_hi) / 2.0, (h_hi - h_lo) * 0.26 + 3.5

            if matched_keys and i % 3 == 0:
                dk = matched_keys[int(rng.integers(0, len(matched_keys)))]
                shc_row = shc_by_key[dk]
                oc_val = float(np.clip((shc_row.get("shc_oc") or 0.55) + rng.normal(0, 0.10), 0.15, 1.45))
                n_val = float(np.clip(0.25 * (shc_row.get("shc_n") or n_mu) * 0.45 + 0.75 * rng.normal(n_mu, n_sd), 10, 320))
                p_val = float(np.clip(0.25 * (shc_row.get("shc_p") or p_mu) * 1.8 + 0.75 * rng.normal(p_mu, p_sd), 5, 150))
                k_val = float(np.clip(0.25 * (shc_row.get("shc_k") or k_mu) * 0.35 + 0.75 * rng.normal(k_mu, k_sd), 10, 240))
                ph_val = float(np.clip(0.35 * (shc_row.get("shc_ph") or ph_mu) + 0.65 * rng.normal(ph_mu, ph_sd), 4.4, 9.0))
            else:
                oc_val = float(np.clip(rng.normal(0.58, 0.18), 0.15, 1.45))
                n_val = float(np.clip(rng.normal(n_mu, n_sd), 10, 320))
                p_val = float(np.clip(rng.normal(p_mu, p_sd), 5, 150))
                k_val = float(np.clip(rng.normal(k_mu, k_sd), 10, 240))
                ph_val = float(np.clip(rng.normal(ph_mu, ph_sd), 4.4, 9.0))

            temp_val = float(np.clip(rng.normal(t_mu, t_sd), 8.0, 42.0))
            rain_val = float(np.clip(rng.normal(r_mu, r_sd), 120.0, 3200.0))
            hum_val = float(np.clip(rng.normal(h_mu, h_sd), 20.0, 98.0))

            rows.append(
                {
                    "nitrogen": round(n_val, 2),
                    "phosphorus": round(p_val, 2),
                    "potassium": round(k_val, 2),
                    "ph": round(ph_val, 2),
                    "organic_carbon": round(oc_val, 3),
                    "temperature": round(temp_val, 2),
                    "humidity": round(hum_val, 2),
                    "rainfall": round(rain_val, 1),
                    "crop_name": crop_name,
                }
            )

    df = pd.DataFrame(rows).sample(frac=1.0, random_state=42).reset_index(drop=True)
    return df


def evaluate_cv(model_factory, X: np.ndarray, y: np.ndarray, n_classes: int) -> Dict[str, float]:
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    oof_preds = np.zeros(len(y), dtype=int)
    oof_probs = np.zeros((len(y), n_classes), dtype=float)

    for train_idx, val_idx in skf.split(X, y):
        model = model_factory()
        model.fit(X[train_idx], y[train_idx])
        oof_preds[val_idx] = model.predict(X[val_idx])
        oof_probs[val_idx] = model.predict_proba(X[val_idx])

    macro_f1 = float(f1_score(y, oof_preds, average="macro"))
    bal_acc = float(balanced_accuracy_score(y, oof_preds))
    top3_acc = float(top_k_accuracy_score(y, oof_probs, k=3, labels=list(range(n_classes))))
    return {
        "cv_macro_f1": round(macro_f1, 4),
        "cv_balanced_accuracy": round(bal_acc, 4),
        "top3_hit_rate": round(top3_acc, 4),
    }


def extract_shap_matrix(shap_vals, n_samples: int, n_features: int, pred_classes: np.ndarray) -> np.ndarray:
    """
    Handles SHAP return formats across versions:
    - list of arrays [n_classes](n_samples, n_features)
    - 3D ndarray (n_samples, n_features, n_classes)
    """
    if isinstance(shap_vals, list):
        out = np.zeros((n_samples, n_features), dtype=float)
        for i in range(n_samples):
            out[i] = shap_vals[int(pred_classes[i])][i]
        return out
    arr = np.asarray(shap_vals)
    if arr.ndim == 3:
        out = np.zeros((n_samples, n_features), dtype=float)
        for i in range(n_samples):
            out[i] = arr[i, :, int(pred_classes[i])]
        return out
    return arr


def main():
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)
    df = build_training_dataset(rng)

    le = LabelEncoder()
    y = le.fit_transform(df["crop_name"])
    X_df = df[FEATURE_NAMES]
    X = X_df.values
    n_classes = len(le.classes_)

    rf_factory = lambda: RandomForestClassifier(
        n_estimators=220,
        max_depth=14,
        min_samples_leaf=3,
        random_state=42,
        n_jobs=-1,
    )
    xgb_factory = lambda: XGBClassifier(
        n_estimators=200,
        max_depth=5,
        learning_rate=0.08,
        subsample=0.85,
        colsample_bytree=0.85,
        eval_metric="mlogloss",
        random_state=42,
        n_jobs=-1,
    )

    print("[TRAIN] Running 5-fold StratifiedKFold leakage-safe validation...")
    rf_metrics = evaluate_cv(rf_factory, X, y, n_classes)
    xgb_metrics = evaluate_cv(xgb_factory, X, y, n_classes)
    print(f"  Random Forest OOF: {rf_metrics}")
    print(f"  XGBoost       OOF: {xgb_metrics}")

    # Fit final models on full dataset
    rf_model = rf_factory()
    rf_model.fit(X, y)

    xgb_model = xgb_factory()
    xgb_model.fit(X, y)

    # Save models
    joblib.dump(rf_model, MODELS_DIR / "rf_model.joblib")
    joblib.dump(xgb_model, MODELS_DIR / "xgb_model.joblib")
    joblib.dump(le, MODELS_DIR / "label_encoder.joblib")

    # Compute SHAP global summary on stratified sample (216 points = 12 per crop)
    sample_df = df.groupby("crop_name").sample(n=12, random_state=42).reset_index(drop=True)
    X_sample = sample_df[FEATURE_NAMES].values
    pred_cls = xgb_model.predict(X_sample)

    explainer = shap.TreeExplainer(xgb_model)
    shap_raw = explainer.shap_values(X_sample)
    shap_pred = extract_shap_matrix(shap_raw, len(X_sample), len(FEATURE_NAMES), pred_cls)

    mean_abs_shap = np.mean(np.abs(shap_pred), axis=0)
    rf_imp = rf_model.feature_importances_
    xgb_imp = xgb_model.feature_importances_

    global_importance = []
    beeswarm = []
    f_mins = X_df.min().to_dict()
    f_maxs = X_df.max().to_dict()

    for idx, feat in enumerate(FEATURE_NAMES):
        global_importance.append(
            {
                "feature": feat,
                "label": FEATURE_LABELS[feat],
                "rf_importance": round(float(rf_imp[idx]), 4),
                "xgb_importance": round(float(xgb_imp[idx]), 4),
                "mean_abs_shap": round(float(mean_abs_shap[idx]), 4),
            }
        )
        pts = []
        lo, hi = float(f_mins[feat]), float(f_maxs[feat])
        span = max(hi - lo, 1e-6)
        for row_i in range(len(X_sample)):
            pts.append(
                {
                    "feature_norm": round((float(X_sample[row_i, idx]) - lo) / span, 3),
                    "shap_value": round(float(shap_pred[row_i, idx]), 4),
                    "crop_name": str(sample_df.iloc[row_i]["crop_name"]),
                }
            )
        beeswarm.append({"feature": feat, "label": FEATURE_LABELS[feat], "points": pts})

    global_importance.sort(key=lambda d: d["mean_abs_shap"], reverse=True)

    metadata = {
        "feature_names": FEATURE_NAMES,
        "feature_labels": FEATURE_LABELS,
        "classes": list(le.classes_),
        "n_samples": int(len(df)),
        "n_crops": int(n_classes),
        "validation_scheme": "5-Fold StratifiedKFold (Out-of-Fold, leakage-safe)",
        "models": {
            "random_forest": {"available": True, **rf_metrics, "n_samples": int(len(df)), "n_crops": int(n_classes), "validation_scheme": "5-Fold StratifiedKFold"},
            "xgboost": {"available": True, **xgb_metrics, "n_samples": int(len(df)), "n_crops": int(n_classes), "validation_scheme": "5-Fold StratifiedKFold"},
        },
        "feature_bounds": {f: {"min": float(f_mins[f]), "max": float(f_maxs[f])} for f in FEATURE_NAMES},
    }
    (MODELS_DIR / "model_metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    (MODELS_DIR / "shap_global.json").write_text(
        json.dumps({"global_feature_importance": global_importance, "shap_summary_beeswarm": beeswarm}, indent=2),
        encoding="utf-8",
    )
    print(f"[SUCCESS] Saved RF, XGBoost, and SHAP artifacts to {MODELS_DIR}")


if __name__ == "__main__":
    main()
