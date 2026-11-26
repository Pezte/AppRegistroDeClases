import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { requestPersistence } from './core/db';
import { App } from './ui/App';
// Mulish, la letra de santiagomarulanda.com, guardada dentro de la app para que funcione sin conexión.
// Solo el alfabeto latino (incluye tildes y eñe) y los pesos que se usan.
import '@fontsource/mulish/latin-400.css';
import '@fontsource/mulish/latin-600.css';
import '@fontsource/mulish/latin-700.css';
import './ui/styles.css';

registerSW({ immediate: true });
requestPersistence();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
