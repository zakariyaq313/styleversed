import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { NextApp } from './NextApp.tsx';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('StyleVersed: #root element missing from index.html');

createRoot(root).render(
  <StrictMode>
    <NextApp />
  </StrictMode>,
);
