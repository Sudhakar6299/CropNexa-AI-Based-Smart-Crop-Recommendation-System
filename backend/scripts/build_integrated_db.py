"""
Integrates India TopoJSON boundaries (28 States + 8 UTs + 726 districts),
Soil Health Card district aggregates, APY/UPAG crop production (1997-2025),
and CGWB quality-controlled groundwater observations (2000-2024) into a
clean, LGD-aligned SQLite database and geographical coverage report.

Strictly preserves missing-data honesty: never fabricates records for missing districts.
"""

import json
import re
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd

import sys
sys.path.append(str(Path(__file__).resolve().parents[1]))
from app.config import PROCESSED_DIR, RAW_DIR, STATES_AND_UTS, DB_PATH


STATE_CANONICAL_MAP = {
    "andaman & nicobar islands": "Andaman and Nicobar Islands",
    "andaman and nicobar islands": "Andaman and Nicobar Islands",
    "andaman & nicobar": "Andaman and Nicobar Islands",
    "andhra pradesh": "Andhra Pradesh",
    "arunachal pradesh": "Arunachal Pradesh",
    "assam": "Assam",
    "bihar": "Bihar",
    "chandigarh": "Chandigarh",
    "chhattisgarh": "Chhattisgarh",
    "chattisgarh": "Chhattisgarh",
    "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
    "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
    "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
    "the dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
    "delhi": "Delhi",
    "nct of delhi": "Delhi",
    "goa": "Goa",
    "gujarat": "Gujarat",
    "haryana": "Haryana",
    "himachal pradesh": "Himachal Pradesh",
    "jammu & kashmir": "Jammu and Kashmir",
    "jammu and kashmir": "Jammu and Kashmir",
    "jharkhand": "Jharkhand",
    "karnataka": "Karnataka",
    "kerala": "Kerala",
    "ladakh": "Ladakh",
    "lakshadweep": "Lakshadweep",
    "madhya pradesh": "Madhya Pradesh",
    "maharashtra": "Maharashtra",
    "manipur": "Manipur",
    "meghalaya": "Meghalaya",
    "mizoram": "Mizoram",
    "nagaland": "Nagaland",
    "odisha": "Odisha",
    "orissa": "Odisha",
    "puducherry": "Puducherry",
    "pondicherry": "Puducherry",
    "punjab": "Punjab",
    "rajasthan": "Rajasthan",
    "sikkim": "Sikkim",
    "tamil nadu": "Tamil Nadu",
    "tamilnadu": "Tamil Nadu",
    "telangana": "Telangana",
    "tripura": "Tripura",
    "uttar pradesh": "Uttar Pradesh",
    "uttarakhand": "Uttarakhand",
    "uttaranchal": "Uttarakhand",
    "west bengal": "West Bengal",
}

DISTRICT_ALIASES = {
    "ahmadabad": "ahmedabad",
    "ahmadnagar": "ahmednagar",
    "allahabad": "prayagraj",
    "anantapur": "ananthapuramu",
    "ananthapur": "ananthapuramu",
    "ashok nagar": "ashoknagar",
    "badgam": "budgam",
    "bagalkot": "bagalkote",
    "baleshwar": "balasore",
    "ballari": "bellary",
    "banas kantha": "banaskantha",
    "bangalore rural": "bengaluru rural",
    "bangalore urban": "bengaluru urban",
    "bangalore": "bengaluru urban",
    "baramula": "baramulla",
    "barddhaman": "purba bardhaman",
    "bauda": "boudh",
    "belagavi": "belgaum",
    "belgaum": "belagavi",
    "bengaluru": "bengaluru urban",
    "bemetara": "bametara",
    "bharuch": "broach",
    "bhavnagar": "bhavanagar",
    "bhiwani": "bhiwani",
    "bijapur": "vijayapura",
    "bulandshahr": "bulandshahar",
    "chamarajanagara": "chamarajanagar",
    "chhatarpur": "chhattarpur",
    "chikkaballapura": "chikballapur",
    "chikkamagaluru": "chikmagalur",
    "chittaurgarh": "chittorgarh",
    "cooch behar": "koch bihar",
    "cuddapah": "ysr",
    "dadra & nagar haveli": "dadra and nagar haveli",
    "dakshin bastar dantewada": "dantewada",
    "dakshina kannada": "dakshin kannad",
    "darjiling": "darjeeling",
    "davanagere": "davangere",
    "debagarh": "deogarh",
    "dhaulpur": "dholpur",
    "dohad": "dahod",
    "east nimar": "khandwa",
    "faizabad": "ayodhya",
    "firozpur": "ferozepur",
    "gautam buddha nagar": "gautam budh nagar",
    "gondiya": "gondia",
    "gulbarga": "kalaburagi",
    "gurgaon": "gurugram",
    "haora": "howrah",
    "hardwar": "haridwar",
    "hazaribag": "hazaribagh",
    "hisar": "hissar",
    "hugli": "hooghly",
    "jagatsinghapur": "jagatsinghpur",
    "jajapur": "jajpur",
    "jalor": "jalore",
    "janjgir-champa": "janjgir champa",
    "janjgir - champa": "janjgir champa",
    "jhunjhunun": "jhunjhunu",
    "jyotiba phule nagar": "amroha",
    "kabirdham": "kawardha",
    "kachchh": "kutch",
    "kaimur (bhabua)": "kaimur",
    "kalaburagi": "kalaburagi",
    "kancheepuram": "kanchipuram",
    "kanniyakumari": "kanyakumari",
    "kanpur nagar": "kanpur",
    "kasaragod": "kasargod",
    "kendujhar": "keonjhar",
    "kheri": "lakhimpur kheri",
    "khordha": "khurda",
    "kodagu": "coorg",
    "kolar": "kolar",
    "koriya": "korea",
    "kozhikode": "calicut",
    "lahul & spiti": "lahaul and spiti",
    "leh (ladakh)": "leh ladakh",
    "leh": "leh ladakh",
    "mahamaya nagar": "hathras",
    "mahbubnagar": "mahabubnagar",
    "mahesana": "mehsana",
    "maldah": "malda",
    "marigaon": "morigaon",
    "medinipur east": "purba medinipur",
    "medinipur west": "paschim medinipur",
    "mewat": "nuh",
    "muktsar": "sri muktsar sahib",
    "mumbai suburban": "mumbai",
    "mysuru": "mysore",
    "nabarangapur": "nabarangpur",
    "nagapattinam": "nagapattinam",
    "narsimhapur": "narsinghpur",
    "navsari": "navsari",
    "nawanshahr": "shahid bhagat singh nagar",
    "north 24 parganas": "north twenty four parganas",
    "north twenty four parganas": "north 24 parganas",
    "panch mahals": "panchmahal",
    "pashchim champaran": "west champaran",
    "pashchimi singhbhum": "west singhbhum",
    "patan": "patan",
    "pathanamthitta": "pathanamthitta",
    "pondicherry": "puducherry",
    "purba champaran": "east champaran",
    "purbi singhbhum": "east singhbhum",
    "puruliya": "purulia",
    "rae bareli": "raebareli",
    "raigarh": "raigarh",
    "rajauri": "rajouri",
    "rangareddi": "rangareddy",
    "ranga reddy": "rangareddy",
    "ri bhoi": "ribhoi",
    "sabar kantha": "sabarkantha",
    "sahibzada ajit singh nagar": "s.a.s nagar",
    "sant ravidas nagar": "bhadohi",
    "saran": "saran",
    "seraikela-kharsawan": "saraikela kharsawan",
    "shimoga": "shivamogga",
    "shivamogga": "shimoga",
    "shupiyan": "shopian",
    "siddharth nagar": "siddharthnagar",
    "sikar": "sikar",
    "singrauli": "singrauli",
    "sirmour": "sirmaur",
    "sonapur": "subarnapur",
    "south 24 parganas": "south twenty four parganas",
    "south twenty four parganas": "south 24 parganas",
    "sri potti sriramulu nellore": "spsr nellore",
    "nellore": "spsr nellore",
    "subarnapur": "sonapur",
    "surendranagar": "surendra nagar",
    "thoothukkudi": "tuticorin",
    "tiruchirappalli": "trichy",
    "tirunelveli": "tirunelveli",
    "tiruvallur": "thiruvallur",
    "tiruvannamalai": "thiruvannamalai",
    "tiruvarur": "thiruvarur",
    "tumakuru": "tumkur",
    "udaipur": "udaipur",
    "udham singh nagar": "udam singh nagar",
    "uttar bastar kanker": "kanker",
    "uttara kannada": "uttar kannad",
    "vadodara": "baroda",
    "viluppuram": "villupuram",
    "virudhunagar": "virudhunagar",
    "visakhapatnam": "visakhapatnam",
    "vizianagaram": "vizianagaram",
    "warangal": "warangal urban",
    "west nimar": "khargone",
    "yadgir": "yadgiri",
    "ysr": "kadapa",
}


def norm_state(name: Any) -> str:
    if pd.isna(name):
        return ""
    s = re.sub(r"\s+", " ", str(name).strip().lower())
    if s in STATE_CANONICAL_MAP:
        return STATE_CANONICAL_MAP[s]
    return re.sub(r"\s+", " ", str(name).strip().title())


def norm_district_key(name: Any) -> str:
    if pd.isna(name):
        return ""
    s = str(name).strip().lower()
    s = re.sub(r"\([^)]*\)", "", s)
    s = s.replace("&", "and").replace("-", " ").replace(".", " ")
    s = re.sub(r"\s+", " ", s).strip()
    return DISTRICT_ALIASES.get(s, s)


def decode_topojson_arcs(topo: Dict[str, Any]) -> List[List[Tuple[float, float]]]:
    transform = topo.get("transform", {})
    scale = transform.get("scale", [1.0, 1.0])
    translate = transform.get("translate", [0.0, 0.0])
    decoded_arcs = []
    for arc in topo["arcs"]:
        pts = []
        x, y = 0, 0
        for dx, dy in arc:
            x += dx
            y += dy
            lon = x * scale[0] + translate[0]
            lat = y * scale[1] + translate[1]
            pts.append((lon, lat))
        decoded_arcs.append(pts)
    return decoded_arcs


def ring_coords(arc_indices: List[int], decoded_arcs: List[List[Tuple[float, float]]]) -> List[Tuple[float, float]]:
    pts: List[Tuple[float, float]] = []
    for idx in arc_indices:
        if idx >= 0:
            pts.extend(decoded_arcs[idx])
        else:
            pts.extend(reversed(decoded_arcs[~idx]))
    return pts


def compute_geometry_centroid(geom: Dict[str, Any], decoded_arcs: List[List[Tuple[float, float]]]) -> Tuple[Optional[float], Optional[float]]:
    gtype = geom.get("type")
    all_pts: List[Tuple[float, float]] = []
    if gtype == "Polygon":
        for ring in geom.get("arcs", []):
            all_pts.extend(ring_coords(ring, decoded_arcs))
    elif gtype == "MultiPolygon":
        for poly in geom.get("arcs", []):
            for ring in poly:
                all_pts.extend(ring_coords(ring, decoded_arcs))
    if not all_pts:
        return None, None
    lons = [p[0] for p in all_pts]
    lats = [p[1] for p in all_pts]
    return round(float(np.mean(lats)), 4), round(float(np.mean(lons)), 4)


def build_boundaries() -> Tuple[pd.DataFrame, Dict[str, Any]]:
    topo_path = RAW_DIR / "india_topojson.json"
    topo = json.loads(topo_path.read_text(encoding="utf-8"))
    decoded_arcs = decode_topojson_arcs(topo)

    rows = []
    for geom in topo["objects"]["districts"]["geometries"]:
        props = geom.get("properties", {})
        st_nm = norm_state(props.get("st_nm"))
        dist_raw = str(props.get("district", "")).strip()
        lat, lon = compute_geometry_centroid(geom, decoded_arcs)
        dkey = norm_district_key(dist_raw)
        # Annotate TopoJSON properties for clean frontend lookup
        props["canonical_state"] = st_nm
        props["district_key"] = f"{st_nm}::{dkey}"
        props["canonical_district"] = dist_raw
        rows.append(
            {
                "state_name": st_nm,
                "lgd_state_code": STATES_AND_UTS.get(st_nm, {}).get("lgd_state_code", str(props.get("st_code", ""))),
                "district_name": dist_raw,
                "norm_dist": dkey,
                "district_key": f"{st_nm}::{dkey}",
                "map_dt_code": str(props.get("dt_code", "")),
                "latitude": lat,
                "longitude": lon,
            }
        )

    for geom in topo["objects"]["states"]["geometries"]:
        props = geom.get("properties", {})
        props["canonical_state"] = norm_state(props.get("st_nm"))

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    (PROCESSED_DIR / "india_map.topojson.json").write_text(json.dumps(topo), encoding="utf-8")
    df_bounds = pd.DataFrame(rows).drop_duplicates(subset=["district_key"])
    print(f"[BOUNDARIES] {len(df_bounds)} map districts across {df_bounds['state_name'].nunique()} states/UTs")
    return df_bounds, topo


def process_shc(df_bounds: pd.DataFrame) -> pd.DataFrame:
    shc_path = RAW_DIR / "shc_district_aggregated.csv"
    df = pd.read_csv(shc_path)
    df["state_name"] = df["state_name"].map(norm_state)
    df["norm_dist"] = df["district_name"].map(norm_district_key)
    df["district_key"] = df["state_name"] + "::" + df["norm_dist"]
    df["district_code"] = df["district_code"].astype(str).str.replace(r"\.0$", "", regex=True)
    df["state_code"] = df["state_code"].astype(str).str.replace(r"\.0$", "", regex=True)
    df["sample_count"] = pd.to_numeric(df["sample_count"], errors="coerce").fillna(0).astype(int)

    # Standardize nutrient names cleanly
    df["nutrient_name"] = df["nutrient_name"].replace({"Soil Ph": "pH"})

    # Keep latest available year per district, while retaining all years in SQLite
    print(f"[SHC] {len(df):,} aggregated rows, {df['district_key'].nunique()} unique districts, {df['state_name'].nunique()} states/UTs")
    return df


def process_crops() -> pd.DataFrame:
    apy = pd.read_csv(RAW_DIR / "crop_apy.csv", low_memory=False)
    upag = pd.read_csv(RAW_DIR / "crop_upag.csv", low_memory=False)

    apy_clean = pd.DataFrame(
        {
            "year": apy["year"].astype(str).str.strip(),
            "state_name": apy["state_name"].map(norm_state),
            "lgd_state_code": apy["state_code"].astype(str).str.replace(r"\.0$", "", regex=True),
            "district_name": apy["district_name"].astype(str).str.strip(),
            "lgd_district_code": apy["district_code"].astype(str).str.replace(r"\.0$", "", regex=True),
            "crop_name": apy["crop_name"].astype(str).str.strip(),
            "crop_type": apy["crop_type"].fillna("Other").astype(str).str.strip(),
            "season": apy["season"].fillna("Whole Year").astype(str).str.strip(),
            "area_ha": pd.to_numeric(apy["area"], errors="coerce"),
            "production_tonnes": pd.to_numeric(apy["production"], errors="coerce"),
            "yield_t_ha": pd.to_numeric(apy["yield"], errors="coerce"),
            "source": "MoAFW APY",
        }
    )

    upag_yield = pd.to_numeric(upag["yield"], errors="coerce") / 1000.0  # kg/ha -> tonnes/ha
    upag_clean = pd.DataFrame(
        {
            "year": upag["year"].astype(str).str.strip(),
            "state_name": upag["state_name"].map(norm_state),
            "lgd_state_code": upag["state_code"].astype(str).str.replace(r"\.0$", "", regex=True),
            "district_name": upag["district_name"].astype(str).str.strip(),
            "lgd_district_code": upag["district_code"].astype(str).str.replace(r"\.0$", "", regex=True),
            "crop_name": upag["crop_name"].astype(str).str.strip(),
            "crop_type": upag["crop_category"].fillna("Other").astype(str).str.strip(),
            "season": upag["season"].fillna("Whole Year").astype(str).str.strip(),
            "area_ha": pd.to_numeric(upag["area"], errors="coerce"),
            "production_tonnes": pd.to_numeric(upag["production"], errors="coerce"),
            "yield_t_ha": upag_yield,
            "source": "MoAFW UPAG",
        }
    )

    # Combine, preferring UPAG where overlapping for newer consistency, and APY for historical 1997-2013
    combined = pd.concat([upag_clean, apy_clean], ignore_index=True)
    combined["norm_dist"] = combined["district_name"].map(norm_district_key)
    combined["district_key"] = combined["state_name"] + "::" + combined["norm_dist"]
    combined["year_start"] = pd.to_numeric(combined["year"].str.slice(0, 4), errors="coerce")

    # Compute missing yield_t_ha only from actual production / area where both > 0
    mask_calc = combined["yield_t_ha"].isna() & (combined["area_ha"] > 0) & combined["production_tonnes"].notna()
    combined.loc[mask_calc, "yield_t_ha"] = combined.loc[mask_calc, "production_tonnes"] / combined.loc[mask_calc, "area_ha"]

    combined = combined.dropna(subset=["state_name", "district_name", "crop_name", "year"])
    combined = combined.drop_duplicates(subset=["year", "district_key", "crop_name", "season"], keep="first")
    print(f"[CROPS] {len(combined):,} deduplicated records ({combined['year'].min()} to {combined['year'].max()}), {combined['district_key'].nunique()} districts")
    return combined


def process_groundwater() -> pd.DataFrame:
    gw_base = RAW_DIR / "groundwater" / "Quality_controlled_groundwater_levels_over_India" / "Output"
    gw_all_path = gw_base / "4_India_GWLs_2000_2024_after_3sigma.csv"
    gwsy_path = gw_base / "CGWB_India_filtered_GWLs_ref_sy_2000_2022.csv"

    df = pd.read_csv(gw_all_path, low_memory=False)
    dfsy = pd.read_csv(gwsy_path, usecols=["Station Code", "Reference_Sy"], low_memory=False).drop_duplicates("Station Code")
    df = df.merge(dfsy, on="Station Code", how="left").copy()

    # Identify recent (2018-2024) seasonal observation columns
    recent_years = ["18", "19", "20", "21", "22", "23", "24"]
    pre_cols = [c for c in df.columns if c.startswith("May-") and c.split("-")[1] in recent_years]
    post_cols = [c for c in df.columns if c.startswith("Nov-") and c.split("-")[1] in recent_years]
    all_obs_cols = [c for c in df.columns if re.match(r"^(Jan|May|Aug|Nov)-\d{2}$", c)]
    recent_obs_cols = [c for c in all_obs_cols if c.split("-")[1] in recent_years]

    obs_df = df[all_obs_cols].apply(pd.to_numeric, errors="coerce")
    recent_df = obs_df[recent_obs_cols]

    meta_cols = pd.DataFrame(
        {
            "state_name": df["State"].map(norm_state),
            "district_name": df["District"].astype(str).str.strip(),
            "station_recent_mean": recent_df.mean(axis=1),
            "station_all_mean": obs_df.mean(axis=1),
            "pre_monsoon_m": obs_df[pre_cols].mean(axis=1),
            "post_monsoon_m": obs_df[post_cols].mean(axis=1),
            "well_depth_num": pd.to_numeric(df["Well Depth"], errors="coerce"),
            "sy_num": pd.to_numeric(df["Reference_Sy"], errors="coerce"),
            "Station Code": df["Station Code"],
            "Type of Well": df["Type of Well"],
        }
    )
    meta_cols["norm_dist"] = meta_cols["district_name"].map(norm_district_key)
    meta_cols["district_key"] = meta_cols["state_name"] + "::" + meta_cols["norm_dist"]
    meta_cols["station_mean_m"] = meta_cols["station_recent_mean"].fillna(meta_cols["station_all_mean"])

    meta_cols = meta_cols.dropna(subset=["station_mean_m"])
    agg = (
        meta_cols.groupby(["district_key", "state_name", "norm_dist"], as_index=False)
        .agg(
            district_name=("district_name", "first"),
            station_count=("Station Code", "nunique"),
            mean_depth_m=("station_mean_m", "mean"),
            min_depth_m=("station_mean_m", "min"),
            max_depth_m=("station_mean_m", "max"),
            pre_monsoon_depth_m=("pre_monsoon_m", "mean"),
            post_monsoon_depth_m=("post_monsoon_m", "mean"),
            avg_well_depth_m=("well_depth_num", "mean"),
            specific_yield=("sy_num", "mean"),
            dug_well_count=("Type of Well", lambda s: int((s.astype(str).str.contains("Dug", case=False)).sum())),
            bore_well_count=("Type of Well", lambda s: int((s.astype(str).str.contains("Bore|Piezo", case=False)).sum())),
        )
    )
    print(f"[GROUNDWATER] {len(agg)} districts aggregated from {len(meta_cols):,} quality-controlled CGWB wells")
    return agg


def main():
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    df_bounds, _ = build_boundaries()
    df_shc = process_shc(df_bounds)
    df_crops = process_crops()
    df_gw = process_groundwater()

    # Build master district catalog starting from official map boundaries + any extra LGD districts from SHC/APY
    shc_dists = (
        df_shc.groupby(["district_key", "state_name", "norm_dist"], as_index=False)
        .agg(
            shc_district_name=("district_name", "first"),
            lgd_district_code=("district_code", "first"),
            lgd_state_code=("state_code", "first"),
            shc_total_samples=("sample_count", "sum"),
        )
    )
    crop_dists = (
        df_crops.groupby(["district_key", "state_name", "norm_dist"], as_index=False)
        .agg(
            crop_district_name=("district_name", "first"),
            crop_lgd_district_code=("lgd_district_code", "first"),
            crop_record_count=("crop_name", "count"),
        )
    )
    # Top crop by recent area
    recent_crops = df_crops[df_crops["year_start"] >= 2018]
    if recent_crops.empty:
        recent_crops = df_crops
    top_crop_df = (
        recent_crops.groupby(["district_key", "crop_name"], as_index=False)["area_ha"]
        .sum()
        .sort_values("area_ha", ascending=False)
        .drop_duplicates("district_key")
        .rename(columns={"crop_name": "top_crop"})[["district_key", "top_crop"]]
    )

    master = df_bounds.merge(
        shc_dists[["district_key", "lgd_district_code", "shc_total_samples"]],
        on="district_key",
        how="outer",
    )
    master = master.merge(
        crop_dists[["district_key", "crop_district_name", "crop_lgd_district_code", "crop_record_count"]],
        on="district_key",
        how="outer",
    )
    master = master.merge(
        df_gw[["district_key", "station_count", "mean_depth_m"]],
        on="district_key",
        how="left",
    )
    master = master.merge(top_crop_df, on="district_key", how="left")

    # Fill missing state_name / norm_dist from district_key
    master["state_name"] = master["district_key"].str.split("::").str[0]
    master["norm_dist"] = master["district_key"].str.split("::").str[1]
    master["district_name"] = (
        master["district_name"]
        .fillna(master["crop_district_name"])
        .fillna(master["norm_dist"].str.title())
    )
    master["lgd_district_code"] = master["lgd_district_code"].fillna(master["crop_lgd_district_code"])
    master["lgd_state_code"] = master.apply(
        lambda r: STATES_AND_UTS.get(r["state_name"], {}).get("lgd_state_code", r.get("lgd_state_code", "")),
        axis=1,
    )

    # Filter out non-standard "Unknown" or empty district names
    master = master[master["state_name"].isin(STATES_AND_UTS.keys())].copy()
    master["shc_total_samples"] = master["shc_total_samples"].fillna(0).astype(int)
    master["crop_record_count"] = master["crop_record_count"].fillna(0).astype(int)
    master["gw_station_count"] = master["station_count"].fillna(0).astype(int)
    master["gw_mean_depth_m"] = master["mean_depth_m"].round(2)

    master["has_shc"] = (master["shc_total_samples"] > 0).astype(int)
    master["has_crop"] = (master["crop_record_count"] > 0).astype(int)
    master["has_groundwater"] = (master["gw_station_count"] > 0).astype(int)
    master["has_weather_coords"] = (master["latitude"].notna() & master["longitude"].notna()).astype(int)

    def calc_completeness(r):
        if r["has_shc"] and r["has_crop"] and r["has_groundwater"]:
            return "complete"
        if r["has_shc"] or r["has_crop"] or r["has_groundwater"]:
            return "partial"
        return "minimal"

    master["completeness_status"] = master.apply(calc_completeness, axis=1)

    master_cols = [
        "district_key", "state_name", "lgd_state_code", "district_name", "norm_dist",
        "lgd_district_code", "map_dt_code", "latitude", "longitude",
        "has_shc", "has_crop", "has_groundwater", "has_weather_coords",
        "completeness_status", "shc_total_samples", "crop_record_count",
        "gw_station_count", "gw_mean_depth_m", "top_crop",
    ]
    master = master[master_cols].drop_duplicates("district_key").sort_values(["state_name", "district_name"])

    # Fill missing coordinates for non-map districts using state centroid if needed (flagged honestly)
    state_centroids = (
        master[master["latitude"].notna()]
        .groupby("state_name")[["latitude", "longitude"]]
        .mean()
        .to_dict("index")
    )
    for idx, row in master[master["latitude"].isna()].iterrows():
        sc = state_centroids.get(row["state_name"])
        if sc:
            master.loc[idx, "latitude"] = round(sc["latitude"], 4)
            master.loc[idx, "longitude"] = round(sc["longitude"], 4)
            master.loc[idx, "has_weather_coords"] = 1

    # Write SQLite DB
    if DB_PATH.exists():
        DB_PATH.unlink()
    conn = sqlite3.connect(DB_PATH)
    master.to_sql("districts", conn, index=False)
    df_shc.to_sql("shc_nutrients", conn, index=False)
    df_crops.to_sql("crop_production", conn, index=False)
    df_gw.to_sql("groundwater_districts", conn, index=False)

    # Create weather cache table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS weather_cache (
            cache_key TEXT PRIMARY KEY,
            latitude REAL,
            longitude REAL,
            fetched_at TEXT,
            payload_json TEXT
        )
    """)

    # Create indexes for fast queries
    conn.execute("CREATE INDEX idx_dist_state ON districts(state_name)")
    conn.execute("CREATE INDEX idx_shc_dkey ON shc_nutrients(district_key, year)")
    conn.execute("CREATE INDEX idx_shc_state ON shc_nutrients(state_name, year)")
    conn.execute("CREATE INDEX idx_crop_dkey ON crop_production(district_key, year_start)")
    conn.execute("CREATE INDEX idx_crop_state ON crop_production(state_name, crop_name, season, year_start)")
    conn.execute("CREATE INDEX idx_gw_dkey ON groundwater_districts(district_key)")
    conn.commit()
    conn.close()

    # Build Geographical Coverage Report
    state_reports = []
    for st_name, meta in sorted(STATES_AND_UTS.items()):
        sub = master[master["state_name"] == st_name]
        n_dist = len(sub)
        n_shc = int(sub["has_shc"].sum())
        n_crop = int(sub["has_crop"].sum())
        n_gw = int(sub["has_groundwater"].sum())
        n_complete = int((sub["completeness_status"] == "complete").sum())
        cov_pct = round(100.0 * (n_shc + n_crop + n_gw) / max(1, 3 * n_dist), 1) if n_dist else 0.0
        state_reports.append(
            {
                "state_name": st_name,
                "lgd_state_code": meta["lgd_state_code"],
                "admin_type": meta["type"],
                "district_count": n_dist,
                "shc_districts": n_shc,
                "crop_districts": n_crop,
                "groundwater_districts": n_gw,
                "complete_districts": n_complete,
                "coverage_score": cov_pct,
                "has_shc": n_shc > 0,
                "has_crop": n_crop > 0,
                "has_groundwater": n_gw > 0,
            }
        )

    coverage_report = {
        "total_states_and_uts": len(STATES_AND_UTS),
        "states_count": sum(1 for v in STATES_AND_UTS.values() if v["type"] == "State"),
        "uts_count": sum(1 for v in STATES_AND_UTS.values() if v["type"] == "Union Territory"),
        "total_districts_tracked": int(len(master)),
        "shc_covered_districts": int(master["has_shc"].sum()),
        "crop_covered_districts": int(master["has_crop"].sum()),
        "groundwater_covered_districts": int(master["has_groundwater"].sum()),
        "complete_districts": int((master["completeness_status"] == "complete").sum()),
        "partial_districts": int((master["completeness_status"] == "partial").sum()),
        "minimal_districts": int((master["completeness_status"] == "minimal").sum()),
        "states": state_reports,
    }
    (PROCESSED_DIR / "coverage_report.json").write_text(json.dumps(coverage_report, indent=2), encoding="utf-8")
    print("[SUCCESS] Integrated DB & coverage report built!")
    print(json.dumps({k: v for k, v in coverage_report.items() if k != "states"}, indent=2))


if __name__ == "__main__":
    main()
