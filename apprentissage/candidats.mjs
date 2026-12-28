// Préparer les exemples du second entraînement, en repassant par la vraie
// chaîne de Scène. Le répertoire de travail reste local et privé.
import fs from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Chunk} from '../src/chunk.js';
import {FPS,PB} from '../src/ears.js';
import {compose,peaks,secours,TUNE,pulse} from '../src/analyse.js';
import {infer,blend} from '../src/adaptateur.js';
import {evidence} from '../src/indices.js';
const local=fileURLToPath(new URL('.',import.meta.url));
const json=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const read=p=>{const b=fs.readFileSync(p);return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)};
export async function* clips(dir,ref,split,selected){
  const holdout=split==='controle';
  const list=holdout?[]:json(join(local,'lots.json'))[split],zones=json(join(local,'plages.json'))[holdout?'test':split];
  if(!list||!zones)throw Error('Lot inconnu');
  for(const name of ['prive',...list]){
    if(selected && selected!==name)continue;
    const personal=name==='prive';
    for(const kind of holdout?['controle']:personal?['aac','mp3','mono']:['stereo','mono','fond']){
      const base=resolve(dir,name+'-'+kind), {F,dur,notes}=json(base+'.json');
      const buf=read(base+'.bin'), Q=read(base+'.q');
      if(buf.length!==15*F||Q.length!==F*2*PB)throw Error('Trames manquantes');
      const times=personal?json(ref):notes.map(a=>a[0]);
      for(const [a,z] of personal?zones:[[0,dur]]){
        const s=Math.round(a*FPS),n=Math.min(F,Math.round(z*FPS))-s;
        const C=Array.from({length:15},(_,j)=>buf.subarray(j*F+s,j*F+s+n));
        const raw={F:n,on:C[0],hold:C[1],chord:C[2],nrg:C[3],flux:C.slice(4,9),extra:C.slice(9)};
        const part=new Chunk({off:0});part.Q=Q.subarray(s*2*PB,(s+n)*2*PB);
        const target=times.filter(t=>t>=s/FPS&&t<(s+n)/FPS).map(t=>t-s/FPS);
        const adapt=await infer(raw,async()=>{});
        const E={...raw,...blend(raw,adapt),proof:{base:raw.on,adapt,stereo:raw.extra},adapted:true};
        E.fallback=secours(E); E.bt=pulse(E);
        const pk=E.pk=peaks(E.on,.12,4),win=pk.map(([t],i)=>{
          const l=Math.max(0,Math.min(n-3,Math.round(t*FPS+2)));
          return [l,Math.min(n,Math.max(l+3,Math.min(l+11,Math.round((pk[i+1]?.[0]??1e9)*FPS))))];
        });
        const data=part.prints(win);E.pr=pk.map((_,i)=>data.subarray(i*2*PB,(i+1)*2*PB));
        yield {name,kind,a,z,dur:z-a,target,E};
      }
    }
  }
}
async function collect(dir,ref,split,dst){
  if(!['train','validation'].includes(split))throw Error('Les extraits de test sont réservés au bilan.');
  fs.mkdirSync(dst,{recursive:true});
  const chunks=[],rows=[];let total=0,width=0;
  for await (const {name,kind,a,dur,target,E} of clips(dir,ref,split)){
    let items;
    compose(E,dur,{...TUNE,quick:true,refine:(...args)=>{items=evidence(...args)}});
    if(!items?.length){console.warn('Secours',name,kind);continue;}
    const r=items.map(({n,kept,x,near,run})=>{
      if(!x.every(Number.isFinite))throw Error('Entrée non finie');
      if(width&&x.length!==width)throw Error('Taille incorrecte');
      width=x.length;return [Math.round(n.t*1e3)/1e3,+kept,+near,+run];
    });
    chunks.push(Buffer.from(Float32Array.from(items.flatMap(q=>q.x)).buffer));
    rows.push({name,kind,offset:total,count:r.length,events:r,target});
    total+=items.length;console.log(name,kind,total,width);
  }
  fs.writeFileSync(join(dst,split+'.dat'),Buffer.concat(chunks));
  fs.writeFileSync(join(dst,split+'.json'),JSON.stringify({width,total,rows}));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await collect(...process.argv.slice(2));
