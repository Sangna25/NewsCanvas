import { observeSwipeTexture } from "../styles/observeSwipeTexture";
import { Sketch } from "../components/Sketch";
import { ArrowRight, Clock, Flame, Palette, Pencil, Trophy } from "lucide-react";
import { useEffect, useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import {
  useProfile,
  useReadingStats,
  useUpdateUsername,
} from "../api/user.queries";
import "../styles/account.css";

function readingTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours && `${hours}h`, minutes && `${minutes}m`, `${seconds % 60}s`]
    .filter(Boolean)
    .join(" ");
}

function NightValue({ value, duration = false }: { value: number; duration?: boolean }) {
  const [fraction, setFraction] = useState(1);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let frame: number;
    const start = performance.now();
    function tick(now: number) {
      const progress = motion.matches ? 1 : Math.min(1, (now - start) / 650);
      setFraction(1 - (1 - progress) ** 3);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  const shown = Math.round(value * fraction);
  return duration ? readingTime(shown) : shown;
}

function Username({ username }: { username: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const change = useUpdateUsername();
  const value = draft?.trim().toLowerCase() ?? "";
  const valid = /^[a-z0-9_]{3,24}$/.test(value);

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (valid && value !== username && !change.isPending) {
      change.mutate(value, { onSuccess: () => setDraft(null) });
    }
  }

  if (draft === null)
    return (
      <>
        <button className="edit-username"
          onClick={() => {
            change.reset();
            setDraft(username);
          }}
        >
          <Pencil size={15} aria-hidden="true" />
          Edit username
        </button>
        {change.isSuccess && <p role="status">Username updated.</p>}
      </>
    );

  return (
    <form onSubmit={save}>
      <label>
        Username
        <input
          autoFocus
          value={draft}
          disabled={change.isPending}
          aria-invalid={!valid}
          aria-describedby="username-hint"
          onChange={(event) => {
            setDraft(event.target.value);
            change.reset();
          }}
        />
      </label>

      <p id="username-hint">
        Use 3 to 24 letters, numbers or underscores. Letters are saved in
        lowercase.
      </p>
      <button disabled={!valid || value === username || change.isPending}>
        {change.isPending ? "Saving..." : "Save username"}
      </button>
      <button
        type="button"
        disabled={change.isPending}
        onClick={() => setDraft(null)}
      >
        Cancel
      </button>
      {change.error && <p role="alert">{change.error.message}</p>}
    </form>
  );
}

export function Profile() {
  const profile = useProfile();
  const stats = useReadingStats();
  const midnight = profile.data?.theme === "Midnight";
  const swipe = profile.data?.theme === "Swipe";
  const username = profile.data?.username ?? "";
  const initials = username.split("_").filter(Boolean).slice(0, 2)
    .map(part => part[0]).join("").toUpperCase();
  return (
    <div className="account-page profile">
      <header className="profile-header">
        <div className="profile-avatar" aria-hidden="true">
          {initials || profile.data?.email.charAt(0).toUpperCase()}
        </div>
        <div>
          <span className="profile-label">{swipe ? username : "Profile"}</span>
          <h1>{swipe ? "Your reading journey." : username ? `Hi, ${username}!` : "Welcome!"}</h1>
        </div>
        {profile.data && <Username username={username} />}
      </header>
        {profile.isPending && <p role="status">Loading profile...</p>}
        {profile.error && (
          <p role="alert">
            {profile.error.message}{" "}
            <button onClick={() => profile.refetch()}>Retry</button>
          </p>
        )}

      <section className="journey">
        <h2>{swipe ? "Reading statistics" : "Your reading journey"}</h2>
        {stats.isPending && <p role="status">Loading statistics...</p>}
        {stats.error && (
          <p role="alert">
            {stats.error.message}{" "}
            <button onClick={() => stats.refetch()}>Retry</button>
          </p>
        )}
        {stats.data && (
          <dl className="reading-stats">
            <div className="current-streak">
              <dt>{swipe ? <Sketch kind="streak" /> : <Flame aria-hidden="true" />}Current streak</dt>
              <dd>
                {midnight || swipe ? <NightValue value={stats.data.currentStreak} /> : stats.data.currentStreak}{" "}
                {stats.data.currentStreak === 1 ? "day" : "days"}
                {midnight && <small>A little progress every day.</small>}
              </dd>
            </div>
            <div ref={swipe ? observeSwipeTexture : undefined} className="longest-streak">
              <dt>{swipe ? <Sketch kind="spark" /> : <Trophy aria-hidden="true" />}Longest streak</dt>
              <dd>
                {midnight || swipe ? <NightValue value={stats.data.longestStreak} /> : stats.data.longestStreak}{" "}
                {stats.data.longestStreak === 1 ? "day" : "days"}
              </dd>
            </div>
            <div ref={swipe ? observeSwipeTexture : undefined} className="reading-time">
              <dt>{swipe ? <Sketch kind="clock" /> : <Clock aria-hidden="true" />}Total reading time</dt>
              <dd>{midnight || swipe ? <NightValue duration value={stats.data.totalReadingSeconds} /> : readingTime(stats.data.totalReadingSeconds)}</dd>
            </div>
          </dl>
        )}
      </section>
      {profile.data && (
        <section>
          <h2>Account information</h2>
          <dl>
            <div>
              <dt>Email</dt>
              <dd>{profile.data.email}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>
                <time dateTime={profile.data.createdAt}>
                  {new Date(profile.data.createdAt).toLocaleDateString(
                    undefined,
                    { dateStyle: "long" },
                  )}
                </time>
              </dd>
            </div>
          </dl>
        </section>
      )}
      <Link to="/settings" className="profile-settings">
        <Palette aria-hidden="true" />
        <span>
          <strong>Make it yours</strong>
          Choose your reading theme in Settings
        </span>
        <ArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
}
