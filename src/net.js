// Petit réseau de neurones maison : pour chaque centième de seconde, y a-t-il une attaque de guitare, une tenue, un accord ?
// Appris avec studio/train (exercices générés, morceaux maison et relevés d'écoute). Poids sur 8 bits dans weights.js.
import W from './weights.js'; import { BANDS as B, CH as C } from './ears.js'; import * as GPU from './gpu.js';
let P = null, V = W; export const weights = w => { V = w; P = null; };
function unpack() { if (P) return P; P = {}; const s = atob(V.data), u = new Int8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); let o = 0; for (const [k, n, sc] of V.t) { const f = new Float32Array(n), c = sc.length; for (let i = 0; i < n; i++) f[i] = u[o + i] * sc[i % c]; P[k] = f; o += n; } return P; }
// y += x · w, huit entrées à la fois : tout le temps de calcul se passe ici
function mul(y, yo, O, x, xo, I, w, wo) {
  let c = 0; for (; c + 8 <= I; c += 8) { const a = x[xo + c], b = x[xo + c + 1], d = x[xo + c + 2], e = x[xo + c + 3], f = x[xo + c + 4], g = x[xo + c + 5], h = x[xo + c + 6], k = x[xo + c + 7], p = wo + c * O, p1 = p + O, p2 = p1 + O, p3 = p2 + O, p4 = p3 + O, p5 = p4 + O, p6 = p5 + O, p7 = p6 + O; for (let i = 0; i < O; i++) y[yo + i] += a * w[p + i] + b * w[p1 + i] + d * w[p2 + i] + e * w[p3 + i] + f * w[p4 + i] + g * w[p5 + i] + h * w[p6 + i] + k * w[p7 + i]; }
  for (; c < I; c++) { const a = x[xo + c], p = wo + c * O; for (let i = 0; i < O; i++) y[yo + i] += a * w[p + i]; }
}
// convolution temps × bandes, bords à zéro ; w rangé [kt][kb][entrée][sortie]
function conv(x, T, H, I, w, bias, kt, kb, O) {
  const y = new Float32Array(T * H * O), pt = kt >> 1, pb = kb >> 1; for (let t = 0; t < T; t++) for (let h = 0; h < H; h++) { const o = (t * H + h) * O, b0 = Math.max(0, pb - h), b1 = Math.min(kb, H - h + pb); for (let i = 0; i < O; i++) y[o + i] = bias[i];
    for (let a = 0; a < kt; a++) { const tt = t + a - pt; if (tt >= 0 && tt < T) mul(y, o, O, x, (tt * H + h + b0 - pb) * I, (b1 - b0) * I, w, (a * kb + b0) * I * O); }
    for (let i = 0; i < O; i++) if (y[o + i] < 0) y[o + i] = 0; } return y;
}
function pool(x, T, H, I) { const h = Math.floor(H / 3), y = new Float32Array(T * h * I); for (let t = 0; t < T; t++) for (let b = 0; b < h; b++) for (let i = 0; i < I; i++) { const q = (t * H + b * 3) * I + i; y[(t * h + b) * I + i] = Math.max(x[q], x[q + I], x[q + 2 * I]); } return y; }
function forward(x, T) {
  const p = unpack(), D = p.bp.length, c1 = p.b1.length, c2 = p.b2.length, e8 = 8 * c2, relu = (y, o) => { for (let i = 0; i < D; i++) if (y[o + i] < 0) y[o + i] = 0; }; let h = pool(conv(x, T, B, C, p.c1, p.b1, 3, 5, c1), T, B, c1); h = pool(conv(h, T, 24, c1, p.c2, p.b2, 3, 3, c2), T, 24, c2);
  const z = new Float32Array(T * D), y = new Float32Array(T * D), r = new Float32Array(T * 3); for (let t = 0; t < T; t++) { z.set(p.bp, t * D); mul(z, t * D, D, h, t * e8, e8, p.p, 0); relu(z, t * D); }
  V.dil.forEach((d, n) => { const w = p['t' + n], b = p['tb' + n], u = p['u' + n], ub = p['ub' + n]; for (let t = 0; t < T; t++) { const o = t * D; y.set(b, o); for (let a = 0; a < 3; a++) { const tt = t + (a - 1) * d; if (tt >= 0 && tt < T) mul(y, o, D, z, tt * D, D, w, a * D * D); } relu(y, o); } for (let t = 0; t < T; t++) { const o = t * D; for (let i = 0; i < D; i++) z[o + i] += ub[i]; mul(z, o, D, y, o, D, u, 0); } });
  for (let t = 0; t < T; t++) { r.set(p.bo, t * 3); mul(r, t * 3, 3, z, t * D, D, p.o, 0); } for (let i = 0; i < r.length; i++) r[i] = 1 / (1 + Math.exp(-r[i])); return r;
}
// X : sortie de hear() → { on, hold, chord } par image. from, to : images à calculer ; off, all : place de X dans le morceau entier
export async function guitarist({ F: N, X }, onP, rest, { from = 0, to = N, off = 0, all = N, gpu = false } = {}) {
  let card = null; if (gpu) try { card = await GPU.open(unpack(), V.dil, B, C, gpu === 'emule'); } catch (e) { console.warn('écoute au processeur :', e.message); }
  let S = card ? 2000 : 400; const F = to - from, on = new Float32Array(F), hold = new Float32Array(F), chord = new Float32Array(F), M = 100, x = new Float32Array((S + 2 * M) * B * C);
  for (let a = 0; a < F; a += S) { x.fill(-0.35 * 2.5); const T = Math.min(S, Math.ceil((F - a) / 400) * 400) + 2 * M; for (let t = 0; t < T; t++) { const f = from + a - M + t; if (f < 0 || f >= all || f < off || f >= off + N) continue; const o = (f - off) * C * B; for (let c = 0; c < C; c++) for (let b = 0; b < B; b++) x[(t * B + b) * C + c] = (Math.min(255, Math.round(X[o + c * B + b] * 160)) / 160 - 0.35) * 2.5; }
    let r; if (card) try { r = await card.run(x, T); } catch (e) { console.warn('la carte graphique a lâché, suite au processeur :', e.message); card = null; } r ||= forward(x, T); for (let t = 0; t < T - 2 * M && a + t < F; t++) { const o = (t + M) * 3; on[a + t] = r[o]; hold[a + t] = r[o + 1]; chord[a + t] = r[o + 2]; } onP(a / F); await rest(); }
  return { on, hold, chord };
}
