# CropNexa – AI-Based Smart Crop Recommendation System

**Intelligent Agriculture. Smarter Decisions.**

CropNexa is a full-stack agricultural decision-support web application built with **FastAPI**, **SQLite**, **Scikit-Learn**, **XGBoost**, **SHAP**, and **React 18 + TypeScript**. It integrates four public Indian agricultural datasets across all 28 States and 8 Union Territories (815 tracked districts) to provide Top-3 water-aware crop recommendations, SHAP explainability, and a five-source Smart Water Intelligence planner in six languages (English, Hindi, Kannada, Telugu, Tamil, and Marathi).

---

## Problem Statement & Objectives
- **Administrative Grounding:** Align Soil Health Card (SHC), MoAFW APY/UPAG crop production, CGWB groundwater, and NASA POWER weather records using Local Government Directory (LGD) keys without fabricating missing regional data.
- **Water-Aware Top-3 Ranking:** Combine Random Forest (`0.45`) and XGBoost (`0.55`) probabilities with deterministic Soil (`35%`), Weather (`35%`), and Water (`30%`) suitability scoring.
- **Explainable & Multilingual:** Provide global and local SHAP TreeExplainer attributions alongside six-language Crop Recommendation cards.

## Architecture & Technologies
- **Backend:** FastAPI, Uvicorn, Pydantic v2, SQLite 3 (`agri_india.db`), Scikit-Learn, XGBoost, SHAP, Pandas, NumPy.
- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3.4, Recharts, d3-geo, TopoJSON.
- **ML Models (`backend/data/models/`):** Random Forest (`rf_model.joblib`, `64.15 MiB`) and XGBoost (`xgb_model.joblib`, `6.29 MiB`) trained on `6,480` hybrid SHC-anchored and Gaussian-sampled records across `18` crops. Under internal 5-fold `StratifiedKFold` cross-validation:
  - **Random Forest:** `0.6416` Macro-F1, `0.6438` Balanced Accuracy, `0.8995` Top-3 Hit Rate.
  - **XGBoost:** `0.6301` Macro-F1, `0.6304` Balanced Accuracy, `0.8912` Top-3 Hit Rate.

## Database, Backup & Release Downloads (`v1.0.0`)
- **GitHub Release `v1.0.0`:** https://github.com/Sudhakar6299/CropNexa-AI-Based-Smart-Crop-Recommendation-System/releases/tag/v1.0.0
- **Complete Project Backup (`CropNexa.zip`):** https://github.com/Sudhakar6299/CropNexa-AI-Based-Smart-Crop-Recommendation-System/releases/download/v1.0.0/CropNexa.zip
- **Runtime Database (`agri_india.db`, `151.81 MiB`):** https://github.com/Sudhakar6299/CropNexa-AI-Based-Smart-Crop-Recommendation-System/releases/download/v1.0.0/agri_india.db
  - SHA-256: `2b23cd281b98871f33d6e499d6da406c2058d985fbc5b8f1aad7f3a564f31080`
- Because `agri_india.db` exceeds GitHub's 100 MiB file limit, it is distributed as a **GitHub Release Asset** (`v1.0.0`) rather than a regular Git file. See [DATABASE_BACKUP_AND_RESTORE.md](DATABASE_BACKUP_AND_RESTORE.md) and [DATASET_MANIFEST.md](DATASET_MANIFEST.md).

## Quick Start (Windows)
See [QUICK_START.md](QUICK_START.md) for the complete 11-step guide, or run `setup_windows.bat`.
1. **Backend:** `cd backend && python -m venv .venv && .venv\Scripts\Activate.ps1 && pip install -r requirements.txt && uvicorn app.main:app --host 0.0.0.0 --port 8000`
2. **Database:** Download `agri_india.db` from Release `v1.0.0` into `backend/data/processed/agri_india.db`.
3. **Frontend:** `cd frontend && npm install && npm run dev` (opens `http://localhost:5173`).

## Documentation & Academic Deliverables
- [QUICK_START.md](QUICK_START.md) | [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) | [DATABASE_BACKUP_AND_RESTORE.md](DATABASE_BACKUP_AND_RESTORE.md) | [DATASET_MANIFEST.md](DATASET_MANIFEST.md)
- **Final Project Report:** `CropNexa_Final_Report/CropNexa_Final_Report_Final_Supplied.docx`
- **Final Conference Paper:** `CropNexa_Conference_Paper/CropNexa_Conference_Research_Paper_FINAL_SUBMISSION_Supplied.docx`
