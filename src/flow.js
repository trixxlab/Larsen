// Défilement : la piste suit l'élan de la musique elle-même, pas celui de la partition simplifiée. Quatre indices, mesurés temps par temps :
// le débit complet de la guitare (toutes les notes entendues, quelle que soit la difficulté), la batterie, la puissance de la partie, et le tempo réel.
// pos(t) est la position parcourue (en secondes de défilement normal). Deux notes d'un passage rapide sont donc aussi plus espacées : rien ne s'étire sous les yeux.
import { clamp } from './shared.js';
const STEP = 0.05, LO = 0.7, HI = 1.95, FORT = { solo: 0.1, refrain: 0.1, final: 0.12, cassure: -0.12 };
export const DOUX = [0.5, 0.68, 0.9, 1]; // de Facile à Expert : la même allure, plus ou moins appuyée
const uniq = (l, e = 0.004) => { const o = []; for (const t of l.filter(t => t >= 0).sort((a, b) => a - b)) if (!o.length || t - o.at(-1) > e) o.push(t); return o; };
const first = (a, x) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (a[m] < x) l = m + 1; else h = m; } return l; };

// élan de la musique, échantillonné tous les STEP depuis a : le logarithme de son allure relative (0 : l'allure habituelle du morceau)
export function drive(S, notes, a, n) {
  const G = uniq(S.ev?.length ? S.ev.map(e => e[0]) : [...S.riff || [], ...S.lead || []].map(e => Array.isArray(e) ? e[0] : e.t).concat(S.riff || S.lead ? [] : notes.map(x => x.t))), D = S.drums || {}, hit = k => uniq((D[k] || []).map(e => Array.isArray(e) ? e[0] : e));
  const K = hit('k'), C = hit('s'), H = uniq(['h', 'o', 'r', 'c', 'x'].flatMap(k => hit(k)), 0.03), T = uniq(['a', 'b', 'f'].flatMap(k => hit(k))), B = S.beats || [], med = S.beat || 60 / (S.bpm || 120), t0 = G[0] ?? 0, fin = Math.min(S.fin || S.dur || 1e9, (G.at(-1) ?? 0) + 1.5);
  // débits par demi-mesure ; le tempo est lu sur huit temps
  const w = clamp(med * 2, 0.7, 1.4), rate = (l, t) => (first(l, t + w / 2) - first(l, t - w / 2)) / w, tempo = t => { if (B.length < 10) return 0; const i = clamp(first(B, t + 1e-3) - 1, 4, B.length - 5); return Math.log2(clamp(med / ((B[i + 4] - B[i - 4]) / 8), 0.6, 1.7)); };
  const g = new Float32Array(n), d = new Float32Array(n), q = new Float32Array(n), v = new Float32Array(n), sec = S.sections || [], M = S.moments || []; let si = 0, mi = 0;
  for (let i = 0; i < n; i++) { const t = a + i * STEP; g[i] = rate(G, t); d[i] = rate(K, t) + 1.4 * rate(C, t) + 0.8 * rate(T, t) + 0.4 * rate(H, t); q[i] = tempo(t); while (si + 1 < sec.length && t >= sec[si + 1].t) si++; while (mi < M.length && t >= M[mi].z) mi++; v[i] = 0.55 * ((sec[si]?.i ?? 0.8) - 0.8) + (mi < M.length && t >= M[mi].t ? FORT[M[mi].k] || 0 : FORT[sec[si]?.m] || 0); }
  const i0 = clamp(Math.round((t0 - a) / STEP), 0, n - 1), i1 = clamp(Math.round((fin - a) / STEP), i0 + 1, n), half = x => Float32Array.from(x.subarray(i0, i1)).sort()[(i1 - i0) >> 1], mg = half(g), md = half(d), raw = new Float32Array(n);
  for (let i = 0; i < n; i++) raw[i] = 0.34 * clamp(Math.log2((g[i] + 0.8) / (mg + 0.8)), -1.8, 1.1) + (md > 0.5 ? 0.42 * clamp(Math.log2((d[i] + 1.5) / (md + 1.5)), -1.3, 1) : 0) + v[i] + 1.5 * q[i];
  // filtre qui garde les cassures nettes : de part et d'autre de chaque instant, on ne retient que le côté le plus régulier
  const net = (x, W) => { const S1 = new Float64Array(n + 1), S2 = new Float64Array(n + 1), out = new Float32Array(n); for (let i = 0; i < n; i++) { S1[i + 1] = S1[i] + x[i]; S2[i + 1] = S2[i] + x[i] * x[i]; }
    const st = (p, q) => { p = Math.max(0, p); q = Math.min(n, q); const c = Math.max(1, q - p), m = (S1[q] - S1[p]) / c; return [m, (S2[q] - S2[p]) / c - m * m]; }; for (let i = 0; i < n; i++) { let b = null; for (const [p, q] of [[i - W, i + 1], [i, i + W + 1], [i - (W >> 1), i + (W >> 1) + 1]]) { const s = st(p, q); if (!b || s[1] < b[1] - 1e-5) b = s; } out[i] = b[0]; } return out; };
  const W = Math.round(clamp(med * 8, 2.4, 5.2) / STEP), out = net(net(raw, W), Math.round(W * 1.5));
  return { x: out, i0, i1 };
}

export class Flow {
  // notes : partition jouée ; S : morceau ; force : 0 fixe, 0,5 douce, 1 marquée, 1,45 extrême ; di : difficulté
  constructor(notes, S, force = 1, di = 3) {
    const T = (S.dur || (notes.at(-1)?.t ?? 0)) + 8, n = Math.ceil((T + 4) / STEP); let k = new Float32Array(n).fill(1); this.n = n; this.p = new Float64Array(n + 1); this.a = -4; this.virages = [];
    if (force > 0 && notes.length > 8) {
      const { x, i0, i1 } = drive(S, notes, this.a, n), o = Float32Array.from(x.subarray(i0, i1)).sort(), pc = p => o[Math.floor(p * (o.length - 1))], mid = pc(0.45), up = Math.max(0.16, pc(0.97) - mid), dn = Math.max(0.16, mid - pc(0.04)), top = Math.min(HI, 1.03 + 0.62 * clamp(up / 0.4, 0.45, 1)), bot = Math.max(LO, 1.03 - 0.32 * clamp(dn / 0.45, 0.45, 1)), f = force * 1.15 * DOUX[di], med = S.beat || 60 / (S.bpm || 120), bar = clamp(med * 4, 1.2, 3);
      const map = v => v >= mid ? 1.03 + (top - 1.03) * clamp((v - mid) / up, 0, 1.12) ** 0.85 : 1.03 - (1.03 - bot) * clamp((mid - v) / dn, 0, 1.05) ** 0.9; for (let i = 0; i < n; i++) k[i] = map(x[i]);
      // cassures : là où l'allure change franchement en moins d'une demi-seconde ou presque ; calées sur le temps le plus proche
      const J = Math.round(0.5 / STEP), B = S.beats || [], raide = new Uint8Array(n); let fouet = new Float32Array(n);
      for (let i = i0 + J; i < i1 - J; i++) { const d = k[i + J] - k[i - J]; if (Math.abs(d) < 0.15) continue; let b = i, m = 0; for (let j = i; j < Math.min(i1 - J, i + 2 * J); j++) { const e = Math.abs(k[j + J] - k[j - J]); if (e > m) { m = e; b = j; } } const w = Math.round(bar / STEP), av = k[Math.max(0, b - J)], ap = k[Math.min(n - 1, b + J)], D = ap - av; let t = this.a + b * STEP; if (B.length > 9) { const q = first(B, t), c = [B[q - 1], B[q]].filter(y => y != null).sort((p, r) => Math.abs(p - t) - Math.abs(r - t))[0]; if (c != null && Math.abs(c - t) < 0.4) t = c; }
        const p = this.virages.at(-1); if (!p || t - p.t > bar * 2) { this.virages.push({ t, d: D * f / 1.15, k: ap }); if (D > 0) { const h = Math.min(0.2, D * 0.4), z = Math.round((t - this.a) / STEP); for (let j = z; j < Math.min(n, z + w * 3); j++) { const e = h * Math.exp(-(j - z) / (w * 0.9)); if (e > fouet[j]) fouet[j] = e; if (j < z + w) raide[j] = 1; } for (let j = Math.max(0, z - 6); j < z; j++) raide[j] = 1; } } i = b + J; }
      for (let i = 0; i < n; i++) k[i] = clamp(k[i] + fouet[i], LO, HI);
      // on monte d'un coup, sur le temps ; on redescend en une seconde et demie
      const lisse = (w0, w1) => { const s = new Float64Array(n + 1), o = new Float32Array(n); for (let i = 0; i < n; i++) s[i + 1] = s[i] + k[i]; for (let i = 0; i < n; i++) { const w = raide[i] ? w0 : w1, a = Math.max(0, i - w), z = Math.min(n, i + w + 1); o[i] = (s[z] - s[a]) / (z - a); } k = o; }; lisse(4, 12); lisse(4, 9); lisse(3, 4);
      for (let i = 0; i < n; i++) k[i] = clamp(k[i] ** f, 0.6, 2.4);
    }
    this.k = k; for (let i = 0; i < n; i++) this.p[i + 1] = this.p[i] + k[i] * STEP; const o = this.pos(0); this.o = o;
  }
  pos(t) { const x = (t - this.a) / STEP, i = clamp(Math.floor(x), 0, this.n - 1); return this.p[i] + (x - i) * this.k[i] * STEP - (this.o || 0); }
  speed(t) { return this.k[clamp(Math.round((t - this.a) / STEP), 0, this.n - 1)]; }
}
export const FIXED = new Flow([], { dur: 0 }, 0);
