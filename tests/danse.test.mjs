import test from 'node:test';
import assert from 'node:assert/strict';
import { accent, departPas, impulsion, intention, placer, semelle } from '../src/danse.js';

const base = () => ({ x: 0, z: .7, yaw: .32, low: .65, bang: .84, arch: 0, look: 0 });
const s = { i: .8, t: 12, play: 'riff' };
const cue = { t: 12.5, beat: 4, s, duree: 100, depart: 1.2, face: false, large: true, fureur: 0, coup: { age: 1, fort: false } };
const danse = (role, mod = {}) => intention(role, base(), { ...cue, ...mod });

test('Pas · pied extérieur et alternance à distance égale', () => {
  assert.equal(departPas([.12,.11], -1, .14, .3), -1);
  assert.equal(departPas([.18,.18], -1, .14, .3), 1);
  assert.equal(departPas([.18,.18], 1, .14, .3), 0);
  assert.equal(departPas([.18,.29], 1, .14, .3), 1);
});
test('Semelle · du décollage de la pointe au talon', () => {
  assert.equal(semelle(0, .3, 0, 0).hauteur, 0);
  assert.equal(semelle(1, .3, 0, 0).hauteur, 0);
  assert.ok(semelle(.25, .3, 0, 0).flexion > 0);
  assert.ok(semelle(.75, .3, 0, 0).flexion < 0);
  assert.ok(semelle(.5, .52, 0, 0).hauteur > semelle(.5, .09, 0, 0).hauteur);
  assert.ok(semelle(1, .3, 0, .8).flexion < 0);
});
test('Saut · gravité, compression et réception', () => {
  const h = .26, demi = Math.sqrt(2 * h / 9.81);
  assert.equal(impulsion(0, h).h, h);
  assert.equal(impulsion(-.1, h).h, impulsion(.1, h).h);
  assert.equal(impulsion(.6, h).h, 0);
  assert.ok(impulsion(-demi-.08,h).plie > .6);
  assert.ok(impulsion(demi+.07,h).plie > .72);
});
test('Saut · grille variable et frontière de section', () => {
  const chanson = { bpm: 120, beats: Array.from({length: 17},(_,i) => i * .55), sections:[s, { t: 8.8, i: 1, play:'lead' }] };
  chanson.sections[0] = {...s,t:0};
  const coup = accent(chanson, 15.92, 8.76);
  assert.ok(coup.fort && !coup.riff);
  assert.ok(Math.abs(coup.age + .04) < 1e-8);
  assert.equal(danse(0,{coup}).jump,0);
  assert.ok(danse(2,{coup}).jump>.19);
});
test('Scène · entrée, avancée de basse et encadrement du solo', () => {
  assert.ok(danse(0,{t:0}).z < danse(0).z);
  assert.ok(danse(2,{beat:10}).z > danse(2).z+.5);
  const solo = {s:{...s,m:'solo',play:'lead'}};
  assert.ok(danse(0,solo).z > danse(0).z);
  assert.ok(danse(2,solo).z < danse(2).z);
  assert.ok(danse(1,solo).look > 0 && danse(2,solo).look < 0);
});
test('Scène · refrain, cassure, reprise et Fureur', () => {
  const section = m => ({s:{...s,m}});
  assert.ok(danse(1,section('refrain')).z > danse(1).z);
  assert.ok(danse(1,section('cassure')).bang < .1);
  assert.ok(danse(0,section('reprise')).z > danse(2,section('reprise')).z);
  assert.ok(danse(1,{fureur:1}).yaw < danse(1).yaw);
});
test('Scène · réponse en duel et salut final', () => {
  for (const beat of [2,6]) {
    const duel = {duel:true,beat};
    assert.equal(danse(0,duel).z > danse(1,duel).z, beat===2);
    assert.equal(danse(2,duel).look < 0, beat===2);
  }
  assert.ok(danse(0,{t:99.2}).arch < -.8);
});
test('Placement · raccord après saut de lecture et loge au repos', () => {
  const p = {set:false};
  placer(p,0,base(), cue, .02); p.set=true;
  const retour = { ...cue,t:2 };
  assert.deepEqual(placer(p,0,base(), retour, .02), danse(0,{t:2}));
  const loge = placer(p,0,base(),{...cue,loge:true},.02);
  assert.equal(loge.jump, 0);
  assert.equal(loge.z, base().z);
});
