from typing import Optional
from fastapi import APIRouter, Query
from ..services.weather_service import get_weather_for_location

router = APIRouter(prefix="/api/weather", tags=["Weather Analysis"])


@router.get("")
def api_weather(
    state_name: str = Query("All India"),
    district_name: Optional[str] = Query(None),
    days: int = Query(365, ge=30, le=365),
):
    return get_weather_for_location(state_name, district_name, days=days)
