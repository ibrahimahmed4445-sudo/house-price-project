from typing import Literal

from pydantic import BaseModel, Field

Furnishing = Literal["Unfurnished", "Semi-Furnished", "Furnished"]
Transaction = Literal["Resale", "New Property", "Other", "Rent/Lease"]
Ownership = Literal["Freehold", "Co-operative Society", "Power Of Attorney", "Leasehold"]
Facing = Literal[
    "East", "West", "North", "South",
    "North - East", "North - West", "South - East", "South -West",
]


class PredictionRequest(BaseModel):
    """Input features for a single house-price prediction.

    Field names/values mirror the columns the model was trained on in
    notebooks/house_price_model.ipynb - see section 3 (Cleaning & Feature
    Engineering) and section 4 (Build a Pipeline & Train).
    """

    location: str = Field(
        ..., min_length=1, description="Property location/city (see GET /locations for known values)"
    )
    carpet_area_sqft: float = Field(..., gt=0, description="Carpet area in square feet")
    floor_num: int = Field(..., ge=-1, le=200, description="Floor number (0 = ground, -1 = basement)")
    bathroom: int = Field(..., ge=0, le=20, description="Number of bathrooms")
    balcony: int = Field(..., ge=0, le=20, description="Number of balconies")
    furnishing: Furnishing
    transaction: Transaction
    ownership: Ownership
    facing: Facing

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "location": "mumbai",
                    "carpet_area_sqft": 850,
                    "floor_num": 5,
                    "bathroom": 2,
                    "balcony": 1,
                    "furnishing": "Semi-Furnished",
                    "transaction": "Resale",
                    "ownership": "Freehold",
                    "facing": "East",
                }
            ]
        }
    }


class PredictionResponse(BaseModel):
    predicted_price: float = Field(..., description="Predicted price in INR")


class HealthResponse(BaseModel):
    status: str = "ok"
    model_loaded: bool = True
