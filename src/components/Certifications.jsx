import { useEffect, useState } from 'react';
import { CERTIFICATES, CERT_FILTERS } from '../data/portfolioData.js';

export default function Certifications() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedCert, setSelectedCert] = useState(null);

  const visibleCertificates = CERTIFICATES.filter((cert) => {
    if (activeFilter === 'all') return true;
    return cert.category === activeFilter || cert.category.includes(activeFilter);
  });

  useEffect(() => {
    if (!selectedCert) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCert(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCert]);

  return (
    <>
      <section id="certificates" className="certificates-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Credentials &amp; Badges</span>
            <h2 className="section-title">
              Certificates &amp; <span className="gradient-text">Achievements</span>
            </h2>
            <p className="section-subtitle">
              Verified certifications from top organizations, bootcamps, and collegiate technical
              symposia.
            </p>
          </div>

          <div className="cert-filters" role="tablist" aria-label="Certificate Categories">
            {CERT_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.value}
                className={`cert-filter-btn${activeFilter === filter.value ? ' active' : ''}`}
                data-filter={filter.value}
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="certificates-grid">
            {visibleCertificates.map((cert) => (
              <article
                key={`${cert.id}-${activeFilter}`}
                className="cert-card"
                data-category={cert.category}
                data-title={cert.modalTitle}
                data-issuer={cert.modalIssuer}
                data-img={cert.img}
                data-pdf={cert.pdf || undefined}
                style={{ animation: 'fadeInCard 0.4s ease forwards' }}
                onClick={() => setSelectedCert(cert)}
              >
                <div className="cert-img-wrap">
                  <img
                    src={cert.img}
                    alt={cert.alt}
                    className="cert-img"
                    loading="lazy"
                  />
                  <div className="cert-preview-overlay">
                    <div className="cert-preview-icon">🔍</div>
                    <span>Click to Preview</span>
                  </div>
                </div>
                <div className="cert-info">
                  <span className="cert-category-tag">{cert.tag}</span>
                  <h3 className="cert-title">{cert.title}</h3>
                  <p className="cert-issuer">{cert.issuer}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div
        id="certModal"
        className={`cert-modal${selectedCert ? ' active' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalCertTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedCert(null);
          }
        }}
      >
        <div className="cert-modal-content">
          <div className="cert-modal-header">
            <h3 id="modalCertTitle" className="cert-modal-title">
              {selectedCert ? selectedCert.modalTitle : 'Certificate Title'}
            </h3>
            <button
              type="button"
              className="cert-modal-close"
              aria-label="Close modal"
              onClick={() => setSelectedCert(null)}
            >
              &times;
            </button>
          </div>
          <div className="cert-modal-body">
            {selectedCert && (
              <img
                id="modalCertImg"
                src={selectedCert.img}
                alt="Full Certificate Preview"
                className="cert-modal-img"
              />
            )}
          </div>
          <div className="cert-modal-footer">
            <div id="modalCertIssuer" className="cert-modal-issuer">
              {selectedCert ? `Issued by: ${selectedCert.modalIssuer}` : 'Issued by: Organization'}
            </div>
            <div className="cert-modal-actions">
              <button
                type="button"
                id="modalOpenDirect"
                className="btn-primary"
                style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}
                onClick={() => {
                  if (selectedCert?.img) {
                    window.open(selectedCert.img, '_blank', 'noopener,noreferrer');
                  }
                }}
              >
                Open Full Image ↗
              </button>
              <button
                type="button"
                id="modalDownloadPdf"
                className="btn-secondary"
                style={{
                  padding: '0.6rem 1.25rem',
                  fontSize: '0.85rem',
                  display: selectedCert?.pdf ? 'inline-flex' : 'none'
                }}
                onClick={() => {
                  if (selectedCert?.pdf) {
                    window.open(selectedCert.pdf, '_blank', 'noopener,noreferrer');
                  }
                }}
              >
                View Official PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
