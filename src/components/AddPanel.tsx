import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useStreams } from '../state/StreamContext';

export function AddPanel() {
  const { state, closeAddPanel, addChannelBySlug, runSearch } = useStreams();
  const [slug, setSlug] = useState('');
  const [term, setTerm] = useState('');
  const slugRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.addPanelOpen) {
      setSlug('');
      setTerm('');
      document.body.classList.add('no-scroll');
      requestAnimationFrame(() => slugRef.current?.focus());
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => document.body.classList.remove('no-scroll');
  }, [state.addPanelOpen]);

  if (!state.addPanelOpen) return null;

  const onSlugKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      void addChannelBySlug(slug);
    }
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      void runSearch(term, 1);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <button
        type="button"
        className="btn overlay__close"
        onClick={closeAddPanel}
      >
        Close
      </button>
      <div className="overlay__content">
        <div className="overlay__section">
          <p className="overlay__help">
            If you know the channel you want, enter its exact slug, e.g:
            bee-butts, false-science, grafik-b9qlfxgc-vy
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
            />
            <button
              type="button"
              className="btn"
              onClick={() => void addChannelBySlug(slug)}
            >
              Add by slug
            </button>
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
            <button
              type="button"
              className="btn"
              onClick={() => void runSearch(term, 1)}
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
