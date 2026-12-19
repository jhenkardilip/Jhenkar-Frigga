export function Spinner({ size = 18, label }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size }}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    />
  );
}

function LoadingState({ label = 'Loading…', compact = false }) {
  return (
    <div className={`loading-state ${compact ? 'is-compact' : ''}`} role="status">
      <Spinner size={compact ? 20 : 28} />
      <span>{label}</span>
    </div>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="page-loader" role="status">
      <Spinner size={32} />
      <p>{label}</p>
    </div>
  );
}

export default LoadingState;
