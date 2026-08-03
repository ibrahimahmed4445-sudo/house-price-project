import { Routes, Route, Link } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ResultPage from "./pages/ResultPage";
import NotFoundPage from "./pages/NotFoundPage";
import "./App.css";

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark">GA-01</span>
          <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
            <h1>Ghar Appraisal</h1>
          </Link>
        </div>
        <span className="tagline">house price estimator · India</span>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <span>Student project — House Price Prediction (End-to-End ML Web App)</span>
        <span>Model: RandomForestRegressor · trained on Kaggle "House Price" dataset</span>
      </footer>
    </div>
  );
}
