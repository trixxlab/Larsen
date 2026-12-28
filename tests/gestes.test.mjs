import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Band } from '../src/band.js';
import { phrase, finger, reach, downbeat, soloist } from '../src/gestes.js';

const artists = ['coq','grillepain','papy','pieuvra','brushing','vesper','magne','ivoire'];
const at = (notes,t) => phrase(notes,t,false,true);
const chord = [[.2,.1,1,1],[.6,.24,10,1],[.9,.25,6,0]];

test('Solistes · l’aller-retour franchit les cordes à chaque attaque',()=>{
  for(const [t] of chord) {
    assert.equal(Math.abs(at(chord,t).pick),0);
    assert.ok(at(chord,t-.04).pick * at(chord,t+.04).pick < 0);
  }
  assert.ok(at(chord,.24).pick * at(chord,.64).pick < 0);
});
test('Solistes · les accords courts sont étouffés, les accents ouvrent le geste',()=>{
  assert.ok(at(chord,.24).damp>.99);
  assert.equal(at(chord,.64).damp,0);
  assert.ok(Math.abs(at(chord,.64).pick)>Math.abs(at(chord,.94).pick));
});
test('Solistes · la basse ne confond plus la hauteur avec la durée',()=>{
  for(const p of [0,5,21]) {
    const notes=[[.1,p],[1,p]];
    assert.equal(phrase(notes,.11,true,false).active,1);
    assert.equal(phrase(notes,.70,true,false).active,0);
  }
});
test('Solistes · le regard précède le déplacement des doigts',()=>{
  assert.ok(at(chord,.42).focus>.4);
  assert.equal(at(chord,.42).slide,0);
  assert.ok(at(chord,.53).slide>0);
  assert.ok(Math.abs(at(chord,.5999).fret-at(chord,.6001).fret)<.001);
});
test('Solistes · le doigté couvre les notes négatives, les accords et le vibrato',()=>{
  const a=phrase([[0,1,-1,0]],.43,false,false);
  assert.ok(finger(a,3) < finger(a,0));
  const b=at(chord,.64);
  assert.ok(finger(b,0)<finger(b,1) && finger(b,2)<finger(b,1));
  assert.ok(a.vibrato>.4);
  assert.equal(at(chord,.24).vibrato,0);
});
test('Solistes · le bras libre fait signe uniquement entre deux phrases',()=>{
  const line=[[0,.6,3],[2.5,.4,6]];
  assert.equal(at(line,.47).arm,0);
  assert.equal(at(line,1.18).arm,1);
  assert.equal(at(line,2.38).arm,0);
  assert.equal(at(line,3.54).arm,0);
  for(const t of [-1,0,1]) for(const v of Object.values(at([],t))) if(typeof v==='number') assert.ok(Number.isFinite(v));
});
test('Solistes · la poitrine entraîne la tête avec un décalage indépendant des images',()=>{
  assert.equal(downbeat(0,0),1);
  assert.ok(downbeat(0,.091)<1);
  assert.equal(downbeat(.091,.091),1);
  assert.equal(downbeat(-.5,0),downbeat(.5,0));
});
test('Solistes · huit signatures distinctes sans saut à la fin de la phrase',()=>{
  const lines=artists.map(id=>{
    const a=soloist(id,-.00001,1),b=soloist(id,.00001,1);
    for(const k in a) assert.ok(Math.abs(a[k]-b[k])<.001);
    const line=Array.from({length:64},(_,i)=>Object.values(soloist(id,i/4,1)));
    assert.ok(line.flat().some(x=>Math.abs(x)>.1));
    return JSON.stringify(line);
  });
  assert.equal(new Set(lines).size,8);
});
test('Solistes · la prise reste sur le manche à la limite du bras',()=>{
  const shoulder={x:.2,y:.29,z:-.18},x=reach(.90,-.092,-.012,shoulder,.604);
  assert.ok(x<.9);
  assert.ok(Math.abs(Math.hypot(x-.2,-.092-.29,-.012+.18)-.604)<1e-8);
});
test('Solistes · les modèles de scène gardent leur main gauche alignée pendant les changements de rôle',async()=>{
  // Géométrie réelle du jeu, sans décodage de texture ni carte graphique.
  const fetch=globalThis.fetch, bitmap=globalThis.createImageBitmap;
  try {
    globalThis.fetch=async p=>new Response(readFileSync(new URL('../public/'+p,import.meta.url)));
    globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
    const band=new Band(new THREE.Scene());
    await band.ready;
    band.setSong(JSON.parse(readFileSync(new URL('../src/songs/marteau.json',import.meta.url),'utf8')));
    band.riser=.7; band.dz=-1;
    const hand=new THREE.Vector3(),cam=new THREE.Vector3(0,1.15,5.6);
    for(const id of ['ivoire','coq']){
      await band.choisir(id,{modele:id==='coq'?'etoile':'origine'});
      for(const start of [1.1,32.4,6.1]){
        for(let i=0;i<24;i++){
          const t=start+i/30;
          band.update(t,(t-band.S.t0)*band.S.bpm/60,1/30,cam,true);
          for(const p of band.trio) {
            for(const bone of p.bones)assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
            p.inst.worldToLocal(hand.setFromMatrixPosition(p.hand[1].matrixWorld));
            assert.ok(Math.hypot(hand.y+.092,hand.z+.012)<.007, p.id);
          }
        }
      }
    }
  } finally {
    globalThis.fetch=fetch;
    if(bitmap)globalThis.createImageBitmap=bitmap;
    else delete globalThis.createImageBitmap;
  }
});
