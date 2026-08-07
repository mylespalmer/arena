import { useStreams } from '../state/StreamContext';
import './Header.css';

export function Header() {
  const {
    state,
    openAddPanel,
    copyMixLink,
    saveCurrentMix,
    resetToIndex,
  } = useStreams();

  const hasColumns = state.columns.length > 0;

  return (
    <header className="header">
      {hasColumns ? (
        <div className="header__side header__side--left">
          <button type="button" className="quiet" onClick={resetToIndex}>
            Reset to Index
          </button>
        </div>
      ) : null}

      <button type="button" className="header__add header__center" onClick={openAddPanel}>
        Add Channel
      </button>

      {hasColumns ? (
        <div className="header__side header__side--right">
          <button type="button" className="quiet" onClick={saveCurrentMix}>
            Save mix
          </button>
          <button type="button" className="quiet" onClick={() => void copyMixLink()}>
            Copy link
          </button>
        </div>
      ) : null}
    </header>
  );
}
