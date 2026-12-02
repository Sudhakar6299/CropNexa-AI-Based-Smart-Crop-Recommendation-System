# 1. Master Project Context — KrishiDrishti AI

## 1.1 Project Identity
- **Project Name**: KrishiDrishti AI – AI-Based Crop Recommendation System
- **Tagline**: *Smart Farming. Better Decisions.*
- **Workspace Root**: `c:\Users\inti sudhakar\OneDrive\Desktop\miniproject2`
- **Project Type**: B.Tech Mini Project — Full-Stack Agricultural Decision-Support Web Application
- **Geographical Scope**: All-India (**28 States + 8 Union Territories**, `36` administrative units total; `815` tracked districts, `724` map boundary districts).

## 1.2 Problem Statement
Indian farmers face complex crop selection decisions influenced by heterogeneous soil nutrient profiles, monsoon variability, groundwater depletion, and seasonal water deficits. Traditional crop selection relies heavily on historical habit or local market inertia, which can lead to:
1. Suboptimal yields when soil macronutrients (N, P, K), pH, or organic carbon do not match crop requirements.
2. Severe moisture stress or unsustainable groundwater extraction when water-intensive crops (e.g., Rice at `1,200 mm`, Sugarcane at `1,650 mm`) are planted without adequate rainfall or irrigation.
3. Lack of transparent, farmer-understandable explanations behind algorithmic recommendations.

## 1.3 Project Objectives
1. Integrate authentic, multi-source Indian agricultural datasets (Soil Health Card, MoAFW APY/UPAG crop production, CGWB groundwater levels, NASA POWER daily agroclimatology, and Census/LGD administrative boundaries) into a unified SQLite database.
2. Support all **28 States and 8 Union Territories** with district-level drilldown and honest missing-data reporting (never fabricating missing district records).
3. Train and serve leakage-safe **Random Forest** and **XGBoost** crop classifiers (`18` major Indian crops) with **SHAP (`TreeExplainer`)** explanations.
4. Separate **AI Prediction Confidence (%)** from **Crop Suitability (%)** (Soil Match, Weather Match, Water Match) so decisions are transparent and water-aware.
5. Provide a farmer-friendly, light-theme React dashboard with expandable **Technical Details** for faculty and project evaluators.

## 1.4 Target Users
- **Primary**: Indian farmers and agricultural extension workers seeking simple, actionable crop and water guidance.
- **Secondary**: B.Tech faculty evaluators, agricultural researchers, and data science reviewers inspecting model validation, SHAP attribution, and dataset provenance.

## 1.5 Actual Implementation Status
| Module / Capability | Status | Evidence |
|---|---|---|
| All-India Boundaries (28 States + 8 UTs, 724 map districts) | **Implemented** | `backend/data/processed/india_map.topojson.json`, `frontend/src/components/map/IndiaMap.tsx` |
| Soil Health Card Integration (738 districts, 40,484 rows) | **Implemented** | `original_datasets/soil_health_card/soil_health_card_india.csv`, `backend/app/routers/soil.py` |
| Historical Crop Production (1997–2025, 537,590 cleaned rows) | **Implemented** | `processed_datasets/crop_production_cleaned.csv`, `backend/app/routers/crops.py` |
| NASA POWER Daily Weather (745 district cells, 270,830 rows) | **Implemented** | `original_datasets/weather/nasa_power_weather_india.csv`, `backend/app/services/weather_service.py` |
| CGWB Groundwater Integration (596 districts, 29,466 wells) | **Implemented** | `processed_datasets/groundwater_cleaned.csv`, `backend/app/services/water_service.py` |
| IMD 0.25° NetCDF Rainfall Grid | **Pending (Manual)** | `original_datasets/rainfall/PENDING_DOWNLOAD_INSTRUCTIONS.md` |
| Random Forest + XGBoost + Ensemble + SHAP | **Implemented** | `backend/scripts/train_models.py`, `backend/app/services/ml_service.py` |
| 8-Page Farmer-Friendly React Dashboard + 6 Languages | **Implemented** | `frontend/src/pages/*.tsx`, `frontend/src/i18n/translations.ts` |
| Automated Backend & API Tests (`pytest`) | **Verified (4/4 Passed)** | `backend/tests/test_api.py` |
| Frontend Production Build (`tsc && vite build`) | **Verified (0 Errors)** | `frontend/dist/` |
| Automated Chrome DevTools Browser Screenshots | **Not Verified** | Blocked by missing Chrome `DevToolsActivePort` |
