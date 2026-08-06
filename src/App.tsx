import { Header } from './components/Header';
import { Loader } from './components/Loader';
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

export default function App() {
  return (
    <div className="app">
      <Header />
      <ErrorBanner />
      <StreamBoard />
      <AddPanel />
      <SearchPanel />
      <Loader />
    </div>
  );
}
