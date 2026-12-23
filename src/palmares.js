// Le palmarès : dix meilleurs scores signés par morceau et par difficulté. Tout reste sur l'appareil.
import { tr, num, locale } from './i18n.js'; const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export class Palmares {
  constructor(sv, save) { this.sv = sv; this.save = save; sv.pal ||= {}; }
  // un record d'avant le palmarès y entre sans nom
  liste(k) { const l = this.sv.pal[k]; if (l) return l; const b = this.sv.best[k]; return b?.score ? [{ n: '', s: b.score, e: b.stars || 0, q: b.stars || 0 }] : []; }
  rang(k, s) { if (!(s > 0)) return -1; const l = this.liste(k), i = l.findIndex(x => s > x.s), r = i < 0 ? l.length : i; return r < 10 ? r : -1; }
  // e : médiators, a : précision (%), d : date, c : défis tenus
  ajoute(k, x) { const l = [...this.liste(k)], r = this.rang(k, x.s); if (r < 0) return null; l.splice(r, 0, x); this.sv.pal[k] = l.slice(0, 10); this.save(); return x; }
  signe(k, x, n) { x.n = n.trim().slice(0, 14); if (x.n) this.sv.nom = x.n; this.save(); }
  table(k, moi = null) { const l = this.liste(k); return l.length ? `<ol class="tab">${l.map((x, i) => `<li class="${x === moi ? 'moi' : ''}"><i>${i + 1}</i><b>${esc(x.n || tr('Sans nom'))}</b><span>${'●'.repeat(x.e || 0)}<u>${'●'.repeat(5 - (x.e || 0))}</u></span><small>${[x.a ? tr`${x.a} %` : '', x.d ? new Date(x.d).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : ''].filter(Boolean).join(' · ')}</small><em>${num(x.s)}</em></li>`).join('')}</ol>` : `<p class="vide">${tr('Aucun score ici pour l\'instant. La place est libre.')}</p>`; }
}
// saisie au clavier, ou lettre par lettre à la manette et à la guitare
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-! ';
export function lettres(champ, k) { let v = champ.value.toUpperCase(); const c = v.at(-1) || '', i = ABC.indexOf(c); if (k === 'up' || k === 'down') { const n = (i < 0 ? 0 : i + (k === 'up' ? 1 : -1) + ABC.length) % ABC.length; v = v.slice(0, -1) + ABC[n]; } else if (k === 'ok' || k === 'right' || k === 'next') { if (v.length < 12) v += v ? c === ' ' ? 'A' : c : 'A'; } else if (k === 'left' || k === 'prev' || k === 'back') v = v.slice(0, -1); else return false; champ.value = v; return true; }
