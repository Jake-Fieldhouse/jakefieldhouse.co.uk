// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jakefieldhouse.co.uk',
  trailingSlash: 'always',
  devToolbar: {
    enabled: false
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'never'
  },
  vite: {
    build: {
      // Keep small browser modules external so the existing CSP permits them.
      assetsInlineLimit: 0
    }
  }
});
