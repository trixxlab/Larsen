// node --test tests/rythme.test.mjs • Aucune piste du catalogue n'est requise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Game } from '../src/game.js';
import { GuitarGame } from '../src/guitar.js';
import { Scribe } from '../src/scribe.js';
import { Duel, Rival } from '../src/duel.js';
import { thin, rolls } from '../src/jouable.js';
import { Input, GKEYS, GPAD } from '../src/input.js';
import { Accordeur, mesure } from '../src/manette.js';
import { stretch } from '../src/stretch.js';

const note = (t, l = 0, d = 0, flags = {}) => ({ t, l, d, ...flags });
const proche = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' ≠ ' + y);
const gratte = (g, t, l = 0) => { g.press(l, t); g.strum?.(t); };
// Le jeu 3.1.0 relâchait chaque voie séparément à la pause.
function pause(g) {
  if (g.resetInput) return g.resetInput();
  for (let l = 0; l < g.down.length; l++) g.release(l, g.t);
}

for (const Classe of [Game, GuitarGame]) {
  test(Classe.name + ' • partir 40 ms en avance ne prolonge pas une tenue', () => {
    const g = new Classe([note(1, 0, 1)], 3, { souple: false });
    gratte(g, 0.96);
    g.update(2.1, 0.016);
    proche(g.score, 110);
  });
  test(Classe.name + ' • les points courent jusqu’au relâchement entre deux images', () => {
    const score = frame => {
      const g = new Classe([note(1, 0, 1)], 3, { souple: false });
      gratte(g, 1);
      g.update(frame, 0.016);
      g.release(0, 1.53);
      g.update(2.5, 0.016);
      return g.score;
    };
    proche(score(1.50), 81.8);
    proche(score(1.525), 81.8);
  });
  test(Classe.name + ' • une image perdue ne fait pas rater de note à la démonstration', () => {
    const g = new Classe([note(1), note(1.12), note(1.24)], 3, { bot: true });
    g.update(1.4, 0.04);
    assert.deepEqual([g.perfect, g.miss], [3, 0]);
  });
}

test('Guitare • la tolérance de 85 ms survit à la fin de fenêtre de la note', () => {
  const g = new GuitarGame([note(1)], 3, { souple: false });
  g.strum(1.08); g.update(1.1, 0.02); g.press(0, 1.15);
  assert.deepEqual([g.good, g.miss], [1, 0]);
});
test('Guitare • un coup en attente finit bien par expirer', () => {
  const g = new GuitarGame([note(1)], 3, { souple: false });
  g.strum(1.08); g.update(1.17, 0.02); g.press(0, 1.18);
  assert.deepEqual([g.good, g.miss, g.pend.length], [0, 1, 0]);
});
test('Guitare • le coup qui suit un roulement serré doit passer', () => {
  const g = new GuitarGame(rolls([note(1), note(1.09), note(1.19, 1)], 3), 3, { souple: false });
  gratte(g, 1); g.update(1.1, 0.02); gratte(g, 1.19, 1); g.update(1.5, 0.02);
  assert.deepEqual([g.perfect, g.miss], [3, 0]);
});
test('Guitare • la grâce en fin de roulement protège encore les coups en trop', () => {
  const g = new GuitarGame(rolls([note(1), note(1.09), note(2, 1)], 3), 3, {});
  gratte(g, 1); g.update(1.1, 0.02); g.strum(1.19);
  assert.equal(g.streak, 2);
});
test('Guitare • le journal mesure le geste avant apprentissage', () => {
  const g = new GuitarGame([note(1), note(2)], 3, {});
  gratte(g, 1.06); g.strum(2.06);
  assert.ok(g.shift > 0);
  for (const [, , delta] of g.log) proche(delta, 0.06);
});
test('Guitare • la pause ne garde aucun coup en attente', () => {
  const g = new GuitarGame([note(1)], 3, {});
  g.update(1, 0.016); g.strum(1); pause(g); g.press(0, 1.03);
  assert.equal(g.log.length, 0);
});
test('Enregistrement • la pause ferme la note en cours', () => {
  const g = new Scribe(5, {});
  gratte(g, 1); g.update(1.7); pause(g);
  proche(g.rec[0].d, 0.7);
  assert.ok(g.live.every(x => !x));
});

function battle(a, b) {
  const G = [a, b].map(score => ({ score, base: 100, update() {} }));
  return Object.assign(Object.create(Duel.prototype), {
    G, t: 0, vu: 0, fini: null, hw: [], eff: [[], []], on: {}, dessine() {},
  });
}
test('Battle • un seul K.-O. même si le gagnant a l’indice zéro', () => {
  for (const a of [200, 0]) {
    const duel = battle(a, 200 - a), coups = [];
    duel.on.ko = i => coups.push(i);
    for (let i = 0; i < 80; i++) duel.update(i / 60, 1 / 60);
    assert.deepEqual(coups, [a ? 0 : 1]);
  }
});
test('Battle • les plumes restent visibles dès la première image du coup', () => {
  const d = battle(0, 0);
  d.hw[0] = { u: { uBrume: {} }, cam: { rotation: {}, position: {}, updateMatrixWorld() {} } };
  d.P = [{ firstChild: {}, innerHTML: '<svg/>' }];
  d.eff[0].push({ a: 2, z: 10, c: { id: 'plumes' } });
  d.update(2, 0.016);
  assert.ok(d.P[0].innerHTML);
  d.update(10, 0.016);
  assert.equal(d.P[0].innerHTML, '');
});
test('Battle • le résultat compare les entiers annoncés à l’écran', () => {
  assert.equal(battle(100.6, 100.4).bilan().g, 0);
  assert.equal(battle(100.6, 101.4).bilan().g, -1);
});
test('Partition • conserver au moins une attaque dans un passage isolé', () => {
  for (const di of [0, 1, 2, 3]) {
    const seq = [1, 5, 9].map(t => ({ t, w: 1 }));
    assert.deepEqual(thin(seq, di), seq);
    assert.deepEqual(thin([], di), []);
  }
});
test('Accordeur • passer pendant le relâchement ne saute pas l’étape suivante', () => {
  const tuner = new Accordeur({ etape() {} });
  tuner.i = 7;
  const pad = { index: 0, buttons: [{ pressed: false }], axes: [] };
  tuner.tick([pad], 0); pad.buttons[0].pressed = true; tuner.tick([pad], 300);
  tuner.passe(); pad.buttons[0].pressed = false; tuner.tick([pad], 450);
  assert.equal(tuner.i, 8);
});
test('Accordeur • un axe mal mémorisé ne produit jamais de NaN', () => {
  assert.equal(mesure({ axes: [0] }, { a: 0, v: 0, r: 0 }), 0);
});

// Simule uniquement les événements de l’API Gamepad et du clavier.
function controle(t, playing = () => true) {
  const bind = (obj, nom, value) => {
    const prev = Object.getOwnPropertyDescriptor(obj, nom);
    Object.defineProperty(obj, nom, { value, configurable: true });
    t.after(() => prev ? Object.defineProperty(obj, nom, prev) : delete obj[nom]);
  };
  const handlers = {}, events = [], pads = [];
  bind(globalThis, 'addEventListener', (e, f) => { handlers[e] = f; });
  bind(globalThis, 'matchMedia', () => ({ matches: false }));
  bind(navigator, 'getGamepads', () => pads);
  const input = new Input({ gkeys: GKEYS, gpad: GPAD }, {
    playing, guitar: () => true, busy: () => false, kind() {}, nav() {},
    down: i => events.push('+' + i), up: i => events.push('-' + i),
    padnav: d => events.push(d), whammy: (v, dev) => events.push([dev, v]),
  });
  const key = (c, up = false) => handlers[up ? 'keyup' : 'keydown']({ key: c, code: c, preventDefault() {} });
  return { input, events, key, pads };
}
test('Clavier • F1 et 1 partagent une frette jusqu’au dernier relâchement', t => {
  const { events, key } = controle(t);
  key('F1'); key('Digit1'); key('F1', true);
  assert.deepEqual(events, ['+0']);
  key('Digit1', true);
  assert.deepEqual(events, ['+0', '-0']);
});
test('Manettes • le second stick au repos ne répète pas la navigation du premier', t => {
  const { input, pads, events } = controle(t, () => false);
  for (const index of [0, 1]) pads.push({ index, mapping: 'standard', axes: [0, 1 - index], buttons: [], id: 'pad' });
  for (let i = 0; i < 10; i++) input.poll();
  assert.deepEqual(events, ['down']);
});
test('Guitares • chaque vibrato ne se déclenche que si sa valeur change', t => {
  const { input, pads, events } = controle(t);
  for (const index of [0, 1]) pads.push({ index, mapping: 'standard', axes: [0, 0, -1, 0], buttons: [], id: 'guitar' });
  input.poll(); pads[0].axes[2] = 1; input.poll(); input.poll();
  assert.deepEqual(events, [['g0', 1]]);
});

// Le catalogue emploie les imports JSON de Vite. Charger le même moteur sans ses métadonnées.
const url = new URL('../src/audio.js', import.meta.url);
const source = (await readFile(url, 'utf8'))
  .replace("import { SONGS_META } from './songs.js';", 'const SONGS_META = [];')
  .replace(/from '(\.\/[^']+)'/g, (_, file) => "from '" + new URL(file, url).href + "'");
const { AudioEngine } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
function buffer(numberOfChannels, length, sampleRate) {
  const data = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
  return { numberOfChannels, length, sampleRate, getChannelData: i => data[i], copyToChannel: (x, i) => data[i].set(x) };
}
test('Répétition • la piste de guitare continue après une piste de fond plus courte', async () => {
  const a = new AudioEngine();
  a.ctx = { createBuffer: buffer };
  const b = buffer(1, 4000, 8000), g = buffer(1, 8000, 8000);
  g.getChannelData(0).fill(0.25, 6000, 7000);
  const out = await a.slow({ b, g }, 0, 1, 0.5);
  assert.equal(out.b.length, 16000);
  assert.equal(out.g.length, 16000);
  assert.ok(out.g.getChannelData(0).slice(12000).some(x => x > 0));
  assert.ok(out.b.getChannelData(0).every(x => x === 0));
});
test('Répétition • respecter la longueur exacte même pour une tranche de 10 ms', () => {
  const [ch] = stretch([new Float32Array(80)], 0.5, 8000);
  assert.equal(ch.length, 160);
});
test('Reprise • une pause pendant le décompte ne fait pas sauter une seconde', () => {
  const a = new AudioEngine();
  Object.assign(a, { bufs: { base: 0, rate: 0.5 }, at: -1.05, rate: 0.5, play(_, from) { this.from = from; } });
  a.resume();
  assert.ok(a.from <= a.at);
});

test('Touches directes • une guitare branchée ne déclenche jamais une commande réservée au mode à cinq frettes', t => {
  const { input, events, pads } = controle(t);
  input.on.guitar = () => false;
  const buttons = Array.from({ length: 14 }, () => ({ pressed: false }));
  pads.push({ index: 0, id: 'guitar', mapping: 'standard', axes: [0, 0, -1, 0], buttons });
  buttons[0].pressed = buttons[12].pressed = buttons[8].pressed = true;
  input.poll();
  assert.deepEqual(events, ['+0', '+4']);
});

test('Battle • une faute décidée par le rival dans un roulement reste une faute', () => {
  const g = new Rival(rolls([note(1), note(1.09)], 3), 3, {}, { force: 0.8 });
  g.k = 0; g.rate = false; g.ecart = 0;
  g.update(1, 0.01);
  g.k = 1; g.rate = true;
  g.update(1.10, 0.01); g.update(1.16, 0.01);
  assert.deepEqual([g.perfect, g.miss], [1, 1]);
});

test('Guitare • relâcher tôt un accord mixte ne marque pas sa note courte comme ratée', () => {
  const g = new GuitarGame([note(1, 0, 0), note(1, 1, 1)], 3, {});
  g.press(0, 1); gratte(g, 1, 1);
  g.release(1, 1.4);
  assert.deepEqual(g.notes.map(n => n.st), [1, 2]);
});

test('Répétition • la vitesse de lecture ne modifie pas la position dans le tampon', () => {
  const a = new AudioEngine(), starts = [];
  a.stop = () => {};
  a.ctx = { currentTime: 2, createBufferSource: () => ({ playbackRate: {}, connect() {}, start(...args) { starts.push(args); } }) };
  a.gG = { gain: { cancelScheduledValues() {} } }; a.gB = { gain: {} }; a.dip = [];
  const bufs = { b: {}, base: 1, rate: 0.5 };
  a.play(bufs, 2, 1.25);
  a.play(bufs, 0, 1.25);
  proche(starts[0][1], 2);
  proche(starts[1][0], 2.12 + 1 / 0.625);
});
