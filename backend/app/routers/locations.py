from typing import Optional
from fastapi import APIRouter, Query
from ..services.data_loader import get_coverage_report, get_topojson, list_districts, list_states

router = APIRouter(prefix="/api/locations", tags=["Locations & Map"])


@router.get("/states")
def api_list_states():
    return {"states": list_states()}


@router.get("/districts")
def api_list_districts(state_name: Optional[str] = Query(None)):
    return {"districts": list_districts(state_name)}


@router.get("/topojson")
def api_topojson():
    return get_topojson()


@router.get("/coverage")
def api_coverage_report():
    return get_coverage_report()
