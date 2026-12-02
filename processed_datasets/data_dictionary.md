# Processed Datasets — Data Dictionary

## 1. `soil_health_card_cleaned.csv`
- `year`: Soil Health Card testing cycle (`2023-24`, `2024-25`)
- `state_name`, `state_code`: Canonical State/UT name and LGD state code
- `district_name`, `district_code`: District name and LGD district code
- `nutrient_type`: `Macro` or `Micro`
- `nutrient_name`: One of 12 SHC parameters (Nitrogen, Phosphorus, Potassium, pH, Organic Carbon, Electrical Conductivity, Sulphur, Zinc, Boron, Iron, Manganese, Copper)
- `nutrient_level`: Official SHC lab classification (`Low`/`Medium`/`High`, `Acidic`/`Neutral`/`Alkaline`, `Non Saline`/`Saline`, `Deficient`/`Sufficient`)
- `sample_count`: Number of tested soil samples in that category

## 2. `crop_production_cleaned.csv`
- `year`: Agricultural year (`1997-1998` to `2024-2025`)
- `state_name`, `lgd_state_code`, `district_name`, `lgd_district_code`: LGD-aligned location identifiers
- `crop_name`, `crop_type`, `season`: Crop name, category, and season (`Kharif`, `Rabi`, `Summer`, `Whole Year`, etc.)
- `area_ha`: Cultivated area in Hectares
- `production_tonnes`: Crop production in Metric Tonnes
- `yield_t_ha`: Yield standardized to Tonnes per Hectare (UPAG `kg/ha` converted by `/ 1000`)
- `source`: `MoAFW APY` or `MoAFW UPAG`

## 3. `weather_daily_cleaned.csv` & `weather_seasonal_features.csv`
- Source: NASA POWER Daily Agroclimatology API (`community=AG`)
- `T2M_C`, `T2M_MAX_C`, `T2M_MIN_C`: 2-meter air temperature (°C)
- `RH2M_PCT`: 2-meter relative humidity (%)
- `PRECTOTCORR_MM`: Corrected daily precipitation (mm/day)
- `ALLSKY_SFC_SW_DWN_KWH_M2`: All-sky surface shortwave downward solar irradiance (kWh/m²/day)

## 4. `groundwater_cleaned.csv`
- Source: CGWB Quality-Controlled Groundwater Levels over India (`doi:10.6084/m9.figshare.29293877.v3`)
- `station_count`: Number of quality-controlled CGWB monitoring wells in the district
- `mean_depth_m`, `pre_monsoon_depth_m`, `post_monsoon_depth_m`: Water level in meters below ground level (`m bgl`). Note: depth does not equal pump discharge.
- `specific_yield`: Aquifer specific yield (`Reference_Sy`, dimensionless fraction)

## 5. `india_agriculture_integrated.csv`, `district_coverage_report.csv`, `unmatched_districts.csv`
- Unified district-level master table with `district_key` (`State::NormalizedDistrict`), completeness flags (`has_shc`, `has_crop`, `has_groundwater`, `has_weather_coords`), and honest identification of partial/missing districts without artificial imputation.
