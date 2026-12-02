from fastapi import APIRouter
from ..schemas import RecommendationRequest
from ..services.ml_service import get_explainable_ai_summary, recommend_crops

router = APIRouter(prefix="/api", tags=["Crop Recommendation & Explainable AI"])


@router.post("/recommend")
def api_recommend(req: RecommendationRequest):
    return recommend_crops(req)


@router.get("/xai/summary")
def api_xai_summary():
    return get_explainable_ai_summary()
