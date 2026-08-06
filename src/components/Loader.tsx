import { useStreams } from '../state/StreamContext';

export function Loader() {
  const { state } = useStreams();
  if (!state.loading) return null;
  return (
    <div className="loader" aria-live="polite" aria-busy="true">
      <div className="loader__icon">{state.loadingLabel || 'Loading'}</div>
    </div>
  );
}

export function Toast() {
  const { state, clearToast } = useStreams();
  if (!state.toast) return null;
  return (
    <div className="toast" role="status">
      <span>{state.toast}</span>
      <button type="button" onClick={clearToast}>
        Dismiss
      </button>
    </div>
  );
}
