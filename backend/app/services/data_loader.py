"""
Data access and agronomic aggregation helpers for India-wide Soil Health Card,
groundwater, historical crop production, and administrative boundaries.
"""

import json
from functools import lru_cache
from typing import Any, Dict, List, Optional, Tuple

from ..config import PROCESSED_DIR, SOIL_REFERENCE_RANGES, STATES_AND_UTS
from ..database import db_session

# Midpoints aligned with ICAR / DA&FW Soil Health Card ranges (config.py)
SHC_MIDPOINTS = {
    ("Nitrogen", "Low"): 175.0,
    ("Nitrogen", "Medium"): 380.0,
    ("Nitrogen", "High"): 610.0,
    ("Phosphorus", "Low"): 7.0,
    ("Phosphorus", "Medium"): 18.0,
    ("Phosphorus", "High"): 38.0,
    ("Potassium", "Low"): 82.0,
    ("Potassium", "Medium"): 190.0,
    ("Potassium", "High"): 330.0,
    ("Organic Carbon", "Low"): 0.34,
    ("Organic Carbon", "Medium"): 0.62,
    ("Organic Carbon", "High"): 0.92,
    ("pH", "Acidic"): 5.7,
    ("pH", "Neutral"): 7.0,
    ("pH", "Alkaline"): 8.1,
    ("Electrical Conductivity", "Non Saline"): 0.45,
    ("Electrical Conductivity", "Saline"): 2.4,
    ("Sulphur", "Deficient"): 6.5,
    ("Sulphur", "Sufficient"): 18.0,
    ("Zinc", "Deficient"): 0.38,
    ("Zinc", "Sufficient"): 1.15,
    ("Boron", "Deficient"): 0.30,
    ("Boron", "Sufficient"): 0.90,
    ("Iron", "Deficient"): 2.8,
    ("Iron", "Sufficient"): 8.5,
    ("Manganese", "Deficient"): 1.2,
    ("Manganese", "Sufficient"): 4.8,
    ("Copper", "Deficient"): 0.12,
    ("Copper", "Sufficient"): 0.55,
}

NUTRIENT_ORDER = [
    "Nitrogen",
    "Phosphorus",
    "Potassium",
    "pH",
    "Organic Carbon",
    "Electrical Conductivity",
    "Sulphur",
    "Zinc",
    "Boron",
    "Iron",
    "Manganese",
    "Copper",
]


@lru_cache(maxsize=1)
def get_coverage_report() -> Dict[str, Any]:
    path = PROCESSED_DIR / "coverage_report.json"
    if not path.exists():
        return {"states": []}
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def get_topojson() -> Dict[str, Any]:
    path = PROCESSED_DIR / "india_map.topojson.json"
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


def list_states() -> List[Dict[str, Any]]:
    report = get_coverage_report()
    return report.get("states", [])


def list_districts(state_name: Optional[str] = None) -> List[Dict[str, Any]]:
    with db_session() as conn:
        if state_name and state_name != "All India":
            rows = conn.execute(
                "SELECT * FROM districts WHERE state_name = ? ORDER BY district_name",
                (state_name,),
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM districts ORDER BY state_name, district_name").fetchall()
        return [dict(r) for r in rows]


def get_district_record(state_name: str, district_name: Optional[str]) -> Optional[Dict[str, Any]]:
    with db_session() as conn:
        if district_name:
            row = conn.execute(
                "SELECT * FROM districts WHERE state_name = ? AND (district_name = ? OR lower(district_name) = lower(?)) LIMIT 1",
                (state_name, district_name, district_name),
            ).fetchone()
            if row:
                return dict(row)
        # State centroid fallback if no district selected
        row = conn.execute(
            """
            SELECT state_name, AVG(latitude) AS latitude, AVG(longitude) AS longitude,
                   MAX(lgd_state_code) AS lgd_state_code
            FROM districts WHERE state_name = ? AND latitude IS NOT NULL
            """,
            (state_name,),
        ).fetchone()
        if row and row["latitude"] is not None:
            d = dict(row)
            d["district_name"] = None
            d["district_key"] = None
            return d
    return None


def get_soil_summary(state_name: str, district_name: Optional[str] = None) -> Dict[str, Any]:
    with db_session() as conn:
        dkey = None
        lgd_dist = None
        if district_name and state_name != "All India":
            drow = conn.execute(
                "SELECT district_key, lgd_district_code FROM districts WHERE state_name = ? AND lower(district_name) = lower(?) LIMIT 1",
                (state_name, district_name),
            ).fetchone()
            if drow:
                dkey = drow["district_key"]
                lgd_dist = drow["lgd_district_code"]

        if dkey:
            years = conn.execute(
                "SELECT DISTINCT year FROM shc_nutrients WHERE district_key = ? ORDER BY year DESC",
                (dkey,),
            ).fetchall()
            latest_year = years[0]["year"] if years else None
            rows = (
                conn.execute(
                    """
                    SELECT nutrient_type, nutrient_name, nutrient_level, SUM(sample_count) AS cnt
                    FROM shc_nutrients
                    WHERE district_key = ? AND year = ?
                    GROUP BY nutrient_type, nutrient_name, nutrient_level
                    """,
                    (dkey, latest_year),
                ).fetchall()
                if latest_year
                else []
            )
            scope_note = f"Measured Soil Health Card (SHC) sample distributions for {district_name}, {state_name} ({latest_year})."
        elif state_name and state_name != "All India":
            years = conn.execute(
                "SELECT DISTINCT year FROM shc_nutrients WHERE state_name = ? ORDER BY year DESC",
                (state_name,),
            ).fetchall()
            latest_year = years[0]["year"] if years else None
            rows = (
                conn.execute(
                    """
                    SELECT nutrient_type, nutrient_name, nutrient_level, SUM(sample_count) AS cnt
                    FROM shc_nutrients
                    WHERE state_name = ? AND year = ?
                    GROUP BY nutrient_type, nutrient_name, nutrient_level
                    """,
                    (state_name, latest_year),
                ).fetchall()
                if latest_year
                else []
            )
            scope_note = f"State-level Soil Health Card (SHC) aggregate across reporting districts in {state_name} ({latest_year})."
        else:
            years = conn.execute("SELECT DISTINCT year FROM shc_nutrients ORDER BY year DESC").fetchall()
            latest_year = years[0]["year"] if years else None
            rows = (
                conn.execute(
                    """
                    SELECT nutrient_type, nutrient_name, nutrient_level, SUM(sample_count) AS cnt
                    FROM shc_nutrients
                    WHERE year = ?
                    GROUP BY nutrient_type, nutrient_name, nutrient_level
                    """,
                    (latest_year,),
                ).fetchall()
                if latest_year
                else []
            )
            scope_note = f"All-India Soil Health Card (SHC) aggregate across reporting districts ({latest_year})."

    if not rows:
        return {
            "state_name": state_name,
            "district_name": district_name,
            "lgd_district_code": lgd_dist,
            "data_available": False,
            "data_year": None,
            "total_samples": 0,
            "source_note": "No Soil Health Card (SHC) laboratory records found in source dataset for this selection.",
            "nutrients": [],
        }

    grouped: Dict[str, Dict[str, Any]] = {}
    for r in rows:
        nname = r["nutrient_name"]
        if nname not in grouped:
            grouped[nname] = {"type": r["nutrient_type"], "levels": {}}
        grouped[nname]["levels"][r["nutrient_level"]] = int(r["cnt"])

    nutrients_out = []
    max_samples = 0
    for nname in NUTRIENT_ORDER:
        if nname not in grouped:
            continue
        meta = SOIL_REFERENCE_RANGES.get(nname, {})
        levels = grouped[nname]["levels"]
        total = sum(levels.values())
        max_samples = max(max_samples, total)
        if total == 0:
            continue

        weighted_sum = 0.0
        weighted_cnt = 0
        breakdown = []
        for lvl, cnt in sorted(levels.items(), key=lambda kv: kv[1], reverse=True):
            pct = round(100.0 * cnt / total, 1)
            breakdown.append({"level": lvl, "samples": cnt, "pct": pct})
            mid = SHC_MIDPOINTS.get((nname, lvl))
            if mid is not None:
                weighted_sum += mid * cnt
                weighted_cnt += cnt

        est_val = round(weighted_sum / weighted_cnt, 2) if weighted_cnt > 0 else None
        dominant_level = breakdown[0]["level"] if breakdown else "Unavailable"

        nutrients_out.append(
            {
                "nutrient_name": nname,
                "nutrient_type": grouped[nname]["type"],
                "unit": meta.get("unit", ""),
                "estimated_value": est_val,
                "value_source": "SHC Weighted Category Index",
                "dominant_level": dominant_level,
                "status": dominant_level,
                "optimal_range": meta.get("optimal_range", ""),
                "interpretation": meta.get("interpretation", ""),
                "reference_source": meta.get("source", "ICAR / DA&FW Soil Health Card"),
                "total_samples": total,
                "breakdown": breakdown,
            }
        )

    return {
        "state_name": state_name,
        "district_name": district_name,
        "lgd_district_code": lgd_dist,
        "data_available": len(nutrients_out) > 0,
        "data_year": latest_year,
        "total_samples": max_samples,
        "source_note": scope_note,
        "nutrients": nutrients_out,
    }


def extract_soil_vector(soil_summary: Dict[str, Any]) -> Tuple[Dict[str, float], Dict[str, str]]:
    """Extracts numeric soil feature estimates and tracks provenance."""
    defaults = {
        "nitrogen": 240.0,
        "phosphorus": 18.0,
        "potassium": 185.0,
        "ph": 6.8,
        "organic_carbon": 0.55,
        "ec": 0.45,
    }
    sources = {k: "National Baseline Fallback (SHC Unavailable)" for k in defaults}
    if not soil_summary.get("data_available"):
        return defaults, sources

    mapping = {
        "Nitrogen": "nitrogen",
        "Phosphorus": "phosphorus",
        "Potassium": "potassium",
        "pH": "ph",
        "Organic Carbon": "organic_carbon",
        "Electrical Conductivity": "ec",
    }
    for item in soil_summary.get("nutrients", []):
        key = mapping.get(item["nutrient_name"])
        if key and item.get("estimated_value") is not None:
            defaults[key] = float(item["estimated_value"])
            sources[key] = f"Soil Health Card ({soil_summary.get('data_year')})"
    return defaults, sources
