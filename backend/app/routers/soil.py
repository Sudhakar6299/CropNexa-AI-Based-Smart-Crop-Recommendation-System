from typing import Optional
from fastapi import APIRouter, Query
from ..services.data_loader import get_soil_summary

router = APIRouter(prefix="/api/soil", tags=["Soil Analysis"])


@router.get("")
def api_soil_summary(
    state_name: str = Query("All India"),
    district_name: Optional[str] = Query(None),
):
    return get_soil_summary(state_name, district_name)
