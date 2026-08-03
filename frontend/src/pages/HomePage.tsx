import PredictionForm from "../components/PredictionForm";
import "./HomePage.css";

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="intro">
        <span className="eyebrow">Form No. 07 — Property Valuation Request</span>
        <h1>What's this place worth?</h1>
        <p>
          Enter the property's details below. The estimate comes from a model
          trained on real listings across India — carpet area, location, and
          furnishing tend to matter most.
        </p>
      </section>

      <section className="form-card">
        <PredictionForm />
      </section>
    </div>
  );
}
