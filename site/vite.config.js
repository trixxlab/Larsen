import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { journal } from './changes.mjs';

// Le jeu est chargé seulement à l'approche du riff. « npm run site » ajoute aussi play/.
const manche = readFileSync(new URL('../public/models/manche.bin', import.meta.url)).toString('base64');
const page = fichier => fileURLToPath(new URL(fichier, import.meta.url));

export default defineConfig({
  root: import.meta.dirname,
  base: './',
  define: { __MANCHE__: JSON.stringify(manche) },
  plugins: [{
    name: 'larsen-changelog',
    transformIndexHtml(html) {
      return html.replace('<!-- changes-3.1.1 -->', () => journal());
    },
  }],
  build: {
    target: 'es2022', outDir: '../_site', emptyOutDir: true, chunkSizeWarningLimit: 1200,
    rolldownOptions: { input: [page('index.html'), page('changelog/index.html')] },
  },
  server: { port: 5298 },
});
