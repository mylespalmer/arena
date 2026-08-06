import { EXAMPLE_MIXES } from '../types/arena';
import { useStreams } from '../state/StreamContext';

export function EmptyHero() {
  const { openAddPanel, loadMixHash } = useStreams();

  return (
    <div className="empty-hero">
      <div className="empty-hero__nav">
        <div className="brand">arena</div>
        <button type="button" className="btn btn--solid" onClick={openAddPanel}>
          Add Channel <span className="kbd-hint">A</span>
        </button>
      </div>
      <div className="empty-hero__stage">
        <h1 className="empty-hero__brand">arena</h1>
        <p className="empty-hero__lede">
          Mix Are.na channels into a shareable multi-column board. Your mix lives
          in the URL.
        </p>
        <div className="empty-hero__actions">
          <button type="button" className="btn btn--solid" onClick={openAddPanel}>
            Start a mix
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => loadMixHash(EXAMPLE_MIXES[0].hash)}
          >
            Open example
          </button>
        </div>
        <div className="empty-hero__examples">
          {EXAMPLE_MIXES.map((mix) => (
            <button
              key={mix.hash}
              type="button"
              className="example-card"
              onClick={() => loadMixHash(mix.hash)}
            >
              <strong>{mix.label}</strong>
              <span>{mix.blurb}</span>
            </button>
          ))}
        </div>
        <div className="empty-hero__feet">Are.na · HTTPS · shareable hash mixes</div>
      </div>
    </div>
  );
}
