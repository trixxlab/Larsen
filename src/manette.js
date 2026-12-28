// Guitares de jeu. Une guitare Xbox 360 filaire se présente à Windows comme une manette XInput de type « GUITAR » : rien à régler.
// Les autres (PlayStation, Wii avec adaptateur, guitares faites maison) passent par la reconnaissance pas à pas, gardée pour la fois suivante.
// Une source : { b: n } un bouton ; { a: n, v: x } un axe arrivé à la valeur x en partant de r ; { a, r, v } sert aussi pour le vibrato et l'inclinaison.
const B = n => ({ b: n });
// X-plorer, Les Paul et Stratocaster de Xbox 360 : vert A, rouge B, jaune Y, bleu X, orange LB ; médiator sur la croix ; vibrato et inclinaison sur le stick droit.
// Manche levé, la guitare envoie une valeur positive, mais le navigateur (et le pilote Linux) retourne l'axe vertical : on lit donc -1
const XBOX = { f: [B(0), B(1), B(3), B(2), B(4)], s: [B(12), B(13)], y: [B(8)], p: [B(9)], w: { a: 2, r: -1, v: 1 }, t: { a: 3, r: 0, v: -1 } };
// la même sous Linux, quand le navigateur ne reconnaît pas la disposition standard
const XPAD = { f: [B(0), B(1), B(3), B(2), B(4)], s: [{ a: 7, r: 0, v: -1 }, { a: 7, r: 0, v: 1 }], y: [B(6)], p: [B(7)], w: { a: 3, r: -1, v: 1 }, t: { a: 4, r: 0, v: -1 } };
const VENDOR = /1430.{0,14}(4748|070b|4734)|1bad.{0,14}(0002|3010|3011|f500|f501|0004)|0e6f.{0,14}(0248|024[0-9])|1532.{0,14}0a/i;
export const cle = g => g.id.replace(/\s+/g, ' ').slice(0, 90);
export const estGuitare = g => /guitar|x-?plorer|riffmaster|santroller|les paul|stratocaster|jaguar/i.test(g.id) || VENDOR.test(g.id);
// disposition d'une manette : réglée par le joueur, sinon devinée ; null pour une manette ordinaire
export function profil(g, memo = {}) { const m = memo[cle(g)]; if (m) return m.f ? m : null; if (!estGuitare(g)) return null; return g.mapping === 'standard' ? XBOX : g.axes.length >= 8 && g.buttons.length >= 9 ? XPAD : null; }
export const actif = (g, s) => { if (s.b != null) { const b = g.buttons[s.b]; return !!b && (!!b.pressed || b.value > 0.4); } const v = g.axes[s.a]; if (v == null) return false; const d = s.v - s.r; return Math.abs(d) < 0.02 ? false : (v - s.r) / d > 0.55 && (v - s.r) / d < 1.45; };
export const mesure = (g, s) => {
  if (!s) return 0;
  const v = g.axes[s.a], d = s.v - s.r;
  if (!Number.isFinite(v) || !Number.isFinite(d) || Math.abs(d) < 0.02) return 0;
  return Math.max(0, Math.min(1, (v - s.r) / d));
};

// ─── reconnaissance pas à pas ───
export const ETAPES = [['f', 0], ['f', 1], ['f', 2], ['f', 3], ['f', 4], ['s', 1], ['s', 0], ['y', 0], ['p', 0], ['w', 0], ['t', 0]], LIBRE = new Set(['y', 'p', 'w', 't']);
export class Accordeur {
  // on : { etape(i, faite), fini(profil, manette) }
  constructor(on) { this.on = on; this.i = 0; this.g = null; this.m = { f: [], s: [], y: [], p: [], w: null, t: null }; this.base = null; this.calme = 0; this.on.etape(0); }
  lit(g) { return { b: g.buttons.map(b => b.pressed || b.value > 0.4), a: [...g.axes] }; }
  passe() {
    // Une source déjà captée avancera à son relâchement.
    if (!this.att && LIBRE.has(ETAPES[this.i]?.[0])) this.avance();
  }
  avance() { this.i++; this.base = null; this.calme = 0; if (this.i >= ETAPES.length) return this.on.fini(this.m, this.g); this.on.etape(this.i); }
  // à chaque image : une source qui quitte le repos est attribuée à l'étape en cours, puis on attend le retour au repos
  tick(pads, now) {
    if (this.i >= ETAPES.length) return; const L = this.g ? pads.filter(p => p.index === this.g.index) : pads; for (const g of L) {
      const s = this.lit(g); this.bases ||= new Map(); const k = g.index; let b = this.bases.get(k); if (!b) { this.bases.set(k, { ...s, t: now }); continue; }
      if (this.att) { if (this.att.g !== k) continue; const { src } = this.att, on = src.b != null ? s.b[src.b] : Math.abs(s.a[src.a] - src.r) > 0.35; if (on) { this.att.t = now; if (src.a != null && Math.abs(s.a[src.a] - src.r) > Math.abs(src.v - src.r)) src.v = s.a[src.a]; } else if (now - this.att.t > 110) { this.att = null; this.avance(); } return; }
      if (now - b.t < 250) { this.bases.set(k, { ...s, t: b.t }); continue; } const [kind, n] = ETAPES[this.i], ax = kind === 'w' || kind === 't'; let src = null;
      if (!ax) { const i = s.b.findIndex((x, i) => x && !b.b[i]); if (i >= 0) src = { b: i }; } if (!src) { let m = 0.45; s.a.forEach((v, i) => { const d = Math.abs(v - b.a[i]); if (d > m) { m = d; src = { a: i, r: +b.a[i].toFixed(3), v: +v.toFixed(3) }; } }); } if (!src) continue;
      if (this.pris(src, kind)) continue; this.g = g; if (kind === 'f' || kind === 's') this.m[kind][n] = src; else if (ax) this.m[kind] = src; else this.m[kind].push(src); this.att = { g: k, src, t: now }; this.on.etape(this.i, true); return;
    }
  }
  pris(src, kind) { const same = x => x && (src.b != null ? x.b === src.b : x.a === src.a && (kind === 'w' || kind === 't' || Math.abs((x.v ?? 9) - src.v) < 0.12)); return [...this.m.f, ...this.m.s, ...this.m.y, ...this.m.p, this.m.w, this.m.t].some(same); }
}
