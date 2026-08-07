import { useStreams } from '../state/StreamContext';
import { Ring } from './Ring';
import './Loader.css';

export function Loader() {
  const { state } = useStreams();
  if (!state.loading) return null;
  const label = state.loadingLabel || 'Loading';

  return (
    <div className="loader" aria-live="polite" aria-busy="true" aria-label={label}>
      <Ring className="loader__ring" />
      <div className="loader__label">{label}</div>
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
