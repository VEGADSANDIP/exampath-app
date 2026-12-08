import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import App from './app/App';
import { initRouter } from './app/routes/router';
import { applyTheme } from './store/ui';
import { loadData } from './store/data';

applyTheme();
initRouter();
void loadData();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

/* ઑફલાઇન માટે સર્વિસ વર્કર (નવી આવૃત્તિ એપ બંધ કરી ફરી ખોલતાં જ ચાલુ થાય) */
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
