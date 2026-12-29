export default function AssemblyOverlay({
  phaseLabel,
  progress,
  isPaused,
  controlsEnabled,
  rgbEnabled,
  soundEnabled,
  audioBlocked,
  reducedMotion,
  onTogglePause,
  onReplay,
  onToggleControls,
  onToggleRgb,
  onToggleSound,
  onSeek,
  onEnterPortfolio,
  onSkip,
}) {
  const handleTrackClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / Math.max(rect.width, 1);
    onSeek?.(Math.max(0, Math.min(1, ratio)));
  };

  return (
    <>
      <div className="asm-hud-top">
        <div className="asm-phase-pill" aria-live="polite">
          <span className="asm-phase-dot" aria-hidden="true" />
          <span>{phaseLabel}</span>
          {reducedMotion && <span>· Reduced Motion</span>}
        </div>

        <div className="asm-hud-actions">
          <button type="button" className="asm-btn" onClick={onTogglePause}>
            {isPaused ? '▶ Play' : '⏸ Pause'}
          </button>
          <button type="button" className="asm-btn" onClick={onReplay}>
            ↻ Replay
          </button>
          <button
            type="button"
            data-sound-toggle="true"
            className={`asm-btn ${soundEnabled ? 'asm-btn--active' : ''}`}
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title={
              audioBlocked && soundEnabled
                ? 'Browser paused autoplay — click once anywhere (or here) to unlock sound'
                : 'Toggle synchronized sound effects'
            }
          >
            {!soundEnabled
              ? 'Sound: Off'
              : audioBlocked
                ? 'Enable Sound'
                : 'Sound: On'}
          </button>
          <button
            type="button"
            className={`asm-btn ${rgbEnabled ? 'asm-btn--active' : ''}`}
            onClick={onToggleRgb}
            aria-pressed={rgbEnabled}
          >
            RGB: {rgbEnabled ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            className={`asm-btn ${controlsEnabled ? 'asm-btn--active' : ''}`}
            onClick={onToggleControls}
            aria-pressed={controlsEnabled}
          >
            Orbit: {controlsEnabled ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            className="asm-btn asm-btn--primary"
            onClick={onEnterPortfolio}
          >
            Enter Portfolio →
          </button>
          <button type="button" className="asm-btn" onClick={onSkip}>
            Skip
          </button>
        </div>
      </div>

      <div className="asm-hud-bottom">
        <div
          className="asm-progress-track"
          role="progressbar"
          aria-label="Assembly timeline progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          onClick={handleTrackClick}
          title="Click anywhere to scrub the assembly timeline"
        >
          <div
            className="asm-progress-fill"
            style={{ width: `${Math.max(0, Math.min(100, progress * 100))}%` }}
          />
        </div>

        <div className="asm-hud-meta">
          <div className="asm-hint">
            {controlsEnabled
              ? 'Orbit inspection active · Drag to rotate, scroll to zoom'
              : audioBlocked && soundEnabled
                ? 'Click anywhere to enable audio · Auto-enters portfolio after monitor zoom'
                : 'Auto-enters portfolio after monitor zoom · Click bar to scrub'}
          </div>
          <div className="asm-credit">
            Models (CC BY 4.0):{' '}
            <a
              href="https://sketchfab.com/3d-models/gaming-pc-case-5faa051ff3c944d29cde39d11c1c1e5e"
              target="_blank"
              rel="noreferrer"
            >
              PC Case (shig0)
            </a>{' '}
            ·{' '}
            <a
              href="https://sketchfab.com/3d-models/m1000-inspired-by-corsair-hx1000-free-6d122273398b446a876600401ba08b55"
              target="_blank"
              rel="noreferrer"
            >
              PSU (Igor.Jop)
            </a>{' '}
            ·{' '}
            <a
              href="https://sketchfab.com/3d-models/samsung-980-pro-nvme-1tb-1f386c8d782d4b208717bc64474b98b3"
              target="_blank"
              rel="noreferrer"
            >
              NVMe (BlenderFace)
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
