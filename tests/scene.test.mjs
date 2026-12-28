// Tests de rendu sur la géométrie et les états Three.js, sans GPU ni navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { U } from '../src/shared.js';
import { Highway } from '../src/highway.js';
import { Public, GESTES } from '../src/public.js';
import { Quality } from '../src/quality.js';
import { Stage } from '../src/stage.js';
import { Sparks } from '../src/fx.js';
import { Feux } from '../src/feux.js';
import { Post } from '../src/post.js';
import { Shadow } from '../src/models.js';

globalThis.__MANCHE__ = readFileSync(new URL('../public/models/manche.bin', import.meta.url)).toString('base64');
const vec = () => new THREE.Vector3();
async function manche(n = 4) {
  const h = new Highway(n);
  await h.ready;
  h.resize(1600, 900);
  h.vis = 1;
  return h;
}
const game = notes => ({ down: [0, 0, 0, 0, 0], meter: .7, notes });
const step = (q, n, ms, menu = false) => {
  for (let i = 0; i < n; i++) q.tick(ms, 60, menu);
};
const dummyGL = { getExtension() { return null; } };

test('Un écran 90 Hz plafonné à 60 images/s conserve la qualité initiale', () => {
  const q = new Quality(dummyGL, false, () => {});
  const before = q.id;
  let last = 0;
  for (let i = 1; i <= 900; i++) {
    const now = i * 1000 / 90;
    if (!q.due(now, 60)) continue;
    q.tick(now - last, 60, false);
    last = now;
  }
  assert.ok(Math.abs(q.fps - 60) < 1);
  assert.equal(q.id, before);
});

test('Après un ralentissement avéré, la qualité peut remonter au menu, jamais en concert', () => {
  const q = new Quality(dummyGL, false, () => {});
  step(q, 100, 30);
  assert.equal(q.id, 'medium');
  step(q, 1100, 16);
  assert.equal(q.id, 'medium');
  step(q, 1300, 16, true);
  assert.ok(q.i >= 2, q.id);
  q.set('low');
  step(q, 1300, 16, true);
  assert.equal(q.id, 'low');
});

test('La queue d’une tenue reste visible au-delà de 4,5 s malgré une note intercalée', async () => {
  const h = await manche();
  const G = game([{ t: 0, d: 8, l: 0, st: 1 }, { t: .5, d: 0, l: 2, st: 1, done: true }]);
  h.update(6, .016, G);
  assert.equal(h.trails.count, 1);
  h.update(8.5, .016, G);
  assert.equal(h.trails.count, 0);
});

test('Une tenue manquée s’arrête au bon endroit, sans fausse prolongation', async () => {
  const h = await manche();
  h.update(2, .016, game([{ t: 0, d: 2.4, l: 1, st: 2 }]));
  const m = new THREE.Matrix4();
  h.trails.getMatrixAt(0, m);
  assert.ok(Math.abs(m.elements[14] - m.elements[10] - h.z(.4)) < 1e-5);
});

test('À vitesse 0,60, le haut du manche affiche bien les notes et les temps', async () => {
  const h = await manche();
  h.flow = { speed: () => .6, pos: t => t * .6 };
  h.beats = [1.5];
  h.update(0, .016, game([{ t: 1.5, d: 0, l: 2 }]));
  assert.equal(h.notes.count, 1);
  assert.equal(h.bars.count, 1);
});

test('Le changement de forme libère les anciennes géométries', async () => {
  const h = await manche(5);
  const old = new Set([h.notes, h.fnotes, ...h.rec.map(r => r.m)].map(m => m.geometry));
  const disposed = new Set();
  for (const g of old) g.addEventListener('dispose', () => disposed.add(g));
  h.setShape('vinyle');
  assert.equal(disposed.size, old.size);
  assert.equal(h.notes.geometry.attributes.aI, h.notes.userData.I);
});

test('Les cibles gauchères et les deux moitiés du duel restent alignées', async () => {
  for (const n of [4, 5]) {
    const h = await manche(n);
    for (const side of [-1, 0, 1]) {
      h.miroir(false);
      h.resize(1440, 900, side);
      const positions = h.rec.map((_, i) => h.at(i)[0]);
      h.miroir(true);
      h.resize(1440, 900, side);
      h.setShape('gemme');
      positions.forEach((v, i) => {
        assert.ok(v > 0 && v < 1440 && (!side || side * (v - 720) > 0));
        assert.ok(Math.abs(v - h.at(n - i - 1)[0]) < 1e-5);
      });
    }
  }
});

test('Le manche au repos cesse de dessiner flammes et halos', async () => {
  const h = await manche();
  h.update(0, .016, game([]));
  assert.equal(h.scene.children.filter(m => m.renderOrder === 8 && m.visible).length, 0);
  assert.equal(h.ring.visible, false);
  h.strike(1, false, true);
  h.update(.016, .016, game([]));
  assert.equal(h.scene.children.filter(m => m.renderOrder === 8 && m.visible).length, 1);
  assert.equal(h.ring.visible, true);
});

test('Le tampon circulaire ne transfère que les particules modifiées, y compris au retour à zéro', () => {
  const s = new Sparks(new THREE.Scene(), 8);
  U.uTime.value = 0;
  s.burst(7, vec(), 1, new THREE.Color(1, 1, 1));
  s.flush();
  for (const a of Object.values(s.A)) a.clearUpdateRanges();
  s.burst(3, vec(), 1, new THREE.Color(1, 1, 1));
  s.flush();
  for (const a of Object.values(s.A)) {
    const written = a.updateRanges.flatMap(({ start, count }) =>
      Array.from({ length: count / a.itemSize }, (_, i) => start / a.itemSize + i));
    assert.deepEqual(written.sort(), [0, 1, 7]);
  }
  U.uTime.value = 2;
  s.flush();
  assert.equal(s.mesh.visible, false);
});

test('Recommencer un concert éteint les feux et confettis déjà lancés', () => {
  const f = new Feux(new THREE.Scene());
  U.uTime.value = 0;
  f.confettis();
  f.fusee();
  f.update(.016);
  assert.ok(f.c.visible && f.s.mesh.visible);
  f.clear();
  f.update(.016);
  assert.ok(!f.c.visible && !f.s.mesh.visible);
});

function salle() {
  const p = Object.create(Public.prototype);
  p.P = Array.from({ length: 400 }, (_, n) => ({ n, next: 0, g: 0, h: 0, mx: 0, lag: 0 }));
  p.l = [{ ids: p.P, at: { aAnim: new THREE.BufferAttribute(new Float32Array(400 * 4), 4) } }];
  return p;
}
test('Les applaudissements collectifs font frapper des mains la majorité de la salle', () => {
  const p = salle();
  U.uTime.value = 1;
  p.update(1, .016, 'claps', 180);
  const g = GESTES.indexOf('claps');
  assert.ok(p.P.filter(s => s.g === g).length > 200);
  const i = p.P.findIndex(s => s.g === g);
  assert.equal(p.l[0].at.aAnim.getX(i), g * 32);
});

test('En loge, le public invisible suspend son animation', () => {
  const p = salle();
  p.non = true;
  p.update(1, .016, 'normal', 120);
  assert.equal(p.l[0].at.aAnim.version, 0);
});

test('Le plan calme reste stable malgré les grosses caisses et les changements de plan', () => {
  const st = Object.assign(Object.create(Stage.prototype), {
    calm: true, jeu: true, S: { bpm: 120 }, cam: new THREE.PerspectiveCamera(),
    cx: vec(), ct: vec(), shift: .24, fov: 40, shake: 1, elan: 1, frisson: 1,
    band: { star: 'a', p: { a: { pos: vec() } }, cote: true },
  });
  U.uTime.value = 0;
  U.uKick.value = 0;
  st.camera(0, 0, .016, { play: 'riff' }, 1, true);
  const a = st.cam.matrixWorld.clone(), b = st.cam.fov;
  U.uTime.value = 4;
  U.uKick.value = 1;
  st.camera(4, 8, .016, { play: 'riff' }, 1, true);
  assert.ok(st.cam.matrixWorld.equals(a));
  assert.equal(st.cam.fov, b);
});

test('La passe d’ombre restaure les objets et le tampon même si le dessin échoue', () => {
  const scene = new THREE.Scene(), shadow = new Shadow(64), target = {};
  const a = new THREE.Mesh(), b = new THREE.Mesh();
  const mat = a.material;
  mat.depth = new THREE.MeshDepthMaterial();
  a.userData.cast = true;
  scene.add(a, b);
  const r = { autoClear: false, target, getRenderTarget() { return this.target; },
    setRenderTarget(t) { this.target = t; }, render() { throw new Error('test'); } };
  assert.throws(() => shadow.render(r, scene), /test/);
  assert.ok(b.visible);
  assert.equal(a.material, mat);
  assert.equal(r.target, target);
  assert.equal(r.autoClear, false);
});

test('Sans cible flottante, le post-traitement bascule sur 8 bits et FXAA', () => {
  globalThis.Image = class {};
  try {
    const p = new Post({ extensions: { has: () => false } });
    p.quality(4, 'smaa');
    assert.equal(p.rt.texture.type, THREE.UnsignedByteType);
    assert.ok(p.m.every(rt => rt.texture.type === THREE.UnsignedByteType));
    assert.equal(p.aa, 'fxaa');
  } finally { delete globalThis.Image; }
});

test('Le chevron de contraste distingue la note liée sur la corde blanche, avec ou sans Fureur', async () => {
  const h = await manche(5);
  for (const shape of ['vinyle', 'gemme', 'galet', 'mediator']) {
    h.setShape(shape);
    for (const gauche of [true, false]) {
      h.miroir(gauche);
      h.resize(1600, 900);
      h.couleurs('contraste');
      h.update(0, .016, game([{ t: .15, d: 0, l: 2, h: 1, sp: 1 }, { t: .5, d: 0, l: 2 }]));
      assert.equal(h.notes.material.uniforms.uContrast.value, 1);
      assert.equal(h.fnotes.material.uniforms.uContrast.value, 1);
      assert.equal(h.notes.geometry.attributes.aI.getX(0), 2);
      assert.equal(h.fnotes.geometry.attributes.aI.getX(0), 10);
      h.couleurs('larsen');
      assert.equal(h.notes.material.uniforms.uContrast.value, 0);
    }
  }
});

test('En cas d’erreur au préchauffage, le rendu suivant échappe au rectangle de 2 × 2 pixels', () => {
  globalThis.Image = class {};
  try {
    const target = {};
    const renderer = { extensions: { has: () => true }, target, getRenderTarget() { return this.target; },
      setRenderTarget(t) { this.target = t; } };
    const p = new Post(renderer);
    p.size(1920, 1080);
    assert.throws(() => p.coin(() => { throw new Error('test'); }), /test/);
    assert.equal(renderer.target, target);
    assert.equal(p.rt.scissorTest, false);
    assert.equal(p.rt.scissor.z, 1920);
    assert.equal(p.rt.scissor.w, 1080);
  } finally { delete globalThis.Image; }
});
