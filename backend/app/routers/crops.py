from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Query
from ..database import db_session

router = APIRouter(prefix="/api/crops", tags=["Historical Crop Insights"])


@router.get("/historical")
def api_historical_crops(
    state_name: str = Query("All India"),
    district_name: Optional[str] = Query(None),
    crop_name: Optional[str] = Query(None),
    season: Optional[str] = Query(None),
    year: Optional[str] = Query(None),
):
    with db_session() as conn:
        states = [
            r["state_name"]
            for r in conn.execute("SELECT DISTINCT state_name FROM crop_production ORDER BY state_name").fetchall()
        ]
        if state_name and state_name != "All India":
            districts = [
                r["district_name"]
                for r in conn.execute(
                    "SELECT DISTINCT district_name FROM crop_production WHERE state_name = ? ORDER BY district_name",
                    (state_name,),
                ).fetchall()
            ]
        else:
            districts = []

        crops = [
            r["crop_name"]
            for r in conn.execute(
                "SELECT crop_name, SUM(area_ha) AS a FROM crop_production GROUP BY crop_name ORDER BY a DESC LIMIT 45"
            ).fetchall()
        ]
        seasons = [
            r["season"]
            for r in conn.execute("SELECT DISTINCT season FROM crop_production ORDER BY season").fetchall()
        ]
        years = [
            r["year"]
            for r in conn.execute("SELECT DISTINCT year FROM crop_production ORDER BY year DESC").fetchall()
        ]

        clauses: List[str] = []
        params: List[Any] = []
        if state_name and state_name != "All India":
            clauses.append("state_name = ?")
            params.append(state_name)
        if district_name:
            clauses.append("lower(district_name) = lower(?)")
            params.append(district_name)
        if crop_name and crop_name != "All Crops":
            clauses.append("crop_name = ?")
            params.append(crop_name)
        if season and season != "All Seasons":
            clauses.append("season = ?")
            params.append(season)
        if year and year != "All Years":
            clauses.append("year = ?")
            params.append(year)

        where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""

        sum_row = conn.execute(
            f"""
            SELECT COUNT(*) AS cnt,
                   COALESCE(SUM(production_tonnes), 0) AS total_prod,
                   COALESCE(SUM(area_ha), 0) AS total_area,
                   MIN(year) AS min_year,
                   MAX(year) AS max_year
            FROM crop_production {where_sql}
            """,
            params,
        ).fetchone()

        total_cnt = int(sum_row["cnt"] or 0)
        total_prod = float(sum_row["total_prod"] or 0)
        total_area = float(sum_row["total_area"] or 0)
        avg_yield = round(total_prod / total_area, 3) if total_area > 0 else None

        yearly_rows = conn.execute(
            f"""
            SELECT year,
                   COALESCE(SUM(area_ha), 0) AS area_ha,
                   COALESCE(SUM(production_tonnes), 0) AS production_tonnes
            FROM crop_production {where_sql}
            GROUP BY year
            ORDER BY year ASC
            """,
            params,
        ).fetchall()

        yearly_trends = [
            {
                "year": r["year"],
                "area_ha": round(float(r["area_ha"]), 1),
                "production_tonnes": round(float(r["production_tonnes"]), 1),
                "avg_yield_t_ha": round(float(r["production_tonnes"]) / float(r["area_ha"]), 3)
                if r["area_ha"] and r["area_ha"] > 0
                else None,
            }
            for r in yearly_rows
        ]

        season_rows = conn.execute(
            f"""
            SELECT season,
                   COALESCE(SUM(area_ha), 0) AS area_ha,
                   COALESCE(SUM(production_tonnes), 0) AS production_tonnes
            FROM crop_production {where_sql}
            GROUP BY season
            ORDER BY production_tonnes DESC
            """,
            params,
        ).fetchall()
        seasonal_perf = [
            {
                "season": r["season"],
                "area_ha": round(float(r["area_ha"]), 1),
                "production_tonnes": round(float(r["production_tonnes"]), 1),
                "avg_yield_t_ha": round(float(r["production_tonnes"]) / float(r["area_ha"]), 3)
                if r["area_ha"] and r["area_ha"] > 0
                else None,
            }
            for r in season_rows
        ]

        crop_rows = conn.execute(
            f"""
            SELECT crop_name,
                   COALESCE(SUM(area_ha), 0) AS area_ha,
                   COALESCE(SUM(production_tonnes), 0) AS production_tonnes
            FROM crop_production {where_sql}
            GROUP BY crop_name
            ORDER BY production_tonnes DESC
            LIMIT 12
            """,
            params,
        ).fetchall()
        crop_comp = [
            {
                "crop_name": r["crop_name"],
                "area_ha": round(float(r["area_ha"]), 1),
                "production_tonnes": round(float(r["production_tonnes"]), 1),
                "avg_yield_t_ha": round(float(r["production_tonnes"]) / float(r["area_ha"]), 3)
                if r["area_ha"] and r["area_ha"] > 0
                else None,
            }
            for r in crop_rows
        ]

        dist_rows = conn.execute(
            f"""
            SELECT district_name, state_name,
                   COALESCE(SUM(area_ha), 0) AS area_ha,
                   COALESCE(SUM(production_tonnes), 0) AS production_tonnes
            FROM crop_production {where_sql}
            GROUP BY state_name, district_name
            ORDER BY production_tonnes DESC
            LIMIT 12
            """,
            params,
        ).fetchall()
        dist_comp = [
            {
                "district_name": r["district_name"],
                "state_name": r["state_name"],
                "area_ha": round(float(r["area_ha"]), 1),
                "production_tonnes": round(float(r["production_tonnes"]), 1),
                "avg_yield_t_ha": round(float(r["production_tonnes"]) / float(r["area_ha"]), 3)
                if r["area_ha"] and r["area_ha"] > 0
                else None,
            }
            for r in dist_rows
        ]

        # State comparison ignores district/state filter so user can compare across India, while respecting crop/season/year
        st_clauses: List[str] = []
        st_params: List[Any] = []
        if crop_name and crop_name != "All Crops":
            st_clauses.append("crop_name = ?")
            st_params.append(crop_name)
        if season and season != "All Seasons":
            st_clauses.append("season = ?")
            st_params.append(season)
        if year and year != "All Years":
            st_clauses.append("year = ?")
            st_params.append(year)
        st_where = ("WHERE " + " AND ".join(st_clauses)) if st_clauses else ""

        state_rows = conn.execute(
            f"""
            SELECT state_name,
                   COALESCE(SUM(area_ha), 0) AS area_ha,
                   COALESCE(SUM(production_tonnes), 0) AS production_tonnes
            FROM crop_production {st_where}
            GROUP BY state_name
            ORDER BY production_tonnes DESC
            LIMIT 15
            """,
            st_params,
        ).fetchall()
        state_comp = [
            {
                "state_name": r["state_name"],
                "area_ha": round(float(r["area_ha"]), 1),
                "production_tonnes": round(float(r["production_tonnes"]), 1),
                "avg_yield_t_ha": round(float(r["production_tonnes"]) / float(r["area_ha"]), 3)
                if r["area_ha"] and r["area_ha"] > 0
                else None,
            }
            for r in state_rows
        ]

        sample_rows = conn.execute(
            f"""
            SELECT year, state_name, district_name, crop_name, crop_type, season,
                   area_ha, production_tonnes, yield_t_ha, source
            FROM crop_production {where_sql}
            ORDER BY year DESC, production_tonnes DESC
            LIMIT 40
            """,
            params,
        ).fetchall()
        records = [dict(r) for r in sample_rows]

    top_crop = crop_comp[0]["crop_name"] if crop_comp else None
    year_span = f"{sum_row['min_year']} to {sum_row['max_year']}" if sum_row["min_year"] else None

    return {
        "filters": {
            "states": states,
            "districts": districts,
            "crops": crops,
            "seasons": seasons,
            "years": years,
        },
        "data_available": total_cnt > 0,
        "summary": {
            "total_records": total_cnt,
            "total_production_tonnes": round(total_prod, 1),
            "total_area_ha": round(total_area, 1),
            "avg_yield_t_ha": avg_yield,
            "top_crop": top_crop,
            "year_span": year_span,
        },
        "yearly_trends": yearly_trends,
        "seasonal_performance": seasonal_perf,
        "crop_comparison": crop_comp,
        "district_comparison": dist_comp,
        "state_comparison": state_comp,
        "records": records,
    }
