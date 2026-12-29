import { ACTIVE_PC_MODEL } from '../assets/modelManifest.js';

export default function PreviewOverlay({
  controlsEnabled,
  onToggleControls,
  rgbEnabled,
  onToggleRgb,
  reducedMotion,
  onResetCamera,
}) {
  return (
    <>
      <div className="pc-hud-top">
        <div className="pc-hud-badge">
          <span className="pc-hud-dot" aria-hidden="true" />
          <span>3D Preview • Glass Cabinet PC</span>
          {reducedMotion && <span>• Reduced Motion</span>}
        </div>

        <div className="pc-hud-actions">
          <button
            type="button"
            className={`pc-hud-btn ${rgbEnabled ? 'pc-hud-btn--active' : ''}`}
            onClick={onToggleRgb}
            aria-pressed={rgbEnabled}
          >
            RGB: {rgbEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            className={`pc-hud-btn ${controlsEnabled ? 'pc-hud-btn--active' : ''}`}
            onClick={onToggleControls}
            aria-pressed={controlsEnabled}
          >
            Orbit: {controlsEnabled ? 'On' : 'Off'}
          </button>

          <button type="button" className="pc-hud-btn" onClick={onResetCamera}>
            Reset View
          </button>

          <a className="pc-hud-btn" href="/">
            ← Portfolio
          </a>
        </div>
      </div>

      <div className="pc-hud-bottom">
        <div className="pc-hud-hint">
          {controlsEnabled
            ? 'Drag to orbit · Scroll to zoom · Development preview mode'
            : 'Cinematic camera active · Toggle Orbit to inspect hardware'}
        </div>

        <div className="pc-hud-credit">
          Model:{' '}
          <a href={ACTIVE_PC_MODEL.sourceUrl} target="_blank" rel="noreferrer">
            {ACTIVE_PC_MODEL.name}
          </a>{' '}
          by{' '}
          <a href={ACTIVE_PC_MODEL.authorUrl} target="_blank" rel="noreferrer">
            {ACTIVE_PC_MODEL.author}
          </a>{' '}
          ·{' '}
          <a href={ACTIVE_PC_MODEL.licenseUrl} target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
        </div>
      </div>
    </>
  );
}
