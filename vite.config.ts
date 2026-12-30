import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import type { Plugin, UserConfig } from 'vite'; // 1. Importez le type UserConfig
import path from 'path';

const pagesBasePath = process.env.PAGES_BASE_PATH || '/';

function rewritePublicCssUrls(base: string): Plugin {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return {
    name: 'rewrite-public-css-urls',
    transform(code, id) {
      if (!id.includes('.css') || prefix === '/') return null;
      return {
        code: code
          .replaceAll('url("/', `url("${prefix}`)
          .replaceAll("url('/", `url('${prefix}`)
          .replaceAll('url(/', `url(${prefix}`),
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: pagesBasePath,
  plugins: [react(), tailwindcss(), rewritePublicCssUrls(pagesBasePath)] as UserConfig['plugins'],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    host: true,
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    passWithNoTests: true,
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['src/test/**', '**/*.d.ts', '**/*.config.*'],
    },
  },
});
