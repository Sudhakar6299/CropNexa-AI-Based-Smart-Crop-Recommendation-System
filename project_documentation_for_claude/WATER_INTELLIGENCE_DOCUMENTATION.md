# 7. Water Intelligence Documentation — KrishiDrishti AI

## 7.1 Five Water Sources (`backend/app/services/water_service.py`)
1. **Rainwater (`Rainfall`)**: Gross seasonal rainfall from NASA POWER `PRECTOTCORR`, converted to effective root-zone rainfall using a `0.72` retention factor (`min(seasonal_rain_mm * 0.72, demand_mm * 1.15)`), labelled as **Modelled / Proxy Estimate**.
2. **Farm Pond**: Farmer-entered storage in `mm` (defaults to `0.0 mm`), labelled **Farmer-Entered**.
3. **Canal**: Farmer-entered command allocation in `mm` (defaults to `0.0 mm`), labelled **Farmer-Entered**.
4. **Borewell**: Farmer-entered irrigation in `mm` (defaults to `0.0 mm`), paired with **Measured CGWB** district groundwater depth (`m bgl`) and `specific_yield` for aquifer context only.
5. **Open Well**: Farmer-entered irrigation in `mm` (defaults to `0.0 mm`), paired with **Measured CGWB** dug-well counts and pre/post-monsoon depths (`May` vs `Nov`).

## 7.2 Formulas & Calculations
- `total_available_mm = effective_rain_mm + farm_pond_mm + canal_mm + borewell_mm + open_well_mm`
- `estimated_deficit_mm = max(0.0, crop_water_demand_mm - total_available_mm)`
- `water_suitability_pct = min(100.0, (total_available_mm / crop_water_demand_mm) * 100.0)`
- Crop water requirements (`water_req_mm` in `backend/app/config.py`) are documented per crop (e.g., Rice `1200 mm`, Sugarcane `1650 mm`, Wheat `450 mm`, Bajra `320 mm`).

## 7.3 Key Scientific Safeguards
- **Groundwater depth ≠ borewell discharge**: Static water level (`m bgl`) is never converted into pump discharge (`L/s`) or fabricated irrigation volumes.
- **No fabricated irrigation**: All non-rainfall irrigation sources default to `0 mm` unless explicitly entered by the user.
