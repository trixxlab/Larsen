import test from 'node:test';
import assert from 'node:assert/strict';
import {channels,swap,finale} from '../src/relecture.js';
import {infer,blend,edition} from '../src/adaptateur.js';
import {listen} from '../src/analyse.js';
import {FPS} from '../src/ears.js';
import {readFileSync} from 'node:fs';
test('MP3 · un canal absent reste audible en analyse',()=>{
 const L=Float32Array.of(.4,0,.1),R=new Float32Array(3);
 assert.deepEqual(channels(L,R),{L,R:L,mode:'one'});
 assert.deepEqual(channels(R,L),{L,R:L,mode:'one'});
});
test('MP3 · stéréo en opposition sans mutation du son original',()=>{
 const L=Float32Array.from({length:512},(_,i)=>Math.sin(i*.05)),R=L.map(x=>-x),copy=R.slice();
 const res=channels(L,R);
 assert.equal(res.mode,'phase');assert.deepEqual(res.R,L);assert.deepEqual(R,copy);
 assert.equal(channels(L,L).mode,'plain');
});
test('MP3 · silence et enregistrement trop court',async()=>{
 const x=new Float32Array(44100);
 await assert.rejects(listen(x,x));
 assert.throws(()=>channels(x,x.slice(10)));
});
test('Import · quatre et cinq cordes, décalage, nom, pochette et reprise réversibles',()=>{
 const X={custom:true,art:'art',title:'Un',ev:[1],analyse:{model:'live'},charts:[[],[2]],charts4:[[],[3]],off:-15,den:2,mod:{2:true},autre:{ev:[4,5],analyse:{model:'scene'}}};
 const Y=swap(X);assert.notEqual(X,Y);assert.deepEqual(Y.ev,[4,5]);assert.deepEqual(swap(Y),X);
 for(const k of ['charts','charts4','art','title','den','off','mod'])assert.equal(X[k],Y[k]);
 X.src='com';assert.equal(swap(X),X);delete X.src;delete X.autre;assert.equal(swap(X),X);
});
test('Import · deux têtes validées, calcul numérique stable et répétable à entrée identique',async()=>{
 const F=824;
 const curve=d=>Float32Array.from({length:F},(_,i)=>.225+.21*Math.sin((i+1)*d*.1));
 const E={F,on:curve(2),chord:curve(1),hold:curve(3),nrg:curve(5),flux:[2,3,7,9,10].map(curve),extra:[4,5,6,9,19,7].map(curve)};
 const raw=E.on.slice();const a=await infer(E,async()=>{}),b=await infer(E,async()=>{});
 assert.deepEqual(a,b);assert.notDeepEqual(a.on,a.general.on);
 assert.equal(edition,9);
 assert.deepEqual(E.on,raw);
 const p=blend(E,a);
 for(const head of [p.on,p.hold])assert.ok(head.every(x=>x>=0&&x<=1));
 E.nrg.fill(0);assert.ok(blend(E,a).on.every(x=>x===0));
});
test('MP3 · protection de la coda et coupure des parasites après extinction',()=>{
 const F=Math.ceil(140*FPS),nrg=new Float32Array(F).fill(.55);
 const G=Array.from({length:801},(_,i)=>({t:i/8}));G.push({t:103},{t:114},{t:119});
 const lim={a:0,z:119.01,fin:122};
 assert.equal(finale({F,nrg},G,lim,140),lim);
 nrg.fill(.07,Math.floor(108*FPS));assert.equal(finale({F,nrg},G,lim,140).fin,106);
 assert.equal(finale({F,nrg},G,lim,124),lim);
 nrg.fill(.65,Math.floor(113*FPS),Math.ceil(118*FPS));
 assert.equal(finale({F,nrg},G,lim,140),lim);
});
test('MP3 · les passages réservés au test restent séparés de deux secondes',()=>{
 const read=p=>JSON.parse(readFileSync(new URL('../apprentissage/'+p,import.meta.url),'utf8').replace(/^\uFEFF/,''));
 const lots=Object.values(read('lots.json')).flat(),segments=Object.values(read('plages.json')).flat().sort((a,b)=>a[0]-b[0]);
 assert.equal(new Set(lots).size,12);assert.equal(lots.length,12);
 assert.ok(segments.every(([s,z],i)=>s<z&&(!i||s-segments[i-1][1]>=2)));
});
