// Résultats agrégés. Aucun audio, événement ou repère individuel n'est exporté.
import fs from 'node:fs';
import {clips} from './candidats.mjs';
import {compose,TUNE,arrange} from '../src/analyse.js';
import {attacks} from '../src/jouable.js';
import {refine,protectedSet,lockProfile} from '../src/precision.js';
const [dir,ref,split,out,which]=process.argv.slice(2);
if(!['validation','test','train','controle'].includes(split))throw Error('Lot inconnu');
const records=[];
function pair(p,g,tol=.045){
  const found=new Set();let j=0;
  for(const t of p){
    while(j<g.length&&g[j]<t-tol)j++;
    if(j<g.length&&g[j]<=t+tol)found.add(j++);
  }
  return found;
}
function compare(baseline,updated,g){
  const fast=g.map((t,i)=>t-g[i-1]<=.1000001||g[i+1]-t<=.1000001);
  const runs=fast.map((_,i)=>[i-2,i-1,i].some(j=>g[j+1]-g[j]<=.1000001&&g[j+2]-g[j+1]<=.1000001));
  const mask=(s,m)=>[...s].filter(i=>m[i]).length;
  const before=pair(baseline,g),after=pair(updated,g);
  const stats=(p,s)=>({target:g.length,pred:p.length,match:s.size,extra:p.length-s.size,miss:g.length-s.size,
    rapid:fast.filter(Boolean).length,foundFast:mask(s,fast),runs:runs.filter(Boolean).length,foundRun:mask(s,runs),
    fine20:pair(p,g,.020).size});
  return {scene:stats(baseline,before),precision:stats(updated,after),
    lostFast:[...before].filter(i=>fast[i]&&!after.has(i)).length,
    gainedFast:[...after].filter(i=>fast[i]&&!before.has(i)).length};
}
for await (const {name,kind,dur,target,E} of clips(dir,ref,split,which)){
  let keep;
  const s=compose(E,dur),v=compose(E,dur,{...TUNE,refine:(e,ev,more,bt)=>{
    const picked=refine(e,ev,more,bt);
    if(picked)keep=protectedSet(ev,picked);
    return picked;
  }});
  const lock=keep?compose(E,dur,{...TUNE,refine:lockProfile(keep)}):v;
  if(s.fin!==v.fin || s.bpm!==v.bpm)throw Error('Horloge modifiée');
  const times=o=>o.ev.map(n=>n[0]);
  const check=compare(times(s),times(v),target);
  const ticks=times(s).map(t=>Math.round(t*1000)),safe=new Set(times(lock).map(t=>Math.round(t*1000)));
  const quick=ticks.filter((t,i)=>t-ticks[i-1]<=110||ticks[i+1]-t<=110);
  if(!quick.every(t=>safe.has(t)))throw Error('Rafale altérée');
  const states={};
  for(const strings of [5,4])for(let i=0;i<4;i++){
    const play=r=>attacks(arrange(r,i,strings,0));
    states[strings+'-'+i]=compare(play(s),play(v),target);
  }
  records.push({name,kind,dur,check,states,guard:compare(times(s),times(lock),target),protected:quick.length});
}
function fold(list){
  const total=list.reduce((a,b)=>{
    for(const k in b){
      if(typeof b[k]==='object'){
        a[k]??={};
        for(const v in b[k])a[k][v]=(a[k][v]||0)+b[k][v];
      }else a[k]=(a[k]||0)+b[k];
    }
    return a;
  },{});
  for(const k of ['scene','precision']){
    const q=total[k];
    q.precision=q.match/q.pred;q.recall=q.match/q.target;q.f1=2*q.match/(q.target+q.pred);
  }
  return total;
}
const groups={};
for(const key of ['mp3','aac','mono','catalogue','controle']){
  const rows=records.filter(r=>key==='catalogue'?r.name!=='prive':r.name==='prive'&&r.kind===key);
  if(!rows.length)continue;
  const summary=fold(rows.map(r=>r.check));
  groups[key]={summary,guard:fold(rows.map(r=>r.guard)),protected:rows.reduce((n,r)=>n+r.protected,0),states:Object.fromEntries(Object.keys(rows[0].states).map(k=>[k,fold(rows.map(r=>r.states[k]))]))};
  console.log(key,JSON.stringify(summary));
}
fs.writeFileSync(out,JSON.stringify({split,groups,records},null,2));
