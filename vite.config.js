import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, 'client');

function collectHtmlEntries(dir) {
  const entries = {};

  function walk(currentDir) {
    if (!fs.existsSync(currentDir)) return;
    for (const item of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const fullPath = path.join(currentDir, item.name);
      if (item.isDirectory()) {
        if (item.name === 'src' || item.name === 'node_modules') continue;
        walk(fullPath);
      } else if (item.isFile() && item.name.endsWith('.html')) {
        const rel = path.relative(clientDir, fullPath).replace(/\\/g, '/');
        const key = rel.replace(/\.html$/, '').replace(/[^a-zA-Z0-9_-]/g, '_') || 'index';
        entries[key] = fullPath;
      }
    }
  }

  walk(dir);
  return entries;
}

function disableHmrClientPlugin() {
  return {
    name: 'disable-hmr-client',
    apply: 'serve',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(/<script type="module" src="\/@vite\/client"><\/script>\s*/g, '');
      },
    },
  };
}

export default defineConfig({
  root: clientDir,
  publicDir: path.resolve(__dirname, 'public'),
  appType: 'mpa',
  base: '/',
  plugins: [disableHmrClientPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: false,
    ws: false,
    proxy: {
      '/api': {
        target: `http://localhost:${process.env.API_PORT || 3001}`,
        changeOrigin: true,
      },
      '/socket.io': {
        target: `http://localhost:${process.env.API_PORT || 3001}`,
        ws: true,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: collectHtmlEntries(clientDir),
    },
  },
});
