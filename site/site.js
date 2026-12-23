import '@fontsource/grenze-gotisch/latin-900.css'; import '@fontsource/big-shoulders-display/latin-800'; import '@fontsource/big-shoulders-display/latin-900'; import '@fontsource/barlow-condensed/latin-500.css'; import '@fontsource/barlow-condensed/latin-600.css';
import './site.css'; import FR from './fr.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion:reduce)').matches, M = './media/';

// ─── langue : l'anglais est dans la page, le français dans fr.js ; le choix suit le joueur jusque dans le jeu ───
const EN = { _t: document.title, _d: $('meta[name=description]').content, serie: n => `${n} in a row`, pc: n => `${n}%`, best: n => `Best streak: ${n}`, fins: ['The crowd is already reaching for its bottles.', 'Not bad for a first show.', 'They want an encore.', 'The rooster is getting worried.'], ecoute: t => `Listen to ${t}`, panne: 'The riff could not start on this device. The full game is right here:' };
for (const e of $$('[data-t]')) EN[e.dataset.t] ??= e.innerHTML;
const CLE = 'larsen2.v1'; let L = 'en', T = EN, chansons = []; try { if ((localStorage.getItem('larsen.site') || JSON.parse(localStorage.getItem(CLE) || '{}').lang) === 'fr') L = 'fr'; } catch {}
function langue(l, choix) {
  L = l; T = l === 'fr' ? FR : EN; document.documentElement.lang = l; document.title = T._t; $('meta[name=description]').content = T._d; for (const e of $$('[data-t]')) e.innerHTML = T[e.dataset.t] ?? EN[e.dataset.t]; for (const b of $$('.lg button')) b.setAttribute('aria-pressed', b.dataset.l === l);
  for (const li of $$('#songs li')) { const s = chansons[+li.dataset.i]; li.querySelector('span').textContent = `${l === 'fr' ? s.gf : s.g}, ${s.d}`; li.querySelector('button').setAttribute('aria-label', T.ecoute(s.t)); }
  if (choix) try { localStorage.setItem('larsen.site', l); const j = JSON.parse(localStorage.getItem(CLE) || '{}'); j.lang = l; localStorage.setItem(CLE, JSON.stringify(j)); } catch {}
}
for (const b of $$('.lg button')) b.onclick = () => langue(b.dataset.l, true); langue(L);

// ─── vidéos : elles ne tournent que lorsqu'on les voit ───
const joue = v => { if (!calme) v.play().catch(() => {}); };
const vu = new IntersectionObserver(l => { for (const { target: v, isIntersecting: on } of l) on ? joue(v) : v.pause(); }, { rootMargin: '80px' }); for (const v of $$('#hero,#shows video')) vu.observe(v);

// ─── le film, avec le son ───
const film = $('#film'), fv = film.querySelector('video');
function ouvre() { taire(); R?.stop(); fv.src ||= 'play/menu/ouverture.mp4'; film.hidden = false; $('#hero').pause(); scrollTo({ top: 0, behavior: 'instant' }); fv.currentTime = 0; fv.play().catch(() => {}); film.querySelector('.x').focus({ preventScroll: true }); }
function ferme() { if (film.hidden) return; fv.pause(); film.hidden = true; joue($('#hero')); if (location.hash === '#film') history.replaceState(null, '', location.pathname); $('.film').focus({ preventScroll: true }); }
$('.film').onclick = ouvre; film.querySelector('.x').onclick = ferme; fv.onended = ferme;

// ─── les douze morceaux ───
const son = new Audio(); son.preload = 'none'; let encours = null;
function taire() { son.pause(); encours?.classList.remove('on'); encours = null; }
son.onended = taire; son.ontimeupdate = () => encours?.style.setProperty('--av', son.duration ? son.currentTime / son.duration : 0);
fetch(M + 'songs.json').then(r => r.json()).then(l => { chansons = l; $('#songs ol').append(...l.map((s, i) => { const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), im = new Image(400, 400); li.dataset.i = i; li.style.setProperty('--bpm', s.bpm); b.type = 'button'; im.src = `${M}covers/${s.id}.svg`; im.alt = ''; im.loading = 'lazy'; n.textContent = s.t; b.append(im, document.createElement('i'), document.createElement('u')); li.append(b, n, document.createElement('span'));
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
addEventListener('keydown', e => { if (e.key === 'Escape') { ferme(); if (R?.etat === 'jeu') { R.stop(); arret(); } else if (!fin.hidden) { fin.hidden = true; arret(); } return; } const l = TOUCHES[e.code]; if (l == null || R?.etat !== 'jeu' || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) R.appuie(l, e.timeStamp); });
addEventListener('keyup', e => { const l = TOUCHES[e.code]; if (l != null) R?.lache(l); });
const doigts = new Map(); c.addEventListener('pointerdown', e => { if (!R) return; if (R.etat !== 'jeu') { if (fin.hidden) lance(); return; } const l = R.corde(e.clientX); doigts.set(e.pointerId, l); R.appuie(l, e.timeStamp); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { const l = doigts.get(e.pointerId); if (l != null) { doigts.delete(e.pointerId); R?.lache(l); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { taire(); if (R?.etat === 'jeu') { R.stop(); arret(); } } });
if (location.hash === '#film') ouvre();
