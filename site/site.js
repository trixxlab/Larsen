import '@fontsource/grenze-gotisch/latin-900.css'; import '@fontsource/big-shoulders-display/latin-800'; import '@fontsource/big-shoulders-display/latin-900'; import '@fontsource/barlow-condensed/latin-500.css'; import '@fontsource/barlow-condensed/latin-600.css';
import './site.css'; import FR from './fr.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion:reduce)').matches, M = './media/';

// ─── langue : l'anglais est dans la page, le français dans fr.js ; le choix suit le joueur jusque dans le jeu ───
const EN = { _t: document.title, _d: $('meta[name=description]').content, serie: n => `${n} in a row`, pc: n => `${n}%`, best: n => `Best streak: ${n}`, fins: ['The crowd is already reaching for its bottles.', 'Not bad for a first show.', 'They want an encore.', 'The rooster is getting worried.'], ecoute: t => `Listen to ${t}`, j_s: 'Play it', jouer_s: t => `Play ${t}`, panne: 'The riff could not start on this device. Try the full game here.' };
Object.assign(EN, {
  language: 'Language', highway: 'Playable note highway', expand: 'Enlarge screenshot',
  shots: 'Game screenshots', previous: 'Previous screenshot', next: 'Next screenshot',
  pictures: {
    concert: ['Coq’n’Roll playing La Comète écarlate on five frets in front of the bone dragon', 'Watch the band trade solos and move in time. New lighting picks out the players’ hands and the detailing on ten guitars.'],
    tour: ['High voltage tour ticket for Turbine, Orage magnétique and La Comète écarlate', 'Pick one of four tours and earn nine of the fifteen possible picks across three shows. Your score and progress are saved between gigs.'],
    club: ['The ten Club career challenges for Marteau-Pilon', 'Take on ten challenges in one song, design your own rules or pass the guitar to a friend and take turns. Club records are kept separately.'],
    battle: ['Coq’n’Roll and Octo Diva playing side by side on two note highways', 'Challenge a friend on the same screen. The two controllers respond independently, and the scores you see decide who wins.'],
    precision: ['Precision, Stage and Live automatic charts for Marteau-Pilon', 'After 100 additional training passes, Precision checks questionable hits. The fast-run lock preserves Stage attacks up to 110 ms apart before difficulty scaling.'],
    editor: ['A selected range of Marteau-Pilon in the chart editor, with five lanes and a waveform', 'Select a passage by touch or mouse and listen on repeat. Copy and paste now keeps Fury phrases and individual note lengths in chords.'],
  },
});
for (const e of $$('[data-t]')) EN[e.dataset.t] ??= e.innerHTML;
const CLE = 'larsen2.v1', explicite = new URLSearchParams(location.search).get('lang');
let L = navigator.language?.startsWith('fr') ? 'fr' : 'en', T = EN, chansons = [];
try {
  const saved = localStorage.getItem('larsen.site') || JSON.parse(localStorage.getItem(CLE) || '{}').lang;
  if (['fr', 'en'].includes(saved)) L = saved;
} catch {}
if (['fr', 'en'].includes(explicite)) L = explicite;

const boutons = $$('.shots button'), zoom = $('#zoom'), agrandir = $('.expand');
const photo = $('.expand img'), grande = $('#zoom img'), editeur = $('#chart-screen');
const chemin = cle => M + 'v311/' + cle + '-' + L + '.jpg';
let indice = 0;
function montrer(n) {
  indice = (n + boutons.length) % boutons.length;
  const selection = boutons[indice], cle = selection.dataset.shot;
  const [alt, texte] = T.pictures[cle];
  for (const b of boutons) b.setAttribute('aria-pressed', b === selection);
  photo.src = chemin(cle);
  photo.alt = alt;
  $('.gallery figcaption p').textContent = texte;
  const pos = String(indice + 1).padStart(2, '0') + ' / ' + String(boutons.length).padStart(2, '0');
  $('.position').textContent = pos;
  if (zoom.open) {
    grande.src = photo.src;
    grande.alt = alt;
    $('#shot-name').textContent = pos + ' · ' + selection.querySelector('b').textContent;
  }
}
boutons.forEach((b, i) => b.onclick = () => montrer(i));
agrandir.onclick = () => { zoom.showModal(); montrer(indice); };
$('#zoom [data-label=previous]').onclick = () => montrer(indice - 1);
$('#zoom [data-label=next]').onclick = () => montrer(indice + 1);
$('#zoom [data-t=fermer]').onclick = () => zoom.close();
zoom.onclick = e => { if (e.target === zoom) zoom.close(); };
for (const bloc of [$('.gallery'), zoom]) bloc.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  montrer(indice + (e.key === 'ArrowLeft' ? -1 : 1));
  if (e.target.closest('.shots')) boutons[indice].focus({ preventScroll: true });
});

function retenirLangue(l) {
  try {
    const j = JSON.parse(localStorage.getItem(CLE) || '{}');
    if (j.lang !== l) { j.lang = l; localStorage.setItem(CLE, JSON.stringify(j)); }
  } catch {}
}
function langue(l, choix) {
  L = l; T = l === 'fr' ? FR : EN; document.documentElement.lang = l; document.title = T._t; $('meta[name=description]').content = T._d; for (const e of $$('[data-t]')) e.innerHTML = T[e.dataset.t] ?? EN[e.dataset.t]; for (const b of $$('.lg button')) b.setAttribute('aria-pressed', b.dataset.l === l);
  for (const li of $$('#songs li')) { const s = chansons[+li.dataset.i]; li.querySelector('span').textContent = `${l === 'fr' ? s.gf : s.g}, ${s.d}`; li.querySelector('button').setAttribute('aria-label', T.ecoute(s.t)); const a = li.querySelector('a'); a.textContent = T.j_s; a.setAttribute('aria-label', T.jouer_s(s.t)); }
  for (const e of $$('[data-label]')) e.setAttribute('aria-label', T[e.dataset.label]);
  for (const a of $$('[data-changelog]')) a.href = 'changelog/?lang=' + l;
  $('meta[property="og:title"]').content = 'Larsen 3.1.1 · ' + (l === 'fr' ? 'Précision' : 'Precision');
  $('meta[property="og:description"]').content = T._d;
  $('meta[property="og:image"]').content = 'https://trixxlab.github.io/Larsen/media/v311/concert-' + l + '.jpg';
  editeur.src = chemin('editor');
  editeur.alt = T.pictures.editor[0];
  montrer(indice);
  if (choix) {
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    history.replaceState(history.state, '', u);
    try { localStorage.setItem('larsen.site', l); } catch {}
    retenirLangue(l);
  }
}
for (const b of $$('.lg button')) b.onclick = () => langue(b.dataset.l, true);
langue(L);
if (explicite === L) retenirLangue(L);

// ─── vidéos : elles ne tournent que lorsqu'on les voit ───
const joue = v => { if (!calme) v.play().catch(() => {}); };
const vu = new IntersectionObserver(l => { for (const { target: v, isIntersecting: on } of l) on ? joue(v) : v.pause(); }, { rootMargin: '80px' }); for (const v of $$('#hero,#shows video')) vu.observe(v);

// ─── le film, avec le son ───
const film = $('#film'), fv = film.querySelector('video');
function ouvre() { quitte(); taire(); R?.stop(); fv.src ||= 'play/menu/ouverture.mp4'; film.hidden = false; $('#hero').pause(); scrollTo({ top: 0, behavior: 'instant' }); fv.currentTime = 0; fv.play().catch(() => {}); film.querySelector('.x').focus({ preventScroll: true }); }
function ferme() { if (film.hidden) return; fv.pause(); film.hidden = true; joue($('#hero')); if (location.hash === '#film') history.replaceState(null, '', location.pathname + location.search); $('.film').focus({ preventScroll: true }); }
$('.film').onclick = ouvre; film.querySelector('.x').onclick = ferme; fv.onended = ferme;

// ─── le jeu, dans la page ─── il prend la place de l'affiche ; quitter rend la page telle qu'elle était
const scene = $('#scene'), boite = scene.querySelector('.cadre'); let cadre = null, dou = null;
function entre(id, lien) {
  retenirLangue(L);
  ferme(); taire(); R?.stop(); dou = lien || null; $('#hero').pause(); scene.hidden = false; document.body.classList.add('joue'); $('#top').scrollTop = 0; $('#top').scrollIntoView({ block: 'start', behavior: 'instant' }); if (cadre) sort();
  cadre = document.createElement('iframe'); cadre.title = L === 'fr' ? 'Jouer à Larsen' : 'Play Larsen'; cadre.allow = 'autoplay; gamepad; screen-wake-lock'; cadre.allowFullscreen = true; cadre.src = 'play/#site' + (id ? '/' + id : ''); boite.append(cadre); boite.classList.remove('pret'); if (!/^#play/.test(location.hash)) history.pushState({ jeu: 1 }, '', '#play' + (id ? '/' + id : ''));
}
const sort = () => { cadre?.remove(); cadre = null; }, dire = m => cadre?.contentWindow?.postMessage(m, location.origin);
function quitte(pop) { if (scene.hidden) return; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); sort(); scene.hidden = true; document.body.classList.remove('joue'); joue($('#hero')); if (!pop && /^#play/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); (dou || $('.jouer')).focus({ preventScroll: true }); dou?.scrollIntoView({ block: 'center', behavior: 'instant' }); dou = null; }
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'larsen:pret' && cadre) { boite.classList.add('pret'); cadre.contentWindow.focus({ preventScroll: true }); $('#top').scrollIntoView({ block: 'start', behavior: 'instant' }); } }); addEventListener('popstate', () => { if (!/^#play/.test(location.hash)) { quitte(true); if (location.hash === '#film') ouvre(); else ferme(); } else if (scene.hidden) entre(location.hash.split('/')[1]); });
document.addEventListener('click', e => { const a = e.target.closest('a.jouer'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); entre(a.dataset.s, a); });
scene.querySelector('.x').onclick = () => quitte(); scene.querySelector('.pe').onclick = () => { (cadre?.requestFullscreen ? cadre : boite).requestFullscreen?.({ navigationUI: 'hide' }).then(() => navigator.keyboard?.lock?.(['Escape'])).catch(() => {}); cadre?.contentWindow?.focus(); };
if (!document.fullscreenEnabled) scene.querySelector('.pe').hidden = true; new IntersectionObserver(l => dire(l.at(-1).intersectionRatio > 0.35 ? 'larsen:vu' : 'larsen:cache'), { threshold: [0, 0.35, 0.6] }).observe(scene);

// ─── les douze morceaux ───
const son = new Audio(); son.preload = 'none'; let encours = null;
function taire() { son.pause(); encours?.classList.remove('on'); encours = null; }
son.onended = taire; son.ontimeupdate = () => encours?.style.setProperty('--av', son.duration ? son.currentTime / son.duration : 0);
fetch(M + 'songs.json').then(r => r.json()).then(l => { chansons = l; $('#songs ol').append(...l.map((s, i) => { const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), im = new Image(400, 400); li.dataset.i = i; li.style.setProperty('--bpm', s.bpm); b.type = 'button'; im.src = `${M}covers/${s.id}.svg`; im.alt = ''; im.loading = 'lazy'; n.textContent = s.t; b.append(im, document.createElement('i'), document.createElement('u')); const a = document.createElement('a'); a.className = 'jouer'; a.dataset.s = s.id; a.href = 'play/'; li.append(b, n, document.createElement('span'), a);
  b.onclick = () => { const moi = encours === li; taire(); if (moi) return; R?.stop(); arret(); encours = li; li.classList.add('on'); li.style.setProperty('--av', 0); son.src = `${M}songs/${s.id}.mp3`; son.play().catch(taire); }; return li; })); langue(L); });

// ─── le riff ───
const S = $('#riff'), c = $('#c'), decor = $('#decor'), jeu = S.querySelector('.jeu'), fin = S.querySelector('.fin'), dec = S.querySelector('.dec'), num = n => Math.round(n).toLocaleString(L === 'fr' ? 'fr-FR' : 'en-GB'); let R = null, attente = null, vis = false;
const arret = () => { S.classList.remove('on'); jeu.hidden = true; dec.textContent = ''; };
const charge = () => attente ||= import('./riff.js').then(m => m.riff({ canvas: c, video: decor, base: M, on: {
  coup: (l, pf, G) => { jeu.children[0].textContent = num(G.score); jeu.children[1].textContent = G.streak > 4 ? T.serie(G.streak) : ''; }, rate: () => { jeu.children[1].textContent = ''; },
  temps: (k, n) => { const x = n ? String(n) : ''; if (dec.textContent !== x) dec.textContent = x; if (!n && jeu.children[0].textContent === '') jeu.children[0].textContent = '0'; },
  fin: r => { arret(); const a = Math.round(r.a * 100); fin.querySelector('.pc').textContent = T.pc(a); fin.querySelector('.mot').textContent = `${T.fins[a >= 95 ? 3 : a >= 80 ? 2 : a >= 50 ? 1 : 0]} ${T.best(r.serie)}.`; fin.hidden = false; S.classList.add('on'); fin.querySelector('a').focus({ preventScroll: true }); } } })).then(r => { R = self.__riff = r; S.classList.add('pret'); r.voir(vis); return r; }).catch(e => { console.warn('riff :', e); S.querySelector('.intro p').textContent = T.panne; S.querySelector('.go').outerHTML = `<a class="b o" href="play/">${T.jouer}</a>`; S.querySelector('.clavier').remove(); });
new IntersectionObserver(l => { if (l[0].isIntersecting) charge(); }, { rootMargin: '900px' }).observe(S);
new IntersectionObserver(l => { vis = l.at(-1).isIntersecting; vis ? joue(decor) : decor.pause(); R?.voir(vis); if (!vis && R?.etat === 'jeu') { R.stop(); arret(); } }).observe(S);
async function lance() { taire(); const r = await charge(); if (!r) return; fin.hidden = true; jeu.children[0].textContent = '0'; jeu.children[1].textContent = ''; jeu.hidden = false; S.classList.add('on'); S.scrollIntoView({ block: 'center', behavior: calme ? 'instant' : 'smooth' }); decor.play().catch(() => {}); await r.jouer(); c.focus?.(); document.activeElement?.blur?.(); }
S.querySelector('.go').onclick = S.querySelector('.re').onclick = lance; jeu.querySelector('button').onclick = () => { R.stop(); arret(); };
const TOUCHES = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, F1: 0, F2: 1, F3: 2, F4: 3, KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 };
addEventListener('keydown', e => { if (!scene.hidden && document.activeElement === cadre) return; if (zoom.open) return; if (e.key === 'Escape') { ferme(); if (R?.etat === 'jeu') { R.stop(); arret(); } else if (!fin.hidden) { fin.hidden = true; arret(); } return; } const l = TOUCHES[e.code]; if (l == null || R?.etat !== 'jeu' || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) R.appuie(l, e.timeStamp); });
addEventListener('keyup', e => { const l = TOUCHES[e.code]; if (l != null) R?.lache(l); });
const doigts = new Map(); c.addEventListener('pointerdown', e => { if (!R) return; if (R.etat !== 'jeu') { if (fin.hidden) lance(); return; } const l = R.corde(e.clientX); doigts.set(e.pointerId, l); R.appuie(l, e.timeStamp); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { const l = doigts.get(e.pointerId); if (l != null) { doigts.delete(e.pointerId); R?.lache(l); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { taire(); if (R?.etat === 'jeu') { R.stop(); arret(); } } });
if (location.hash === '#film') ouvre(); else if (/^#play/.test(location.hash)) entre(location.hash.split('/')[1]);
