// Règles : jugement, série, multiplicateur, jauge du public, Fureur. Aucune dépendance au rendu.
import { DIFFS } from './chart.js';
export class Game {
  constructor(notes, di, { bot = false, nofail = false, on = {}, lanes = 4 } = {}) {
    this.notes = notes.map(n => ({ ...n, st: 0, done: false })); this.D = DIFFS[di]; this.di = di; this.bot = bot; this.nofail = nofail || di === 0; this.on = on; this.down = Array(lanes).fill(0); this.held = Array(lanes).fill(null); this.score = 0; this.streak = 0; this.best = 0; this.meter = 0.62; this.energy = 0; this.fury = false; this.perfect = 0; this.good = 0; this.miss = 0; this.ptr = 0; this.failed = false; this.spLost = new Set(); this.spN = {}; for (const n of notes) if (n.sp) this.spN[n.sp] = (this.spN[n.sp] || 0) + 1;
    this.base = this.notes.reduce((s, n) => s + 50 + (n.d ? Math.round(n.d * 60) : 0), 0) || 1; this.lanes = this.down.map((_, l) => this.notes.filter(n => n.l === l)); this.lp = Array(lanes).fill(0); this.t = -9; this.log = [];
  }
  get mult() { return Math.min(4, 1 + Math.floor(this.streak / 10)) * (this.fury ? 2 : 1); }
  get stars() { const r = this.score / this.base; return [0.5, 1.2, 2.0, 2.8, 3.6].filter(x => r >= x).length; }
  get acc() { const n = this.perfect + this.good + this.miss; return n ? (this.perfect + this.good * 0.7) / n : 0; }
  press(l, t, auto) {
    if (this.failed || (this.bot && !auto)) return; this.down[l] = 1; const L = this.lanes[l], w = this.D.win; let b = null; for (let i = this.lp[l]; i < L.length; i++) { const n = L[i]; if (n.t - t > w) break; if (n.st) continue; if (t - n.t <= w) { b = n; break; } }
    if (!b) { const nx = L.find((n, i) => i >= this.lp[l] && !n.st && n.t > t); if (this.di >= 2 && t > 0 && !this.held[l] && (!nx || nx.t - t > 0.28)) { this.break(); this.meter = Math.max(0, this.meter - 0.012); this.on.ghost?.(l); } return; }
    const e = Math.abs(b.t - t), pf = e < 0.047; b.st = 1; this.streak++; if (this.mult > 7) this.x8 = (this.x8 || 0) + 1; this.best = Math.max(this.best, this.streak); pf ? this.perfect++ : this.good++; this.log.push([b.t, pf ? 2 : 1, t - b.t]); const pts = (pf ? 50 : 35) * this.mult; this.score += pts; this.meter = Math.min(1, this.meter + (this.fury ? 0.03 : 0.013)); if (b.d) { this.held[l] = b; b.hs = t; } else b.done = true;
    if (b.sp && !this.spLost.has(b.sp)) { if (--this.spN[b.sp] === 0) { this.energy = Math.min(1, this.energy + 0.28); this.on.phrase?.(); } } this.on.hit?.(l, pf, b, t - b.t, true); if (this.streak === 25 || this.streak % 50 === 0) this.on.streak?.(this.streak);
  }
  release(l, t) { this.down[l] = 0; const h = this.held[l]; if (h) { this.held[l] = null; h.done = true; if (h.t + h.d - t > 0.18) { h.st = 2; this.on.drop?.(l); } } }
  break() { if (this.streak >= 10) this.on.broke?.(this.streak); this.streak = 0; }
  activate() { if (this.fury || this.energy < 0.5 || this.failed) return false; this.fury = true; this.furies = (this.furies || 0) + 1; this.on.fury?.(true); return true; }
  update(t, dt) {
    if (this.failed) return; this.t = t; if (this.bot) this.auto(t);
    for (let l = 0; l < 4; l++) { const L = this.lanes[l]; while (this.lp[l] < L.length) { const n = L[this.lp[l]]; if (!n.st && t - n.t > this.D.win) { n.st = 2; this.miss++; this.log.push([n.t, 0, null]); this.break(); this.meter -= [0.02, 0.03, 0.034, 0.036][this.di]; if (n.sp && !this.spLost.has(n.sp)) this.spLost.add(n.sp); this.on.miss?.(l); } if (n.st) this.lp[l]++; else break; }
      const h = this.held[l]; if (h) { const e = Math.min(t, h.t + h.d); if (e > h.hs) { this.score += (e - h.hs) * 60 * this.mult; h.hs = e; } if (t >= h.t + h.d) { h.done = true; this.held[l] = null; } } }
    this.tail(dt);
  }
  // Fureur et humeur du public, communes aux deux façons de jouer
  tail(dt) {
    if (this.fury) { this.energy -= dt / 16; if (this.energy <= 0) { this.energy = 0; this.fury = false; this.on.fury?.(false); } }
    if (this.meter < 0.08) this.low = true; if (this.meter <= 0) { this.meter = 0; if (!this.nofail && !this.bot) { this.failed = true; this.on.fail?.(); } }
  }
  auto(t) { for (let l = 0; l < 4; l++) { const h = this.held[l]; if (this.down[l] && !h && t > (this.bu?.[l] ?? 0)) this.down[l] = 0; const n = this.lanes[l].find((n, i) => i >= this.lp[l] && !n.st); if (n && t >= n.t - 0.004) { this.press(l, n.t, true); (this.bu ||= [])[l] = t + 0.07; } } if (this.energy >= 0.75) this.activate(); }
}
