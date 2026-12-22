import { useEffect, useState } from "react";
import { signIn, type SignInAction } from "../auth/signIn";
import { useSession } from "../routes/SessionBoundary";
import { AuthIllustration } from "../components/AuthIllustration";
import "../styles/AuthIllustration.css";
import { Link } from "react-router";
export function SignIn() {
  const { refetch } = useSession();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(
    new URLSearchParams(location.search).has("error")
      ? "Google sign-in failed. Please try again."
      : "",
  );

  useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(() => setRemaining(remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  async function submit(action: SignInAction) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError("");
    try {
      const address = email.trim().toLowerCase();
      const result = await signIn(action, address, otp);
      if (result) {
        setError(result.message);
        if (result.rateLimited && action === "send") setRemaining(60);
      } else if (action === "send") {
        setEmail(address);
        setSent(true);
        setRemaining(60);
        setOtp("");
      } else if (action === "verify") {
        await refetch();
      }
    } catch {
      setError("Cannot reach the authentication service.");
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
          <h1>{sent ? "Check your inbox." : "Your daily edition awaits."}</h1>
          <p>
            {sent
              ? "You're one step away."
              : "A little curiosity goes a long way."}
          </p>
        </div>
        {error && <p role="alert">{error}</p>}
        {sent ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit("verify");
            }}
          >
            <p>Enter the code sent to {email}. It expires in five minutes.</p>
            <label>
              Six-digit code{" "}
              <input
                required
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </label>
            <button disabled={isSubmitting}>Verify</button>
            <button
              type="button"
              disabled={isSubmitting || remaining > 0}
              onClick={() => submit("send")}
            >
              Resend OTP {remaining > 0 && `(${remaining}s)`}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setSent(false);
                setOtp("");
                setError("");
                setRemaining(0);
              }}
            >
              Change email
            </button>
          </form>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit("send");
            }}
          >
            <label>
              Email{" "}
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                disabled={isSubmitting}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button disabled={isSubmitting || remaining > 0}>
              Send OTP {remaining > 0 && `(${remaining}s)`}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => submit("google")}
            >
              Continue with Google
            </button>
          </form>
        )}
      </section>

      <AuthIllustration />
    </main>
  );
}
