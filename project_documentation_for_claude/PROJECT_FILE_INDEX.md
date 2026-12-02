# 11. Project File Index — KrishiDrishti AI

## Backend (`backend/`)
- `backend/app/main.py`: FastAPI app entry point, CORS, `/static` mount, `/api/health`, router registration.
- `backend/app/config.py`: `STATES_AND_UTS` (36), `SOIL_REFERENCE_RANGES` (12 ICAR norms), `CROP_PROFILES` (18 crops), DB/model paths.
- `backend/app/database.py`: `get_connection()`, `db_session()` SQLite context manager.
- `backend/app/schemas.py`: `RecommendationRequest`, `WaterAssessmentRequest` Pydantic models.
- `backend/app/services/data_loader.py`: `get_coverage_report()`, `get_topojson()`, `list_states()`, `list_districts()`, `get_soil_summary()`, `extract_soil_vector()`.
- `backend/app/services/weather_service.py`: `get_weather_for_location()` (NASA POWER API + SQLite `weather_cache`).
- `backend/app/services/water_service.py`: `get_groundwater_context()`, `compute_water_intelligence()` (5 sources + Sankey).
- `backend/app/services/ml_service.py`: `load_ml_bundle()`, `compute_agronomic_suitability()`, `recommend_crops()`, `get_explainable_ai_summary()`.
- `backend/app/routers/{locations,overview,soil,weather,water,crops,recommend}.py`: REST API route handlers.
- `backend/scripts/{acquire_data,build_integrated_db,collect_india_weather,export_structured_datasets,generate_crop_illustrations,train_models}.py`: Data acquisition, integration, weather collection, CSV export, SVG generation, and ML training.
- `backend/tests/test_api.py`: 4 pytest integration tests.

## Frontend (`frontend/src/`)
- `frontend/src/App.tsx`: Root component with `React.lazy` page routing and global State/District/Season/Language state.
- `frontend/src/api/client.ts`: Typed `api` object with TTL `memoryCache`.
- `frontend/src/i18n/translations.ts`: 6-language dictionary (`en`, `hi`, `kn`, `te`, `ta`, `mr`).
- `frontend/src/types/index.ts`: TypeScript interfaces for all API responses.
- `frontend/src/components/layout/Layout.tsx`: Sidebar, Topbar, and `Select Language` control.
- `frontend/src/components/map/IndiaMap.tsx`: Interactive `d3-geo` + `topojson-client` India State/District map.
- `frontend/src/components/common/{KpiCard/StateViews.tsx,TechnicalDetails.tsx}`: Reusable KPI cards, skeletons, empty states, and evaluator accordion.
- `frontend/src/pages/{DashboardPage,CropRecommendationPage,SoilAnalysisPage,WeatherAnalysisPage,WaterIntelligencePage,HistoricalInsightsPage,ExplainableAIPage,AboutProjectPage}.tsx`: 8 application pages.
