# 9. References & Data Sources — KrishiDrishti AI

## 9.1 Verified Agricultural & Environmental Datasets
1. **Department of Agriculture & Farmers Welfare (DA&FW) / India Data Portal** — *Soil Health Card (SHC) Nutrient Analysis*. URL: `https://ckandev.indiadataportal.com/dataset/soil-health-card/resource/024cf507-4281-4c89-a40e-37b5add3a4df` (Used for 12 soil parameters across 735–738 districts, 2023–25).
2. **Ministry of Agriculture & Farmers Welfare (MoAFW) / data.gov.in / India Data Portal** — *District-Wise, Season-Wise Crop Production Statistics (APY & UPAG)*. URL: `https://data.gov.in/catalog/district-wise-season-wise-crop-production-statistics-0` (Used for 1997–2025 historical area, production, and yield).
3. **NASA Langley Research Center** — *NASA POWER Project: Daily Agroclimatology (`community=AG`)*. URL: `https://power.larc.nasa.gov/docs/services/api/temporal/daily/` (Used for `T2M`, `T2M_MAX`, `T2M_MIN`, `RH2M`, `PRECTOTCORR`, `ALLSKY_SFC_SW_DWN` across 745 district coordinate cells).
4. **Central Ground Water Board (CGWB) / Figshare** — *Quality-controlled reliable groundwater level data with corresponding specific yield over India*. DOI: `https://doi.org/10.6084/m9.figshare.29293877.v3` (Used for 2000–2024 water levels and `Reference_Sy`).
5. **India Maps Data (TopoJSON)** — `https://raw.githubusercontent.com/udit-001/india-maps-data/main/topojson/india.json` (Used for 36 State/UT and 724 district boundaries).
6. **IMD Pune 0.25° Gridded Rainfall** — `https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_NetCDF.html` (*Not integrated; marked `pending_manual_download`*).

## 9.2 Software & ML Documentation
- **FastAPI**: `https://fastapi.tiangolo.com/` (`0.139.0`)
- **React & Vite**: `https://react.dev/` (`18.3.1`), `https://vitejs.dev/` (`5.4.11`)
- **Scikit-Learn**: `https://scikit-learn.org/` (`1.9.1`)
- **XGBoost**: `https://xgboost.readthedocs.io/` (`3.4.1`)
- **SHAP (Lundberg & Lee)**: `https://shap.readthedocs.io/` (`0.54.1`)
- **Recharts & d3-geo**: `https://recharts.org/` (`2.15.0`), `https://d3js.org/d3-geo` (`3.1.1`)
