# CropNexa – ZIP Contents Review Report

> **Stage 1 Status:** Prepared for your review. No Git/GitHub operations, deletions, or source-code modifications were performed.

## A. Archive Information
- **ZIP Filename:** `CropNexa.zip`
- **Location:** `c:\Users\inti sudhakar\OneDrive\Desktop\miniproject2aksd\CropNexa.zip`
- **Total Compressed Size:** `42,026,031` bytes (`40.08 MiB`)
- **Total Uncompressed Size:** `239,357,632` bytes (`228.27 MiB`)
- **Number of Files:** `79`
- **Number of Folders:** `20`

## B. Folder Structure
```text
CropNexa.zip
├── .gitignore
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── config.py, database.py, main.py, schemas.py
│   │   ├── routers/ (crops.py, locations.py, overview.py, recommend.py, soil.py, water.py, weather.py)
│   │   ├── services/ (data_loader.py, ml_service.py, water_service.py, weather_service.py)
│   │   └── static/crops/ (18 SVG crop illustrations)
│   ├── data/
│   │   ├── models/ (rf_model.joblib, xgb_model.joblib, label_encoder.joblib, model_metadata.json, shap_global.json)
│   │   └── processed/ (agri_india.db, coverage_report.json, india_map.topojson.json)
│   ├── scripts/ (6 ETL & ML training scripts)
│   └── tests/ (test_api.py)
├── frontend/
│   ├── index.html, package.json, package-lock.json, postcss.config.js, tailwind.config.js, tsconfig.json, vite.config.ts
│   └── src/
│       ├── App.tsx, index.css, main.tsx
│       ├── api/client.ts
│       ├── components/ (common/, layout/, map/)
│       ├── i18n/ (LanguageContext.tsx, translations.ts)
│       ├── pages/ (8 lazy-loaded React pages)
│       └── types/index.ts
├── CropNexa_Final_Report/
│   └── CropNexa_Final_Report_Final_Supplied.docx
└── CropNexa_Conference_Paper/
    └── CropNexa_Conference_Research_Paper_FINAL_SUBMISSION_Supplied.docx
```

## C. Included Files Summary (79 Files)
- **Root (`2` files):** `.gitignore`, `README.md`.
- **Backend Runtime (`34` files):** `backend/requirements.txt`, `backend/app/` (`main.py`, `config.py`, `database.py`, `schemas.py`, `7` routers, `4` services, `18` crop SVGs).
- **Backend Persistence & ML (`8` files):** `agri_india.db` (`151.81 MiB`), `coverage_report.json`, `india_map.topojson.json`, `rf_model.joblib` (`64.15 MiB`), `xgb_model.joblib` (`6.29 MiB`), `label_encoder.joblib`, `model_metadata.json`, `shap_global.json`.
- **Backend Scripts & Tests (`7` files):** `6` scripts in `backend/scripts/` (`acquire_data.py`, `build_integrated_db.py`, `collect_india_weather.py`, `export_structured_datasets.py`, `generate_crop_illustrations.py`, `train_models.py`) and `backend/tests/test_api.py`.
- **Frontend (`26` files):** `index.html`, `package.json`, `package-lock.json`, `postcss.config.js`, `tailwind.config.js`, `tsconfig.json`, `vite.config.ts`, and all `19` files in `frontend/src/`.
- **Final Academic Documents (`2` files):** `CropNexa_Final_Report/CropNexa_Final_Report_Final_Supplied.docx` and `CropNexa_Conference_Paper/CropNexa_Conference_Research_Paper_FINAL_SUBMISSION_Supplied.docx`.

## D. Excluded Files and Folders
| Path | Reason for Exclusion | Regenerable? | Runtime/Deploy Impact |
|---|---|---|---|
| `frontend/node_modules/` (`9,843` files) | npm dependencies | Yes (`npm install`) | None |
| `frontend/dist/` (`19` files) | Vite production build output | Yes (`npm run build`) | None |
| `.git/`, `__pycache__/`, `.pytest_cache/` (`190` files) | VCS metadata & Python caches | Yes (automatic) | None |
| `miniproject2aksd.zip` (`418.08 MiB`) | Corrupted old backup ZIP (`BadZipFile`) | N/A | None |
| `Ambulance Patent.docx`, `SentimentAI_Enterprise_Patent_Specification.pdf` | Unrelated external patent references | N/A | None |
| `backend/data/raw/` (`31` files) | Raw ETL inputs & unreferenced Figshare CGWB archive | Yes (`acquire_data.py`) | None for runtime; needed only if re-running `build_integrated_db.py` |
| `original_datasets/`, `processed_datasets/` (`18` files) | Offline dataset exports | Yes (`export_structured_datasets.py`) | None for runtime |
| Superseded report/paper drafts, figures, & `project_documentation*` | Replaced by the 2 final supplied documents | N/A | None |

## E. Academic Documents
- **Final Project Report:** `CropNexa_Final_Report/CropNexa_Final_Report_Final_Supplied.docx` (`3,745,373` bytes) — **Included**
- **Final Conference Paper:** `CropNexa_Conference_Paper/CropNexa_Conference_Research_Paper_FINAL_SUBMISSION_Supplied.docx` (`1,378,607` bytes) — **Included**

## F. Deployment Verification
- **Backend Startup:** `uvicorn app.main:app --host 0.0.0.0 --port 8000` (from `backend/`).
- **Frontend Build/Dev:** `npm install && npm run build` or `npm run dev` (from `frontend/`, proxies `/api` and `/static` to `http://127.0.0.1:8000` via `vite.config.ts`).
- **Secrets Check:** No `.env` files, API keys, or private credentials are present or included.

## G. File Integrity (SHA-256)
- **Result:** **79 / 79 files** inside `CropNexa.zip` matched their original source SHA-256 hashes identically.

## H. Potential Problems & Notes
1. **GitHub File Size Note:** `agri_india.db` (`151.81 MiB`) exceeds GitHub's 100 MiB standard file limit (and `rf_model.joblib` is `64.15 MiB`, over the 50 MiB warning). Keep this in mind before Stage 2 GitHub push (e.g., Git LFS or release asset).
2. **Offline ETL Re-run:** `backend/data/raw/` was excluded to keep the ZIP clean; if you want to re-run `build_integrated_db.py` offline without re-downloading via `acquire_data.py`, let me know before approving.
