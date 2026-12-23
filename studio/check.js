// Vérifie que chaque tablature remplit des mesures entières et tient dans sa section.
import { SONGS } from './longs.js';
let bad = 0;
for (const S of SONGS) for (const s of S.sections) for (const k of ['riff', 'lead', 'clean', 'mel', 'mel2']) if (s[k]) {
  const t = s[k].trim().split(/\s+/), Z = S.steps || 16, u = k === 'clean' ? Z / 2 : Z, b = t.length / u;
  const junk = t.filter(x => !(k === 'riff' ? /^([mpsh]\d+|[-.])$/ : /^(\^?-?\d+[~']?|[-.])$/).test(x));
  if (b % 1 || junk.length || (!s.once && s.bars % b)) { bad++; console.log(`${S.id} / ${s.n} / ${k} : ${t.length} pas = ${b} mesures pour ${s.bars}`, junk.join(',')); if (b % 1) for (let i = 0; i < t.length; i += u) console.log('   ', t.slice(i, i + u).join(' ')); }
}
for (const S of SONGS) for (const s of S.sections) for (const [n, P] of [['dr', s.dr], ['fill', s.fill]]) for (const [k, v] of Object.entries(P || {})) if (v.length !== (S.steps || 16)) { bad++; console.log(S.id, s.n, n, k, v.length, 'pas'); }
if (bad) { console.log(bad, 'problème(s)'); process.exit(1); } console.log('Tablatures valides');
