# CropNexa – Deployment Readiness Report

> **Status:** Stage 1 inspection and non-destructive deployment preparation complete. No Git commits, pushes, branch changes, or deletions were performed.

## 1. Project Architecture
- **Backend:** FastAPI (`backend/app/main.py`) with 7 routers (`locations`, `overview`, `soil`, `weather`, `water`, `crops`, `recommend`), 4 domain services (`data_loader`, `weather_service`, `water_service`, `ml_service`), static `/static` mount (18 crop SVGs), and SQLite 3 (`backend/data/processed/agri_india.db`, `151.81 MiB`).
- **Frontend:** React 18 + TypeScript + Vite 5 + Tailwind CSS (`frontend/src/`) with 8 lazy-loaded pages and 6-language i18n (`EN, HI, KN, TE, TA, MR`).
- **ML & Explainability:** Random Forest (`rf_model.joblib`, `64.15 MiB`), XGBoost (`xgb_model.joblib`, `6.29 MiB`), `label_encoder.joblib`, `model_metadata.json`, and `shap_global.json`.

## 2. Database Deployment (`agri_india.db` — 151.81 MiB)
`backend/data/processed/agri_india.db` exceeds GitHub's 100 MiB standard file limit and is excluded in `.gitignore`.
- **Option A — External Object Storage (Recommended):** Host `agri_india.db` on GitHub Releases, S3, or Cloudflare R2 and download it into `backend/data/processed/agri_india.db` during deployment startup. *Pros:* Free/low cost, keeps Git history lightweight. *Cons:* Requires a startup download step.
- **Option B — Git LFS:** Track `*.db` via Git LFS. *Pros:* Single `git clone` workflow. *Cons:* GitHub LFS free tier bandwidth/storage caps.
- **Option C — Managed PostgreSQL:** Not recommended without explicit approval; requires schema/query migration from `sqlite3`.

## 3. Dataset Readiness
See [DATASET_MANIFEST.md](file:///c:/Users/inti%20sudhakar/OneDrive/Desktop/miniproject2aksd/DATASET_MANIFEST.md):
- **Runtime Required:** `agri_india.db`, `coverage_report.json`, `india_map.topojson.json`.
- **Reproducibility / Offline ETL:** `original_datasets/` (9 files), `processed_datasets/` (9 files), `backend/data/raw/`.

## 4. Model Readiness
All 5 artifacts in `backend/data/models/` are present, verified, and loaded cleanly by `ml_service.py` (`load_ml_bundle()`). Note `rf_model.joblib` (`64.15 MiB`) is below GitHub's 100 MiB hard limit (triggers a 50 MiB warning).

## 5. Frontend Readiness
- Updated `frontend/src/api/client.ts` to read `VITE_API_BASE_URL` (defaults to `""` so local Vite `/api` proxy continues working unchanged).
- Added `frontend/.env.example` documenting `VITE_API_BASE_URL`.
- `npm run build` (`tsc && vite build`) verified.

## 6. Backend Readiness
- Entry point: `uvicorn app.main:app --host 0.0.0.0 --port 8000` (from `backend/`).
- `CORSMiddleware` currently uses `allow_origins=["*"]` (works out of the box; tighten to your frontend domain in production).

## 7. Deployment & Documentation Files
- **Created:** `DEPLOYMENT_GUIDE.md`, `DATASET_MANIFEST.md`, `frontend/.env.example`, `CropNexa_Deployment_Readiness_Report.md`.
- **Modified:** `frontend/src/api/client.ts` (3-line `VITE_API_BASE_URL` support).
- **Docker Evaluation:** Not added by default because PaaS hosts (Render/Railway/Vercel) can run `uvicorn` and `vite build` natively; Dockerfiles can be added if you choose container deployment.

## 8. Security & GitHub Readiness
- **Secrets:** No `.env` files, API keys, or credentials found.
- **`.gitignore`:** Preserved; excludes `node_modules/`, `.venv/`, `__pycache__/`, `.pytest_cache/`, `frontend/dist/`, `.env*`, `backend/data/raw/`, and `agri_india.db`.

## 9. Testing Results
- **Backend Integration Suite (`python -m pytest tests/test_api.py -v`):** **PASS** (`4/4` tests passed in `43.25s`: `test_health_and_locations`, `test_soil_and_water_and_historical`, `test_recommend_and_xai`, `test_overview_and_all_36_states_and_live_weather`).
- **Frontend Production Build (`npm run build`):** **PASS** (`tsc && vite build` succeeded after `client.ts` fix).

## 10. Remaining Decisions Requiring Your Approval
1. **Database Hosting Choice:** Approve **Option A (External Object Storage / GitHub Release)** vs. **Option B (Git LFS)** for `agri_india.db` (`151.81 MiB`).
2. **GitHub Push:** Approve when ready to run `git add`, `git commit`, and `git push`.
