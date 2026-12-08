// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for React; code-splitting with React.lazy works automatically on build
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
