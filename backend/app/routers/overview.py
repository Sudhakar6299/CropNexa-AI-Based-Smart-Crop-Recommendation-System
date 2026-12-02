from typing import Optional
from fastapi import APIRouter, Query
from ..database import db_session
from ..schemas import RecommendationRequest
from ..services.data_loader import get_coverage_report, get_district_record, get_soil_summary
from ..services.ml_service import recommend_crops
from ..services.water_service import compute_water_intelligence
from ..services.weather_service import get_weather_for_location

router = APIRouter(prefix="/api/overview", tags=["Dashboard Overview"])


@router.get("")
def api_overview(
    state_name: str = Query("All India"),
    district_name: Optional[str] = Query(None),
    season: str = Query("Kharif"),
):
    coverage = get_coverage_report()
    soil = get_soil_summary(state_name, district_name)
    weather = get_weather_for_location(state_name, district_name, days=365)
    rec = recommend_crops(
        RecommendationRequest(
            state_name=state_name,
            district_name=district_name,
            season=season,
        )
    )
    top_crop_name = rec["recommendations"][0]["crop_name"] if rec["recommendations"] else "Rice"
    water = compute_water_intelligence(
        state_name=state_name,
        district_name=district_name,
        crop_name=top_crop_name,
        season=season,
    )

    district_meta = get_district_record(state_name, district_name) if state_name != "All India" else None

    # Historical crop top 5 for selected region
    with db_session() as conn:
        if district_name and state_name != "All India":
            crows = conn.execute(
                """
                SELECT crop_name, SUM(area_ha) AS area_ha, SUM(production_tonnes) AS production_tonnes
                FROM crop_production
                WHERE state_name = ? AND lower(district_name) = lower(?) AND year_start >= 2018
                GROUP BY crop_name
                ORDER BY production_tonnes DESC
                LIMIT 5
                """,
                (state_name, district_name),
            ).fetchall()
        elif state_name != "All India":
            crows = conn.execute(
                """
                SELECT crop_name, SUM(area_ha) AS area_ha, SUM(production_tonnes) AS production_tonnes
                FROM crop_production
                WHERE state_name = ? AND year_start >= 2018
                GROUP BY crop_name
                ORDER BY production_tonnes DESC
                LIMIT 5
                """,
                (state_name,),
            ).fetchall()
        else:
            crows = conn.execute(
                """
                SELECT crop_name, SUM(area_ha) AS area_ha, SUM(production_tonnes) AS production_tonnes
                FROM crop_production
                WHERE year_start >= 2018
                GROUP BY crop_name
                ORDER BY production_tonnes DESC
                LIMIT 5
                """
            ).fetchall()

    recent_crops = [
        {
            "crop_name": r["crop_name"],
            "area_ha": round(float(r["area_ha"] or 0), 1),
            "production_tonnes": round(float(r["production_tonnes"] or 0), 1),
        }
        for r in crows
    ]

    # Build grounded agricultural insights from actual observed metrics
    insights = []
    if soil.get("data_available"):
        low_macros = [
            n["nutrient_name"]
            for n in soil["nutrients"]
            if n["nutrient_type"] == "Macro" and n["dominant_level"] in ("Low", "Acidic", "Alkaline", "Saline")
        ]
        if low_macros:
            insights.append({
                "category": "Soil Health",
                "severity": "amber",
                "message": f"Dominant constraint in SHC samples ({soil['data_year']}): {', '.join(low_macros[:3])}. Target balanced basal fertilization.",
            })
        else:
            insights.append({
                "category": "Soil Health",
                "severity": "green",
                "message": f"Soil Health Card macro indicators ({soil['total_samples']:,} samples) fall primarily within Neutral/Medium bands.",
            })
    else:
        insights.append({
            "category": "Soil Health",
            "severity": "amber",
            "message": "Soil Health Card district records are missing for this selection; model uses national baseline fallback unless farmer values are entered.",
        })

    if weather.get("data_available"):
        ws = weather["summary"]
        insights.append({
            "category": "Climate & Rainfall",
            "severity": "blue",
            "message": f"NASA POWER 365-day observations: {ws['avg_temp_c']} °C mean temperature, {ws['total_rainfall_mm']} mm cumulative rainfall across {ws['rainy_days']} rainy days.",
        })

    gw = water["groundwater_context"]
    if gw.get("data_available"):
        insights.append({
            "category": "Water & Aquifer",
            "severity": "amber" if (gw["mean_depth_m"] or 0) > 15 else "blue",
            "message": gw["aquifer_note"],
        })

    if recent_crops:
        insights.append({
            "category": "Historical Production",
            "severity": "green",
            "message": f"Recent high-volume crops (2018+): {', '.join(c['crop_name'] for c in recent_crops[:3])}. Note: historical cultivation reflects market/irrigation access, not sole agronomic optimality.",
        })

    return {
        "scope": {
            "state_name": state_name,
            "district_name": district_name,
            "season": season,
            "district_meta": district_meta,
        },
        "coverage_summary": {
            "total_states_and_uts": coverage.get("total_states_and_uts", 36),
            "total_districts_tracked": coverage.get("total_districts_tracked", 0),
            "shc_covered_districts": coverage.get("shc_covered_districts", 0),
            "crop_covered_districts": coverage.get("crop_covered_districts", 0),
            "groundwater_covered_districts": coverage.get("groundwater_covered_districts", 0),
            "complete_districts": coverage.get("complete_districts", 0),
        },
        "soil_summary": soil,
        "weather_summary": {
            "data_available": weather["data_available"],
            "source": weather["source"],
            "summary": weather["summary"],
            "monthly_seasonal": weather["monthly_seasonal"],
        },
        "water_summary": {
            "crop_name": water["crop_name"],
            "crop_water_demand_mm": water["crop_water_demand_mm"],
            "total_available_mm": water["total_available_mm"],
            "estimated_deficit_mm": water["estimated_deficit_mm"],
            "water_suitability_pct": water["water_suitability_pct"],
            "groundwater_context": gw,
        },
        "recommendations": rec["recommendations"],
        "recent_top_crops": recent_crops,
        "insights": insights,
    }
