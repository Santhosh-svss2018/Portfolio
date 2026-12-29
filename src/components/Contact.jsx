import { useState } from 'react';

const INITIAL_FORM = {
  senderName: '',
  senderEmail: '',
  senderSubject: '',
  senderMessage: ''
};

export default function Contact({ onNotify }) {
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleCopy = (e, textToCopy) => {
    e.stopPropagation();
    if (!navigator.clipboard) {
      onNotify?.('Failed to copy to clipboard', '⚠️');
      return;
    }
    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        onNotify?.(`Copied "${textToCopy}" to clipboard!`, '📋');
      })
      .catch(() => {
        onNotify?.('Failed to copy to clipboard', '⚠️');
      });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { senderName, senderEmail, senderSubject, senderMessage } = formData;
    const subject = senderSubject || 'Portfolio Inquiry';
    const mailtoUrl = `mailto:sansuji2018@gmail.com?subject=${encodeURIComponent(
      `[Portfolio] ${subject} - from ${senderName}`
    )}&body=${encodeURIComponent(
      `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${senderMessage}`
    )}`;

    window.location.href = mailtoUrl;
    onNotify?.('Opening your email client to send message...', '✉️');
    setFormData(INITIAL_FORM);
  };

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Let&apos;s Connect</span>
          <h2 className="section-title">
            Get In <span className="gradient-text">Touch</span>
          </h2>
          <p className="section-subtitle">
            Have an opportunity, project collaboration, or inquiry? Feel free to reach out
            directly.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info-panel">
            <div className="contact-card">
              <div className="contact-icon-box">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <div className="contact-details">
                <div className="contact-label">Email Address</div>
                <div className="contact-value">sansuji2018@gmail.com</div>
              </div>
              <button
                type="button"
                className="copy-btn"
                data-copy="sansuji2018@gmail.com"
                title="Copy email address"
                aria-label="Copy Email"
                onClick={(e) => handleCopy(e, 'sansuji2018@gmail.com')}
              >
                <span>Copy</span>
              </button>
            </div>

            <div className="contact-card">
              <div className="contact-icon-box">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <div className="contact-details">
                <div className="contact-label">Phone / WhatsApp</div>
                <div className="contact-value">+91 86085 49492</div>
              </div>
              <button
                type="button"
                className="copy-btn"
                data-copy="+918608549492"
                title="Copy phone number"
                aria-label="Copy Phone"
                onClick={(e) => handleCopy(e, '+918608549492')}
              >
                <span>Copy</span>
              </button>
            </div>

            <a
              href="https://www.linkedin.com/in/santhosh-sekar-7000b2378/"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-card"
              style={{ textDecoration: 'none' }}
            >
              <div className="contact-icon-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </div>
              <div className="contact-details">
                <div className="contact-label">LinkedIn Profile</div>
                <div className="contact-value">santhosh-sekar-7000b2378</div>
              </div>
              <span className="copy-btn">Connect ↗</span>
            </a>

            <a
              href="https://github.com/Santhosh-svss2018"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-card"
              style={{ textDecoration: 'none' }}
            >
              <div className="contact-icon-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </div>
              <div className="contact-details">
                <div className="contact-label">GitHub Repository</div>
                <div className="contact-value">Santhosh-svss2018</div>
              </div>
              <span className="copy-btn">Follow ↗</span>
            </a>
          </div>

          <div className="contact-form-card">
            <h3 style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '0.5rem' }}>
              Send a Quick Message
            </h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '1.75rem' }}>
              I typically respond within 24 hours.
            </p>

            <form id="contactForm" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="senderName" className="form-label">
                  Your Name
                </label>
                <input
                  type="text"
                  id="senderName"
                  className="form-input"
                  placeholder="e.g. Alex Johnson"
                  value={formData.senderName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="senderEmail" className="form-label">
                  Email Address
                </label>
                <input
                  type="email"
                  id="senderEmail"
                  className="form-input"
                  placeholder="name@company.com"
                  value={formData.senderEmail}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="senderSubject" className="form-label">
                  Subject
                </label>
                <input
                  type="text"
                  id="senderSubject"
                  className="form-input"
                  placeholder="Project collaboration / Opportunity"
                  value={formData.senderSubject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="senderMessage" className="form-label">
                  Message
                </label>
                <textarea
                  id="senderMessage"
                  className="form-textarea"
                  placeholder="Hello Santhosh, I would like to discuss..."
                  value={formData.senderMessage}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="form-submit-btn">
                <span>Send Message</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
