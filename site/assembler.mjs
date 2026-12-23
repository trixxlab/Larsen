// Glisse le jeu construit dans le site : _site/ (la page) et _site/play/ (le jeu).
import { cpSync, existsSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('..', import.meta.url)); if (!existsSync(R + 'dist/index.html')) throw new Error('Construis d\'abord le jeu : npm run build');
cpSync(R + 'dist', R + '_site/play', { recursive: true }); writeFileSync(R + '_site/.nojekyll', ''); console.log('Site prêt dans _site/');
