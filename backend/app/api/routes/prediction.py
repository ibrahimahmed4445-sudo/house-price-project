import logging

from fastapi import APIRouter, HTTPException

from app.schemas.prediction import HealthResponse, PredictionRequest, PredictionResponse
from app.services.inference import get_inference_service

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    service = get_inference_service()
    return HealthResponse(status="ok", model_loaded=service.is_loaded)


@router.get("/locations", response_model=list[str])
def locations() -> list[str]:
    """Known locations the model was trained on (for the frontend dropdown)."""
    service = get_inference_service()
    return service.known_locations


@router.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest) -> PredictionResponse:
    service = get_inference_service()
    try:
        price = service.predict(request)
    except Exception as exc:  # pragma: no cover - defensive
        logger.exception("Prediction failed")
        raise HTTPException(status_code=500, detail="Prediction failed") from exc
    return PredictionResponse(predicted_price=price)
