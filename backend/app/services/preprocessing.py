import pandas as pd

from app.schemas.prediction import PredictionRequest

# Column names/order must exactly match what the pipeline was trained on
# (see notebooks/house_price_model.ipynb, section 4 "Build a Pipeline & Train").
NUMERIC_FEATURES = ["carpet_area_sqft", "floor_num", "bathroom", "balcony"]
CATEGORICAL_FEATURES = ["location_grouped", "Furnishing", "Transaction", "Ownership", "facing"]
FEATURE_ORDER = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def request_to_dataframe(request: PredictionRequest, known_locations: set[str]) -> pd.DataFrame:
    """Build the single-row DataFrame the exported pipeline expects.

    Because the exported model is a full scikit-learn Pipeline (imputation,
    scaling, one-hot encoding all bundled in), no manual encoding is needed
    here - we just need the right column names or the pipeline call will fail.

    Unknown locations are mapped to "other", exactly like `location_grouped`
    was built during training.
    """
    location_grouped = request.location.strip().lower()
    if location_grouped not in known_locations:
        location_grouped = "other"

    row = {
        "carpet_area_sqft": request.carpet_area_sqft,
        "floor_num": request.floor_num,
        "bathroom": request.bathroom,
        "balcony": request.balcony,
        "location_grouped": location_grouped,
        "Furnishing": request.furnishing,
        "Transaction": request.transaction,
        "Ownership": request.ownership,
        "facing": request.facing,
    }
    return pd.DataFrame([row], columns=FEATURE_ORDER)
