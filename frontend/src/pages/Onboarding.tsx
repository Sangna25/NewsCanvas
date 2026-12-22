import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import { saveUsername } from "../api/user.api";
import { Logout } from "../components/Logout";
import { AuthIllustration } from "../components/AuthIllustration";
import { useSession } from "../routes/SessionBoundary";
import { detectTimezone } from "../utils/timezone";
import "../styles/AuthIllustration.css";

export function Onboarding() {
  const { refetch } = useSession();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const username = String(
        new FormData(event.currentTarget).get("username") ?? "",
      );

      await saveUsername(username, detectTimezone());
      await refetch();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not save your username.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="signin-layout">
      <section className="signin-form">
        <Link to="/" className="signin-brand">
          NewsCanvas.
        </Link>

        <div className="signin-heading">
          <h1>Make it your edition.</h1>
          <p>Choose a username to personalize your NewsCanvas experience.</p>
        </div>

        {error && <p role="alert">{error}</p>}

        <form onSubmit={save}>
          <label>
            Choose a username
            <input
              name="username"
              placeholder="Your username"
              autoComplete="username"
              required
              pattern="[A-Za-z0-9_]{3,24}"
              disabled={isSubmitting}
            />
          </label>

          <p className="username-hint">
            Use 3 to 24 letters, numbers or underscores. Letters are saved in
            lowercase.
          </p>

          <button disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Start reading"}
          </button>
        </form>

        <div className="onboarding-logout">
          <Logout />
        </div>
      </section>

      <AuthIllustration stage="idle" />
    </main>
  );
}
