// Briques de traitement du signal : filtres, corde pincée, ampli, réverbération, batterie.
export const SR = 44100;
const TAU = Math.PI * 2;

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function biquad(type, f, q = 0.707, db = 0, sr = SR) {
  const w = TAU * Math.min(f, sr * 0.49) / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = Math.pow(10, db / 40);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else { const r = 2 * Math.sqrt(A) * al, m = type === 'ls' ? 1 : -1;
    b0 = A * ((A + 1) - m * (A - 1) * c + r); b1 = m * 2 * A * ((A - 1) - m * (A + 1) * c); b2 = A * ((A + 1) - m * (A - 1) * c - r);
    a0 = (A + 1) + m * (A - 1) * c + r; a1 = -m * 2 * ((A - 1) + m * (A + 1) * c); a2 = (A + 1) + m * (A - 1) * c - r; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = Math.abs(y) < 1e-20 ? 0 : y; return y; };
}
export function filt(buf, ...specs) {
  for (const s of specs) { const f = biquad(...s); for (let i = 0; i < buf.length; i++) buf[i] = f(buf[i]); }
  return buf;
}
export const midi = m => 440 * Math.pow(2, (m - 69) / 12);

// Corde pincée (Karplus-Strong) à hauteur variable. notes : {t,d,m,v,mute,vib,from,leg}
export function strings(len, notes, seed, o = {}) {
  const out = new Float32Array(len), R = rng(seed), N = 2048, line = new Float32Array(N);
  for (let n = 0; n < notes.length; n++) {
    const a = notes[n], i0 = Math.max(0, Math.round((a.t + (R() - 0.5) * (o.loose ?? 0.004)) * SR));
    const f1 = midi(a.m) * (1 + (R() - 0.5) * (o.detune ?? 0.002)), f0 = a.from != null ? midi(a.from) : f1;
    const rel = o.release ?? 0.018, dur = Math.round((a.d + rel) * SR), hold = Math.round(a.d * SR);
    const bright = a.mute ? 0.40 : (o.damp ?? 0.16), g = a.mute ? Math.pow(0.001, 1 / (f1 * 0.42)) : Math.pow(0.001, 1 / (f1 * (o.sustain ?? 7)));
    const rg = Math.pow(0.001, 1 / (f1 * 0.03));
    line.fill(0);
    const L0 = SR / f0, P = Math.floor(L0), pick = Math.max(2, Math.floor(L0 * (o.pick ?? 0.14)));
    let lp = 0; const ex = new Float32Array(P), soft = a.leg ? 0.32 : (a.mute ? 0.55 : 0.75);
    for (let i = 0; i < P; i++) { lp += ((R() * 2 - 1) - lp) * soft; ex[i] = lp; }
    let mean = 0; for (let i = 0; i < P; i++) mean += ex[i] / P;
    for (let i = 0; i < P; i++) line[i] = (ex[i] - mean - (ex[(i - pick + P) % P] - mean) * 0.9) * a.v * (a.leg ? 0.75 : 1);
    let w = P, y1 = 0, dc = 0;
    for (let i = 0; i < dur; i++) {
      const j = i0 + i; if (j >= len) break;
      const ts = i / SR; let f = f1;
      if (a.from != null) { const gl = a.glide ?? 0.07, k = Math.min(1, ts / gl); f = f0 + (f1 - f0) * k * k * (3 - 2 * k); }
      if (a.vib) f *= 1 + Math.sin(TAU * 5.7 * ts) * 0.0095 * a.vib * Math.min(1, Math.max(0, (ts - 0.12) / 0.25));
      const D = SR / f - bright; const rp = w - D, ip = Math.floor(rp), fr = rp - ip;
      const x = line[(ip + N * 4) % N] * (1 - fr) + line[(ip + 1 + N * 4) % N] * fr;
      const y = ((1 - bright) * x + bright * y1) * (i < hold ? g : rg); y1 = x;
      dc += (y - dc) * 0.0008; line[w % N] = y - dc; w++;
      out[j] += x * Math.min(1, i / 24) * (i < hold ? 1 : 1 - (i - hold) / (dur - hold));
    }
  }
  return out;
}

// Suréchantillonnage x4 par filtre à sinus cardinal fenêtré
const TAPS = 64, FIR = (() => { const h = new Float64Array(TAPS); let s = 0; for (let i = 0; i < TAPS; i++) { const x = i - (TAPS - 1) / 2, c = 0.225; h[i] = Math.sin(TAU * c * x / 2) / (Math.PI * x) * (0.42 - 0.5 * Math.cos(TAU * i / (TAPS - 1)) + 0.08 * Math.cos(2 * TAU * i / (TAPS - 1))); s += h[i]; } for (let i = 0; i < TAPS; i++) h[i] /= s; return h; })();
export function oversampled(buf, fn) {
  const n = buf.length, out = new Float32Array(n), hist = new Float64Array(TAPS); let hp = 0; const Q = TAPS / 4, inp = new Float64Array(Q); let ip = 0;
  for (let i = 0; i < n; i++) {
    ip = (ip + 1) % Q; inp[ip] = buf[i];
    for (let k = 0; k < 4; k++) { let s = 0; for (let q = 0; q < Q; q++) s += inp[(ip - q + Q) % Q] * FIR[q * 4 + k]; hp = (hp + 1) % TAPS; hist[hp] = fn(s * 4); }
    let y = 0; for (let q = 0; q < TAPS; q++) y += hist[(hp - q + TAPS) % TAPS] * FIR[q];
    out[i] = y;
  }
  return out;
}

const cab = [['hp', 68, 0.8], ['ls', 230, 0.7, 9], ['pk', 125, 1.0, 5], ['pk', 480, 0.9, -3], ['pk', 1150, 0.7, -7], ['pk', 2700, 1.2, 3], ['hs', 3000, 0.7, 4], ['pk', 4200, 3, -3], ['lp', 6000, 0.8], ['lp', 8200, 0.7]];
export function amp(di, { gain = 60, tight = 95, mid = 3, level = 1, cabinet = cab, g2 = 5.5, bias = 0.18 } = {}) {
  filt(di, ['hp', tight, 0.7], ['pk', 760, 0.7, mid], ['lp', 7200, 0.7]);
  const s = SR * 4, h1 = biquad('hp', 45, 0.7, 0, s), l1 = biquad('lp', 5200, 0.6, 0, s), h2 = biquad('hp', 90, 0.7, 0, s), l2 = biquad('lp', 9000, 0.7, 0, s);
  const o = oversampled(di, x => { let y = Math.tanh(x * gain + bias) - Math.tanh(bias); y = l1(h1(y)); y = Math.tanh(y * g2 - 0.12) + 0.119; return l2(h2(y)); });
  filt(o, ...cabinet);
  const e = Math.round(SR * 0.00062); for (let i = o.length - 1; i > e; i--) o[i] = (o[i] + o[i - e] * 0.22) * level;
  return o;
}
export function clean(di, level = 1) {
  filt(di, ['hp', 110], ['pk', 2600, 0.8, 5], ['pk', 400, 1, -3], ['lp', 7500]);
  const n = di.length, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) for (const [o, ph] of [[L, 0], [R, 1.9]]) { const d = SR * (0.011 + 0.0028 * Math.sin(TAU * 0.7 * i / SR + ph)), p = i - d, ip = Math.floor(p), f = p - ip; const w = ip > 0 ? di[ip] * (1 - f) + di[ip + 1] * f : 0; o[i] = Math.tanh((di[i] * 0.75 + w * 0.7) * 1.6) * level; }
  return [L, R];
}

// Réverbération Freeverb, stéréo
export function reverb(inp, { size = 0.84, damp = 0.35, pre = 0.02, hp = 250, lp = 6500 } = {}) {
  const n = inp.length, L = new Float32Array(n), R = new Float32Array(n), src = new Float32Array(n), pd = Math.round(pre * SR);
  for (let i = pd; i < n; i++) src[i] = inp[i - pd]; filt(src, ['hp', hp], ['lp', lp]);
  [[L, 0], [R, 23]].forEach(([o, sp]) => {
    for (const d of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) { const D = d + sp, b = new Float32Array(D); let p = 0, s = 0; for (let i = 0; i < n; i++) { const y = b[p]; s = y * (1 - damp) + s * damp; b[p] = src[i] * 0.12 + s * size; if (++p === D) p = 0; o[i] += y; } }
    for (const d of [556, 441, 341, 225]) { const D = d + sp, b = new Float32Array(D); let p = 0; for (let i = 0; i < n; i++) { const y = b[p], x = o[i]; b[p] = x + y * 0.5; if (++p === D) p = 0; o[i] = y - x; } }
  });
  return [L, R];
}
export function echo(buf, time, fb = 0.35, mix = 0.3) {
  const n = buf.length, d = Math.round(time * SR), w = new Float32Array(n), f = biquad('lp', 3200), h = biquad('hp', 300);
  for (let i = d; i < n; i++) w[i] = h(f(buf[i - d] + w[i - d] * fb));
  for (let i = 0; i < n; i++) w[i] *= mix; return w;
}

// --- Batterie : chaque fût est synthétisé une fois en quelques variantes ---
export function drumKit(seed, big = 0) {
  const R = rng(seed), nz = () => R() * 2 - 1, mk = (s, f) => { const b = new Float32Array(Math.round(s * SR)); for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i); return b; };
  const sweep = (f0, f1, k) => { let p = 0; return t => { p += (f1 + (f0 - f1) * Math.exp(-t * k)) / SR; return Math.sin(TAU * p); }; };
  const metal = (n, lo, hi, dk) => { const ps = Array.from({ length: n }, () => [lo * Math.pow(hi / lo, R()), R() * TAU, dk * (0.5 + R()), 0.4 + R()]); return t => { let s = 0; for (const [f, p, d, a] of ps) s += Math.sin(TAU * f * t + p) * Math.exp(-t * d) * a; return s / Math.sqrt(n); }; };
  const V = 4, vars = f => Array.from({ length: V }, f), K = {};
  K.k = vars(() => { const s = sweep(210, 50, 46), c = sweep(5200, 1600, 260); const b = mk(0.36, t => s(t) * Math.exp(-t * (13 - big * 4)) * 1.15 + c(t) * Math.exp(-t * 210) * 0.62 + nz() * Math.exp(-t * 330) * 0.6); filt(b, ['pk', 330, 0.9, -9], ['pk', 62, 1.2, 4], ['pk', 4200, 1.1, 5], ['lp', 11000]); return b.map(x => Math.tanh(x * 1.5) * 0.8); });
  K.s = vars(() => { const a = sweep(260, 188, 60), b2 = sweep(420, 335, 70), n1 = biquad('hp', 1500), n2 = biquad('pk', 5200, 0.8, 5), n3 = biquad('bp', 900, 0.8); const dk = 15 - big * 5;
    const b = mk(0.55, t => { const n = nz(); return a(t) * Math.exp(-t * 21) * 0.95 + b2(t) * Math.exp(-t * 28) * 0.45 + n2(n1(n)) * (Math.exp(-t * dk) * 0.42 + Math.exp(-t * 130) * 0.6) + n3(n) * Math.exp(-t * 26) * 0.8; }); filt(b, ['hp', 110], ['pk', 200, 1.2, 3], ['pk', 480, 1, -4], ['lp', 13000]); return b.map(x => Math.tanh(x * 1.9) * 0.74); });
  const tom = f => vars(() => { const a = sweep(f * 1.7, f, 24), n1 = biquad('bp', 3200, 0.6); const b = mk(0.7, t => a(t) * Math.exp(-t * 7.5) + n1(nz()) * Math.exp(-t * 90) * 0.9); filt(b, ['pk', 420, 1, -6]); return b.map(x => Math.tanh(x * 1.5) * 0.75); });
  K.a = tom(172); K.b = tom(124); K.f = tom(84);
  const cym = (len, dk, hp, n, lo, hi, md, na, ma) => vars(() => { const m = metal(n, lo, hi, md), h1 = biquad('hp', hp), h2 = biquad('hp', hp * 0.8), p = biquad('pk', 9000, 0.7, 3); return mk(len, t => { const at = Math.min(1, t * 900); return p(h2(h1(nz()))) * (Math.exp(-t * dk) * na + Math.exp(-t * dk * 7) * na * 0.9) * at + m(t) * ma * at; }); });
  K.h = cym(0.12, 46, 6500, 14, 5200, 13000, 60, 0.36, 0.16); K.o = cym(0.7, 7.5, 5600, 18, 4300, 13000, 9, 0.30, 0.16);
  K.c = cym(2.4, 2.3, 3000, 46, 1900, 12500, 2.4, 0.42, 0.26); K.x = cym(1.5, 4.2, 1900, 34, 1100, 8200, 6, 0.55, 0.30);
  K.r = cym(1.2, 5.5, 6000, 22, 2600, 11000, 4.2, 0.10, 0.27); K.i = vars(() => { const m = metal(5, 1900, 2700, 70); return mk(0.09, t => m(t) * 0.9 + nz() * Math.exp(-t * 420) * 0.4); });
  return K;
}

// Accords tenus : 'choir' (voyelles), 'organ' (tirettes), 'saw' (nappe)
export function pad(len, chords, kind) {
  const L = new Float32Array(len), R = new Float32Array(len), G = rng(77);
  for (const { t, d, ms, v = 1 } of chords) for (const m of ms) {
    const f = midi(m), i0 = Math.round(t * SR), at = kind === 'organ' ? 0.02 : kind === 'arp' ? 0.003 : kind === 'cuivres' ? 0.06 : kind === 'cordes' ? 0.2 : 0.12, rl = kind === 'arp' ? 0.09 : kind === 'cordes' ? 0.45 : 0.25, n = Math.round((d + rl) * SR);
    const vo = kind === 'organ' ? [[1, 0.8], [0.5, 0.7], [2, 0.6], [3, 0.35], [4, 0.4], [6, 0.18], [8, 0.2]].map(([r, a]) => [f * r, a, G(), G()]) : [-0.006, 0, 0.0065].map(dt => [f * (1 + dt), 0.5, G(), G()]);
    for (let i = 0; i < n; i++) { const j = i0 + i; if (j >= len) break; const ts = i / SR; const e = v * Math.min(1, ts / at) * (ts > d ? Math.max(0, 1 - (ts - d) / rl) : 1) * (kind === 'arp' ? Math.exp(-ts * 7) : 1); let l = 0, r = 0;
      for (const q of vo) { const df = q[0] / SR * (1 + 0.003 * Math.sin(TAU * 5.1 * ts + q[2] * 6)); q[2] = (q[2] + df) % 1; q[3] = (q[3] + df * 1.0011) % 1; if (kind === 'organ') { l += Math.sin(TAU * q[2]) * q[1]; r += Math.sin(TAU * q[3]) * q[1]; } else { const bl = (p, w) => { let s = 2 * p - 1; if (p < w) { const x = p / w; s -= x + x - x * x - 1; } else if (p > 1 - w) { const x = (p - 1) / w; s -= x * x + x + x + 1; } return s; }; l += bl(q[2], df) * q[1]; r += bl(q[3], df) * q[1]; } }
      L[j] += l * e; R[j] += r * e; }
  }
  for (const b of [L, R]) {
    if (kind === 'choir') { const src = b.slice(), F = [[650, 7, 1], [1080, 8, 0.6], [2650, 9, 0.28], [3300, 9, 0.18]].map(([f, q, a]) => [biquad('bp', f, q), a]); const lo = biquad('lp', 420); for (let i = 0; i < b.length; i++) { let s = lo(src[i]) * 0.16; for (const [q, a] of F) s += q(src[i]) * a; b[i] = s * 1.5; } }
    else if (kind === 'organ') { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * 0.5) * 0.6; filt(b, ['hp', 90], ['lp', 5200]); }
    else if (kind === 'cordes') filt(b, ['hp', 170], ['pk', 420, 1, 3], ['pk', 2600, 0.9, 4], ['lp', 4800]);
    else if (kind === 'cuivres') filt(b, ['hp', 120], ['pk', 520, 1, 5], ['pk', 1250, 1, 3], ['lp', 3000]);
    else filt(b, ['hp', 220], ['lp', kind === 'arp' ? 5200 : 2600]);
  }
  return [L, R];
}

// Instruments mélodiques d'accompagnement : 'flute', 'fiddle' (vielle), 'synth', 'bell'. notes : {t,d,m,v}
export function voice(len, notes, kind) {
  const out = new Float32Array(len), R = rng(91); let ph = 0, ph2 = 0, last = null;
  for (const a of notes) {
    const f1 = midi(a.m), i0 = Math.round(a.t * SR), rl = kind === 'bell' ? 1.6 : kind === 'synth' ? 0.06 : 0.09, n = Math.round((a.d + rl) * SR), leg = last && a.t - last.e < 0.04 && kind !== 'bell' ? midi(last.m) : f1; last = { m: a.m, e: a.t + a.d };
    if (kind === 'bell') { const Q = [[1, 1, 1.6], [2.0, 0.6, 2.6], [2.76, 0.45, 3.4], [5.4, 0.3, 6], [8.9, 0.15, 11]]; for (let i = 0; i < n && i0 + i < len; i++) { const ts = i / SR; let s = 0; for (const [r, g, d] of Q) s += Math.sin(TAU * f1 * r * ts) * g * Math.exp(-ts * d); out[i0 + i] += s * a.v * Math.min(1, i / 60) * 0.5; } continue; }
    const nz = biquad('bp', f1 * 2, 1.2), at = kind === 'flute' ? 0.045 : kind === 'fiddle' ? 0.035 : 0.006; ph = R(); ph2 = R();
    for (let i = 0; i < n && i0 + i < len; i++) { const ts = i / SR, gl = Math.min(1, ts / 0.045), vb = Math.min(1, Math.max(0, (ts - 0.16) / 0.3)), f = (leg + (f1 - leg) * gl * gl * (3 - 2 * gl)) * (1 + Math.sin(TAU * 5.4 * ts) * (kind === 'fiddle' ? 0.0075 : 0.0045) * vb), df = f / SR; ph = (ph + df) % 1; ph2 = (ph2 + df * 1.004) % 1;
      const e = a.v * Math.min(1, ts / at) * (ts > a.d ? Math.max(0, 1 - (ts - a.d) / rl) : 1) * (0.85 + 0.15 * Math.exp(-ts * 5)); let s;
      if (kind === 'flute') s = Math.sin(TAU * ph) + 0.38 * Math.sin(TAU * 2 * ph) + 0.16 * Math.sin(TAU * 3 * ph) + 0.05 * Math.sin(TAU * 4 * ph) + nz(R() * 2 - 1) * (0.22 + 1.2 * Math.exp(-ts * 38));
      else { const bl = p => { let x = 2 * p - 1; if (p < df) { const q = p / df; x -= q + q - q * q - 1; } else if (p > 1 - df) { const q = (p - 1) / df; x -= q * q + q + q + 1; } return x; }; s = kind === 'fiddle' ? bl(ph) * 0.8 + bl(ph2) * 0.35 + (R() - 0.5) * 0.9 * Math.exp(-ts * 30) : (bl(ph) + bl(ph2) + (ph < 0.5 ? 0.7 : -0.7)) * 0.6; }
      out[i0 + i] += s * e * 0.5; }
  }
  if (kind === 'fiddle') filt(out, ['hp', 190], ['pk', 460, 1.6, 5], ['pk', 1250, 1.4, 4], ['pk', 2900, 1.2, 5], ['lp', 6200]); else if (kind === 'flute') filt(out, ['hp', 240], ['lp', 7000]); else if (kind === 'synth') filt(out, ['hp', 200], ['pk', 1800, 0.8, 4], ['lp', 6500]);
  return out;
}
