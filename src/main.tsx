import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/lilita-one/400.css';
import '@fontsource-variable/rubik/wght.css';
import './index.css';
import App from './App';

// After an update, a page that was already open can ask for files that no longer
// exist. Reloading fetches the new version. The time check prevents a loop.
window.addEventListener('vite:preloadError', () => {
  const last = Number(sessionStorage.getItem('reloaded-at'));
  if (Date.now() - last < 10_000) return;
  sessionStorage.setItem('reloaded-at', String(Date.now()));
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
