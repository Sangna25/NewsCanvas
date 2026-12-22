import { Sketch } from "../components/Sketch";
import { ArrowRight, Check } from "lucide-react";
import { useEffect, useState } from "react";
import type { Theme } from "../api/user.api";
import { useProfile, useUpdateTheme } from "../api/user.queries";
import { appliedTheme } from "../styles/theme";
import "../styles/account.css";
import "../styles/gallery.css";
import { ThemePreview, themes } from "../components/ThemePreview";

export function Settings() {
  const profile = useProfile();
  const change = useUpdateTheme();
  const [draft, setDraft] = useState<Theme | null>(null);
  const saved = profile.data?.theme;
  const applied = appliedTheme(saved);
  const midnight = applied === "Midnight";
  const split = applied === "Editorial";
  const selected = themes.find(theme => theme.id === (draft ?? saved));
  const { isSuccess, reset } = change;

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(reset, 2200);
    return () => window.clearTimeout(timer);
  }, [isSuccess, reset]);

  return (
    <div className="account-page settings">
      {split || midnight ? <header className="edition-intro">
        <span>The reading experience</span>
        <h1>Choose your edition.</h1>
        <p>Same stories. A different way to experience them.</p>
      </header> : <h1>{applied === "Swipe" ? <>Make it yours. <Sketch kind="palette" size={72} /></> : "Settings"}</h1>}
      {!split && !midnight && <p>Currently applied: <strong>{themes.find(theme => theme.id === appliedTheme(saved))?.name}</strong>.</p>}
      {profile.isPending && <p role="status">Loading settings…</p>}
      {profile.error && (
        <p role="alert">
          {profile.error.message}{" "}
          <button onClick={() => profile.refetch()}>Retry</button>
        </p>
      )}
      {saved && (
        <form className={split ? "edition-split" : undefined} onSubmit={(event) => {
          event.preventDefault();
          if (draft && !change.isPending)
            change.mutate(draft, { onSuccess: () => setDraft(null) });
        }}>
          <fieldset aria-label="Reading theme" disabled={change.isPending}>
            <div className={split ? "edition-list" : "theme-gallery"}>
              {themes.map(({ id, name, description }, index) => (
                <label className={split ? "edition-row" : "theme-choice"} key={id} data-selected={draft === id}>
                  <input type="radio" name="theme" value={id}
                    checked={(draft ?? saved) === id}
                    onChange={() => {
                      setDraft(id);
                      change.reset();
                    }}
                  />
                  {split && <span aria-hidden="true" className="edition-number">{String(index + 1).padStart(2, "0")}</span>}
                  {!split && <ThemePreview id={id} />}
                  <strong>{name}{applied === "Swipe" ? <Sketch kind="check" /> : !split && <Check size={18} aria-hidden="true" />}</strong>
                  {!split && <small>{description}</small>}
                </label>
              ))}
            </div>
          </fieldset>
          <div className={split ? "edition-proof" : "save-theme"}>
            {split && selected && <div key={selected.id} className="proof-content">
              <ThemePreview id={selected.id} detailed />
              <div className="proof-caption">
                <h2>{selected.name}</h2>
                <small>{selected.id === saved ? "Currently applied" : `Preview ? ${applied} is applied`}</small>
              </div>
              <p>{selected.description}</p>
              {appliedTheme(selected.id) !== selected.id && <p>Preview only. Saving this edition displays Light until it is available.</p>}
            </div>}
            <button disabled={!draft || draft === saved || change.isPending}>
              {change.isPending ? "Saving…" : "Apply my theme"}
              {split && <ArrowRight size={17} aria-hidden="true" />}
            </button>
            {midnight && <span>Selected: <strong>{selected?.name}</strong> &middot; Currently applied: Midnight{selected && appliedTheme(selected.id) !== selected.id && " (preview only; displays Light)"}</span>}
            {!split && !midnight && <span className="saved-theme">
              Saved theme: <strong>{themes.find(theme => theme.id === saved)?.name}</strong>
            </span>}
          </div>
          <div className="theme-feedback" role="status">
            {isSuccess && <><Check size={16} aria-hidden="true" /> Theme saved</>}
          </div>
          {change.error && <p role="alert">Couldn’t save your preference. {change.error.message}</p>}
        </form>
      )}
    </div>
  );
}
