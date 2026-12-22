import '../styles/footer.css';

export function Footer({ editorial = false, midnight = false }: { editorial?: boolean; midnight?: boolean }) {
  return <footer className="site-footer">
    <div className="container">
      <div className={midnight ? "midnight-footer-brand" : undefined}>
        <div className="wordmark">News<span>Canvas</span></div>
        {editorial ? <span className="colophon-edition">Editorial Edition</span> : "Your news. Your aesthetic. Your way."}
      </div>
      {editorial && <p className="colophon-tagline">Your news. Your aesthetic. Your way.</p>}
      <small>&copy; {new Date().getFullYear()} Sangna. All rights reserved.</small>
    </div>
  </footer>;
}
