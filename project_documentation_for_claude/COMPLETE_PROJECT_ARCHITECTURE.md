# 2. Complete Project Architecture — KrishiDrishti AI

## 2.1 High-Level Architecture
KrishiDrishti AI follows a decoupled **Client–Server–ML–Data Pipeline** architecture:
- **Frontend (`frontend/`)**: React 18 + TypeScript + Vite SPA on port `5173`, using Tailwind CSS, Lucide icons, `d3-geo` + `topojson-client` for the India map, and `Recharts` for charts and Sankey diagrams. All API calls use relative `/api/...` paths proxied by Vite (`frontend/vite.config.ts`) to `http://127.0.0.1:8000`.
- **Backend (`backend/app/`)**: FastAPI + Uvicorn REST API on `127.0.0.1:8000` with 7 modular routers (`locations`, `overview`, `soil`, `weather`, `water`, `crops`, `recommend`) and static SVG crop illustration serving (`/static/crops/*.svg`).
- **Database (`backend/data/processed/agri_india.db`)**: SQLite database with 5 indexed tables (`districts`, `shc_nutrients`, `crop_production`, `groundwater_districts`, `weather_cache`).
- **ML & XAI Engine (`backend/app/services/ml_service.py`)**: Loads serialized `rf_model.joblib`, `xgb_model.joblib`, `label_encoder.joblib`, `model_metadata.json`, and `shap_global.json`, computing real-time Top-3 recommendations and `shap.TreeExplainer` local attributions.
- **Offline Data & Training Pipeline (`backend/scripts/`)**: Automated scripts for dataset acquisition (`acquire_data.py`), weather collection (`collect_india_weather.py`), SQLite integration (`build_integrated_db.py`), CSV export (`export_structured_datasets.py`), and ML training (`train_models.py`).

## 2.2 Overall System Architecture (Mermaid)
```mermaid
flowchart LR
    U[Farmer / Evaluator Browser] -->|HTTP :5173| VITE[React + Vite Frontend]
    VITE -->|Proxy /api & /static| API[FastAPI Backend :8000]
    API --> DL[data_loader.py]
    API --> WS[weather_service.py]
    API --> WAT[water_service.py]
    API --> ML[ml_service.py]
    DL --> DB[(SQLite: agri_india.db)]
    WAT --> DB
    WS --> DB
    WS -->|Cache Miss| NASA[NASA POWER Daily API]
    ML --> MODELS[(RF + XGBoost + SHAP Artifacts)]
```

## 2.3 Level 0 & Level 1 Data Flow Diagrams (DFD)
### Level 0 DFD
```mermaid
flowchart LR
    User((User / Farmer)) -->|State, District, Season, Farm Inputs| SYS[KrishiDrishti AI System]
    SYS -->|Top 3 Crops, Water Balance, Soil/Weather/History Charts, Explanations| User
    NASA((NASA POWER API)) -->|Daily Weather JSON| SYS
    GOV((SHC / APY / CGWB Datasets)) -->|Authenticated Agricultural Data| SYS
```

### Level 1 DFD
```mermaid
flowchart TD
    U((User)) -->|Selects State/District/Season| P1[1.0 Location & Coverage Resolver]
    P1 -->|district_key, lat, lon| DB[(agri_india.db)]
    U -->|Optional Soil & Irrigation Inputs| P2[2.0 Crop Recommendation & Suitability Engine]
    DB -->|SHC Soil Vector| P2
    P3[3.0 Weather & Water Intelligence] -->|NASA POWER Rainfall/Temp/RH + CGWB Depth| P2
    P2 -->|Feature Vector X| P4[4.0 RF/XGBoost + SHAP Explainer]
    P4 -->|Top 3 Crops, Confidence, SHAP Values| U
    P3 -->|5-Source Water Balance & Sankey| U
    DB -->|1997-2025 APY/UPAG| P5[5.0 Historical Crop Analytics] -->|Trends & Comparisons| U
```

## 2.4 Data Acquisition & Preprocessing Workflow
```mermaid
flowchart TD
    S1[CKAN SQL: Soil Health Card] --> RAW[backend/data/raw/]
    S2[India Data Portal: APY & UPAG] --> RAW
    S3[Figshare: CGWB Groundwater ZIP] --> RAW
    S4[GitHub: India TopoJSON 36 States/UTs] --> RAW
    RAW --> BDB[build_integrated_db.py]
    BDB --> DB[(agri_india.db)]
    DB --> CW[collect_india_weather.py -> NASA POWER]
    CW --> DB
    DB --> EXP[export_structured_datasets.py]
    EXP --> ORIG[original_datasets/*.csv]
    EXP --> PROC[processed_datasets/*.csv]
```

## 2.5 Technology Stack (Verified from `package.json` & Python Environment)
- **Frontend**: React `^18.3.1`, TypeScript `^5.6.3`, Vite `^5.4.11`, Tailwind CSS `^3.4.16`, Lucide React `^0.469.0`, Recharts `^2.15.0`, `d3-geo` `^3.1.1`, `topojson-client` `^3.1.0`.
- **Backend**: Python `3.14.6`, FastAPI `0.139.0`, Uvicorn `0.51.0`, Pydantic `2.13.4`, SQLite3 (stdlib), Requests `2.34.2`.
- **Machine Learning**: Scikit-Learn `1.9.1`, XGBoost `3.4.1`, SHAP `0.54.1`, Joblib `1.6.0`, Pandas `3.1.0`, NumPy `2.5.4`, SciPy `1.18.1`.
- **Testing**: Pytest `9.1.1` (`fastapi.testclient.TestClient`).
