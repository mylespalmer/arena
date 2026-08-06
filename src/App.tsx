import { useEffect } from 'react';
import { Header } from './components/Header';
import { Loader, Toast } from './components/Loader';
import { AddPanel } from './components/AddPanel';
import { SearchPanel } from './components/SearchPanel';
import { StreamBoard } from './components/StreamBoard';
import { useStreams } from './state/StreamContext';
import './styles/app.css';

function ErrorBanner() {
  const { state, clearError } = useStreams();
  if (!state.error) return null;
  return (
    <div className="error-banner" role="alert">
      <span>{state.error}</span>
      <button type="button" onClick={clearError}>
        Dismiss
      </button>
    </div>
  );
}

function KeyboardShortcuts() {
  const {
    state,
    openAddPanel,
    closeAddPanel,
    closeSearch,
    setDensity,
    copyMixLink,
  } = useStreams();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (state.search.open) {
          closeSearch();
          return;
        }
        if (state.addPanelOpen) {
          closeAddPanel();
          return;
        }
      }

      if (typing) return;

      if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        openAddPanel();
      }
      if (e.key === 'd' || e.key === 'D') {
        setDensity(state.density === 'dense' ? 'focus' : 'dense');
      }
      if ((e.key === 'c' || e.key === 'C') && (e.metaKey || e.ctrlKey) && e.shiftKey) {
        e.preventDefault();
        void copyMixLink();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    state.search.open,
    state.addPanelOpen,
    state.density,
    openAddPanel,
    closeAddPanel,
    closeSearch,
    setDensity,
    copyMixLink,
  ]);

  return null;
}

export default function App() {
  const { state } = useStreams();
  const empty =
    state.hydrated && state.columns.length === 0 && !state.loading;

  return (
    <div className={`app${empty ? ' app--empty' : ''}`}>
      {!empty ? <Header /> : null}
      <ErrorBanner />
      <StreamBoard />
      <AddPanel />
      <SearchPanel />
      <Loader />
      <Toast />
      <KeyboardShortcuts />
    </div>
  );
}
