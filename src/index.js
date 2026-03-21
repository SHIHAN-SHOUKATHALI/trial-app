import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './Pages/Toast';

// Polyfills for Webpack 5 / CRA 5
import { Buffer } from 'buffer';
window.global = window;
window.Buffer = Buffer;
window.process = {
  env: { NODE_ENV: 'development' },
  nextTick: (fn) => setTimeout(fn, 0),
  browser: true
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <ToastProvider>
      <App />
    </ToastProvider>
  </BrowserRouter>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
