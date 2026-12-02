from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class RecommendationRequest(BaseModel):
    state_name: str
    district_name: Optional[str] = None
    season: str = "Kharif"
    # Optional farmer overrides (soil & water); if omitted, district SHC/weather values are used where available
    nitrogen: Optional[float] = Field(None, ge=0, le=600)
    phosphorus: Optional[float] = Field(None, ge=0, le=200)
    potassium: Optional[float] = Field(None, ge=0, le=500)
    ph: Optional[float] = Field(None, ge=3.5, le=10.0)
    organic_carbon: Optional[float] = Field(None, ge=0.0, le=5.0)
    ec: Optional[float] = Field(None, ge=0.0, le=10.0)
    temperature: Optional[float] = Field(None, ge=-10.0, le=55.0)
    humidity: Optional[float] = Field(None, ge=0.0, le=100.0)
    rainfall: Optional[float] = Field(None, ge=0.0, le=6000.0)
    # Optional farmer water source inputs (in mm equivalent or availability flags)
    farm_pond_available: bool = False
    farm_pond_mm: Optional[float] = Field(None, ge=0, le=1000)
    canal_available: bool = False
    canal_mm: Optional[float] = Field(None, ge=0, le=1500)
    borewell_available: bool = False
    borewell_hours_per_day: Optional[float] = Field(None, ge=0, le=24)
    open_well_available: bool = False
    open_well_mm: Optional[float] = Field(None, ge=0, le=1000)
    model_choice: str = Field("ensemble", pattern="^(ensemble|random_forest|xgboost)$")


class WaterAssessmentRequest(BaseModel):
    state_name: str
    district_name: Optional[str] = None
    crop_name: str = "Rice"
    season: str = "Kharif"
    area_hectares: float = Field(1.0, gt=0, le=10000)
    farm_pond_mm: float = Field(0.0, ge=0, le=1500)
    canal_mm: float = Field(0.0, ge=0, le=2000)
    borewell_mm: float = Field(0.0, ge=0, le=2000)
    open_well_mm: float = Field(0.0, ge=0, le=1500)
