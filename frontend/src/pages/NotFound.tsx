import { Link } from "react-router";
import "../styles/error.css";

export function NotFound() {
  return (
    <main className="error-page">
      <header className="error-header">
        <span>NewsCanvas.</span>
        <span>The Missing Edition</span>
      </header>

      <section className="error-content">
        <span className="error-label">Error / Page not found</span>

        <span className="error-code" aria-hidden="true">
          404
        </span>

        <h1>This story went missing.</h1>

        <p>
          Not everything makes it to the next edition. The page you're looking
          for may have moved or no longer exists.
        </p>

        <Link to="/" className="error-link">
          Return to NewsCanvas →
        </Link>
      </section>

      <footer className="error-footer">
        There's always another story worth reading.
      </footer>
    </main>
  );
}
