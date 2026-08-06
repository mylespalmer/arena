import { useStreams } from '../state/StreamContext';

export function Header() {
  const {
    state,
    openAddPanel,
    copyMixLink,
    setDensity,
    jumpToColumn,
    loadMixHash,
  } = useStreams();

  const hasColumns = state.columns.length > 0;

  return (
    <div className="top-chrome">
      <div className="top-chrome__row">
        <button
          type="button"
          className="brand"
          onClick={() => {
            if (hasColumns) window.scrollTo({ top: 0, behavior: 'smooth' });
            else loadMixHash('');
          }}
          aria-label="arena home"
        >
          arena
        </button>
        <div className="top-chrome__actions">
          <div className="density-toggle" role="group" aria-label="Layout density">
            <button
              type="button"
              aria-pressed={state.density === 'dense'}
              onClick={() => setDensity('dense')}
            >
              Dense
            </button>
            <button
              type="button"
              aria-pressed={state.density === 'focus'}
              onClick={() => setDensity('focus')}
            >
              Focus
            </button>
          </div>
          {hasColumns ? (
            <button type="button" className="btn" onClick={() => void copyMixLink()}>
              Copy link
            </button>
          ) : null}
          <button type="button" className="btn btn--solid" onClick={openAddPanel}>
            Add Channel <span className="kbd-hint">A</span>
          </button>
        </div>
      </div>
      {hasColumns ? (
        <div className="mix-bar">
          <span className="mix-bar__label">Mix</span>
          {state.columns.map((col) => (
            <button
              key={col.slug}
              type="button"
              className="mix-chip"
              onClick={() => jumpToColumn(col.slug)}
              title={col.slug}
            >
              {col.channel.title || col.slug}
            </button>
          ))}
        </div>
      ) : (
        <div className="mix-bar mix-bar--empty">
          <span className="mix-bar__label">Mix</span>
          <span className="mix-chip">Empty — add a channel to begin</span>
        </div>
      )}
    </div>
  );
}
