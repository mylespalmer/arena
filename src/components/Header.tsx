import { useStreams } from '../state/StreamContext';

export function Header() {
  const { openAddPanel } = useStreams();
  return (
    <header className="header">
      <button type="button" className="btn" onClick={openAddPanel}>
        Add Channel
      </button>
    </header>
  );
}
