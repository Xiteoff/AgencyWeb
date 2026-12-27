import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './liquid-cursor.css';
import './polish.css';
// рыбки загружаются после страницы и не задерживают первый экран
const startFish = () => import('./liquid.js');
if ('requestIdleCallback' in window) requestIdleCallback(startFish, { timeout: 2000 });
else setTimeout(startFish, 600);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);