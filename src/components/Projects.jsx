import { PROJECTS } from '../data/portfolioData.js';
import { useVoice } from '../context/VoiceContext.jsx';
import { ProjectVoiceButton } from './VoiceAssistant.jsx';

export default function Projects() {
  const { status, currentTrack } = useVoice();

  return (
    <section id="projects" className="projects-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Featured Work</span>
          <h2 className="section-title">
            Recent <span className="gradient-text">Web Projects</span>
          </h2>
          <p className="section-subtitle">
            Real-world applications engineered with modern technologies, high responsiveness, and
            live deployments.
          </p>
        </div>

        <div className="projects-grid">
          {PROJECTS.map((project) => {
            const isCurrent = currentTrack?.id === project.id;
            const isSpeaking = isCurrent && status === 'playing';
            const isPaused = isCurrent && status === 'paused';

            const cardClasses = ['project-card'];
            if (isSpeaking) cardClasses.push('is-speaking');
            if (isPaused) cardClasses.push('is-paused');

            return (
              <article
                key={project.id}
                className={cardClasses.join(' ')}
                data-project-id={project.id}
              >
                <div className="project-media-wrap">
                  <span className="project-tag-overlay">{project.tag}</span>
                  <div className="project-voice-badge" aria-hidden="true">
                    <div className="voice-badge-bars">
                      <span className="badge-bar" />
                      <span className="badge-bar" />
                      <span className="badge-bar" />
                    </div>
                    <span>{isPaused ? 'Paused' : 'Speaking'}</span>
                  </div>
                  <img
                    src={project.img}
                    alt={project.alt}
                    className="project-img"
                    loading="lazy"
                  />
                </div>

                <div className="project-body">
                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-desc">{project.desc}</p>

                  <div className="project-tech-stack">
                    {project.techStack.map((tech) => (
                      <span key={tech} className="tech-tag">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="project-actions">
                    <ProjectVoiceButton
                      projectId={project.id}
                      ariaLabel={project.voiceAriaLabel}
                    />

                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-project-live"
                    >
                      <span>Live Demo</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>

                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-project-source"
                      title="View Source on GitHub"
                      aria-label="GitHub Repository"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                      </svg>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
