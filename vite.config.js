import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Code, styles, polices et notes du manche tiennent dans index.html ; les MP3 et les autres modèles restent à côté, dans audio/ et models/.
const manche = readFileSync(new URL('./public/models/manche.bin', import.meta.url)).toString('base64');
export default defineConfig({ root: import.meta.dirname, base: './', define: { __MANCHE__: JSON.stringify(manche) }, plugins: [viteSingleFile()], build: { target: 'es2022', outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000 }, server: { port: 5299 } });
