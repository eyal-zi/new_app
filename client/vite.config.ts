import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

import {
  APP_NAME,
  COLOR_MODE_STORAGE_KEY,
  COLOR_SCHEME_ATTRIBUTE,
  COLOR_SCHEME_BACKGROUNDS,
  DEFAULT_COLOR_MODE,
} from './src/shared/constants.ts';

// Shares app constants with index.html: its title and inline script/styles.
const injectHtmlConstants = (): Plugin => ({
  name: 'inject-html-constants',
  transformIndexHtml: (html) =>
    html
      .replaceAll('__APP_NAME__', APP_NAME)
      .replaceAll('__COLOR_MODE_STORAGE_KEY__', COLOR_MODE_STORAGE_KEY)
      .replaceAll('__DEFAULT_COLOR_MODE__', DEFAULT_COLOR_MODE)
      .replaceAll('__COLOR_SCHEME_ATTRIBUTE__', COLOR_SCHEME_ATTRIBUTE)
      .replaceAll('__BACKGROUND_LIGHT__', COLOR_SCHEME_BACKGROUNDS.light)
      .replaceAll('__BACKGROUND_DARK__', COLOR_SCHEME_BACKGROUNDS.dark),
});

export default defineConfig({
  plugins: [react(), injectHtmlConstants()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    host: '0.0.0.0',
  },
});
