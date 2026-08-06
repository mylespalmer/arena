import { EXAMPLE_MIXES } from '../types/arena';
import { useStreams } from '../state/StreamContext';

export function EmptyHero() {
  const { loadMixHash } = useStreams();

  return (
    <div className="empty">
      <div className="empty__hint">
        <p>Add a channel to start a mix.</p>
        <p>The URL hash is your shareable save — optional named saves live on this browser.</p>
        <div className="empty__links">
          {EXAMPLE_MIXES.map((mix) => (
            <button
              key={mix.hash}
              type="button"
              className="quiet"
              onClick={() => loadMixHash(mix.hash)}
            >
              {mix.label}
            </button>
          ))}
          <a className="quiet" href="/?gallery=1">
            Open gallery
          </a>
        </div>
      </div>
    </div>
  );
}
