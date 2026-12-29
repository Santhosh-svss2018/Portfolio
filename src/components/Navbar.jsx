import { useState } from 'react';
import { NAV_LINKS } from '../data/portfolioData.js';

export default function Navbar({ scrollProgress, isScrolled, activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleToggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <div
        className="scroll-progress-bar"
        aria-hidden="true"
        style={{ width: `${scrollProgress}%` }}
      />

      <header>
        <nav className={`site-nav${isScrolled ? ' scrolled' : ''}`} aria-label="Main Navigation">
          <div className="container nav-container">
            <a href="#home" className="nav-brand" aria-label="Santhosh Portfolio Home">
              <div className="brand-icon-box">
                <img
                  src="files/web-developer-logo-template_674356-207.avif"
                  alt="Developer Logo"
                  width="42"
                  height="42"
                />
              </div>
              <div className="brand-text">
                <span className="brand-name">
                  Santhosh<span className="gradient-text">.dev</span>
                </span>
                <span className="brand-title">Web Developer</span>
              </div>
            </a>

            <ul className={`nav-menu${menuOpen ? ' active' : ''}`} role="menubar">
              {NAV_LINKS.map((link) => (
                <li key={link.id} role="none">
                  <a
                    href={link.href}
                    className={`nav-link${activeSection === link.id ? ' active' : ''}`}
                    role="menuitem"
                    onClick={handleLinkClick}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="nav-actions">
              <a
                href="files/Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-resume-nav"
                aria-label="Download Resume PDF"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Resume</span>
              </a>

              <button
                type="button"
                className="mobile-toggle"
                aria-label="Toggle Navigation Menu"
                aria-expanded={menuOpen}
                onClick={handleToggleMenu}
              >
                {menuOpen ? (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
