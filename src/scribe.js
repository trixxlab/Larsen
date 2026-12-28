// Écrire sa partition en jouant : chaque frappe devient une note, la grille du morceau fait le ménage ensuite (analyse.js, transcribe).
import { Game } from './game.js';
export class Scribe extends Game {
  constructor(lanes, on) { super([], 0, { lanes, nofail: true, on }); this.g5 = lanes === 5; this.rec = []; this.live = Array(lanes).fill(null); this.meter = 1; }
  get stars() { return 0; } get mult() { return 1; }
  add(l, t) { const n = { t, l, d: 0, p: l, id: this.rec.length, st: 1, done: true }; this.live[l] = n; this.rec.push(n); return n; }
  close(l, t) { const n = this.live[l]; if (n) { n.d = Math.max(0, t - n.t); this.live[l] = null; this.held[l] = null; } }
  press(l, t) { this.down[l] = 1; if (this.g5 || t < 0) return; this.close(l, t); this.note([l], t); }
  release(l, t) { this.down[l] = 0; this.close(l, t); }
  strum(t) { this.on.strum?.(); if (t < 0) return; const f = this.down.map((d, l) => (d ? l : -1)).filter(l => l >= 0); for (let l = 0; l < this.down.length; l++) this.close(l, t); if (f.length) this.note(f, t); }
  note(f, t) { f.forEach((l, k) => { const n = this.add(l, t); this.on.hit?.(l, true, n, 0, k === 0); }); this.streak = this.rec.length; this.score = this.rec.length; }
  update(t) { this.t = t; for (let l = 0; l < this.live.length; l++) { const n = this.live[l]; this.held[l] = n && t - n.t > 0.3 ? n : null; } }
  // après une pause, le son reprend un peu plus tôt : ce passage est à refaire
  rewind(t) { this.rec = this.rec.filter(n => n.t < t); for (const n of this.rec) if (n.t + n.d > t || this.live[n.l] === n) n.d = t - n.t; this.down.fill(0); this.live.fill(null); this.held.fill(null); this.score = this.streak = this.rec.length; }
  activate() { return false; }
}
