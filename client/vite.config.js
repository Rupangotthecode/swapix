import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy API + uploaded media to the Express server during development,
// so the React app can use same-origin paths like /api/... and /uploads/...
export default defineConfig({
  // For GitHub Pages project sites the app is served from /<repo>/, so the
  // CI build sets VITE_BASE=/<repo>/. Locally and at a domain root it stays '/'.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
