
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/',
  plugins: [
    react()
  ],
  define: {
    'process.env': process.env
  },
  server: {
    port: 3000,
    host: '0.0.0.0'
  }
});
