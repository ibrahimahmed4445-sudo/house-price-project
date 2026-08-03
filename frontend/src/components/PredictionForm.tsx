import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { fetchLocations, predictPrice, ApiError } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";
import {
  FURNISHING_OPTIONS,
  TRANSACTION_OPTIONS,
  OWNERSHIP_OPTIONS,
  FACING_OPTIONS,
} from "../types/prediction";
import "./PredictionForm.css";

type FormState = {
  location: string;
  carpet_area_sqft: string;
  floor_num: string;
  bathroom: string;
  balcony: string;
  furnishing: string;
  transaction: string;
  ownership: string;
  facing: string;
};

const initialState: FormState = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "2",
  balcony: "1",
  furnishing: "",
  transaction: "",
  ownership: "",
  facing: "",
};

type Errors = Partial<Record<keyof FormState, string>>;

export default function PredictionForm() {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<string[]>([]);
  const [locationsError, setLocationsError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetchLocations()
      .then(setLocations)
      .catch(() =>
        setLocationsError(
          "Couldn't load the location list from the API. Is the backend running?",
        ),
      );
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!form.location) next.location = "Choose a location.";
    const area = Number(form.carpet_area_sqft);
    if (!form.carpet_area_sqft || Number.isNaN(area) || area <= 0) {
      next.carpet_area_sqft = "Enter an area greater than 0.";
    }
    if (form.floor_num === "" || Number.isNaN(Number(form.floor_num))) {
      next.floor_num = "Enter a floor number (0 for ground).";
    }
    if (form.bathroom === "" || Number(form.bathroom) < 0) {
      next.bathroom = "Enter the number of bathrooms.";
    }
    if (form.balcony === "" || Number(form.balcony) < 0) {
      next.balcony = "Enter the number of balconies.";
    }
    if (!form.furnishing) next.furnishing = "Choose a furnishing status.";
    if (!form.transaction) next.transaction = "Choose a transaction type.";
    if (!form.ownership) next.ownership = "Choose an ownership type.";
    if (!form.facing) next.facing = "Choose which way the property faces.";
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const payload: PredictionRequest = {
      location: form.location,
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      furnishing: form.furnishing as PredictionRequest["furnishing"],
      transaction: form.transaction as PredictionRequest["transaction"],
      ownership: form.ownership as PredictionRequest["ownership"],
      facing: form.facing as PredictionRequest["facing"],
    };

    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await predictPrice(payload);
      navigate("/result", { state: { input: payload, result } });
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(
          err.status === 422
            ? "Some of the details you entered aren't valid. Check the form and try again."
            : `The valuation service couldn't complete this estimate (${err.message}).`,
        );
      } else {
        setSubmitError("Couldn't reach the valuation service. Check your connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="prediction-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label className={`field field-wide ${errors.location ? "has-error" : ""}`}>
          <span className="field-label">Location</span>
          <select
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            disabled={locations.length === 0}
          >
            <option value="" disabled>
              {locationsError ? "Unavailable" : "Select a location"}
            </option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === "other" ? "Other / not listed" : loc}
              </option>
            ))}
          </select>
          {errors.location && <span className="field-error">{errors.location}</span>}
          {locationsError && <span className="field-error">{locationsError}</span>}
        </label>

        <label className={`field ${errors.carpet_area_sqft ? "has-error" : ""}`}>
          <span className="field-label">Carpet area (sqft)</span>
          <input
            type="number"
            inputMode="decimal"
            min={1}
            placeholder="e.g. 850"
            value={form.carpet_area_sqft}
            onChange={(e) => update("carpet_area_sqft", e.target.value)}
          />
          {errors.carpet_area_sqft && (
            <span className="field-error">{errors.carpet_area_sqft}</span>
          )}
        </label>

        <label className={`field ${errors.floor_num ? "has-error" : ""}`}>
          <span className="field-label">Floor (0 = ground)</span>
          <input
            type="number"
            inputMode="numeric"
            min={-1}
            max={200}
            placeholder="e.g. 5"
            value={form.floor_num}
            onChange={(e) => update("floor_num", e.target.value)}
          />
          {errors.floor_num && <span className="field-error">{errors.floor_num}</span>}
        </label>

        <label className={`field ${errors.bathroom ? "has-error" : ""}`}>
          <span className="field-label">Bathrooms</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={20}
            value={form.bathroom}
            onChange={(e) => update("bathroom", e.target.value)}
          />
          {errors.bathroom && <span className="field-error">{errors.bathroom}</span>}
        </label>

        <label className={`field ${errors.balcony ? "has-error" : ""}`}>
          <span className="field-label">Balconies</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={20}
            value={form.balcony}
            onChange={(e) => update("balcony", e.target.value)}
          />
          {errors.balcony && <span className="field-error">{errors.balcony}</span>}
        </label>

        <label className={`field ${errors.furnishing ? "has-error" : ""}`}>
          <span className="field-label">Furnishing</span>
          <select
            value={form.furnishing}
            onChange={(e) => update("furnishing", e.target.value)}
          >
            <option value="" disabled>
              Select
            </option>
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {errors.furnishing && <span className="field-error">{errors.furnishing}</span>}
        </label>

        <label className={`field ${errors.transaction ? "has-error" : ""}`}>
          <span className="field-label">Transaction type</span>
          <select
            value={form.transaction}
            onChange={(e) => update("transaction", e.target.value)}
          >
            <option value="" disabled>
              Select
            </option>
            {TRANSACTION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {errors.transaction && <span className="field-error">{errors.transaction}</span>}
        </label>

        <label className={`field ${errors.ownership ? "has-error" : ""}`}>
          <span className="field-label">Ownership</span>
          <select
            value={form.ownership}
            onChange={(e) => update("ownership", e.target.value)}
          >
            <option value="" disabled>
              Select
            </option>
            {OWNERSHIP_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {errors.ownership && <span className="field-error">{errors.ownership}</span>}
        </label>

        <label className={`field ${errors.facing ? "has-error" : ""}`}>
          <span className="field-label">Facing</span>
          <select value={form.facing} onChange={(e) => update("facing", e.target.value)}>
            <option value="" disabled>
              Select
            </option>
            {FACING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {errors.facing && <span className="field-error">{errors.facing}</span>}
        </label>
      </div>

      {submitError && <div className="submit-error">{submitError}</div>}

      <button type="submit" className="submit-btn" disabled={submitting}>
        {submitting ? "Appraising…" : "Get estimated value"}
      </button>
    </form>
  );
}
