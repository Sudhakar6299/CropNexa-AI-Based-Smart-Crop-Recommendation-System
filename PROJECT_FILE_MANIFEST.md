# CropNexa – Project File Manifest

| File / Folder | Size | Purpose | GitHub Status | Recommended Storage |
|---|---:|---|---|---|
| `backend/app/` (`main.py`, `config.py`, `database.py`, `schemas.py`, `7` routers, `4` services, `18` SVGs) | ~0.08 MiB | FastAPI backend & static crop icons | Tracked / Stage | GitHub repo |
| `backend/scripts/` (`6` Python scripts) | ~0.08 MiB | Offline ETL, weather fetch, & ML training | Tracked / Stage | GitHub repo |
| `backend/tests/test_api.py`, `backend/requirements.txt` | ~0.01 MiB | Integration tests & Python deps | Tracked / Stage | GitHub repo |
| `backend/data/models/` (`rf_model.joblib`, `xgb_model.joblib`, `label_encoder.joblib`, `model_metadata.json`, `shap_global.json`) | ~70.66 MiB | Trained RF/XGBoost models & SHAP metadata | Tracked / Stage (`rf_model.joblib` = `64.15 MiB` < 100 MiB) | GitHub repo |
| `backend/data/processed/agri_india.db` | `151.81 MiB` | Integrated SQLite 3 database | Ignored (>100 MiB) | **GitHub Release Asset** |
| `backend/data/processed/coverage_report.json`, `india_map.topojson.json` | ~0.37 MiB | Coverage audit & India TopoJSON | Tracked / Stage | GitHub repo |
| `backend/data/raw/` | ~188.5 MiB | Raw ETL downloads & CGWB archive | Ignored | `acquire_data.py` / Local |
| `frontend/src/`, `frontend/index.html`, `package.json`, `package-lock.json`, configs, `.env.example` | ~0.32 MiB | React 18 + TypeScript + Vite SPA | Tracked / Stage | GitHub repo |
| `frontend/node_modules/`, `frontend/dist/` | ~118.3 MiB | npm packages & Vite build output | Ignored | Regenerate (`npm install` / `npm run build`) |
| `CropNexa_Final_Report/CropNexa_Final_Report_Final_Supplied.docx` | `3.57 MiB` | Final Academic Project Report | Untracked / Stage | GitHub repo |
| `CropNexa_Conference_Paper/CropNexa_Conference_Research_Paper_FINAL_SUBMISSION_Supplied.docx` | `1.31 MiB` | Final Conference Research Paper | Untracked / Stage | GitHub repo |
| `README.md`, `QUICK_START.md`, `DEPLOYMENT_GUIDE.md`, `DATASET_MANIFEST.md`, `DATABASE_BACKUP_AND_RESTORE.md`, `GITHUB_UPLOAD_READINESS.md`, `PROJECT_FILE_MANIFEST.md`, `CropNexa_GitHub_Preparation_Report.md`, `setup_windows.bat` | ~0.04 MiB | Setup, deployment & GitHub docs | Tracked / Stage | GitHub repo |
| `miniproject2aksd.zip`, `Ambulance Patent.docx`, `SentimentAI_Enterprise_Patent_Specification.pdf`, `CropNexa.zip` | ~458.9 MiB | Old backup, external refs, local ZIP | Do not commit | Local only |
