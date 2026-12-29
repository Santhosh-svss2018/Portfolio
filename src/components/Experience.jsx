import { EXPERIENCE_CARDS } from '../data/portfolioData.js';

function ExperienceIcon({ type }) {
  if (type === 'graduation') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    );
  }
  if (type === 'briefcase') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  }
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export default function Experience() {
  return (
    <div className="about-experience-col">
      {EXPERIENCE_CARDS.map((card) => (
        <div key={card.id} className="info-card">
          <div className="info-card-icon">
            <ExperienceIcon type={card.icon} />
          </div>
          <div className="info-card-content">
            <h3>{card.title}</h3>
            <div className="info-card-org">{card.org}</div>
            <p className="info-card-desc">
              {card.descLines.map((line, index) => (
                <span key={index}>
                  {index > 0 && <br />}
                  {line.strong && <strong>{line.strong}</strong>}
                  {line.text}
                </span>
              ))}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
