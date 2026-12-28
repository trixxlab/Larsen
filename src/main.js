import { swap as changeAnalyse, needsReview } from './relecture.js';
import './relecture.css';
import * as THREE from 'three';
import '@fontsource/grenze-gotisch/latin-900.css'; import '@fontsource/big-shoulders-display/latin-800'; import '@fontsource/big-shoulders-display/latin-900';
import '@fontsource/barlow-condensed/latin-500.css'; import '@fontsource/barlow-condensed/latin-600.css';
import './style.css';
import './rappel.css';
import './club.css';
import { clubUI } from './club-ui.js';
import { trial, bonus as clubBonus, configure, feedback, say } from './club.js';
import { tourUI } from './tour.js';
import { trainer as trainerControls, evolve, localSpan } from './trainer.js';
import { median, offsets, riff, beatWindow } from './reprise.js';
import { AudioEngine } from './audio.js'; import { Stage } from './stage.js'; import { Highway } from './highway.js'; import { Post } from './post.js'; import { Game } from './game.js'; import { GuitarGame } from './guitar.js'; import * as LB from './library.js'; import { THEMES } from './themes.js'; import { SONGS_META } from './songs.js'; import { DIFFS, buildChart, songNotes } from './chart.js'; import { listen, arrange, beatAt, VERSION, workers, features, adopt, exact, transcribe, slower } from './analyse.js'; import { gather, readPack, stems, isAudio } from './charts.js'; import { carte } from './analyse.js'; import * as GPU from './gpu.js'; import { Scribe } from './scribe.js'; import { NECKS, GUITARES, TENUES, ECLATS, FEUX, STARS, MODELES, TETES, VISAGES, COUS, DOS, total, fresh } from './loge.js'; import { vestiaire } from './vestiaire.js'; import { monte, detail } from './models.js'; import EarWorker from './ear.worker.js?worker&inline'; import { naming } from './naming.js'; import { U, clamp } from './shared.js'; import { atelier } from './atelier.js'; import { fit } from './pochette.js'; import { Frisson } from './frisson.js'; import { moments } from './moments.js'; import { Hauts, HAUTS, CATS, giver } from './hauts.js'; import { FIN, TEN, GUITARE, TENUE } from './band.js'; import { tr, dec, num, page, lang, locale, LANGS, manque } from './i18n.js'; import { accueil } from './accueil.js'; import { Palmares, lettres } from './palmares.js'; import { Duel, Rival, RIVAUX, LIGNES, TOUCHES2, attribue } from './duel.js'; import { Accordeur, ETAPES, LIBRE, cle, estGuitare, profil } from './manette.js'; import { legal, brancheLicences } from './legal.js'; import { Flow } from './flow.js'; import { rolls } from './jouable.js'; import { DEFIS, vitesse, prime, miroir, basculer, Piment, bilan, pire } from './extras.js';
import { duJour, serie, tenu, gagne } from './jour.js'; import { affiche } from './affiche.js'; import { Quality, TIERS, ORDER } from './quality.js'; import { Input, detect, DEFKEYS, DEFPAD, GKEYS, GPAD, keyName, padName } from './input.js'; import { cover } from './covers.js';

const $ = id => document.getElementById(id), KEY = 'larsen2.v1', copy = x => JSON.parse(JSON.stringify(x)), fr = num;
let warnTimer;
function warnSave() {
  const box = $('persistWarning');
  box.textContent = lang === 'fr' ? 'Sauvegarde impossible. Vérifie l’espace libre avant de quitter.' : 'Could not save. Check your free storage before quitting.';
  box.hidden = false; clearTimeout(warnTimer); warnTimer = setTimeout(() => box.hidden = true, 7000);
}
const sv = { off: 0, spd: 100, nf: false, vb: true, alt: false, song: 'marteau', diff: 1, best: {}, q: 'auto', cap: 0, showfps: false, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, vol: 100, sfx: 100, dev: 'auto', side: 'right', gauche: false, tri: 'ordre', jour: null, afs: null, look: {}, keys: copy(DEFKEYS), pad: copy(DEFPAD), gkeys: copy(GKEYS), gpad: copy(GPAD), play: 'auto', seen: false, rate: 0.7, rup: true, neck: 'acier', star: 'coq', shape: 'galet', flow: 1, updown: true, cale: 1, cols: 'auto', tilt: true, guitares: {}, men: 70, intro_on: true, fx_colere: true, fx_claps: true, fx_lueurs: true, fx_ballons: true, fx_coeur: true, fx_rappel: true, fx_photo: true, fx_pancartes: true, lang, nom: '', bats: {}, web: false, bas: 100, guitare: 'origine', tenue: 'origine', eclat: 'etincelles', feu: 'mele', gpu: true, vus: [], defis: [] };
try { const old = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(sv, old); if (old.star === 'vesper' && !old.look) sv.star = 'coq'; if (old.autooff === false && old.cale == null) sv.cale = 0; delete sv.autooff; const q = sv.look.coq; if (q && !old.v3 && (q.modele === 'fleche' || q.modele === 'origine') && !q.tete && !q.visage && !q.cou && !q.dos && q.tenue === 'origine') delete sv.look.coq; sv.v3 = 1; } catch {} page(document.body); if ('eco' in sv) { if (sv.eco) { sv.q = 'low'; sv.cap = 30; } delete sv.eco; } sv.gkeys.forEach((k, i) => { if (i < 5 && k.length === 1 && k[0] === 'F' + (i + 1) && !sv.gkeys.flat().includes('Digit' + (i + 1))) k.push('Digit' + (i + 1)); }); const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch { warnSave(); } };
$('changelog').search = '?lang=' + lang;
workers(() => new EarWorker()); const A = new AudioEngine(); A.stretcher = slower; A.alt = sv.alt; A.vol = sv.vol / 100; A.sfx = sv.sfx / 100;
const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance', stencil: false }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.debug.checkShaderErrors = !!self.__fixed; // en jeu, la relecture des journaux du compilateur bloquerait l'image
detail(detect().mobile ? 2 : 8, detect().mobile ? 0.5 : 1); const st = new Stage(), necks = {}, post = new Post(R); let hw = (necks[4] = new Highway(4)), gm = false; let state = 'menu', G = null, bot = false, tuto = null, bufs = null, fakeT = 0, W = 0, H = 0, mine = [], screen = 'title', back = 'title', hud = {}, rep = null, scribe = null, PI = null, df = [], vi = 0;
const LIB = () => [...SONGS_META, ...mine]; let song = SONGS_META.find(s => s.id === sv.song) || SONGS_META[0];

// ─── hauts faits : annoncés tout de suite ; le carillon attend la fin du morceau pour ne pas couvrir la musique ───
const ICO = { battle: 'M4 4l9 9M20 4l-9 9M4 20l5-5M20 20l-5-5M7 12l5 5M17 12l-5 5', scene: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8', precision: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7zM12 2v4M12 18v4M2 12h4M18 12h4', serie: 'M3 17l5-5 4 4 9-10M15 6h6v6', fureur: 'M13 2L5 13h6l-1 9 9-12h-6z', moment: 'M12 3l2.6 6 6.4.6-4.9 4.3 1.5 6.4L12 16.9 6.4 20.3l1.5-6.4L3 9.6 9.4 9z', defi: 'M4 19h16M5 15.5L3.5 6.5l4.7 3.6L12 4l3.8 6.1 4.7-3.6L19 15.5z', atelier: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4' }, medal = c => `<i class="med"><svg viewBox="0 0 24 24"><path d="${ICO[c]}"/></svg></i>`;
const wait = []; let tot = 0; function gained(l) { wait.push(...l); if (state !== 'play') A.haut(l.length > 2); if (!tot) toast(); if (state === 'play' && sv.fx_claps) A.clameur(0.35, 1.8); }
function toast() { const h = wait.shift(), e = $('haut'); if (!h) { e.classList.remove('on'); tot = 0; return; } const g = h.gift && gift(h.gift); e.innerHTML = medal(h.cat) + '<em></em><b></b><span></span><u></u>'; e.children[1].textContent = tr('Haut fait'); e.children[2].textContent = h.name; e.children[3].textContent = h.desc; e.children[4].textContent = g ? tr`Dans la loge : ${g}` : ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); tot = setTimeout(toast, (state === 'play' ? 0.8 : 1) * (wait.length ? 2600 : 3800)); }
const GIFT = { neck: [NECKS, tr('manche')], guitare: [GUITARES, tr('finition')], modele: [MODELES, tr('guitare')], tete: [TETES, tr('couvre-chef')], visage: [VISAGES, tr('accessoire')], cou: [COUS, tr('accessoire')], dos: [DOS, tr('accessoire')], tenue: [TENUES, tr('tenue')], eclat: [ECLATS, tr('éclats')], feu: [FEUX, tr('feu d\'artifice')] }, gift = g => { const [k, id] = g.split(':'), x = GIFT[k][0].find(x => x.id === id); return tr`${GIFT[k][1]} « ${x.name} »`; };
const HF = new Hauts(sv, save, gained);

const FR = new Frisson(A, sv); FR.kind = () => (bot ? '' : I.kind);

// ─── commandes ───
const lag = () => (sv.off + (song.off || 0)) / 1000 * A.rate, at = ts => A.time() - lag() - clamp((performance.now() - ts) / 1000, 0, 0.08) * A.rate, free = () => state === 'play' && !bot;
const I = new Input(sv, { playing: () => state === 'play', busy: () => state !== 'menu' || screen === 'settings', key: lit, media: () => { if (gm && G && free() && !deaf.ok) { if ((deaf.n += 2) > 3) mute(); } else if (screen === 'settings') $('kinf').textContent = tr('Ton clavier vient d\'envoyer une touche de son ou de luminosité à la place d\'une touche F. Fn + Échap (ou F Lock) la remet en normal ; sinon, joue avec 1 à 5.'); }, guitar: () => (G ? gm : guitar()), down: (i, ts, dev) => { const n = hw.n; if (du?.deux && attribue(dev) === 1) return joue2(i, ts, true); if (i === n + (gm ? 1 : 0)) return fury(); if (!free()) return; if (i < n) { deaf.ok = true; G.press(i, at(ts)); } else { if (gm && I.kind === 'keys' && !deaf.ok && ++deaf.n > 3) return mute(); if (!deaf.s) { deaf.s = true; if (!tuto) $('coach').textContent = ''; } if (sauter()) return; G.strum(at(ts)); } }, up: (i, ts, dev) => { if (!G || !free()) return; if (du?.deux && attribue(dev) === 1) return joue2(i, ts, false, dev); if (i < hw.n) G.release(i, at(ts)); else if (gm && i === hw.n && dev?.[0] !== 'g') G.lift?.(at(ts)); }, autre: (c, on) => { if (du?.deux && c in TOUCHES2 && free()) joue2(TOUCHES2[c], performance.now(), on, 'k2'); }, whammy: (v, dev) => {
  if (state !== 'play') return;
  const j = du?.deux && attribue(dev) === 1, g = j ? du.G[1] : G, h = j ? hw2 : hw;
  if (h) h.vibre = g?.held?.some(Boolean) || g?.sus ? v : 0;
  A.whammy(Math.max(hw.vibre || 0, hw2?.vibre || 0));
}, guitare: () => { skin(); if (screen === 'settings') sets(); }, perdue: () => { skin(); if (state === 'play') pause(); if (screen === 'settings') sets(); }, back: goBack, nav, padnav, kind: kindUI, pad: () => {} });
const APP = self.__APP; if (APP) self.__PC = true;
const mobile = () => (sv.dev === 'auto' ? I.dev.mobile : sv.dev === 'mobile'); if (sv.afs == null) sv.afs = I.dev.os === 'android' || !!self.__PC; if (sv.dev !== 'auto') I.kind = mobile() ? 'touch' : 'keys';
// frettes jamais reçues alors qu'on gratte : on s'arrête et on explique, avec des cases qui s'allument à chaque touche reçue
const deaf = { ok: false, n: 0, m: 0, s: false };
// notes qui passent : aucune touche reçue, ou des frettes tenues sans jamais gratter
function unheard() { if (!gm || bot || tuto || I.kind !== 'keys' || deaf.s || ++deaf.m !== 10) return; if (!deaf.ok) return deaf.n >= 0 && setTimeout(() => state === 'play' && mute()); $('coach').innerHTML = tr`<b>Il faut aussi gratter</b><span>Tiens la frette, puis appuie sur ${esc(I.hint(5))} quand la note arrive. Pour jouer sans gratter : Réglages, Commandes, Touches directes.</span>`; }
function mute() { deaf.n = -1e9; deaf.m = 0; pause(); document.activeElement?.blur(); $('ktest').hidden = false; $('kc').innerHTML = I.K.slice(0, 5).map((k, i) => `<b data-i="${i}">${k.slice(0, 2).map(x => esc(keyName(x))).join('<br>')}</b>`).join(''); }
function lit(i, on) { if (i < 0) return; if (i < 5 && on) { deaf.ok = true; if (screen === 'paused' && !$('ktest').hidden) $('res').focus(); } for (const id of ['kc', 'bk']) $(id).children[i]?.classList.toggle('p', on); }
// deux façons de jouer : guitare (cinq frettes et on gratte) ou touches directes (quatre cordes). Au doigt, toujours direct.
function guitar() { return I.kind !== 'touch' && (sv.play === 'auto' ? !mobile() : sv.play === 'guitar'); }
const Q = new Quality(R.getContext(), mobile(), () => { const q = Q.tier; post.quality(q.msaa, q.aa); st.quality(q); size(); if (screen === 'settings') qinfo(); }); Q.mode = sv.q;
const fury = () => { if (state === 'play' && !bot) G.activate(); };
// second joueur sur le même écran
function joue2(i, ts, on, dev) { const g = du.G[1], t = at(ts); if (i < 5) on ? g.press(i, t) : g.release(i, t); else if (i === 5) on ? g.strum(t) : dev?.[0] !== 'g' && g.lift(t); else if (on) g.activate(); }
const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function kindUI() {
  document.body.dataset.in = I.kind; const g = G ? gm : guitar(), n = hw.n, h = Array.from({ length: 7 }, (_, i) => I.hint(i)), fr = g ? 5 : 4, k = i => `<kbd>${esc(h[i])}</kbd>`; document.body.classList.toggle('gt', G ? gm : false);
  $('keys').innerHTML = '<b></b>'.repeat(n) + (gm ? '<em></em>' : ''); for (let i = 0; i < n; i++) $('keys').children[i].textContent = h[i]; if (gm) $('keys').lastChild.innerHTML = `${k(5)} ${tr('gratter')}`; $('judge').innerHTML = '<b></b>'.repeat(n); $('fury').querySelector('kbd').textContent = h[fr + (g ? 1 : 0)]; place();
  const fk = Array.from({ length: fr }, (_, i) => k(i)).join(''); $('devl').innerHTML = I.kind === 'touch' ? tr`${{ android: 'Android', ios: tr('Appareil Apple') }[I.dev.os] || tr('Écran tactile')} détecté. Tape sur les cordes du bout des doigts.` : `${I.kind === 'pad' ? tr('Manette détectée') : tr('PC détecté')}. ${g ? tr`Frettes : ${fk}${I.kind === 'keys' && !I.set && I.K.slice(0, 5).every((x, i) => x[1] === 'Digit' + (i + 1)) ? tr(' ou <kbd>1</kbd> à <kbd>5</kbd>') : ''} Gratter : ${k(5)} Fureur : ${k(6)}` : tr`Cordes : ${fk} Fureur : ${k(4)}`}`;
  if (screen === 'club') club.refresh(); if (screen === 'settings') binds(); if (screen === 'tour' && kindUI.g !== g) tour.render(); if (screen === 'songs' && kindUI.g !== g) { list(); if (usage === 'duel') drawBat(); } kindUI.g = g; if (tuto) tuto.i = -1;
}
function neck(n) { if (hw.n === n) return; const o = hw; hw = necks[n] ||= new Highway(n); hw.u.uMeter.value = o.u.uMeter.value; skin(); size(); }
let hw2 = null, du = null, bis = null; const lane = x => { const l = clamp(Math.floor(x / W * 4), 0, 3); return sv.gauche ? 3 - l : l; }, ptr = new Map(), T = $('touch');
const fingers=new Map();
$('glideText').textContent=say('Tactile · glisser sur une autre corde pour la jouer','Touch · slide to another lane to play it');
$('flickText').textContent=say('Tactile · glisser vers le haut pour déclencher la Fureur','Touch · swipe up to activate Fury');
T.addEventListener('pointermove', e => {
  const id=e.pointerId, l=ptr.get(id), f=fingers.get(id);
  if(gm||!free()||l==null||!f||e.pointerType!=='touch')return;
  const x=e.clientX, dx=Math.abs(x-f.x), dy=f.y-e.clientY, next=lane(x);
  if(sv.flick && !f.used && !rep && dy>Math.max(48,.115*H) && dx<.12*W && dx<dy*.5){
    f.used=true;fury();return;
  }
  if(!sv.glide||f.used||next===l||e.clientY<H*.36)return;
  // Hystérésis près des séparations, pour ne pas rejouer le geste à chaque tremblement.
  const atLane=sv.gauche ? 3-l : l;
  if(Math.abs(x/W*4-(atLane+.5))<.61)return;
  const t=at(e.timeStamp), taken=[...ptr.values()].includes(next);
  ptr.set(id,next);
  if(![...ptr.values()].includes(l))G.release(l,t);
  if(!taken)G.press(next,t);
  f.x=x;f.y=e.clientY;
});
T.addEventListener('pointerdown', e => { e.preventDefault(); if (!free() || e.clientY < H * 0.36) return; const l = lane(e.clientX); if (e.pointerType==='touch'){
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if (T.hasPointerCapture?.(e.pointerId)===false && e.isTrusted) T.setPointerCapture(e.pointerId);
  }
  ptr.set(e.pointerId, l); G.press(l, at(e.timeStamp)); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { fingers.delete(e.pointerId); const l = ptr.get(e.pointerId); if (l == null) return; ptr.delete(e.pointerId); if (![...ptr.values()].includes(l) && G && free()) G.release(l, at(e.timeStamp)); });
$('fury').addEventListener('pointerdown', e => { e.preventDefault(); fury(); }); for (const k of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(k, e => e.preventDefault()); T.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
addEventListener('pointerdown', () => document.body.classList.remove('k'), true); addEventListener('layout', () => kindUI());

// ─── affichage ───
function size() { W = innerWidth; H = innerHeight; const d = Q.ratio(W, H, devicePixelRatio || 1); R.setPixelRatio(d); R.setSize(W, H, false); const b = R.getDrawingBufferSize(new THREE.Vector2()); post.size(b.x, b.y); st.resize(W, H); const D2 = du && !du.solo; hw.miroir(sv.gauche); hw2?.miroir(sv.gauche); hw.resize(W, H, D2 ? -1 : 0); hw2?.resize(W, H, 1); st.shift0 = D2 ? 0.44 : W < H * 0.9 ? 0.47 : 0.24; const px = H * d / (2 * Math.tan(0.4)); st.lueurs.px.value = px; for (const s of [st.sparks, st.feux.s, hw.sparks, ...(hw2 ? [hw2.sparks] : [])]) s.m.uniforms.uPx.value = px; place(); }
const wide = () => W >= 640 && W / H >= 1.1;
// cale l'affichage tête haute sur le manche
function place() { const r = document.documentElement.style, y = hw.at(0)[1], gap = Math.abs(hw.at(1)[0] - hw.at(0)[0]), g = Math.min(84, gap * 0.62), bord = [hw.at(-0.75)[0], hw.at(hw.n - 0.25)[0]].sort((a, b) => a - b); r.setProperty('--jf', gap / 3.1 + 'px'); r.setProperty('--dl', bord[0] + 'px'); r.setProperty('--dr', bord[1] + 'px'); r.setProperty('--dy', hw.at(0, -hw.L)[1] + 'px'); for (const [h, id, dy] of [[hw, 'keys', g * 0.55], [hw, 'judge', -g * 0.55 - 34], ...(hw2 && du?.deux ? [[hw2, 'keys2', g * 0.55], [hw2, 'judge2', -g * 0.55 - 34]] : [])]) [...$(id).children].forEach((e, i) => { const bar = e.tagName === 'EM'; e.style.left = h.at(bar ? h.mid : i)[0] + 'px'; e.style.top = Math.min(H - (gm ? 70 : 38), y + dy) + (bar ? 36 : 0) + 'px'; }); }
$('pips').innerHTML = '<i></i>'.repeat(10); addEventListener('resize', () => { size(); if (screen === 'songs' && usage === 'duel') drawBat(); });
function show(id) { if (id && state !== 'play') releaseWake(); if (id !== 'end') pho = null; else $('end').scrollTop = 0; if (screen === 'loge' && id !== 'loge') VE.ferme(); screen = id || 'game'; for (const e of document.querySelectorAll('.scr')) e.classList.toggle('on', e.id === id); document.body.classList.toggle('play', !id || id === 'paused' || (id === 'settings' && state === 'pause')); document.body.classList.toggle('pau', !!id); st.accueil = id === 'title'; if (state === 'menu' && song && ['title', 'loge', 'songs', 'rep', 'part', 'edit'].includes(id)) decor(song.theme); if (id && I.kind !== 'touch') $(id).querySelector({ title: '#go', club: '#clubGo', tour: '#tourPlay', songs: '[aria-selected=true]', edit: '#edp', exp: '#expc', paused: '#res', end: tourLeg ? '#tourNext' : '#e1', settings: '#tabs button', import: '#file', rep: '#rgo', part: '#pb', hauts: '#hcat button', loge: '#ltabs button', dend: '#dre2', pal: '#pals [aria-selected=true]', legal: '#legr', accord: '#acp' }[id] || 'button')?.focus({ preventScroll: true }); }
// un décor donne aussi ses deux couleurs à toute l'interface
const decor = t => { const c = THEMES[t].css, r = document.documentElement.style; r.setProperty('--a', c[0]); r.setProperty('--b', c[1]); if (st.themeId !== t) st.theme(t); };
function paint(t) { decor(t); if (paint.t !== t) { paint.t = t; Q.reset(); } }
st.compile = g => Promise.race([R.compileAsync(g, st.cam, st.scene), new Promise(r => setTimeout(r, 5000))]);
// tour de chauffe : tout ce qui peut apparaître est compilé puis dessiné une fois dans un coin de quatre pixels, pour qu'aucun effet ne fige l'image à sa première sortie
async function chauffe(...L) {
  for (const [s, c] of L) { await Promise.race([R.compileAsync(s, c), new Promise(r => setTimeout(r, 6000))]).catch(() => 0); const cache = [], hors = []; s.traverse(o => { if (!o.visible) { cache.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { hors.push(o); o.frustumCulled = false; } }); if (s === st.scene) st.shade(R); post.coin(() => R.render(s, c)); for (const o of cache) o.visible = false; for (const o of hors) o.frustumCulled = true; }
}
const picks = n => Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'y' : ''}"></i>`).join(''), css = s => THEMES[s.theme].css, rk = (s, d) => s.id + d + ((G ? gm : guitar()) ? 'g' : ''), best = (s, d = sv.diff) => sv.best[rk(s, d)];
const pop = (el, txt, cls) => { if (txt != null) el.textContent = txt; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// ─── programme ───
const hand = (s, d, g = guitar()) => (g ? s.charts : s.charts4)?.[d]; // partition posée telle quelle : communauté ou joueur
const cache = new Map(), chart = (s, d, five) => { const g = five ?? (G ? gm : guitar()), k = s.id + d + g; if (!cache.has(k)) cache.set(k, hand(s, d, g) ? (g ? rolls(exact(hand(s, d, g)), d) : exact(hand(s, d, g))) : s.custom ? arrange(s, d, g ? 5 : 4, s.den || 0) : buildChart(songNotes(s), 60 / s.bpm, s.t0, d, g ? 5 : 4, s.div, s.beats)); return cache.get(k); }, count = c => { let n = 0, l = -1; for (const x of c) if (x.t - l > 0.004) { n++; l = x.t; } return n; };
const OWN = SONGS_META.map(s => s.id);
// recherche et tri du programme ; l'ordre d'origine reste celui de la setlist
let quoi = ''; const TRIS = { ordre: tr('Dans l\'ordre'), titre: tr('De A à Z'), bpm: tr('Par tempo'), note: tr('À battre') }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const vue = () => { const q = plat(quoi.trim()), L = LIB().filter(s => !q || plat([s.title, s.artist, s.style, Math.round(s.bpm)+' bpm'].filter(Boolean).join(' ')).includes(q)), c = { titre: (a, b) => plat(a.title).localeCompare(plat(b.title)), bpm: (a, b) => a.bpm - b.bpm, note: (a, b) => (best(a)?.stars || 0) - (best(b)?.stars || 0) }[sv.tri]; return c ? L.sort(c) : L; };
function outils() { $('mot').placeholder = lang === 'fr' ? 'Chercher' : 'Search'; const D = duJour(OWN), s = SONGS_META.find(x => x.id === D.id), ok = tenu(sv.jour), n = serie(sv.jour); $('mot').hidden = false; $('tri').textContent = TRIS[sv.tri] || TRIS.ordre; $('jour').innerHTML = `<b>${tr('Concert du jour')}</b><span></span>${n ? `<i>${n}</i>` : ''}`; $('jour').children[1].textContent = ok ? tr('Tenu ! Reviens demain') : `${s.title}, ${D.defi.name.toLowerCase()}`; $('jour').classList.toggle('ok', ok); $('jour').title = tr`${s.title} avec le défi ${D.defi.name} : ${D.but} médiators à décrocher. Jours de suite : ${n}.`; }
function trier() { const k = Object.keys(TRIS); sv.tri = k[(k.indexOf(sv.tri) + 1) % k.length]; save(); A.ui(); outils(); list(); $('list').querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function auJour() { const D = duJour(OWN); A.init(); A.ui(); quoi = $('mot').value = ''; sv.defis = [D.defi.id]; save(); outils(); list(); select(SONGS_META.find(x => x.id === D.id)); pop($('jour'), null, 'pop'); }
$('tri').onclick = () => { A.init(); trier(); }; $('jour').onclick = auJour; $('mot').oninput = e => { quoi = e.target.value; list(); const L = vue(); if (L.length && !L.includes(song)) { quiet(); select(L[0], true, true); } }; $('mot').onkeydown = e => { if (e.code === 'Enter' || e.code === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); $('mot').blur(); $('list').querySelector('[aria-selected=true]')?.focus({ preventScroll: true }); } };
// intensité du morceau dans la difficulté choisie : notes par seconde, tranche par tranche
$('clearSearch').onclick = () => { quoi = $('mot').value = ''; list(); select(song); $('mot').focus(); };
function intensite() { const N = wide() ? 40 : 48, D = song.dur, w = D / N, b = Array(N).fill(0), P = secs(song); let l = -1; for (const n of chart(song, sv.diff)) { if (n.t - l > 0.004) b[clamp(Math.floor(n.t / D * N), 0, N - 1)]++; l = n.t; } const mx = Math.max(1, ...b), ou = i => P.find(p => (i + 0.5) * w >= p.a && (i + 0.5) * w < p.z)?.n || '', dit = i => tr`${mmss(i * w)}${ou(i) ? `, ${ou(i)}` : ''} : ${dec(b[i] / w)} notes/s`; bars('prof', b.map((v, i) => [v ? Math.max(0.04, v / mx) : 0, dit(i)])); const k = b.indexOf(mx); if (k < 0) { $('profo').textContent = tr('aucune note'); return; } $('prof').children[k].classList.add('o'); $('profo').textContent = tr`pic à ${dit(k)}`; }
function list() {
  const view = vue();
  $('det').classList.toggle('empty', !view.length); $('clearSearch').hidden = !!view.length; $('play').disabled = !view.length;
  if (!view.length) quiet();
  $('list').innerHTML = view.map((s, i) => `<button role="option" data-i="${i}" aria-selected="${s === song}"><div class="cv">${cover(s, css(s))}</div><div class="tx"><b></b><span></span><div class="stars">${picks(best(s)?.stars || 0)}</div></div></button>`).join('') + (view.length ? '' : `<p class="rien">${tr('Aucun morceau ne correspond.')}</p>`) + tr('<button class="add" id="add"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg><span>Ajouter ma musique</span></button>');
  view.forEach((s, i) => { const t = $('list').children[i].querySelector('.tx'); t.querySelector('b').textContent = s.title; t.querySelector('span').textContent = s.artist || s.style; $('list').children[i].setAttribute('aria-label', s.title); }); $('add').onclick = () => openImport(); details(view);
}
function details(view = vue()) {
  [...$('list').querySelectorAll('[data-i]')].forEach(b => b.setAttribute('aria-selected', view[b.dataset.i] === song)); $('dcov').innerHTML = cover(song, css(song)); $('dt').textContent = song.title; intensite(); $('ds').textContent = `${song.artist || song.style}, ${Math.round(song.bpm)} bpm, ${Math.floor(song.dur / 60)} min ${String(Math.floor(song.dur % 60)).padStart(2, '0')}`;
  $('th').innerHTML = song.custom ? Object.entries(THEMES).map(([k, t]) => `<button role="radio" data-t="${k}" aria-checked="${k === song.theme}">${t.name}</button>`).join('') : ''; $('own').classList.toggle('on', !!song.custom); $('own').classList.remove('ed'); $('det').classList.toggle('cus', !!song.custom); $('del').textContent = tr('Retirer');
  $('diff').innerHTML = DIFFS.map((d, i) => { const c = chart(song, i), n = count(c) / Math.max(1, (c.at(-1)?.t ?? 1) - (c[0]?.t ?? 0)); return `<button role="radio" data-d="${i}" aria-checked="${i === sv.diff}">${d.name}<small>${dec(n)} ${tr('notes/s')}</small></button>`; }).join('');
  drawDefis(); const b = best(song); $('drec').innerHTML = [[tr('Notes'), fr(count(chart(song, sv.diff)))], [tr('Record'), b ? fr(b.score) : tr('à établir')], ...(hand(song, sv.diff) ? [[tr('Partition'), song.src === 'com' && !song.mod?.[sv.diff] ? tr('de la communauté') : tr('de ta main')]] : []), ...(b ? [[tr('Note'), `<span class="stars" role="img" aria-label="${b.stars} / 5">${picks(b.stars)}</span>`]] : [])].map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('');
}
function select(s, scroll = true, listen = true) { song = s; sv.song = s.id; save(); details(); paint(s.theme); st.song(s); fakeT = s.t0; if (scroll) { const e = $('list').querySelector('[aria-selected=true]'); if (e) { vise = !wide() && !rendu(e); clearTimeout(sct); e.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } } if (listen) preview(); }
// un défilement lancé par le jeu ne choisit rien tant qu'il n'est pas arrivé, aussi lent soit-il ; dès que le doigt ou la molette touche la liste, elle reprend la main
let vise = false, sct = 0; const mil = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; };
// arrivé : centré, ou liste en butée (le premier et le dernier ne peuvent pas toujours être centrés)
const rendu = e => { const L = $('list'), d = mil(e) - mil(L); return Math.abs(d) < 8 || (d < 0 ? L.scrollLeft < 2 : L.scrollLeft > L.scrollWidth - L.clientWidth - 2); };
 for (const k of ['pointerdown', 'touchstart', 'wheel']) $('list').addEventListener(k, () => { vise = false; }, { passive: true });
$('list').addEventListener('scroll', () => {
  if (wide()) return; if (vise) { const e = $('list').querySelector('[aria-selected=true]'); if (e && rendu(e)) vise = false; return; }
  clearTimeout(sct); sct = setTimeout(() => { if (vise || screen !== 'songs') return; const c = mil($('list')); let b = null, m = 1e9; for (const e of $('list').querySelectorAll('[data-i]')) { const d = Math.abs(mil(e) - c); if (d < m) { m = d; b = e; } } const s = b && vue()[b.dataset.i]; if (s && s !== song) select(s, false); }, 140);
});
$('list').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; A.init(); const s = vue()[b.dataset.i]; if (s === song && !wide()) return; A.ui(); select(s); };
$('diff').onclick = e => { const b = e.target.closest('[data-d]'); if (b) setDiff(+b.dataset.d); }; function setDiff(d) { A.init(); A.ui(); sv.diff = clamp(d, 0, 3); save(); details(); vue().forEach((s, i) => { $('list').children[i].querySelector('.stars').innerHTML = picks(best(s)?.stars || 0); }); if (sv.tri === 'note') list(); }
function drawDefis() { const L = sv.defis; $('defis').innerHTML = DEFIS.map(d => `<button data-v="${d.id}" aria-pressed="${L.includes(d.id)}" title="${d.desc}">${d.name}</button>`).join(''); $('dfi').textContent = L.length ? tr`${DEFIS.filter(d => L.includes(d.id)).map(d => d.desc).join('. ')}. Score +${Math.round((prime(L) - 1) * 100)} %.` : tr('Défis, pour corser le concert et gonfler le score'); }
$('defis').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; A.init(); A.ui(); sv.defis = basculer(sv.defis, b.dataset.v); save(); drawDefis(); $('defis').querySelector(`[data-v=${b.dataset.v}]`).focus({ preventScroll: true }); };
$('th').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { song.theme = b.dataset.t; LB.edit(bare(song)); list(); paint(song.theme); } };
let usage = 'jeu', dcfg = null; const TITRE = { jeu: tr('Au programme'), duel: tr('Battle'), edit: tr('Quelle partition corriger ?') }, OK = { jeu: tr('Monter sur scène'), duel: tr('Lancer la battle'), edit: tr('Ouvrir l\'éditeur') };
function openSongs(listen = true, u = usage) { run=setup=null; tourLeg = null; usage = u; if (!vue().includes(song)) quoi = $('mot').value = ''; $('songs').dataset.u = u; $('sgt').textContent = TITRE[u]; $('play').textContent = OK[u]; $('bat').hidden = u !== 'duel'; if (u === 'duel') drawBat(); if (old.length) return refresh(); state = 'menu'; outils(); list(); show('songs'); select(song, true, listen); }

// Club : partition séparée, même moteur, ni score ni trophée au palmarès classique.
let run=null, setup=null;
const club = clubUI({ $,show,sv,save,
  read() {
    const lanes=guitar()?5:4;
    return {song,lanes,notes:chart(song,sv.diff,lanes===5),diff:sv.diff,difficulty:DIFFS[sv.diff].name};
  },
  go(config) {
    A.init(); A.ui(); quiet();
    if (config.lanes!==(guitar()?5:4)) return openClub();
    rep=scribe=tourLeg=dcfg=tuto=bis=null; setup=config; run=trial(setup,setup.record);
    start(false);
  },
  leave() { run=setup=null; openSongs(false,'jeu'); }
});
function openClub(reset=false) {
  A.init(); A.ui(); quiet(); G=null; PI=null; run=setup=null;
  state='menu'; kindUI(); club.open(reset);
}
$('clubButton').onclick=()=>openClub(true);
function concertClub() {
  A.stop(); state='end';
  st.finale(!run.lost,G.stars);
  club.finish(G,run);
}


// ─── battle : contre qui ? ───
const face = id => `url(${(self.__img || (p => './' + p))(`loge/v-${id}.webp`)})`, qui = id => STARS.find(x => x.id === id)?.name || '';
const twoPlayers = () => !mobile() && guitar();
function drawBat() {
  const seul = !twoPlayers(), deux = sv.adv === 'deux' && !seul, L = RIVAUX.filter(x => x.id !== sv.star); if (!L.some(x => x.id === sv.riv)) sv.riv = L[0].id; const x = L.find(y => y.id === sv.riv);
  $('batm').innerHTML = [['cpu', tr('Contre l\'ordinateur')], ...(seul ? [] : [['deux', tr('À deux')]])].map(([k, n]) => `<button role="radio" data-v="${k}" aria-checked="${deux === (k === 'deux')}">${n}</button>`).join(''); $('riv').innerHTML = L.map((y, i) => `<button role="radio" data-v="${y.id}" aria-checked="${y.id === sv.riv}" title="${qui(y.id)}"><i style="background-image:${face(y.id)}"></i>${!deux && sv.bats[y.id] ? `<u>${tr('Battu')}</u>` : ''}<span>${qui(y.id)}</span></button>`).join('');
  let n = 0; try { n = [...navigator.getGamepads()].filter(Boolean).length; } catch {} $('bati').textContent = deux ? (n > 1 ? tr`Première manette ou guitare : joueur 1. La suivante : joueur 2. ${qui(x.id)} joue pour le joueur 2.` : n ? tr`Clavier : joueur 1. Manette ou guitare : joueur 2, avec ${qui(x.id)}.` : tr`Joueur 1 : tes touches habituelles. Joueur 2, avec ${qui(x.id)} : frettes ${['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'].map(keyName).join(' ')}, gratter ↓, Fureur Maj droite. Certains claviers perdent des touches à deux : une manette ou une guitare est plus sûre.`) : tr`${qui(x.id)} : ${x.t}. ${tr('La Fureur double tes points et lui envoie un coup bas. Tire la foule à fond de ton côté et c\'est le K.-O.')}`;
}
$('batm').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; A.init(); A.ui(); sv.adv = b.dataset.v; save(); drawBat(); $('batm').querySelector('[aria-checked=true]').focus({ preventScroll: true }); }; $('riv').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; A.init(); A.ui(); sv.riv = b.dataset.v; save(); drawBat(); $('riv').querySelector('[aria-checked=true]').focus({ preventScroll: true }); };
async function battle() { rep = scribe = null; const deux = sv.adv === 'deux' && twoPlayers(), R0 = RIVAUX.find(x => x.id === sv.riv); dcfg = { deux, R: R0 }; decor('cabaret'); start(false); }

// extrait : le groupe joue vraiment un passage du morceau choisi
let pv = 0, pvEnd = 0; async function preview() { const s = song, k = ++pv; A.stop(); await new Promise(r => setTimeout(r, 380)); if (k !== pv || screen !== 'songs' || A.ctx?.state !== 'running') return; try { const b = await sound(s); if (k !== pv || screen !== 'songs' || document.hidden) return; let a = s.hot ?? s.dur * 0.3, z = Math.min(s.dur - 1, a + 20); if (!s.custom) { const c = s.sections.find(x => x.m === 'refrain') || s.sections.find(x => x.m === 'reprise') || s.sections[1], i = s.sections.indexOf(c); a = c.t - 0.3; z = s.sections[Math.min(s.sections.length - 1, i + 1)].t; } A.play(b, a); A.volume(0.6); pvEnd = z; } catch {} }
const quiet = () => { pv++; A.stop(); A.volume(); };

// ─── partie ───
const TIPS = [tr('Si F1 à F5 règlent le son de ton PC, joue avec les chiffres 1 à 5.'), tr('Garde le doigt posé sur les notes longues : elles rapportent jusqu\'au bout.'), tr('Les notes électriques vont par groupes. Réussis le groupe entier pour charger la Fureur.'), tr('Le multiplicateur grimpe toutes les dix notes, jusqu\'à ×4.'), tr('Les rails du manche montrent l\'humeur du public.'), tr('Déclenche la Fureur quand ton multiplicateur est déjà à ×4.'), tr('Les notes défilent trop serrées ? Augmente leur vitesse dans les réglages.')];
const sound = async (s, onP) => (s.custom ? A.own(s.id, () => LB.file(s.id), onP) : A.load(s.id, onP));
async function unlocked() { const c = A.ctx; await Promise.race([c.resume(), new Promise(r => setTimeout(r, 700))]); if (c.state === 'running') return; $('lmsg').textContent = tr('Clique ou appuie sur une touche du clavier pour activer le son.'); await new Promise(r => { const f = () => { c.resume(); removeEventListener('pointerdown', f, true); removeEventListener('keydown', f, true); r(); }; addEventListener('pointerdown', f, true); addEventListener('keydown', f, true); }); }
function loading(s) { $('lbar').style.width = '0'; $('lmsg').textContent = tr('On branche les amplis…'); $('lcov').innerHTML = s ? cover(s, css(s)) : ''; $('ltip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)]; show('load'); state = 'load'; }
async function start(isBot) {
  quiet(); A.renew(); A.ui(); bot = isBot; tuto = null; if (isBot) rep = scribe = null; if (sv.afs && !isBot) full(true); loading(song); try { await unlocked(); bufs = await sound(song, p => { $('lbar').style.width = p * 100 + '%'; }); if (rep) { rep.full = bufs; $('lmsg').textContent = tr('On ralentit le passage…'); bufs = await slowed(rep.rate); } decor(dcfg ? 'cabaret' : song.theme); await ready(); await st.th?.ready; if (dcfg) { $('lmsg').textContent = tr`${qui(dcfg.R.id)} arrive sur scène…`; await st.band.inviter(dcfg.R.id, dcfg.R.look).catch(e => console.warn('rival :', e)); } neck(guitar() ? 5 : 4); await chauffe([st.scene, st.cam], [hw.scene, hw.cam]); } catch (e) { return failLoad(e); } begin();
}
// Tournées. Une date réussie est validée avant même de quitter le bilan.
let tourLeg = null;
const tour = tourUI({ $, sv, save, songs: SONGS_META, guitar, diffs: DIFFS, artwork: s => cover(s, css(s)),
  play(id, leg) {
    usage = 'jeu'; rep = scribe = dcfg = null; tourLeg = leg;
    song = SONGS_META.find(x => x.id === id);
    sv.song = id; save(); A.init(); start(false);
  },
  back() { tourLeg = null; show('title'); $('route').focus({preventScroll:true}); }
});
function tourMenu() {
  A.init(); quiet(); A.ui(); state = 'menu'; tourLeg = null; G = null; pho = null; kindUI();
  tour.render(); show('tour');
}
$('route').onclick = $('tourNext').onclick = tourMenu;
const ready = () => Promise.race([Promise.all([st.ready, hw.ready, VE.prete]), new Promise(r => setTimeout(r, 15000))]).catch(() => 0);
function failLoad(e) { console.error(e); rep = scribe = dcfg = null; $('lmsg').textContent = e?.perdu ? e.message : mine.includes(song) ? tr('Ce morceau n\'a pas pu être relu. Retire-le puis ajoute-le à nouveau.') : tr('Le son n\'a pas pu être chargé.') + (APP ? '' : tr(' Vérifie ta connexion.')); setTimeout(() => tourLeg ? tourMenu() : openSongs(false), 5000); }
const cartons = () => st.pancartes.texte({ nom: sv.nom || '', titre: song.title, star: qui(sv.star) });
function begin() {
  if (setup) run=trial(setup, setup.record);
  I.resetInput(); ptr.clear(); fingers.clear(); pho = null; muet.fill(0);
  finDuel(); G = null; if (!bis) PI = null; df = run || tuto || rep || scribe || bot || dcfg || bis || tourLeg ? [] : sv.defis; A.coupeT?.(); for (const i of ['pass', 'solo', 'ec']) $(i).hidden = true; deaf.n = deaf.m = 0; deaf.s = false; if (!tuto) $('coach').textContent = ''; gm = run ? run.lanes===5 : tourLeg?.guitar ?? (dcfg?.deux ? true : guitar()); neck(gm ? 5 : 4); if (dcfg) { hw2 = necks2[hw.n] ||= new Highway(hw.n); du = { solo: !dcfg.deux && (!gm || !wide() || W < 900), deux: dcfg.deux }; if (du.solo) hw2 = null; skin(); } A.volume(); const beat = 60 / song.bpm, notes = run ? run.version.notes : tuto ? tuto.notes.filter(n=>n.t>=tuto.steps[tuto.chapter||0][0]) : scribe ? [] : bis ? chart(song, sv.diff).filter(n => n.t >= bis.a - 0.05 && n.t < bis.z - 0.02).map(({ sp, ...n }) => n) : rep ? beatWindow(chart(song, sv.diff, gm), rep.a, rep.z) : df.includes('miroir') ? miroir(chart(song, sv.diff, gm), gm ? 5 : 4) : chart(song, sv.diff, gm), di = tuto ? 0 : sv.diff; st.song(song); cartons(); paint(dcfg ? 'cabaret' : song.theme); hw.vis = DIFFS[di].speed * 100 / sv.spd * vitesse(df) ** 0.5; hw.u.uBrume.value = df.includes('brume') ? 1 : 0; hw.flow = new Flow(notes, song, tuto || scribe ? 0 : sv.flow, di); hw.beats = song.beats && !tuto ? song.beats : Array.from({ length: Math.ceil((song.dur - song.t0) / beat) + 8 }, (_, i) => song.t0 + (i - 4) * beat);
  const on = {
    strum: () => hw.strum(), hit: (l, pf, n, e, one, roll) => { if(run&&one) clubBonus(G,run,'hit',pf,e,roll); if (!bot && one && !roll) A.attaque?.(l, hw.n, pf, e, !!du?.deux, 0); muet[0] = 0; A.guitar(true); hw.strike(l, G.fury, pf && !roll); if (sv.vb && I.kind === 'touch' && !bot) navigator.vibrate?.(8); if (!bot && one && !roll) judge(l, pf ? tr('Parfait') : tr('Bien'), pf ? '#fff0c4' : '#d9cfc6', pf ? '' : e < 0 ? tr('un peu tôt') : tr('un peu tard')); },
    miss: l => { if(run) clubBonus(G,run,'miss'); muet[0] = 1; if (!du?.deux || muet[1]) A.guitar(false); if (G?.vies && !G.failed) { G.vies--; if (G.vies) pop($('msg'), G.vies > 1 ? tr('Encore deux ratés') : tr('Plus aucun raté'), 'msg'); else G.meter = 0; } if (!bot) { unheard(); A.miss(l, hw.n, du?.deux ? -1 : 0); judge(l, tr('Raté'), '#ff5a4a', ''); post.hurt.value = Math.max(post.hurt.value, sv.calm ? 0.1 : 0.35); } }, ghost: () => { if(run) clubBonus(G,run,'ghost'); A.miss(null); },
    drop: () => { if(run) clubBonus(G,run,'drop'); A.guitar(false); },
    broke: s => { if (s >= 30) pop($('msg'), tr('Série brisée'), 'msg'); }, streak: s => { pop($('msg'), tr`${s} d'affilée`, 'msg'); st.combo(s); if (sv.fx_claps && s % 100 === 0) A.clameur(0.4, 2.2); mains = s % 50 === 0 ? G.t + 16 * 60 / song.bpm : mains; if (!run && !bot && !tuto && !rep && !scribe) HF.streak(s); }, phrase: () => { if(run) clubBonus(G,run,'charge'); if (!bot) A.charge?.(G.energy >= .5 && !G.fury); if (!bot) pop($('msg'), G.energy >= 0.5 && !G.fury ? tr('Fureur prête') : tr('Fureur +'), 'msg'); }, fury: on => { if (on) { if(run) clubBonus(G,run,'fury'); du?.lance?.(0); A.fury(); if (!tuto) A.cri(sv.star, 0.55); st.boom(1.2); U.uFlash.value = 1.4; pop($('msg'), tr('Fureur !'), 'msg'); } },
    fail: () => { A.stop(); A.boo(); if (sv.fx_colere) A.huee(0.8, 3.2); state = 'end'; setTimeout(() => finish(false), 900); } }; G = scribe ? new Scribe(hw.n, on) : new (gm ? GuitarGame : Game)(notes, di, { bot, nofail: (sv.nf && !df.includes('fil')) || !!tuto || !!rep || !!bis || !!dcfg, on, updown: sv.updown, souple: sv.cale > 0 }); if(run) configure(G,run); if(rep?.demo){ G.bot=true; pop($('msg'),say('Regarde le passage','Watch first'),'msg'); } G.day = duJour(OWN); if (dcfg) lanceDuel(notes, di); if (df.length) { const v = vitesse(df); G.w *= v; G.D = { ...G.D, win: G.D.win * v }; if (df.includes('fil')) { G.nofail = false; G.vies = 3; } }
  kindUI(); hud = {}; $('sng').firstElementChild.textContent = song.title; $('sng').lastElementChild.textContent = ''; const solo = rep || scribe; $('fury').style.display = bot || solo || run?.rule==='rescue' ? 'none' : ''; $('mult').style.display = bot || scribe ? 'none' : ''; $('keys').style.display = bot ? 'none' : ''; $('hst').style.display = solo ? 'none' : ''; $('quit').textContent = scribe ? tr('Garder et quitter') : tr('Quitter la scène'); $('coach').textContent = ''; document.body.classList.toggle('fl', sv.side === 'left'); st.live = true; const last = notes.at(-1) || { t: 5, d: 0 }; G.from = run ? run.version.a-1.6 : bis ? bis.a - 2.4 : tuto ? (tuto.chapter ? tuto.steps[tuto.chapter][0]-1.2 : tuto.from) : rep ? rep.a - 2.2 * rep.rate : 0; G.end = run ? run.version.z+.35 : bis ? bis.z + 0.3 : tuto ? tuto.end : rep ? rep.z + 0.3 : scribe ? song.dur - 0.3 : Math.max(last.t + last.d + 1.6, Math.min(song.fin || song.dur - 0.4, song.dur - 0.4, last.t + last.d + 5)); if (!run && !tuto && !rep && !scribe && !bis) PI = new Piment({ notes, direct: !gm, end: G.end, rate: vitesse(df), rec: bot || du ? null : best(song), solos: du ? [] : moments(song).filter(m => m.k === 'solo'), on: { solo: soloFini } }); state = 'play'; show(null); Q.reset(); A.play(bufs, run || tuto || rep || bis ? G.from : -1.6, vitesse(df)); vi = 0; mains = -9; ci = 0; hw.vibre = 0; if (hw2) hw2.vibre = 0; if (bis) pop($('msg'), tr('Rappel ! Points doublés'), 'msg'); FR.song(tuto ? {} : song); FR.reset(A.from); G.rate=A.rate; wake();
}
// ─── battle ───
const necks2 = {}, muet = [0, 0]; let mains = -9, ci = 0, cb = 0, hu = 0;
function lanceDuel(notes, di) {
  const cfg = du, R0 = dcfg.R, jug = (l, t, c, s) => { if (cfg.deux) judge(l, t, c, s, 'judge2'); }, on = { strum: () => hw2?.strum(), hit: (l, pf, n, e, one, roll) => { if (cfg.deux && one && !roll) A.attaque?.(l, hw2?.n || 5, pf, e, true, 1); muet[1] = 0; if (cfg.deux) A.guitar(true); hw2?.strike(l, du.G[1].fury, pf && !roll); if (one && !roll) jug(l, pf ? tr('Parfait') : tr('Bien'), pf ? '#fff0c4' : '#d9cfc6', pf ? '' : e < 0 ? tr('un peu tôt') : tr('un peu tard')); }, miss: l => { if (cfg.deux) A.miss(l, hw2?.n || 5, 1); muet[1] = 1; if (cfg.deux && muet[0]) A.guitar(false); jug(l, tr('Raté'), '#ff5a4a', ''); }, fury: o => { if (o) { A.fury(); st.boom(1); du.lance(1); } } };
  const G2 = cfg.deux ? new GuitarGame(notes, di, { nofail: true, on, updown: sv.updown, souple: sv.cale > 0 }) : new Rival(notes, di, { nofail: true, on }, R0); if (hw2) { hw2.flow = hw.flow; hw2.vis = hw.vis; hw2.u.uBrume.value = 0; }
  du = Object.assign(new Duel({ $, A, noms: [cfg.deux ? sv.nom || tr('Joueur 1') : sv.nom || qui(sv.star), cfg.deux ? tr('Joueur 2') : qui(R0.id)], avatars: [face(sv.star), face(R0.id)], G: [G, G2], hw: [hw, hw2], vis: hw.vis, solo: cfg.solo, on: { coup: (i, c) => { if (i === 1) { post.hurt.value = Math.max(post.hurt.value, 0.2); pop($('msg'), c.name, 'msg'); } }, ko: i => { G.end = Math.min(G.end, G.t + 1.3); st.boom(1.4); pop($('msg'), tr('K.-O. !'), 'msg'); A.clameur(0.7, 2.6); void i; } } }), { deux: cfg.deux }); st.duel = du; document.body.classList.add('duo'); $('keys2').innerHTML = cfg.deux ? '<b></b>'.repeat(hw.n) + '<em></em>' : ''; $('judge2').innerHTML = cfg.deux ? '<b></b>'.repeat(hw.n) : ''; if (cfg.deux) { const p = attribue('k2') === 1 && ![...navigator.getGamepads?.() || []].some(Boolean); [...$('keys2').children].forEach((e, i) => { e.textContent = p ? i < 5 ? keyName(['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'][i]) : '' : ''; }); if (p) $('keys2').lastChild.innerHTML = `<kbd>↓</kbd> ${tr('gratter')}`; } size();
}
function finDuel() { if (!du) return; du.range?.(); du = null; hw2 = null; st.duel = null; document.body.classList.remove('duo'); $('keys2').innerHTML = $('judge2').innerHTML = ''; size(); }
function bilanDuel() {
  const b = du.bilan(), deux = du.deux, R0 = dcfg.R, noms = du.noms, ga = b.g === 0; st.finale(ga || deux, ga || deux ? 5 : 1); if (sv.fx_claps) ga || deux ? A.clameur(0.7, 4) : A.huee(0.4, 2.4); if (!deux) { if (ga) { sv.bats[R0.id] = Math.max(sv.bats[R0.id] || 0, sv.diff + 1); HF.add('duel'); HF.top('rivaux', Object.keys(sv.bats).length); if (b.ko) HF.add('ko'); } } else HF.add('duo'); save();
  $('dtt').textContent = b.g < 0 ? tr('Match nul') : deux || !ga ? tr`${noms[b.g]} l'emporte` : tr('Victoire !'); $('dts').textContent = `${song.title}, ${DIFFS[sv.diff].name.toLowerCase()}. ${b.ko ? tr`Par K.-O., à ${mmss(G.t)}.` : tr`La foule : ${b.foule} % pour ${noms[0]}, ${100 - b.foule} % pour ${noms[1]}.`}`;
  [['dga', 0, sv.star], ['ddr', 1, R0.id]].forEach(([id, i, s]) => { const f = $(id); f.classList.toggle('g', b.g === i); f.firstElementChild.style.backgroundImage = face(s); f.lastElementChild.textContent = noms[i]; }); $('dtb').innerHTML = LIGNES.map((l, i) => `<tr><td>${b.L[0][i]}</td><th scope="row">${l}</th><td>${b.L[1][i]}</td></tr>`).join(''); G = null; finDuel(); kindUI(); HF.check(); show('dend');
}
$('dre2').onclick = () => { A.init(); begin(); }; $('dau').onclick = () => { dcfg = null; st.band.congedier(); G = null; kindUI(); openSongs(true, 'duel'); };
// ─── rappel : la salle redemande le meilleur passage, points doublés ───
function redemande() {
  const N = chart(song, sv.diff), P = secs(song).filter(p => p.z - p.a > 7 && p.z - p.a < 34).map(p => ({ ...p, n: count(N.filter(n => n.t >= p.a && n.t < p.z)) })).filter(p => p.n > 14).sort((a, b) => b.n / (b.z - b.a) - a.n / (a.z - a.a)), p = P[0]; if (!p) return false;
  bis = { G, PI, df, a: p.a, z: p.z }; A.fondu(1.6); state = 'end'; st.finale(true, G.stars); A.clameur(0.6, 2.2); setTimeout(() => { if (!bis) return; A.rappel(3, 0.6); pop($('msg'), tr('Une autre ! Une autre !'), 'msg'); }, 1100); bis.t = setTimeout(() => { if (bis && state === 'end') begin(); }, 4900); return true;
}
// ─── photo du concert : prise au moment du salut, sans le manche ───
let pho = null; function clic() { const c = R.domElement, w = c.width, h = c.height, r = 1.6, cw = Math.min(w, h * r), ch = cw / r, o = document.createElement('canvas'); o.width = 960; o.height = 600; o.getContext('2d').drawImage(c, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, 960, 600); $('ephi').src = o.toDataURL('image/jpeg', 0.86); requestAnimationFrame(() => $('epho').classList.remove('dev')); }

// long vide : la touche de grattage saute au passage suivant ; après la dernière note, elle conclut le concert
function sauter() {
  if (state !== 'play' || !PI || !G || !PI.E.length) return false; const t = G.t; if (t > PI.z + 1.5) { G.end = Math.min(G.end, t); return true; } const v = PI.vide(t); if (!v) return false; A.play(bufs, v.to, vitesse(df)); G.furthest=v.to; FR.reset(v.to); vi = 0; Q.reset(); U.uFlash.value = 0.5; return true;
}
$('pass').onclick = sauter;
function soloFini(p, pts, s) { if (rep || scribe || tuto) return; if (p >= 1) { st.boom(1.2); st.feux.salve(3, 0.8); } pop($('msg'), p >= 1 ? tr`Solo parfait${bot ? '' : ` +${fr(pts)}`}` : tr`Solo ${p >= 0.95 ? tr('énorme') : p >= 0.85 ? 'solide' : p >= 0.7 ? tr('arraché') : 'fini'} ${Math.round(p * 100)} %${bot ? '' : ` +${fr(pts)}`}`, 'msg'); void s; }
const judge = (l, t, c, s, id = 'judge') => { const e = $(id).children[l]; if (!e) return; e.innerHTML = t + (s ? `<small>${s}</small>` : ''); e.style.color = c; pop(e, null, 'pop'); };
setInterval(() => { if (state === 'play' && I.kind === 'pad') I.poll(); }, 4); let lock = null, wakeID = 0;
function releaseWake() {
  wakeID++; APP?.veille(false);
  try { lock?.release().catch(() => {}); } catch {}
  lock = null;
}
async function wake() {
  if (APP) return APP.veille(true);
  if (lock && !lock.released) return;
  const id = ++wakeID;
  try { const l = await navigator.wakeLock?.request('screen'); if (wakeID === id) lock = l; else await l?.release(); } catch {}
}

// ─── apprentissage ───
async function tutorial() {
  sv.seen = true; save(); rep = scribe = null; song = SONGS_META.find(s => s.id === 'nef'); quiet(); A.renew(); A.ui(); bot = false; loading(song); try { await unlocked(); bufs = await A.load('nef', p => { $('lbar').style.width = p * 100 + '%'; }); await ready(); } catch (e) { return failLoad(e); }
  const g = guitar(), b = 60 / song.bpm, B = n => song.t0 + n * 4 * b, N = [], add = (t, l, d = 0, sp, h) => N.push({ t, l, d, p: l, id: N.length, ...(sp ? { sp } : {}), ...(h ? { h: 1 } : {}) }), hl = () => [0, 1, 2, 3, 4].map(i => I.hint(i));
  for (let i = 0; i < 8; i++) add(B(4 + i / 2), g ? [0, 0, 1, 1, 2, 2, 3, 4][i] : i % 4); [[8, 0], [9, 2], [10, 1], [10.5, 3]].forEach(([m, l]) => add(B(m), l, b * (m > 9.9 ? 1.3 : 2.4))); [[0, 1], [2, 3], [1, 2], [0, 1], [2, 3], g ? [3, 4] : [0, 3]].forEach((c, i) => c.forEach(l => add(B(11.5 + i / 2), l)));
  if (g) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) add(B(15 + r) + i * 0.17, (r % 2 ? 3 - i : i) + (r > 1 ? 1 : 0), 0, 0, i); if (g) { for (let i = 0; i < 9; i++) add(B(19.5) + i * 0.11, 1, 0); for (let i = 0; i < 9; i++) add(B(20.5) + i * 0.11, 3, 0); N.slice(-18).forEach((n, i) => { n.r = i < 9 ? 1 : 2; }); } const z = g ? 7 : 0; for (let i = 0; i < 12; i++) add(B(15 + z + i / 4), [0, 1, 2, 3, 2, 1][i % 6], 0, i < 5 ? 1 : 0); const tch = I.kind === 'touch';
  tuto = { notes: N, from: B(4) - 2.6, end: B(18 + z) + 0.6, i: -1, steps: [[0, g ? tr('Tiens la frette, puis gratte') : tr('Frappe la corde'), () => (tch ? tr('Tape sur une corde quand sa note arrive dans le médiator.') : g ? tr`Garde ${hl().join(', ')} sous les doigts. Quand la note arrive dans le médiator, tiens sa frette et appuie sur ${I.hint(5)}.` : tr`Appuie sur ${hl().slice(0, 4).join(', ')} quand la note arrive dans le médiator.`)], [B(7.6), tr('Tiens la note'), () => (g ? tr('Quand une traînée suit la note, garde la frette jusqu\'au bout. Pas besoin de regratter.') : tr('Quand une traînée suit la note, reste appuyé jusqu\'au bout.'))], [B(11), tr('Deux à la fois'), () => (g ? tr('Un accord : tiens les deux frettes, gratte une seule fois.') : tr('Deux notes côte à côte se frappent ensemble.'))], ...(g ? [[B(14.6), tr('Notes liées'), () => tr('Les notes à dessus blanc s\'enchaînent sans gratter : gratte la première, puis change juste de frette.')], [B(18.9), tr('Roulement'), () => tr`Une bande à chevrons : tiens la frette et martèle ${I.hint(5)} librement jusqu'au bout. Le rythme exact ne compte pas.`]] : []), [B(14.4 + z), tr('Lâche la Fureur'), () => (tch ? tr('Le médiator bleu clignote : touche-le pour doubler ton score.') : tr`Appuie sur ${I.hint(g ? 6 : 4)} pour doubler ton score.`)]] }; begin();
}
function coach(t) { let i = tuto.chapter||0; while (i + 1 < tuto.steps.length && t >= tuto.steps[i + 1][0]) i++; if (i === tuto.i) return; tuto.i = i; const s = tuto.steps[i], c = $('coach'); c.innerHTML = '<b></b><span></span>'; c.firstChild.textContent = s[1]; c.lastChild.textContent = s[2](); if (i === tuto.steps.length - 1) G.energy = Math.max(G.energy, 0.6); }

// ─── fin ───
function finish(ok) {
  if(run) return concertClub();
  let bonus = 0; if (bis) { const b = bis; bis = null; clearTimeout(b.t); bonus = Math.round(G.score * 2); G = b.G; PI = b.PI; df = b.df; G.score += bonus; HF.add('rappel2'); ok = true; } else if (du?.bilan) { ok ? A.fondu() : A.stop(); state = 'end'; return bilanDuel(); } else if (ok && !rep && !scribe && !bot && !tuto && sv.fx_rappel && G.stars >= 4 && redemande()) return;
  if (rep) return pass(); ok && !scribe ? A.fondu() : A.stop(); state = 'end'; if (!bot && !tuto && !scribe) { st.finale(ok, G.stars); if (sv.fx_claps && ok && G.stars >= 2) A.clameur(0.35 + G.stars * 0.08, 5); pho = ok && sv.fx_photo && !document.hidden ? { t: performance.now() + 1100 } : null; $('ephi').removeAttribute('src'); $('epho').hidden = !pho; $('epho').classList.add('dev'); } $('coach').textContent = ''; if (scribe) return written(); if (bot) { G = null; kindUI(); return openSongs(false); } if (tuto) { if (ok) { HF.add('tuto'); HF.check(); } tuto = null; G = null; kindUI(); song = SONGS_META.find(s => s.id === 'marteau'); sv.diff = 0; save(); return openSongs(); }
  const k = rk(song, sv.diff), pr = prime(df), sc = Math.round(G.score * pr), old = sv.best[k]?.score || 0, vrai = ok && (!sv.nf || df.includes('fil')), rec = vrai && sc > old, avant = sv.pal[k] ||= PA.liste(k), t0 = total(sv.best); if (vrai && !rec && sv.best[k] && G.stars > sv.best[k].stars) { sv.best[k].stars = G.stars; save(); } if (rec) { sv.best[k] = { score: sc, stars: Math.max(G.stars, sv.best[k]?.stars || 0), c: PI ? [...PI.c, Math.round(G.score)].map(x => Math.round(x * pr)) : [] }; save(); } const fc = ok && G.unbroken;
  $('ecov').innerHTML = cover(song, css(song)); $('et').textContent = !ok ? tr('Hué par la foule') : fc ? tr('Sans faute') : G.stars >= 4 ? tr('Rappel !') : G.stars >= 2 ? tr('Belle soirée') : tr('Concert fini'); $('es').textContent = `${song.title}, ${DIFFS[sv.diff].name.toLowerCase()}${ok ? '' : tr`. Sorti de scène à ${Math.round(clamp(G.t / G.end) * 100)} %`}${df.length ? tr`. Défis : ${DEFIS.filter(d => df.includes(d.id)).map(d => d.name.toLowerCase()).join(', ')} (score +${Math.round((pr - 1) * 100)} %)` : ''}`; $('tourNext').hidden = !tourLeg;
  $('e1').hidden = !!tourLeg;
  if (tourLeg) {
    const n = tour.finish(tourLeg, { ok, score: sc, stars: G.stars });
    const label = n === 3 ? (lang === 'fr' ? 'Bilan de la tournée' : 'Tour results') : (lang === 'fr' ? 'Retour en tournée' : 'Back to tour');
    $('tourNext').textContent = label + '  ·  ' + n + ' / 3';
  }
  const BL = pire(bilan(G.log, secs(song))); $('epire').classList.toggle('on', !!BL && G.log.length > 40); if (BL) { $('epire').firstElementChild.textContent = tr`Ton passage le plus dur : ${BL.n}, ${Math.round(BL.p * 100)} %.`; $('pireb').onclick = () => { R1 = { id: song.id, a: BL.i, b: BL.i }; tourLeg = null; G = null; kindUI(); state = 'menu'; openRep(); }; } $('est').innerHTML = picks(ok ? G.stars : 0); but(ok, pr, sc, rec ? 0 : old); souvenir = ok && { titre: song.title, groupe: song.artist || song.style, diff: DIFFS[sv.diff].name, score: sc, stars: G.stars, acc: Math.round(G.acc * 100), serie: G.best, fautes: G.miss, defis: DEFIS.filter(d => df.includes(d.id)).map(d => d.name), date: new Date().toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) }; $('affb').hidden = !souvenir; $('esc').textContent = fr(sc); $('erec').textContent = rec ? tr('Nouveau record') : ''; signature(k, vrai ? PA.ajoute(k, { n: '', s: sc, e: G.stars, a: Math.round(G.acc * 100), d: Date.now(), c: df.length }) : null); void avant; $('pirec').onclick = () => corrige(BL ? secs(song)[BL.i].a : 0); $('epho').lastElementChild.textContent = `${song.title}, ${new Date().toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}`; HF.concert(G, FR.M, { ok, diff: sv.diff, shape: sv.shape, dur: clamp(G.t, 0, song.dur) / vitesse(df), defis: df, bat: rec && old > 0, star: sv.star, look: VE.look(), solos: PI?.S || [] }); const nw = fresh(t0, total(sv.best)); $('enew').classList.toggle('on', nw.length > 0); $('enew').firstElementChild.textContent = nw.length ? tr`Débloqué dans la loge : ${nw.map(x => x.name).join(', ')}.` : '';
  $('ed').innerHTML = [[tr('Précision'), tr`${Math.round(G.acc * 100)} %`], [tr('Parfaits'), G.perfect], [tr('Bien'), G.good], [tr('Ratés'), G.miss], [tr('Meilleure série'), G.best],
    ...(G.ghosts?[[say('Coups à vide','Overhits'),G.ghosts]]:[]),
    ...(G.drops?[[say('Tenues lâchées','Dropped holds'),G.drops]]:[]),
    ...(G.phrases?[[say('Phrases complètes','Full phrases'),G.phrases]]:[]), ...(PI?.bonus ? [[tr('Prime des solos'), fr(PI.bonus)]] : []), ...(bonus ? [[tr('Rappel'), '+' + fr(bonus)]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  // précision par tranche, puis écarts de timing
  const n = wide() ? 48 : 30, L = G.log, D = ok ? G.end : Math.max(1, G.t), bins = Array.from({ length: n }, () => []); for (const [t, v] of L) bins[clamp(Math.floor(t / D * n), 0, n - 1)].push([0, 0.7, 1][v]); const tm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  bars('g1', bins.map((b, i) => { const m = b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0; return [b.length ? Math.max(0.04, m) : 0, tr`${tm(i / n * D)} : ${b.length ? tr`${Math.round(m * 100)} %` : tr('aucune note')}`]; }));
  const focus = riff(L, Math.min(D, song.dur));
  $('riffCard').hidden = !focus;
  if (focus) {
    $('riffTitle').textContent = (lang === 'fr' ? 'Riff à travailler' : 'Focus riff')+'   ·   '+mmss(focus.a)+' – '+mmss(focus.z);
    $('riffInfo').textContent = focus.pct + ' %   ·   ' + focus.misses + ' / ' + focus.count + (lang === 'fr' ? ' manqués' : ' missed');
    [...$('g1').children].forEach((el,i) => el.classList.toggle('focusRiff', i*D/n < focus.z && (i+1)*D/n > focus.a));
    $('riffGo').onclick = () => { tourLeg = null; G = null; kindUI(); state = 'menu'; openRep(focus); };
  }
  const E = offsets(L, vitesse(df)), hi = Array(24).fill(0); for (const e of E) hi[clamp(Math.floor((e + 120) / 10), 0, 23)]++; const mx = Math.max(1, ...hi); bars('g2', hi.map((c, i) => [c / mx, tr`${i * 10 - 120} à ${i * 10 - 110} ms : ${c} note${c > 1 ? 's' : ''}`]));
  const md = Math.round(median(E)), many = E.length >= 25, auto = many && sv.cale === 2 && !rep && Math.abs(md) >= 6, off = auto || many && Math.abs(md) >= 12; $('fix').classList.toggle('on', off); if (auto) { const d = Math.round(md * 0.7), o = sv.off; sv.off = clamp(o + d, -250, 350); save(); $('fix').firstElementChild.textContent = tr`Tu frappes en général ${Math.abs(md)} ms trop ${md > 0 ? tr('tard') : tr('tôt')} : le jeu s'est recalé de ${Math.abs(d)} ms.`; $('fixb').style.display = ''; $('fixb').textContent = tr('Annuler'); $('fixb').onclick = () => { sv.off = o; save(); $('fix').firstElementChild.textContent = tr`Décalage remis à ${o} ms.`; $('fixb').style.display = 'none'; }; } else if (off) { $('fixb').textContent = tr('Corriger'); $('fix').firstElementChild.textContent = tr`Tu frappes en général ${Math.abs(md)} ms trop ${md > 0 ? tr('tard') : tr('tôt')}. C'est souvent un retard du son.`; $('fixb').style.display = ''; $('fixb').onclick = () => { sv.off = clamp(Math.round((sv.off + md) / 5) * 5, -250, 350); save(); $('fix').firstElementChild.textContent = tr`Décalage réglé à ${sv.off} ms.`; $('fixb').style.display = 'none'; }; } show('end');
}
// ─── et maintenant ? le prochain médiator, le record tout proche, le concert du jour ───
let souvenir = null; const PALIERS_G = [0.5, 1.2, 2, 2.8, 3.6];
function but(ok, pr, sc, old) {
  const D = G.day || duJour(OWN), L = []; if (ok && song.id === D.id && df.includes(D.defi.id) && !tenu(sv.jour, D.k) && !(sv.jour?.k > D.k)) { if (G.stars >= D.but) { sv.jour = gagne(sv.jour, D.k); save(); A.haut(false); L.push(sv.jour.n > 1 ? tr`Concert du jour tenu, ${sv.jour.n} jours de suite !` : tr('Concert du jour tenu ! Reviens demain pour faire une série.')); } else L.push(tr`Concert du jour : il fallait ${D.but} médiators.`); }
  if (ok && G.stars < 5) { const m = Math.ceil((PALIERS_G[G.stars] * G.base - G.score) * pr); if (m > 0) L.push(tr`Encore ${fr(m)} points et tu avais un médiator de plus.`); } if (ok && old > sc) L.push(tr`Ton record est à ${fr(old - sc)} points.`);
  $('ebut').textContent = L.join(' '); $('ebut').hidden = !L.length;
}
$('affb').onclick = async e => { const b = e.currentTarget; if (!souvenir || b.disabled) return; b.disabled = true; try { const s = $('ephi').src, x = await affiche({ ...souvenir, nom: sv.nom, photo: s.startsWith('data:') ? s : null }); await AT.donne(`Larsen - ${souvenir.titre} - ${tr('affiche')}.jpg`, x, 'image/jpeg'); } catch (x) { console.error(x); } b.disabled = false; };
// ─── signer son score ───
const PA = new Palmares(sv, save); let sgn = null;
function signature(k, x) {
  sgn = x && { k, x }; $('signe').hidden = !x; $('epal').innerHTML = PA.table(k, x); if (!x) return; const n = PA.liste(k).indexOf(x) + 1; $('sigr').textContent = n === 1 ? tr('Premier !') : tr`Place ${n}`; $('sign').value = sv.nom || ''; $('sigh').textContent = I.kind === 'pad' ? (I.guitare != null ? tr('Médiator : changer de lettre. Vert : ajouter. Rouge : effacer. Start : signer.') : tr('Haut et bas : changer de lettre. A : ajouter. B : effacer. Start : signer.')) : ''; if (sv.nom) PA.signe(k, x, sv.nom), $('epal').innerHTML = PA.table(k, x);
}
function signe() { if (!sgn) return; const v = $('sign').value.trim(); if (!v) return $('sign').focus(); PA.signe(sgn.k, sgn.x, v); $('epal').innerHTML = PA.table(sgn.k, sgn.x); $('sigr').textContent = tr('Signé'); A.haut(false); cartons(); $(tourLeg ? 'tourNext' : 'e1').focus({ preventScroll: true }); }
$('sigf').onsubmit = e => { e.preventDefault(); signe(); };
$('epho').onclick = async () => { const s = $('ephi').src; if (s.startsWith('data:')) await AT.donne(`Larsen - ${song.title}.jpg`, await (await fetch(s)).blob(), 'image/jpeg'); };
// ─── mur des records ───
let palS = null, palD = 1, palB = 'title'; function openPal(from = 'title', s = song) { A.init(); A.ui(); quiet(); palB = from; palS = s; palD = sv.diff; drawPal(); show('pal'); $('pals').querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
function drawPal() { const y = $('pals').scrollTop, L = LIB(); $('pals').innerHTML = L.map((s, i) => { const b = PA.liste(rk(s, palD))[0]; return `<button role="option" data-i="${i}" aria-selected="${s === palS}"><b></b><small>${b ? `${fr(b.s)}${b.n ? ' · ' + esc(b.n) : ''}` : '–'}</small></button>`; }).join(''); L.forEach((s, i) => { $('pals').children[i].firstChild.textContent = s.title; }); $('palt').textContent = palS.title; $('pald').innerHTML = DIFFS.map((d, i) => `<button role="radio" data-d="${i}" aria-checked="${i === palD}">${d.name}</button>`).join(''); $('palo').innerHTML = PA.table(rk(palS, palD)); $('pals').scrollTop = y; }
$('pals').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; A.ui(); palS = LIB()[b.dataset.i]; drawPal(); $('pals').querySelector('[aria-selected=true]').focus({ preventScroll: true }); }; $('pald').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; A.ui(); palD = +b.dataset.d; drawPal(); $('pald').querySelector('[aria-checked=true]').focus({ preventScroll: true }); };
$('sco').onclick = () => openPal(); $('palb').onclick = () => openPal('songs'); $('palr').onclick = goBack;
function bars(id, d) { const g = $(id), o = $(id + 'o'); o.textContent = ''; g.innerHTML = d.map(([v]) => `<i style="--v:${Math.round(v * 100)}%"></i>`).join(''); g.setAttribute('role', 'img'); g.setAttribute('aria-label', d.map(x => x[1]).join(', ')); g.onpointerover = g.onpointerdown = e => { const i = [...g.children].indexOf(e.target); if (i < 0) return; for (const c of g.children) c.classList.remove('o'); e.target.classList.add('o'); o.textContent = d[i][1]; }; }
function pause() { if (state !== 'play') return;
  G.suspend?.(); du?.G?.[1]?.suspend?.(); G.resetInput(); du?.G?.[1]?.resetInput(); I.resetInput(); ptr.clear(); fingers.clear();
  hw.vibre = 0; if (hw2) hw2.vibre = 0; A.whammy(0); A.pause(); state = 'pause';
  $('chapter').hidden=!tuto;
  if(tuto) $('chapter').textContent=say('Revoir · ','Repeat · ')+tuto.steps[Math.max(0,tuto.i)][1];
  $('fromPause').hidden=!!(rep||run||tuto||dcfg||bis||tourLeg||bot||scribe);
  $('endRep').hidden=!rep?.history?.length;
  $('ktest').hidden = true; show('paused'); }
$('chapter').onclick=()=>{
  if (!tuto)return;
  tuto.chapter=Math.max(0,tuto.i); A.stop(); begin();
};
function resume() { A.init(); A.resume(); FR.reset(A.from); G.rewind?.(A.from); du?.G?.[1]?.rewind?.(A.from); wake(); state = 'play'; show(null); Q.reset(); }
function leave() { A.stop(); if(run) return openClub(); if (bis) { clearTimeout(bis.t); bis = null; } if (dcfg) { dcfg = null; finDuel(); st.band.congedier(); G = null; kindUI(); return openSongs(false, 'duel'); } if (tourLeg) return tourMenu(); if (scribe) return written(); if (rep?.back) { const f = rep.back; rep = null; G = null; kindUI(); return f(); } rep = null; G = null; tuto = null; kindUI(); openSongs(false); }
function goBack() { if (AC.enCours) return AC.passe(); if (screen === 'trainingEnd')return $('trback').click(); if (screen === 'club') return $('clubBack').click(); if (screen==='clubEnd')return openClub(); if (state === 'play') return pause(); if (screen === 'paused') return resume(); if (screen === 'tour') return $('tourBack').click(); if (tourLeg && screen === 'end') return tourMenu(); if (screen === 'settings') return closeSet(); if (screen === 'songs') { quiet(); return show('title'); } if (screen === 'pal') return palB === 'songs' ? openSongs(false) : show('title'); if (screen === 'accord') return finAccord(); if (screen === 'dend') return $('dau').click(); if (['loge', 'hauts', 'legal'].includes(screen)) return show('title'); if (screen === 'title' || screen === 'intro') return; if (AT.back()) return; if (['import', 'rep', 'part'].includes(screen)) return openSongs(false); if (screen === 'end') { G = null; kindUI(); openSongs(); } }
$('go').onclick = () => { A.init(); A.ui(); if (self.__PC && sv.afs) full(true); openSongs(true, 'jeu'); }; $('duo').onclick = () => { A.init(); A.ui(); openSongs(true, 'duel'); }; $('edt0').onclick = () => { A.init(); A.ui(); openSongs(true, 'edit'); }; $('leg').onclick = () => { A.init(); A.ui(); $('legt').innerHTML = legal(); brancheLicences($('legt')); show('legal'); $('legt').scrollTop = 0; }; $('legr').onclick = goBack; $('pfix').onclick = () => corrige(G?.t || 0); $('tut').onclick = tutorial; $('mine').onclick = () => { openImport(); }; $('sback').onclick = goBack; $('play').onclick = () => { rep = scribe = null; if (usage === 'edit') { A.init(); return AT.edit(); } if (usage === 'duel') return battle(); start(false); };
// ouvre l'éditeur au passage voulu, depuis la pause ou les résultats
function corrige(t) { run=setup=null; tourLeg = null; A.stop(); if (bis) { clearTimeout(bis.t); bis = null; } if (dcfg) { dcfg = null; finDuel(); st.band.congedier(); } rep = scribe = null; G = null; kindUI(); state = 'menu'; if (!$('list').children.length) list(); AT.edit(Math.max(0, t - 1)); } $('watch').onclick = () => start(true); $('pause').onclick = pause; $('res').onclick = resume; $('again').onclick = $('e1').onclick = () => { A.init(); if(tuto)tuto.chapter=0; begin(); }; $('quit').onclick = leave; $('e2').onclick = () => { G = null; kindUI(); openSongs(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'menu') { quiet(); AC.coupe(); } pause(); } else Q.reset(); });
// plein écran : la touche Échap est réservée au jeu quand le navigateur l'accepte ; sinon, en sortir met en pause
const filled = () => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches;
async function full(on) { if (APP) return on ? 0 : APP.ecran(); try { if (on ? filled() : !document.fullscreenElement) return; if (on) { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await navigator.keyboard?.lock?.(['Escape']); } else await document.exitFullscreen(); } catch {} }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { try { navigator.keyboard?.unlock?.(); } catch {} pause(); } });
// dans la page du site : le jeu se met en pause quand on fait défiler ailleurs, et la page sait quand il est prêt
const SITE = self.parent !== self && /^#site(?:\/(\w+))?$/.exec(location.hash); if (SITE) {
  // un élément amené à la vue ne fait défiler que ses propres boîtes, jamais la page qui contient le jeu
  const amene = (e, { behavior, block = 'nearest', inline = 'nearest' } = {}) => { for (let b = e.parentElement; b && b !== document.body; b = b.parentElement) { const c = getComputedStyle(b), q = e.getBoundingClientRect(), r = b.getBoundingClientRect(), d = (a, z, A, Z, m) => m === 'center' ? (a + z - A - Z) / 2 : a < A ? a - A : z > Z ? z - Z : 0, x = /auto|scroll/.test(c.overflowX) && b.scrollWidth > b.clientWidth ? d(q.left, q.right, r.left, r.right, inline) : 0, y = /auto|scroll/.test(c.overflowY) && b.scrollHeight > b.clientHeight ? d(q.top, q.bottom, r.top, r.bottom, block) : 0; if (x || y) b.scrollBy({ left: x, top: y, behavior }); } };
  Element.prototype.scrollIntoView = function (o) { amene(this, typeof o === 'object' ? o : {}); }; const f0 = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (o) { f0.call(this, { ...o, preventScroll: true }); if (!o?.preventScroll) amene(this); };
  addEventListener('message', e => { if (e.origin !== location.origin) return; if (e.data === 'larsen:cache') { AC.loin = true; if (state === 'menu') { quiet(); AC.coupe(); } pause(); } else if (e.data === 'larsen:vu') { AC.loin = false; Q.reset(); } });
}
if (self.__PC && location.hash === '#app') { $('bye').hidden = false; $('bye').onclick = () => self.close(); $('fs').style.display = 'none'; }
 $('fs').onclick = () => full(!document.fullscreenElement); if (!document.fullscreenEnabled || APP) $('fs').style.display = 'none';

// ─── navigation clavier et manette ───
const items = () => [...$(screen)?.querySelectorAll('button,input,#legt,#changelog') || []].filter(e => e.offsetParent !== null && !e.disabled && !['file', 'dir', 'pchart'].includes(e.id));
function move(d) { document.body.classList.add('k'); const L = items(), i = L.indexOf(document.activeElement); L[(i + d + L.length) % L.length]?.focus(); }
function step(d) { const L = vue(); if (!L.length) return; const n = clamp(L.indexOf(song) + d, 0, L.length - 1); if (L[n] !== song) { A.init(); A.ui(); select(L[n]); $('list').children[n].focus({ preventScroll: true }); } }
function nav(e) { if (AC.enCours) { e.preventDefault(); return AC.geste(); } const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.code], f = document.activeElement, range = f?.type === 'range'; if (f?.tagName === 'INPUT' && !['range', 'checkbox'].includes(f.type)) return; if (screen === 'songs' && (k || e.code === 'Enter')) { document.body.classList.add('k'); const own = !f || f === document.body || f.closest('#list'); if (e.code === 'Enter') { if (own && f?.id !== 'add') { e.preventDefault(); $('play').click(); } return; } e.preventDefault(); if (k === 'up') step(-1); else if (k === 'down') step(1); else setDiff(sv.diff + (k === 'left' ? -1 : 1)); return; } if (!k || (range && (k === 'left' || k === 'right'))) return; e.preventDefault(); move(k === 'up' || k === 'left' ? -1 : 1); }
function padnav(k, depart) { if (!k) return; if (AC.enCours) return AC.geste(); if (document.activeElement?.id === 'sign') { if (depart) return signe(); if (lettres($('sign'), k)) return; } if (k === 'back') return goBack(); if (k === 'prev' || k === 'next') { if (screen === 'songs' && usage === 'jeu') return k === 'prev' ? trier() : auJour(); if (screen === 'settings') { const T2 = [...$('tabs').children], i = T2.findIndex(t => t.getAttribute('aria-selected') === 'true'); T2[clamp(i + (k === 'next' ? 1 : -1), 0, T2.length - 1)].click(); } return; } const f = document.activeElement; if (screen === 'songs' && k !== 'ok') return nav({ code: 'Arrow' + k[0].toUpperCase() + k.slice(1), preventDefault() {} }); if (k === 'ok') { if (screen === 'songs' && (!f || f === document.body || (f.closest('#list') && f.id !== 'add'))) return $('play').click(); return f?.click?.(); } if (f?.type === 'range' && (k === 'left' || k === 'right')) { f.value = +f.value + (k === 'left' ? -5 : 5); f.dispatchEvent(new Event('input')); return; } move(k === 'up' || k === 'left' ? -1 : 1); }

// ─── import ───
// application : le dossier des morceaux. Ce qui y arrive est proposé, jamais avalé d'office
const sig = f => `${f.path_ || f.p}|${f.size ?? f.s}`, lazy = f => ({ p: f.p, path_: f.p, name: f.n, size: f.s, type: '', lastModified: f.m, arrayBuffer: async () => { const u = await LB.lire(f.p); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); } }); let neuf = [], nbn = 0;
async function scan() { if (!APP) return; const L = await APP.liste(), V = new Set(sv.vus); neuf = L.filter(f => !V.has(`${f.p}|${f.s}`)); nbn = neuf.filter(f => /\.(mp3|wav|ogg|opus|m4a|aac|flac|mp4|zip|sng)$/i.test(f.n)).length; nbn ? $('mine').dataset.n = nbn : delete $('mine').dataset.n; $('dgo').hidden = !nbn; $('dgo').textContent = nbn > 1 ? tr`Écrire les partitions des ${nbn} nouveaux fichiers` : tr('Écrire la partition du nouveau fichier'); $('dou').textContent = await APP.ou(); }
if (APP) { $('dl').hidden = $('afs').parentElement.hidden = true; $('dos').hidden = false; $('dgo').onclick = () => load(neuf.map(lazy)).then(scan); $('dop').onclick = () => { A.ui(); APP.ouvrir(); }; $('dch').onclick = async () => { A.ui(); if (await APP.choisir(tr('Dossier de tes morceaux'))) { await scan(); } }; $('dre').onclick = async () => { A.ui(); const l = await APP.liste(); if (l.length) load(l.map(lazy)).then(scan); else $('fi').textContent = tr('Le dossier est vide pour l\'instant.'); }; APP.surveille(() => scan().catch(console.error)); addEventListener('load', () => scan().catch(console.error)); }
function openImport() { A.init(); quiet(); state = 'menu'; if (!$('list').children.length) list(); scan().catch(console.error); show('import'); $('fi').textContent = ''; $('web').checked = !!sv.web; $('fd').textContent = mobile() ? tr('Audio, ou partition avec son audio') : tr('ou dépose-les ici, dossiers compris'); $('dl').style.display = mobile() ? 'none' : ''; } $('ib').onclick = goBack;
const fl = $('fl'); for (const k of ['dragover', 'drop', 'dragleave']) addEventListener(k, e => { e.preventDefault(); fl.classList.toggle('over', k === 'dragover'); if (k === 'drop' && state === 'menu' && e.dataTransfer.files.length) dropped(e.dataTransfer).then(load); }); $('file').onchange = $('dir').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) load(f); };
const bare = ({ ...s }) => s, theme = k => ['storm', 'desert', 'comet', 'ossuary', 'foundry', 'fjord', 'nave'][k % 7], cores = () => clamp((navigator.hardwareConcurrency || 2) - 1, 1, mobile() ? 3 : 6);
// dossiers déposés : on les parcourt en gardant le chemin de chaque fichier
async function dropped(dt) { const E = [...dt.items || []].map(i => i.webkitGetAsEntry?.()).filter(Boolean), F = [...dt.files], out = []; if (!E.some(e => e.isDirectory)) return F; const walk = async (e, p) => { if (e.isFile) { const f = await new Promise((ok, ko) => e.file(ok, ko)); f.path_ = p + f.name; out.push(f); return; } const r = e.createReader(); for (;;) { const l = await new Promise((ok, ko) => r.readEntries(ok, ko)); if (!l.length) break; for (const x of l) await walk(x, p + e.name + '/'); } }; for (const e of E) await walk(e, ''); return out; }
// écoute des fichiers et en fait des morceaux à part entière, gardés dans la bibliothèque
async function load(files) {
  carte.on = !mobile() && sv.gpu; const from = screen; A.init(); quiet(); loading(null); $('lmsg').textContent = tr('Lecture des fichiers…'); $('ltip').textContent = ''; const bad = []; let last = null, P = { packs: [], alone: [] }; const aim = from === 'part' && song.custom ? song : null, why = (n, e) => { console.error(n, e); bad.push([n, e?.name === 'EncodingError' || /decode/i.test(e?.message) ? tr('format non reconnu ou fichier abîmé') : e?.message || String(e)]); };
  try { P = await gather([files].flat()); } catch (e) { why(tr('L\'archive'), e); } const dry = P.packs.filter(p => !p.audio.length); if (dry.length === 1 && P.alone.length === 1) dry[0].audio = P.alone.splice(0, 1);
  if (APP) for (const f of [files].flat()) if (f.p) sv.vus.push(sig(f)); if (APP) save(); const real = async f => f?.p ? new File([await f.arrayBuffer()], f.name) : f;
  const J = [...P.packs.map(p => [p.chart.name, p]), ...P.alone.map(f => [f.name, f])];
  for (const [q, [name, x]] of J.entries()) {
    const n = J.length > 1 ? tr`Morceau ${q + 1} sur ${J.length}. ` : '', say = t => { $('lmsg').textContent = n + tr(t); }; say(tr('Décodage du fichier…')); $('ltip').textContent = name; $('lbar').style.width = '0'; const bar = p => { $('lbar').style.width = p * 100 + '%'; };
    try {
      if (x.chart) { for (const k of ['chart', 'ini', 'art']) x[k] = await real(x[k]); x.audio = await Promise.all(x.audio.map(real)); last = await community(x, say, bar, aim); continue; }
      const ab = await x.arrayBuffer(), id = LB.idOf(ab), had = mine.find(s => s.id === id) || old.find(s => s.id === id); let at = x.p; if (APP && !at && isAudio(x.name)) at = await APP.poser(x.name, new Uint8Array(ab)).then(p => { sv.vus.push(`${p}|${ab.byteLength}`); save(); return p; }).catch(e => { console.warn('copie dans le dossier :', e.message); }); if (had && had.ver === VERSION) { if (at && had.path !== at) { had.path = at; LB.edit(bare(had)); } last = had; continue; } old = old.filter(s => s.id !== id);
      last = await study(id, new Blob([ab], { type: x.type }), had || null, say, x.name, ab, at); if (!last.art) say(tr('Recherche de la pochette…')); await picture(last, ab);
    } catch (e) { why(name, e); }
  }
  state = 'menu'; if (last) { const ok = J.length - bad.length; if (ok > 0) { HF.top('imp', mine.length); HF.check(); } song = last; cache.clear(); openSongs(); if (bad.length) $('ds').textContent += `. ${bad.length > 1 ? bad.length + tr(' fichiers n\'ont pas pu être lus') : bad[0][0] + tr(' n\'a pas pu être lu')} (${bad[0][1]}).`; else if (!LB.kept) $('ds').textContent += (lang === 'fr' ? '. Stockage indisponible. Il faudra le rajouter la prochaine fois.' : '. Storage unavailable. Add the file again next time.'); else if (last.sync && last.src === 'com') $('ds').textContent += (lang === 'fr' ? `. Partition recalée de ${dec(last.sync, 2)} s sur ton fichier.` : `. Chart shifted by ${dec(last.sync, 2)} s to match your file.`); } else { show('import'); $('fi').textContent = !J.length && !bad.length ? tr('Aucun fichier audio ni partition là-dedans.') : bad[0][1] === NOAUD ? NOAUD : tr('Ce fichier n\'a pas pu être lu. Essaie un MP3 ou un WAV sans protection. (') + bad[0][1] + ')'; }
}
const NOAUD = tr('Cette partition arrive sans musique. Choisis-la en même temps que son fichier audio, ou ouvre « Partition » depuis un morceau déjà importé.');
// pochette : dans le fichier d'abord, puis en ligne ; l'import n'attend jamais plus de six secondes
async function picture(s, ab) { if (s.art) return; const w = AT.findArt(s, ab).then(k => { if (k && s.art) { LB.edit(bare(s)); if (screen === 'songs') list(); } }).catch(e => console.warn('pochette :', e.message)); await Promise.race([w, new Promise(r => setTimeout(r, 6000))]); }
const keep = async (s, src) => { await LB.put(bare(s), src); mine = [...mine.filter(m => m.id !== s.id), s].sort((a, b) => a.added - b.added); return s; };
// décodage vers l'oreille du jeu : deux canaux à 22 kHz, toutes pistes mélangées
async function pcm(id, src) { return mono(await A.own(id, () => src)); }
async function mono(o) { const l = [o.b, o.g].filter(Boolean), sr = 22050, max = Math.min(Math.max(...l.map(b => b.duration)), 900), oc = new OfflineAudioContext(2, Math.ceil(max * sr), sr); for (const b of l) { const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(); } const x = await oc.startRendering(); return [x.getChannelData(0), x.getChannelData(1), max]; }
// partition de la communauté : avec sa musique, ou posée sur un morceau déjà importé
async function community(p, say, bar, aim) {
  const C = await readPack(p), had0 = p.audio.length ? null : aim; if (!p.audio.length && !had0) throw new Error(NOAUD); const st0 = stems(p.audio), src = had0 ? await LB.file(had0.id) : p.audio.length > 1 ? { b: st0.b, g: st0.g } : p.audio[0], id = had0 ? had0.id : 'c' + LB.idOf(await p.chart.arrayBuffer()) + p.audio.reduce((s, f) => s + f.size, 0).toString(36);
  const had = had0 || mine.find(s => s.id === id); if (had && !had0) return had; const [L, R2, max] = await pcm(id, src); say(tr('Calage de la partition sur la musique…')); const E = await features(L, R2, x => bar(x), cores(), true), r = adopt(C, E, max, L, R2); if (r.ev.length < 5) throw new Error(tr('la partition ne correspond pas à cette musique'));
  const art = had?.art || (p.art ? await fit(p.art).catch(() => null) : null), done = await keep({ ...r, ...(art && { art }), src: 'com', title: had?.title || C.title || p.chart.name.replace(/\.\w+$/, ''), artist: had?.artist || C.artist || '', theme: had?.theme || theme(mine.length), added: had?.added || Date.now(), id, custom: true, ver: VERSION, dur: max, style: tr('Ta musique') }, src); await picture(done, p.audio.length === 1 ? await p.audio[0].arrayBuffer() : null); return done;
}
async function study(id, blob, had, say, name = '', ab = null, at = had?.path) {
  const [L, R2, max] = await pcm(id, blob), r = await listen(L, R2, (p, t) => { say(t); $('lbar').style.width = p * 100 + '%'; }, cores()); if (r.ev.length < 12) throw new Error(tr('trop peu de notes'));
  const nm = had || naming(name, ab), s = { ...r, title: nm.title, artist: nm.artist, theme: nm.theme || theme(mine.length), added: had?.added || Date.now(), id, custom: true, ver: VERSION, dur: max, style: tr('Ta musique'), ...(at && { path: at }), ...(had?.art && { art: had.art }) }; if (had) {
    for (const k of ['den','off']) if (had[k] != null) s[k] = had[k];
    if (had.src !== 'com') { for (const k of ['charts','charts4','mod']) if (had[k]) s[k] = had[k]; }
    else for (const k of ['charts','charts4']) if (had[k]) s[k] = had[k].map((c,i) => had.mod?.[i] ? c : null);
  } return keep(s, blob);
}
// mesure réelle, sur un morceau du jeu : la même écoute au processeur puis avec la carte graphique
const video = () => { const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), s = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; return (s.match(/ANGLE \([^,]*, ([^,(]+)/)?.[1] || s || 'inconnue').replace(/ Direct3D.*$/, '').trim(); };
async function measure() {
  const out = $('mesr'), b = $('mes'); if (b.disabled) return; b.disabled = true; const was = carte.on; try { A.init(); quiet(); out.textContent = tr('Décodage…'); const [L, R2, max] = await mono(await A.load('titan')), T = [], pr = []; await features(L.slice(0, 22050 * 65), R2.slice(0, 22050 * 65), () => {}, cores());
    for (const g of [false, true]) { if (g && !(await GPU.adapter())) break; carte.on = g; const t = performance.now(), E = await features(L, R2, p => { out.textContent = tr`${g ? tr('Avec la carte graphique') : tr('Au processeur')} : ${Math.round(p * 100)} %`; }, cores()); T.push((performance.now() - t) / 1000); pr.push(E.pk.length); }
    const s = x => dec(x) + ' s'; self.__mesure = { T, pr, cores: cores(), video: video() }; out.textContent = tr`Écoute d'un morceau de ${mmss(max)} : ${s(T[0])} au processeur (${cores()} cœurs)` + (T[1] ? tr`, ${s(T[1])} avec la carte graphique. Image affichée par : ${video()}.` : tr`. Pas de calcul possible sur la carte graphique ici. Image affichée par : ${video()}.`) + (T[1] > T[0] ? tr(' Ici, le processeur seul est plus rapide : tu peux décocher la case.') : ''); } catch (e) { console.error(e); out.textContent = tr('La mesure a échoué. (') + (e.message || e) + ')'; } carte.on = was; b.disabled = false;
}
$('mes').onclick = measure;
let old = []; async function refresh() { carte.on = !mobile() && sv.gpu; const L = old; old = []; loading(null); for (const [i, s] of L.entries()) try { if (s.src === 'com') { s.ver = VERSION; await LB.edit(bare(s)); mine = [...mine, s].sort((a, b) => a.added - b.added); continue; } await study(s.id, await LB.file(s.id), s, t => { $('lmsg').textContent = tr`L'écoute s'est améliorée, on reprend tes morceaux (${i + 1} sur ${L.length}). ${t}`; }); } catch (e) { console.error(e); } cache.clear(); openSongs(); }
LB.all().then(async l => { for (const m of l.filter(x => x.retouche)) { const s = SONGS_META.find(s => 'mod:' + s.id === m.id); if (s) for (const k of ['charts', 'charts4']) if (m[k]) s[k] = m[k]; } l = l.filter(x => !x.retouche); cache.clear(); old = l.filter(s => s.ver !== VERSION); l = l.filter(s => s.ver === VERSION); mine = l; const w = l.find(s => s.id === sv.song); if (w) song = w; if (screen === 'songs') list(); else if (w && screen === 'title') { paint(song.theme); st.song(song); fakeT = song.t0; } });
$('ren').onclick = () => { $('own').classList.add('ed'); $('nt').value = song.title; $('na').value = song.artist || ''; $('nt').focus(); }; $('own').onsubmit = e => { e.preventDefault(); $('own').classList.remove('ed'); song.title = $('nt').value.trim() || song.title; song.artist = $('na').value.trim(); LB.edit(bare(song)); list(); };
$('del').onclick = async () => { if ($('del').textContent === tr('Retirer')) { $('del').textContent = tr('Retirer pour de bon ?'); return; } const s = song; if (!(await LB.del(s.id))) { warnSave(); return; } mine = mine.filter(m => m !== s); song = SONGS_META[0]; openSongs(false); };

// ─── répétition : un passage en boucle, ralenti sans changer la hauteur ───
let R1 = { a: 0, b: 0, id: '' };
const secs = s => { const L = s.sections, out = []; L.forEach((x, i) => { const a = i ? x.t : 0, z = L[i + 1]?.t ?? s.dur; if (count(chart(s, sv.diff).filter(n => n.t >= a && n.t < z)) > 1) out.push({ a, z, n: x.n || tr`Partie ${out.length + 1}` }); }); return out.length ? out : [{ a: 0, z: s.dur, n: tr('Tout le morceau') }]; };
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let focusRiff = null;
function trainerRead() {
 const L=secs(song);
 return {song,notes:chart(song,sv.diff),diff:sv.diff,gm:G?gm:guitar(),
  span:focusRiff || {a:L[R1.a]?.a??0,z:L[R1.b]?.z??song.dur}};
}
const trainer=trainerControls({$,sv,save,read:trainerRead,show,
 onSpan(span){focusRiff=span; $('targetRiff').hidden=true; drawRep();},
 back(){rep=null;G=null;kindUI();openSongs(false);},
 replay(span){rep=null;G=null;state='menu';kindUI();openRep({...span,custom:true});}
});
function endTraining(){
 const me=rep;
 A.stop();state='end';$('coach').textContent='';
 trainer.finish(me,G);
}
$('endRep').onclick=()=>{if(rep?.history?.length)endTraining();};
$('fromPause').onclick=()=>{
 const span=localSpan(G.t,song,chart(song,sv.diff,gm));
 A.stop();G=null;rep=null;state='menu';kindUI();openRep({...span,custom:true});
};


function openRep(target = null) {
  focusRiff = target?.count || target?.custom ? target : null;
  $('train').hidden=true; $('rtoggle').setAttribute('aria-expanded','false');
  $('targetRiff').hidden = !target?.count;
  if (target?.count) {
    $('targetRiff').textContent = 'Riff   ·   '+mmss(target.a)+' – '+mmss(target.z)+'    /    '+target.pct+' %';
    $('targetRiff').setAttribute('aria-pressed','true');
    $('targetRiff').onclick = () => { focusRiff = target; drawRep(); };
  }
  quiet(); A.ui(); if (R1.id !== song.id) R1 = { id: song.id, a: 0, b: 0 }; const L = secs(song); R1.a = Math.min(R1.a, L.length - 1); R1.b = Math.min(R1.b, L.length - 1); $('rup').checked = sv.rup; segs(); drawRep(L); show('rep'); }
function drawRep(L = secs(song)) { $('rsec').innerHTML = L.map((x, i) => `<button data-i="${i}" aria-pressed="${!focusRiff && i >= R1.a && i <= R1.b}"><b></b><small>${mmss(x.a)}</small></button>`).join(''); L.forEach((x, i) => { $('rsec').children[i].firstChild.textContent = x.n; }); $('targetRiff').setAttribute('aria-pressed',String(!!focusRiff));
  const a = focusRiff || L[R1.a], z = focusRiff || L[R1.b]; $('repi').textContent = tr`${song.title}, ${DIFFS[sv.diff].name.toLowerCase()}. Passage de ${mmss(a.a)} à ${mmss(z.z)}. Touche une partie, puis une autre pour aller jusque-là.`; trainer.repaint(); }
$('rsec').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; A.ui(); if (focusRiff) { focusRiff = null; R1.a = R1.b = i; } else if (R1.a === R1.b && i !== R1.a) { R1.b = Math.max(R1.a, i); R1.a = Math.min(R1.a, i); } else R1.a = R1.b = i; drawRep(); $('rsec').children[i].focus({ preventScroll: true }); };
$('rup').onchange = e => { sv.rup = e.target.checked; save(); }; $('repb').onclick = openRep; $('rb').onclick = goBack;
$('rgo').onclick = () => { const L = secs(song); scribe = null; rep = { ...trainer.config(), a: focusRiff?.a ?? L[R1.a].a, z: focusRiff?.z ?? L[R1.b].z, rate: sv.rate, n: 0, bufs: new Map() }; start(false); };
// son du passage à une vitesse donnée ; préparé d'avance pour que l'enchaînement ne se voie pas
function slowed(r) { if (r >= 1) return rep.full; const m = rep.bufs; if (!m.has(r)) m.set(r, A.slow(rep.full, rep.a - 2.4 * r, rep.z + 1.4, r)); return m.get(r); }

async function pass() {
  if (rep.demo) {
    rep.demo=false; A.stop(); begin(); pop($('msg'),say('À toi !','Your turn!'),'msg'); return;
  }
  if (!rep.back && rep.rate >= 1 && G.acc >= 0.9 && G.log.length >= 8) { HF.add('rep'); HF.check(); }
  if(rep.back){ rep.n++;A.stop();begin();return; }
  const me=rep, old=me.rate;
  const {stop,rate,win,p}=evolve(me,G,sv.rup);
  if(stop) return endTraining();
  A.stop(); state='load'; me.rate=rate; let b;
  try { b = await slowed(me.rate); } catch (e) { if (rep === me) failLoad(e); return; } if (rep !== me) return; bufs = b; begin(); const r = Math.round(me.rate * 100); pop($('msg'), old!==rate ? tr`${p} %, on passe à ${r} %` : win ? tr`${p} %, c'est su` : tr`${p} %, encore`, 'msg');
}

// ─── partition : densité, calage, écriture ───
const DEN = [[-2, tr('Aérée')], [-1, tr('Légère')], [0, tr('Normale')], [1, tr('Dense')], [2, tr('Chargée')]];
function openPart() { quiet(); A.ui(); drawPart(); show('part'); }
function drawPart() {
  AT.paint(); $('pcm').textContent = '';
  const player=song.custom && song.src!=='com', en=lang!=='fr';
  const choose=$('methodes'), analyse=song.analyse;
  choose.hidden=!player||!song.autre;
  $('reecoute').hidden=!needsReview(song);
  $('reecoute').textContent=en?'Analyse with the new model':'Analyser avec le nouveau modèle';
  $('methLabel').textContent=en?'Auto chart':'Partition automatique';
  for(const el of choose.querySelectorAll('button')){
    const active=analyse?.model===el.dataset.model;
    el.setAttribute('aria-pressed',String(active));
    const set=[song,song.autre,song.tiers].find(o=>o?.analyse?.model===el.dataset.model);
    el.hidden=!set;
    const label=el.dataset.model==='precision'?(en?'Precision':'Précision'):el.dataset.model==='scene'?(en?'Stage':'Scène'):'Live';
    el.textContent=set?label+' · '+fr(set.ev.length):label;
  }
  const locked=!!analyse?.guard,guard=$('proteger');
  guard.hidden=!player||analyse?.model!=='precision'||!song.protection||!!hand(song,sv.diff);
  guard.setAttribute('aria-pressed',String(locked));
  const plus=Math.abs((song.protection?.ev?.length??0)-(song.ev?.length??0));
  guard.textContent=(en?(locked?'Fast runs locked':'Lock fast runs'):(locked?'Rafales verrouillées':'Verrouiller les rafales'))+' · +'+fr(plus);
  guard.title=en?'Keep all Stage attacks 110 ms apart or closer.':'Conserve les attaques de Scène espacées de 110 ms ou moins.';
  $('methInfo').hidden=!player||!analyse;
  $('methInfo').textContent=hand(song,sv.diff)
    ?(en?'Your edited chart has priority here.':'Ta partition manuelle reste prioritaire à ce niveau.')
    :analyse?.fallback?(en?'Few guitar attacks. Includes other instruments.':'Peu de guitare détectée. Les autres instruments complètent la partition.')
    :locked?(en?'All Stage attacks within 110 ms are kept before difficulty filtering.':'Toutes les attaques de Scène à 110 ms ou moins sont gardées avant le filtre de difficulté.')
    :analyse?.model==='precision'?(en?'Checks weak attacks and recovers fast runs. Counts before difficulty filtering.':'Filtre les attaques douteuses et complète les rafales. Totaux avant le filtre de difficulté.')
    :song.autre?(en?'Compare detected attacks before difficulty filtering.':'Compare les attaques détectées avant le filtre de difficulté.')
    :(en?'Only one usable analysis.':'Une seule analyse exploitable.');
  const h = hand(song, sv.diff), com = song.src === 'com' && h && !song.mod?.[sv.diff], n = fr(count(chart(song, sv.diff))); $('pinf').textContent = tr`${song.title}, ${DIFFS[sv.diff].name.toLowerCase()} : ${n} notes. ${com ? tr`Partition de la communauté${song.by ? tr`, par ${song.by}` : ''}.` : h ? tr('Partition écrite de ta main.') : tr('Partition écrite par le jeu à l\'écoute.')}`;
  $('den').innerHTML = DEN.map(([v, t]) => `<button role="radio" data-v="${v}" aria-checked="${(song.den || 0) === v}">${t}</button>`).join(''); $('denr').style.display = h || !song.custom ? 'none' : ''; for (const e of [$('soff').parentElement, $('write'), $('pchart').parentElement, document.querySelector('#part .poc')]) e.style.display = song.custom ? '' : 'none'; $('soff').value = song.off || 0; $('soffv').textContent = `${song.off || 0} ms`; $('pauto').style.display = h || song.src === 'com' ? '' : 'none'; $('pauto').textContent = tr('Revenir à la partition du jeu');
}
// morceaux du jeu : seules les partitions retouchées sont gardées, à côté des morceaux du joueur
const garde = s => LB.edit(s.custom ? bare(s) : { id: 'mod:' + s.id, retouche: 1, charts: s.charts, charts4: s.charts4 });
const redo = () => { garde(song); cache.clear(); drawPart(); }; $('den').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; A.ui(); song.den = +b.dataset.v; redo(); $('den').querySelector('[aria-checked=true]').focus(); }; $('soff').oninput = e => { song.off = +e.target.value; $('soffv').textContent = `${song.off} ms`; }; $('soff').onchange = () => LB.edit(bare(song));
// Les imports Live restent jouables sans réanalyse forcée.
$('methodes').onclick=e=>switchProfile(e.target.closest('button[data-model]'),false);
$('proteger').onclick=()=>switchProfile($('proteger'),true);
async function switchProfile(btn,lock){
  if(!btn||(!lock&&btn.getAttribute('aria-pressed')==='true')||!song.autre||$('methodes').ariaBusy==='true')return;
  const prev=song,next=changeAnalyse(prev,lock?'lock':btn.dataset.model);
  if(prev===next)return;
  $('methodes').ariaBusy='true';
  try {
    const ok=await LB.edit(bare(next));
    if(!ok){$('methInfo').textContent=lang==='fr'?'Stockage indisponible. Analyse inchangée.':'Could not save. Analysis unchanged.';return;}
    Object.assign(prev,next);
    cache.clear();
    if(song===prev && screen==='part'){drawPart();btn.focus();}
  }finally{$('methodes').ariaBusy='false';}
};
$('reecoute').onclick=async()=>{
  const s=song;
  if(!needsReview(s))return;
  A.init();quiet();loading(null);carte.on=!mobile()&&sv.gpu;
  try {
    const updated=await study(s.id,await LB.file(s.id),s,t=>{$('lmsg').textContent=tr(t)});
    song=updated;cache.clear();state='menu';openPart();
  }catch(e){state='menu';openPart();$('pcm').textContent=e.message;}
};
$('part1').onclick = openPart; $('pb').onclick = goBack; $('pchart').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) load(f); };
$('pauto').onclick = async () => { const s = song; if (s.src !== 'com') { const k = guitar() ? 'charts' : 'charts4'; s[k][sv.diff] = null; return redo(); } if ($('pauto').textContent !== tr('Lancer la réécoute (la partition actuelle est remplacée)')) { $('pauto').textContent = tr('Lancer la réécoute (la partition actuelle est remplacée)'); return; } loading(null); try { await study(s.id, await LB.file(s.id), s, t => { $('lmsg').textContent = tr(t); }); song = mine.find(m => m.id === s.id); cache.clear(); openSongs(); } catch (e) { failLoad(e); } };
const AT = atelier({ garde, usage: () => usage, did: k => { HF.add(k); HF.check(); }, A, LB, sv, save, bare, cache, chart, guitar, sound, show, list, loading, count, song: () => song, screen: () => screen, cover: s => cover(s, css(s)), fail: failLoad, part: () => { state = 'menu'; drawPart(); show('part'); }, songs: () => openSongs(false), test: (t, back) => { scribe = null; rep = { a: Math.max(0, t), z: Math.min(song.dur, t + 40), rate: 1, n: 0, bufs: new Map(), back }; start(false); } });
// écrire en jouant : le morceau défile, chaque frappe devient une note
$('write').onclick = () => { rep = null; scribe = true; start(false); };
function written() {
  const g = gm, c = G ? transcribe(song, G.rec, hw.n) : []; scribe = null; G = null; kindUI(); const ok = c.length >= 8; if (ok) { const k = g ? 'charts' : 'charts4'; song[k] = [...(song[k] || [null, null, null, null])]; song[k][sv.diff] = c; if (song.src === 'com') song.mod = { ...song.mod, [sv.diff]: 1 }; LB.edit(bare(song)); cache.clear(); }
  openSongs(false); $('ds').textContent = ok ? tr`Ta partition est enregistrée en ${DIFFS[sv.diff].name} : ${fr(count(chart(song, sv.diff)))} notes.` : tr('Trop peu de notes jouées, rien n\'a été enregistré.');
}

// ─── loge ───
function skin() { const pal = sv.cols === 'auto' ? I.guitare != null ? 'guitare' : 'larsen' : sv.cols; for (const h of [hw, hw2]) if (h) { if (h.shape !== sv.shape) h.setShape(sv.shape); h.couleurs(pal); h.u.uSkin.value = Math.max(0, NECKS.findIndex(n => n.id === sv.neck)); } st.feux.style = sv.feu; for (const h of [hw, hw2]) if (h) h.sparks.m.uniforms.uForme.value = Math.max(0, ['etincelles', 'petales', 'foudre', 'givre', 'etoiles'].indexOf(sv.eclat)); }
const VE = vestiaire({ $, sv, save, st, A, HF, pop, calme: () => sv.calm, applique: l => { for (const p of Object.values(st.band.p)) p.moi.value = p.id === st.band.star ? 1 : 0; FIN.value = Math.max(0, GUITARE.indexOf(l.guitare)); TEN.value = Math.max(0, TENUE.indexOf(l.tenue)); skin(); } });
function openLoge() { A.init(); A.ui(); quiet(); show('loge'); VE.ouvre(); if (!sv.vu3) { sv.vu3 = 1; save(); $('neuf').hidden = true; } }
// ─── menu des hauts faits ───
let hcat = ''; function openHauts() { A.init(); A.ui(); quiet(); HF.check(); drawHauts(); show('hauts'); }
function drawHauts() {
  const n = HAUTS.filter(h => HF.has(h.id)).length; $('hn').textContent = tr`${n} sur ${HAUTS.length}`; $('hbar').style.width = n / HAUTS.length * 100 + '%'; $('hcat').innerHTML = [['', tr('Tous')], ...CATS].map(([k, l]) => `<button role="radio" data-v="${k}" aria-checked="${k === hcat}">${l}</button>`).join('');
  $('hlist').innerHTML = HAUTS.filter(h => !hcat || h.cat === hcat).map(h => { const d = sv.hf[h.id], v = HF.value(h); return `<li class="${d ? 'y' : ''}">${medal(h.cat)}<div><b>${h.name}</b><p>${h.desc}</p>${d ? '' : h.goal > 1 ? `<span class="pg"><i style="width:${v / h.goal * 100}%"></i></span>` : ''}<small>${[d ? tr('Obtenu le ') + new Date(d).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) : h.goal > 1 ? tr`${fr(v)} sur ${fr(h.goal)}` : '', h.gift ? (d ? tr`A ouvert : ${gift(h.gift)}` : tr`Ouvre : ${gift(h.gift)}`) : ''].filter(Boolean).join('. ')}</small></div></li>`; }).join(''); $('hlist').scrollTop = 0;
}
$('hf').onclick = openHauts; $('hfb').onclick = goBack; $('hcat').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; A.ui(); hcat = b.dataset.v; drawHauts(); $('hcat').querySelector('[aria-checked=true]').focus({ preventScroll: true }); }; $('hlog').onclick = openLoge;
$('log').onclick = openLoge; $('lgb').onclick = goBack; $('newb').onclick = () => { tourLeg = null; G = null; kindUI(); state = 'menu'; openLoge(); };

// ─── réglages ───
const SEG = { q: [['auto', 'Auto'], ...ORDER.map(k => [k, TIERS[k].name])], cap: [[0, 'Maximum'], [60, '60'], [30, '30']], rate: [0.5, 0.6, 0.7, 0.8, 0.9, 1].map(x => [x, tr`${x * 100} %`]), dev: [['auto', 'Auto'], ['pc', 'PC'], ['mobile', tr('Tactile')]], side: [['left', tr('À gauche')], ['right', tr('À droite')]], play: [['auto', 'Auto'], ['guitar', tr('Guitare')], ['direct', tr('Touches directes')]], cale: [[0, tr('Jamais')], [1, tr('Pendant le morceau')], [2, tr('Toujours')]], cols: [['auto', 'Auto'], ['larsen', 'Larsen'], ['guitare', tr('Guitare de jeu')], ['contraste', tr('Contraste')]], flow: [[0, tr('Fixe')], [0.5, tr('Douce')], [1, tr('Marquée')], [1.45, tr('Extrême')]] }, TABS = [['img', tr('Image')], ['son', tr('Son')], ['cmd', tr('Commandes')], ['jeu', tr('Jeu')], ['spe', tr('Spectacle')]]; let tab = 'img', cal = null;
const qinfo = () => { const b = R.getDrawingBufferSize(new THREE.Vector2()); $('qi').textContent = tr`${sv.q === 'auto' ? tr`Niveau choisi pour ton appareil : ${Q.tier.name.toLowerCase()}. ` : ''}Rendu en ${b.x} × ${b.y}.${sv.q === 'auto' ? '' : tr(' Si le jeu saccade, descends d\'un cran ou repasse en automatique.')}`; };
function binds() { const gt = guitar(), names = gt ? [tr('Frette 1'), tr('Frette 2'), tr('Frette 3'), tr('Frette 4'), tr('Frette 5'), tr('Gratter'), tr('Fureur')] : [tr('Corde 1'), tr('Corde 2'), tr('Corde 3'), tr('Corde 4'), tr('Fureur')]; $('pi').textContent = gt ? tr('Cinq frettes : tu tiens la frette, puis tu grattes. Les notes à dessus blanc se jouent sans gratter.') : tr('Quatre cordes : une touche, une note.'); for (const [id, k, nm, l] of [['bk', 'keys', keyName, I.K], ['bp', 'pad', padName, I.P]]) { $(id).style.gridTemplateColumns = `repeat(${l.length},1fr)`; $(id).innerHTML = l.map((x, i) => `<button data-i="${i}"><small>${names[i]}</small><span></span></button>`).join(''); [...$(id).children].forEach((b, i) => { b.lastChild.textContent = l[i].length ? k === 'keys' && gt && i < 5 ? l[i].slice(0, 2).map(nm).join(tr(' ou ')) : nm(l[i][0]) : 'aucune'; b.onclick = () => { if (I.bind) binds(); const c = $(id).children[i]; c.classList.add('w'); c.lastChild.textContent = '…'; I.bind = { kind: k, i, done: () => { save(); kindUI(); binds(); $(id).children[i].focus(); } }; }; }); } let g = null; try { g = [...navigator.getGamepads()].find(Boolean); } catch {} $('padi').textContent = g ? tr('Manette branchée. Touche une case, puis appuie sur le bouton voulu.') : tr('Branche une manette et appuie sur un bouton pour la réveiller.'); $('devo').textContent = I.dev.label + tr(' détecté'); }
function segs() { for (const s of document.querySelectorAll('.seg[data-k]')) { const k = s.dataset.k; s.setAttribute('role', 'radiogroup'); s.innerHTML = SEG[k].map(([v, n]) => `<button role="radio" data-v="${v}" aria-checked="${String(sv[k]) === String(v)}">${n}</button>`).join(''); s.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = SEG[k].find(x => String(x[0]) === b.dataset.v)[0]; sv[k] = v; save(); if (k === 'q') Q.set(v); if (k === 'dev') { Q.mobile = mobile(); I.use(mobile() ? 'touch' : 'keys'); size(); } if (k === 'play') { cache.clear(); kindUI(); } if (k === 'side') document.body.classList.toggle('fl', v === 'left'); if (k === 'cols') skin(); (k === 'rate' ? segs : sets)(); s.querySelector('[aria-checked=true]').focus(); }; } }
const SHAPE = [['galet', tr('Galet'), '<circle cx="32" cy="32" r="27" fill="var(--i)"/><circle cx="32" cy="32" r="20" fill="var(--a)"/><circle cx="32" cy="32" r="14.5" fill="none" stroke="var(--i)" stroke-width="3"/>'], ['vinyle', tr('Vinyle'), '<circle cx="32" cy="32" r="28" fill="var(--a)"/><g fill="none" stroke="var(--i)" stroke-width="2"><circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="17"/></g><circle cx="32" cy="32" r="11" fill="var(--i)"/><circle cx="32" cy="32" r="3" fill="var(--a)"/>'], ['gemme', tr('Gemme'), '<path fill="var(--a)" d="M32 4L52 12L60 32L52 52L32 60L12 52L4 32L12 12Z"/><path fill="none" stroke="var(--i)" stroke-width="2.5" d="M32 4L22 20L12 12M32 4L42 20L52 12M60 32L44 22L42 20L22 20L20 22L20 42L22 44L42 44L44 42L44 22M60 32L44 42L52 52L42 44L32 60L22 44L12 52L20 42L4 32L20 22"/>'], ['mediator', tr('Médiator'), '<path fill="var(--a)" d="M32 60C22 50 4 34 6 18C7 6 57 6 58 18C60 34 42 50 32 60Z"/><path fill="none" stroke="var(--i)" stroke-width="4" d="M32 48C25 41 14 30 15 21C16 14 48 14 49 21C50 30 39 41 32 48Z"/>']];
const shapes = id => { $(id).innerHTML = SHAPE.map(([k, n, d]) => `<button role="radio" data-v="${k}" aria-checked="${k === sv.shape}"><svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg><span>${n}</span></button>`).join(''); $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; A.ui(); sv.shape = b.dataset.v; save(); skin(); shapes(id); $(id).querySelector('[aria-checked=true]').focus({ preventScroll: true }); }; };
const FX = ['fx_colere', 'fx_claps', 'fx_lueurs', 'fx_ballons', 'fx_coeur', 'fx_rappel', 'fx_photo', 'fx_pancartes', 'intro_on'], CALE = [tr('Ton geste est jugé tel quel, au plus strict. Seul le décalage audio réglé à la main compte.'), tr('Une avance ou un retard constant cesse vite de compter, et tout repart à zéro au morceau suivant.'), tr('Pareil pendant le morceau, et le décalage audio est aussi corrigé à la fin de chaque concert.')];
// ─── langue ───
function langues() { for (const id of ['lng', 'lng2']) { $(id).innerHTML = LANGS.map(([k, n]) => `<button role="radio" data-v="${k}" aria-checked="${k === lang}" lang="${k}" aria-label="${n}">${id === 'lng' ? k.toUpperCase() : n}</button>`).join(''); $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b || b.dataset.v === lang) return; sv.lang = b.dataset.v; save(); try { sessionStorage.setItem('larsen.retour', screen === 'settings' && back !== 'paused' ? 'settings' : 'title'); } catch {} location.reload(); }; } }
// ─── guitare de jeu ───
function guinfo() { let L = []; try { L = [...navigator.getGamepads()].filter(Boolean); } catch {} const g = L.find(x => profil(x, sv.guitares)); $('gui').textContent = g ? tr`Guitare reconnue : ${g.id.replace(/\(.*$/, '').trim() || g.id}. Frettes, médiator, vibrato et inclinaison sont prêts.` : L.length ? tr('Une manette est branchée, mais elle ne se présente pas comme une guitare. Si c\'en est une, règle-la pas à pas.') : tr('Branche ta guitare en USB, puis appuie sur une frette. Les guitares Xbox 360 filaires sont reconnues d\'elles-mêmes sous Windows ; pour les autres, le réglage pas à pas suffit.'); $('gub').disabled = !L.length; }
const NET = [tr('Frette verte'), tr('Frette rouge'), tr('Frette jaune'), tr('Frette bleue'), tr('Frette orange'), tr('Médiator vers le bas'), tr('Médiator vers le haut'), tr('Fureur (Select)'), tr('Pause (Start)'), tr('Vibrato, à fond'), tr('Manche levé')]; let dAccord = 'settings';
function openAccord() { A.init(); A.ui(); dAccord = 'settings'; const L = $('acl'); L.innerHTML = NET.map(n => `<li>${n}</li>`).join(''); $('acn').textContent = tr('Fais chaque geste demandé, un par un, puis relâche. Le jeu retient tout pour la prochaine fois.'); I.accord = new Accordeur({ etape: (i, ok) => { [...L.children].forEach((e, j) => { e.className = j < i || (j === i && ok) ? 'ok' : j === i ? 'la' : ''; }); $('aci').textContent = ok ? tr('Reçu, relâche') : NET[i]; $('acp').style.display = LIBRE.has(ETAPES[i][0]) ? '' : 'none'; if (ok) A.tick(true); }, fini: (m, g) => { I.accord = null; if (g) { sv.guitares[cle(g)] = m; save(); I.pg = {}; I.guitare = null; } A.haut(false); finAccord(); } }); show('accord'); }
function finAccord() { I.accord = null; sets(); show('settings'); tab = 'cmd'; sets(); } $('gub').onclick = openAccord; $('acp').onclick = () => I.accord?.passe(); $('acb').onclick = finAccord; void dAccord; void estGuitare;
function sets() { segs(); shapes('shp'); for (const [i, u] of [['off', 'ms'], ['spd', '%'], ['vol', '%'], ['men', '%'], ['bas', '%'], ['sfx', '%']]) { $(i).value = sv[i]; $(i + 'v').textContent = u === '%' ? tr`${sv[i]} %` : `${sv[i]} ${u}`; } for (const i of ['nf', 'vb', 'alt', 'showfps', 'calm', 'afs', 'updown', 'tilt', 'gauche', 'glide', 'flick', ...FX, 'web', 'gpu']) $(i).checked = !!sv[i]; $('calei').textContent = CALE[sv.cale]; guinfo(); langues(); $('tabs').innerHTML = TABS.map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join(''); for (const p of $('pan').children) p.classList.toggle('on', p.dataset.p === tab); post.calm.value = sv.calm ? 0.15 : 1; $('fps').style.display = sv.showfps ? '' : 'none'; qinfo(); binds(); }
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; I.bind = null; sets(); $('pan').scrollTop = 0; $('tabs').querySelector('[aria-selected=true]').focus(); } }; function openSet() { back = screen; if (state === 'menu') { A.init(); quiet(); } sets(); show('settings'); } function closeSet() { I.bind = null; if (cal) { clearInterval(cal.id); cal = null; } $('cal').textContent = tr('Calibrer en tapant le tempo'); hw.vis = DIFFS[tuto ? 0 : sv.diff].speed * 100 / sv.spd * Math.sqrt(vitesse(df)); if (du) du.vis = hw.vis; show(back); } $('opt').onclick = $('popt').onclick = openSet; $('sb').onclick = closeSet;
for (const i of ['off', 'spd', 'vol', 'men', 'bas', 'sfx']) $(i).oninput = e => { sv[i] = +e.target.value; save(); A.vol = sv.vol / 100; A.sfx = sv.sfx / 100; A.volume(); $(i + 'v').textContent = `${sv[i]} ${i === 'off' ? 'ms' : '%'}`; }; for (const i of ['nf', 'vb', 'showfps', 'calm', 'afs', 'updown', 'tilt', 'gauche', 'glide', 'flick', ...FX, 'web', 'gpu']) $(i).onchange = e => { sv[i] = e.target.checked; save(); if (i === 'gauche') size(); effets(); sets(); $(i).focus(); }; $('defk').onclick = () => { sv.keys = copy(DEFKEYS); sv.pad = copy(DEFPAD); sv.gkeys = copy(GKEYS); sv.gpad = copy(GPAD); sv.guitares = {}; I.pg = {}; save(); kindUI(); binds(); };
$('snd').onclick = async () => { if (state === 'pause') { $('sndt').textContent = tr('Quitte d\'abord le morceau en cours pour lancer le test.'); return; } const p = $('sndt'); p.textContent = tr('Écoute…'); const r = await A.test(); p.textContent = r.state !== 'running' ? tr('Le navigateur bloque le son de cette page. Autorise le son pour ce site, puis réessaie.') : !r.moves ? tr('Aucune sortie audio ne répond. Vérifie la sortie choisie dans ton système, puis recharge la page.') : r.level < 0.01 ? tr('Le jeu n\'a produit aucun signal. Vérifie le volume des bruitages ci-dessus, puis recharge la page.') : tr('Le jeu émet bien du son. Si tu n\'entends rien, il est coupé après lui : onglet muet, mélangeur de volume ou mauvaise sortie. Essaie la sortie de secours.'); };
$('alt').onchange = e => { sv.alt = A.alt = e.target.checked; save(); $('snd').click(); };
$('cal').onclick = e => { A.init(); if (!cal) { cal = { at: A.ctx.currentTime + 0.6, n: 0, d: [], id: setInterval(() => { if (!cal) return; while (cal.at + cal.n * 0.6 < A.ctx.currentTime + 0.2) { const t = cal.at + cal.n * 0.6, o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'square'; o.frequency.value = cal.n % 4 ? 900 : 1350; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06); o.connect(g); g.connect(A.fx); o.start(t); o.stop(t + 0.07); cal.n++; } }, 50) }; $('cal').textContent = tr('Appuie ici sur chaque clic'); return; } void e; };
const tap = ts => { if (!cal || !cal.n) return; const t = A.ctx.currentTime - (performance.now() - ts) / 1000 - cal.at - A.latency(); if (t < -0.3) return; cal.d.push(t - Math.round(t / 0.6) * 0.6); $('calt').textContent = cal.d.length + (lang === 'fr' ? ' sur 12' : ' of 12'); if (cal.d.length >= 12) { const m = cal.d.slice(3).sort((a, b) => a - b)[4]; clearInterval(cal.id); cal = null; sv.off = Math.round(clamp(m * 1000, -250, 350) / 5) * 5; save(); sets(); calDone = performance.now(); $('cal').textContent = tr('Recalibrer'); $('calt').textContent = tr`Décalage réglé à ${sv.off} ms.`; } }; let calDone = 0;
$('cal').addEventListener('pointerdown', e => tap(e.timeStamp)); $('cal').addEventListener('keydown', e => { if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) tap(e.timeStamp); }); $('cal').addEventListener('click', e => { if (performance.now() - calDone < 400) { e.stopImmediatePropagation(); } }, true);

// ─── le public et la salle ───
const effets = () => { st.colere.on = sv.fx_colere; st.lueurs.on = sv.fx_lueurs; st.pancartes.on = sv.fx_pancartes; st.ballons.on = sv.fx_ballons; if (!sv.fx_colere) st.colere.vide(); if (!sv.fx_ballons) st.ballons.vide(); }; effets(); st.bruit = (k, v) => A.impact(k, v);
const vole = Float32Array.of(0); function salle(t, dt) {
  const vrai = !bot && !tuto && !scribe && !rep, m = G.meter; st.brut = vrai ? m : 1; st.clap = false; if (t < -1) ci = 0;
  if (vrai && !du) { const k = sv.fx_coeur && !G.nofail ? clamp((0.24 - m) / 0.18) : 0; A.etouffe(k); if (k > 0.05 && (cb -= dt) <= 0) { cb = 0.95 - 0.35 * k; A.coeur(0.35 + 0.4 * k); } if (sv.fx_colere && m < 0.18 && G.miss > 5 && (hu -= dt) <= 0) { hu = 6.5; A.huee(0.42, 2.8); } }
  // on tape des mains dans les passages plus calmes quand le joueur tient sa série, et après chaque palier
  const s = st.band.sect(t), tape = sv.fx_claps && (t < mains || G.streak >= 16 && s.i < 0.72); st.clap = tape; const B = hw.beats; if (ci > 0 && B[ci - 1] > t + 1) ci = 0; while (ci < B.length && B[ci] < t + 0.14) { const b = B[ci++]; if (tape && b > t - 0.02 && ci % 2 === 0) A.claps(A.when(b), 0.30 + 0.14 * Math.random()); }
} void vole;
// ─── boucle ───
// la piste change d'allure : annoncé juste avant le temps, avec un souffle et un coup de caméra
let dit = -99; function virage(t) { const V = hw.flow.virages; while (vi < V.length && t >= V[vi].t - 0.3) { const v = V[vi++]; if (t > v.t + 0.5 || sv.flow <= 0 || tuto) continue; const k = clamp(Math.abs(v.d) / 0.45); hw.rush = v.d > 0 ? k : 0; if (v.d > 0) { st.elan = Math.max(st.elan || 0, k); if (k > 0.45) A.elan(k * 0.8); if (k > 0.55 && t - dit > 14 && !rep) { dit = t; pop($('msg'), v.k > 1.65 ? tr('Pied au plancher !') : tr('On accélère !'), 'msg'); } } } if (t < dit) dit = -99; }
function drawHud() {
  if (run) {
    const info=feedback(G,run);
    if(hud.split!==info){ $('ec').classList.remove('y'); $('ec').textContent=info; $('ec').hidden=false; hud.split=info; }
  }
  const s = Math.round(G.score), h = hud, m = G.mult, k = G.streak, e = Math.round(G.energy * 100), r = G.energy >= 0.5 && !G.fury; if (h.s !== s) $('score').textContent = fr((h.s = s)); const n = G.stars; if (h.n !== n) $('hst').innerHTML = picks((h.n = n));
  if (h.m !== m || h.f !== G.fury) { const up = m > (h.m || 9); h.m = m; h.f = G.fury; const b = $('mult').firstElementChild; b.textContent = '×' + m; $('mult').className = G.fury ? 'fu' : 'm' + Math.min(4, m); if (up) pop(b, null, 'bump'); } if (h.k !== k) { h.k = k; const c = k >= 30 ? 10 : k % 10; if (h.c !== c) { h.c = c; [...$('pips').children].forEach((x, i) => x.classList.toggle('y', i < c)); } $('stk').textContent = k > 4 ? `${k} notes` : ''; }
  if (h.e !== e) { h.e = e; $('fury').firstElementChild.style.height = e + '%'; } if (h.r !== r) { h.r = r; $('fury').classList.toggle('rdy', r); } const c = st.band.sect(G.t); if (rep) { const q = rep.demo ? say('Démonstration','Demo') : tr`Répétition à ${Math.round(rep.rate * 100)} %` + (rep.n ? '  ·  #'+(rep.n+1)+'  ·  '+(lang === 'fr' ? 'Max ' : 'Best ')+rep.best+' %' : ''); if (h.sc !== q) $('sng').lastElementChild.textContent = h.sc = q; } else if (scribe) { if (h.sc !== 1) { h.sc = 1; $('sng').lastElementChild.textContent = tr('Tu écris la partition'); } } else if (h.sc !== c && G.t > song.t0) { h.sc = c; $('sng').lastElementChild.textContent = c.n || ''; } if (PI) {
    const v = PI.vide(G.t), q = v ? Math.ceil(v.s) : 0; if (h.pa !== q) { h.pa = q; const b = $('pass'); b.hidden = !q; if (q) b.innerHTML = tr`<b>Reprise dans ${q} s</b><span>${I.kind === 'touch' ? tr('Touche ici pour passer') : gm && !bot ? tr`<kbd>${esc(I.hint(5))}</kbd> pour passer` : tr('Clique pour passer')}</span>`; }
    const S = PI.solo, c = S && !solo_(S) ? Math.round(S.hit / Math.max(1, S.hit + S.miss) * 100) : -1; if (h.so !== c) { h.so = c; $('solo').hidden = c < 0; if (c >= 0) $('solo').lastChild.textContent = c + ' %'; }
    if (!bot && G.t > (h.et ?? -9) + 0.25 * A.rate || G.t < (h.et ?? -9)) { h.et = G.t; const e = PI.ecart(G.t, G.score * prime(df)); $('ec').hidden = e == null || G.t < 4; if (e != null) { $('ec').textContent = `${e < 0 ? '−' : '+'} ${fr(Math.abs(e))}`; $('ec').classList.toggle('y', e >= 0); } }
  } const p = Math.round(clamp((G.t - G.from) / (G.end - G.from)) * 400) / 4; if (h.p !== p) { h.p = p; $('prog').firstElementChild.style.width = p + '%'; }
}
const solo_ = s => s.hit + s.miss < 1; let fd = 16, lt = performance.now(), nf = 0, ld = 0, sx = 0, sy = 0.3;
function frame(n) {
  requestAnimationFrame(frame); I.poll(); AC.tick(Math.min(0.1, (n - (frame.l || n)) / 1000)); frame.l = n; if (AC.enCours && nf++ % 6) return; if (!Q.due(n, sv.cap) || (state === 'load' && ld++ % 8)) return; const raw = n - lt; const dt = clamp(raw / 1000 || 0, 0, 0.05); lt = n; let t; const inGame = state === 'play' || state === 'pause' || (state === 'end' && G);
  if (state === 'play') { t = A.time() - lag(); if (A.ctx && A.ctx.state !== 'running') return pause(); G.update(t, dt); du?.update?.(t, dt); PI?.update(t, G); salle(t, dt); virage(t); st.moment = FR.tick(A.time() + A.lag(0) * A.rate, t, true); st.frisson = FR.now; st.meter = G.nofail && !G.failed ? Math.max(G.meter, 0.25) : G.meter; FR.now *= Math.exp(-dt * 6); if (tuto) coach(t); if ((run?.lost || t > G.end) && !G.failed) { finish(true); if (!G) return; } } else if (inGame) t = G.t; else if (state === 'menu' && A.playing) { t = fakeT = A.time(); if (t > pvEnd) quiet(); } else { fakeT += state === 'menu' ? AC.avance(fakeT, dt, song) : dt; if (fakeT > song.dur - 6) fakeT = song.t0; t = fakeT; }
  if ((state === 'pause' || state === 'end' && !st.party) && nf++ % 3) return; const live = state === 'play', w = wide(), gx = inGame && !(state === 'end' && screen === 'end') || pho || !w || screen === 'title' ? 0 : 0.42, gy = pho ? 0 : inGame && state !== 'end' ? st.shift0 : screen === 'title' ? (w ? 0.20 : 0.10) : w ? 0.06 : 0.16, l = inGame ? 1 : 1 - Math.exp(-dt * 5); sx += (gx - sx) * l; sy += (gy - sy) * l; st.shift = sy; st.shiftX = sx; st.jeu = inGame && state !== 'end'; st.pose = !!pho;
  if (screen === 'loge') VE.tick(dt); st.son = A.playing ? A.ecoute(dt) : AC.niveau(); st.calm = !!sv.calm; st.update(t, state === 'pause' ? 0 : dt, live || state === 'menu', !!G?.fury); if (sv.calm) { U.uFlash.value *= 0.12;  } post.hurt.value *= Math.exp(-dt * 4); if (G && live && G.meter < 0.25) post.hurt.value = Math.max(post.hurt.value, 0.25 * (1 - G.meter * 4)); if (inGame && G) { fd += (clamp(raw, 4, 34) - fd) * 0.05; const td = live ? t + fd / 1000 * A.rate : t; hw.update(td, state === 'pause' ? 0 : dt, G); if (hw2 && du?.G) hw2.update(td, state === 'pause' ? 0 : dt, du.G[1]); drawHud(); } // l'image paraît une trame après le son : on la dessine d'autant en avance
  st.shade(R); const clichE = pho && performance.now() > pho.t; post.render(() => { R.render(st.scene, st.cam); if (inGame && G && screen !== 'end' && screen !== 'dend') { const f = U.uFury.value; R.clearDepth(); if (hw2 && du?.G) { U.uFury.value = du.G[0].fury ? 1 : 0; R.render(hw.scene, hw.cam); U.uFury.value = du.G[1].fury ? 1 : 0; R.clearDepth(); R.render(hw2.scene, hw2.cam); U.uFury.value = f; } else R.render(hw.scene, hw.cam); } }); if (clichE) { pho = null; try { clic(); } catch (e) { $('epho').hidden = true; console.warn('photo :', e); } } if (!self.__fixed && !AC.enCours && (state === 'play' || state === 'menu')) { Q.tick(raw, sv.cap, state === 'menu'); if (sv.showfps && nf++ % 30 === 0) $('fps').textContent = `${Math.round(Q.fps)} fps, ${Q.tier.name.toLowerCase()}`; }
}
const menuLocal = __ORIGINAL_MENU__;
if (!menuLocal) { sv.intro_on = false; $('intro_on').closest('label').hidden = true; }
const AC = accueil({ menuLocal, $, sv, save, ici: () => state === 'menu' && !AC?.loin && !AC?.enCours && !A.playing && ['title', 'loge', 'hauts', 'settings', 'import', 'pal', 'legal', 'accord', 'tour'].includes(screen) });
$('tut').textContent = sv.seen ? tr('Apprendre à jouer') : tr('Première fois ? Apprendre à jouer'); W = innerWidth; H = innerHeight; post.quality(Q.tier.msaa, Q.tier.aa); st.quality(Q.tier); skin(); VE.habille(); $('neuf').textContent = tr('Nouveau'); $('neuf').hidden = !!sv.vu3; size(); sets(); kindUI(); paint(song.theme); st.song(song); fakeT = song.t0; let retour = null; try { retour = sessionStorage.getItem('larsen.retour'); sessionStorage.removeItem('larsen.retour'); } catch {} show('title'); if (retour === 'settings') { tab = 'jeu'; openSet(); } else if (SITE) { const v = SITE[1] && SONGS_META.find(x => x.id === SITE[1]); if (v) { select(v, false, false); openSongs(false, 'jeu'); } parent.postMessage('larsen:pret', location.origin); } else if (!retour && sv.intro_on && !self.__fixed) { show('intro'); AC.film([tr('Une touche pour le son'), tr('Passer')]).then(() => show('title')); } if (document.activeElement && !retour) document.activeElement.blur(); document.body.classList.add('cold'); Promise.all([st.ready, VE.prete]).then(() => st.th?.ready).then(() => chauffe([st.scene, st.cam])).catch(e => { console.error(e); $('cold').textContent = tr('Une partie de la scène 3D n\'a pas pu être chargée. Recharge la page pour réessayer.'); document.body.classList.add('manque'); setTimeout(() => document.body.classList.remove('manque'), 9000); }).then(() => { monte.doux = !self.__fixed; monte.f = t => R.initTexture(t); document.body.classList.remove('cold'); Q.reset(); }, () => 0); requestAnimationFrame(frame);
self.__larsen = { duJour, serie, tenu, gagne, manque, Rival, AC, PA, RIVAUX, get du() { return du; }, set dcfg(v) { dcfg = v; }, openPal, corrige, redemande, st, VE, drawHud, get hw() { return hw; }, get mine() { return mine; }, AT, FR, HF, get song() { return song; }, chart, post, A, Q, I, sv, start, begin, tutorial, finish, show, openSongs, load, get G() { return G; }, get clubRun(){return run;}, get session(){return rep;}, get PI() { return PI; }, get bufs() { return bufs; }, get state() { return state; }, get screen() { return screen; }, setSong: id => { song = LIB().find(s => s.id === id); if (!$('list').children.length) list(); select(song, false, false); }, R };

A.consoleSon?.(sv, save);
