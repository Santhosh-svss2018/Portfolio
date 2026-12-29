export default function WebGLFallback({ reason, onContinue }) {
  return (
    <div className="pc-fallback-card" role="alert">
      <h2 className="pc-fallback-title">3D Preview Unavailable</h2>
      <p className="pc-fallback-desc">
        {reason ||
          'Your browser or device does not currently support WebGL hardware acceleration. You can still view the full portfolio below.'}
      </p>
      {onContinue ? (
        <button type="button" className="pc-hud-btn" onClick={onContinue}>
          Continue to Portfolio
        </button>
      ) : (
        <a className="pc-hud-btn" href="/?skipIntro=1">
          Return to Portfolio
        </a>
      )}
    </div>
  );
}
