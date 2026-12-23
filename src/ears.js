// Oreille du jeu : représentation du son donnée au réseau (net.js). Utilisée à l'identique pour l'entraînement (studio/train).
export const SR = 22050, HOP = 220, BANDS = 72, CH = 4, FPS = SR / HOP;
export function makeFFT(n) {
  const bits = Math.log2(n), rev = new Uint32Array(n), cs = new Float64Array(n / 2), sn = new Float64Array(n / 2); for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; } for (let i = 0; i < n / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / n); sn[i] = -Math.sin(2 * Math.PI * i / n); }
  return (re, im) => {
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let i = 0; i < n; i += 2) { const a = re[i], b = re[i + 1], c = im[i], d = im[i + 1]; re[i] = a + b; re[i + 1] = a - b; im[i] = c + d; im[i + 1] = c - d; }
    for (let h = 2; h < n; h <<= 1) { const st = n / (2 * h); for (let k = 0, w = 0; k < h; k++, w += st) { const wr = cs[w], wi = sn[w]; for (let i = k; i < n; i += 2 * h) { const j = i + h, xr = re[j] * wr - im[j] * wi, xi = re[j] * wi + im[j] * wr; re[j] = re[i] - xr; im[j] = im[i] - xi; re[i] += xr; im[i] += xi; } } }
  };
}
const mel = f => 1127 * Math.log(1 + f / 700), hz = m => 700 * (Math.exp(m / 1127) - 1);
// filtres triangulaires sur une échelle mêlant mel et octaves : assez fins dans le grave pour suivre une guitare
export function filters(n) { const c = Array.from({ length: BANDS + 2 }, (_, i) => hz(mel(50) + (mel(10200) - mel(50)) * i / (BANDS + 1))), bw = SR / n, out = []; for (let b = 0; b < BANDS; b++) { const f = c[b + 1], a = Math.min(c[b], f - bw), z = Math.max(c[b + 2], f + bw), k0 = Math.max(1, Math.ceil(a / bw)), k1 = Math.min(n / 2 - 1, Math.floor(z / bw)), w = []; let s = 0; for (let k = k0; k <= k1; k++) { const x = k * bw, v = Math.max(0, x < f ? (x - a) / (f - a) : (z - x) / (z - f)); w.push(v); s += v; } out.push({ k0, w: Float32Array.from(w, v => v / (s || 1)) }); } return out; }
// rend la main au navigateur sans passer par setTimeout, que les onglets en arrière-plan ralentissent à un appel par seconde
const wait = [], ch = typeof MessageChannel === 'undefined' ? null : new MessageChannel(); if (ch) { ch.port1.onmessage = () => wait.shift()?.(); ch.port1.unref?.(); }
export const rest = () => new Promise(r => { if (!ch) return setTimeout(r); wait.push(r); ch.port2.postMessage(0); });
// L, R à 22 050 Hz → [images × 4 canaux × 72 bandes] : centre court, centre long, côtés court, côtés long
export function gain(L, R) { let e = 0; for (let i = 0; i < L.length; i += 7) e += L[i] * L[i] + R[i] * R[i]; return 0.12 / Math.sqrt(e / (L.length / 7) / 2 + 1e-9); }
export async function hear(L, R, onP = () => {}, g0 = null) {
  const F = Math.floor(L.length / HOP), X = new Float32Array(F * CH * BANDS), W = [512, 2048].map(n => ({ n, fft: makeFFT(n), f: filters(n), w: Float32Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / n)), re: new Float32Array(n), im: new Float32Array(n), m: new Float32Array(n / 2), s: new Float32Array(n / 2) }));
  const g = g0 ?? gain(L, R); let last = performance.now();
  for (let f = 0; f < F; f++) {
    W.forEach((q, wi) => {
      const { n, w, re, im, m, s } = q, a = f * HOP - n / 2; for (let i = 0; i < n; i++) { const j = a + i, l = j < 0 || j >= L.length ? 0 : L[j], r = j < 0 || j >= L.length ? 0 : R[j]; re[i] = (l + r) * 0.5 * w[i] * g; im[i] = (l - r) * 0.5 * w[i] * g; } q.fft(re, im);
      const k2 = 2 / n; for (let k = 1; k < n / 2; k++) { const a1 = re[k], b1 = im[k], a2 = re[n - k], b2 = im[n - k], mr = a1 + a2, mi = b1 - b2, sr = b1 + b2, si = a2 - a1; m[k] = Math.sqrt(mr * mr + mi * mi) * k2; s[k] = Math.sqrt(sr * sr + si * si) * k2; }
      const o = f * CH * BANDS; for (let b = 0; b < BANDS; b++) { const { k0, w: fw } = q.f[b]; let x = 0, y = 0; for (let i = 0; i < fw.length; i++) { x += m[k0 + i] * fw[i]; y += s[k0 + i] * fw[i]; } X[o + wi * BANDS + b] = Math.log1p(x * 2000) * 0.25; X[o + (2 + wi) * BANDS + b] = Math.log1p(y * 2000) * 0.25; }
    });
    if (f % 200 === 0 && performance.now() - last > 40) { onP(f / F); await rest(); last = performance.now(); }
  }
  return { F, X };
}
// Spectre à échelle d'octaves (24 bandes par octave, dès le do grave) : hauteur des notes. Deux voies : centre et côtés.
export const PB = 144, PF0 = 65.406;
export async function pitchgram(L, R, onP = () => {}, g0 = null) {
  const n = 4096, win = 2048, F = Math.floor(L.length / HOP), X = new Float32Array(F * 2 * PB), fft = makeFFT(n), w = Float32Array.from({ length: win }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / win)), re = new Float32Array(n), im = new Float32Array(n), m = new Float32Array(n / 2), s = new Float32Array(n / 2);
  const at = Array.from({ length: PB }, (_, b) => { const x = PF0 * 2 ** (b / 24) * n / SR; return [Math.floor(x), x - Math.floor(x)]; }); const g = g0 ?? gain(L, R), k2 = 2 / win; let last = performance.now();
  for (let f = 0; f < F; f++) {
    re.fill(0); im.fill(0); const a = f * HOP - win / 2; for (let i = 0; i < win; i++) { const j = a + i; if (j >= 0 && j < L.length) { re[i] = (L[j] + R[j]) * 0.5 * w[i] * g; im[i] = (L[j] - R[j]) * 0.5 * w[i] * g; } } fft(re, im);
    for (let k = 1; k < n / 2; k++) { const a1 = re[k], b1 = im[k], a2 = re[n - k], b2 = im[n - k], mr = a1 + a2, mi = b1 - b2, sr = b1 + b2, si = a2 - a1; m[k] = Math.sqrt(mr * mr + mi * mi) * k2; s[k] = Math.sqrt(sr * sr + si * si) * k2; }
    const o = f * 2 * PB; for (let b = 0; b < PB; b++) { const [k, q] = at[b]; X[o + b] = Math.log1p((m[k] * (1 - q) + m[k + 1] * q) * 2000) * 0.25; X[o + PB + b] = Math.log1p((s[k] * (1 - q) + s[k + 1] * q) * 2000) * 0.25; }
    if (f % 200 === 0 && performance.now() - last > 40) { onP(f / F); await rest(); last = performance.now(); }
  }
  return { F, X };
}
