from typing import Optional
from fastapi import APIRouter, Query
from ..schemas import WaterAssessmentRequest
from ..services.water_service import compute_water_intelligence

router = APIRouter(prefix="/api/water", tags=["Water Intelligence"])


@router.get("")
def api_water_get(
    state_name: str = Query("All India"),
    district_name: Optional[str] = Query(None),
    crop_name: str = Query("Rice"),
    season: str = Query("Kharif"),
    farm_pond_mm: float = Query(0.0, ge=0),
    canal_mm: float = Query(0.0, ge=0),
    borewell_mm: float = Query(0.0, ge=0),
    open_well_mm: float = Query(0.0, ge=0),
):
    return compute_water_intelligence(
        state_name=state_name,
        district_name=district_name,
        crop_name=crop_name,
        season=season,
        farm_pond_mm=farm_pond_mm,
        canal_mm=canal_mm,
        borewell_mm=borewell_mm,
        open_well_mm=open_well_mm,
    )


@router.post("/assess")
def api_water_post(req: WaterAssessmentRequest):
    return compute_water_intelligence(
        state_name=req.state_name,
        district_name=req.district_name,
        crop_name=req.crop_name,
        season=req.season,
        farm_pond_mm=req.farm_pond_mm,
        canal_mm=req.canal_mm,
        borewell_mm=req.borewell_mm,
        open_well_mm=req.open_well_mm,
    )
