# KrishiDrishti AI — India-Wide Crop Recommendation & Agricultural Intelligence

An all-India agricultural decision-support application integrating authentic Soil Health Card (SHC) data, MoAFW APY/UPAG historical crop production statistics (1997–2025), CGWB quality-controlled groundwater observations (2000–2024), live NASA POWER meteorological data, and SHAP-explainable Random Forest & XGBoost crop recommendation models across all **28 States and 8 Union Territories**.

## Quick Start

### 1. Backend (FastAPI + ML + SQLite)
```powershell
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (React + Vite + Tailwind)
```powershell
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

### 3. Rebuild Data Pipeline & Models (Optional)
```powershell
python backend/scripts/acquire_data.py
python backend/scripts/generate_crop_illustrations.py
python backend/scripts/build_integrated_db.py
python backend/scripts/train_models.py
```
