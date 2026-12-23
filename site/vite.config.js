import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
// Le site : une page, ses médias, et le moteur du jeu chargé seulement quand le riff approche. « npm run site » y ajoute le jeu lui-même, dans play/.
const manche = readFileSync(new URL('../public/models/manche.bin', import.meta.url)).toString('base64');
export default defineConfig({ root: import.meta.dirname, base: './', define: { __MANCHE__: JSON.stringify(manche) }, build: { target: 'es2022', outDir: '../_site', emptyOutDir: true, chunkSizeWarningLimit: 1200 }, server: { port: 5298 } });
