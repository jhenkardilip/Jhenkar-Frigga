import { AlertCircle, RefreshCw } from 'lucide-react';

function ErrorAlert({ message, onRetry, retryLabel = 'Try again' }) {
  if (!message) return null;

  return (
    <div className="alert alert-error" role="alert">
      <AlertCircle size={18} className="alert-icon" aria-hidden="true" />
      <span className="alert-message">{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-ghost btn-sm alert-action" onClick={onRetry}>
          <RefreshCw size={14} />
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export default ErrorAlert;
