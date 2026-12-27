import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './liquid-cursor.css';
import './polish.css';
// рыбки загружаются после страницы и не задерживают первый экран
// незагрузившаяся картинка не должна выводить подпись поверх блока
window.addEventListener('error', (event) => { if (event.target instanceof HTMLImageElement) event.target.style.visibility = 'hidden'; }, true);

const startFish = () => import('./liquid.js');
if ('requestIdleCallback' in window) requestIdleCallback(startFish, { timeout: 2000 });
else setTimeout(startFish, 600);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);