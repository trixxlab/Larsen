// Règles : jugement, série, multiplicateur, jauge du public, Fureur. Aucune dépendance au rendu.
import { DIFFS } from './chart.js';
export class Game {
  constructor(notes, di, { bot = false, nofail = false, on = {}, lanes = 4 } = {}) {
    this.notes = notes.map(n => ({ ...n, st: 0, done: false })); this.D = DIFFS[di]; this.di = di; this.bot = bot; this.nofail = nofail || di === 0; this.on = on; this.down = Array(lanes).fill(0); this.held = Array(lanes).fill(null); this.score = 0; this.streak = 0; this.best = 0; this.meter = 0.62; this.energy = 0; this.fury = false; this.perfect = 0; this.good = 0; this.miss = 0; this.ptr = 0; this.failed = false; this.spLost = new Set(); this.spN = {}; for (const n of notes) if (n.sp) this.spN[n.sp] = (this.spN[n.sp] || 0) + 1;
    this.base = this.notes.reduce((s, n) => s + 50 + (n.d ? Math.round(n.d * 60) : 0), 0) || 1; this.lanes = this.down.map((_, l) => this.notes.filter(n => n.l === l)); this.lp = Array(lanes).fill(0); this.t = -9; this.log = []; this.ghosts = this.drops = this.phrases = 0;
  }
  get unbroken(){return !this.miss && !this.ghosts && !this.drops;}
  // Une reprise rembobine le son. On ne compte jamais deux fois cet intervalle.
  elapsed(t, dt) {
    const last=this.furthest ?? t;
    this.furthest=Math.max(t,last);
    return Math.max(0,t-last)/(this.rate||1);
  }
  suspend() {
    if(this.bot || !this.held.some(Boolean)) return;
    this.waitHold={at:this.t-(this.shift||0),notes:this.held.slice(),chord:this.sus};
    this.held.fill(null);
    if(this.sus) this.sus=null;
  }
  catchHold(t,l) {
    const p=this.waitHold;
    if(!p||t>p.at+.12) return false;
    if(p.chord) {
      if(!this.fits(p.chord.m))return false;
      this.sus=p.chord;
      for(const [i,n] of p.notes.entries())if(n)this.held[i]=n;
      this.waitHold=null;
      return true;
    }
    if(!p.notes[l])return false;
    this.down[l]=1;this.held[l]=p.notes[l];p.notes[l]=null;
    if(!p.notes.some(Boolean))this.waitHold=null;
    return true;
  }
  expireHold(t){
    const p=this.waitHold;
    if(!p||t<=p.at+.12)return;
    this.waitHold=null;
    let dropped=false;
    for(const n of p.notes)if(n){
      n.done=true;
      if(n.t+n.d-p.at>(p.chord ? .15 : .18)){
        n.st=2;
        if(!dropped||!p.chord){this.drops++;this.on.drop?.(n.l);}
        dropped=true;
      }
    }
  }
  missed(n,l){
    n.st=2;this.miss++;this.log.push([n.t,0,null]);this.break();
    this.meter-=[.02,.03,.034,.036][this.di];
    if(n.sp)this.spLost.add(n.sp);
    this.on.miss?.(l);
  }
  get mult() { return Math.min(4, 1 + Math.floor(this.streak / 10)) * (this.fury ? 2 : 1); }
  get stars() { const r = this.score / this.base; return [0.5, 1.2, 2.0, 2.8, 3.6].filter(x => r >= x).length; }
  get acc() { const n = this.perfect + this.good + this.miss; return n ? (this.perfect + this.good * 0.7) / n : 0; }
  press(l, t, auto) {
    if(this.failed || (this.bot && !auto)||!this.lanes[l])return;
    if(this.catchHold(t,l))return;
    const L=this.lanes[l],w=this.D.win;
    let b=null,nx=null;
    // Si deux fenêtres se croisent, jouer le geste le plus proche. En cas d’égalité, garder le premier.
    for(let i=this.lp[l];i<L.length;i++){
      const n=L[i];if(n.st)continue;
      if(n.t-t>w){nx=n;break;}
      if(t-n.t<=w&&(!b||Math.abs(t-n.t)<Math.abs(t-b.t)-1e-8)) b=n;
    }
    if(b)for(let i=this.lp[l];L[i]!==b;i++)if(!L[i].st)this.missed(L[i],l);
    if (!b) { this.down[l] = 1; if (this.di >= 2 && t > 0 && !this.held[l] && (!nx || nx.t - t > 0.28)) { this.break(); this.meter = Math.max(0, this.meter - 0.012); this.ghosts++; this.on.ghost?.(l); } return; }
    if (this.held[l]) this.release(l, t);
    this.down[l] = 1;
    const e = Math.abs(b.t - t), pf = e < 0.047; b.st = 1; this.streak++; if (this.mult > 7) this.x8 = (this.x8 || 0) + 1; this.best = Math.max(this.best, this.streak); pf ? this.perfect++ : this.good++; this.log.push([b.t, pf ? 2 : 1, t - b.t]); const pts = (pf ? 50 : 35) * this.mult; this.score += pts; this.meter = Math.min(1, this.meter + (this.fury ? 0.03 : 0.013)); if (b.d) { this.held[l] = b; b.hs = Math.max(b.t, t); } else b.done = true;
    if (b.sp && !this.spLost.has(b.sp)) { if (--this.spN[b.sp] === 0) { this.energy = Math.min(1, this.energy + 0.28); this.phrases++; this.on.phrase?.(); } } this.on.hit?.(l, pf, b, t - b.t, true); if (this.streak === 25 || this.streak % 50 === 0) this.on.streak?.(this.streak);
  }
  // Créditer l'intervalle exact, y compris le temps entre la dernière image et le relâchement.
  credit(n, t) {
    const end = Math.min(t, n.t + n.d);
    if (end > n.hs) { this.score += (end - n.hs) * 60 * this.mult; n.hs = end; }
  }
  release(l, t) {
    this.down[l] = 0;
    const h = this.held[l];
    if (!h) return;
    this.credit(h, t);
    this.held[l] = null; h.done = true;
    if (h.t + h.d - t > 0.18) { h.st = 2; this.drops++; this.on.drop?.(l); }
  }
  resetInput() {
    if (this.bot) return;
    for (let l = 0; l < this.down.length; l++) this.release(l, this.t);
  }
  break() { if (this.streak >= 10) this.on.broke?.(this.streak); this.streak = 0; }
  activate() { if (this.fury || this.energy < 0.5 || this.failed) return false; this.fury = true; this.furies = (this.furies || 0) + 1; this.on.fury?.(true); return true; }
  update(t, dt) {
    if (this.failed) return; this.t = t; this.expireHold(t); if (this.bot) this.auto(t);
    for (let l = 0; l < this.lanes.length; l++) { const L = this.lanes[l]; while (this.lp[l] < L.length) { const n = L[this.lp[l]]; if (!n.st && t - n.t > this.D.win) { this.missed(n,l); } if (n.st) this.lp[l]++; else break; }
      const h = this.held[l];
      if (h) {
        this.credit(h, t);
        if (t >= h.t + h.d) { h.done = true; this.held[l] = null; }
      }
    }
    this.tail(this.elapsed(t,dt));
  }
  // Fureur et humeur du public, communes aux deux façons de jouer
  tail(dt) {
    if (this.fury) { this.energy -= dt / 16; if (this.energy <= 0) { this.energy = 0; this.fury = false; this.on.fury?.(false); } }
    if (this.meter < 0.08) this.low = true; if (this.meter <= 0) { this.meter = 0; if (!this.nofail && !this.bot) { this.failed = true; this.on.fail?.(); } }
  }
  auto(t) {
    // Une image lente peut recouvrir plusieurs attaques. Suivre la partition dans l'ordre.
    while (this.ptr < this.notes.length && this.notes[this.ptr].t <= t + 0.004) {
      const n = this.notes[this.ptr++];
      this.press(n.l, n.t, true);
      (this.bu ||= [])[n.l] = n.t + 0.07;
    }
    for (let l = 0; l < this.down.length; l++)
      if (this.down[l] && !this.held[l] && t > this.bu[l]) this.down[l] = 0;
    if (this.energy >= 0.75) this.activate();
  }
}
