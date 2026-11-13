import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { buildStyles } from './scripts/build-styles.mjs';

function originalThemeWatch() {
  return {
    name: 'original-screen-themes',
    apply: 'serve',
    configureServer(server) {
      let timer;
      let pending = Promise.resolve();
      function rebuild(file) {
        const normalized = file.replaceAll('\\', '/');
        if (
          !/\/src\/(pages|components|hooks|utils|data|styles\/(pages|themes))\//.test(normalized) &&
          !normalized.endsWith('/src/styles/typography.js')
        )
          return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          pending = pending.then(buildStyles).catch((error) => server.config.logger.error(error.message));
        }, 250);
      }
      server.watcher.on('change', rebuild);
      server.watcher.on('add', rebuild);
      server.httpServer?.once('close', () => {
        clearTimeout(timer);
        server.watcher.off('change', rebuild);
        server.watcher.off('add', rebuild);
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), originalThemeWatch()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/uploads': {
        target: loadEnv(mode, process.cwd(), 'API_').API_PROXY_TARGET || 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
      '/api': {
        target: loadEnv(mode, process.cwd(), 'API_').API_PROXY_TARGET || 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
    },
  },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
}));
