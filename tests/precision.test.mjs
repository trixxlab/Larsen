import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {swap,needsReview} from '../src/relecture.js';
import {candidates} from '../src/indices.js';
import {generation,contextual,verifier} from '../src/precision.js';
const auto=(model,v=2)=>({ev:[[1,0,0,2,1,65,0]],analyse:{model,format:v},moments:[model],bpm:120,sections:[{t:0,n:model}]});
const make=()=>({...auto('precision'),custom:true,autre:auto('scene'),tiers:auto('live'),
  off:17,charts4:[null,[[1]]],charts:[[[2]]],den:1,art:'jaquette',title:'Éclair'});
test('Précision · les trois profils se permutent sans copie récursive ni perte de corrections',()=>{
  let s=make();const init=structuredClone(s);
  for(const name of ['live','scene','precision','scene','live','precision']){
    const r=swap(s,name);assert.notEqual(s,r);
    assert.equal(r.analyse.model,name);
    assert.deepEqual(r.moments,[name]);assert.equal(r.sections[0].n,name);
    for(const k of ['charts4','charts','title','art','den','off'])assert.equal(s[k],r[k]);
    assert.deepEqual([r,r.autre,r.tiers].map(o=>o.analyse.model).sort(),['live','precision','scene']);
    assert.ok(!r.autre.tiers&&!r.autre.autre&&!r.tiers.autre&&!r.tiers.tiers);
    s=r;
  }
  assert.deepEqual(s,init);
});
test('Précision · absence de réanalyse forcée et protection des partitions de la communauté',()=>{
  const s=make();
  assert.ok(!needsReview(s));assert.equal(swap(s,'future'),s);assert.equal(swap(s,'precision'),s);
  const old={...auto('scene',1),autre:auto('live',1),custom:true};
  assert.ok(needsReview(old)&&needsReview(swap(old,'live')));
  assert.ok(needsReview({custom:true}));
  old.src='com';assert.equal(swap(old,'live'),old);assert.ok(!needsReview(old));
  assert.ok(!needsReview({}));assert.equal(swap({...s,custom:false},'live').analyse.model,'precision');
});
test('Précision · aucun pic ajouté à moins de 60 ms des anciens événements',()=>{
  const ev=[{t:.1},{t:.25}],more=[{t:.12},{t:.175},{t:.18},{t:.22},{t:.37}];
  const r=candidates(ev,more);
  assert.deepEqual(r.map(q=>q.n.t),[.1,.175,.25,.37]);
  assert.deepEqual(r.map(q=>q.kept),[true,false,true,false]);
  assert.equal(ev.length,2);assert.equal(more.length,5);
});
const group=()=>Array.from({length:31},(_,i)=>({n:{t:i*.077},kept:true,run:true,near:true,phase:i%2?.46:.02,base:.8,early:1,late:5,score:5}));
test('Précision · une rafale régulière survit même à un creux prononcé et isolé',()=>{
  const items=group();
  Object.assign(items[15],{early:-1,late:-9,base:.01,score:-5});
  assert.deepEqual(contextual(items),items.map(q=>q.n));
});
test('Précision · une série alternée de faux positifs exige plusieurs confirmations',()=>{
  const items=group();
  for(let i=1;i<items.length;i+=2)Object.assign(items[i],{early:-1,late:-5,base:.1,score:-2});
  const kept=contextual(items);
  assert.ok(!kept.includes(items[15].n));
  assert.ok(items.filter((_,i)=>!(i%2)).every(q=>kept.includes(q.n)));
  items[15].early=1;assert.ok(contextual(items).includes(items[15].n));
  items[15].early=.09;assert.ok(contextual(items,true).includes(items[15].n));
});
test('Précision · les rattrapages exigent un pic acoustique déjà présent et des voisins rapides',()=>{
  const items=group();
  items[14].kept=false;
  assert.ok(contextual(items).includes(items[14].n));
  items[14].run=false;assert.ok(!contextual(items).includes(items[14].n));
  items[14].run=true;items[14].late=-8;assert.ok(!contextual(items).includes(items[14].n));
  assert.deepEqual(contextual([]),[]);
});
test('Précision · une paire rapprochée reste protégée du filtre des notes isolées',()=>{
  const q=group()[0];Object.assign(q,{run:false,near:false,late:-6});
  assert.deepEqual(contextual([q]),[]);
  q.near=true;assert.deepEqual(contextual([q]),[q.n]);
});
test('Précision · lecture des deux états stable et bornes de forme contrôlées',()=>{
  assert.equal(generation,100);
  const read=verifier(),r=Array.from({length:193},(_,i)=>.2+Math.sin(i*.18)*.12);
  const u=read(r);read(r.map(q=>q*2));
  assert.deepEqual(read(r),u);assert.ok(u.every(Number.isFinite));assert.notEqual(u[0],u[1]);
  assert.throws(()=>read([1]),/incompatible/);
});
test('Précision · passes complémentaires 101 à 200 toutes terminées et sans lot partiel',()=>{
  const d=JSON.parse(readFileSync(new URL('../apprentissage/resultats/precision/journal.json',import.meta.url)));
  assert.equal(d.epochs.length,100);
  for(const [i,p]of d.epochs.entries()){
    assert.equal(p.passage,101+i);assert.equal(p.personal,d.personal);assert.equal(p.examples,d.train);
    assert.equal(p.updates,(i+1)*Math.ceil(d.train/d.batch));
    assert.ok(Number.isFinite(p.loss));
  }
  assert.deepEqual(d.shape,[193,64,24,1]);
});

import {protectedSet,lockProfile} from '../src/precision.js';
test('Verrou · les bords de chaque paire, les trilles et les récupérations restent en place',()=>{
  const E=[0,.4001,.5103,.720,.798,.863,1.31].map((t,i)=>({i,t})),other={i:9,t:1.04};
  const kept=protectedSet(E,[E[3],other]);
  const locked=lockProfile(kept)(null,E,[other]);
  assert.deepEqual(locked.map(x=>x.i),[1,2,3,4,5,9]);
  assert.equal(locked[0].t,E[1].t);
});
test('Verrou · une protection ne change ni Live ni les choix de difficulté',()=>{
  const initial=make();
  const g=initial.protection=auto('precision');
  g.analyse.guard=true;g.ev.push([2,0,0,3,3,34,0]);
  const on=swap(initial,'lock');
  assert.equal(on.analyse.guard,true);assert.equal(on.ev.length,2);
  assert.deepEqual(swap(on,'lock'),initial);
  const live=swap(on,'live');assert.equal(swap(live,'lock'),live);
  assert.deepEqual(swap(live,'precision'),on);
  assert.equal(on.charts,initial.charts);
  const no=make();assert.equal(swap(no,'lock'),no);
});
test('Verrou · conservation des attaques à 110 ms ou moins sur des séries irrégulières',()=>{
  let t=0;
  const ev=Array.from({length:4300},(_,i)=>({i,t:t+=.055+((i*37)%140)*.001}));
  const picked=ev.filter(n=>n.i%4===0);
  const keep=protectedSet(ev,picked);
  const ms=ev.map(n=>Math.round(n.t*1e3));
  for(let i=1;i<ms.length;i++)if(ms[i]-ms[i-1]<=110)assert.ok(keep.has(i-1)&&keep.has(i));
  for(const n of picked)assert.ok(keep.has(n.i));
});
