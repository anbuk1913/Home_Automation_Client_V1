import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/images': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/pins': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/rooms': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/request-board': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/cancel-request': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/getdata': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
      '/temperature': {
        target: 'http://localhost:1913',
        changeOrigin: true,
      },
    },
  },
});
