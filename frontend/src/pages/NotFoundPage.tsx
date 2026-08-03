import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <span className="code">404 — Record not found</span>
      <h1>Nothing filed under this address.</h1>
      <p>The page you're looking for doesn't exist. Head back and try a new valuation.</p>
      <Link to="/" className="again-link">
        ← Back to the valuation form
      </Link>
    </div>
  );
}
