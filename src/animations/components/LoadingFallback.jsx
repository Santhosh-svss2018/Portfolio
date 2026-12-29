export default function LoadingFallback({ label = 'Loading 3D PC Scene', sub = 'Initializing hardware assets…' }) {
  return (
    <div className="pc-loader-overlay" role="status" aria-live="polite">
      <div className="pc-loader-spinner" aria-hidden="true" />
      <div className="pc-loader-label">{label}</div>
      <div className="pc-loader-sub">{sub}</div>
    </div>
  );
}
