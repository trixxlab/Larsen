import { readFileSync, existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Code, styles, polices et notes du manche tiennent dans index.html ; les MP3 et les autres modèles restent à côté, dans audio/ et models/.
const manche = readFileSync(new URL('./public/models/manche.bin', import.meta.url)).toString('base64');
export default defineConfig({ root: import.meta.dirname, base: './', define: { __ORIGINAL_MENU__: JSON.stringify(['ouverture.mp4','menu-1.mp3','menu-2.mp3','menu-3.mp3'].every(f => existsSync(new URL('./public/menu/' + f, import.meta.url)))), __MANCHE__: JSON.stringify(manche) }, plugins: [viteSingleFile()], build: { target: 'es2022', outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000 }, server: { port: 5299 } });
