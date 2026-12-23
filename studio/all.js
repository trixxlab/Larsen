// Rend tous les morceaux, quatre à la fois (COEURS=n pour changer).
import './check.js';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SONGS } from './longs.js';
const f = fileURLToPath(new URL('./render.js', import.meta.url));
const L = SONGS.map(s => s.id), codes = []; await Promise.all(Array.from({ length: +process.env.COEURS || 4 }, async () => { while (L.length) { const id = L.shift(); codes.push(await new Promise(r => spawn(process.execPath, [f, id], { stdio: 'inherit' }).on('close', r))); } }));
process.exit(codes.some(Boolean) ? 1 : 0);
