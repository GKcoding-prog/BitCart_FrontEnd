import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

// Debug helper: expose env vars for DevTools (since import.meta isn't available directly there)
if (typeof window !== 'undefined') {
  // Attach once to avoid overwriting
  if (!window.__VITE_ENV__) {
    window.__VITE_ENV__ = { ...import.meta.env };
    // Log the API base for quick verification
    // eslint-disable-next-line no-console
    console.log('[BitCart] API Base URL:', window.__VITE_ENV__.VITE_API_BASE_URL || '(not set)');
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
