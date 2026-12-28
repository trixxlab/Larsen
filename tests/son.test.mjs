import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compensation, LUFS, DEFAULTS, PROFILS, normalise, limite } from '../src/regie.js';
import { azimut, poidsFaute, Bruitages } from '../src/bruitages.js';
import { crie } from '../src/cris.js';
const proche=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${a} au lieu de ${b}`);
test("Son • le catalogue complet converge vers −9,5 LUFS sans gain positif",()=>{
  assert.equal(Object.keys(LUFS).length,12);
  for(const [id,level] of Object.entries(LUFS)){
    const k=compensation(id);
    assert.ok(k>0 && k<=1);
    proche(20*Math.log10(k)+level,-9.5);
  }
  assert.equal(compensation('inconnu'),1);
  assert.equal(compensation('__proto__'),1);
});
test("Son • limiteur monotone et symétrique avec réserve de sortie",()=>{
  let precedent=0;
  for(let i=0;i<10000;i++){
    const x=i/2048, q=limite(x);
    assert.ok(q>=precedent && q<=.96+1e-12);
    proche(q,-limite(-x));
    if(x<=.81)proche(q,x);
    precedent=q;
  }
});
test("Son • un ancien profil ne casse pas la console de mixage",()=>{
  assert.deepEqual(normalise({}),DEFAULTS);
  assert.deepEqual(normalise(null),DEFAULTS);
  assert.deepEqual(normalise({profil:'constructor',__proto__:{},mono:'1',voix:NaN}),DEFAULTS);
  const x=normalise({profil:'compact',groupe:132,guitare:999,public:-1,mono:true,voix:70,salle:Infinity});
  assert.equal(x.guitare,125);assert.equal(x.groupe,100);assert.equal(x.public,0);
  assert.equal(x.voix,70);assert.ok(x.mono);assert.equal(x.profil,'compact');
  assert.equal(x.salle,DEFAULTS.salle);
  assert.equal(new Set(Object.values(PROFILS).map(x=>x.join('/'))).size,4);
});
test("Son • le clic de touche est facultatif et indépendant du repère de justesse",()=>{
  assert.equal(DEFAULTS.attaques,0);
  assert.equal(DEFAULTS.avance,false);
  const faux={ctx:{currentTime:1},sfx:1,mix:DEFAULTS};
  assert.doesNotThrow(()=>Bruitages.attaque.call(faux,0,4,true,0,false));
  assert.doesNotThrow(()=>Bruitages.attaque.call(faux,3,4,false,.065,false));
});
test("Son • les cordes s'ordonnent de gauche à droite sur les deux manches",()=>{
  for(const n of [4,5]){
    const gauche=Array.from({length:n},(_,i)=>azimut(i,n,-1));
    const droite=Array.from({length:n},(_,i)=>azimut(i,n,1));
    assert.ok(gauche.every(x=>x<0&&x>=-1)&&droite.every(x=>x>0&&x<=1));
    for(let i=1;i<n;i++)assert.ok(gauche[i]>gauche[i-1]&&droite[i]>droite[i-1]);
    for(let i=0;i<n;i++){
      proche(gauche[i],-droite[n-i-1]);
      proche(azimut(i,n),-azimut(n-i-1,n));
    }
  }
  assert.equal(azimut(null),0);
});
test("Son • les fausses notes d'un accord ne s'empilent pas",()=>{
  proche(poidsFaute(.01),0);assert.ok(poidsFaute(.05)<poidsFaute(.16));
  proche(poidsFaute(.32),1); proche(poidsFaute(42),1);
});
test("Son • les huit guitaristes ont une signature",()=>{
  for(const id of ['coq','grillepain','brushing','papy','pieuvra','vesper','ivoire','magne'])assert.equal(crie(id),true,id);
  assert.equal(crie('inconnu'),false);assert.equal(crie('constructor'),false);
});

const url=new URL('../src/audio.js',import.meta.url);
const code=(await readFile(url,'utf8'))
  .replace("import { SONGS_META } from './songs.js';", 'const SONGS_META = [];')
  .replace(/from '(\.\/[^']+)'/g,(_,f)=>"from '"+new URL(f,url).href+"'");
const { AudioEngine }=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function fakeAudio(){
  const createBuffer=(numberOfChannels,length,sampleRate)=>{
    const data=Array.from({ length:numberOfChannels },()=>new Float32Array(length));
    return {numberOfChannels,length,sampleRate,getChannelData:i=>data[i],copyToChannel:(x,i)=>data[i].set(x)};
  };
  const ctx={createBuffer,decodeAudioData:(x,ok)=>ok(x)}, a=new AudioEngine();
  a.ctx=ctx;
  a.stretcher=async x=>x;
  return {a,src:(...channels)=>{const b=createBuffer(channels.length,channels[0].length,44100);
    channels.forEach((xs,i)=>b.copyToChannel(xs,i));return {arrayBuffer:()=>b}}};
}
test('Son • import mono et stéréo, la marge suit la crête commune sur le canal droit',async()=>{
  const {a,src}=fakeAudio();
  const x=await a.own('mix',()=>({b:[src([0,.6,.4]),src([0,.4,.4],[0,.8,.2])],g:[src([0,.6])]}));
  proche(x.marge,.5);
  proche(x.b.getChannelData(1)[1],1.4);
  proche(x.g.getChannelData(0)[1],.6);
  assert.equal(x.b.numberOfChannels,2);
  assert.equal(x.g.numberOfChannels,1);
});
test('Son • aucune amplification sur un import calme ou sans guitare',async()=>{
  const {a,src}=fakeAudio();
  const x=await a.own('groupe',()=>({b:[src([.1,.2])],g:[]}));
  assert.equal(x.marge,1);assert.equal(x.g,null);
});
test('Son • la compensation se conserve lors du ralentissement',async()=>{
  const {a,src}=fakeAudio();
  const x=await a.slow({b:src([.1,.2]).arrayBuffer(),g:null,catalogue:'orage',marge:.79},0,1,.75);
  assert.equal(x.catalogue,'orage');assert.equal(x.marge,.79);assert.equal(x.rate,.75);
});
test('Son • gains de musique et de bruitages indépendants',()=>{
  const a=new AudioEngine();
  const noeud=()=>({gain:{cancelScheduledValues(){},setTargetAtTime(v){this.val=v}}});
  a.ctx={currentTime:1};a.music=noeud();a.fx=noeud();a.vol=.5;a.sfx=.45;
  a.volume();const v=a.fx.gain.val;assert.ok(v>0);proche(a.music.gain.val,.45);
  a.volume(.6);proche(a.fx.gain.val,v);proche(a.music.gain.val,.27);
  a.vol=0;a.volume();proche(a.fx.gain.val,v);proche(a.music.gain.val,0);
  a.vol=.85;a.sfx=0;a.volume();proche(a.fx.gain.val,0);assert.ok(a.music.gain.val>0);
});
test('Son • une faute peut conserver la guitare à plein volume',()=>{
  const a=new AudioEngine();
  Object.assign(a,{solo:true,playing:true,ctx:{currentTime:0},gG:{gain:{cancelScheduledValues(){},setTargetAtTime(v){this.val=v}}}});
  a.guitar(false);assert.ok(a.gG.gain.val<.12);a.guitar(true);proche(a.gG.gain.val,1);
  a.mix.coupe=0;a.guitar(false);proche(a.gG.gain.val,1);
});
