# 4. Machine Learning & Explainable AI Documentation

## 4.1 Algorithms Implemented (`backend/scripts/train_models.py`)
1. **Random Forest Classifier (`sklearn.ensemble.RandomForestClassifier`)**
   - Hyperparameters: `n_estimators=220`, `max_depth=14`, `min_samples_leaf=3`, `random_state=42`, `n_jobs=-1`.
   - Serialized to: `backend/data/models/rf_model.joblib`.
2. **XGBoost Classifier (`xgboost.XGBClassifier`)**
   - Hyperparameters: `n_estimators=200`, `max_depth=5`, `learning_rate=0.08`, `subsample=0.85`, `colsample_bytree=0.85`, `eval_metric="mlogloss"`, `random_state=42`.
   - Serialized to: `backend/data/models/xgb_model.joblib`.
3. **Ensemble Inference (`backend/app/services/ml_service.py`)**
   - Weighted probability blend: `0.45 * rf_probs + 0.55 * xgb_probs` (default `model_choice="ensemble"`, with user option to switch to `random_forest` or `xgboost`).

## 4.2 Features & Target Classes
- **8 Input Features**: `nitrogen` (kg/ha), `phosphorus` (kg/ha), `potassium` (kg/ha), `ph` (pH), `organic_carbon` (%), `temperature` (°C), `humidity` (%), `rainfall` (mm).
- **18 Target Crop Classes** (`label_encoder.joblib`): `Arhar/Tur (Pigeonpea)`, `Bajra (Pearl Millet)`, `Banana`, `Chickpea (Gram)`, `Cotton`, `Groundnut`, `Jowar (Sorghum)`, `Jute`, `Maize`, `Moong (Green Gram)`, `Potato`, `Ragi (Finger Millet)`, `Rapeseed & Mustard`, `Rice`, `Soybean`, `Sugarcane`, `Urad (Black Gram)`, `Wheat`.
- **Training Dataset**: `6,480` samples (`360` per crop) anchored in ICAR/FAO crop ecological profiles (`CROP_PROFILES` in `config.py`) and paired with Soil Health Card distributions from major cultivating districts in `agri_india.db`.

## 4.3 Leakage-Safe Validation & Verified Metrics (`model_metadata.json`)
- **Validation Scheme**: `5-Fold StratifiedKFold` (`shuffle=True, random_state=42`), out-of-fold evaluation.
- **Random Forest OOF**:
  - `cv_macro_f1`: **`0.6416`**
  - `cv_balanced_accuracy`: **`0.6438`**
  - `top3_hit_rate`: **`0.8995`** (`90.0%`)
- **XGBoost OOF**:
  - `cv_macro_f1`: **`0.6301`**
  - `cv_balanced_accuracy`: **`0.6304`**
  - `top3_hit_rate`: **`0.8912`** (`89.1%`)

## 4.4 AI Prediction Confidence vs. Crop Suitability
- **AI Prediction Confidence (`model_probability_pct`)**: The classifier's multi-class probability $P(\text{crop} \mid \mathbf{x}) \times 100$ across the 18 crops (sums to 100%).
- **Crop Suitability (`suitability_score_pct`)**: Deterministic domain-grounded score combining:
  - `soil_suitability_pct` (weighted N, P, K, pH range match)
  - `weather_suitability_pct` (temperature, rainfall, humidity + season match)
  - `water_suitability_pct` (`min(100, available_water_mm / crop_water_req_mm * 100)`)
  - Composite: `0.35 * soil + 0.35 * weather + 0.30 * water`.
- **Final Top-3 Ranking**: `0.45 * model_probability_pct + 0.55 * suitability_score_pct`.

## 4.5 Explainable AI (SHAP)
- **Explainer**: `shap.TreeExplainer` (`shap==0.54.1`) on both Random Forest and XGBoost.
- **Global Artifacts (`shap_global.json`)**: `mean(|SHAP|)` per feature and `216` stratified beeswarm points (`12` per crop).
- **Local Explanation**: Computed per request for each of the Top-3 crops, returning positive and negative feature contributions.
- **Causality Disclaimer**: Explicitly states that SHAP explains statistical model associations and does **not** prove agronomic causality.
