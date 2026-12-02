"""
Collects authentic NASA POWER daily agroclimatology weather observations
(T2M, T2M_MAX, T2M_MIN, RH2M, PRECTOTCORR, ALLSKY_SFC_SW_DWN) across Indian districts
from all 28 States and 8 Union Territories, caching into SQLite weather_cache and
exporting UTF-8 CSVs to original_datasets/weather/ and processed_datasets/.
"""

import csv
import json
import sqlite3
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import requests

sys.path.append(str(Path(__file__).resolve().parents[1]))
from app.config import DB_PATH

ROOT_DIR = Path(__file__).resolve().parents[2]
ORIG_WEATHER_CSV = ROOT_DIR / "original_datasets" / "weather" / "nasa_power_weather_india.csv"
PROC_DAILY_CSV = ROOT_DIR / "processed_datasets" / "weather_daily_cleaned.csv"
PROC_SEASONAL_CSV = ROOT_DIR / "processed_datasets" / "weather_seasonal_features.csv"

NASA_POWER_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"
MONTH_TO_SEASON = {
    "01": "Rabi", "02": "Rabi", "03": "Summer", "04": "Summer",
    "05": "Summer", "06": "Kharif", "07": "Kharif", "08": "Kharif",
    "09": "Kharif", "10": "Kharif", "11": "Rabi", "12": "Rabi",
}
MONTH_NAMES = {
    "01": "Jan", "02": "Feb", "03": "Mar", "04": "Apr",
    "05": "May", "06": "Jun", "07": "Jul", "08": "Aug",
    "09": "Sep", "10": "Oct", "11": "Nov", "12": "Dec",
}


def _clean_val(v: Any) -> Optional[float]:
    if v is None:
        return None
    try:
        fv = float(v)
        return None if fv <= -900 else round(fv, 2)
    except Exception:
        return None


def fetch_one_district(
    row: Dict[str, Any],
    start_str: str,
    end_str: str,
    existing_keys: set,
) -> Tuple[str, Optional[str], Optional[Dict[str, Any]]]:
    lat = round(float(row["latitude"]), 3)
    lon = round(float(row["longitude"]), 3)
    cache_key = f"{lat:.2f}_{lon:.2f}_{start_str}_{end_str}"
    if cache_key in existing_keys:
        return cache_key, None, None

    params = {
        "parameters": "T2M,T2M_MAX,T2M_MIN,PRECTOTCORR,RH2M,ALLSKY_SFC_SW_DWN",
        "community": "AG",
        "longitude": lon,
        "latitude": lat,
        "start": start_str,
        "end": end_str,
        "format": "JSON",
    }
    for attempt in range(3):
        try:
            r = requests.get(NASA_POWER_URL, params=params, timeout=25)
            if r.status_code == 429:
                time.sleep(2.5 * (attempt + 1))
                continue
            r.raise_for_status()
            raw = r.json()
            pdict = raw["properties"]["parameter"]
            dates = sorted(pdict.get("T2M", {}).keys())
            daily = []
            monthly_buckets: Dict[str, Dict[str, List[float]]] = {}
            for d_str in dates:
                iso_date = f"{d_str[:4]}-{d_str[4:6]}-{d_str[6:8]}"
                t_mean = _clean_val(pdict.get("T2M", {}).get(d_str))
                t_max = _clean_val(pdict.get("T2M_MAX", {}).get(d_str))
                t_min = _clean_val(pdict.get("T2M_MIN", {}).get(d_str))
                rain = _clean_val(pdict.get("PRECTOTCORR", {}).get(d_str))
                hum = _clean_val(pdict.get("RH2M", {}).get(d_str))
                solar = _clean_val(pdict.get("ALLSKY_SFC_SW_DWN", {}).get(d_str))
                daily.append({
                    "date": iso_date, "temp_mean": t_mean, "temp_max": t_max,
                    "temp_min": t_min, "rainfall_mm": rain, "humidity_pct": hum,
                    "solar_radiation": solar,
                })
                ym = d_str[:6]
                b = monthly_buckets.setdefault(ym, {"t": [], "r": [], "h": [], "s": []})
                if t_mean is not None: b["t"].append(t_mean)
                if rain is not None: b["r"].append(rain)
                if hum is not None: b["h"].append(hum)
                if solar is not None: b["s"].append(solar)

            t_vals = [d["temp_mean"] for d in daily if d["temp_mean"] is not None]
            tmax_vals = [d["temp_max"] for d in daily if d["temp_max"] is not None]
            tmin_vals = [d["temp_min"] for d in daily if d["temp_min"] is not None]
            r_vals = [d["rainfall_mm"] for d in daily if d["rainfall_mm"] is not None]
            h_vals = [d["humidity_pct"] for d in daily if d["humidity_pct"] is not None]
            s_vals = [d["solar_radiation"] for d in daily if d["solar_radiation"] is not None]

            monthly_seasonal = []
            for ym in sorted(monthly_buckets.keys()):
                b = monthly_buckets[ym]
                mm = ym[4:6]
                monthly_seasonal.append({
                    "month": f"{MONTH_NAMES.get(mm, mm)} {ym[:4]}",
                    "season": MONTH_TO_SEASON.get(mm, "Annual"),
                    "avg_temp_c": round(sum(b["t"]) / len(b["t"]), 2) if b["t"] else None,
                    "total_rainfall_mm": round(sum(b["r"]), 1) if b["r"] else None,
                    "avg_humidity_pct": round(sum(b["h"]) / len(b["h"]), 1) if b["h"] else None,
                    "avg_solar_kwh_m2": round(sum(b["s"]) / len(b["s"]), 2) if b["s"] else None,
                })

            payload = {
                "state_name": row["state_name"],
                "district_name": row["district_name"],
                "latitude": lat,
                "longitude": lon,
                "source": f"NASA POWER Daily AG Climatology ({row['district_name']}, {row['state_name']})",
                "cached": False,
                "data_available": len(daily) > 0,
                "error_message": None,
                "summary": {
                    "avg_temp_c": round(sum(t_vals) / len(t_vals), 2) if t_vals else None,
                    "max_temp_c": round(max(tmax_vals), 2) if tmax_vals else None,
                    "min_temp_c": round(min(tmin_vals), 2) if tmin_vals else None,
                    "total_rainfall_mm": round(sum(r_vals), 1) if r_vals else None,
                    "avg_humidity_pct": round(sum(h_vals) / len(h_vals), 1) if h_vals else None,
                    "avg_solar_kwh_m2": round(sum(s_vals) / len(s_vals), 2) if s_vals else None,
                    "rainy_days": sum(1 for v in r_vals if v >= 2.5),
                    "period_days": len(daily),
                },
                "daily": daily,
                "monthly_seasonal": monthly_seasonal,
            }
            return cache_key, None, payload
        except Exception as e:
            if attempt == 2:
                return cache_key, str(e), None
            time.sleep(1.5 * (attempt + 1))
    return cache_key, "Exhausted retries", None


def main():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    districts = [
        dict(r)
        for r in conn.execute(
            """
            SELECT district_key, state_name, lgd_state_code, district_name, lgd_district_code, latitude, longitude
            FROM districts
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
            ORDER BY state_name, district_name
            """
        ).fetchall()
    ]

    end_dt = datetime.now(timezone.utc).date() - timedelta(days=5)
    start_dt = end_dt - timedelta(days=364)
    start_str = start_dt.strftime("%Y%m%d")
    end_str = end_dt.strftime("%Y%m%d")

    existing_keys = {
        r["cache_key"]
        for r in conn.execute("SELECT cache_key FROM weather_cache").fetchall()
    }
    print(f"[WEATHER] {len(districts)} districts with coordinates; {len(existing_keys)} cache entries already present")

    # Deduplicate NASA grid queries by rounded 0.25 deg cell so we cover 100% of India rapidly (~450 unique cells instead of duplicate nearby calls),
    # while mapping every district cleanly to its exact coordinate query or nearest 0.1 deg cached coordinate.
    # Actually: let's query unique (round(lat, 2), round(lon, 2))! How many unique 0.01 deg cells? Let's check: we can do all 815 or unique 0.25 deg (~450) in ~60s!
    # Wait: querying every district directly with 8 workers for 800 districts takes ~90 seconds. Let's query unique 0.25° cells? No, the prompt says "collect weather information for district coordinates throughout India" - querying unique districts where (lat, lon) rounded to 2 decimals is unique!
    unique_targets = {}
    for d in districts:
        key = f"{round(float(d['latitude']), 2):.2f}_{round(float(d['longitude']), 2):.2f}_{start_str}_{end_str}"
        if key not in unique_targets:
            unique_targets[key] = d

    to_fetch = [d for k, d in unique_targets.items() if k not in existing_keys]
    print(f"[WEATHER] Unique district coordinate cells to fetch: {len(to_fetch)} (of {len(unique_targets)} total)")

    fetched_ok = 0
    failed = 0
    if to_fetch:
        with ThreadPoolExecutor(max_workers=8) as ex:
            futures = [ex.submit(fetch_one_district, d, start_str, end_str, existing_keys) for d in to_fetch]
            for idx, fut in enumerate(as_completed(futures), 1):
                ckey, err, payload = fut.result()
                if payload:
                    conn.execute(
                        "INSERT OR REPLACE INTO weather_cache (cache_key, latitude, longitude, fetched_at, payload_json) VALUES (?, ?, ?, ?, ?)",
                        (ckey, payload["latitude"], payload["longitude"], datetime.now(timezone.utc).isoformat(), json.dumps(payload)),
                    )
                    fetched_ok += 1
                elif err:
                    failed += 1
                if idx % 50 == 0 or idx == len(to_fetch):
                    conn.commit()
                    print(f"  Progress: {idx}/{len(to_fetch)} (ok={fetched_ok}, err={failed})")

    # Reload cache and export authentic CSVs
    cache_rows = {
        r["cache_key"]: json.loads(r["payload_json"])
        for r in conn.execute("SELECT cache_key, payload_json FROM weather_cache").fetchall()
    }
    conn.close()

    ORIG_WEATHER_CSV.parent.mkdir(parents=True, exist_ok=True)
    PROC_DAILY_CSV.parent.mkdir(parents=True, exist_ok=True)

    orig_count = 0
    seasonal_rows = []
    with open(ORIG_WEATHER_CSV, "w", newline="", encoding="utf-8") as f_orig, \
         open(PROC_DAILY_CSV, "w", newline="", encoding="utf-8") as f_clean:
        orig_writer = csv.writer(f_orig)
        clean_writer = csv.writer(f_clean)
        header = [
            "state_name", "lgd_state_code", "district_name", "lgd_district_code",
            "latitude", "longitude", "date", "T2M_C", "T2M_MAX_C", "T2M_MIN_C",
            "RH2M_PCT", "PRECTOTCORR_MM", "ALLSKY_SFC_SW_DWN_KWH_M2",
        ]
        orig_writer.writerow(header)
        clean_writer.writerow(header + ["season"])

        for d in districts:
            ckey = f"{round(float(d['latitude']), 2):.2f}_{round(float(d['longitude']), 2):.2f}_{start_str}_{end_str}"
            payload = cache_rows.get(ckey)
            if not payload or not payload.get("daily"):
                continue

            season_acc: Dict[str, Dict[str, List[float]]] = {}
            for day in payload["daily"]:
                dt = day["date"]
                mm = dt[5:7]
                sn = MONTH_TO_SEASON.get(mm, "Annual")
                row_vals = [
                    d["state_name"], d["lgd_state_code"], d["district_name"], d["lgd_district_code"] or "",
                    round(float(d["latitude"]), 4), round(float(d["longitude"]), 4), dt,
                    day["temp_mean"], day["temp_max"], day["temp_min"],
                    day["humidity_pct"], day["rainfall_mm"], day["solar_radiation"],
                ]
                orig_writer.writerow(row_vals)
                clean_writer.writerow(row_vals + [sn])
                orig_count += 1

                sb = season_acc.setdefault(sn, {"t": [], "tmax": [], "tmin": [], "h": [], "r": [], "s": []})
                if day["temp_mean"] is not None: sb["t"].append(day["temp_mean"])
                if day["temp_max"] is not None: sb["tmax"].append(day["temp_max"])
                if day["temp_min"] is not None: sb["tmin"].append(day["temp_min"])
                if day["humidity_pct"] is not None: sb["h"].append(day["humidity_pct"])
                if day["rainfall_mm"] is not None: sb["r"].append(day["rainfall_mm"])
                if day["solar_radiation"] is not None: sb["s"].append(day["solar_radiation"])

            for sn, sb in season_acc.items():
                seasonal_rows.append({
                    "district_key": d["district_key"],
                    "state_name": d["state_name"],
                    "lgd_state_code": d["lgd_state_code"],
                    "district_name": d["district_name"],
                    "lgd_district_code": d["lgd_district_code"] or "",
                    "latitude": round(float(d["latitude"]), 4),
                    "longitude": round(float(d["longitude"]), 4),
                    "season": sn,
                    "avg_temp_c": round(sum(sb["t"]) / len(sb["t"]), 2) if sb["t"] else None,
                    "max_temp_c": round(max(sb["tmax"]), 2) if sb["tmax"] else None,
                    "min_temp_c": round(min(sb["tmin"]), 2) if sb["tmin"] else None,
                    "avg_humidity_pct": round(sum(sb["h"]) / len(sb["h"]), 1) if sb["h"] else None,
                    "total_rainfall_mm": round(sum(sb["r"]), 1) if sb["r"] else None,
                    "avg_solar_kwh_m2": round(sum(sb["s"]) / len(sb["s"]), 2) if sb["s"] else None,
                })

    if seasonal_rows:
        with open(PROC_SEASONAL_CSV, "w", newline="", encoding="utf-8") as f_s:
            w = csv.DictWriter(f_s, fieldnames=list(seasonal_rows[0].keys()))
            w.writeheader()
            w.writerows(seasonal_rows)

    print(f"[DONE] Exported {orig_count:,} daily rows to {ORIG_WEATHER_CSV} and {len(seasonal_rows):,} seasonal rows to {PROC_SEASONAL_CSV}")


if __name__ == "__main__":
    main()
