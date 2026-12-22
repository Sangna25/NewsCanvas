import { Link } from "react-router";
import "../styles/landing.css";

export function Landing() {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <main className="landing-page">
      <div className="landing-paper">
        <header className="landing-header">
          <div className="landing-edition">
            <span>Vol. 01 — The Digital Edition</span>
            <span>Est. 2026</span>
          </div>

          <h1 className="landing-masthead">NewsCanvas</h1>

          <div className="landing-navigation">
            <span>{today}</span>
            <span>Your daily perspective.</span>
            <Link to="/signin">Sign in</Link>
          </div>
        </header>

        <section className="landing-content">
          <div className="landing-story">
            <span className="landing-label">The cover story</span>

            <h2>
              The world
              <br />
              has stories.
              <br />
              <em>
                Make them
                <br />
                yours.
              </em>
            </h2>

            <p>
              All the news that matters. None of the noise. Read the world in a
              style that's uniquely yours.
            </p>

            <Link to="/signin" className="landing-cta">
              Open today's edition <span>↗</span>
            </Link>
          </div>

          <aside className="landing-sidebar">
            <figure className="landing-figure">
              <img
                src="public/images/landing-page.jpg"
                alt="A reader holding a newspaper"
              />
              <figcaption>
                Good stories deserve a better reading experience.
              </figcaption>
            </figure>

            <div className="landing-inside">
              <h3>Inside this edition</h3>

              <div>
                <strong>06</strong> Reading aesthetics
              </div>
              <div>
                <strong>08</strong> News categories
              </div>
              <div>
                <strong>01</strong> Personalized experience
              </div>
            </div>
          </aside>
        </section>

        <footer className="landing-footer">
          <span>Independently curious.</span>
          <span>Your news. Your aesthetic. Your way.</span>
        </footer>
      </div>
    </main>
  );
}
