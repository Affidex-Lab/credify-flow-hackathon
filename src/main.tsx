import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';
import Web3ModalProvider from './contexts/index.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Web3ModalProvider>

    <BrowserRouter>
      <App />
    </BrowserRouter>
    </Web3ModalProvider>
  </React.StrictMode>
);