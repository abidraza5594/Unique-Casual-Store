import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

// Register service worker (only in production builds — Vite serves files differently in dev)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#141416',
            color: '#F5F0E8',
            border: '1px solid #26262b',
            borderRadius: 0,
            fontFamily: 'DM Sans, sans-serif',
            letterSpacing: '0.02em',
          },
          success: { iconTheme: { primary: '#C9A84C', secondary: '#070707' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
