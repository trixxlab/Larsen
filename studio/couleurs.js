// Couleurs sonores : amplis, batteries, instruments et ambiances propres à chaque morceau.
import { SR, rng, biquad, filt, midi, strings, reverb } from './dsp.js';
const TAU = Math.PI * 2;

// Baffles de guitare
export const CAB = {
  creuse: [['hp', 72, 0.8], ['ls', 230, 0.7, 9], ['pk', 125, 1.0, 5], ['pk', 480, 0.9, -4], ['pk', 1150, 0.7, -8], ['pk', 2700, 1.2, 4], ['hs', 3000, 0.7, 5], ['pk', 4200, 3, -3], ['lp', 6400, 0.8], ['lp', 8600, 0.7]],
  brillante: [['hp', 85, 0.8], ['ls', 220, 0.7, 6], ['pk', 420, 0.9, -3], ['pk', 1600, 0.8, 2], ['pk', 3300, 1.1, 5], ['hs', 5000, 0.7, 4], ['lp', 8200, 0.8], ['lp', 9800, 0.7]],
  epaisse: [['hp', 52, 0.8], ['ls', 260, 0.7, 11], ['pk', 95, 1.0, 6], ['pk', 700, 0.8, -5], ['pk', 1500, 1, 3], ['lp', 3300, 0.8], ['lp', 4600, 0.7]],
  creme: [['hp', 95, 0.8], ['ls', 240, 0.7, 5], ['pk', 620, 0.8, 4], ['pk', 1900, 0.9, 5], ['pk', 3600, 2, -4], ['lp', 5000, 0.8], ['lp', 6600, 0.7]],
  serree: [['hp', 78, 1.0], ['ls', 160, 0.8, 8], ['pk', 320, 1, -5], ['pk', 1500, 1.1, 6], ['pk', 2600, 2, -4], ['pk', 4800, 1.2, 5], ['lp', 7600, 0.8]],
  glacee: [['hp', 170, 0.7], ['ls', 300, 0.7, 2], ['pk', 700, 0.8, -6], ['pk', 2300, 0.9, 5], ['pk', 4300, 1, 6], ['lp', 9500, 0.7]],
  tronconneuse: [['hp', 62, 0.8], ['pk', 88, 1.1, 9], ['pk', 380, 0.8, -4], ['pk', 1020, 1.6, 11], ['pk', 1420, 1.8, 8], ['pk', 3200, 1, 2], ['lp', 5600, 0.8], ['lp', 7000, 0.7]],
  machine: [['hp', 120, 0.9], ['ls', 200, 0.7, 6], ['pk', 900, 2.4, -9], ['pk', 1900, 2, 9], ['pk', 3700, 3, 7], ['lp', 7800, 0.9]],
  douce: [['hp', 90, 0.8], ['ls', 260, 0.7, 5], ['pk', 850, 0.8, 2], ['pk', 2400, 1, 3], ['lp', 4600, 0.75], ['lp', 6000, 0.7]],
  orchestre: [['hp', 90, 0.8], ['ls', 210, 0.7, 7], ['pk', 420, 0.8, -5], ['pk', 1300, 0.8, -4], ['pk', 2900, 1.2, 5], ['lp', 7000, 0.8], ['lp', 9000, 0.7]],
};
export const LCAB = {
  chaude: [['hp', 150, 0.7], ['ls', 420, 0.7, 5], ['pk', 1250, 0.7, -4], ['pk', 2700, 1.2, 3], ['hs', 3200, 0.7, 3], ['lp', 5400, 0.75], ['lp', 6500, 0.7]],
  veloute: [['hp', 140, 0.7], ['pk', 420, 0.8, 6], ['pk', 1100, 0.8, 1], ['pk', 2600, 1, -2], ['lp', 3300, 0.8], ['lp', 5000, 0.7]],
  tranchante: [['hp', 210, 0.7], ['pk', 700, 0.8, -3], ['pk', 1900, 1, 5], ['pk', 3600, 1.2, 5], ['lp', 7600, 0.8]],
  nasale: [['hp', 200, 0.7], ['pk', 980, 1.4, 8], ['pk', 2100, 1.2, 3], ['lp', 5200, 0.8]],
  lointaine: [['hp', 260, 0.7], ['pk', 1500, 0.8, 3], ['pk', 3400, 1, 4], ['lp', 6800, 0.7]],
};

// Pédale wah : bande passante qui suit l'attaque
export function wah(b, lo = 420, hi = 2300) { let e = 0, l = 0, m = 0; for (let i = 0; i < b.length; i++) { const x = b[i], a = Math.abs(x); e += (a - e) * (a > e ? 0.02 : 0.00016); const f = 2 * Math.sin(Math.PI * (lo + (hi - lo) * Math.min(1, e * 3.2)) / SR); m += f * (x - l - 0.28 * m); l += f * m; b[i] = x * 0.35 + m * 1.1; } return b; }
// Écrasement numérique
export function crush(b, bits = 7, hold = 3) { const q = 2 ** (bits - 1); let v = 0; for (let i = 0; i < b.length; i++) { if (i % hold === 0) v = Math.round(b[i] * q) / q; b[i] = b[i] * 0.45 + v * 0.55; } return b; }
export function acoustic(len, notes, seed) {
  const one = s => filt(strings(len, notes, s, { sustain: 6, damp: 0.09, pick: 0.19, release: 0.35, loose: 0.008, detune: 0.0016 }), ['hp', 75], ['pk', 108, 1.6, 5], ['pk', 215, 1.4, 3], ['pk', 700, 0.8, -3], ['pk', 3400, 0.8, 5], ['hs', 7000, 0.7, 3], ['lp', 12000]);
  return [one(seed), one(seed + 31)];
}
export function twang(len, notes, seed) { const b = filt(strings(len, notes, seed, { sustain: 5, damp: 0.08, pick: 0.09, release: 0.25 }), ['hp', 130], ['pk', 2300, 0.9, 6], ['pk', 480, 0.8, -3], ['lp', 8500]); for (let i = 0; i < len; i++) b[i] = Math.tanh(b[i] * 2.6) * 0.6 * (0.78 + 0.22 * Math.sin(TAU * 5.2 * i / SR)); const [l, r] = reverb(b, { size: 0.78, damp: 0.1, pre: 0.004, hp: 400, lp: 4200 }); for (let i = 0; i < len; i++) { l[i] = b[i] + l[i] * 0.9; r[i] = b[i] * 0.9 + r[i] * 0.9; } return [l, r]; }

const saw = (p, w) => { let s = 2 * p - 1; if (p < w) { const x = p / w; s -= x + x - x * x - 1; } else if (p > 1 - w) { const x = (p - 1) / w; s -= x * x + x + x + 1; } return s; };
// Basse de synthèse : deux scies, filtre qui s'ouvre à l'attaque
export function synthBass(len, notes) { const o = new Float32Array(len); let p = 0, q = 0, l = 0, b = 0; for (const n of notes) { const i0 = Math.round(n.t * SR), m = Math.round(n.d * SR), f = midi(n.m) / SR; for (let i = 0; i < m && i0 + i < len; i++) { p = (p + f) % 1; q = (q + f * 1.007) % 1; const e = Math.min(1, i / 80) * Math.min(1, (m - i) / 300), x = (saw(p, f) + saw(q, f * 1.007)) * 0.5, c = 2 * Math.sin(Math.PI * Math.min(3800, 260 + 2600 * Math.exp(-i / SR * 11) * (n.v || 1)) / SR), h = x - l - 0.5 * b; b += c * h; l += c * b; o[i0 + i] += Math.tanh(l * 1.8) * e * 0.7; } } return o; }

// Batterie : corrections apportées aux fûts de base, et percussions propres au morceau
export function season(K, o = {}, root = 40, seed = 1) {
  const R = rng(seed + 77), nz = () => R() * 2 - 1, res = (b, r) => { const n = Math.floor(b.length / r), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; y[i] = b[k] * (1 - f) + (b[k + 1] || 0) * f; } return y; }, env = (b, d) => { for (let i = 0; i < b.length; i++) b[i] *= Math.exp(-i / SR * d); return b; };
  for (const [k, r] of Object.entries(o.pitch || {})) K[k] = K[k].map(b => res(b, r)); for (const [k, d] of Object.entries(o.dry || {})) K[k] = K[k].map(b => env(b, d)); for (const [k, e] of Object.entries(o.eq || {})) K[k] = K[k].map(b => filt(b, ...e)); for (const [k, g] of Object.entries(o.push || {})) K[k] = K[k].map(b => b.map(x => Math.tanh(x * g) / Math.tanh(g) * 0.8));
  const mk = (s, f) => Array.from({ length: 4 }, () => { const b = new Float32Array(Math.round(s * SR)); for (let i = 0; i < b.length; i++) b[i] = f(i / SR); return b; }), part = (f, L) => t => L.reduce((s, [r, a, d]) => s + Math.sin(TAU * f * r * t) * a * Math.exp(-t * d), 0);
  if (o.electro) { let p = 0; K.k = mk(0.5, t => { if (t === 0) p = 0; p += (46 + 190 * Math.exp(-t * 34)) / SR; return Math.tanh(Math.sin(TAU * p) * Math.exp(-t * 7) * 2.2 + nz() * Math.exp(-t * 400) * 0.5) * 0.85; }); const h = biquad('hp', 900), q = biquad('pk', 1900, 1, 6); K.s = mk(0.4, t => Math.tanh(q(h(nz())) * (Math.exp(-t * 14) * 0.7 + Math.exp(-t * 90)) + Math.sin(TAU * 190 * t) * Math.exp(-t * 26) * 0.7) * 0.8); }
  const a = part(612, [[1, 0.8, 5], [1.51, 0.7, 6], [2.36, 0.6, 7], [3.72, 0.5, 9], [5.13, 0.45, 12], [7.4, 0.3, 18]]); K.v = mk(0.9, t => a(t) * 0.34 + nz() * Math.exp(-t * 500) * 0.5); // enclume
  const f = midi(root), w = part(f, [[1, 1, 3.4], [1.5, 0.5, 5], [1.99, 0.35, 6], [2.44, 0.2, 8]]); let lp = 0; K.w = mk(1.4, t => { lp += (nz() - lp) * 0.08; return w(t) * 0.8 + lp * Math.exp(-t * 26) * 1.6; }); // timbale
  const bl = part(midi(root + 12), [[0.5, 0.7, 0.55], [1, 0.8, 0.8], [1.19, 0.7, 1], [1.5, 0.4, 1.3], [2, 0.8, 1.2], [2.52, 0.3, 2], [2.66, 0.25, 2.4], [4.1, 0.3, 3.4], [5.4, 0.15, 5]]); K.z = mk(4.5, t => bl(t) * 0.3 * Math.min(1, t * 700) + nz() * Math.exp(-t * 300) * 0.12); // cloche
  const cp = biquad('bp', 1300, 0.9); K.y = mk(0.3, t => cp(nz()) * (t < 0.033 ? Math.exp(-(t % 0.011) * 260) : Math.exp(-(t - 0.033) * 22)) * 2.2); // claquement
  const sq = (g, t) => Math.sign(Math.sin(TAU * g * t)); const cb = biquad('bp', 900, 1.1); K.j = mk(0.3, t => cb(sq(562, t) + sq(845, t)) * Math.exp(-t * 17) * 0.7); // cloche à vache
  return K;
}

// Ambiances continues (stéréo) ; lv(t) : niveau voulu
export function ambience(len, kind, lv, seed) {
  const R = rng(seed + 900), L = new Float32Array(len), Rr = new Float32Array(len), nz = () => R() * 2 - 1; let a = 0, b = 0, c = 0, d = 0, g = 0, p = 0, q = 0, fl = 0; const K = { l: 0, b: 0 }, J = { l: 0, b: 0 }, svf = (s, x, f, r) => { const k = 2 * Math.sin(Math.PI * f / SR), h = x - s.l - r * s.b; s.b += k * h; s.l += k * s.b; return s; };
  for (let i = 0; i < len; i++) {
    const t = i / SR; if (!(i & 63)) { g += (lv(t) - g) * 0.004; if (kind === 'feu' || kind === 'pluie') fl = 0; } if (g < 1e-4) continue; let l = 0, r = 0;
    if (kind === 'vent') { const f = 420 + 260 * Math.sin(TAU * 0.071 * t) + 180 * Math.sin(TAU * 0.193 * t + 1), e = 0.55 + 0.45 * Math.sin(TAU * 0.11 * t + 2); l = svf(K, nz(), f, 0.16).b * 0.42 * e; r = svf(J, nz(), f * 1.13, 0.16).b * 0.42 * (1.1 - e); }
    else if (kind === 'mer') { const w = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.115 * t), 2); a += (nz() - a) * (0.05 + 0.13 * w); b += (nz() - b) * (0.05 + 0.13 * w); l = a * w * 1.5; r = b * w * 1.5; }
    else if (kind === 'pluie' || kind === 'feu') { const x = nz(); a += (x - a) * 0.3; if (R() < (kind === 'feu' ? 0.00016 : 0.0011)) { c = (0.3 + R() * 0.9) * (kind === 'feu' ? 1.2 : 0.5); d = R(); } c *= kind === 'feu' ? 0.985 : 0.965; q += ((kind === 'feu' ? 0.35 : 0.12) * x - q) * 0.02; const s = (x - a) * (kind === 'feu' ? 0.015 : 0.07) + q * 1.2; l = s + c * nz() * (1 - d); r = s * 0.9 + c * nz() * d; }
    else if (kind === 'usine') { p = (p + 55 / SR) % 1; const w = t * 1.05 % 1, h = Math.exp(-w * 9); a += (nz() - a) * 0.2; l = saw(p, 55 / SR) * 0.05 + a * h * 0.5 + nz() * Math.exp(-((t * 2.1 + 0.5) % 1) * 24) * 0.1; r = -saw(p, 55 / SR) * 0.05 + a * h * 0.35 + nz() * Math.exp(-(t * 2.1 % 1) * 24) * 0.1; }
    else if (kind === 'secteur') { const s = Math.sin(TAU * 50 * t) * 0.10 + Math.sin(TAU * 150 * t) * 0.05 + Math.sin(TAU * 350 * t) * 0.03; if (R() < 0.00005) c = 1; c *= 0.9994; a += (nz() - a) * 0.4; const z = R() < 0.02 ? nz() : 0; l = s + c * (a * 0.3 + z * 0.8); r = s + c * (a * 0.2 - z * 0.8); }
    else if (kind === 'moteur') { const f = 24 + 11 * (0.5 + 0.5 * Math.sin(TAU * 0.16 * t - 1.4)) ** 2; p = (p + f / SR) % 1; const w = (p * 4) % 1, h = Math.exp(-w * 5) * (0.7 + 0.3 * Math.sin(TAU * p)); a += (nz() - a) * 0.12; b += (h * (1 + a * 1.4) - b) * 0.09; d += (b - d) * 0.0006; l = (b - d) * 0.75; r = (b - d) * 0.7; }
    else if (kind === 'espace') { const e = 0.5 + 0.5 * Math.sin(TAU * 0.09 * t); l = svf(K, nz(), 900 + 1400 * e, 0.08).b * 0.12; r = svf(J, nz(), 2300 - 1400 * e, 0.08).b * 0.12; }
    L[i] = l * g; Rr[i] = r * g;
  }
  return [L, Rr];
}

// Voix mélodiques ajoutées à celles de dsp.js
export function solo(len, notes, kind) {
  const out = new Float32Array(len);
  if (kind === 'clavecin') { const a = strings(len, notes.map(n => ({ ...n, d: n.d * 1.6 })), 5, { sustain: 2.4, damp: 0.02, pick: 0.06, release: 0.05, loose: 0.001 }), b = strings(len, notes.map(n => ({ ...n, m: n.m + 12, v: 0.5 })), 6, { sustain: 1.6, damp: 0.02, pick: 0.05, release: 0.05, loose: 0.001 }); for (let i = 0; i < len; i++) out[i] = a[i] + b[i]; return filt(out, ['hp', 220], ['pk', 3000, 0.8, 5]); }
  const O = { cuivres: { at: 0.05, rl: 0.10, n: 3, dt: 0.004, vb: 0.003 }, cordes: { at: 0.09, rl: 0.18, n: 4, dt: 0.006, vb: 0.005 }, soprano: { at: 0.09, rl: 0.2, n: 2, dt: 0.003, vb: 0.011 }, accordeon: { at: 0.03, rl: 0.05, n: 3, dt: 0.0065, vb: 0 }, theremine: { at: 0.09, rl: 0.15, n: 1, dt: 0, vb: 0.012 } }[kind]; let last = null; const ph = [0, 0.3, 0.6, 0.8], K = { l: 0, b: 0 };
  for (const a of notes) { const f1 = midi(a.m), n = Math.round((a.d + O.rl) * SR), i0 = Math.round(a.t * SR), f0 = last && a.t - last.e < 0.05 ? last.f : f1, gl = kind === 'theremine' ? 0.11 : 0.05; last = { f: f1, e: a.t + a.d };
    for (let i = 0; i < n && i0 + i < len; i++) { const t = i / SR, k = Math.min(1, t / gl), f = (f0 + (f1 - f0) * k * k * (3 - 2 * k)) * (1 + Math.sin(TAU * 5.5 * t) * O.vb * Math.min(1, Math.max(0, (t - 0.15) / 0.3))), e = (a.v || 1) * Math.min(1, t / O.at) * (t > a.d ? Math.max(0, 1 - (t - a.d) / O.rl) : 1); let s = 0;
      for (let q = 0; q < O.n; q++) { const w = f * (1 + (q - (O.n - 1) / 2) * O.dt) / SR; ph[q] = (ph[q] + w) % 1; s += kind === 'theremine' ? Math.sin(TAU * ph[q]) + 0.25 * Math.sin(TAU * 2 * ph[q]) : saw(ph[q], w); } s /= Math.sqrt(O.n);
      if (kind === 'cuivres') { const c = 2 * Math.sin(Math.PI * Math.min(5200, f * (1.4 + 5.5 * e * (0.7 + 0.6 * Math.exp(-t * 9)))) / SR), h = s - K.l - 0.9 * K.b; K.b += c * h; K.l += c * K.b; s = K.l * 1.3; }
      out[i0 + i] += s * e * 0.5; } }
  if (kind === 'cordes') filt(out, ['hp', 180], ['pk', 500, 1, 3], ['pk', 2700, 1, 4], ['lp', 5200]); else if (kind === 'cuivres') filt(out, ['hp', 110], ['pk', 600, 1, 3]); else if (kind === 'accordeon') filt(out, ['hp', 200], ['pk', 850, 1.2, 5], ['pk', 2400, 1.2, 4], ['lp', 5600]);
  else if (kind === 'soprano') { const s = out.slice(), F = [[760, 6, 1], [1260, 8, 0.8], [2800, 9, 0.4], [3600, 9, 0.22]].map(([f, q, a]) => [biquad('bp', f, q), a]); for (let i = 0; i < len; i++) { let y = s[i] * 0.03; for (const [q, a] of F) y += q(s[i]) * a; out[i] = y * 2.2; } }
  return out;
}
export const SOLO = new Set(['clavecin', 'cuivres', 'cordes', 'soprano', 'accordeon', 'theremine']);
