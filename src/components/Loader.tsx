import { useStreams } from '../state/StreamContext';

export function Loader() {
  const { state } = useStreams();
  if (!state.loading) return null;
  return (
    <div className="loader" aria-live="polite" aria-busy="true">
      <div className="loader__icon">Loading</div>
    </div>
  );
}
