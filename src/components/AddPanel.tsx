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
      <button type="button" className="btn overlay__close" onClick={closeAddPanel}>
        Close <span className="kbd-hint">Esc</span>
      </button>
      <div className="overlay__content">
        <div className="overlay__section">
          <p className="overlay__help">
            Know the slug? Drop it in and we&apos;ll pin the channel to your mix.
          </p>
          <div className="overlay__actions">
            <input
              ref={slugRef}
              className="field"
              type="text"
              placeholder="channel-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              onKeyDown={onSlugKey}
              spellCheck={false}
            />
            <button
              type="button"
              className="btn btn--solid"
              onClick={() => void addChannelBySlug(slug)}
            >
              Add by slug
            </button>
            <div className="overlay__hint">e.g. false-science, bee-butts</div>
          </div>
        </div>
        <div className="overlay__section">
          <p className="overlay__help">Or search Are.na and pick from results.</p>
          <div className="overlay__actions">
            <input
              className="field"
              type="text"
              placeholder="search term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              onKeyDown={onSearchKey}
            />
            <button
              type="button"
              className="btn"
              onClick={() => void runSearch(term, 1)}
            >
              Search channels
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
