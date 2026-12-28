// Deux lectures d'un même vérificateur : la première sert de repère
// régularisé, la centième apporte le contraste sur les erreurs difficiles.
import {evidence} from './indices.js';
import data from './controle-poids.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const decode=s=>new Float32Array(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer);
let weights;
export const generation=data.last;
function dense(input,w,b,out){
  out.set(b);
  for(let i=0,k=0;i<input.length;i++){
    const v=input[i];
    for(let j=0;j<out.length;j++)out[j]+=v*w[k++];
  }
  for(let j=0;j<out.length;j++)out[j]=Math.max(0,out[j]);
}
export function verifier(){
  weights??={mu:decode(data.mu),sd:decode(data.std),a:data.anchor.map(decode),b:data.trained.map(decode)};
  const {mu,sd,a,b}=weights;
  const x=new Float32Array(mu.length),u=new Float64Array(64),v=new Float64Array(24);
  const read=(offset,[w1,b1,w2,b2,w3,b3])=>{
    dense(x,w1,b1,u);dense(u,w2,b2,v);
    let s=b3[0]+offset;
    for(let j=0;j<v.length;j++)s+=v[j]*w3[j];
    return s;
  };
  return row=>{
    if(row.length!==mu.length)throw Error('Profil acoustique incompatible');
    for(let i=0;i<x.length;i++)x[i]=clamp((row[i]-mu[i])/sd[i],-4,4);
    const offset=clamp((row[0]-.46)*2.5,-1,1.6);
    return [read(offset,a),read(offset,b)];
  };
}
export function contextual(items,mono=false){
  // Profil de 1,72 s autour de chaque attaque. Comparer les temps et
  // demi-temps aux sons intercalés avant de toucher à une rafale.
  const at=i=>items[clamp(i,0,items.length-1)];
  const chosen=[];
  for(let i=0;i<items.length;i++){
    const {n,kept,near,run,phase,base,score,late}=items[i];
    let on=0,off=0,na=0,nb=0,count=0;
    for(let j=Math.max(0,i-18);j<items.length&&items[j].n.t<n.t+.86;j++){
      const c=items[j];if(c.n.t<n.t-.86)continue;
      if(c.phase<.16){on+=c.score;na++;}
      if(c.phase>.34){off+=c.score;nb++;}
      count++;
    }
    const delta=on/Math.max(1,na)-off/Math.max(1,nb);
    if(!kept){
      // Rattrapage limité aux pics déjà mesurés dans les rafales denses.
      if(run && (phase<.16 || Math.abs(delta)<1.25) && count/1.72>9 && late>(mono?-2:-3.8))chosen.push(n);
      continue;
    }
    const valley=(at(i-1).score+at(i+1).score)*.5-score;
    const odd=(at(i-3).score+at(i-1).score+at(i+1).score+at(i+3).score)/4;
    const even=(at(i-2).score+score+at(i+2).score)/3;
    const alternate=phase>.29 && delta>1.3 && na>=4 && nb>=4 && base<.42;
    const left=at(i-2), right=at(i+2);
    // Un creux isolé dans un solo ne suffit pas. L'alternance doit se répéter.
    const repeated=i>=2 && i+2<items.length && left.phase>.26 && right.phase>.26 &&
      left.late<2 && right.late<2 && left.base<.5 && right.base<.5 &&
      at(i-1).score>score+1 && at(i+1).score>score+1;
    const weak=items[i].early<(mono?0:.15) && late< -3.4 && repeated && ((odd-even+valley)*.5>3 || valley>3);
    const stray=late< -3.4 && !near;
    if(!stray && !(alternate && weak))chosen.push(n);
  }
  return chosen;
}
export function refine(E,ev,more,beats){
  const read=verifier(),items=evidence(E,ev,more,beats);
  for(const item of items){
    const x=item.x,[early,late]=read(x);
    // Ordre de indices.js : phase sur la demi-pulsation, premier pic
    // du modèle initial, puis pic d'accord de la fenêtre centrale.
    const base=x[57],chord=x[98];
    item.early=early;item.phase=x[7];item.base=base;item.late=late;
    item.score=.27*clamp(late,-9,10)+.9*early+base+item.n.v+.65*chord;
    if(!Number.isFinite(item.score))return null;
  }
  // Sans information latérale, exiger un accord plus strict des deux états.
  const mono=!E.proof.stereo[1].some(v=>v>.0001);
  const picked=contextual(items,mono);
  // Conserver Scène si le signal ne permet pas une décision fiable.
  if(picked.length<12 || picked.length<ev.length*.68 || picked.length>ev.length*1.22)return null;
  return picked;
}


// Option stricte. La comparaison se fait sur les millisecondes entières que
// le jeu enregistre. Même les deux extrémités d'un trille sont conservées.
export function protectedSet(scene,selected){
  const kept=new Set(selected.map(n=>n.i));
  const ms=scene.map(n=>Math.round(n.t*1000));
  for(let i=0;i<ms.length;i++){
    if(ms[i]-ms[i-1]<=110 || ms[i+1]-ms[i]<=110)kept.add(scene[i].i);
  }
  return kept;
}
export function lockProfile(indices){
  return (_,ev,more)=>[...ev,...more].filter(n=>indices.has(n.i)).sort((a,b)=>a.t-b.t);
}
