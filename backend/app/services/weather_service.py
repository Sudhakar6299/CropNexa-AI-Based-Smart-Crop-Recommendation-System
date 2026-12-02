"""
Live NASA POWER Daily Weather Service with SQLite caching.
Fetches authentic satellite/reanalysis meteorological observations (T2M, T2M_MAX, T2M_MIN,
PRECTOTCORR, RH2M, ALLSKY_SFC_SW_DWN) and aggregates daily, monthly, and seasonal summaries.
"""

import json
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import requests

from ..database import db_session
from .data_loader import get_district_record

NASA_POWER_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"

MONTH_TO_SEASON = {
    "01": "Rabi",
    "02": "Rabi",
    "03": "Summer",
    "04": "Summer",
    "05": "Summer",
    "06": "Kharif",
    "07": "Kharif",
    "08": "Kharif",
    "09": "Kharif",
    "10": "Kharif",
    "11": "Rabi",
    "12": "Rabi",
}

MONTH_NAMES = {
    "01": "Jan", "02": "Feb", "03": "Mar", "04": "Apr",
    "05": "May", "06": "Jun", "07": "Jul", "08": "Aug",
    "09": "Sep", "10": "Oct", "11": "Nov", "12": "Dec",
}


def _clean_nasa_val(v: Any) -> Optional[float]:
    if v is None:
        return None
    try:
        fv = float(v)
        if fv <= -900:
            return None
        return round(fv, 2)
    except Exception:
        return None


def get_weather_for_location(
    state_name: str,
    district_name: Optional[str] = None,
    days: int = 365,
) -> Dict[str, Any]:
    # Resolve coordinates; default to central India (Nagpur 21.15, 79.09) only for "All India" overview
    if state_name == "All India":
        lat, lon = 21.1458, 79.0882
        loc_label = "All India (Central Reference: Nagpur)"
    else:
        rec = get_district_record(state_name, district_name)
        if not rec or rec.get("latitude") is None or rec.get("longitude") is None:
            return {
                "state_name": state_name,
                "district_name": district_name,
                "latitude": None,
                "longitude": None,
                "source": "NASA POWER Daily API",
                "cached": False,
                "data_available": False,
                "error_message": f"Coordinates unavailable for {district_name or state_name}.",
                "summary": {
                    "avg_temp_c": None, "max_temp_c": None, "min_temp_c": None,
                    "total_rainfall_mm": None, "avg_humidity_pct": None,
                    "avg_solar_kwh_m2": None, "rainy_days": None, "period_days": 0,
                },
                "daily": [],
                "monthly_seasonal": [],
            }
        lat = round(float(rec["latitude"]), 3)
        lon = round(float(rec["longitude"]), 3)
        loc_label = f"{district_name}, {state_name}" if district_name else state_name

    # Use last complete 365 days ending 5 days ago (NASA POWER latency is ~3-5 days)
    end_dt = datetime.now(timezone.utc).date() - timedelta(days=5)
    start_dt = end_dt - timedelta(days=max(30, min(days, 365)) - 1)
    cache_key = f"{lat:.2f}_{lon:.2f}_{start_dt.strftime('%Y%m%d')}_{end_dt.strftime('%Y%m%d')}"

    with db_session() as conn:
        cached_row = conn.execute(
            "SELECT payload_json FROM weather_cache WHERE cache_key = ?",
            (cache_key,),
        ).fetchone()
        if cached_row:
            payload = json.loads(cached_row["payload_json"])
            payload["state_name"] = state_name
            payload["district_name"] = district_name
            payload["cached"] = True
            return payload

    # Query NASA POWER API
    params = {
        "parameters": "T2M,T2M_MAX,T2M_MIN,PRECTOTCORR,RH2M,ALLSKY_SFC_SW_DWN",
        "community": "AG",
        "longitude": lon,
        "latitude": lat,
        "start": start_dt.strftime("%Y%m%d"),
        "end": end_dt.strftime("%Y%m%d"),
        "format": "JSON",
    }
    try:
        resp = requests.get(NASA_POWER_URL, params=params, timeout=20)
        resp.raise_for_status()
        raw = resp.json()
        pdict = raw["properties"]["parameter"]
    except Exception as exc:
        # Check if any older cached record exists for this coordinate
        with db_session() as conn:
            fallback_row = conn.execute(
                "SELECT payload_json FROM weather_cache WHERE abs(latitude - ?) < 0.2 AND abs(longitude - ?) < 0.2 ORDER BY fetched_at DESC LIMIT 1",
                (lat, lon),
            ).fetchone()
            if fallback_row:
                payload = json.loads(fallback_row["payload_json"])
                payload["state_name"] = state_name
                payload["district_name"] = district_name
                payload["cached"] = True
                return payload
        return {
            "state_name": state_name,
            "district_name": district_name,
            "latitude": lat,
            "longitude": lon,
            "source": "NASA POWER Daily API",
            "cached": False,
            "data_available": False,
            "error_message": f"NASA POWER request could not complete ({exc}). Verify internet connectivity.",
            "summary": {
                "avg_temp_c": None, "max_temp_c": None, "min_temp_c": None,
                "total_rainfall_mm": None, "avg_humidity_pct": None,
                "avg_solar_kwh_m2": None, "rainy_days": None, "period_days": 0,
            },
            "daily": [],
            "monthly_seasonal": [],
        }

    dates = sorted(pdict.get("T2M", {}).keys())
    daily: List[Dict[str, Any]] = []
    monthly_buckets: Dict[str, Dict[str, List[float]]] = {}

    for d_str in dates:
        iso_date = f"{d_str[:4]}-{d_str[4:6]}-{d_str[6:8]}"
        t_mean = _clean_nasa_val(pdict.get("T2M", {}).get(d_str))
        t_max = _clean_nasa_val(pdict.get("T2M_MAX", {}).get(d_str))
        t_min = _clean_nasa_val(pdict.get("T2M_MIN", {}).get(d_str))
        rain = _clean_nasa_val(pdict.get("PRECTOTCORR", {}).get(d_str))
        hum = _clean_nasa_val(pdict.get("RH2M", {}).get(d_str))
        solar = _clean_nasa_val(pdict.get("ALLSKY_SFC_SW_DWN", {}).get(d_str))

        daily.append(
            {
                "date": iso_date,
                "temp_mean": t_mean,
                "temp_max": t_max,
                "temp_min": t_min,
                "rainfall_mm": rain,
                "humidity_pct": hum,
                "solar_radiation": solar,
            }
        )

        ym = d_str[:6]
        if ym not in monthly_buckets:
            monthly_buckets[ym] = {"t": [], "r": [], "h": [], "s": []}
        if t_mean is not None:
            monthly_buckets[ym]["t"].append(t_mean)
        if rain is not None:
            monthly_buckets[ym]["r"].append(rain)
        if hum is not None:
            monthly_buckets[ym]["h"].append(hum)
        if solar is not None:
            monthly_buckets[ym]["s"].append(solar)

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
        monthly_seasonal.append(
            {
                "month": f"{MONTH_NAMES.get(mm, mm)} {ym[:4]}",
                "season": MONTH_TO_SEASON.get(mm, "Annual"),
                "avg_temp_c": round(sum(b["t"]) / len(b["t"]), 2) if b["t"] else None,
                "total_rainfall_mm": round(sum(b["r"]), 1) if b["r"] else None,
                "avg_humidity_pct": round(sum(b["h"]) / len(b["h"]), 1) if b["h"] else None,
                "avg_solar_kwh_m2": round(sum(b["s"]) / len(b["s"]), 2) if b["s"] else None,
            }
        )

    payload = {
        "state_name": state_name,
        "district_name": district_name,
        "latitude": lat,
        "longitude": lon,
        "source": f"NASA POWER Daily AG Climatology ({loc_label})",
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

    with db_session() as conn:
        conn.execute(
            "INSERT OR REPLACE INTO weather_cache (cache_key, latitude, longitude, fetched_at, payload_json) VALUES (?, ?, ?, ?, ?)",
            (cache_key, lat, lon, datetime.now(timezone.utc).isoformat(), json.dumps(payload)),
        )
        conn.commit()

    return payload
