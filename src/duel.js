// Mode Battle : deux guitaristes, la même partition, une seule foule. L'écart de points tire le public vers soi ; la Fureur double les points et envoie un coup bas.
// Contre un rival joué par l'ordinateur, ou à deux sur le même écran (clavier, manettes, guitares).
import { GuitarGame } from './guitar.js'; import { clamp } from './shared.js'; import { tr, num, dec } from './i18n.js';
// force : part des notes réussies en Expert ; coups : goût pour la Fureur ; look : ce qu'il porte ce soir-là
export const RIVAUX = [
  { id: 'grillepain', force: 0.74, coups: 0.2, t: tr('Chauffe lentement'), look: { modele: 'brasero' } },
  { id: 'papy', force: 0.82, coups: 0.35, t: tr('En a vu d\'autres'), look: { modele: 'trone', visage: 'groucho' } },
  { id: 'pieuvra', force: 0.88, coups: 0.5, t: tr('Huit bras, aucune pitié'), look: { modele: 'thon', cou: 'boa' } },
  { id: 'brushing', force: 0.92, coups: 0.6, t: tr('Froid comme son solo'), look: { modele: 'fleche', visage: 'coeurs' } },
  { id: 'magne', force: 0.95, coups: 0.7, t: tr('Frappe comme une enclume'), look: {} },
  { id: 'ivoire', force: 0.975, coups: 0.85, t: tr('Ne rate presque rien'), look: {} },
  { id: 'vesper', force: 0.99, coups: 1, t: tr('Personne ne l\'a encore battu'), look: {} }];
// coups bas : dix secondes de gêne chez l'autre, jamais de note volée
export const COUPS = [
  { id: 'fumee', name: tr('Fumigènes'), d: 9, m: 'M4 15a4 4 0 0 1 2-7 5 5 0 0 1 9.5-1A4.5 4.5 0 0 1 19 15zM6 19h9M10 22h9' },
  { id: 'turbo', name: tr('Tapis roulant'), d: 9, m: 'M4 5l7 7-7 7M12 5l7 7-7 7' },
  { id: 'roulis', name: tr('Mal de mer'), d: 9, m: 'M2 9c3-4 6-4 9 0s6 4 11 0M2 16c3-4 6-4 9 0s6 4 11 0' },
  { id: 'plumes', name: tr('Nuage de plumes'), d: 8, m: 'M20 4C11 4 6 9 5 19M20 4c0 8-5 12-13 12M5 19l-2 2M9 14l6-6' }];
const FORCE = [0.10, 0.05, 0.02, 0]; // en Facile, l'ordinateur joue aussi une partition plus simple : on resserre un peu
// le rival : il tient la partition, mais il a ses passages à vide, et les rafales lui coûtent
export class Rival extends GuitarGame {
  constructor(notes, di, o, R) { super(notes, di, { ...o, bot: true }); this.R = R; this.p = clamp(R.force - FORCE[di] * (1 - R.force) * 2, 0.5, 0.995); this.forme = 0; this.k = -1; this.gene = 0; this.env = 0; }
  auto(t) {
    for (let g = 0; g < 4; g++) { const e = this.ev[this.i]; if (!e) break; if (this.k !== this.i) { this.k = this.i; this.forme = clamp(this.forme * 0.94 + (Math.random() - 0.5) * 0.10, -0.12, 0.10); const p = this.p + this.forme * (1.05 - this.p) * 3 - (e.fast ? 0.35 * (1 - this.p) : 0) - this.gene * 0.22; this.rate = Math.random() > p; this.ecart = (Math.random() + Math.random() - 1) * (0.030 + 0.12 * (1 - this.p)); }
      if (this.rate) { if (t < e.t + 0.06) break; if (this.sus) this.drop(t); this.missEv(e); this.i++; continue; } if (t < e.t + this.ecart) break; this.down.fill(0); for (const n of e.n) this.down[n.l] = 1; this.f = e.m; this.upAt = e.t + Math.max(0.07, e.d); this.hitEv(e, e.t + this.ecart); }
    if (t > (this.upAt ?? 0)) this.down.fill(0); if (this.i < this.ev.length && this.energy >= 0.5 && !this.fury) { if (!this.env) this.env = t + 1 + (1 - this.R.coups) * 14 * Math.random(); if (t > this.env) { this.env = 0; this.activate(); } }
  }
}
// plumes qui tombent devant un manche
const plume = (c, i) => { const s = 34 + Math.random() * 60; return `<svg viewBox="0 0 40 100" style="left:${(i * 37 + Math.random() * 14) % 96}%;width:${s}px;--r:${Math.random() * 360 | 0}deg;--x:${(Math.random() * 90 - 45) | 0}px;animation-delay:${(Math.random() * 1.6).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 1.8).toFixed(2)}s"><path fill="${c}" d="M20 98C19 80 18 66 17 58C4 52 0 34 6 18C10 6 18 1 22 0C31 8 39 24 35 42C32 53 27 58 22 60C22 72 22 86 23 98Z"/><path fill="none" stroke="#1a0f28" stroke-opacity=".45" stroke-width="1.5" d="M21 96C20 60 20 30 22 6M20 50L10 38M20 40L11 28M20 28L14 18M21 52L31 40M21 42L32 28M21 30L29 18"/></svg>`; };
const TEINTES = ['#ff5a9e', '#fff3e6', '#ffb84d', '#8a5bff', '#ff2f5e'];

// écart de points, rapporté au morceau, qui met toute la foule d'un côté
const ECART = 1.5;
export class Duel {
  // o : { $, A, noms, avatars, G: [G1, G2], hw: [h1, h2], vis, solo (pas de second manche affiché), on: { coup, ko } }
  constructor(o) {
    Object.assign(this, o); this.tir = 0; this.vu = 0; this.eff = [[], []]; this.next = [0, 1].map(() => this.tire()); this.n = Math.max(20, this.G[0].ev?.length || this.G[0].notes.length); this.h = [{}, {}]; this.fini = null; this.t = -9; const D = this.$('duel'); D.hidden = false; D.classList.toggle('solo', !!this.solo);
    D.innerHTML = `<div class="corde"><i class="av" style="background-image:${this.avatars[0]}"></i><b></b><span class="fil"><i></i></span><b></b><i class="av" style="background-image:${this.avatars[1]}"></i></div>` + [0, 1].map(i => `<div class="dj ${i ? 'dr' : 'ga'}"><b class="sc">0</b><span class="mu">×1</span><span class="se"></span><div class="fu"><i></i><em></em></div><p class="cp"></p></div>`).join('') + `<div class="pl ga"></div><div class="pl dr"></div>`; const c = D.querySelectorAll('.corde>b'); c.forEach((e, i) => { e.textContent = this.noms[i]; }); this.E = [...D.querySelectorAll('.dj')]; this.P = [...D.querySelectorAll('.pl')]; this.f = D.querySelector('.fil'); this.icones();
  }
  tire(p) { let i; do i = Math.floor(Math.random() * COUPS.length); while (COUPS[i].id === p); return COUPS[i]; }
  icones() { this.E.forEach((e, i) => { e.querySelector('em').innerHTML = `<svg viewBox="0 0 24 24"><path d="${this.next[i].m}"/></svg>${this.next[i].name}`; }); }
  // un joueur lance sa Fureur : l'autre encaisse
  lance(i) { const c = this.next[i], j = 1 - i; this.next[i] = this.tire(c.id); this.eff[j] = this.eff[j].filter(e => e.c !== c); this.eff[j].push({ c, z: this.t + c.d, a: this.t }); if (c.id === 'plumes') { this.P[j].innerHTML = Array.from({ length: 16 }, (_, k) => plume(TEINTES[k % 5], k)).join(''); } this.icones(); const p = this.E[j].querySelector('.cp'); p.textContent = c.name; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); this.on.coup?.(i, c); }
  a(i, id) { const e = this.eff[i].find(e => e.c.id === id); return e ? clamp(Math.min((this.t - e.a) * 2.5, (e.z - this.t) * 2)) : 0; }
  update(t, dt) {
    const [G1, G2] = this.G; if (this.t > t + 1) this.eff = [[], []]; this.t = t; G2.update(t, dt); this.tir = clamp((G1.score - G2.score) / G1.base / ECART, -1, 1);
    this.vu += (this.tir - this.vu) * (1 - Math.exp(-dt * 5)); for (const i of [0, 1]) { this.eff[i] = this.eff[i].filter(e => e.z > t); const H = this.hw[i]; if (H) { H.u.uBrume.value = Math.max(this.brume || 0, this.a(i, 'fumee') > 0.3 ? 1 : 0); H.vis = this.vis * (1 - 0.36 * this.a(i, 'turbo')); const r = this.a(i, 'roulis'); H.cam.rotation.z = Math.sin(t * 2.1) * 0.13 * r; H.cam.position.x = Math.sin(t * 1.4 + 1) * 0.9 * r; H.cam.updateMatrixWorld(); if (this.P[i].firstChild && !this.eff[i].some(e => e.c.id === 'plumes')) this.P[i].innerHTML = ''; } }
    if (G2.R) G2.gene = this.eff[1].length ? 1 : 0; this.dessine(); if (this.fini == null && Math.abs(this.tir) >= 1) { this.fini = this.tir > 0 ? 0 : 1; this.on.ko?.(this.fini); }
  }
  dessine() {
    const x = Math.round(this.vu * 1000) / 10; if (this.x !== x) { this.x = x; this.f.style.setProperty('--x', x); this.f.parentElement.classList.toggle('danger', Math.abs(x) > 72); } this.E.forEach((e, i) => { const G = this.G[i], h = this.h[i], s = Math.round(G.score), m = G.mult, k = Math.round(G.energy * 50) * 2, q = G.streak > 9 ? G.streak : 0; if (h.s !== s) e.children[0].textContent = num((h.s = s)); if (h.m !== m || h.f !== G.fury) { h.m = m; h.f = G.fury; e.children[1].textContent = '×' + m; e.classList.toggle('fur', G.fury); } if (h.q !== q) { h.q = q; e.children[2].textContent = q ? tr`${q} d'affilée` : ''; } if (h.k !== k) { h.k = k; e.children[3].firstChild.style.width = k + '%'; e.children[3].classList.toggle('pret', k >= 50 && !G.fury); } });
  }
  // remet les manches d'aplomb
  range() { for (const H of this.hw) if (H) { H.cam.rotation.z = 0; H.cam.position.x = 0; H.u.uBrume.value = 0; H.vis = this.vis; H.cam.updateMatrixWorld(); } const D = this.$('duel'); D.hidden = true; D.innerHTML = ''; }
  bilan() { const d = Math.round(this.G[0].score) - Math.round(this.G[1].score), g = this.fini ?? (Math.abs(d) < 1 ? -1 : d > 0 ? 0 : 1); return { g, ko: this.fini != null, foule: Math.round((this.tir + 1) * 50), L: this.G.map(G => [num(G.score), tr`${Math.round(G.acc * 100)} %`, num(G.perfect), num(G.miss), num(G.best), num(G.furies || 0)]) }; }
}
export const LIGNES = [tr('Score'), tr('Précision'), tr('Parfaits'), tr('Ratés'), tr('Meilleure série'), tr('Coups bas')]; void dec;
// commandes du second joueur sur le même clavier
export const TOUCHES2 = { KeyZ: 0, KeyX: 1, KeyC: 2, KeyV: 3, KeyB: 4, ArrowDown: 5, ArrowUp: 5, ShiftRight: 6 };
// qui joue quoi : le clavier est au joueur 1. Une manette seule va au joueur 2 ; à partir de deux, la première est au joueur 1
export function attribue(dev) { if (dev === 'keys' || !dev) return 0; if (dev === 'k2') return 1; let L = []; try { L = [...navigator.getGamepads()].filter(Boolean).map(g => g.index); } catch {} return L.length < 2 ? 1 : L.indexOf(+dev.slice(1)) > 0 ? 1 : 0; }
