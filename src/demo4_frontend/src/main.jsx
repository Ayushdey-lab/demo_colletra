import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './components/auth/AuthContext';
import AppRouter from './router';
import './styles/globals.css';
import { themes, applyTheme } from './theme/tokens';

applyTheme(themes.neon);

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  </AuthProvider>
);