import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { getInitialTheme, applyTheme } from './services/themeService';

import './theme/variables.css';
import './theme/app.css';

// Inicializa soporte unificado de cámara web interactiva para Capacitor Camera (Punto 4.2 del diseño)
defineCustomElements(window);

// Aplica el tema visual guardado en localStorage ('vanilla', 'sage', 'ocean', 'rose')
const initialTheme = getInitialTheme();
applyTheme(initialTheme);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
