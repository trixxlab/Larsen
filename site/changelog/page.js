import '@fontsource/grenze-gotisch/latin-900.css';
import '@fontsource/big-shoulders-display/latin-800';
import '@fontsource/big-shoulders-display/latin-900';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import './page.css';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const champ = $('input[type=search]');
const filtres = $$('[data-group]');
const nettoyer = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('œ', 'oe').replaceAll('’', "'");
const langues = ['en', 'fr'];
let groupe = 0;
let langue = 'en';

function langueInitiale() {
  const choix = new URLSearchParams(location.search).get('lang');
  if (langues.includes(choix)) return choix;
  try {
    const saved = localStorage.getItem('larsen.site') || JSON.parse(localStorage.getItem('larsen2.v1') || '{}').lang;
    if (langues.includes(saved)) return saved;
  } catch {}
  return navigator.language?.startsWith('fr') ? 'fr' : 'en';
}

// Index local. Les résultats d'une recherche portent sur la traduction affichée.
const rubriques = $$('#changes section').map(section => ({
  section,
  fiches: [...section.querySelectorAll('li')].map(li => {
    const id = li.id.slice(7);
    const index = {};
    for (const l of langues) {
      const texte = [...li.querySelectorAll('span[lang=' + l + ']')].map(s => s.textContent);
      index[l] = nettoyer([id, ...texte].join(' '));
    }
    return { li, id, index };
  }),
}));

function filtrer() {
  const q = nettoyer(champ.value.trim());
  const mots = q.split(/\s+/);
  const numero = /^#?\d{3}$/.test(q) ? q.slice(-3) : null;
  let total = 0;
  rubriques.forEach(({ section, fiches }, i) => {
    let n = 0;
    for (const { li, id, index } of fiches) {
      li.hidden = numero ? id !== numero : !mots.every(m => index[langue].includes(m));
      if (!li.hidden) n++;
    }
    section.hidden = (groupe !== 0 && groupe !== i + 1) || !n;
    if (!section.hidden) total += n;
  });
  for (const b of filtres) b.setAttribute('aria-pressed', Number(b.dataset.group) === groupe);
  $('.empty').hidden = !!total;
  $('.reset').hidden = !q && !groupe;
  const nom = langue === 'fr' ? 'résultat' : 'result';
  $('[role=status]').textContent = q || groupe ? total + ' ' + nom + (total === 1 || (!total && langue === 'fr') ? '' : 's') : '';
}

function changerLangue(l) {
  langue = l;
  const fr = l === 'fr';
  document.documentElement.lang = l;
  document.title = (fr ? 'Journal des versions' : 'Changelog') + ' · Larsen 3.1.1';
  $('meta[name=description]').content = fr
    ? 'Parcours les 300 améliorations de Larsen 3.1.1, des tournées en trois dates au salut à quatre bras du batteur en passant par les défis du Club.'
    : 'Browse all 300 changes in Larsen 3.1.1, from three-show tours and Club challenges to the drummer’s four-arm salute.';
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
  for (const a of $$('[data-home]')) a.search = '?lang=' + l;
  for (const a of $$('.number')) {
    a.title = (fr ? 'Lien vers la fiche ' : 'Link to change ') + a.textContent;
    a.setAttribute('aria-label', a.title);
  }
  $('.languages').setAttribute('aria-label', fr ? 'Langue' : 'Language');
  $('.groups').setAttribute('aria-label', fr ? 'Rubrique' : 'Category');
  champ.setAttribute('aria-label', fr ? 'Rechercher une amélioration' : 'Search changes');
  champ.placeholder = fr ? 'Mot-clé ou numéro' : 'Keyword or number';
  const url = new URL(location.href);
  url.searchParams.set('lang', l);
  history.replaceState(null, '', url);
  filtrer();
}

// Conserver à l'écran la fiche en cours de lecture malgré les différences de hauteur.
for (const b of $$('[data-lang]')) b.onclick = () => {
  const haut = $('header').getBoundingClientRect().bottom;
  const fiche = $$('#changes section:not([hidden]) li:not([hidden])').find(li => li.getBoundingClientRect().bottom > haut + 20);
  const y = fiche?.getBoundingClientRect().top;
  changerLangue(b.dataset.lang);
  try { localStorage.setItem('larsen.site', langue); } catch {}
  if (fiche && y < innerHeight && fiche.getClientRects().length && $('#changes').getBoundingClientRect().top < haut)
    scrollBy(0, fiche.getBoundingClientRect().top - y);
  else if (champ.value) revenirAuxResultats();
};

function revenirAuxResultats() {
  if ($('#changes').getBoundingClientRect().top < $('header').offsetHeight)
    $('#changes').scrollIntoView();
}
function actualiser() {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  filtrer();
  revenirAuxResultats();
}
for (const b of filtres) b.onclick = () => {
  groupe = Number(b.dataset.group);
  actualiser();
};
champ.oninput = actualiser;
$('.reset').onclick = () => {
  champ.value = '';
  groupe = 0;
  actualiser();
  champ.focus({ preventScroll: true });
};

changerLangue(langueInitiale());
// Les polices de l'affiche peuvent déplacer une ancre de plusieurs écrans.
const cible = document.getElementById(location.hash.slice(1));
if (cible?.matches('li')) document.fonts.ready.then(() => {
  if (location.hash === '#' + cible.id) cible.scrollIntoView();
});
