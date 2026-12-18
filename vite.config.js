import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Phones on the same Wi-Fi load controller.html from this host.
// /ws-signal and /api/lan-ip stay on one origin locally and behind self-hosted HTTPS.
// Set VITE_SIGNAL_URL when the relay is not on that origin (wss:// in production).
const signalTarget = process.env.SIGNAL_PROXY || 'http://127.0.0.1:8787';

export default defineConfig({
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/ws-signal': { target: signalTarget, ws: true, rewrite: () => '/' },
      '/api/lan-ip': { target: signalTarget },
    },
  },
  preview: {
    host: true,
    port: 4173,
    proxy: {
      '/ws-signal': { target: signalTarget, ws: true, rewrite: () => '/' },
      '/api/lan-ip': { target: signalTarget },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        controller: resolve(import.meta.dirname, 'controller.html'),
      },
    },
  },
});
