import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

const r = (p: string): string => fileURLToPath(new URL(p, import.meta.url));

/**
 * Zwei Auslieferungsarten:
 *  - `npm run build`        → dist/ (index.html + Assets + Service Worker) = installierbare Offline-PWA
 *  - `npm run build:single` → dist/index.html als EINE selbsttragende HTML-Datei (Doppelklick genügt;
 *                              ohne https kein Service Worker, die Lernlogik läuft trotzdem vollständig)
 */
export default defineConfig(({ mode }) => ({
  base: './',
  resolve: {
    alias: {
      '@core': r('./src/core'),
      '@modules': r('./src/modules'),
      '@ui': r('./src/ui'),
    },
  },
  build: mode === 'single'
    ? { assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 10_000, outDir: 'dist-single' }
    : { chunkSizeWarningLimit: 4_000 },
  plugins: [
    react(),
    tailwindcss(),
    mode === 'single'
      ? viteSingleFile()
      : VitePWA({
          registerType: 'autoUpdate',
          injectRegister: false, // Registrierung in src/pwa/register.ts
          manifest: false, // eigenes public/manifest.webmanifest
          workbox: {
            // Ohne diese beiden wartet eine neue Version, bis alle Tabs der App geschlossen sind
            skipWaiting: true,
            clientsClaim: true,
            globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}'],
            maximumFileSizeToCacheInBytes: 8 * 1024 * 1024, // Compute Engine ist groß
          },
        }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Einige Tests gehen alle Aufgabentypen durch; auf langsamen Rechnern (GitHub) dauert das über 5 s
    testTimeout: 30_000,
  },
}));
