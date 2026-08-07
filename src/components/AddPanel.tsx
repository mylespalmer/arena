import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useStreams } from '../state/StreamContext';
import './Overlay.css';

export function AddPanel() {
  const {
    state,
    isLab,
    closeAddPanel,
    addChannelBySlug,
    runSearch,
    loadMixHash,
    deleteSavedMix,
  } = useStreams();
  const [slug, setSlug] = useState('');
  const [term, setTerm] = useState('');
  const slugRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLab) return;
    if (state.addPanelOpen) {
      setSlug('');
      setTerm('');
      document.body.classList.add('no-scroll');
      requestAnimationFrame(() => slugRef.current?.focus());
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => document.body.classList.remove('no-scroll');
  }, [state.addPanelOpen, isLab]);

  useEffect(() => {
    if (!isLab || !state.addPanelOpen) return;
    setSlug('');
    setTerm('');
  }, [isLab, state.addPanelOpen]);

  if (!state.addPanelOpen) return null;

  const onSlugKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') void addChannelBySlug(slug);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') void runSearch(term, 1);
  };

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Add channel"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAddPanel();
      }}
    >
      <button type="button" className="quiet overlay__close" onClick={closeAddPanel}>
        Close
      </button>
      <div className="overlay__content">
        <div className="overlay__section">
          <p className="overlay__help">
            If you know the channel you want, enter its exact slug, e.g: bee-butts,
            false-science, grafik-b9qlfxgc-vy
          </p>
          <div className="overlay__actions">
            <input
              ref={slugRef}
              className="field"
              type="text"
              placeholder="Enter Channel Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              onKeyDown={onSlugKey}
              spellCheck={false}
            />
          </div>
        </div>
        <div className="overlay__section">
          <p className="overlay__help">
            Alternatively, search for a keyword and see all associated channels
          </p>
          <div className="overlay__actions">
            <input
              className="field"
              type="text"
              placeholder="Enter Search Term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              onKeyDown={onSearchKey}
            />
          </div>
        </div>

        {state.savedMixes.length > 0 ? (
          <div className="overlay__saved">
            <div className="overlay__saved-title">Saved on this browser</div>
            <div className="overlay__saved-list">
              {state.savedMixes.map((mix) => (
                <div className="overlay__saved-row" key={mix.id}>
                  <button
                    type="button"
                    className="quiet"
                    onClick={() => {
                      closeAddPanel();
                      loadMixHash(mix.hash);
                    }}
                  >
                    {mix.name}
                  </button>
                  <button
                    type="button"
                    className="quiet"
                    onClick={() => deleteSavedMix(mix.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
