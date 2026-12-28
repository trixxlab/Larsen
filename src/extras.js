// Ce qui pimente un concert sans toucher aux règles : défis au choix, solos notés à part, course contre son propre record,
// passage des longs silences, bilan partie par partie. Aucune dépendance au rendu.
import { tr } from './i18n.js';
import { clamp } from './shared.js';
// défis : g, points en plus (part du score) ; r, vitesse du morceau (le son monte aussi, comme un disque trop rapide)
export const DEFIS = [
  { id: 'miroir', name: tr('Miroir'), desc: tr('Les frettes passent de l\'autre côté'), g: 0.05 },
  { id: 'vif', name: tr('Pressé'), desc: tr('Le morceau joue 15 % plus vite'), g: 0.2, r: 1.15 },
  { id: 'fou', name: tr('Enragé'), desc: tr('Le morceau joue 30 % plus vite'), g: 0.45, r: 1.3 },
  { id: 'brume', name: tr('Fumigènes'), desc: tr('Les notes sortent de la fumée au dernier moment'), g: 0.2 },
  { id: 'fil', name: tr('Sans filet'), desc: tr('Trois ratés et la foule te sort'), g: 0.3 },
];
export const vitesse = L => DEFIS.reduce((r, d) => (d.r && L.includes(d.id) ? d.r : r), 1), prime = L => 1 + DEFIS.reduce((s, d) => s + (L.includes(d.id) ? d.g : 0), 0);
export const miroir = (notes, n) => notes.map(x => ({ ...x, l: n - 1 - x.l, p: 4 - (x.p ?? x.l) }));
// un défi exclut l'autre quand les deux changent la vitesse
export const basculer = (L, id) => { if (L.includes(id)) return L.filter(x => x !== id); const d = DEFIS.find(x => x.id === id); return [...L.filter(x => !(d.r && DEFIS.find(y => y.id === x)?.r)), id]; };

const PAS = 3; // secondes entre deux relevés de score
export class Piment {
  // notes : partition jouée ; solos : [{t, z}] ; rec : { score, c } du record à battre ; end : fin du concert
  constructor({ notes, direct = false, solos = [], rec = null, end = 0, rate = 1, on = {} }) {
    this.on = on; this.end = end; this.rate = rate; this.rec = rec?.c?.length ? rec : null; this.c = []; this.li = 0; this.bonus = 0; this.said = 0;
    const E = []; for (const n of notes) { const e = E.at(-1); if (e && n.t - e.t < 0.004) e.z = Math.max(e.z, n.t + n.d); else E.push({ t: n.t, z: n.t + n.d }); } this.E = E;
    // longs vides : du début, au milieu, ou après la dernière note
    this.V = []; let z = -2; for (const e of E) { if (e.t - z > 9 && e.t - Math.max(z, 0) > 6) this.V.push({ a: z, z: e.t }); z = Math.max(z, e.z); } this.z = z;
    this.S = solos.map(s => ({ ...s, n: (direct ? notes : E).filter(e => e.t >= s.t - 0.01 && e.t < s.z).length, hit: 0, miss: 0, done: false })).filter(s => s.n >= 16); this.solo = null;
  }
  // vide en cours : secondes réelles avant la prochaine note et instant où reprendre
  vide(t) { for (const v of this.V) if (t > v.a + 1 && t < v.z - 5 * this.rate) return { s: (v.z - t) / this.rate, to: v.z - 3.2 * this.rate }; return null; }
  update(t, G) {
    while (this.li < G.log.length) { const [a, q] = G.log[this.li++]; for (const s of this.S) if (a >= s.t - 0.01 && a < s.z) q ? s.hit++ : s.miss++; }
    let cur = null; for (const s of this.S) { if (t >= s.t - 0.4 && !s.done) cur = s; if (!s.done && s.hit + s.miss >= s.n) { s.done = true; if (cur === s) cur = null; const p = s.hit / s.n, pts = Math.round(s.hit * 100 * (p >= 1 ? 1.5 : 1)); if (!G.bot) { this.bonus += pts; G.score += pts; } this.on.solo?.(p, pts, s); } } this.solo = cur;
    const i = Math.floor(Math.max(0, t) / PAS); while (this.c.length <= i) this.c.push(Math.round(G.score));
  }
  // avance ou retard sur le record, au même instant du morceau
  ecart(t, score) { const c = this.rec?.c; if (!c) return null; const x = Math.max(0, t) / PAS, i = Math.floor(x), a = c[Math.min(i, c.length - 1)], b = c[Math.min(i + 1, c.length - 1)]; return Math.round(score - (a + (b - a) * (x - i))); }
}
// réussite de chaque partie : log [t, qualité] ; parts [{a, z, n}]
export function bilan(log, parts) { return parts.map((p, i) => { const l = log.filter(x => x[0] >= p.a - 0.01 && x[0] < p.z); return { i, n: p.n, c: l.length, p: l.length ? l.filter(x => x[1]).length / l.length : 1 }; }).filter(x => x.c >= 8); }
export const pire = B => { const l = B.filter(b => b.p < 0.97).sort((a, b) => a.p - b.p); return l[0] || null; };
export { clamp };
