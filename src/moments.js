// Moments forts d'un morceau : cassures, refrains, solos, reprises, final. Le son, la scène et les vibrations s'y accrochent.
// Un moment : { t (début), z (fin), k (genre), f (force 0..1) }
import { tr } from './i18n.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), DEF = { refrain: 0.55, solo: 0.35, cassure: 0.9, reprise: 0.55, final: 0.8 };
export const NAMES = { refrain: tr('Temps fort'), solo: 'Solo', cassure: tr('Cassure'), reprise: tr('Reprise'), final: tr('Final') };

// morceaux maison : écrits dans la partition ; morceaux du joueur : trouvés à l'écoute (S.moments)
export function moments(S) {
  if (S.moments) return S.moments; const L = S.sections || [];
  return L.map((s, i) => s.m ? { t: s.t, z: L[i + 1]?.t ?? S.dur, k: s.m, f: s.f ?? DEF[s.m] } : null).filter(Boolean);
}
export function momentAt(L, t) { for (const m of L) if (t >= m.t && t < m.z) return m; return null; }

// énergie des graves et énergie totale, par temps : [grave, tout]. x : canaux à 22 kHz
export function lows(L, R, beats, sr = 22050) {
  const n = L.length, k = 1 - Math.exp(-2 * Math.PI * 110 / sr), q = 1 - Math.exp(-2 * Math.PI * 28 / sr), nb = Math.max(1, beats.length - 1), G = new Float32Array(nb), A = new Float32Array(nb); let a = 0, b = 0, c = 0, i = Math.max(0, Math.round(beats[0] * sr));
  for (let j = 0; j < nb; j++) { const z = Math.min(n, Math.round(beats[j + 1] * sr)); let s = 0, e = 0; const i0 = i; for (; i < z; i++) { const x = (L[i] + R[i]) * 0.5; a += (x - a) * k; b += (a - b) * k; c += (b - c) * q; const y = b - c; s += y * y; e += x * x; } const m = Math.max(1, i - i0); G[j] = Math.sqrt(s / m); A[j] = Math.sqrt(e / m); }
  return { G, A };
}

// w : { G, A } par temps ; ev : attaques [t, …] ; bt : temps ; sections déjà trouvées. Rend les moments et nomme les parties.
export function find(w, et, bt, sections, dur) {
  const nb = w.A.length, bars = Math.floor(nb / 4); if (bars < 12) return { moments: [], names: [] }; const top = a => Float32Array.from(a).sort()[Math.floor(a.length * 0.9)] || 1e-6, tA = top(w.A), tG = top(w.G);
  const E = [], B = [], N = [], at = (x) => { let l = 0, h = et.length; while (l < h) { const m = (l + h) >> 1; if (et[m] < x) l = m + 1; else h = m; } return l; };
  for (let i = 0; i < bars; i++) { let e = 0, g = 0; for (let k = 0; k < 4; k++) { e += w.A[i * 4 + k] / 4; g += w.G[i * 4 + k] / 4; } E.push(e / tA); B.push(g / tG); const a = bt[i * 4], z = bt[i * 4 + 4] ?? a + 2; N.push((at(z) - at(a)) / Math.max(0.4, z - a)); }
  const mean = (a, i, j) => { let s = 0, n = 0; for (let k = Math.max(0, i); k < Math.min(a.length, j); k++) { s += a[k]; n++; } return n ? s / n : 0; }, mE = mean(E, 0, bars), mN = mean(N, 0, bars), T = i => bt[Math.min(bt.length - 1, i * 4)];
  // reprises : le son retombe puis revient d'un coup, surtout dans le grave. On cherche le temps exact, pas seulement la mesure
  const out = [], hits = []; for (let j = 4; j < nb - 4; j++) { const p = Math.min(mean(w.A, j - 2, j), mean(w.A, j - 4, j)) / tA, q = mean(w.A, j, j + 4) / tA, pg = mean(w.G, j - 2, j) / tG, qg = mean(w.G, j, j + 4) / tG, s = (q - p) * 0.8 + (qg - pg) * 0.7; if (q > 0.62 && p < q * 0.62 && s > 0.42) hits.push([s, j]); }
  hits.sort((a, b) => b[0] - a[0]); const got = []; for (const [s, j] of hits) if (got.every(g => Math.abs(g[1] - j) > 24)) got.push([s, j]); for (const [s, j] of got.slice(0, 7)) out.push({ t: bt[j], z: Math.min(dur, bt[Math.min(bt.length - 1, j + 16)]), k: 'reprise', f: clamp(0.35 + s * 0.6) });
  // parties : cassure (lourde mais peu de notes), solo (rapide, tenu longtemps), refrain (parties fortes qui reviennent), final
  const S = sections.map((s, i) => { const a = s.t, z = sections[i + 1]?.t ?? dur; let i0 = 0; while (i0 < bars && T(i0) < a - 0.2) i0++; let i1 = i0; while (i1 < bars && T(i1) < z - 0.2) i1++; return { a, z, e: mean(E, i0, i1), b: mean(B, i0, i1), n: mean(N, i0, i1), len: z - a }; }), names = S.map(() => '');
  const rank = (f, ok) => S.map((s, i) => [f(s), i]).filter(([, i]) => ok(S[i], i)).sort((a, b) => b[0] - a[0]);
  const solo = rank(s => s.n / Math.max(1, mN), (s, i) => i && s.len > 9 && s.e > 0.55 && s.n > mN * 1.28 && s.n > 4 && s.a > dur * 0.15).slice(0, 3); for (const [v, i] of solo) { names[i] = 'solo'; out.push({ t: S[i].a, z: S[i].z, k: 'solo', f: clamp(0.2 + (v - 1) * 0.4, 0.25, 0.6) }); }
  const cass = rank(s => s.b / Math.max(0.2, s.n / mN), (s, i) => i && !names[i] && s.b > 0.68 && s.e > 0.5 && s.n < mN * 0.8 && s.n > 0.4 && s.len > 6 && s.a > dur * 0.1).slice(0, 2); for (const [v, i] of cass) { names[i] = 'cassure'; out.push({ t: S[i].a, z: S[i].z, k: 'cassure', f: clamp(0.5 + v * 0.2) }); }
  const ref = rank(s => s.e + s.b * 0.3, (s, i) => i && !names[i] && s.e > Math.max(0.75, mE * 1.04) && s.len > 7); for (const [, i] of ref.slice(0, Math.max(2, Math.round(S.length * 0.22)))) { names[i] = 'refrain'; out.push({ t: S[i].a, z: S[i].z, k: 'refrain', f: clamp(0.3 + S[i].b * 0.3) }); }
  for (let i = S.length - 1; i > S.length / 2; i--) if (S[i].e > mE * 0.95 && S[i].len > 7) { names[i] = 'final'; const m = out.find(m => m.t === S[i].a && m.k !== 'reprise'); if (m) { m.k = 'final'; m.f = Math.max(m.f, 0.7); } else out.push({ t: S[i].a, z: S[i].z, k: 'final', f: 0.7 }); break; }
  // une reprise au tout début d'une partie forte se fond avec elle
  out.sort((a, b) => a.t - b.t); const res = []; for (const m of out) { const p = res.at(-1); if (p && m.t - p.t < 3) { if (m.k !== 'reprise') p.k = m.k; p.f = Math.max(p.f, m.f); p.z = Math.max(p.z, m.z); } else if (p && p.k === m.k && m.k !== 'reprise' && m.t - p.z < 1) { p.z = m.z; p.f = Math.max(p.f, m.f); } else { if (p && p.z > m.t) p.z = m.t; res.push(m); } } const r3 = x => Math.round(x * 1000) / 1000; return { moments: res.map(m => ({ t: r3(m.t), z: r3(m.z), k: m.k, f: +m.f.toFixed(2) })), names };
}
// noms de parties lisibles : « Refrain », « Refrain 2 », « Solo »…
export function title(names) { const n = {}, all = {}; for (const k of names) all[k] = (all[k] || 0) + 1; return names.map(k => { if (!k) return ''; n[k] = (n[k] || 0) + 1; return NAMES[k] + (all[k] > 1 && n[k] > 1 ? ' ' + n[k] : ''); }); }
