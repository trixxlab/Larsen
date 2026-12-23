// Mode guitare : on tient les frettes, on gratte. Aucune dépendance au rendu.
//  - note seule : la frette la plus haute tenue doit être la bonne (les plus basses peuvent rester posées)
//  - accord : exactement les bonnes frettes
//  - note liée : si la précédente est réussie, changer de frette suffit
//  - roulement : on tient la frette et on gratte librement, chaque coup fait sonner les notes qui suivent
// Pensé pour une seule touche de grattage : les coups en attente se cumulent, un doigt parti trop tôt ou arrivé trop tard ne casse rien,
// relever la touche rattrape une note due dans une rafale, et le jugement se recale sur le geste du joueur.
import { Game } from './game.js'; import { HOLD } from './jouable.js';
export const WIN = [0.125, 0.11, 0.098, 0.088], LATE = 0.085, EARLY = 0.07; // LATE : la frette arrive après le coup ; EARLY : le doigt est déjà parti vers la suivante
const FAST = 0.175; // écart sous lequel un passage est traité comme une rafale
export class GuitarGame extends Game {
  constructor(notes, di, o) {
    super(notes, di, { ...o, lanes: 5 }); this.w = WIN[di]; this.ev = []; let g = null; for (const n of this.notes) { if (!g || n.t - g.t > 0.004) this.ev.push((g = { t: n.t, n: [], m: 0, h: !!n.h, d: 0, sp: n.sp, r: n.r || 0 })); g.n.push(n); g.m |= 1 << n.l; g.d = Math.max(g.d, n.d); }
    this.i = 0; this.f = 0; this.chain = false; this.pend = []; this.lifted = 0; this.lastTap = -9; this.sus = null; this.spN = {}; for (const e of this.ev) if (e.sp) this.spN[e.sp] = (this.spN[e.sp] || 0) + 1;
    this.hist = [[0, -9]]; this.shift = 0; this.ns = 0; this.lastHit = -9; this.lastFast = -9; this.spin = null; this.updown = o.updown !== false; this.souple = o.souple !== false; this.ev.forEach((e, i) => { const a = this.ev[i - 1], z = this.ev[i + 1]; e.fast = Math.min(a ? e.t - a.t : 9, z ? z.t - e.t : 9) < FAST; });
  }
  fit(f, m) { return m & (m - 1) ? f === m : f > 0 && f >= m && f < m * 2; }
  fits(m) { return this.fit(this.f, m); }
  // la frette était encore bonne juste avant le coup, dans une rafale : le doigt avait simplement pris de l'avance
  was(e, t) { if (!e.fast) return false; const H = this.hist; for (let i = H.length - 2; i >= 0; i--) { const end = H[i + 1][1]; if (t - end > EARLY) return false; if (end > e.t - this.w && this.fit(H[i][0], e.m)) return true; } return false; }
  fret(t) { const H = this.hist; H.push([this.f, t]); if (H.length > 12) H.shift(); }
  press(l, t) { if (this.failed || this.bot) return; this.down[l] = 1; this.f |= 1 << l; this.fret(t - this.shift); this.changed(t - this.shift); }
  release(l, t) { if (this.bot) return; this.down[l] = 0; this.f &= ~(1 << l); this.fret(t - this.shift); if (this.failed) return; this.changed(t - this.shift); }
  changed(t) {
    const s = this.sus; if (s && !this.fits(s.m)) this.drop(t);
    while (this.pend.length && t - this.pend[0] <= LATE) { const p = this.pend[0], e = this.find(p, false); if (!e) break; this.pend.shift(); this.hitEv(e, p); }
    this.link(t);
  }
  // note liée : jouée par le seul mouvement des doigts
  link(t) { const e = this.ev[this.i]; if (e && e.h && this.chain && Math.abs(e.t - t) <= this.w && this.fits(e.m)) { this.lastTap = t; this.tapT = e.t; this.hitEv(e, t, true); return true; } return false; }
  find(t, any, back) { for (let k = this.i; k < this.ev.length; k++) { const e = this.ev[k]; if (e.t - t > this.w) return null; if (Math.abs(e.t - t) <= this.w && (any || this.fits(e.m) || (back && this.was(e, t)))) return e; } return null; }
  strum(ts) {
    if (this.failed || this.bot) return; const t = ts - this.shift; this.on.strum?.();
    if (this.spin && t < this.spin.end + 0.14) { this.spin.last = t; return; } // dans un roulement, chaque coup relance le son ; un coup de trop à la fin ne coûte rien
    const e = this.find(t, false, true);
    if (t - this.lastTap < 0.1 && (!e || Math.abs(this.tapT - t) <= Math.abs(e.t - t))) return; // on a gratté une note déjà jouée en liaison
    if (this.lifted && e && t - this.lifted < e.t - t) { this.lifted = 0; return; } this.lifted = 0; // la note venait d'être jouée en relevant la touche : on ne prend pas de l'avance
    if (e) return this.hitEv(e, t);
    if (this.find(t, true)) { this.pend.push(t); if (this.pend.length > 2) this.over(this.pend.shift()); return; }
    if (t - this.lastFast < 0.2) return; // un coup de trop juste après une rafale
    const nx = this.ev[this.i]; if (t > 0 && (!nx || nx.t - t > this.w + 0.05)) this.over(t);
  }
  // touche de grattage relevée : dans une rafale, elle joue la note qui attend. Jamais d'avance, jamais de pénalité.
  lift(ts) { if (!this.updown || this.failed || this.bot || this.spin) return; const t = ts - this.shift, e = this.ev[this.i], p = this.ev[this.i - 1]; if (!e || !p || e.h && this.chain || !this.chain) return; const g = e.t - p.t; if (g > FAST || e.t - t > Math.min(0.028, g * 0.3) || t - e.t > this.w || !this.fits(e.m)) return; this.hitEv(e, t); this.lifted = e.t; }
  over() { if (this.sus) this.drop(this.t); this.break(); this.chain = false; this.meter = Math.max(0, this.meter - 0.012); this.on.ghost?.(); }
  drop(t) { const s = this.sus; if (!s) return; this.sus = null; const late = s.t + s.d - t; for (const n of s.n) { this.held[n.l] = null; n.done = true; if (late > 0.15) n.st = 2; } if (late > 0.15) this.on.drop?.(s.n[0].l); }
  hitEv(e, t, tap, roll) {
    while (this.ev[this.i] !== e) this.missEv(this.ev[this.i++]); this.i++; if (this.sus) this.drop(this.t); const er = roll ? null : t - e.t, pf = roll || Math.abs(er) < 0.045; this.chain = true; this.lastHit = t; if (e.fast) this.lastFast = Math.max(t, e.t);
    // recalage doux sur l'habitude du joueur, borné : une avance ou un retard constant cesse de compter. Réglage : il se coupe pour un jugement strict
    if (!roll && !tap && this.souple) { this.ns++; this.shift = Math.max(-0.035, Math.min(0.045, this.shift + er * (this.ns < 16 ? 0.07 : 0.03))); }
    if (e.r && !(this.spin?.id === e.r)) { let k = this.i, end = e.t; while (this.ev[k]?.r === e.r) end = this.ev[k++].t; if (end > e.t) this.spin = { id: e.r, last: t, end, l: e.n[0].l }; }
    this.streak++; if (this.mult > 7) this.x8 = (this.x8 || 0) + 1; this.best = Math.max(this.best, this.streak); pf ? this.perfect++ : this.good++; this.log.push([e.t, pf ? 2 : 1, er == null ? null : er + this.shift]); this.score += (pf ? 50 : 35) * this.mult * e.n.length; this.meter = Math.min(1, this.meter + (this.fury ? 0.03 : 0.013));
    for (const n of e.n) { n.st = 1; if (n.d) { this.held[n.l] = n; n.hs = t; } else n.done = true; } if (e.d) this.sus = e;
    if (e.sp && !this.spLost.has(e.sp) && --this.spN[e.sp] === 0) { this.energy = Math.min(1, this.energy + 0.28); this.phrases = (this.phrases || 0) + 1; this.on.phrase?.(); }
    e.n.forEach((n, k) => this.on.hit?.(n.l, pf, n, er || 0, k === 0, roll)); if (this.streak === 25 || this.streak % 50 === 0) this.on.streak?.(this.streak);
  }
  missEv(e) { this.miss++; this.log.push([e.t, 0, null]); for (const n of e.n) n.st = 2; this.break(); this.chain = false; this.meter -= [0.02, 0.026, 0.028, 0.026][this.di] * (e.r ? 0.5 : 1); if (e.sp) this.spLost.add(e.sp); this.on.miss?.(e.n[0].l); }
  update(ts, dt) {
    if (this.failed) return; this.t = ts; const t = ts - (this.bot ? 0 : this.shift); if (this.bot) this.auto(ts); while (this.pend.length && t - this.pend[0] > LATE) { this.pend.shift(); this.over(); }
    const e = this.ev[this.i]; if (!this.bot && e && e.h && t >= e.t && this.chain) this.link(t); // doigt posé en avance : la note part à l'heure
    const S = this.spin; if (S) { for (let n = this.ev[this.i]; n && n.r === S.id && t >= n.t; n = this.ev[this.i]) { if (n.t - S.last <= HOLD[this.di] && this.fits(n.m)) this.hitEv(n, n.t, false, true); else if (t - n.t > this.w * 0.8) { this.missEv(n); this.i++; } else break; } if (this.ev[this.i]?.r !== S.id && t > S.end + 0.14) this.spin = null; }
    while (this.i < this.ev.length && t - this.ev[this.i].t > this.w) this.missEv(this.ev[this.i++]);
    const s = this.sus; if (s) { for (const n of s.n) { const z = Math.min(t, n.t + n.d); if (z > n.hs) { this.score += (z - n.hs) * 60 * this.mult; n.hs = z; } } if (t >= s.t + s.d) { for (const n of s.n) { n.done = true; this.held[n.l] = null; } this.sus = null; } }
    this.tail(dt);
  }
  auto(t) { const e = this.ev[this.i]; if (e && t >= e.t - 0.004) { this.down.fill(0); for (const n of e.n) this.down[n.l] = 1; this.f = e.m; this.upAt = e.t + Math.max(0.07, e.d); this.hitEv(e, e.t); if (this.spin) this.spin.last = 1e9; } else if (t > (this.upAt ?? 0)) this.down.fill(0); if (this.energy >= 0.75) this.activate(); }
}
