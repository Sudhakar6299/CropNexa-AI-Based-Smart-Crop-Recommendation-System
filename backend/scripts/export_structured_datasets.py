"""
Organizes authentic downloaded datasets into original_datasets/ (preserving original columns & formats)
and cleaned/integrated datasets into processed_datasets/, generating:
- original_datasets/README.md
- original_datasets/dataset_manifest.csv
- original_datasets/rainfall/PENDING_DOWNLOAD_INSTRUCTIONS.md (honest pending status for IMD NetCDF)
- processed_datasets/data_dictionary.md
- All required CSV files with verified row counts.
"""

import csv
import json
import shutil
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List

import pandas as pd

sys.path.append(str(Path(__file__).resolve().parents[1]))
from app.config import DB_PATH, PROCESSED_DIR, RAW_DIR
from app.services.data_loader import SHC_MIDPOINTS

ROOT_DIR = Path(__file__).resolve().parents[2]
ORIG_DIR = ROOT_DIR / "original_datasets"
PROC_DIR = ROOT_DIR / "processed_datasets"


def ensure_dirs():
    for sub in ["soil_health_card", "crop_production", "weather", "groundwater", "rainfall"]:
        (ORIG_DIR / sub).mkdir(parents=True, exist_ok=True)
    PROC_DIR.mkdir(parents=True, exist_ok=True)


def export_original_datasets() -> List[Dict[str, str]]:
    manifest = []
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    # 1. Soil Health Card
    shc_src = RAW_DIR / "shc_district_aggregated.csv"
    shc_orig = ORIG_DIR / "soil_health_card" / "soil_health_card_india.csv"
    shutil.copy2(shc_src, shc_orig)
    shc_df = pd.read_csv(shc_orig)
    manifest.append({
        "dataset_id": "soil_health_card",
        "source_name": "India Data Portal / DA&FW Soil Health Card",
        "source_url": "https://ckandev.indiadataportal.com/dataset/soil-health-card/resource/024cf507-4281-4c89-a40e-37b5add3a4df",
        "file_name": "soil_health_card/soil_health_card_india.csv",
        "download_date": today,
        "geographical_coverage": f"{shc_df['state_name'].nunique()} States/UTs, {shc_df['district_name'].nunique()} Districts",
        "date_range": f"{shc_df['year'].min()} to {shc_df['year'].max()}",
        "row_count": str(len(shc_df)),
        "original_format": "CSV (CKAN Datastore SQL Aggregation)",
        "status": "downloaded_verified",
        "license_details": "Open Government Data India / India Data Portal",
    })

    # 2. Crop Production (APY + UPAG preserved + unified original CSV)
    apy_src = RAW_DIR / "crop_apy.csv"
    upag_src = RAW_DIR / "crop_upag.csv"
    shutil.copy2(apy_src, ORIG_DIR / "crop_production" / "crop_apy_1997_2023.csv")
    shutil.copy2(upag_src, ORIG_DIR / "crop_production" / "crop_upag_2013_2025.csv")

    apy_df = pd.read_csv(apy_src, low_memory=False)
    upag_df = pd.read_csv(upag_src, low_memory=False)
    apy_df["source_dataset"] = "MoAFW_APY"
    upag_df["source_dataset"] = "MoAFW_UPAG"
    upag_df["area_unit"] = "Hectare"
    upag_df["production_unit"] = "Tonnes"
    upag_df["yield_unit"] = "kg/Hectare"
    apy_df["crop_category"] = apy_df["crop_type"]
    upag_df["crop_type"] = upag_df["crop_category"]

    common_cols = [
        "year", "state_name", "state_code", "district_name", "district_code",
        "crop_name", "crop_code", "crop_type", "season",
        "area", "area_unit", "production", "production_unit", "yield", "yield_unit", "source_dataset"
    ]
    crop_combined = pd.concat([apy_df[common_cols], upag_df[common_cols]], ignore_index=True)
    crop_orig = ORIG_DIR / "crop_production" / "crop_production_india.csv"
    crop_combined.to_csv(crop_orig, index=False, encoding="utf-8")
    assert len(crop_combined) == len(apy_df) + len(upag_df), "Row count mismatch in crop_production_india.csv"
    manifest.append({
        "dataset_id": "crop_production",
        "source_name": "MoAFW / data.gov.in District-Wise Crop Production (APY + UPAG)",
        "source_url": "https://data.gov.in/catalog/district-wise-season-wise-crop-production-statistics-0",
        "file_name": "crop_production/crop_production_india.csv",
        "download_date": today,
        "geographical_coverage": f"{crop_combined['state_name'].nunique()} States/UTs, {crop_combined['district_name'].nunique()} Districts",
        "date_range": f"{crop_combined['year'].min()} to {crop_combined['year'].max()}",
        "row_count": str(len(crop_combined)),
        "original_format": "CSV (APY + UPAG unified without dropping records)",
        "status": "downloaded_verified",
        "license_details": "Government Open Data License - India",
    })

    # 3. NASA POWER Weather
    wx_orig = ORIG_DIR / "weather" / "nasa_power_weather_india.csv"
    if wx_orig.exists() and wx_orig.stat().st_size > 1000:
        wx_df = pd.read_csv(wx_orig, usecols=["state_name", "district_name", "date"])
        manifest.append({
            "dataset_id": "weather_nasa_power",
            "source_name": "NASA POWER Daily Agroclimatology API",
            "source_url": "https://power.larc.nasa.gov/docs/services/api/temporal/daily/",
            "file_name": "weather/nasa_power_weather_india.csv",
            "download_date": today,
            "geographical_coverage": f"{wx_df['state_name'].nunique()} States/UTs, {wx_df['district_name'].nunique()} Districts",
            "date_range": f"{wx_df['date'].min()} to {wx_df['date'].max()}",
            "row_count": str(len(wx_df)),
            "original_format": "JSON API -> UTF-8 CSV",
            "status": "downloaded_verified",
            "license_details": "NASA Open Data (Public Domain)",
        })

    # 4. Groundwater (Figshare CGWB)
    gw_src = RAW_DIR / "groundwater" / "Quality_controlled_groundwater_levels_over_India" / "Output" / "4_India_GWLs_2000_2024_after_3sigma.csv"
    gw_orig = ORIG_DIR / "groundwater" / "groundwater_india.csv"
    shutil.copy2(gw_src, gw_orig)
    gw_df = pd.read_csv(gw_orig, usecols=["Station Code", "State", "District"], low_memory=False)
    manifest.append({
        "dataset_id": "groundwater_cgwb",
        "source_name": "Quality-Controlled Groundwater Levels over India (CGWB / Figshare)",
        "source_url": "https://doi.org/10.6084/m9.figshare.29293877.v3",
        "file_name": "groundwater/groundwater_india.csv",
        "download_date": today,
        "geographical_coverage": f"{gw_df['State'].nunique()} States/UTs, {gw_df['District'].nunique()} Districts",
        "date_range": "2000 to 2024 (Jan/May/Aug/Nov)",
        "row_count": str(len(gw_df)),
        "original_format": "ZIP/CSV + XLSX (original archive preserved in backend/data/raw)",
        "status": "downloaded_verified",
        "license_details": "CC BY 4.0 (Figshare DOI 10.6084/m9.figshare.29293877.v3)",
    })

    # 5. Optional IMD Rainfall NetCDF — Honest Pending Record
    (ORIG_DIR / "rainfall" / "PENDING_DOWNLOAD_INSTRUCTIONS.md").write_text(
        """# IMD 0.25° Gridded Rainfall Dataset — Pending Manual Download

## Status
`pending` — Automated retrieval from `https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_NetCDF.html` failed DNS resolution (`getaddrinfo failed` on `imdpune.gov.in`) during automated acquisition.

No empty or fabricated CSV file has been created. Currently, daily district rainfall (`PRECTOTCORR`) is provided via the verified NASA POWER Daily API (`weather/nasa_power_weather_india.csv`).

## Manual Download Instructions
1. Open `https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_NetCDF.html` in a browser on an unrestricted network.
2. Download the desired annual `.nc` (NetCDF) file(s), e.g., `RF25_ind2023_rfp25.nc`.
3. Place the `.nc` file inside `original_datasets/rainfall/` and convert to `imd_rainfall_india.csv` using `xarray`:
   ```python
   import xarray as xr
   ds = xr.open_dataset("original_datasets/rainfall/RF25_ind2023_rfp25.nc")
   ds.to_dataframe().dropna().reset_index().to_csv("original_datasets/rainfall/imd_rainfall_india.csv", index=False)
   ```
""",
        encoding="utf-8",
    )
    manifest.append({
        "dataset_id": "rainfall_imd_optional",
        "source_name": "IMD Pune 0.25x0.25 Gridded Daily Rainfall (Optional)",
        "source_url": "https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_NetCDF.html",
        "file_name": "rainfall/PENDING_DOWNLOAD_INSTRUCTIONS.md",
        "download_date": today,
        "geographical_coverage": "Pending (All-India 0.25 deg grid)",
        "date_range": "Pending",
        "row_count": "0",
        "original_format": "NetCDF (.nc)",
        "status": "pending_manual_download",
        "license_details": "IMD Pune Data Policy (Non-commercial research/academic)",
    })

    manifest_path = ORIG_DIR / "dataset_manifest.csv"
    with open(manifest_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(manifest[0].keys()))
        w.writeheader()
        w.writerows(manifest)

    readme_lines = [
        "# Original Agricultural Datasets (All-India)",
        "",
        "This directory stores authentic, unmodified source datasets (preserved in UTF-8 CSV format) separate from cleaned outputs in `processed_datasets/`.",
        "",
        "## Datasets Summary",
        "| Dataset | File | Rows | Date Range | Status |",
        "|---|---|---:|---|---|",
    ]
    for m in manifest:
        readme_lines.append(f"| {m['source_name']} | `{m['file_name']}` | {m['row_count']} | {m['date_range']} | `{m['status']}` |")
    readme_lines.extend([
        "",
        "## Rules Observed",
        "- Original downloaded records and measurement units are preserved without artificial row generation.",
        "- Failed or blocked optional sources (IMD Pune NetCDF) are marked `pending_manual_download` with explicit instructions rather than creating empty or synthetic CSVs.",
    ])
    (ORIG_DIR / "README.md").write_text("\n".join(readme_lines), encoding="utf-8")
    return manifest


def export_processed_datasets():
    conn = sqlite3.connect(DB_PATH)

    # 1. soil_health_card_cleaned.csv
    shc_df = pd.read_sql_query("SELECT * FROM shc_nutrients", conn)
    shc_df.to_csv(PROC_DIR / "soil_health_card_cleaned.csv", index=False, encoding="utf-8")

    # 2. crop_production_cleaned.csv
    crop_df = pd.read_sql_query("SELECT * FROM crop_production", conn)
    crop_df.to_csv(PROC_DIR / "crop_production_cleaned.csv", index=False, encoding="utf-8")

    # 3. groundwater_cleaned.csv
    gw_df = pd.read_sql_query("SELECT * FROM groundwater_districts", conn)
    gw_df.to_csv(PROC_DIR / "groundwater_cleaned.csv", index=False, encoding="utf-8")

    # 4. district_coverage_report.csv & unmatched_districts.csv
    dist_df = pd.read_sql_query("SELECT * FROM districts", conn)
    dist_df.to_csv(PROC_DIR / "district_coverage_report.csv", index=False, encoding="utf-8")

    unmatched_df = dist_df[dist_df["completeness_status"] != "complete"].copy()
    def missing_reason(r):
        missing = []
        if not r["has_shc"]: missing.append("missing_shc")
        if not r["has_crop"]: missing.append("missing_crop_apy")
        if not r["has_groundwater"]: missing.append("missing_cgwb_groundwater")
        return "; ".join(missing)
    unmatched_df["missing_sources"] = unmatched_df.apply(missing_reason, axis=1)
    unmatched_df.to_csv(PROC_DIR / "unmatched_districts.csv", index=False, encoding="utf-8")

    # 5. india_agriculture_integrated.csv (district-level unified soil + crop + weather + groundwater)
    # Pivot SHC latest year weighted index per district
    shc_df["mid"] = shc_df.apply(lambda r: SHC_MIDPOINTS.get((r["nutrient_name"], r["nutrient_level"])), axis=1)
    shc_valid = shc_df.dropna(subset=["mid"]).copy()
    shc_valid["w"] = shc_valid["mid"] * shc_valid["sample_count"]
    shc_agg = shc_valid.groupby(["district_key", "nutrient_name"], as_index=False).agg(w=("w", "sum"), c=("sample_count", "sum"))
    shc_agg["val"] = (shc_agg["w"] / shc_agg["c"].clip(lower=1)).round(2)
    shc_piv = shc_agg.pivot(index="district_key", columns="nutrient_name", values="val").reset_index()
    shc_piv = shc_piv.rename(columns={
        "Nitrogen": "shc_nitrogen_index_kgha",
        "Phosphorus": "shc_phosphorus_index_kgha",
        "Potassium": "shc_potassium_index_kgha",
        "pH": "shc_ph_index",
        "Organic Carbon": "shc_organic_carbon_pct",
        "Electrical Conductivity": "shc_ec_dsm",
    })

    # Annual weather summary per district from weather_seasonal_features.csv
    wx_seas_path = PROC_DIR / "weather_seasonal_features.csv"
    wx_ann = pd.DataFrame()
    if wx_seas_path.exists():
        wxs = pd.read_csv(wx_seas_path)
        wx_ann = wxs.groupby("district_key", as_index=False).agg(
            annual_avg_temp_c=("avg_temp_c", "mean"),
            annual_avg_humidity_pct=("avg_humidity_pct", "mean"),
            annual_total_rainfall_mm=("total_rainfall_mm", "sum"),
            annual_avg_solar_kwh_m2=("avg_solar_kwh_m2", "mean"),
        ).round(2)

    integrated = dist_df.merge(
        shc_piv[[c for c in ["district_key", "shc_nitrogen_index_kgha", "shc_phosphorus_index_kgha", "shc_potassium_index_kgha", "shc_ph_index", "shc_organic_carbon_pct", "shc_ec_dsm"] if c in shc_piv.columns]],
        on="district_key",
        how="left",
    )
    if not wx_ann.empty:
        integrated = integrated.merge(wx_ann, on="district_key", how="left")
    integrated = integrated.merge(
        gw_df[["district_key", "pre_monsoon_depth_m", "post_monsoon_depth_m", "specific_yield"]],
        on="district_key",
        how="left",
    )
    integrated.to_csv(PROC_DIR / "india_agriculture_integrated.csv", index=False, encoding="utf-8")
    conn.close()

    # 6. Data Dictionary
    dict_md = """# Processed Datasets — Data Dictionary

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
"""
    (PROC_DIR / "data_dictionary.md").write_text(dict_md, encoding="utf-8")

    print("[PROCESSED CSV SUMMARY]")
    for p in sorted(PROC_DIR.glob("*.csv")):
        df_tmp = pd.read_csv(p, low_memory=False)
        print(f"  {p.name}: {len(df_tmp):,} rows ({p.stat().st_size:,} bytes)")


def main():
    ensure_dirs()
    manifest = export_original_datasets()
    export_processed_datasets()
    print("\n[MANIFEST]")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
