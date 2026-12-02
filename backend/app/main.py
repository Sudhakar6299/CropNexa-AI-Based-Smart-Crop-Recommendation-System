from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .routers import crops, locations, overview, recommend, soil, water, weather

app = FastAPI(
    title="KrishiDrishti AI — India-Wide Crop Recommendation & Agricultural Intelligence API",
    version="1.0.0",
    description="All-India decision-support API integrating Soil Health Card, MoAFW APY/UPAG, CGWB Groundwater, NASA POWER Weather, and SHAP Explainable ML.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

static_dir = Path(__file__).resolve().parent / "static"
static_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

app.include_router(locations.router)
app.include_router(overview.router)
app.include_router(soil.router)
app.include_router(weather.router)
app.include_router(water.router)
app.include_router(crops.router)
app.include_router(recommend.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "KrishiDrishti AI Backend"}
