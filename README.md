# Ghar Appraisal — House Price Prediction (End-to-End ML Web App)

### Team Members 
* Ahmed Gamal Mahmoud El-Horigy 
* Ibrahim Ahmed Ibrahim El-Imam

---

An end-to-end machine learning product: a messy real-world dataset of Indian property
listings is cleaned and used to train a price-prediction model, which is then served
through a FastAPI backend and a React + TypeScript frontend.

> Built as a student project following the *House Price Prediction — Student Project
> Guide*. Dataset: [**House Price** by Juhi Bhojani](https://www.kaggle.com/datasets/juhibhojani/house-price) (Kaggle).

![Home page — property valuation form](docs/screenshots/home.png)

---

## Overview

1. **`notebooks/`** — a Jupyter notebook that loads the raw Kaggle CSV, explores it,
   cleans it, engineers features, trains and compares two regression models, and
   exports the winner as a single scikit-learn `Pipeline` (`house_price.pkl`).
2. **`backend/`** — a FastAPI service that loads that pipeline once at startup and
   exposes a `POST /predict` endpoint.
3. **`frontend/`** — a React + TypeScript + Vite single-page app where a user fills in
   property details and gets back an estimated price, styled as a mock "valuation
   certificate."

## Architecture

```
┌─────────────────────┐        ┌──────────────────────┐        ┌───────────────────────────┐
│   React frontend     │  HTTP  │   FastAPI backend      │  load  │  house_price.pkl           │
│   (Vite, TS, :5173)   │ ─────▶ │   (uvicorn, :8000)      │ ─────▶ │  sklearn Pipeline           │
│   PredictionForm      │ ◀───── │  /predict  /locations   │        │  (impute→scale→OHE→RF)      │
│   ResultPage          │  JSON  │  /health                │        │  trained in the notebook    │
└─────────────────────┘        └──────────────────────┘        └───────────────────────────┘
```

The model is trained **once**, offline, inside the notebook. The backend never
retrains anything — it just deserializes the pickled pipeline at startup and calls
`.predict()` on each request, which keeps inference fast and the API stateless.

## Tech stack

| Layer | Tech |
|---|---|
| Data / ML | Python, pandas, scikit-learn, matplotlib, seaborn, Jupyter |
| Backend | FastAPI, Pydantic v2, uvicorn, joblib |
| Frontend | React 19, TypeScript, Vite, React Router |
| Testing | pytest + FastAPI `TestClient` |

## Project structure

```
house-price-project/
├── notebooks/
│   ├── house_price_model.ipynb   # cleaning, EDA, training, evaluation, export (executed, with outputs)
│   └── data/                     # house_prices.csv goes here (not committed - see below)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, model loaded at startup (lifespan)
│   │   ├── api/routes/prediction.py   # GET /health, GET /locations, POST /predict
│   │   ├── core/config.py             # Settings from .env (pydantic-settings)
│   │   ├── schemas/prediction.py      # PredictionRequest / PredictionResponse
│   │   ├── services/
│   │   │   ├── preprocessing.py       # Turns a request into the one-row DataFrame the pipeline expects
│   │   │   └── inference.py           # Loads house_price.pkl, runs predict(), clips + inverts log1p
│   │   ├── utils/logging_config.py
│   │   ├── locations.json             # exported by the notebook
│   │   └── model_meta.json            # exported by the notebook (clip bounds, model name, sklearn version)
│   ├── models/house_price.pkl         # exported by the notebook (~20MB, committed)
│   ├── tests/test_prediction.py       # 6 tests: health, locations, happy path, unknown-location fallback, 2× 422
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
└── frontend/
    ├── src/
    │   ├── api/predictionClient.ts        # fetch wrapper, base URL from VITE_API_BASE_URL
    │   ├── components/PredictionForm.tsx  # the form (validation, loading/error states)
    │   ├── pages/HomePage.tsx | ResultPage.tsx | NotFoundPage.tsx
    │   ├── types/prediction.ts            # TS types mirroring the backend schema
    │   └── App.tsx                        # routes: / , /result , * (404)
    ├── .env.example
    └── package.json
```

## Dataset

**[House Price](https://www.kaggle.com/datasets/juhibhojani/house-price)** by Juhi
Bhojani — ~187,000 real property listings from India, with columns like `Title`,
`Amount(in rupees)`, `location`, `Carpet Area`, `Floor`, `Furnishing`, `Bathroom`,
`Balcony`, etc. It's intentionally messy: prices are free-text ("42 Lac", "1.2 Cr"),
areas mix units (sqft/sqyrd/sqm), and floors look like `"3 out of 22"`.

**Download it yourself** (not committed to this repo — see `.gitignore`):

```bash
pip install kaggle
# Get your API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in C:\Users\<you>\.kaggle\ (Windows) or ~/.kaggle/ (macOS/Linux)
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

Or download manually from the Kaggle page and place `house_prices.csv` in
`notebooks/data/`.

## Setup & run

### 0. Prerequisites

| Tool | Minimum version |
|---|---|
| Python | 3.11 |
| Node.js + npm | 18 |
| A Kaggle account | — |

### 1. Train the model (run the notebook)

```bash
cd notebooks
python -m venv .venv && source .venv/bin/activate   # .venv\Scripts\activate on Windows
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib

# put house_prices.csv in notebooks/data/ first (see Dataset section above)
jupyter notebook house_price_model.ipynb
# Kernel → Restart & Run All
```

This produces `house_price.pkl`, `locations.json` and `model_meta.json`, and copies
them straight into `backend/models/` and `backend/app/` — the backend needs nothing
else to start. (These files are already included in this repo, so you can skip
straight to steps 2–3 if you just want to run the app.)

### 2. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

uvicorn app.main:app --reload
# → http://localhost:8000/docs (interactive Swagger UI)
```

Run the tests:

```bash
pytest
# 6 passed
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env

npm run dev
# → http://localhost:5173
```

With the backend on `:8000` and the frontend on `:5173`, open the app, fill in the
form, and submit to get a live prediction end-to-end.

## Environment variables

**`backend/.env`**

| Variable | Default | Description |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated list of allowed frontend origins |
| `MODEL_PATH` | `models/house_price.pkl` | Path to the pickled pipeline (relative to `backend/`) |
| `LOCATIONS_PATH` | `app/locations.json` | Path to the known-locations list |
| `MODEL_META_PATH` | `app/model_meta.json` | Path to the clip-bounds / model metadata file |

**`frontend/.env`**

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend |

## API reference

### `GET /health`

```bash
curl http://localhost:8000/health
```
```json
{"status": "ok", "model_loaded": true}
```

### `GET /locations`

Returns the list of locations the model was trained on (used to populate the
frontend's dropdown; unknown locations sent to `/predict` fall back to `"other"`).

```bash
curl http://localhost:8000/locations
```

### `POST /predict`

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "location": "pune",
    "carpet_area_sqft": 1000,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 2,
    "furnishing": "Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "North"
  }'
```
```json
{"predicted_price": 9640942.05}
```

Invalid input (e.g. `carpet_area_sqft <= 0`, or a furnishing value outside the
allowed set) returns `422 Unprocessable Entity` with field-level error details.

## Model & metrics

Two models were trained on the cleaned dataset (~174k rows after removing rows with
unparseable prices/areas and price-per-sqft outliers), on an 80/20 train/test split,
with the target trained in `log1p` space to handle the heavy right-skew of house
prices:

| Model | MAE (INR) | RMSE (INR) | R² |
|---|---:|---:|---:|
| LinearRegression (Ridge, α=10) | 3,896,759 | 10,549,065 | 0.266 |
| **RandomForestRegressor** (winner) | **1,121,363** | **3,680,647** | **0.911** |

5-fold cross-validation on the winning model confirms the test-set result: mean R² =
**0.912** (± 0.004).

The Random Forest was chosen as the final exported model — it captures the
non-linear interactions between location, area, and furnishing that a linear model
in one-hot-encoded space can't represent well, roughly halving MAE relative to the
Ridge baseline (in original rupee terms it's closer to a 3–4x improvement once you
account for how the linear model's errors concentrate on expensive properties).

Full plots (price distribution, price vs. area, price by location/furnishing/
bathrooms, predicted-vs-actual) and the cleaning/EDA narrative are in
`notebooks/house_price_model.ipynb`.

## Common pitfalls this repo avoids

- **scikit-learn version mismatch**: `backend/requirements.txt` pins the exact
  version (`1.8.0`) the model was trained with, and `model_meta.json` records it too.
- **Exponentiation blow-ups**: predictions are made in `log1p(price)` space and
  *clipped to the training-set range* before calling `expm1` — without this, a single
  out-of-distribution prediction can explode into an absurd number and wreck both the
  API response and the evaluation metrics.
- **Reloading the model per request**: the pipeline is loaded once in FastAPI's
  `lifespan` handler, not inside the `/predict` route.
- **Hard-coded API URLs**: the frontend reads `VITE_API_BASE_URL` from `.env` rather
  than hard-coding `http://localhost:8000`.
- **Unknown locations**: `/predict` maps any location not seen during training to
  `"other"` instead of erroring out.

## Deliverables checklist

- [x] `notebooks/house_price_model.ipynb` — runs top-to-bottom without errors, with
      EDA plots, cleaning, 2 models compared, test metrics, and model export.
- [x] `backend/` — FastAPI app with `/health` + `/predict` (+ `/locations`),
      `.env.example`, pinned `requirements.txt`, passing `pytest` (6/6).
- [x] `frontend/` — React form → result page, `.env.example`, `npm run build` succeeds.
- [x] `models/house_price.pkl` served by the backend and produced by the notebook.
- [x] Root `README.md`.
- [x] `.gitignore` excludes `node_modules/`, `.venv/`, `.env`, raw CSV.
- [x] End-to-end demo works: form → API → model → predicted price on screen.

## Publishing to GitHub

```bash
git init
git add .
git commit -m "House price prediction: notebook, FastAPI backend, React frontend"
git branch -M main
git remote add origin https://github.com/<your-username>/house-price-app.git
git push -u origin main
```

---

*Built by following the "Student Project Guide — House Price Prediction (End-to-End
ML Web App)". Model, backend, and frontend were all trained/built/tested against the
real dataset — the metrics above are from an actual executed run, not placeholders.*
