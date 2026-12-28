// node --test tests/atelier.test.mjs
// Les petits tableaux ci-dessous ne représentent aucun morceau. Aucun son n'est joué.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Editor } from '../src/editeur.js';
import { toChart, toZip, toSng, toIni, meta, sniff, wav } from '../src/export.js';
import { gather, parseChart, readPack, unsng } from '../src/charts.js';
import { tags } from '../src/naming.js';
import { adopt, workers, features } from '../src/analyse.js';
import { Scribe } from '../src/scribe.js';
import * as library from '../src/library.js';

const song = { custom: true, title: 'Essai', artist: 'Contrôle', by: 'Équipe 2', dur: 6, beats: Array.from({ length: 14 }, (_, i) => i / 2) };
const note = (t, l = 0, d = 0, h = 0, sp = 0) => [t, l, d, h, sp];
const chart = notes => toChart(song, [notes.map(([t, l, d, h, sp]) => ({ t, l, d, h, sp }))]);
const u8 = s => new TextEncoder().encode(s);
const buffer = (channels, sampleRate = 100) => ({
  sampleRate, numberOfChannels: channels.length, getChannelData: i => channels[i],
  duration: channels[0].length / sampleRate, length: channels[0].length,
});
const silence = () => new Float32Array(600);
function editor(notes = [], bufs = { b: buffer([silence()]) }) {
  const prev = globalThis.window;
  globalThis.window = new EventTarget();
  try {
    const canvas = Object.assign(new EventTarget(), { getContext: () => ({}), width: 0 });
    const e = new Editor({ canvas, notes, bufs, audio: {}, beats: song.beats, lanes: 5, song });
    e.draw = () => {};
    return e;
  } finally { globalThis.window = prev; }
}

test('éditeur • annuler la première retouche ne transforme pas une partition automatique en version manuelle', () => {
  const e = editor([note(1)]);
  e.toggle(2, 1); e.back();
  assert.equal(e.dirty, false);
  e.again(); assert.equal(e.dirty, true);
  e.back(); e.toggle(3, 2); e.back(); assert.equal(e.dirty, false);
});
test('éditeur • une sélection vide ne consomme ni annulation ni modification', () => {
  const e = editor(); e.sel = [1, 2]; e.fury();
  assert.equal(e.undo_.length, 0); assert.equal(e.dirty, false);
});
test('éditeur • un collage sur une grille au huitième ne décale pas la première frappe', () => {
  const e = editor([note(1.063)]);
  e.snap = 8; e.sel = [1.063, 1.5]; e.copy(); e.t = 3; e.paste();
  assert.equal(e.N[1][0], 3);
});
test('éditeur • le collage transporte la Fureur comme une phrase indépendante', () => {
  const e = editor([note(1, 0, 0, 0, 7), note(1.5, 1, 0, 1, 7)]);
  e.sel = [1, 1.5]; e.copy(); e.t = 3; e.paste();
  assert.ok(e.N[2][4]); assert.notEqual(e.N[2][4], 7);
  assert.equal(e.N[3][4], e.N[2][4]); assert.equal(e.N[3][3], 1);
});
test('éditeur • un collage sans place ne détruit pas la destination', () => {
  const e = editor([note(2), note(5.5)]);
  e.sel = [1, 2.5]; e.copy(); e.t = 5.5; e.paste();
  assert.deepEqual(e.N, [note(2), note(5.5)]);
});
test('éditeur • une tenue collée respecte la prochaine frappe de la corde', () => {
  const e = editor([note(1, 2, 1.5), note(4, 2)]);
  e.t = 1; e.copy(); e.t = 3.5; e.paste();
  assert.ok(e.N[1][2] > 0 && e.N[1][2] < 0.5);
});
test('éditeur • aucune note avant zéro ni après la fin', () => {
  const e = editor(); e.toggle(-0.25, 0); e.toggle(6.125, 0);
  assert.deepEqual(e.N, []);
});
test('éditeur • le canal droit, le délai de décodage et la dernière piste sont visibles', () => {
  const a = new Float32Array(300), b = new Float32Array(300), g = silence();
  b[30] = 0.5; g[410] = -1;
  const e = editor([], { b: buffer([a, b]), g: buffer([g]), lead: 0.1 });
  assert.equal(e.w[20], 0.5); assert.equal(e.w[400], 1);
});
test('éditeur • après retour en arrière, réécouter un accord déclenche un seul clic', () => {
  const e = editor([note(1), note(1, 2)]);
  const old = globalThis.requestAnimationFrame, cancel = globalThis.cancelAnimationFrame;
  let ticks = 0, id = 0; const pending = new Map();
  globalThis.requestAnimationFrame = f => { pending.set(++id, f); return id; };
  globalThis.cancelAnimationFrame = n => pending.delete(n);
  try {
    e.audio = { play() {}, volume() {}, time: () => 1, stop() {}, tick: () => ticks++ };
    e.play(); e.seek(0); e.play();
    assert.equal(ticks, 2); assert.equal(pending.size, 1);
    e.close(); assert.equal(pending.size, 0);
  } finally { globalThis.requestAnimationFrame = old; globalThis.cancelAnimationFrame = cancel; }
});
test('enregistrement • la reprise coupe les tenues au point de retour', () => {
  const s = new Scribe(4, {});
  s.press(1, 2); s.release(1, 4); s.press(2, 4.1); s.rewind(3);
  assert.equal(s.rec.length, 1); assert.equal(s.rec[0].d, 1);
  assert.equal(s.down.some(Boolean), false);
});

test('import • l’auteur du .chart seul est conservé et song.ini reste prioritaire', async () => {
  const f = new File([chart([note(1)])], 'notes.chart');
  assert.equal((await readPack({ chart: f })).by, song.by);
  assert.equal((await readPack({ chart: f, ini: new File(['charter = B'], 'song.ini') })).by, 'B');
});
test('import • les deux durées d’un accord restent distinctes', () => {
  const notes = [note(1, 0, 0.5), note(1, 1, 1)];
  assert.deepEqual(parseChart(chart(notes)).charts[0], notes);
});
test('export • retirer la Fureur du milieu ne la recrée pas au retour', () => {
  const notes = [note(1, 0, 0, 0, 3), note(1.5), note(2, 0, 0, 0, 3)];
  assert.deepEqual(parseChart(chart(notes)).charts[0].map(n => !!n[4]), [true, false, true]);
});
test('export • une liaison forcée sur un accord survit au retour', () => {
  const notes = [note(1), note(2, 0, 0, 1), note(2, 1, 0, 1)];
  assert.deepEqual(parseChart(chart(notes)).charts[0], notes);
});
test('import • une grille communautaire sans note jouable laisse la génération prendre le relais', () => {
  const C = { charts: [[note(12)], null, null, [note(1)]], beats: song.beats, sec: [], drums: {} };
  const E = { F: 600, nrg: silence(), flux: Array.from({ length: 5 }, silence) };
  const r = adopt(C, E, song.dur);
  assert.equal(r.charts[0], null); assert.equal(r.charts[3].length, 1);
});
test('import • les métadonnées ID3 UTF-16 avec marque big-endian conservent leurs accents', () => {
  const tag = Uint8Array.of(...u8('ID3'), 3, 0, 0, 0, 0, 0, 17, ...u8('TIT2'), 0, 0, 0, 7, 0, 0, 1, 254, 255, 0, 201, 0, 65);
  assert.equal(tags(tag.buffer).title, 'ÉA');
});
test('interopérabilité • ZIP et SNG, si un seul fichier audio et une pochette sont présents', async () => {
  const data = { 'notes.chart': u8(chart([note(1)])), 'song.wav': wav(buffer([silence()])), 'album.png': Uint8Array.of(0) };
  const pkg = toSng(meta(song), data);
  assert.deepEqual(unsng(pkg).files, data);
  for (const f of [new File([pkg], 'A.sng'), new File([toZip({ ...data, 'song.ini': toIni(song) })], 'A.zip')]) {
    const { packs, alone } = await gather([f]);
    assert.equal(alone.length, 0); assert.equal(packs.length, 1);
    assert.equal(packs[0].audio.length, 1); assert.equal(packs[0].art.name, 'album.png');
    const p = await readPack(packs[0]);
    assert.equal(p.artist, song.artist); assert.equal(p.by, song.by);
    assert.equal(sniff(new Uint8Array(await packs[0].audio[0].arrayBuffer())), 'wav');
  }
});
test('import • paquet SNG tronqué signalé explicitement', () => {
  const data = toSng({}, { 'notes.chart': u8('test') });
  assert.throws(() => unsng(data.subarray(0, -1)), /sng/i);
});
test('bibliothèque • après un refus transitoire, la base peut rouvrir', async () => {
  const prev = globalThis.indexedDB; let attempts = 0;
  globalThis.indexedDB = { open() {
    const req = {};
    if (++attempts === 1) throw Error('test');
    req.result = { transaction() {
      const tx = { objectStore() { return { put() {} }; } };
      queueMicrotask(() => tx.oncomplete()); return tx;
    } };
    queueMicrotask(() => req.onsuccess()); return req;
  } };
  try {
    assert.equal(await library.edit({ id: 'mod:essai' }), false);
    assert.equal(await library.edit({ id: 'mod:essai' }), true);
    assert.equal(attempts, 2);
  } finally { globalThis.indexedDB = prev; }
});
test('analyse • échec à la deuxième étape, les ouvriers sont tous arrêtés', async () => {
  const jobs = [];
  workers(() => {
    const w = { terminate() { this.stopped = true; }, postMessage(msg) {
      const data = msg.k === 'go' ? { k: 'ok', r: { on: [], hold: [], chord: [], nrg: [], flux: [] } } : { k: 'ko', e: 'interruption' };
      queueMicrotask(() => w.onmessage({ data }));
    } };
    jobs.push(w); return w;
  });
  const arr = new Float32Array(220 * 6100), keepAlive = setInterval(() => {}, 1000);
  try {
    await assert.rejects(features(arr, arr, () => {}, 2), /interruption/);
    assert.equal(jobs.length, 2); assert.ok(jobs.every(w => w.stopped));
  } finally { clearInterval(keepAlive); workers(null); }
});

test('éditeur • sélectionner au doigt, ignorer un second doigt, désélectionner', () => {
  const e = editor([note(1.5)]);
  e.selecting = true; e.canvas.setPointerCapture = () => {};
  e.at = event => ({ t: event.t, x: 150, y: 120, l: 0 });
  const touch = (type, t, pointerId = 1) => e.canvas.dispatchEvent(Object.assign(new Event(type), { t, pointerType: 'touch', pointerId }));
  touch('pointerdown', 1); touch('pointermove', 2); touch('pointerup', 3, 2);
  touch('pointermove', 2.5); touch('pointerup', 2.5);
  assert.deepEqual(e.sel, [1, 2.5]); assert.equal(e.selecting, false);
  assert.deepEqual(e.N, [note(1.5)]); e.clearSelection(); assert.equal(e.sel, null);
});
test('éditeur • écouter une sélection en boucle sans superposer les animations', () => {
  const e = editor([note(1.5)]);
  const old = globalThis.requestAnimationFrame, cancel = globalThis.cancelAnimationFrame;
  const starts = []; let frame = null, clock = 0;
  globalThis.requestAnimationFrame = f => { frame = f; return 0; };
  globalThis.cancelAnimationFrame = () => { frame = null; };
  try {
    e.audio = { play(_, t) { starts.push(t); clock = t; }, volume() {}, time: () => clock, stop() {}, tick() {} };
    e.sel = [1, 2]; e.toggleLoop(); clock = 2.01; frame();
    assert.deepEqual(starts, [1, 1]); assert.equal(e.on, true);
    e.clearSelection(); assert.equal(e.on, false); assert.equal(frame, null);
  } finally { globalThis.requestAnimationFrame = old; globalThis.cancelAnimationFrame = cancel; }
});
