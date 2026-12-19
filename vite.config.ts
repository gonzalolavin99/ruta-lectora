import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const ahora = new Date();
const VERSION = ahora.toLocaleString('es-CL', { timeZone: 'America/Santiago', dateStyle: 'short', timeStyle: 'short' });

export default defineConfig({
  define: { __VERSION__: JSON.stringify(VERSION) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // se registra en src/data/actualizacion.ts
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Ruta Lectora',
        short_name: 'Ruta Lectora',
        description: 'Juegos para practicar la lectura',
        lang: 'es-CL',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#F1EAFF',
        theme_color: '#8F6BFF',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Phaser pesa ~1,5 MB: hay que permitir archivos grandes para que funcione sin conexión.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,mp3,m4a}'],
        // Pictogramas de ARASAAC del juego Detective (docs/15): se bajan la primera vez y quedan
        // guardados en el iPad para funcionar sin conexión.
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/static\.arasaac\.org\/pictograms\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pictogramas-arasaac',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 2000 },
  test: { environment: 'node' },
});
