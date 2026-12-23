import { tr } from './i18n.js';
import { thin, rolls } from './jouable.js'; import { beatAt } from './analyse.js';
// Transforme les notes d'un morceau maison en partition, selon la difficulté : quatre cordes (touches directes) ou cinq frettes (guitare).
export const DIFFS = [
  { id: 'easy', name: tr('Facile'), gap: 0.52, chord: 0, hold: 0.55, speed: 1.75, win: 0.15, lanes: 4 },
  { id: 'medium', name: tr('Normal'), gap: 0.295, chord: 0.12, hold: 0.48, speed: 1.45, win: 0.135, lanes: 4 },
  { id: 'hard', name: tr('Difficile'), gap: 0.185, chord: 0.35, hold: 0.42, speed: 1.2, win: 0.12, lanes: 4 },
  { id: 'expert', name: tr('Expert'), gap: 0.094, chord: 0.5, hold: 0.4, speed: 1.0, win: 0.105, lanes: 4 },
];
const hash = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

// notes : [{t, d, p (hauteur), a (accent 0..1)}], beat : durée d'un temps, t0 : premier temps
const FR = [3, 4, 5, 5];
// beats : temps du morceau quand le tempo varie (le premier « un » est à l'indice 4)
export function buildChart(notes, beat, t0, di, lanes = 4, div = 16, beats = null) {
  const g5 = lanes === 5, M = g5 ? FR[di] : 4, D = { ...DIFFS[di] }, tern = div === 12, at = beats ? t => beatAt(beats, t) - 4 : t => (t - t0) / beat;
  const metric = t => { const s = Math.round(at(t) * (tern ? 3 : 4)); if (tern) return s % 12 === 0 ? 5 : s % 6 === 0 ? 4 : s % 3 === 0 ? 3 : 0.8; return s % 16 === 0 ? 5 : s % 8 === 0 ? 4 : s % 4 === 0 ? 3 : s % 2 === 0 ? 1.6 : 0; };
  const kept = thin(notes.map((n, i) => ({ ...n, i, w: metric(n.t) + n.a * 2 + Math.min(1.5, n.d / beat) })), di, g5 ? {} : { gap: D.gap, gapE: DIFFS[3].gap });
  const out = [], bar = t => Math.floor((at(t) + 0.02) / 4), T = b => (beats ? beats[Math.max(0, Math.min(beats.length - 1, b * 4 + 4))] : t0 + b * beat * 4); let prev = null, i = 0;
  while (i < kept.length) {
    // une phrase = une mesure ; les hauteurs y sont réparties du grave à l'aigu
    const b = bar(kept[i].t); let j = i; while (j < kept.length && bar(kept[j].t) === b) j++;
    const ph = kept.slice(i, j), ps = [...new Set(ph.map(n => n.p))].sort((x, y) => x - y), base = ps.length < M ? Math.floor(hash(b) * (M + 1 - ps.length)) : 0;
    for (const n of ph) {
      let l = ps.length <= M ? base + ps.indexOf(n.p) : Math.round((ps.indexOf(n.p) / (ps.length - 1)) * (M - 1));
      const q = prev;
      if (g5) { if (q && q.l === l && n.p !== q.p) l = Math.max(0, Math.min(M - 1, l + Math.sign(n.p - q.p))); } // au médiator, une note répétée reste sur sa frette
      else if (q && n.t - q.t < 0.2 && q.l === l) l = q.l === 0 ? 1 : q.l === 3 ? 2 : (n.p >= q.p && hash(out.length) > 0.5 ? l + 1 : l - 1); // pas de martèlement d'un seul doigt
      const o = { t: n.t, l, p: n.p, d: 0 }; if (q && q.d && q.t + q.d > n.t - 0.12) q.d = Math.max(0, n.t - 0.12 - q.t); if (q && q.d < 0.22) q.d = 0;
      if (n.d >= D.hold) o.d = Math.max(0, n.d - 0.08);
      out.push(o); prev = o;
    }
    i = j;
  }
  if (prev && prev.d < 0.22) prev.d = 0;
  // accords à deux doigts sur les temps forts
  const res = []; out.forEach((n, k) => { res.push(n); const g0 = k ? n.t - out[k - 1].t : 9, g1 = k + 1 < out.length ? out[k + 1].t - n.t : 9; if (D.chord && metric(n.t) >= 3 && Math.min(g0, g1) > 0.24 && hash(k * 3.1) < D.chord) { const l2 = n.l + (n.l >= 2 ? -1 - Math.floor(hash(k) * 2) : 1 + Math.floor(hash(k) * 2)); res.push({ t: n.t, l: Math.max(0, Math.min(M - 1, g5 ? (n.l + 1 < M ? n.l + 1 : n.l - 1) : l2)), p: n.p, d: n.d }); }
    else if (g5 && di && k && g0 < Math.min(0.19, beat * 0.4) && out[k - 1].l !== n.l && res.at(-2)?.t !== res.at(-3)?.t) n.h = 1; }); // notes liées : rapides, sur une autre frette, jamais après un accord
  // phrases de Fureur : une mesure et demie toutes les six à huit mesures
  let sp = 0; const end = res.length ? res[res.length - 1].t : 0;
  for (let b = 3; T(b) < end; b += 6 + Math.floor(hash(b + 9) * 3)) { const a = T(b) - 0.02, z = a + (T(b + 1) - T(b)) * 1.5; if (z <= a) break; const g = res.filter(n => n.t >= a && n.t < z); if (g.length > 2) { sp++; g.forEach(n => (n.sp = sp)); } }
  return (g5 ? rolls(res, di) : res).map((n, id) => ({ ...n, id }));
}

// Notes réellement jouées par le guitariste d'un morceau maison, section par section
export function songNotes(S) {
  const out = []; S.sections.forEach((s, i) => { const a = s.t - 0.01, b = (S.sections[i + 1]?.t ?? 1e9) - 0.01; for (const n of s.play === 'riff' ? S.riff : S.lead) if (n[0] >= a && n[0] < b) out.push({ t: n[0], d: n[1], p: n[2], a: n[3] }); });
  return out.sort((a, b) => a.t - b.t);
}
