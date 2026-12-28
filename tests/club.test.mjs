import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Game } from '../src/game.js';
import { GuitarGame } from '../src/guitar.js';
import { buildChart, songNotes } from '../src/chart.js';
import { RIFFS, CAREER, FORMS, attacks, arrange, identify, trial, bonus, configure, archive, duel, target, result, feedback } from '../src/club.js';
import { evolve, weakest, localSpan, trim } from '../src/trainer.js';

const note=(t,l=0,d=0)=>({t,l,d});
const clean=[note(1),note(2),note(3)];
const source=Array.from({length:260},(_,i)=>note(i*.33,i%4,i%12===5?.15:0));
const song={id:'essai',dur:91,t0:0,bpm:120};
const context=rule=>{
 const g=new Game(clean,2), r=trial({rule,total:clean.length,goal:'acc'});
 configure(g,r);return {g,r};
};
const hit=(g,r,pf=true,x=0)=>bonus(g,r,'hit',pf,x);

test('Deux fenêtres directes superposées donnent le Parfait à la note la plus proche',()=>{
 const g=new Game([note(1),note(1.09)],3);
 g.press(0,1.08);assert.equal(g.miss,1);assert.equal(g.notes[1].st,1);assert.equal(g.perfect,1);
});
test('Une phrase directe charge la Fureur et figure au bilan',()=>{
 const g=new Game(clean.map(n=>({...n,sp:2})),1);
 for(const n of clean)g.press(n.l,n.t);
 assert.equal(g.phrases,1);assert.equal(g.energy,.28);
});
for (const C of [Game,GuitarGame]){
 const play=(g,t)=>{g.press(0,t);g.strum?.(t);};
 test(C.name+' · un coup à vide annule le sans faute',()=>{
   const g=new C(clean,3);play(g,.4);assert.equal(g.ghosts,1);assert.equal(g.unbroken,false);
 });
 test(C.name+' · lâcher une tenue annule le sans faute',()=>{
   const g=new C([note(1,0,1)],3);play(g,1);g.release(0,1.3);assert.equal(g.drops,1);assert.equal(g.unbroken,false);
 });
 test(C.name+' · décharge réelle sur une image lente et pas de double décharge après reprise',()=>{
   const g=new C([],3);g.energy=1;g.activate();g.update(1,.01);g.update(2,.05);assert.equal(g.energy,15/16);
   g.update(1,.02);g.update(2,.03);assert.equal(g.energy,15/16);
 });
 test(C.name+' · reprendre une tenue conserve sa durée au point de reprise',()=>{
   const g=new C([note(1,0,2)],3);play(g,1);g.update(1.8,.01);g.suspend();g.resetInput();
   g.update(.95,.01);g.press(0,1.6);g.update(3,.03);assert.equal(g.drops,0);assert.equal(g.score,170);assert.equal(g.log.length,1);
 });
 test(C.name+' · le gel ne donne pas les points de la fin de tenue après abandon',()=>{
   const g=new C([note(1,0,2)],3);play(g,1);g.update(1.8,.01);g.suspend();g.resetInput();
   g.update(3,.03);assert.equal(g.drops,1);assert.equal(g.score,98);
 });
}
test('L’exercice de pause reste près de la note la plus proche même dans un long silence',()=>{
 assert.deepEqual(localSpan(3,song,[note(17)]),{a:11,z:23});
});
test('Aucun doublon par voie et par attaque après transformation',()=>{
 const original=structuredClone(source);
 for(const form of Object.keys(FORMS))for(const riff of Object.keys(RIFFS))for(const n of [4,5]){
   const v=arrange(source,song,n,form,riff);
   assert.ok(v.a>=0&&v.z<=song.dur&&v.notes.length);
   for (const e of attacks(v.notes)){
     assert.equal(e.part.length,new Set(e.part.map(x=>x.l)).size);
     for(const x of e.part)assert.ok(x.l>=0&&x.l<n&&x.d>=0&&x.t+x.d<=v.z+.001);
   }
 }
 assert.deepEqual(source,original);
});
const triad=[note(0,0),note(0,1),note(0,2),note(.2,3),note(.5,0),note(1,2),note(9,1)];
const alter=key=>arrange(triad,song,4,'all',key).notes;
test('Mélodie · seule la voix aiguë est gardée',()=>assert.deepEqual(alter('solo').map(n=>n.l),[2,3,0,2,1]));
test('Deux doigts · deux voies suffisent',()=>assert.ok(alter('duo').every(n=>n.l<2)));
test('Balancier · chaque nouvelle attaque change de moitié',()=>assert.ok(alter('pendule').every((n,i)=>n.l<2 === !(i%2))));
test('Vagues · le chemin rebondit au bout du manche',()=>assert.deepEqual(alter('ocean').map(n=>n.l),[0,1,2,3,2]));
test('Pulsation · un seul geste par temps occupé',()=>assert.deepEqual(alter('pulse').map(n=>n.t),[0,.5,1,9]));
test('Accords rock · une seconde corde sur les accents',()=>assert.equal(alter('power').filter(n=>n.t===1).length,2));
test('Legato · les tenues s’interrompent avant la note suivante',()=>assert.ok(alter('hold').some(n=>n.d>1&&n.d<8)));
test('Staccato · ni tenues, ni liaisons, ni roulements',()=>{
 assert.ok(arrange(source.map(n=>({...n,r:1,h:true})),song,4,'all','stac').notes.every(n=>!n.d&&!n.h&&!n.r));
});
test('Mains croisées · permutations des voies voisines',()=>assert.deepEqual(alter('ciseau').map(n=>n.l),[1,0,3,2,1,3,0]));
test('Question et réponse · changement de côté après seize temps',()=>assert.deepEqual(alter('relais').map(n=>n.l),[0,1,0,0,3]));

test('Feu continu · activation dès la phrase qui atteint la demi-charge',()=>{
 const {g,r}=context('feu');g.energy=.56;bonus(g,r,'charge');assert.ok(g.fury);
});
test('Microchirurgie · fenêtre stricte pour les deux instruments',()=>{
 for(const C of [Game,GuitarGame]) { const g=new C(clean,3); const old=g.w||g.D.win;
 configure(g,trial({rule:'strict'}));assert.ok(Math.abs((g.w||g.D.win)-old*2/3)<1e-8);assert.equal(g.souple,false); }
});
test('Dernier souffle · douze Parfaits soignent, quatre erreurs éliminent',()=>{
 const {g,r}=context('survie');bonus(g,r,'miss');for(let i=0;i<12;i++)hit(g,r);
 assert.equal(r.health,4);for(let i=0;i<4;i++)bonus(g,r,'miss');assert.ok(r.lost);
});
test('Armure · protection d’une série en échange d’un quart de barre',()=>{
 const {g,r}=context('bouclier');g.energy=.25;g.streak=15;g.break();assert.equal(g.streak,15);assert.equal(g.energy,0);
 g.break();assert.equal(g.streak,0);
});
test('Quitte ou double · encaisser dix Parfaits et perdre la mise suivante',()=>{
 const {g,r}=context('quitte');for(let i=0;i<12;i++)hit(g,r);
 assert.equal(g.score,300);assert.equal(r.pot,30);hit(g,r,false);assert.equal(r.pot,0);
});
test('Métronome · seul un écart régulier rapporte',()=>{
 const {g,r}=context('regulier');hit(g,r,true,.04);hit(g,r,true,.022);hit(g,r,true,-.04);assert.equal(g.score,30);
});
test('Cagnotte · la Fureur encaisse une seule fois',()=>{
 const {g,r}=context('caisse');hit(g,r);hit(g,r);bonus(g,r,'fury');bonus(g,r,'fury');assert.equal(g.score,20);
});
test('Paratonnerre · soin automatique en danger et fin si la salle est vide',()=>{
 const {g,r}=context('rescue');g.energy=.65;g.meter=.14;assert.equal(g.activate(),false);bonus(g,r,'miss');
 assert.equal(g.meter,.64);assert.equal(r.saves,1);g.meter=0;bonus(g,r,'miss');assert.ok(r.lost);
});
test('Lance-flammes · maintien sous les Parfaits et perte sur un raté',()=>{
 const {g,r}=context('lance');assert.equal(g.energy,1);g.activate();bonus(g,r,'miss');assert.ok(g.energy<1);const before=g.energy;hit(g,r);assert.ok(g.energy>before);
});
test('Ascension · cinq Parfaits donnent ×2 et une erreur remet ×1',()=>{
 const {g,r}=context('ascension');for(let i=0;i<5;i++)hit(g,r);assert.equal(g.mult,2);
 bonus(g,r,'miss');assert.equal(g.mult,1);
});
test('Sprint · le passage dense passe avant le vide',()=>{
 const n=[note(0),note(30),note(31),note(34)];
 const v=arrange(n,song,4,'rush');assert.equal(v.notes.length,3);assert.equal(v.z-v.a,25);
});
test('Finale · la dernière tenue est jouable',()=>{
 const v=arrange([note(1),note(59,0,3)],song,4,'final');assert.equal(v.notes.length,1);assert.equal(v.notes[0].d,3);
});
test('Respiration · évite une sélection vide',()=>{
 const v=arrange(source,song,4,'quiet');assert.ok(v.notes.length>=12);
});
test('Contretemps · priorité aux attaques hors des temps',()=>{
 const v=arrange([note(1),note(2),note(3),note(4),note(37.25),note(39.25)],song,4,'break');
 assert.equal(v.notes[0].t,37.25);
});
test('64 attaques · conserver aussi la dernière note de l’accord',()=>{
 const s=source.slice();s.splice(64,0,note(source[63].t,0));
 assert.equal(arrange(s,song,4,'oct').notes.length,65);
});
test('Objectifs du Club · pas de validation à la place du geste demandé',()=>{
 const {g}=context('libre');g.best=3;g.streak=0;g.perfect=2;g.miss=1;
 assert.ok(target(g,'chain',10));assert.ok(!target(g,'no'));assert.ok(!target(g,'streak',10));assert.ok(!target(g,'clean',3));
});
test('Passage de manette · un objectif atteint prime sur un meilleur score',()=>{
 assert.equal(duel({pass:true,score:300},{pass:false,score:999}),1);
});
test('Fantôme · écart de score à huit gestes',()=>{
 const {g,r}=context('libre');r.record={trace:[200]};g.score=250;for(let i=0;i<8;i++)hit(g,r);assert.match(feedback(g,r),/\+50/);
});
test('Records distincts, bornés et protégés en cas de sortie prématurée',()=>{
 const save={};const {g,r}=context('libre');const entry=result(g,r);archive(save,'a',entry,2);
 archive(save,'b',entry,2);archive(save,'c',entry,2);assert.deepEqual(Object.keys(save),['b','c']);
 assert.ok(!archive(save,'c',{score:999,lost:true},2));
 assert.notEqual(identify(source),identify(source.slice(1)));
});

test('Carrière · les dix étapes sur les douze chansons aux quatre niveaux et sur les deux instruments',()=>{
 const path=new URL('../src/songs/',import.meta.url);
 const catalog=readdirSync(path).filter(x=>x.endsWith('.json')).map(x=>JSON.parse(readFileSync(new URL(x,path))));
 assert.equal(catalog.length,12);
 let checked=0;
 for(const song of catalog)for(const lanes of [4,5]) for(let d=0;d<4;d++){
   const notes=buildChart(songNotes(song),60/song.bpm,song.t0,d,lanes,song.div,song.beats);
   for(const c of CAREER){
     const x=arrange(notes,song,lanes,c.form,c.riff);
     assert.ok(x.notes.length&&x.a<x.z);
     const g=new (lanes===4?Game:GuitarGame)(x.notes,d,{bot:true});
     const r=trial(c);
     configure(g,r);
     g.on.hit=(l,pf,n,e,one,roll)=>{if(one)bonus(g,r,'hit',pf,e,roll)};
     g.on.phrase=()=>bonus(g,r,'charge');
     g.on.fury=on=>{if(on)bonus(g,r,'fury')};
     for(let t=x.a-.2;t<x.z+.4;t+=1/30)g.update(t,1/30);
     assert.equal(g.miss,0,song.id+' '+d+' '+lanes+' '+c.riff);
     assert.ok(target(g,c.goal),song.id+' '+d+' '+lanes+' '+c.goal+' '+c.riff);
     checked++;
   }
 }
 assert.equal(checked,960);
});
const training=()=>({n:0,rate:.7,goal:.85,count:0,consecutive:0,history:[]});
const take=acc=>({acc,log:[[1,2,.014]],miss:0});
test('Boucle · réglage au temps et refus d’une plage vide',()=>{
 assert.deepEqual(trim({a:0,z:5},'a',1,song,clean),{a:.5,z:5});
 assert.equal(trim({a:3,z:8},'a',1,song,clean),null);
});
test('Entraîneur · accélération au seuil choisi',()=>{
 const r=training();assert.equal(evolve(r,take(.84),true).rate,.7);assert.equal(evolve(r,take(.85),true).rate,.8);
});
test('Entraîneur · trois essais puis bilan',()=>{
 const r={...training(),count:3};for(let i=1;i<=3;i++)assert.equal(evolve(r,take(.68),true).stop,i===3);
});
test('Entraîneur · les réussites doivent être consécutives',()=>{
 const r={...training(),count:-1};for(const p of [.9,.65,.9])assert.ok(!evolve(r,take(p),false).stop);assert.ok(evolve(r,take(.9),false).stop);
});
test('Entraîneur · ralentissement facultatif et plancher à 50 %',()=>{
 const r={...training(),ease:true};assert.equal(evolve(r,take(.4),false).rate,.6);
 r.rate=.5;assert.equal(evolve(r,take(.2),false).rate,.5);
});
test('Entraîneur · historique relatif au tempo, borné aux douze dernières prises',()=>{
 const r=training();for(let i=0;i<20;i++)evolve(r,take(i/20),false);
 assert.equal(r.best,95);assert.equal(r.history.length,12);assert.equal(r.history[0].dev,20);
});
test('Entraîneur · retrouver une faute même sur une courte séquence',()=>{
 assert.deepEqual(weakest([[1,0,null]],song,clean),{a:0,z:7});
});
