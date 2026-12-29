export default function WebGLFallback({ reason }) {
  return (
    <div className="pc-fallback-card" role="alert">
      <h2 className="pc-fallback-title">3D Preview Unavailable</h2>
      <p className="pc-fallback-desc">
        {reason ||
          'Your browser or device does not currently support WebGL hardware acceleration. You can still view the full portfolio below.'}
      </p>
      <a className="pc-hud-btn" href="/">
        Return to Portfolio
      </a>
    </div>
  );
}
