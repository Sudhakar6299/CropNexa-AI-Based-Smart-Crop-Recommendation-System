# CropNexa – Complete Project File Audit Report

> **Audit Mode:** Read-Only Inspection (No files deleted, moved, renamed, or modified)

## 1. Project Overview

- **Project Directory:** `c:\Users\inti sudhakar\OneDrive\Desktop\miniproject2aksd`
- **Total Files:** **10,320** (`287` project/workspace files + `10,033` files in dependency/VCS/cache folders)
- **Total Folders:** **917**
- **Total Storage Size:** **1,437,423,237 bytes (1370.83 MiB)**

## 2. File Distribution

| Extension | File Count | Total Size (Bytes) | Size (MiB) |
|---|---:|---:|---:|
| `.csv` | 34 | 484,347,269 | 461.91 MiB |
| `.zip` | 2 | 465,134,319 | 443.59 MiB |
| `.db` | 1 | 159,186,944 | 151.81 MiB |
| `.joblib` | 3 | 73,866,417 | 70.44 MiB |
| `<no_ext>` | 388 | 63,550,383 | 60.61 MiB |
| `.js` | 5,958 | 52,590,003 | 50.15 MiB |
| `.docx` | 13 | 33,235,303 | 31.70 MiB |
| `.map` | 2,193 | 31,876,919 | 30.40 MiB |
| `.png` | 92 | 15,635,128 | 14.91 MiB |
| `.ts` | 655 | 15,439,806 | 14.72 MiB |
| `.pdf` | 9 | 12,448,728 | 11.87 MiB |
| `.exe` | 1 | 9,913,856 | 9.45 MiB |
| `.json` | 406 | 6,773,916 | 6.46 MiB |
| `.node` | 2 | 5,056,512 | 4.82 MiB |
| `.xlsx` | 1 | 3,157,541 | 3.01 MiB |
| `.md` | 254 | 1,649,702 | 1.57 MiB |
| `.ipynb` | 4 | 784,363 | 0.75 MiB |
| `.mjs` | 47 | 741,744 | 0.71 MiB |
| `.flow` | 3 | 551,248 | 0.53 MiB |
| `.html` | 4 | 401,884 | 0.38 MiB |
| `.cjs` | 20 | 302,990 | 0.29 MiB |
| `.py` | 22 | 172,390 | 0.16 MiB |
| `.tsx` | 15 | 148,633 | 0.14 MiB |
| `.pyc` | 16 | 128,183 | 0.12 MiB |
| `.txt` | 8 | 70,099 | 0.07 MiB |
| *(Other 15 extensions)* | 169 | 258,957 | 0.25 MiB |

## 3. Folder-by-Folder Analysis

| Top-Level Folder | Files | Subfolders | Size (MiB) | Purpose & Audit Status |
|---|---:|---:|---:|---|
| `backend` | 103 | 27 | 431.76 MiB | FastAPI app, routers, services, ETL/ML scripts, tests, SQLite DB (`agri_india.db`), ML models, and raw datasets (contains 21 unreferenced Figshare CGWB archive files & 4 raw CSVs duplicated in `original_datasets/`). |
| `.` | 6 | 14 | 418.88 MiB | Project root (`.gitignore`, `README.md`, `Mini Project report Sample.docx`, `miniproject2aksd.zip` backup [418.08 MiB], plus 2 unrelated patent reference files). |
| `original_datasets` | 9 | 5 | 188.53 MiB | Structured export of original public datasets created by `export_structured_datasets.py`; 4 CSVs duplicate `backend/data/raw/`. |
| `frontend` | 9,888 | 740 | 118.62 MiB | React 18 + TypeScript + Vite SPA (`src/`, configs, `dist/` build, and `node_modules/` [9,843 files]). |
| `processed_datasets` | 9 | 0 | 94.45 MiB | Cleaned CSVs, `district_coverage_report.csv`, `unmatched_districts.csv`, and `data_dictionary.md` exported for analysis/documentation. |
| `.git` | 165 | 121 | 60.30 MiB | Git version control metadata and object store. |
| `CropNexa_Final_Report` | 46 | 2 | 19.69 MiB | Academic mini-project report drafts (`CropNexa_Final_Report.docx/.pdf`, `_Corrected`, `green clour edited`), figures, and verification notes. |
| `CropNexa_Submission_Package` | 10 | 1 | 14.18 MiB | First submission package (`.docx/.pdf` + 8 dashboard screenshots). |
| `CropNexa_Submission_Package_V2` | 17 | 1 | 10.17 MiB | Second submission package (`.docx/.pdf` + 15 V2 figures). |
| `CropNexa_Conference_Paper` | 7 | 0 | 6.75 MiB | IEEE conference paper drafts (`FINAL_SUBMISSION.docx/.pdf` and earlier revisions). |
| `reports` | 26 | 4 | 5.58 MiB | Earlier `AI_Based_Smart_Crop_Recommendation_System_Final_Report.*` (pre-CropNexa rename) and report assets/diagrams (3 duplicate PNGs). |
| `AGRO_COMPLETE_CODE_DOCUMENTATION` | 4 | 0 | 1.77 MiB | Jupyter Notebook & PDF source-code documentation (`AGRO_AI_Complete_Source_Code.*`) and file inventory. |
| `project_documentation` | 14 | 0 | 0.13 MiB | 14 Markdown/text technical docs including `CLAUDE_REPORT_HANDOFF.md` and `FINAL_TECHNICAL_VERIFICATION.md`. |
| `project_documentation_for_claude` | 12 | 0 | 0.03 MiB | 12 earlier Markdown docs prepared for report drafting. |
| `.pytest_cache` | 4 | 2 | 0.00 MiB | Pytest cache artifacts. |

## 4. Confirmed Used Files (Required by Application / Build / Test / Training)

Total **Definitely Used** project files: **77** (plus `19` generated `frontend/dist/` build outputs):

- **Backend Runtime (`backend/app/`):** `main.py`, `config.py`, `database.py`, `schemas.py`, 7 routers (`crops.py`, `locations.py`, `overview.py`, `recommend.py`, `soil.py`, `water.py`, `weather.py`), 4 services (`data_loader.py`, `ml_service.py`, `water_service.py`, `weather_service.py`), and 18 crop SVGs (`backend/app/static/crops/*.svg`).
- **Backend Persistence & ML Artifacts:** `backend/data/processed/agri_india.db` (`151.81 MiB`), `coverage_report.json`, `india_map.topojson.json`, `rf_model.joblib` (`64.15 MiB`), `xgb_model.joblib` (`6.29 MiB`), `label_encoder.joblib`, `model_metadata.json`, `shap_global.json`.
- **Backend ETL, ML & Tests:** `backend/requirements.txt`, `backend/scripts/*.py` (6 scripts), `backend/tests/test_api.py`.
- **Frontend Runtime & Config (`frontend/`):** `index.html`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`, and all 19 files in `frontend/src/` (all verified as actively imported).
- **Root Metadata:** `.gitignore`, `README.md`.

## 5. Potentially Unused Files (Requiring Manual Verification)

Total **Potentially Unused / Manual Verification** files: **155**. These are NOT imported by the running web application (`backend/app/` or `frontend/src/`), but serve offline ETL, data-export, or academic/submission purposes:

- **Offline ETL Raw Inputs (`backend/data/raw/`, 8 files):** `crop_apy.csv`, `crop_upag.csv`, `shc_district_aggregated.csv`, `india_topojson.json`, `download_status.json`, `groundwater_india.zip`, `4_India_GWLs_2000_2024_after_3sigma.csv`, `CGWB_India_filtered_GWLs_ref_sy_2000_2022.csv` (required only if re-running `build_integrated_db.py`).
- **Structured Dataset Exports (`original_datasets/` [9 files] & `processed_datasets/` [9 files]):** Exported by `export_structured_datasets.py` for reproducibility and documentation.
- **Academic Reports, Conference Papers, Code Documentation & Technical Docs (136 files across `CropNexa_*`, `reports/`, `AGRO_COMPLETE_CODE_DOCUMENTATION/`, `project_documentation/`, `project_documentation_for_claude/`, and `Mini Project report Sample.docx`):** Not used at runtime, but retained for college submission, conference submission, and archival.

## 6. Confirmed Unused Files

Total **Confirmed Unused** files: **36**:

- **Unrelated Files in Root (2 files):** `Ambulance Patent.docx` (`343,640 B`), `SentimentAI_Enterprise_Patent_Specification.pdf` (`420,443 B`).
- **Redundant Workspace Backup Archive (1 file):** `miniproject2aksd.zip` (`438,385,465 B` / `418.08 MiB`).
- **Unreferenced Upstream Figshare CGWB Archive Contents (`backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/`, 21 files):** `ReadMe.docx`, `1_filteration_code.ipynb`, 2 `.ipynb_checkpoints/`, `Hydrogeological_map.tif`, `1_India_GWLs...csv`, `2_India_GWLs...csv`, `3_India_GWLs...csv`, `4_India_GWLs...summary.xlsx`, `CGWB_India_filtered_Dug_wells...csv`, 10 files in `Output/Filtered_GWLs_2000_2024/`, and 5 PNGs in `Output/Plots_timeseries/`. None are referenced by `backend/app/` or `backend/scripts/`.
- **Exact Byte-for-Byte Duplicate Files (8 secondary copies):** 4 raw CSVs duplicated between `backend/data/raw/` and `original_datasets/`, 3 chart PNGs duplicated between `reports/report_assets/` and `reports/report_assets/charts/`, and 1 `sample_image1.png` duplicated between `CropNexa_Report_Figures/` and `CropNexa_Report_Figures_Corrected/`.

## 7. Duplicate Files (Verified via SHA-256)

| # | Size (Bytes) | Size (MiB) | SHA-256 (Prefix) | Identical File Paths |
|---:|---:|---:|---|---|
| 1 | 56,222,102 | 53.62 MiB | `fe10fbf129b3` | `backend/data/raw/crop_apy.csv`<br>`original_datasets/crop_production/crop_apy_1997_2023.csv` |
| 2 | 18,938,058 | 18.06 MiB | `c5226c1ca946` | `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Output/4_India_GWLs_2000_2024_after_3sigma.csv`<br>`original_datasets/groundwater/groundwater_india.csv` |
| 3 | 16,945,448 | 16.16 MiB | `1318e848ef00` | `backend/data/raw/crop_upag.csv`<br>`original_datasets/crop_production/crop_upag_2013_2025.csv` |
| 4 | 2,623,615 | 2.50 MiB | `5b7313d84465` | `backend/data/raw/shc_district_aggregated.csv`<br>`original_datasets/soil_health_card/soil_health_card_india.csv` |
| 5 | 116,710 | 0.11 MiB | `6e4b9dc119d8` | `reports/report_assets/shap_importance_chart.png`<br>`reports/report_assets/charts/shap_importance_chart.png` |
| 6 | 101,372 | 0.10 MiB | `8856d2c8f776` | `reports/report_assets/dataset_coverage_chart.png`<br>`reports/report_assets/charts/dataset_coverage_chart.png` |
| 7 | 100,111 | 0.10 MiB | `dc89f9ca2dc2` | `reports/report_assets/ml_evaluation_chart.png`<br>`reports/report_assets/charts/ml_evaluation_chart.png` |
| 8 | 52,521 | 0.05 MiB | `a70490c78485` | `CropNexa_Final_Report/CropNexa_Report_Figures/sample_image1.png`<br>`CropNexa_Final_Report/CropNexa_Report_Figures_Corrected/sample_image1.png` |

## 8. Complete Document Inventory (All 62 Document Files)

| # | Filename | Relative Folder | Format | Size (Bytes) | CropNexa Related? | Retention Status |
|---:|---|---|---|---:|---|---|
| 1 | `AGRO_AI_Complete_Source_Code.ipynb` | `AGRO_COMPLETE_CODE_DOCUMENTATION` | `.ipynb` | 602,489 | Yes (Academic / Docs) | Archive / Retain as needed |
| 2 | `AGRO_AI_Complete_Source_Code.pdf` | `AGRO_COMPLETE_CODE_DOCUMENTATION` | `.pdf` | 1,243,726 | Yes (Academic / Docs) | Archive / Retain as needed |
| 3 | `AGRO_Source_Code_Coverage_Checklist.md` | `AGRO_COMPLETE_CODE_DOCUMENTATION` | `.md` | 3,376 | Yes (Academic / Docs) | Archive / Retain as needed |
| 4 | `AGRO_Source_Code_File_Inventory.md` | `AGRO_COMPLETE_CODE_DOCUMENTATION` | `.md` | 9,640 | Yes (Academic / Docs) | Archive / Retain as needed |
| 5 | `Ambulance Patent.docx` | `.` | `.docx` | 343,640 | No (External Patent Ref) | Safe to remove/move |
| 6 | `CropNexa_Conference_Research_Paper.docx` | `CropNexa_Conference_Paper` | `.docx` | 1,376,348 | Yes (Superseded Draft) | Archive / Safe to clean |
| 7 | `CropNexa_Conference_Research_Paper_FINAL_SUBMISSION.docx` | `CropNexa_Conference_Paper` | `.docx` | 1,378,580 | Yes (Academic / Docs) | Archive / Retain as needed |
| 8 | `CropNexa_Conference_Research_Paper_FINAL_SUBMISSION.pdf` | `CropNexa_Conference_Paper` | `.pdf` | 509,060 | Yes (Academic / Docs) | Archive / Retain as needed |
| 9 | `CropNexa_Conference_Research_Paper_Final.docx` | `CropNexa_Conference_Paper` | `.docx` | 1,378,694 | Yes (Superseded Draft) | Archive / Safe to clean |
| 10 | `CropNexa_Conference_Research_Paper_Final.pdf` | `CropNexa_Conference_Paper` | `.pdf` | 533,545 | Yes (Superseded Draft) | Archive / Safe to clean |
| 11 | `CropNexa_Conference_Research_Paper_Final_v2.docx` | `CropNexa_Conference_Paper` | `.docx` | 1,377,924 | Yes (Superseded Draft) | Archive / Safe to clean |
| 12 | `CropNexa_Conference_Research_Paper_Final_v2.pdf` | `CropNexa_Conference_Paper` | `.pdf` | 527,130 | Yes (Superseded Draft) | Archive / Safe to clean |
| 13 | `CropNexa_Final_Report   green clour edited.docx` | `CropNexa_Final_Report` | `.docx` | 3,745,346 | Yes (Superseded Draft) | Archive / Safe to clean |
| 14 | `CropNexa_Final_Report.docx` | `CropNexa_Final_Report` | `.docx` | 3,361,894 | Yes (Academic / Docs) | Archive / Retain as needed |
| 15 | `CropNexa_Final_Report.pdf` | `CropNexa_Final_Report` | `.pdf` | 1,772,246 | Yes (Academic / Docs) | Archive / Retain as needed |
| 16 | `CropNexa_Final_Report_Corrected.docx` | `CropNexa_Final_Report` | `.docx` | 3,874,176 | Yes (Academic / Docs) | Archive / Retain as needed |
| 17 | `CropNexa_Report_Verification.md` | `CropNexa_Final_Report` | `.md` | 3,846 | Yes (Academic / Docs) | Archive / Retain as needed |
| 18 | `final_report_links.md` | `CropNexa_Final_Report` | `.md` | 828 | Yes (Academic / Docs) | Archive / Retain as needed |
| 19 | `CropNexa_Final_Report.docx` | `CropNexa_Submission_Package` | `.docx` | 9,951,537 | Yes (Academic / Docs) | Archive / Retain as needed |
| 20 | `CropNexa_Final_Report.pdf` | `CropNexa_Submission_Package` | `.pdf` | 3,321,442 | Yes (Academic / Docs) | Archive / Retain as needed |
| 21 | `CropNexa_Final_Report.docx` | `CropNexa_Submission_Package_V2` | `.docx` | 4,700,522 | Yes (Academic / Docs) | Archive / Retain as needed |
| 22 | `CropNexa_Final_Report.pdf` | `CropNexa_Submission_Package_V2` | `.pdf` | 3,104,622 | Yes (Academic / Docs) | Archive / Retain as needed |
| 23 | `Mini Project report Sample.docx` | `.` | `.docx` | 74,742 | Yes (Academic / Docs) | Archive / Retain as needed |
| 24 | `README.md` | `.` | `.md` | 955 | Yes (Project/Data Config) | Retain |
| 25 | `SentimentAI_Enterprise_Patent_Specification.pdf` | `.` | `.pdf` | 420,443 | No (External Patent Ref) | Safe to remove/move |
| 26 | `1_filteration_code-checkpoint.ipynb` | `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Code/.ipynb_checkpoints` | `.ipynb` | 42,797 | Upstream CGWB Archive | Safe to archive/remove |
| 27 | `2_specific_yield_extraction-checkpoint.ipynb` | `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Code/.ipynb_checkpoints` | `.ipynb` | 95,629 | Upstream CGWB Archive | Safe to archive/remove |
| 28 | `1_filteration_code.ipynb` | `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Code` | `.ipynb` | 43,448 | Upstream CGWB Archive | Safe to archive/remove |
| 29 | `4_India_GWLs_2000_2024_after_3sigma_summary.xlsx` | `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Output` | `.xlsx` | 3,157,541 | Upstream CGWB Archive | Safe to archive/remove |
| 30 | `ReadMe.docx` | `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India` | `.docx` | 25,048 | Upstream CGWB Archive | Safe to archive/remove |
| 31 | `requirements.txt` | `backend` | `.txt` | 209 | Yes (Project/Data Config) | Retain |
| 32 | `README.md` | `original_datasets` | `.md` | 1,365 | Yes (Project/Data Config) | Retain |
| 33 | `PENDING_DOWNLOAD_INSTRUCTIONS.md` | `original_datasets/rainfall` | `.md` | 1,068 | Yes (Project/Data Config) | Retain |
| 34 | `data_dictionary.md` | `processed_datasets` | `.md` | 2,528 | Yes (Project/Data Config) | Retain |
| 35 | `BACKEND_API_DOCUMENTATION.md` | `project_documentation` | `.md` | 5,285 | Yes (Academic / Docs) | Archive / Retain as needed |
| 36 | `CLAUDE_REPORT_HANDOFF.md` | `project_documentation` | `.md` | 47,012 | Yes (Academic / Docs) | Archive / Retain as needed |
| 37 | `COMPLETE_PROJECT_DOCUMENTATION.md` | `project_documentation` | `.md` | 8,091 | Yes (Academic / Docs) | Archive / Retain as needed |
| 38 | `DATABASE_DOCUMENTATION.md` | `project_documentation` | `.md` | 6,588 | Yes (Academic / Docs) | Archive / Retain as needed |
| 39 | `DATASET_DOCUMENTATION.md` | `project_documentation` | `.md` | 7,500 | Yes (Academic / Docs) | Archive / Retain as needed |
| 40 | `FINAL_TECHNICAL_VERIFICATION.md` | `project_documentation` | `.md` | 15,269 | Yes (Academic / Docs) | Archive / Retain as needed |
| 41 | `FRONTEND_DOCUMENTATION.md` | `project_documentation` | `.md` | 5,369 | Yes (Academic / Docs) | Archive / Retain as needed |
| 42 | `MACHINE_LEARNING_DOCUMENTATION.md` | `project_documentation` | `.md` | 7,797 | Yes (Academic / Docs) | Archive / Retain as needed |
| 43 | `PROJECT_ARCHITECTURE.md` | `project_documentation` | `.md` | 4,071 | Yes (Academic / Docs) | Archive / Retain as needed |
| 44 | `PROJECT_DIRECTORY_STRUCTURE.txt` | `project_documentation` | `.txt` | 10,028 | Yes (Academic / Docs) | Archive / Retain as needed |
| 45 | `PROJECT_FACTS_AND_VERIFICATION.md` | `project_documentation` | `.md` | 2,123 | Yes (Academic / Docs) | Archive / Retain as needed |
| 46 | `RESULTS_AND_EVALUATION.md` | `project_documentation` | `.md` | 3,657 | Yes (Academic / Docs) | Archive / Retain as needed |
| 47 | `TESTING_AND_LIMITATIONS.md` | `project_documentation` | `.md` | 4,152 | Yes (Academic / Docs) | Archive / Retain as needed |
| 48 | `WATER_INTELLIGENCE_DOCUMENTATION.md` | `project_documentation` | `.md` | 4,834 | Yes (Academic / Docs) | Archive / Retain as needed |
| 49 | `BACKEND_API_DOCUMENTATION.md` | `project_documentation_for_claude` | `.md` | 2,963 | Yes (Academic / Docs) | Archive / Retain as needed |
| 50 | `COMPLETE_PROJECT_ARCHITECTURE.md` | `project_documentation_for_claude` | `.md` | 4,248 | Yes (Academic / Docs) | Archive / Retain as needed |
| 51 | `DATASET_DOCUMENTATION.md` | `project_documentation_for_claude` | `.md` | 4,229 | Yes (Academic / Docs) | Archive / Retain as needed |
| 52 | `FRONTEND_DOCUMENTATION.md` | `project_documentation_for_claude` | `.md` | 3,644 | Yes (Academic / Docs) | Archive / Retain as needed |
| 53 | `MACHINE_LEARNING_DOCUMENTATION.md` | `project_documentation_for_claude` | `.md` | 3,342 | Yes (Academic / Docs) | Archive / Retain as needed |
| 54 | `MASTER_PROJECT_CONTEXT.md` | `project_documentation_for_claude` | `.md` | 4,141 | Yes (Academic / Docs) | Archive / Retain as needed |
| 55 | `PROJECT_FILE_INDEX.md` | `project_documentation_for_claude` | `.md` | 2,438 | Yes (Academic / Docs) | Archive / Retain as needed |
| 56 | `PROJECT_REPORT_PROMPT_FOR_CLAUDE.md` | `project_documentation_for_claude` | `.md` | 2,566 | Yes (Academic / Docs) | Archive / Retain as needed |
| 57 | `REFERENCES_AND_DATA_SOURCES.md` | `project_documentation_for_claude` | `.md` | 2,096 | Yes (Academic / Docs) | Archive / Retain as needed |
| 58 | `TESTING_AND_RESULTS.md` | `project_documentation_for_claude` | `.md` | 1,939 | Yes (Academic / Docs) | Archive / Retain as needed |
| 59 | `VERIFICATION_AND_GAPS.md` | `project_documentation_for_claude` | `.md` | 989 | Yes (Academic / Docs) | Archive / Retain as needed |
| 60 | `WATER_INTELLIGENCE_DOCUMENTATION.md` | `project_documentation_for_claude` | `.md` | 1,740 | Yes (Academic / Docs) | Archive / Retain as needed |
| 61 | `AI_Based_Smart_Crop_Recommendation_System_Final_Report.docx` | `reports` | `.docx` | 1,646,852 | Yes (Superseded Draft) | Archive / Safe to clean |
| 62 | `AI_Based_Smart_Crop_Recommendation_System_Final_Report.pdf` | `reports` | `.pdf` | 1,016,514 | Yes (Superseded Draft) | Archive / Safe to clean |

## 9. Large Files and Storage Consumption (>= 10 MiB)

| File Path | Size (Bytes) | Size (MiB) | Category |
|---|---:|---:|---|
| `miniproject2aksd.zip` | 438,385,465 | 418.08 MiB | Backup ZIP |
| `backend/data/processed/agri_india.db` | 159,186,944 | 151.81 MiB | Runtime DB/Model |
| `original_datasets/crop_production/crop_production_india.csv` | 78,758,133 | 75.11 MiB | Dataset |
| `processed_datasets/crop_production_cleaned.csv` | 68,610,310 | 65.43 MiB | Dataset |
| `backend/data/models/rf_model.joblib` | 67,266,777 | 64.15 MiB | Runtime DB/Model |
| `backend/data/raw/crop_apy.csv` | 56,222,102 | 53.62 MiB | Dataset |
| `original_datasets/crop_production/crop_apy_1997_2023.csv` | 56,222,102 | 53.62 MiB | Dataset |
| `backend/data/raw/groundwater_india.zip` | 26,748,854 | 25.51 MiB | Backup ZIP |
| `processed_datasets/weather_daily_cleaned.csv` | 25,914,095 | 24.71 MiB | Dataset |
| `original_datasets/weather/nasa_power_weather_india.csv` | 24,196,358 | 23.08 MiB | Dataset |
| `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Input/1_India_GWLs_2000_2024_wells_within_India.csv` | 19,805,100 | 18.89 MiB | Dataset |
| `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Output/2_India_GWLs_2000_2024_nonzero_obs.csv` | 19,751,253 | 18.84 MiB | Dataset |
| `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Output/3_India_GWLs_2000_2024_non_negative_obs.csv` | 19,016,241 | 18.14 MiB | Dataset |
| `backend/data/raw/groundwater/Quality_controlled_groundwater_levels_over_India/Output/4_India_GWLs_2000_2024_after_3sigma.csv` | 18,938,058 | 18.06 MiB | Dataset |
| `original_datasets/groundwater/groundwater_india.csv` | 18,938,058 | 18.06 MiB | Dataset |
| `backend/data/raw/crop_upag.csv` | 16,945,448 | 16.16 MiB | Dataset |
| `original_datasets/crop_production/crop_upag_2013_2025.csv` | 16,945,448 | 16.16 MiB | Dataset |

## 10. Risk Assessment

- **Removing `backend/app/`, `backend/data/processed/`, `backend/data/models/`, or `frontend/src/`:** **CRITICAL** — Breaks FastAPI startup, ML inference, SHAP explainability, SQLite queries, or React UI.
- **Removing `frontend/node_modules/` or `frontend/dist/`:** **LOW** — Regenerable via `npm install` and `npm run build`.
- **Removing `backend/data/raw/` or `original_datasets/`:** **MEDIUM** — Runtime app keeps working, but offline ETL (`build_integrated_db.py`) cannot be re-run from local files.
- **Removing `miniproject2aksd.zip`, `Ambulance Patent.docx`, `SentimentAI_Enterprise_Patent_Specification.pdf`, or unreferenced CGWB archive intermediates:** **NONE** — Zero runtime, build, or test impact.

## 11. Cleanup Recommendations (Actionable After Your Review)

- **Must Retain (Core App):** `backend/app/`, `backend/data/processed/`, `backend/data/models/`, `backend/scripts/`, `backend/tests/`, `backend/requirements.txt`, `frontend/src/`, `frontend/*.json|ts|js|html`, `.gitignore`, `README.md`.
- **Safe Candidates for Future Cleanup:** `miniproject2aksd.zip` (`418.08 MiB`), `Ambulance Patent.docx`, `SentimentAI_Enterprise_Patent_Specification.pdf`, 21 unreferenced Figshare CGWB files under `backend/data/raw/groundwater/`, 4 duplicate PNGs, and `__pycache__`/`.pytest_cache`.
- **Archive Rather Than Delete:** Final academic deliverables (`CropNexa_Submission_Package_V2/`, `CropNexa_Conference_Paper/CropNexa_Conference_Research_Paper_FINAL_SUBMISSION.*`, `AGRO_COMPLETE_CODE_DOCUMENTATION/`, `project_documentation/`), and `original_datasets/` / `processed_datasets/`.
- **Manual Verification Before Cleanup:** Earlier superseded report/paper drafts (`reports/AI_Based_*`, `CropNexa_Final_Report/*green clour*`, `CropNexa_Submission_Package/` V1, older conference drafts) and whether you need offline ETL raw CSVs in `backend/data/raw/` vs `original_datasets/`.

## 12. Final Statistics (Mutually Exclusive Breakdown)

| Category | Count |
|---|---:|
| Total files | 10,320 |
| Total folders | 917 |
| Definitely used files (core app, configs, scripts, tests, models, DB) | 77 |
| Potentially unused files (offline ETL raw/exports, docs, reports) | 155 |
| Confirmed unused files (unrelated, backup zip, unref CGWB archive, dup copies) | 36 |
| Generated build artifacts (`frontend/dist/`) | 19 |
| Dependency / VCS / cache files (`node_modules`, `.git`, `__pycache__`, `.pytest_cache`) | 10,033 |
| **Check Sum (Used + Potentially Unused + Confirmed Unused + Build + Dep/Cache)** | **10,320** |

### Additional Non-Exclusive Asset Counts (Overlap with Categories Above)

| Asset Type | Count |
|---|---:|
| Python files (`.py`) | 22 |
| JS/TS files (`.js`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.mts`, `.cts`, incl. `node_modules` & `dist`) | 6,757 |
| Dataset files (non-dep `.csv`, `.xlsx`, `.db`, data `.json`) | 42 |
| Model files (`backend/data/models/`) | 5 |
| Document files (`.pdf`, `.docx`, `.md`, `.txt`, `.ipynb`, `.xlsx`) | 62 |
| Image / icon files (non-dep `.png`, `.svg`, `.tif`) | 111 |
| Exact duplicate secondary files (SHA-256) | 8 |
| Files requiring manual verification | 155 |