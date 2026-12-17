# CropNexa – Deployment Guide

## 1. Prerequisites
- **Python:** 3.10+ (verified on Python 3.14.10)
- **Node.js:** 18+ with `npm`
- **Database & Models:** `backend/data/processed/agri_india.db` (`151.81 MiB`) and `backend/data/models/` (`rf_model.joblib`, `xgb_model.joblib`, `label_encoder.joblib`, `model_metadata.json`, `shap_global.json`).

## 2. Backend Setup & Startup
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
- Health check: `GET http://127.0.0.1:8000/api/health` → `{"status": "ok", "service": "CropNexa Backend"}`
- Static crop SVGs are served from `/static/crops/*.svg`.

## 3. Frontend Setup, Development & Production Build
```powershell
cd frontend
npm install
npm run dev       # Local dev on http://localhost:5173 (proxies /api and /static to :8000)
npm run build     # Production TypeScript check + Vite bundle in frontend/dist/
```

## 4. Environment Variables
- **Frontend (`frontend/.env.example`):**
  - `VITE_API_BASE_URL`: Leave empty (`""`) for local development or same-origin reverse proxy. Set to `https://your-backend-domain.com` (no trailing slash) when deploying the frontend separately (e.g., Vercel/Netlify).
- **Backend:** No required `.env` secrets; `CORSMiddleware` currently allows `allow_origins=["*"]` (restrict to your frontend domain in production).

## 5. Database & Model Availability in Production
- `backend/data/processed/agri_india.db` (`151.81 MiB`) exceeds GitHub's 100 MiB standard file limit and is listed in `.gitignore`.
- **Recommended Deployment:** Host `agri_india.db` in external object storage (e.g., GitHub Releases, S3, or Cloudflare R2) and download it into `backend/data/processed/agri_india.db` during container/server startup, or use **Git LFS** if version-controlling it in GitHub.

## 6. Common Deployment Errors & Solutions
- **`sqlite3.OperationalError: no such table`:** `agri_india.db` is missing or empty. Download it to `backend/data/processed/agri_india.db` or rebuild via `python backend/scripts/build_integrated_db.py`.
- **Frontend `/api/*` 404 in production:** `VITE_API_BASE_URL` was not set before `npm run build`.
- **NASA POWER timeout:** `weather_service.py` automatically falls back to SQLite `weather_cache` (`753` cached payloads).
