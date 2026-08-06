import { useEffect } from 'react';
import { Header } from './components/Header';
import { Loader, Toast } from './components/Loader';
import { AddPanel } from './components/AddPanel';
import { SearchPanel } from './components/SearchPanel';
import { BlockDetail } from './components/BlockDetail';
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
    closeBlock,
    setDensity,
    copyMixLink,
    saveCurrentMix,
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
        if (state.selectedBlock) {
          closeBlock();
          return;
        }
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
      if (e.key === 's' || e.key === 'S') {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          saveCurrentMix();
        }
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
    state.selectedBlock,
    state.density,
    openAddPanel,
    closeAddPanel,
    closeSearch,
    closeBlock,
    setDensity,
    copyMixLink,
    saveCurrentMix,
  ]);

  return null;
}

export default function App() {
  return (
    <div className="app">
      <Header />
      <ErrorBanner />
      <StreamBoard />
      <AddPanel />
      <SearchPanel />
      <BlockDetail />
      <Loader />
      <Toast />
      <KeyboardShortcuts />
    </div>
  );
}
