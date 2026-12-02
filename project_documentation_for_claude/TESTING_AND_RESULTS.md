# 8. Testing & Results — KrishiDrishti AI

## 8.1 Backend & Live API Tests (`backend/tests/test_api.py`)
Executed via `pytest backend/tests/test_api.py -v` (`pytest 9.1.1`):
- `test_health_and_locations`: **PASSED** — Verified `/api/health`, `36` States/UTs, Karnataka (`>=25` districts), Punjab (`>=20` districts).
- `test_soil_and_water_and_historical`: **PASSED** — Verified `/api/soil` (Maharashtra/Pune), `/api/water` (5 sources, Karnataka/Belagavi/Sugarcane), `/api/crops/historical` (Punjab/Wheat).
- `test_recommend_and_xai`: **PASSED** — Verified `/api/recommend` (Top 3 crops, `0–100` bounds, `8` SHAP contributions) and `/api/xai/summary` (RF + XGBoost available, `8` global features).
- `test_overview_and_all_36_states_and_live_weather`: **PASSED** — Verified all `36` States/UTs (including Ladakh, Telangana, Delhi), `/api/overview`, and live NASA POWER `/api/weather` (`>=60` daily rows).
- **Result**: **`4 passed in 31.00s`**.

## 8.2 Frontend TypeScript & Production Build
Executed via `npm --prefix frontend run build` (`tsc && vite build`):
- **Result**: **PASSED** (`0` TypeScript errors, `2205 modules transformed`, built in `14.93s` into `frontend/dist/`).

## 8.3 Data Pipeline & ML Verification
- `collect_india_weather.py`: **745/745** unique district coordinate cells fetched (`0` errors), `270,830` daily rows exported.
- `export_structured_datasets.py`: Verified all CSV row counts in `original_datasets/` and `processed_datasets/`.
- `train_models.py`: 5-Fold StratifiedKFold OOF — RF (`Macro-F1: 0.6416`, `Top-3 Hit Rate: 0.8995`), XGBoost (`Macro-F1: 0.6301`, `Top-3 Hit Rate: 0.8912`).

## 8.4 Unverified / Pending Testing
- **Automated Chrome Browser QA & Screenshots**: Not executed because Chrome remote debugging (`DevToolsActivePort`) was unavailable on the host machine. Manual browser testing by the user/friend via `http://127.0.0.1:5173/` or `http://192.168.29.163:5173/` is active.
