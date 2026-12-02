"""
Machine Learning & SHAP Explainability Inference Service.
Supports Random Forest, XGBoost, and Ensemble probabilities alongside transparent
agronomic suitability scoring (Soil, Weather, Water) and per-crop SHAP explanations.
"""

import json
import re
from functools import lru_cache
from typing import Any, Dict, List, Optional

import joblib
import numpy as np
import shap

from ..config import CROP_PROFILES, MODELS_DIR
from ..schemas import RecommendationRequest
from .data_loader import extract_soil_vector, get_soil_summary
from .water_service import compute_water_intelligence
from .weather_service import get_weather_for_location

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

FEATURE_META = {
    "nitrogen": ("Nitrogen", "kg/ha"),
    "phosphorus": ("Phosphorus", "kg/ha"),
    "potassium": ("Potassium", "kg/ha"),
    "ph": ("Soil pH", "pH"),
    "organic_carbon": ("Organic Carbon", "%"),
    "temperature": ("Temperature", "°C"),
    "humidity": ("Humidity", "%"),
    "rainfall": ("Rainfall", "mm"),
}


def _slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")


@lru_cache(maxsize=1)
def load_ml_bundle() -> Dict[str, Any]:
    rf = joblib.load(MODELS_DIR / "rf_model.joblib")
    xgb = joblib.load(MODELS_DIR / "xgb_model.joblib")
    le = joblib.load(MODELS_DIR / "label_encoder.joblib")
    meta = json.loads((MODELS_DIR / "model_metadata.json").read_text(encoding="utf-8"))
    shap_global = json.loads((MODELS_DIR / "shap_global.json").read_text(encoding="utf-8"))
    rf_explainer = shap.TreeExplainer(rf)
    xgb_explainer = shap.TreeExplainer(xgb)
    return {
        "rf": rf,
        "xgb": xgb,
        "le": le,
        "meta": meta,
        "shap_global": shap_global,
        "rf_explainer": rf_explainer,
        "xgb_explainer": xgb_explainer,
    }


def _range_score(val: float, lo: float, hi: float, pad: float) -> float:
    """Scores 100 inside [lo, hi] and decays smoothly outside with tolerance pad."""
    if lo <= val <= hi:
        return 100.0
    dist = (lo - val) if val < lo else (val - hi)
    return max(5.0, round(100.0 * float(np.exp(-((dist / max(pad, 1e-3)) ** 2))), 1))


def compute_agronomic_suitability(
    crop_name: str,
    x_vec: Dict[str, float],
    water_avail_mm: float,
    season: str,
) -> Dict[str, float]:
    prof = CROP_PROFILES[crop_name]
    # Note: SHC N/P/K are ambient soil levels whereas crop ranges are agronomic responsiveness
    # Scale SHC ambient soil levels softly so agricultural suitability remains grounded
    s_n = _range_score(x_vec["nitrogen"], prof["n_range"][0] * 0.7, prof["n_range"][1] * 1.4, 90.0)
    s_p = _range_score(x_vec["phosphorus"], prof["p_range"][0] * 0.4, prof["p_range"][1] * 1.3, 25.0)
    s_k = _range_score(x_vec["potassium"], prof["k_range"][0] * 0.6, prof["k_range"][1] * 1.6, 85.0)
    s_ph = _range_score(x_vec["ph"], prof["ph_range"][0], prof["ph_range"][1], 1.1)
    soil_suit = round(0.25 * s_n + 0.25 * s_p + 0.20 * s_k + 0.30 * s_ph, 1)

    w_t = _range_score(x_vec["temperature"], prof["temp_range"][0], prof["temp_range"][1], 6.5)
    w_r = _range_score(x_vec["rainfall"], prof["rain_range"][0], prof["rain_range"][1], 450.0)
    w_h = _range_score(x_vec["humidity"], prof["humidity_range"][0], prof["humidity_range"][1], 18.0)
    season_bonus = 1.0 if (season in prof["seasons"] or season == "Whole Year" or "Whole Year" in prof["seasons"]) else 0.78
    weather_suit = round(season_bonus * (0.40 * w_t + 0.35 * w_r + 0.25 * w_h), 1)

    water_req = float(prof["water_req_mm"])
    water_suit = round(min(100.0, (water_avail_mm / max(water_req, 1.0)) * 100.0), 1)

    overall = round(0.35 * soil_suit + 0.35 * weather_suit + 0.30 * water_suit, 1)
    return {
        "soil_suitability_pct": soil_suit,
        "weather_suitability_pct": weather_suit,
        "water_suitability_pct": water_suit,
        "suitability_score_pct": overall,
    }


def _extract_class_shap(shap_vals, class_idx: int, n_features: int) -> np.ndarray:
    if isinstance(shap_vals, list):
        return np.asarray(shap_vals[class_idx][0], dtype=float)
    arr = np.asarray(shap_vals, dtype=float)
    if arr.ndim == 3:
        return arr[0, :, class_idx]
    if arr.ndim == 2:
        return arr[0]
    return np.zeros(n_features, dtype=float)


def recommend_crops(req: RecommendationRequest) -> Dict[str, Any]:
    bundle = load_ml_bundle()
    rf = bundle["rf"]
    xgb = bundle["xgb"]
    le = bundle["le"]

    # 1. Resolve soil defaults from authentic SHC data unless user overrode
    soil_summary = get_soil_summary(req.state_name, req.district_name)
    soil_vec, soil_sources = extract_soil_vector(soil_summary)

    # 2. Resolve weather defaults from NASA POWER unless user overrode
    weather = get_weather_for_location(req.state_name, req.district_name, days=365)
    w_sum = weather.get("summary", {})

    temp_val = req.temperature if req.temperature is not None else (w_sum.get("avg_temp_c") or 26.5)
    hum_val = req.humidity if req.humidity is not None else (w_sum.get("avg_humidity_pct") or 65.0)
    rain_val = req.rainfall if req.rainfall is not None else (w_sum.get("total_rainfall_mm") or 850.0)

    input_sources = {
        "nitrogen": "Farmer Input" if req.nitrogen is not None else soil_sources["nitrogen"],
        "phosphorus": "Farmer Input" if req.phosphorus is not None else soil_sources["phosphorus"],
        "potassium": "Farmer Input" if req.potassium is not None else soil_sources["potassium"],
        "ph": "Farmer Input" if req.ph is not None else soil_sources["ph"],
        "organic_carbon": "Farmer Input" if req.organic_carbon is not None else soil_sources["organic_carbon"],
        "temperature": "Farmer Input" if req.temperature is not None else ("NASA POWER Daily Avg" if w_sum.get("avg_temp_c") is not None else "National Baseline Fallback"),
        "humidity": "Farmer Input" if req.humidity is not None else ("NASA POWER Daily Avg" if w_sum.get("avg_humidity_pct") is not None else "National Baseline Fallback"),
        "rainfall": "Farmer Input" if req.rainfall is not None else ("NASA POWER Annualized" if w_sum.get("total_rainfall_mm") is not None else "National Baseline Fallback"),
    }

    x_dict = {
        "nitrogen": float(req.nitrogen if req.nitrogen is not None else soil_vec["nitrogen"]),
        "phosphorus": float(req.phosphorus if req.phosphorus is not None else soil_vec["phosphorus"]),
        "potassium": float(req.potassium if req.potassium is not None else soil_vec["potassium"]),
        "ph": float(req.ph if req.ph is not None else soil_vec["ph"]),
        "organic_carbon": float(req.organic_carbon if req.organic_carbon is not None else soil_vec["organic_carbon"]),
        "temperature": float(temp_val),
        "humidity": float(hum_val),
        "rainfall": float(rain_val),
    }

    # Water availability (effective rainfall + optional farmer sources)
    farm_pond_mm = (req.farm_pond_mm or 80.0) if req.farm_pond_available else (req.farm_pond_mm or 0.0)
    canal_mm = (req.canal_mm or 250.0) if req.canal_available else (req.canal_mm or 0.0)
    borewell_mm = ((req.borewell_hours_per_day or 4.0) * 45.0) if req.borewell_available else 0.0
    open_well_mm = (req.open_well_mm or 120.0) if req.open_well_available else (req.open_well_mm or 0.0)
    effective_rain = round(x_dict["rainfall"] * 0.72, 1)
    water_avail_mm = round(effective_rain + farm_pond_mm + canal_mm + borewell_mm + open_well_mm, 1)

    X_row = np.array([[x_dict[f] for f in FEATURE_NAMES]], dtype=float)
    rf_probs = rf.predict_proba(X_row)[0]
    xgb_probs = xgb.predict_proba(X_row)[0]

    if req.model_choice == "random_forest":
        probs = rf_probs
        model_label = "Random Forest Classifier"
        explainer = bundle["rf_explainer"]
    elif req.model_choice == "xgboost":
        probs = xgb_probs
        model_label = "XGBoost Classifier"
        explainer = bundle["xgb_explainer"]
    else:
        probs = 0.45 * rf_probs + 0.55 * xgb_probs
        model_label = "Ensemble (Random Forest + XGBoost)"
        explainer = bundle["xgb_explainer"]

    shap_raw = explainer.shap_values(X_row)
    expected_val = explainer.expected_value

    scored_crops = []
    for idx, cname in enumerate(le.classes_):
        prob_pct = round(float(probs[idx]) * 100.0, 1)
        suit = compute_agronomic_suitability(cname, x_dict, water_avail_mm, req.season)
        # Combined ranking blends ML confidence and water-aware agronomic suitability
        rank_score = 0.45 * prob_pct + 0.55 * suit["suitability_score_pct"]
        scored_crops.append(
            {
                "class_idx": idx,
                "crop_name": cname,
                "model_probability_pct": prob_pct,
                **suit,
                "_rank": rank_score,
            }
        )

    scored_crops.sort(key=lambda c: c["_rank"], reverse=True)
    top3 = scored_crops[:3]

    recommendations = []
    for rank_i, item in enumerate(top3, 1):
        cname = item["crop_name"]
        cidx = item["class_idx"]
        prof = CROP_PROFILES[cname]
        svec = _extract_class_shap(shap_raw, cidx, len(FEATURE_NAMES))

        base_v = 0.0
        if isinstance(expected_val, (list, np.ndarray)) and len(np.atleast_1d(expected_val)) > cidx:
            base_v = round(float(np.atleast_1d(expected_val)[cidx]), 4)

        shap_contribs = []
        for f_i, fname in enumerate(FEATURE_NAMES):
            label, unit = FEATURE_META[fname]
            sv = round(float(svec[f_i]), 4)
            shap_contribs.append(
                {
                    "feature": fname,
                    "label": label,
                    "value": round(x_dict[fname], 2),
                    "unit": unit,
                    "shap_value": sv,
                    "direction": "positive" if sv >= 0 else "negative",
                }
            )
        shap_contribs.sort(key=lambda s: abs(s["shap_value"]), reverse=True)

        top_pos = [s["label"] for s in shap_contribs if s["shap_value"] > 0][:2]
        top_neg = [s["label"] for s in shap_contribs if s["shap_value"] < 0][:1]
        pos_str = " and ".join(top_pos) if top_pos else "balanced field conditions"
        neg_str = f" Tempered slightly by {top_neg[0].lower()}." if top_neg else ""

        explanation = (
            f"Recommended for {req.season} in {req.district_name or req.state_name}: "
            f"strong alignment with {pos_str}.{neg_str} "
            f"Agronomic suitability is {item['suitability_score_pct']}% (water coverage {item['water_suitability_pct']}% against {prof['water_req_mm']} mm crop demand)."
        )

        growing_conditions = [
            f"Optimal Temp: {prof['temp_range'][0]}–{prof['temp_range'][1]} °C",
            f"Soil pH: {prof['ph_range'][0]}–{prof['ph_range'][1]}",
            f"Water Demand: {prof['water_req_mm']} mm",
            f"Duration: {prof['duration_days']}",
            f"Seasons: {', '.join(prof['seasons'])}",
        ]

        recommendations.append(
            {
                "rank": rank_i,
                "crop_name": cname,
                "category": prof["category"],
                "image_url": f"/static/crops/{_slugify(cname)}.svg",
                "model_probability_pct": item["model_probability_pct"],
                "suitability_score_pct": item["suitability_score_pct"],
                "soil_suitability_pct": item["soil_suitability_pct"],
                "weather_suitability_pct": item["weather_suitability_pct"],
                "water_suitability_pct": item["water_suitability_pct"],
                "water_req_mm": prof["water_req_mm"],
                "duration_days": prof["duration_days"],
                "explanation": explanation,
                "growing_conditions": growing_conditions,
                "shap_contributions": shap_contribs,
                "base_value": base_v,
            }
        )

    return {
        "state_name": req.state_name,
        "district_name": req.district_name,
        "season": req.season,
        "model_used": model_label,
        "methodology_note": (
            "Model Confidence (%) is the classifier's multi-class probability across 18 crops (sums to 100%). "
            "Agronomic Suitability (%) is an independent ICAR/FAO score combining Soil, Weather, and Water availability vs. crop water demand."
        ),
        "input_profile": {
            **{k: round(v, 2) for k, v in x_dict.items()},
            "water_available_mm": water_avail_mm,
            "input_sources": input_sources,
        },
        "recommendations": recommendations,
        "all_crop_scores": [
            {
                "crop_name": c["crop_name"],
                "suitability_score_pct": c["suitability_score_pct"],
                "model_probability_pct": c["model_probability_pct"],
            }
            for c in scored_crops[:10]
        ],
    }


def get_explainable_ai_summary() -> Dict[str, Any]:
    bundle = load_ml_bundle()
    return {
        "methodology_disclaimer": (
            "SHAP values quantify how each input feature shifts the trained model's output relative to the training baseline. "
            "SHAP explains statistical model associations and does NOT establish agronomic causality."
        ),
        "models": bundle["meta"]["models"],
        "global_feature_importance": bundle["shap_global"]["global_feature_importance"],
        "shap_summary_beeswarm": bundle["shap_global"]["shap_summary_beeswarm"],
    }
