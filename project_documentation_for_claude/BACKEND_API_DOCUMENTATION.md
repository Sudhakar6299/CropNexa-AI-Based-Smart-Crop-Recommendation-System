# 6. Backend & API Documentation — KrishiDrishti AI

## 6.1 FastAPI Application (`backend/app/main.py`)
- Serves CORS-enabled REST APIs on `http://127.0.0.1:8000` and mounts `/static` (`backend/app/static/`) for botanical crop SVGs (`/static/crops/*.svg`).

## 6.2 Verified API Endpoints
| Method | Path | Router File | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | `main.py` | Health check (`{"status": "ok"}`) |
| `GET` | `/api/locations/states` | `locations.py` | Lists all 36 States/UTs with coverage counts |
| `GET` | `/api/locations/districts` | `locations.py` | Lists districts (optionally filtered by `state_name`) |
| `GET` | `/api/locations/topojson` | `locations.py` | Returns `india_map.topojson.json` |
| `GET` | `/api/locations/coverage` | `locations.py` | Returns `coverage_report.json` |
| `GET` | `/api/overview` | `overview.py` | Aggregated dashboard overview (soil, weather, water, top 3 crops, insights) |
| `GET` | `/api/soil` | `soil.py` | District/State/All-India Soil Health Card nutrient breakdown |
| `GET` | `/api/weather` | `weather.py` | NASA POWER daily/monthly/seasonal weather (`days=30..365`) |
| `GET` | `/api/water` | `water.py` | 5-source water balance, Sankey nodes/links, CGWB context |
| `POST` | `/api/water/assess` | `water.py` | Same water assessment via JSON body (`WaterAssessmentRequest`) |
| `GET` | `/api/crops/historical` | `crops.py` | Filtered historical APY/UPAG aggregations & trends |
| `POST` | `/api/recommend` | `recommend.py` | Top 3 crop recommendations + suitability + SHAP (`RecommendationRequest`) |
| `GET` | `/api/xai/summary` | `recommend.py` | Global SHAP importance, beeswarm points, OOF model metrics |

## 6.3 SQLite Database Schema (`backend/data/processed/agri_india.db`)
- **`districts`** (`815` rows): `district_key`, `state_name`, `lgd_state_code`, `district_name`, `norm_dist`, `lgd_district_code`, `map_dt_code`, `latitude`, `longitude`, `has_shc`, `has_crop`, `has_groundwater`, `has_weather_coords`, `completeness_status`, `shc_total_samples`, `crop_record_count`, `gw_station_count`, `gw_mean_depth_m`, `top_crop`.
- **`shc_nutrients`** (`40,484` rows): `year`, `state_name`, `state_code`, `district_name`, `district_code`, `nutrient_type`, `nutrient_name`, `nutrient_level`, `sample_count`, `norm_dist`, `district_key`.
- **`crop_production`** (`537,590` rows): `year`, `state_name`, `lgd_state_code`, `district_name`, `lgd_district_code`, `crop_name`, `crop_type`, `season`, `area_ha`, `production_tonnes`, `yield_t_ha`, `source`, `norm_dist`, `district_key`, `year_start`.
- **`groundwater_districts`** (`596` rows): `district_key`, `state_name`, `norm_dist`, `district_name`, `station_count`, `mean_depth_m`, `min_depth_m`, `max_depth_m`, `pre_monsoon_depth_m`, `post_monsoon_depth_m`, `avg_well_depth_m`, `specific_yield`, `dug_well_count`, `bore_well_count`.
- **`weather_cache`** (`749` rows): `cache_key` (PK), `latitude`, `longitude`, `fetched_at`, `payload_json`.
