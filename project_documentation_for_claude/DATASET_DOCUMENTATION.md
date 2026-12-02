# 3. Dataset Documentation — KrishiDrishti AI

All original downloaded datasets are stored separately in `original_datasets/` (with `dataset_manifest.csv` and `README.md`), and all cleaned/integrated datasets are stored in `processed_datasets/` (with `data_dictionary.md`).

## 3.1 Original Datasets (`original_datasets/`) — Verified Counts

| Dataset | File Path | Rows | Cols | Date Range | Coverage | Status |
|---|---|---:|---:|---|---|---|
| Soil Health Card | `original_datasets/soil_health_card/soil_health_card_india.csv` | `40,484` | `9` | `2023-24` to `2024-25` | 32 States/UTs, 735 Districts | `downloaded_verified` |
| Crop Production (Unified) | `original_datasets/crop_production/crop_production_india.csv` | `611,548` | `16` | `1997-1998` to `2024-2025` | 34 States/UTs, 762 Districts | `downloaded_verified` |
| Crop APY Source | `original_datasets/crop_production/crop_apy_1997_2023.csv` | `455,359` | `16` | `1997-1998` to `2022-2023` | All-India | `downloaded_verified` |
| Crop UPAG Source | `original_datasets/crop_production/crop_upag_2013_2025.csv` | `156,189` | `13` | `2013-2014` to `2024-2025` | All-India | `downloaded_verified` |
| NASA POWER Weather | `original_datasets/weather/nasa_power_weather_india.csv` | `270,830` | `13` | `2025-11-27` to `2026-11-26` | 36 States/UTs, 740 Districts | `downloaded_verified` |
| CGWB Groundwater | `original_datasets/groundwater/groundwater_india.csv` | `31,169` | `120` | `2000` to `2024` | 28 States/UTs, 609 Districts | `downloaded_verified` |
| IMD 0.25° Rainfall | `original_datasets/rainfall/PENDING_DOWNLOAD_INSTRUCTIONS.md` | `0` | — | Pending | Pending | `pending_manual_download` |

## 3.2 Processed Datasets (`processed_datasets/`) — Verified Counts
- `soil_health_card_cleaned.csv`: `40,484` rows, `11` cols (`norm_dist`, `district_key` added; `Soil Ph` standardized to `pH`).
- `crop_production_cleaned.csv`: `537,590` rows, `15` cols (deduplicated `(year, district_key, crop_name, season)`, UPAG `kg/ha` converted to `tonnes/ha`).
- `weather_daily_cleaned.csv`: `270,830` rows, `14` cols (adds `season`: Kharif/Rabi/Summer).
- `weather_seasonal_features.csv`: `2,226` rows, `14` cols (district × season aggregates).
- `groundwater_cleaned.csv`: `596` rows, `14` cols (district-level well counts, mean/min/max/pre-monsoon/post-monsoon depth in `m bgl`, `specific_yield`, dug vs. bore well counts).
- `district_coverage_report.csv`: `815` rows, `19` cols (`521` complete, `260` partial, `34` minimal).
- `unmatched_districts.csv`: `294` rows, `20` cols (honest listing of districts missing 1+ source datasets with `missing_sources` reason).
- `india_agriculture_integrated.csv`: `815` rows, `32` cols (unified district master joining SHC weighted indices, annual weather, groundwater, and coverage flags).

## 3.3 Dataset-Specific Details & Limitations
- **Dataset A — Soil Health Card**: Aggregated via CKAN SQL (`024cf507-4281-4c89-a40e-37b5add3a4df`) across 12 parameters (`Nitrogen`, `Phosphorus`, `Potassium`, `pH`, `Organic Carbon`, `Electrical Conductivity`, `Sulphur`, `Zinc`, `Boron`, `Iron`, `Manganese`, `Copper`). *Limitation*: Source provides categorical sample counts (`Low/Medium/High`, `Acidic/Neutral/Alkaline`, `Sufficient/Deficient`), not raw continuous lab readings; continuous indices are weighted category midpoints (`SHC_MIDPOINTS` in `data_loader.py`).
- **Dataset B — Crop Production**: Unified MoAFW APY + UPAG. *Limitation*: Historical cultivation reflects farmer adoption, MSP, and irrigation access—not scientific proof of optimal suitability.
- **Dataset C — NASA POWER Weather**: Daily `T2M`, `T2M_MAX`, `T2M_MIN`, `RH2M`, `PRECTOTCORR`, `ALLSKY_SFC_SW_DWN` fetched for `745` unique district coordinate cells (`0` errors). *Limitation*: Satellite/reanalysis historical climatology, not live weather forecasts.
- **Dataset D — Groundwater**: CGWB quality-controlled dataset (`doi:10.6084/m9.figshare.29293877.v3`). *Limitation*: Static water depth (`m bgl`) is **not** equivalent to borewell pump discharge (`L/s`).
- **Dataset E — IMD Rainfall**: DNS resolution to `imdpune.gov.in` failed during automated acquisition; marked `pending_manual_download` with manual NetCDF conversion instructions.
