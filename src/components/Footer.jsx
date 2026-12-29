import { NAV_LINKS } from '../data/portfolioData.js';

export default function Footer({ showBackToTop }) {
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-brand-title">Santhosh Sekar</div>
              <div className="footer-brand-subtitle">
                Web Developer • Computer Science Undergrad • Chennai, India
              </div>
            </div>

            <ul className="footer-nav">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-bottom">
            <p>
              &copy; 2026 Santhosh Sekar. Engineered with clean semantic HTML5, modern CSS3 &amp;
              JavaScript.
            </p>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={`btn-back-to-top${showBackToTop ? ' visible' : ''}`}
        aria-label="Scroll Back to Top"
        title="Back to Top"
        onClick={handleBackToTop}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>
    </>
  );
}
