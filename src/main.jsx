// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';

// Responsive sidebar inject
const style = document.createElement('style');
style.textContent = `
  @media (max-width: 768px) {
    aside { position: fixed !important; left: 0; top: 0; z-index: 50; transform: translateX(-100%) !important; height: 100vh; }
    .sidebar-open aside { transform: translateX(0) !important; }
    header.mobile-bar { display: flex !important; }
  }
  @media (min-width: 769px) {
    header.mobile-bar { display: none !important; }
    button.close-btn { display: none !important; }
    div.overlay { display: none !important; }
  }
  @media (max-width: 900px) {
    .row-2-grid { grid-template-columns: 1fr !important; }
    .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }
  @media (max-width: 580px) {
    .stats-grid { grid-template-columns: 1fr !important; }
    .grid-2 { grid-template-columns: 1fr !important; }
    .grid-3 { grid-template-columns: 1fr !important; }
  }
  tr:hover { background: rgba(255,255,255,0.025); }
  input:focus, select:focus { border-color: var(--accent) !important; }
  button:hover { opacity: 0.85; }
`;
document.head.appendChild(style);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
