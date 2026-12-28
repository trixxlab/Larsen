// Hauts faits : la liste, les compteurs et les règles. Aucun ne change le jeu, ils n'ouvrent que de la cosmétique.
import { tr } from './i18n.js';
import { SONGS_META } from './songs.js'; import { total, DEPART } from './loge.js'; const GENS = Object.keys(DEPART);
export const CATS = [['scene', tr('Scène')], ['precision', tr('Précision')], ['serie', tr('Séries')], ['fureur', tr('Fureur')], ['moment', tr('Moments forts')], ['defi', tr('Défis et loge')], ['battle', tr('Battle')], ['atelier', tr('Atelier')]];
const own = SONGS_META.map(s => s.id), best = sv => Object.entries(sv.best).map(([k, b]) => [...split(k), b]).filter(x => x[2].stars > 0); function split(k) { const m = k.match(/^(.*)(\d)g?$/); return m ? [m[1], +m[2]] : [k, 0]; } // clé : morceau, difficulté, « g » pour la guitare
const songsAt = (sv, f) => { const S = new Set(); for (const [s, d, b] of best(sv)) if (f(s, d, b)) S.add(s); return S.size; }, four = sv => { const m = {}; for (const [s, d] of best(sv)) (m[s] ||= new Set()).add(d); return Math.max(0, ...Object.values(m).map(s => s.size)); };
// id, nom, description, catégorie, but, mesure(compteurs, réglages), récompense éventuelle « genre:id »
export const HAUTS = [
  ['rappel', tr('Premier rappel'), tr('Finir un morceau'), 'scene', 1, s => s.fin, 'eclat:petales'],
  ['accord', tr('Bien accordé'), tr('Suivre l\'apprentissage jusqu\'au bout'), 'scene', 1, s => s.tuto, 'tete:helice'],
  ['rode', tr('Rodé'), tr('Finir 10 concerts'), 'scene', 10, s => s.fin, 'neck:marbre'],
  ['bete', tr('Bête de scène'), tr('Finir 50 concerts'), 'scene', 50, s => s.fin, 'tenue:spectre'],
  ['tournee', tr('Tour complet'), tr('Finir les douze morceaux de Fonte Noire'), 'scene', 12, (s, v) => songsAt(v, x => own.includes(x)), 'neck:foudre'],
  ['quatre', tr('Du débutant au virtuose'), tr('Finir un même morceau dans les quatre difficultés'), 'scene', 4, (s, v) => four(v), 'guitare:corail'],
  ['heure', tr('Une heure d\'ampli'), tr('Jouer une heure en tout'), 'scene', 60, s => Math.floor((s.temps || 0) / 60), 'cou:bouee'],
  ['sifflent', tr('Les oreilles qui sifflent'), tr('Jouer dix heures en tout'), 'scene', 600, s => Math.floor((s.temps || 0) / 60), 'guitare:nuit'],
  ['minuit', tr('Concert de minuit'), tr('Finir un concert entre minuit et quatre heures'), 'scene', 1, s => s.nuit, 'tenue:pourpre'],
  ['medias', tr('Boîte à médiators'), tr('Gagner 60 médiators'), 'scene', 60, (s, v) => total(v.best), 'modele:veuve'],
  ['chelem', tr('Tête d\'affiche'), tr('Cinq médiators sur chacun des douze morceaux'), 'scene', 12, (s, v) => songsAt(v, (x, d, b) => own.includes(x) && b.stars >= 5), 'tenue:givre'],

  ['sure', tr('Main sûre'), tr('90 % de précision en Normal ou plus'), 'precision', 1, s => s.p90, 'visage:visiere'],
  ['metronome', tr('Métronome'), tr('95 % de précision en Difficile ou plus'), 'precision', 1, s => s.p95, 'eclat:givre'],
  ['horloger', tr('Horloger'), tr('98 % de précision en Expert'), 'precision', 1, s => s.p98, 'guitare:chrome'],
  ['propre', tr('Copie propre'), tr('Finir un morceau sans rater une note'), 'precision', 1, s => s.fc0, 'feu:or'],
  ['intouchable', tr('Intouchable'), tr('Sans faute en Difficile ou plus'), 'precision', 1, s => s.fc2, 'tenue:argentique'],
  ['legende', tr('Légende vivante'), tr('Sans faute en Expert'), 'precision', 1, s => s.fc3, 'guitare:or'],
  ['poil', tr('Au quart de poil'), tr('Neuf notes sur dix parfaites dans un morceau de 300 notes'), 'precision', 1, s => s.poil, 'visage:pixel'],
  ['parfaits', tr('Cinq mille parfaits'), tr('Frapper 5 000 notes parfaites'), 'precision', 5000, s => s.parf, 'dos:ange'],

  ['s50', tr('Échauffé'), tr('Une série de 50 notes'), 'serie', 50, s => s.serie],
  ['s100', tr('Lancé'), tr('Une série de 100 notes'), 'serie', 100, s => s.serie, 'eclat:foudre'],
  ['s250', tr('Train fou'), tr('Une série de 250 notes'), 'serie', 250, s => s.serie, 'feu:glace'],
  ['s500', tr('Inarrêtable'), tr('Une série de 500 notes'), 'serie', 500, s => s.serie, 'neck:damier'],
  ['s1000', tr('Mille d\'affilée'), tr('Une série de 1 000 notes'), 'serie', 1000, s => s.serie, 'tenue:royale'],
  ['n1000', tr('Mille notes'), tr('Frapper 1 000 notes en tout'), 'serie', 1000, s => s.notes, 'modele:cavendish'],
  ['n25k', tr('Doigts d\'acier'), tr('Frapper 25 000 notes en tout'), 'serie', 25000, s => s.notes, 'modele:fendeuse'],
  ['n100k', tr('Cent mille coups'), tr('Frapper 100 000 notes en tout'), 'serie', 100000, s => s.notes, 'guitare:toxique'],
  ['mitraille', tr('Main de feu'), tr('Quarante notes en cinq secondes, sans en rater une'), 'serie', 1, s => s.vite, 'neck:lave'],

  ['f1', tr('Première colère'), tr('Déclencher la Fureur'), 'fureur', 1, s => s.fureur, 'tete:gyrophare'],
  ['f50', tr('Colère noire'), tr('Déclencher 50 Fureurs'), 'fureur', 50, s => s.fureur, 'dos:chauve'],
  ['f3', tr('Trois fois plutôt qu\'une'), tr('Trois Fureurs dans un même morceau'), 'fureur', 3, s => s.fmax, 'dos:reacteur'],
  ['x8', tr('Fois huit'), tr('Cent notes à ×8 dans un même morceau'), 'fureur', 100, s => s.x8, 'eclat:etoiles'],
  ['gouffre', tr('Sauvé du gouffre'), tr('Finir après être tombé tout en bas de la jauge'), 'fureur', 1, s => s.gouffre, 'modele:vertebre'],

  ['solo', tr('Solo sans accroc'), tr('Traverser un solo entier sans rater, en Difficile ou plus'), 'moment', 1, s => s.solo, 'modele:tension'],
  ['cassure', tr('Cassure nette'), tr('Traverser une cassure sans rater, en Normal ou plus'), 'moment', 1, s => s.cassure, 'modele:blaster'],
  ['bouquet', tr('Bouquet final'), tr('Jouer un final sans rater, en Normal ou plus'), 'moment', 1, s => s.final, 'feu:coeur'],
  ['tousforts', tr('Chef d\'orchestre'), tr('Réussir 25 moments forts sans rater'), 'moment', 25, s => s.forts, 'tete:couronne'],

  ['parieur', tr('Tête brûlée'), tr('Finir un morceau avec un défi'), 'defi', 1, s => s.defi, 'tete:halo'],
  ['cumul', tr('Cumul des mandats'), tr('Finir un morceau avec trois défis à la fois'), 'defi', 3, s => s.defis, 'modele:serrano'],
  ['fil', tr('Funambule'), tr('Finir un morceau en Normal ou plus avec le défi Sans filet'), 'defi', 1, s => s.fil],
  ['ghost', tr('Plus fort que toi'), tr('Battre dix fois ton propre record'), 'defi', 10, s => s.bat],
  ['troupe', tr('Chef de troupe'), tr('Finir un concert avec chacun des cinq guitaristes'), 'defi', 5, s => (s.troupe || []).length, 'cou:boa'],
  ['fringues', tr('Méconnaissable'), tr('Finir un concert avec un accessoire à chaque emplacement'), 'defi', 1, s => s.fringues],

  ['duel', tr('Premier sang'), tr('Gagner une battle contre l\'ordinateur'), 'battle', 1, s => s.duel],
  ['rivaux', tr('Seul en scène'), tr('Battre les sept rivaux'), 'battle', 7, s => s.rivaux],
  ['ko', 'K.-O.', tr('Tirer toute la foule de ton côté avant la fin'), 'battle', 1, s => s.ko],
  ['duo', tr('Sans rancune'), tr('Finir une battle à deux'), 'battle', 1, s => s.duo],
  ['rappel2', tr('Encore ! Encore !'), tr('Jouer cinq rappels'), 'battle', 5, s => s.rappel2],

  ['import', tr('Ma musique à moi'), tr('Ajouter un morceau'), 'atelier', 1, s => s.imp, 'modele:concession'],
  ['disco', tr('Discothèque'), tr('Ajouter dix morceaux'), 'atelier', 10, s => s.imp, 'neck:vinyle'],
  ['plume', tr('Plume de fer'), tr('Retoucher une partition dans l\'éditeur'), 'atelier', 1, s => s.edit, 'cou:fraise'],
  ['passeur', tr('Passeur'), tr('Exporter une partition'), 'atelier', 1, s => s.exp, 'tete:canard'],
  ['loupe', tr('À la loupe'), tr('Réussir un passage répété à pleine vitesse, à 90 % ou plus'), 'atelier', 1, s => s.rep],
  ['formes', tr('Quatre façons de voir'), tr('Finir un concert avec chacune des quatre formes de notes'), 'atelier', 4, s => (s.formes || []).length],
].map(([id, name, desc, cat, goal, val, gift]) => ({ id, name, desc, cat, goal, val, gift }));
export const BY = Object.fromEntries(HAUTS.map(h => [h.id, h]));
export const giver = {}; for (const h of HAUTS) if (h.gift) giver[h.gift] = h;

export class Hauts {
  constructor(sv, save, on) { this.sv = sv; this.save = save; this.on = on; sv.hf ||= {}; sv.st ||= {}; }
  has(id) { return !!this.sv.hf[id]; }
  value(h) { return Math.min(h.goal, Math.max(0, Math.floor(+h.val(this.sv.st, this.sv) || 0))); }
  add(k, n = 1) { this.sv.st[k] = (this.sv.st[k] || 0) + n; }
  top(k, n) { if (n > (this.sv.st[k] || 0)) this.sv.st[k] = n; }
  check() { const l = HAUTS.filter(h => !this.has(h.id) && this.value(h) >= h.goal); for (const h of l) this.sv.hf[h.id] = Date.now(); if (l.length) { this.save(); this.on(l); } return l; }
  // série en cours : seuls les paliers comptent, pas chaque note
  streak(n) { this.top('serie', n); this.check(); }
  // bilan d'un concert. G : partie finie ; M : moments forts ; o : { ok, diff, own, shape, dur, now }
  concert(G, M, o) {
    const L = [...G.log].sort((a, b) => a[0] - b[0]), hit = L.filter(x => x[1] > 0), at = (n, k) => { if (o.diff >= n) this.add(k); }; this.add('notes', hit.length); this.add('parf', G.perfect); this.add('temps', Math.round(o.dur)); this.top('serie', G.best); this.top('fmax', G.furies || 0); this.top('x8', G.x8 || 0);
    let a = 0; for (let i = 0; i < L.length; i++) { if (!L[i][1]) a = i + 1; else { while (L[i][0] - L[a][0] > 5) a++; if (i - a >= 39) { this.top('vite', 1); break; } } }
    for (const m of M) { const p = L.filter(x => x[0] >= m.t - 0.01 && x[0] < m.z); if (p.length < 12 || (!o.ok && G.t < m.z) || p.some(x => !x[1])) continue; this.add('forts'); if (m.k === 'solo') at(2, 'solo'); if (m.k === 'cassure') at(1, 'cassure'); if (m.k === 'final') at(1, 'final'); }
    if (o.ok) {
      this.add('fin'); if (G.acc >= 0.9) at(1, 'p90'); if (G.acc >= 0.95) at(2, 'p95'); if (G.acc >= 0.98) at(3, 'p98'); if (!G.miss && !G.ghosts && !G.drops && L.length > 40) { at(0, 'fc0'); at(2, 'fc2'); at(3, 'fc3'); } if (L.length >= 300 && G.perfect >= L.length * 0.9) this.add('poil'); if (G.low && !G.nofail) this.add('gouffre');
      const h = (o.now || new Date()).getHours(); if (h < 4) this.add('nuit'); const F = (this.sv.st.formes ||= []); if (!F.includes(o.shape)) F.push(o.shape); const D = o.defis || []; if (D.length) this.add('defi'); this.top('defis', D.length); if (D.includes('fil')) at(1, 'fil'); if (o.bat) this.add('bat'); if (GENS.includes(o.star)) { const T = (this.sv.st.troupe ||= []); if (!T.includes(o.star)) T.push(o.star); } if (o.look && ['tete', 'visage', 'cou', 'dos'].every(k => o.look[k])) this.top('fringues', 1);
    }
    this.save(); return this.check();
  }
}
