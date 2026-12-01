import { defineConfig } from 'vite';

/**
 * ChatSphere — Vite configuration
 *
 * Architecture:
 *  - index.html (project root) is the Vite build/dev entry for the homepage.
 *    Every local asset it references is rewritten to a public-absolute URL
 *    (e.g. "css/duck.css" -> "/css/duck.css"), which resolves into public/.
 *  - public/ holds every other static file verbatim (all marketing pages,
 *    css/, js/, assets/, chat-app/, blog/, ...). Vite serves them at dev time
 *    and copies them byte-for-byte into dist/ at build time.
 *  - server/index.js is the Express + Socket.IO backend (unchanged logic).
 *    During development it runs on port 3000 while `vite` runs on 5173 and
 *    proxies the API / Socket.IO endpoints to it, so the static frontend talks
 *    to the backend exactly like in production.
 */

const backendPort = process.env.BACKEND_PORT || 3000;
const backendTarget = `http://localhost:${backendPort}`;

// Shared proxy map: dev server AND `vite preview` both forward backend routes
// to the Node process, keeping the frontend fully static.
const backendProxy = {
  // REST endpoint polled by the landing page (online counter)
  '/api': { target: backendTarget, changeOrigin: true },
  // Socket.IO long-poll + WebSocket transport (incl. the client script
  // served at /socket.io/socket.io.js)
  '/socket.io': { target: backendTarget, ws: true, changeOrigin: true },
  // Optional endpoints used by shared frontend scripts (js/commone860.js).
  // The backend has no handler for them — they 404 exactly like they did in
  // the original Express app; proxied so dev behaviour matches production.
  '/feedback': { target: backendTarget, changeOrigin: true },
  '/partials': { target: backendTarget, changeOrigin: true }
};

export default defineConfig({
  // Multi-page app: no SPA history fallback — this is a classic static site.
  appType: 'mpa',

  // Static assets served verbatim at the root path (copied to dist/ on build)
  publicDir: 'public',

  server: {
    port: 5173,
    proxy: backendProxy
  },

  preview: {
    port: 4173,
    proxy: backendProxy
  },

  build: {
    outDir: 'dist',
    // Start from a clean output directory
    emptyOutDir: true,
    // Keep the classic cache-busting query strings (?v=...) untouched —
    // every file under public/ is copied as-is, so no asset hashing is needed.
    assetsInlineLimit: 0
  }
});
