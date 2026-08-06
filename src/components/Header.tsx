import { useStreams } from '../state/StreamContext';

export function Header() {
  const {
    state,
    openAddPanel,
    copyMixLink,
    saveCurrentMix,
    setDensity,
  } = useStreams();

  const hasColumns = state.columns.length > 0;

  return (
    <header className="header">
      <div className="header__side header__side--left">
        <button
          type="button"
          className="quiet"
          aria-pressed={state.density === 'dense'}
          onClick={() => setDensity('dense')}
        >
          Dense
        </button>
        <button
          type="button"
          className="quiet"
          aria-pressed={state.density === 'focus'}
          onClick={() => setDensity('focus')}
        >
          Focus
        </button>
      </div>

      <button type="button" className="header__add header__center" onClick={openAddPanel}>
        Add Channel
      </button>

      <div className="header__side header__side--right">
        <a className="quiet" href="/?gallery=1">
          Gallery
        </a>
        {hasColumns ? (
          <>
            <button type="button" className="quiet" onClick={saveCurrentMix}>
              Save mix
            </button>
            <button type="button" className="quiet" onClick={() => void copyMixLink()}>
              Copy link
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
}
