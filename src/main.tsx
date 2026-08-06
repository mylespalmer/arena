import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StreamProvider } from './state/StreamContext';
import { Gallery } from './lab/Gallery';

const params = new URLSearchParams(window.location.search);
const showGallery =
  params.has('gallery') ||
  window.location.hash === '#gallery' ||
  window.location.pathname === '/gallery';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showGallery ? (
      <Gallery />
    ) : (
      <StreamProvider>
        <App />
      </StreamProvider>
    )}
  </StrictMode>,
);
