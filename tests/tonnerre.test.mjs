import {test} from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Scene, Vector3 } from 'three';
import { orchestration, trajectory, posture, grip, torso, react, pedal, stickLength } from '../src/tonnerre.js';
import { Band } from '../src/band.js';
const songRoot = new URL('../src/songs/',import.meta.url);
const songs=readdirSync(songRoot).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(new URL(f,songRoot))));
function make() {
  // Cinématique seule. Empêcher le chargement asynchrone des textures pendant la construction.
  const real=globalThis.fetch;
  try {
    globalThis.fetch=()=>new Promise(()=>{});
    const band=new Band(new Scene());
    band.dz=-2.1; band.riser=1.137;
    return band;
  } finally { globalThis.fetch=real; }
}
const band=make();
const P=band.p.tonnerre;
const sample=(seq,t,beat,E)=>{
  const body=posture(seq,band.at,t,beat,E,true);
  react(seq,band.cym,band.gong,t); torso(P,body,t,beat,E,.54);
};
const tipOf=i=>new Vector3(0,stickLength,0).applyQuaternion(band.stick[i].quaternion).add(band.stick[i].position);
test('Tonnerre · une crash simultanée au charleston passe à droite sans supprimer de coup',()=>{
  const song={drums:{h:[1],c:[1],s:[1,1.08],k:[1,1.062]}};
  const seq=orchestration(song);
  assert.deepEqual(seq.H.map(a=>a.map(e=>e[1])),[['s'],['s'],['h'],['c2']]);
  assert.equal(pedal(seq,0,1),1);
  assert.equal(pedal(seq,1,1.062),1);
  assert.ok(pedal(seq,0,1.062)<1);
});
test('Tonnerre · la longueur prise au point de préhension vient du maillage de la baguette',()=>{
  const raw=readFileSync(new URL('../public/models/kit.bin',import.meta.url));
  const models=JSON.parse(raw.subarray(8,raw.readUInt32LE(4)+8).toString()).m;
  const stick=models.find(o=>o.name==='stick');
  assert.ok(Math.abs(stick.lo[1]+stick.sc[1]-stickLength)<1e-5);
});
test('Tonnerre · les deux olives se rapprochent sur chaque clic du décompte',()=>{
  const seq=orchestration(songs[0]);
  const span=t=>{
    sample(seq,t,0,.8);
    for(let i=2;i<4;i++)grip(seq,P,i,band.stick[i],trajectory(seq,i,t,0,.8,band.cym,band.at));
    return tipOf(2).distanceTo(tipOf(3));
  };
  assert.equal(seq.click.length,4);
  for(const time of seq.click) {
    assert.ok(span(time)<.027);
    assert.ok(span(time+.132)>.29);
  }
});
test('Tonnerre · ouverture puis fermeture, amortissement et retour au même instant',()=>{
  const seq=orchestration({drums:{o:[.5],h:[.7],c:[1]}});
  const read=t=>{
    react(seq,band.cym,band.gong,t);
    return [band.cym.h.position.y,band.cym.c.rotation.x,band.gong.rotation.x];
  };
  assert.ok(read(.5)[0]>read(.7)[0]+.04);
  const a=read(1.09);
  assert.ok(Math.abs(a[1]-read(9)[1])>.10);
  read(.1); assert.deepEqual(read(1.09),a);
});
test('Tonnerre · toutes les frappes à la baguette du catalogue atteignent la cible prévue',()=>{
  let checked=0;
  for(const song of songs) {
    const seq=orchestration(song);
    const count=Object.entries(song.drums).reduce((n,[k,ts])=>n+(band.at[k]?ts.length:0),0);
    assert.equal(seq.H.flat().length,count);
    for(let i=0;i<4;i++)for(const [t] of seq.H[i]){
      const beat=(t-song.t0)*song.bpm/60;
      sample(seq,t,beat,1);
      const point=trajectory(seq,i,t,beat,1,band.cym,band.at);
      grip(seq,P,i,band.stick[i],point);
      const arm=(i+2)%4, hand=P.hand[arm];
      const palm=new Vector3(0,-.068,-.03).applyQuaternion(hand.quaternion).add(hand.position);
      assert.ok(palm.distanceTo(band.stick[i].position)<1e-5);
      assert.ok(point.distanceTo(tipOf(i))<.001);
      assert.ok(Math.abs(P.arm[arm].position.distanceTo(P.fore[arm].position)-.31)<1e-5);
      assert.ok(Math.abs(hand.position.distanceTo(P.fore[arm].position)-.30)<1e-5);
      checked++;
    }
  }
  assert.equal(checked,12979);
});
test('Tonnerre · gestes de salut dans la queue du morceau et repos sans percussion',()=>{
  const seq=orchestration({drums:{c:[1]},dur:3});
  sample(seq,1.56,2,1);
  assert.ok(seq.body.end>.999);
  const tip=trajectory(seq,2,1.56,2,1,band.cym,band.at);
  assert.ok(tip.y>1.85);
  const quiet=orchestration({});
  sample(quiet,13,22,.55);
  assert.equal(quiet.body.end,0);
  assert.equal(quiet.body.count,0);
  assert.equal(quiet.body.pedalL,0);
  assert.ok(trajectory(quiet,0,13,22,.55,band.cym,band.at).y<.91);
});
