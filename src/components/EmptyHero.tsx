import { EXAMPLE_MIXES, type SavedMix } from '../types/arena';
import { useStreams } from '../state/StreamContext';
import { slugsFromMixHash } from '../utils/mixThumbs';
import './BlockView.css';
import './EmptyHero.css';

function SavedMixBlock({
  mix,
  onOpen,
}: {
  mix: SavedMix;
  onOpen: (hash: string) => void;
}) {
  const count = slugsFromMixHash(mix.hash).length;
  const meta = `${count} channel${count === 1 ? '' : 's'}`;
  const thumbs = mix.thumbs ?? [];

  return (
    <div
      className="block block--mix"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(mix.hash)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(mix.hash);
        }
      }}
    >
      <div className="block__inner">
        {thumbs.length > 0 ? (
          <div className="block__channel-thumbs" aria-hidden="true">
            {thumbs.map((src, i) => (
              <img key={`${i}-${src}`} src={src} alt="" loading="lazy" />
            ))}
          </div>
        ) : (
          <div className="block__file" aria-hidden="true">
            <span className="block__file-mark">MIX</span>
          </div>
        )}
        <div className="block__link-body">
          <strong>{mix.name}</strong>
          <span className="block__channel-meta">{meta}</span>
        </div>
      </div>
    </div>
  );
}

export function EmptyHero() {
  const { loadMixHash, state } = useStreams();
  const saved = state.savedMixes;

  return (
    <div className={`empty${saved.length > 0 ? ' empty--has-mixes' : ''}`}>
      {saved.length > 0 ? (
        <div className="empty__mixes">
          <div className="empty__mixes-label text-label">Saved on this browser</div>
          <div className="empty__mixes-grid">
            {saved.map((mix) => (
              <SavedMixBlock key={mix.id} mix={mix} onOpen={loadMixHash} />
            ))}
          </div>
        </div>
      ) : null}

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
        </div>
      </div>
    </div>
  );
}
