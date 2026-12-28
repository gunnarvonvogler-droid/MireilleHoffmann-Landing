import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {registrarOrigen} from './lib/origenAnuncio';
import './index.css';

// Antes de dibujar: los botones de compra ya salen con la marca del anuncio.
registrarOrigen();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
