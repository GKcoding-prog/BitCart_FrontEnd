import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev proxy target (match your backend host). We strip the base path here.
const backendTarget = 'https://legends.btcshule.com';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // When frontend calls /api.ecommerce/api/... in dev, forward to remote to bypass CORS
      '/api.ecommerce/api': {
        target: backendTarget,
        changeOrigin: true,
        secure: true,
        // Keep the path as-is (no rewrite) since remote expects /api.ecommerce/api/...
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // Optional: add headers for debugging
            proxyReq.setHeader('X-Dev-Proxy', 'Vite');
          });
        }
      }
    }
  }
})
