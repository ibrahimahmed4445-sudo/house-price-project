import { Link, Navigate, useLocation } from "react-router-dom";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";
import "./ResultPage.css";

interface LocationState {
  input: PredictionRequest;
  result: PredictionResponse;
}

function formatInr(value: number): string {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} Lac`;
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  if (!state) {
    // No prediction in memory (e.g. page refresh / direct link) - send back to the form.
    return <Navigate to="/" replace />;
  }

  const { input, result } = state;

  const summary: Array<[string, string]> = [
    ["Location", input.location === "other" ? "Other / not listed" : input.location],
    ["Carpet area", `${input.carpet_area_sqft.toLocaleString("en-IN")} sqft`],
    ["Floor", input.floor_num === 0 ? "Ground" : input.floor_num === -1 ? "Basement" : String(input.floor_num)],
    ["Bathrooms", String(input.bathroom)],
    ["Balconies", String(input.balcony)],
    ["Furnishing", input.furnishing],
    ["Transaction", input.transaction],
    ["Ownership", input.ownership],
    ["Facing", input.facing],
  ];

  return (
    <div className="result-page">
      <span className="eyebrow">Valuation Certificate</span>

      <div className="stamp-wrap">
        <div className="stamp" role="img" aria-label={`Estimated value ${formatInr(result.predicted_price)}`}>
          <svg viewBox="0 0 200 200" className="stamp-ring" aria-hidden="true">
            <path id="ring-path" d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" fill="none" />
            <text>
              <textPath href="#ring-path" startOffset="0%">
                ESTIMATED VALUATION · GHAR APPRAISAL · ESTIMATED VALUATION ·
              </textPath>
            </text>
          </svg>
          <div className="stamp-center">
            <span className="stamp-amount mono">{formatInr(result.predicted_price)}</span>
            <span className="stamp-exact mono">
              ₹{Math.round(result.predicted_price).toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      <p className="disclaimer">
        This is a statistical estimate from a model trained on historic listings, not a
        certified appraisal — actual sale prices vary with condition, negotiation, and
        market timing.
      </p>

      <section className="summary-card">
        <h2>Property details</h2>
        <dl className="summary-grid">
          {summary.map(([label, value]) => (
            <div className="summary-row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Link to="/" className="again-link">
        ← Value another property
      </Link>
    </div>
  );
}
