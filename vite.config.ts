import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {leerArticulos} from './scripts/articulos.mjs';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    // El menú enlaza a /articulos/ solo cuando hay algo publicado.
    define: {__HAY_ARTICULOS__: JSON.stringify(leerArticulos().length > 0)},
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
