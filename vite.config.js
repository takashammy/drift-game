import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import basicSsl from '@vitejs/plugin-basic-ssl';

// Phones on the same Wi-Fi load controller.html from this host.
// /ws-signal and /api/lan-ip stay on one origin locally and behind self-hosted HTTPS.
// Set VITE_SIGNAL_URL when the relay is not on that origin (wss:// in production).
// Local HTTPS is on by default so iOS Safari and Android Chrome unlock DeviceOrientationEvent
// on a LAN IP. Set VITE_NO_HTTPS=1 when a plain HTTP session is required.
const signalTarget = process.env.SIGNAL_PROXY || 'http://127.0.0.1:8787';
const useHttps = process.env.VITE_NO_HTTPS !== '1';

const proxy = {
  '/ws-signal': { target: signalTarget, ws: true, rewrite: () => '/' },
  '/api/lan-ip': { target: signalTarget },
};

export default defineConfig({
  base: './',
  plugins: useHttps ? [basicSsl()] : [],
  server: {
    host: true,
    port: 5173,
    https: useHttps,
    proxy,
  },
  preview: {
    host: true,
    port: 4173,
    https: useHttps,
    proxy,
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        controller: resolve(import.meta.dirname, 'controller.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('node_modules/qrcode')) return 'vendor-qrcode';
          return undefined;
        },
      },
    },
  },
});
