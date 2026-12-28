import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keyFor, stats, stopAt, tours } from '../src/tour.js';
import { median, offsets, riff, beatWindow, advance } from '../src/reprise.js';
import { Piment } from '../src/extras.js';
import { buildChart, songNotes } from '../src/chart.js';
import { Game } from '../src/game.js';
import { GuitarGame } from '../src/guitar.js';
test('Tournées · quatre affiches, trois dates, douze morceaux distincts', () => {
  assert.equal(tours.length,4); assert.ok(tours.every(t=>t.ids.length===3)); assert.equal(new Set(tours.flatMap(t=>t.ids)).size,12);
});
test('Tournées · reprise, échec et double validation', () => {
  let book = {};
  const key=keyFor(0,1,true), leg={key,step:0}, r={ok:true,score:7400,stars:3};
  assert.equal(stopAt(book,leg,{...r,ok:false}),false);
  assert.equal(stopAt(book,leg,r),true);
  book=JSON.parse(JSON.stringify(book));
  assert.equal(stopAt(book,leg,r),false);
  for (const step of [1,2]) assert.ok(stopAt(book,{key,step},r));
  assert.deepEqual(stats(book[key].rows),{score:22200,stars:9});
  assert.equal(book[key].record,22200);
  assert.equal(book[keyFor(0,1,false)],undefined); assert.equal(book[keyFor(0,0,true)],undefined);
  assert.equal(stopAt(book,{key,step:3},r),false);
});
test('Riff · isoler la séquence de pertes, ignorer le silence et une prise impeccable', () => {
  const log = Array.from({length:80}, (_,i)=>[i*.5, i>=48&&i<56?0:2, null]);
  const s=riff(log,40);
  assert.ok(s.a<=24 && s.z>27.5 && s.z-s.a===10); assert.equal(s.misses,8); assert.equal(s.pct,60);
  assert.equal(riff(log.slice(0,40),40),null); assert.equal(riff([],100),null);
  assert.equal(riff(log.slice(48,53),40),null);
});
test('Riff · bornes semi-ouvertes et tenue limitée à la fin de boucle', () => {
  const notes=[{t:.99,d:0},{t:1,d:0,sp:2},{t:3,d:4},{t:4,d:0}];
  assert.deepEqual(beatWindow(notes,1,4),[{t:1,d:0},{t:3,d:1}]); assert.equal(notes[2].d,4);
  assert.equal(advance(.899,.7,true),.7); assert.equal(advance(.90,.7,true),.8); assert.equal(advance(1,1,true),1); assert.equal(advance(1,.7,false),.7);
});
test('Calage · médiane paire, écart réel à 130 %, ratés ignorés', () => {
  const x = offsets([[1,2,.026],[2,1,-.013],[3,0,null]],1.3);
  assert.equal(Math.round(median(x)),5); assert.equal(Math.round(median([...x,30])),20);
});
test('Solo · 16 accords en direct, 32 jugements, aucun bonus prématuré', () => {
  const notes=Array.from({length:16},(_,t)=>[{t,l:0,d:0},{t,l:1,d:0}]).flat();
  for(const direct of [true,false]){
    const p=new Piment({notes,direct,solos:[{t:0,z:16}]}), g={log:[],score:0};
    for(let i=0;i<16;i++){
      g.log.push([i,2,0]); if(direct)g.log.push([i,2,0]); p.update(i,g);
      if(i<15)assert.equal(g.score,0);
    }
    assert.equal(g.score,direct?4800:2400); assert.equal(p.S[0].hit,p.S[0].n);
  }
});
for (const id of tours.flatMap(t=>t.ids)) test('Catalogue · '+id+' · 4 niveaux × 2 instruments, démo intégrale', () => {
  const s = JSON.parse(readFileSync(new URL('../src/songs/'+id+'.json',import.meta.url)));
  const nn = songNotes(s);
  for (const lanes of [4,5]) for(let d=0;d<4;d++){
    const c=buildChart(nn,60/s.bpm,s.t0,d,lanes,s.div,s.beats);
    assert.ok(c.length>0);
    assert.ok(c.every((x,i)=>x.l>=0&&x.l<lanes&&x.t>=0&&x.t<s.dur&&x.d>=0&&(!i||x.t>=c[i-1].t)));
    const g=new (lanes===4?Game:GuitarGame)(c,d,{bot:true});
    for(let t=0;t<s.dur+1;t+=1/30)g.update(t,1/30);
    assert.equal(g.miss,0); assert.equal(g.perfect,g.ev?.length??c.length); assert.ok(Number.isFinite(g.score));
  }
});
