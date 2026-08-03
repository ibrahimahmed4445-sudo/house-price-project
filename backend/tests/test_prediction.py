import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    # TestClient must be used as a context manager so the FastAPI lifespan
    # (which loads house_price.pkl) actually runs before requests are made.
    with TestClient(app) as c:
        yield c


def test_health_ok(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True


def test_locations_returns_list(client):
    resp = client.get("/locations")
    assert resp.status_code == 200
    body = resp.json()
    assert isinstance(body, list)
    assert len(body) > 0
    assert "other" in body


def test_predict_happy_path(client):
    payload = {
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
    resp = client.post("/predict", json=payload)
    assert resp.status_code == 200
    body = resp.json()
    assert "predicted_price" in body
    assert body["predicted_price"] > 0


def test_predict_unknown_location_falls_back_to_other(client):
    payload = {
        "location": "some-village-not-in-training-data",
        "carpet_area_sqft": 600,
        "floor_num": 2,
        "bathroom": 1,
        "balcony": 1,
        "furnishing": "Unfurnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "North",
    }
    resp = client.post("/predict", json=payload)
    assert resp.status_code == 200
    assert resp.json()["predicted_price"] > 0


def test_predict_invalid_input_returns_422(client):
    payload = {
        "location": "mumbai",
        "carpet_area_sqft": -100,  # invalid: must be > 0
        "floor_num": 5,
        "bathroom": 2,
        "balcony": 1,
        "furnishing": "Semi-Furnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "East",
    }
    resp = client.post("/predict", json=payload)
    assert resp.status_code == 422


def test_predict_invalid_enum_returns_422(client):
    payload = {
        "location": "mumbai",
        "carpet_area_sqft": 850,
        "floor_num": 5,
        "bathroom": 2,
        "balcony": 1,
        "furnishing": "Not A Real Furnishing Value",  # invalid enum
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "East",
    }
    resp = client.post("/predict", json=payload)
    assert resp.status_code == 422
