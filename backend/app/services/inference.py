import json
import logging
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from app.core.config import Settings
from app.schemas.prediction import PredictionRequest
from app.services.preprocessing import request_to_dataframe

logger = logging.getLogger(__name__)


class InferenceService:
    """Wraps the trained pipeline + metadata needed to serve predictions.

    Loaded once at app startup (see main.py's lifespan handler) and reused
    for every request - re-loading a ~20MB pickle per request would be slow
    and pointless.
    """

    def __init__(self, settings: Settings):
        self._settings = settings
        self._model = None
        self._known_locations: set[str] = set()
        self._log_price_min: float = float("-inf")
        self._log_price_max: float = float("inf")

    def load(self) -> None:
        model_path = self._settings.model_path_resolved
        if not model_path.exists():
            raise FileNotFoundError(
                f"Model file not found at {model_path.resolve()}. "
                "Run the notebook (notebooks/house_price_model.ipynb) first, "
                "which copies house_price.pkl into backend/models/."
            )
        logger.info("Loading model from %s", model_path)
        self._model = joblib.load(model_path)

        locations_path = self._settings.locations_path_resolved
        if locations_path.exists():
            self._known_locations = set(json.loads(locations_path.read_text()))
        else:
            logger.warning("locations.json not found at %s - unknown-location fallback only", locations_path)

        meta_path = self._settings.model_meta_path_resolved
        if meta_path.exists():
            meta = json.loads(meta_path.read_text())
            self._log_price_min = meta.get("log_price_min", self._log_price_min)
            self._log_price_max = meta.get("log_price_max", self._log_price_max)
        logger.info("Model loaded. %d known locations.", len(self._known_locations))

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def known_locations(self) -> list[str]:
        return sorted(self._known_locations)

    def predict(self, request: PredictionRequest) -> float:
        if self._model is None:
            raise RuntimeError("Model is not loaded yet")

        row: pd.DataFrame = request_to_dataframe(request, self._known_locations)
        pred_log = self._model.predict(row)[0]
        # Clip to the training-set log-price range before inverting log1p -
        # avoids a rare extrapolated prediction exploding once exponentiated.
        pred_log = float(np.clip(pred_log, self._log_price_min, self._log_price_max))
        pred_price = float(np.expm1(pred_log))
        return pred_price


_service: InferenceService | None = None


def get_inference_service() -> InferenceService:
    global _service
    if _service is None:
        raise RuntimeError("InferenceService has not been initialised - is the app lifespan running?")
    return _service


def init_inference_service(settings: Settings) -> InferenceService:
    global _service
    _service = InferenceService(settings)
    _service.load()
    return _service
