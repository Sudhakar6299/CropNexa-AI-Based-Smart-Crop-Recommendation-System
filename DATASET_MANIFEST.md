# CropNexa – Dataset Manifest

| Dataset / Artifact | Relative Path | Purpose | Source | Runtime? | Training? | Reproducibility? |
|---|---|---|---|---|---|---|
| Integrated SQLite DB | `backend/data/processed/agri_india.db` | Master districts, SHC, APY/UPAG, CGWB, weather cache | `build_integrated_db.py` | **Yes** | **Yes** | **Yes** |
| Coverage Audit JSON | `backend/data/processed/coverage_report.json` | 36-State/UT & 815-district coverage metadata | `build_integrated_db.py` | **Yes** | No | **Yes** |
| India TopoJSON | `backend/data/processed/india_map.topojson.json` | State & district choropleth polygons | `acquire_data.py` / GitHub | **Yes** | No | **Yes** |
| Random Forest Model | `backend/data/models/rf_model.joblib` | 18-crop RF classifier (`64.15 MiB`) | `train_models.py` | **Yes** | Output | **Yes** |
| XGBoost Model | `backend/data/models/xgb_model.joblib` | 18-crop XGBoost classifier (`6.29 MiB`) | `train_models.py` | **Yes** | Output | **Yes** |
| Label Encoder | `backend/data/models/label_encoder.joblib` | 18-class crop label encoder | `train_models.py` | **Yes** | Output | **Yes** |
| Model Metadata & SHAP | `backend/data/models/model_metadata.json`, `shap_global.json` | OOF CV metrics & global SHAP (`n=216`) | `train_models.py` | **Yes** | Output | **Yes** |
| Original Exports | `original_datasets/` (`9` files) | Structured archive of SHC, APY, UPAG, CGWB, NASA POWER | `export_structured_datasets.py` | No | No | **Yes** |
| Processed Exports | `processed_datasets/` (`9` files) | Cleaned CSVs, coverage report, `unmatched_districts.csv` | `export_structured_datasets.py` | No | No | **Yes** |
| Raw ETL Inputs | `backend/data/raw/` | Raw downloads for `build_integrated_db.py` | `acquire_data.py` | No | No | **Yes** (ETL) |
