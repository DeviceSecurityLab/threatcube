/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// Content-Security-Policy for the static build. ThreatCube is browser-only and
// sends nothing anywhere, so we lock the origins down hard: scripts/styles/data
// must come from 'self'. style-src allows 'unsafe-inline' because Tailwind and
// three/drei inject style blocks; img/worker allow data:/blob: for canvas
// textures and downloads. script-src allows blob: because troika-three-text
// (drei <Text>, used by the cube axis labels) runs a blob: worker that
// importScripts() a second blob: URL — importScripts is governed by script-src,
// so without blob: the worker fails to rehydrate and the cube hangs on load.
// Injected only into the production HTML so the Vite
// dev server's inline HMR client keeps working.
// Note: frame-ancestors / X-Frame-Options can't be set via <meta>; configure
// those at the hosting layer if clickjacking protection is required.
const CSP = [
  "default-src 'self'",
  "script-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function cspMeta(): Plugin {
  return {
    name: 'threatcube-csp-meta',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '</title>',
        `</title>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

export default defineConfig({
  // Served at the root of the custom domain (cube.osamusic.org), so base = '/'.
  plugins: [react(), cspMeta()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Disable Vite's inline modulepreload polyfill so we can keep a strict
    // script-src 'self' CSP with no inline-script hash. All target browsers
    // support <link rel="modulepreload"> natively.
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // Keep the heavy 3D stack (three + R3F + drei + their deps) in one chunk
          // that is only fetched when the lazy-loaded Cube page mounts.
          if (
            /[\\/]node_modules[\\/](three|three-stdlib|three-mesh-bvh|@react-three|troika|its-fine|@use-gesture|maath|camera-controls|stats-gl|meshline|suspend-react|detect-gpu)/.test(
              id,
            )
          ) {
            return 'three';
          }
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)/.test(id)) {
            return 'react';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    css: false,
  },
});
