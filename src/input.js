// Appareil, clavier, manette, guitare. L'interface suit le dernier périphérique réellement utilisé.
import { profil, actif, mesure } from './manette.js'; import { tr } from './i18n.js';
export function detect() {
  const ua = navigator.userAgent, d = navigator.userAgentData, tp = navigator.maxTouchPoints || 0, mq = q => matchMedia(q).matches;
  const os = d?.platform === 'Android' || /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(navigator.platform || '') && tp > 1) ? 'ios' : tp > 0 && mq('(pointer:coarse)') && !mq('(any-pointer:fine)') ? 'mobile' : 'pc';
  return { os, mobile: os !== 'pc', label: { android: 'Android', ios: tr('iPhone ou iPad'), mobile: tr('écran tactile'), pc: 'PC' }[os] };
}
export const DEFKEYS = [['KeyD', 'ArrowLeft'], ['KeyF', 'ArrowDown'], ['KeyJ', 'ArrowUp'], ['KeyK', 'ArrowRight'], ['Space']];
// mode guitare : cinq frettes, gratter, Fureur. À la manette, l'ordre suit les guitares de jeu (A B Y X LB, gratter sur la croix)
// deux séries de frettes : beaucoup de claviers gardent F1 à F5 pour le son ou la luminosité, les chiffres passent toujours
export const GKEYS = [['F1', 'Digit1'], ['F2', 'Digit2'], ['F3', 'Digit3'], ['F4', 'Digit4'], ['F5', 'Digit5'], ['Enter', 'NumpadEnter'], ['Space']], GPAD = [[0], [1], [3], [2], [4], [12, 13, 5, 7], [8, 6]];
export const DEFPAD = [[6, 14], [4, 15], [5, 2], [7, 1], [0, 3, 8]];
const NAMES = { Space: tr('Espace'), ArrowLeft: '←', ArrowDown: '↓', ArrowUp: '↑', ArrowRight: '→', ShiftLeft: tr('Maj'), ShiftRight: tr('Maj dr.'), ControlLeft: 'Ctrl', ControlRight: tr('Ctrl dr.'), Enter: tr('Entrée'), Tab: 'Tab', Backspace: tr('Retour arr.'), Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: "'", BracketLeft: '[', BracketRight: ']', AltLeft: 'Alt' };
let layout = null; navigator.keyboard?.getLayoutMap?.().then(m => { layout = m; dispatchEvent(new Event('layout')); }).catch(() => {});
export const keyName = c => NAMES[c] || (/^Digit/.test(c) ? c[5] : '') || layout?.get(c)?.toUpperCase() || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, tr('Pavé') + ' ');
const PAD = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', tr('Stick G'), tr('Stick D'), '↑', '↓', '←', '→'];
export const padName = i => PAD[i] ?? tr('Bouton') + ' ' + i;

// certains claviers et logiciels de touches n'envoient que le nom, sans la position
const code = e => (/^F([1-9]|1[0-2])$/.test(e.key) ? e.key : e.code || (/^[1-5]$/.test(e.key) ? 'Digit' + e.key : '')), MEDIA = /^(Audio|Volume|Media|Brightness|Browser|Launch|Microphone|Keyboard)/;
export class Input {
  constructor(sv, on) {
    this.sv = sv; this.on = on; this.dev = detect(); this.kind = this.dev.mobile ? 'touch' : 'keys'; this.bind = null; this.prev = {}; this.pg = {}; this.whammy = 0; this.guitare = null; this.accord = null; this.last = 0; this.keys = new Set(); this.set = 0;
    const map = c => this.K.findIndex(k => k.includes(c));
    addEventListener('keydown', e => {
      const c = code(e); if (MEDIA.test(c) || MEDIA.test(e.key)) return on.media?.();
      if (/^F([1-9]|10)$/.test(c) && (on.playing() || on.busy() || this.bind)) e.preventDefault(); // F5 ne doit pas recharger la page en plein morceau
      if (e.repeat) { if (on.playing() && map(c) >= 0) e.preventDefault(); else if (e.code === 'Space' || /^Arrow/.test(e.code)) { if (!/INPUT|SELECT/.test(e.target.tagName)) e.preventDefault(); } return; }
      if (this.bind?.kind === 'keys') { e.preventDefault(); const b = this.bind; this.bind = null; if (e.code !== 'Escape') { const K = this.K; K.forEach((k, i) => { if (i !== b.i) K[i] = k.filter(x => x !== c); }); K[b.i] = [c]; } return b.done(); }
      this.use('keys');
      if (e.code === 'Escape') return on.back();
      const i = map(c);
      this.which(i, c);
      on.key?.(i, true);
      if (!on.playing()) return on.nav(e);
      if (i < 0) return on.autre?.(c, true, e);
      e.preventDefault();
      const held = this.fretHeld(i);
      this.keys.add(c);
      if (!held) on.down(i, e.timeStamp, 'keys');
    });
    addEventListener('keyup', e => {
      const c = code(e), i = map(c), was = this.keys.delete(c);
      if (i < 0) return on.autre?.(c, false, e);
      if (this.fretHeld(i)) return;
      if (was) on.up(i, e.timeStamp, 'keys');
      on.key?.(i, false);
    });
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.use('touch'); else if (e.pointerType === 'mouse' && this.kind === 'touch') this.use('keys'); }, true);
    addEventListener('gamepadconnected', e => { this.use('pad'); on.pad?.(e.gamepad.id); }); addEventListener('gamepaddisconnected', () => { this.prev = {}; this.pg = {}; this.whammy = 0; const g = this.guitare; this.guitare = null; for (let i = 0; i < 5; i++) on.up(i, performance.now(), 'pad'); if (g) on.kind(this.kind); on.perdue?.(); this.use(this.dev.mobile ? 'touch' : 'keys'); });
  }
  // Un même doigt peut passer de F1 à 1. Les deux médiators restent indépendants.
  fretHeld(i) {
    return i >= 0 && i < 5 && this.on.guitar() && this.K[i].some(c => this.keys.has(c));
  }
  resetInput() {
    this.keys.clear();
    for (const s of Object.values(this.pg)) s.whammy = 0;
    this.whammy = 0;
  }
  get K() { return this.on.guitar() ? this.sv.gkeys : this.sv.keys; }
  get P() { return this.on.guitar() ? this.sv.gpad : this.sv.pad; }
  // les étiquettes suivent la série de frettes réellement jouée
  which(i, c) { if (i < 0 || i > 4 || !this.on.guitar()) return; const s = this.K[i].indexOf(c) > 0 ? 1 : 0; if (s !== this.set) { this.set = s; this.on.kind(this.kind); } }
  use(k) { if (this.kind === k) return; this.kind = k; this.on.kind(k); }
  // une guitare branchée se nomme par ses couleurs
  hint(i) { if (this.kind === 'pad' && this.guitare != null) return [tr('vert'), tr('rouge'), tr('jaune'), tr('bleu'), tr('orange'), tr('le médiator'), tr('Select, ou lève le manche')][i] || ''; const l = this.kind === 'pad' ? this.P[i] : this.kind === 'keys' ? this.K[i] : null; return l?.length ? (this.kind === 'pad' ? padName : keyName)(this.kind === 'keys' && i < 5 && this.on.guitar() && l[this.set] || l[0]) : ''; }
  poll() {
    let gs; try { gs = navigator.getGamepads?.() || []; } catch { return; } const now = performance.now();
    if (this.accord) return this.accord.tick([...gs].filter(Boolean), now);
    for (const g of gs) { if (!g) continue; const gu = profil(g, this.sv.guitares); if (gu) { this.gratte(g, gu, now); continue; } const dev = 'p' + g.index, P = (this.prev[g.index] ||= []); for (let b = 0; b < g.buttons.length; b++) { const p = g.buttons[b].pressed || g.buttons[b].value > 0.35, was = P[b]; P[b] = p; if (p === !!was) continue;
      if (p) { this.use('pad'); if (this.bind?.kind === 'pad') { const k = this.bind; this.bind = null; const L = this.P; L.forEach((l, i) => { if (i !== k.i) L[i] = l.filter(x => x !== b); }); L[k.i] = [b]; k.done(); continue; } }
      const i = this.P.findIndex(l => l.includes(b)); if (this.on.playing()) { if (p && b === 9 && i < 0) this.on.back(); else if (i >= 0) p ? this.on.down(i, now, dev) : this.on.up(i, now, dev); } else { if (!p && i >= 0) this.on.up(i, now, dev); if (p) this.on.padnav({ 12: 'up', 13: 'down', 14: 'left', 15: 'right', 0: 'ok', 1: 'back', 9: 'ok', 4: 'prev', 5: 'next' }[b], b === 9); } }
      if (!this.on.playing() && g.mapping === 'standard') { const y = g.axes[1] || 0, x = g.axes[0] || 0, d = Math.abs(y) > 0.6 ? (y > 0 ? 'down' : 'up') : Math.abs(x) > 0.6 ? (x > 0 ? 'right' : 'left') : 0; if (d !== P.axis) { P.axis = d; if (d) this.on.padnav(d); } } }
  }
  // guitare : cinq frettes, médiator (haut et bas valent un coup chacun), Fureur sur Select ou en levant le manche, vibrato en continu
  gratte(g, m, now) {
    const S = (this.pg[g.index] ||= { n: 0 }), dev = 'g' + g.index, on = this.on, play = on.playing(); if (this.guitare !== g.index && this.guitare == null) { this.guitare = g.index; on.guitare?.(g); on.kind(this.kind); }
    const L = [...m.f.map((x, i) => [i, x]), ...m.s.map(x => [5, x]), ...m.y.map(x => [6, x]), ...m.p.map(x => [9, x])]; L.forEach(([i, src], k) => { if (!src) return; const p = actif(g, src); if (p === !!S[k]) return; S[k] = p; if (p) this.use('pad');
      if (play) {
        if (i === 9) { if (p) on.back(); return; }
        // Quatre touches : le médiator est inactif et Select double la frette orange.
        if (!on.guitar()) { if (i === 5) return; if (i === 6) i = 4; }
        p ? on.down(i, now, dev) : on.up(i, now, dev);
      } else { if (!p && i < 7) on.up(i, now, dev); if (p) on.padnav(i === 5 ? (k === 5 ? 'up' : 'down') : { 0: 'ok', 1: 'back', 2: 'prev', 3: 'next', 6: 'left', 9: 'ok' }[i], i === 9); } });
    const w = mesure(g, m.w); S.w0 = S.w0 == null ? w : Math.min(S.w0, w); const v = S.w0 > 0.9 ? 0 : (w - S.w0) / (1 - S.w0); if (Math.abs(v - (S.whammy ?? 0)) > 0.004) { S.whammy = this.whammy = v; on.whammy?.(v, dev); }
    const t = mesure(g, m.t); if (t > 0.62 && !S.t) { S.t = 1; S.tt = now; } else if (t < 0.4) S.t = 0; if (S.t === 1 && now - S.tt > 60) { S.t = 2; if (play && this.sv.tilt !== false) on.down(on.guitar() ? 6 : 4, now, dev); }
  }
}
