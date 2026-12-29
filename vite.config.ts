import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate', injectRegister: null,
      manifest: {
        name: 'Splashh', short_name: 'Splashh', description: 'Partyspiele für 3 bis 20 Leute an einem Gerät. Komplett offline.',
        lang: 'de', start_url: './', scope: './', display: 'standalone', background_color: '#17110f', theme_color: '#17110f', categories: ['games'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { clientsClaim: true, skipWaiting: true, globPatterns: ['**/*.{js,css,html,woff2,png,svg,mp3,webmanifest}'], maximumFileSizeToCacheInBytes: 6_000_000, ignoreURLParametersMatching: [/.*/] },
    }),
  ],
  server: { hmr: false, watch: { ignored: ['**/stimme-roh/**', '**/android/**', '**/dist/**'] } },
  build: { target: 'es2021', chunkSizeWarningLimit: 900 },
  test: { environment: 'jsdom', include: ['tests/**/*.test.{ts,tsx}'] },
});
