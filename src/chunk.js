// Une tranche du morceau, écoutée à part : de quoi répartir le travail sur plusieurs cœurs sans changer le résultat.
import { hear, pitchgram, rest, HOP, BANDS as B, CH as C, PB } from './ears.js'; import { guitarist } from './net.js';
export const BLOC = 400, MARGE = 106, ZONES = [[0, 6], [6, 20], [20, 44], [44, 60], [60, 72]];
export class Chunk {
  // L, R : échantillons à partir de l'image off ; on rend les images from à to d'un morceau de all images
  constructor({ L, R, g, off, from, to, all, light, gpu }) { Object.assign(this, { L, R, g, off, from, to, all, light, gpu }); } // light : le rythme seul, sans la guitare
  async listen(onP = () => {}) {
    const { L, R, g, off, from, to, all, light, gpu } = this, n = to - from, H = await hear(L, R, p => onP(p * (light ? 1 : 0.28), 0), g), N = light ? { on: new Float32Array(n), hold: new Float32Array(n), chord: new Float32Array(n) } : await guitarist(H, p => onP(0.28 + p * 0.44, 1), rest, { from, to, off, all, gpu }), X = H.X;
    const flux = ZONES.map(() => new Float32Array(n)), nrg = new Float32Array(n);
    for (let f = from; f < to; f++) { const o = (f - off) * C * B, p = o - 2 * C * B; let e = 0; ZONES.forEach(([a, z], i) => { let s = 0; for (let b = a; b < z; b++) { if (f > 1) s += Math.max(0, X[o + b] - X[p + b]); e += X[o + B + b]; } flux[i][f - from] = s / (z - a); }); nrg[f - from] = e / B; }
    if (light) { this.L = this.R = null; return { ...N, flux, nrg }; }
    // Complément stéréo pour les guitares panoramiquées. Les mêmes trames servent au réentraînement.
    const extra = Array.from({length: 6}, () => new Float32Array(n));
    for (let f = from; f < to; f++) {
      const row = (f - off) * C * B, i = f - from;
      for (let zone = 0; zone < 3; zone++) {
        const a = [1, 10, 32][zone], z = [10, 32, 63][zone];
        let energy = 0, delta = 0;
        for (let b = a; b < z; b++) {
          const j = row + 2 * B + b;
          energy += X[j + B];
          if (f > 1) delta += Math.max(0, X[j] - X[j - 2 * C * B]);
        }
        extra[zone][i] = energy / (z - a);
        extra[zone+3][i] = delta / (z - a);
      }
    }
    this.Q = (await pitchgram(L, R, p => onP(0.72 + p * 0.28, 2), g)).X; this.L = this.R = null; return { ...N, flux, nrg, extra };
  }
  // empreinte de hauteur de chaque fenêtre [début, fin[ en images du morceau
  prints(l) { const out = new Float32Array(l.length * 2 * PB); l.forEach(([a, z], i) => { for (let f = a; f < z; f++) { const o = (f - this.off) * 2 * PB; for (let b = 0; b < 2 * PB; b++) out[i * 2 * PB + b] += (this.Q[o + b] || 0) / (z - a); } }); return out; }
}
export function split(L, R, parts) {
  const all = Math.floor(L.length / HOP), size = Math.max(1, Math.ceil(all / BLOC / parts)) * BLOC, out = []; for (let a = 0; a < all; a += size) { const to = Math.min(all, a + size), off = Math.max(0, a - MARGE), end = Math.min(all, to + MARGE); out.push({ from: a, to, off, all, s0: off * HOP, s1: end === all ? L.length : end * HOP }); } return out;
}
