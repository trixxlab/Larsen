// Langues. Le texte français du code sert de clé ; en.js donne l'anglais, langue de départ. Changer de langue recharge la page.
import EN from './en.js';
const KEY = 'larsen2.v1'; let L = globalThis.navigator?.language?.startsWith('fr') ? 'fr' : 'en';
try { const stored = JSON.parse(localStorage.getItem(KEY) || '{}').lang; if (['fr','en'].includes(stored)) L = stored; } catch {}
export const lang = L, locale = L === 'fr' ? 'fr-FR' : 'en-GB', manque = new Set(), LANGS = [['en', 'English'], ['fr', 'Français']];
const get = k => { if (L === 'fr' || !k) return k; const v = EN[k]; if (v == null) { manque.add(k); return k; } return v; };
// tr('texte'), ou tr`texte ${valeur}` : la clé est alors « texte {} ». En anglais, {0}, {1} permettent de changer l'ordre
export function tr(s, ...v) { if (s == null) return ''; if (!s.raw) return get(String(s)); let i = 0; return get(s.join('{}')).replace(/\{(\d?)\}/g, (_, n) => v[n === '' ? i++ : +n]); }
export const dec = (x, n = 1) => x.toFixed(n).replace('.', L === 'fr' ? ',' : '.'), num = x => Math.round(x).toLocaleString(locale);
// textes écrits dans la page
export function page(root = document.body) {
  document.documentElement.lang = L; if (L === 'fr') return; const w = document.createTreeWalker(root, 4), l = []; while (w.nextNode()) l.push(w.currentNode);
  for (const n of l) { const s = n.nodeValue, k = s.replace(/\s+/g, ' ').trim(); if (k && /\p{L}/u.test(k) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) n.nodeValue = s.match(/^\s*/)[0] + get(k) + s.match(/\s*$/)[0]; }
  for (const e of root.querySelectorAll('[aria-label],[title],[placeholder]')) for (const a of ['aria-label', 'title', 'placeholder']) { const v = e.getAttribute(a); if (v && /\p{L}{2}/u.test(v)) e.setAttribute(a, get(v)); }
}
