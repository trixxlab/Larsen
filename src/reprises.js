// Un riff revient souvent : chaque temps est comparé à tous les autres du morceau, et les attaques entendues
// dans ses reprises confirment ou corrigent celles d'ici. Les hauteurs, elles, ne sont pas mélangées (mesuré : cela brouille la mélodie).
import { FPS, PB } from './ears.js';
const lower = (a, x) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (a[m] <= x) l = m + 1; else h = m; } return l; }, N = 12, L = 4, W = N * L, H = L >> 1;
// pour chaque temps, ses reprises les plus ressemblantes : [ressemblance, temps]
export function reprises(E, bt, top = 6, seuil = 0.6) {
  const nb = bt.length - 1, prof = new Float32Array((nb + L) * N), T = E.pk.map(p => p[0]), sp = new Float32Array(nb * PB), V = new Float32Array(nb * W); if (nb < 24) return [];
  for (let b = 0; b < nb; b++) {
    const d = (bt[b + 1] - bt[b]) / N; for (let k = 0; k < N; k++) { const t = bt[b] + d * k; let m = 0; for (let f = Math.round((t - d / 2) * FPS); f <= (t + d / 2) * FPS; f++) m = Math.max(m, E.on[f] || 0); prof[b * N + k] = m; }
    const o = b * PB, y = new Float32Array(PB); let c = 0, s = 0; for (let j = lower(T, bt[b] - 0.03); j < T.length && T[j] < bt[b + 1] - 0.03; j++) { const p = E.pr[j], v = E.pk[j][1]; c += v; for (let i = 0; i < PB; i++) y[i] += v * p[PB + i]; } if (!c) continue;
    for (let i = 0; i < PB; i++) { let m = 0, n = 0; for (let k = Math.max(0, i - 12); k <= Math.min(PB - 1, i + 12); k++) { m += y[k]; n++; } const x = sp[o + i] = Math.max(0, y[i] - m / n); s += x * x; } s = Math.sqrt(s) || 1; for (let i = 0; i < PB; i++) sp[o + i] /= s;
  }
  for (let b = 0; b < nb; b++) { const o = b * W, a = (b - H) * N; let m = 0, s = 0; for (let k = 0; k < W; k++) m += V[o + k] = prof[a + k] || 0; m /= W; for (let k = 0; k < W; k++) { V[o + k] -= m; s += V[o + k] ** 2; } s = Math.sqrt(s) || 1; for (let k = 0; k < W; k++) V[o + k] /= s; }
  const same = new Map(), like = (a, b) => { const k = a < b ? a * nb + b : b * nb + a; let u = same.get(k); if (u === undefined) { u = 0; for (let i = 0; i < PB; i++) u += sp[a * PB + i] * sp[b * PB + i]; same.set(k, u); } return u; }, out = Array.from({ length: nb }, () => []);
  for (let a = 0; a < nb; a++) for (let b = a + 1; b < nb; b++) { let s = 0; for (let k = 0; k < W; k++) s += V[a * W + k] * V[b * W + k]; if (s < seuil - 0.15) continue; let q = 0, n = 0; for (let d = -H; d < L - H; d++) if (a + d >= 0 && b + d < nb) { q += like(a + d, b + d); n++; } const v = (s + q / n) / 2; if (v > seuil) { out[a].push([v, b]); out[b].push([v, a]); } }
  return out.map(c => c.sort((x, y) => y[0] - x[0]).slice(0, top));
}
// attaques [instant, force], revues avec leurs reprises
export function revoir(E, bt, poids = 0.5, beatAt, timeAt) {
  const R = reprises(E, bt), T = E.pk.map(p => p[0]), near = t => { let v = 0; for (let j = lower(T, t - 0.02); j < T.length && T[j] <= t + 0.02; j++) v = Math.max(v, E.pk[j][1]); return v; };
  return E.pk.map(([t, v]) => { const q = beatAt(bt, t), b = Math.floor(q + 0.02), c = R[b]; if (!c?.length || q < 0) return [t, v]; let s = 0, w = 0; for (const [k, o] of c) { s += k * near(timeAt(bt, q - b + o)); w += k; } const a = poids * w / (w + 1); return [t, v * (1 - a) + a * s / w]; });
}
