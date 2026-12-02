"""
Automated data acquisition script for the All-India AI-Based Crop Recommendation System.
Downloads authentic public agricultural, soil, crop production, groundwater, and boundary datasets.
"""

import json
import os
import time
import zipfile
from pathlib import Path
import pandas as pd
import requests

BASE_DIR = Path(__file__).resolve().parents[1]
RAW_DIR = BASE_DIR / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "AgriIntel-India-Pipeline/1.0"}


def download_file(url: str, dest: Path, timeout: int = 120) -> bool:
    if dest.exists() and dest.stat().st_size > 1024:
        print(f"[SKIP] Already exists: {dest.name} ({dest.stat().st_size:,} bytes)")
        return True
    print(f"[DOWNLOAD] {url} -> {dest.name}")
    try:
        with requests.get(url, headers=HEADERS, stream=True, timeout=timeout) as r:
            r.raise_for_status()
            tmp = dest.with_suffix(dest.suffix + ".part")
            total = 0
            with open(tmp, "wb") as f:
                for chunk in r.iter_content(chunk_size=1024 * 256):
                    if chunk:
                        f.write(chunk)
                        total += len(chunk)
            tmp.replace(dest)
            print(f"[OK] Downloaded {dest.name} ({total:,} bytes)")
            return True
    except Exception as e:
        print(f"[ERROR] Failed {url}: {e}")
        return False


def fetch_shc_district_aggregates() -> Path:
    """
    Aggregates Soil Health Card village-level nutrient records directly via CKAN SQL API
    by (year, state_name, state_code, district_name, district_code, nutrient_type, nutrient_name, nutrient_level).
    """
    out_csv = RAW_DIR / "shc_district_aggregated.csv"
    if out_csv.exists() and out_csv.stat().st_size > 10_000:
        print(f"[SKIP] Already exists: {out_csv.name}")
        return out_csv

    resource_id = "024cf507-4281-4c89-a40e-37b5add3a4df"
    sql_endpoint = "https://ckandev.indiadataportal.com/api/3/action/datastore_search_sql"

    # First get distinct states/years to query cleanly in chunks without hitting server limits
    meta_sql = f'SELECT DISTINCT year, state_code, state_name FROM "{resource_id}" ORDER BY year, state_code'
    r = requests.get(sql_endpoint, params={"sql": meta_sql}, headers=HEADERS, timeout=120)
    r.raise_for_status()
    groups = r.json()["result"]["records"]
    print(f"[SHC] Found {len(groups)} (year, state) partitions")

    all_records = []
    for idx, grp in enumerate(groups, 1):
        yr = str(grp["year"]).replace("'", "''")
        sc = str(grp["state_code"]).replace("'", "''")
        q = f'''
        SELECT year, state_name, state_code, district_name, district_code,
               nutrient_type, nutrient_name, nutrient_level,
               SUM(value::numeric) AS sample_count
        FROM "{resource_id}"
        WHERE year = '{yr}' AND state_code = '{sc}'
        GROUP BY year, state_name, state_code, district_name, district_code,
                 nutrient_type, nutrient_name, nutrient_level
        '''
        for attempt in range(3):
            try:
                resp = requests.get(sql_endpoint, params={"sql": q}, headers=HEADERS, timeout=120)
                resp.raise_for_status()
                recs = resp.json()["result"]["records"]
                all_records.extend(recs)
                print(f"  [{idx}/{len(groups)}] year={yr} state_code={sc} ({grp['state_name']}): {len(recs)} rows")
                break
            except Exception as e:
                print(f"  [RETRY {attempt+1}] {yr} {sc}: {e}")
                time.sleep(2)

    df = pd.DataFrame(all_records)
    df.to_csv(out_csv, index=False)
    print(f"[OK] Saved SHC district aggregates: {len(df):,} rows -> {out_csv}")
    return out_csv


def extract_groundwater_zip(zip_path: Path) -> Path:
    gw_dir = RAW_DIR / "groundwater"
    gw_dir.mkdir(exist_ok=True)
    if any(gw_dir.iterdir()):
        print(f"[SKIP] Groundwater already extracted in {gw_dir}")
        return gw_dir
    with zipfile.ZipFile(zip_path, "r") as zf:
        zf.extractall(gw_dir)
    print(f"[OK] Extracted groundwater files: {[p.name for p in gw_dir.rglob('*') if p.is_file()]}")
    return gw_dir


def main():
    status = {}

    # 1. India Boundaries (28 States + 8 UTs + 726 Districts)
    topo_path = RAW_DIR / "india_topojson.json"
    status["india_boundaries"] = download_file(
        "https://raw.githubusercontent.com/udit-001/india-maps-data/main/topojson/india.json",
        topo_path,
    )

    # 2. Soil Health Card (District aggregated via CKAN SQL)
    try:
        fetch_shc_district_aggregates()
        status["soil_health_card"] = True
    except Exception as e:
        print(f"[ERROR] SHC fetch failed: {e}")
        status["soil_health_card"] = False

    # 3. Government Crop Production Statistics (APY + UPAG via India Data Portal mirror of data.gov.in / MoAFW)
    status["crop_apy"] = download_file(
        "https://ckandev.indiadataportal.com/dataset/f2bbc28c-6c7c-462b-9064-ea4c4213d466/resource/f980409d-49a2-42ae-9eb0-182365005c04/download/crop-wise-area-production-yield.csv",
        RAW_DIR / "crop_apy.csv",
        timeout=180,
    )
    status["crop_upag"] = download_file(
        "https://ckandev.indiadataportal.com/dataset/f2bbc28c-6c7c-462b-9064-ea4c4213d466/resource/6f70d961-3a4f-4caa-b08f-f72f708791e1/download/cropwise-area-production-yield-upag.csv",
        RAW_DIR / "crop_upag.csv",
        timeout=180,
    )

    # 4. Figshare Quality-Controlled Groundwater Dataset
    gw_zip = RAW_DIR / "groundwater_india.zip"
    if download_file("https://ndownloader.figshare.com/files/57554464", gw_zip, timeout=180):
        extract_groundwater_zip(gw_zip)
        status["groundwater"] = True
    else:
        status["groundwater"] = False

    status_file = RAW_DIR / "download_status.json"
    status_file.write_text(json.dumps(status, indent=2))
    print("\n=== ACQUISITION SUMMARY ===")
    print(json.dumps(status, indent=2))


if __name__ == "__main__":
    main()
