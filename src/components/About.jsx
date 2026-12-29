import { ABOUT_HIGHLIGHTS } from '../data/portfolioData.js';
import Experience from './Experience.jsx';

export default function About() {
  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Get To Know Me</span>
          <h2 className="section-title">
            About <span className="gradient-text">My Journey</span>
          </h2>
          <p className="section-subtitle">
            A computer science engineer driven by curiosity, code quality, and building impactful
            digital products.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-bio-card">
            <div>
              <h3 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '1rem' }}>
                Engineering Scalable &amp; Engaging Web Experiences
              </h3>
              <p className="bio-text">
                I am a Computer Science and Engineering undergraduate at{' '}
                <strong>Jeppiaar Engineering College, Chennai</strong>. With a strong grounding in
                algorithms, frontend architecture, and core programming, I specialize in crafting
                elegant, high-performance web interfaces with intuitive user experiences.
              </p>
              <p className="bio-text">
                Currently working at <strong>JM Creations</strong> as a{' '}
                <strong>Member of the Technical Team</strong> in a <strong>Remote Position</strong>,
                while actively participating in industry bootcamps, technical symposia, and
                Generative AI explorations to build impactful, production-grade digital solutions.
              </p>
            </div>

            <div className="bio-highlights">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="highlight-item">
                  <span className="highlight-icon">{item.icon}</span>
                  <div>
                    <div className="highlight-title">{item.title}</div>
                    <div className="highlight-desc">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Experience />
        </div>
      </div>
    </section>
  );
}
