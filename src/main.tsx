import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import "virtual:encre.css";
import "./shiki.css";
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
