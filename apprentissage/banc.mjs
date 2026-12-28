// Compare les deux moteurs jusqu'aux événements retenus par compose(), avant le filtre de difficulté.
// Les fenêtres de la vidéo sont découpées avant l'inférence, comme pendant l'entraînement.
import fs from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Chunk} from '../src/chunk.js';
import {FPS,PB} from '../src/ears.js';
import {compose,peaks,secours,TUNE} from '../src/analyse.js';
import {infer,blend,edition} from '../src/adaptateur.js';
const [dir,ref,split,dst] = process.argv.slice(2);
if(!['validation','test'].includes(split))throw Error('jeu de mesure inconnu');
const local=fileURLToPath(new URL('.',import.meta.url));
const json=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const list=json(join(local,'lots.json'))[split],zones=json(join(local,'plages.json'))[split];
function prf(p,g,tol=.045){
 let match=0,j=0,ms=0;
 for(const t of p){
  while(j<g.length&&g[j]<t-tol)j++;
  if(j<g.length&&g[j]<=t+tol){ms+=Math.abs(t-g[j])*1e3;j++;match++}
 }
 return {target:g.length,pred:p.length,match,precision:match/Math.max(1,p.length),recall:match/g.length,f1:2*match/(p.length+g.length),mae:ms/Math.max(match,1)}
}
const read=p=>{const b=fs.readFileSync(p);return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)};
const cfg=process.env.MEASURE?JSON.parse(process.env.MEASURE):[1];
const stats=[];
for(const name of (process.env.PRIVE?[]:list).concat(ref==='-'?[]:['prive'])){
 const prive=name==='prive';
 for(const kind of prive?['aac','mp3','mono']:['stereo','mono','fond']){
  const base=resolve(dir,name+'-'+kind), {F,dur,notes}=json(base+'.json');
  const buf=read(base+'.bin'), Q=read(base+'.q');
  const times=prive?json(ref):notes.map(a=>a[0]);
  for(const [a,z] of prive?zones:[[0,dur]]){
   const s=Math.round(a*FPS),n=Math.min(F,Math.round(z*FPS))-s;
   const C=Array.from({length:15},(_,j)=>buf.subarray(j*F+s,j*F+s+n));
   const E={F:n,on:C[0],hold:C[1],chord:C[2],nrg:C[3],flux:C.slice(4,9),extra:C.slice(9)};
   const part=new Chunk({off:0});part.Q=Q.subarray(s*2*PB,(s+n)*2*PB);
   const target=times.filter(t=>t>=s/FPS&&t<(s+n)/FPS).map(t=>t-s/FPS);
   const newP=await infer(E,async()=>{});
   const row={name,kind,a,z};
   for(const amount of [0,...cfg]){
    const e={...E,...(amount===0?{on:E.on.slice()}:blend(E,newP,amount))};
    const fallback=secours(e);
    const pk=e.pk=peaks(e.on,.12,4),win=pk.map(([t],i)=>{
     const l=Math.max(0,Math.min(n-3,Math.round(t*FPS+2)));
     return [l,Math.min(n,Math.max(l+3,Math.min(l+11,Math.round((pk[i+1]?.[0]??1e9)*FPS))))];
    });
    const data=part.prints(win);e.pr=pk.map((_,i)=>data.subarray(i*2*PB,(i+1)*2*PB));
    const chart=compose(e,z-a,amount?TUNE:{...TUNE,legacy:true});
    const p=chart.ev.map(v=>v[0]);
    row[amount]={...prf(p,target),fine:prf(p,target,.020).f1,bpm:chart.bpm,fallback};
   }
   stats.push(row);
   console.log(name,kind,a,target.length,[0,...cfg].map(k=>[row[k].precision,row[k].recall,row[k].f1,row[k].fine].map(v=>(v*100).toFixed(1)).join('/')).join('  '));
  }
 }
}
fs.writeFileSync(dst,JSON.stringify({edition,split,stats},null,2));
