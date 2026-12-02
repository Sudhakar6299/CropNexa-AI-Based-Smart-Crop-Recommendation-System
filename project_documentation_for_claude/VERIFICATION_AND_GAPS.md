# 12. Verification & Gaps — KrishiDrishti AI

## 12.1 Verified Directly from Disk & Execution
- All 5 SQLite tables and exact row counts in `backend/data/processed/agri_india.db`.
- All CSV row/column counts in `original_datasets/` and `processed_datasets/`.
- ML training (`train_models.py`) and 5-Fold StratifiedKFold OOF metrics (`model_metadata.json`).
- Backend `pytest` (`4 passed in 31.00s`) and Frontend `tsc && vite build` (`0` errors).
- All 13 FastAPI endpoints and 8 React pages verified in source code.

## 12.2 Unverified / Pending Items
- **Browser UI Screenshots & Console Log Check**: Not captured automatically because Chrome remote debugging (`DevToolsActivePort`) was not active on the host machine.
- **IMD 0.25° NetCDF Rainfall**: Marked `pending_manual_download` due to `imdpune.gov.in` DNS resolution failure.
- **Academic Metadata**: Student names, roll numbers, college name, department, and guide name are not in the repository (`[TO BE FILLED BY STUDENT]`).
