// Une seule analyse audio. Les données utilisateur ne figurent jamais dans
// les champs échangeables, y compris les corrections de partition par difficulté.
const KEYS = ['ev','more','sections','drums','bass','moments','riff','lead','bpm',
  'beat','beats','fin','hot','t0','env','analyse'];
export function needsReview(s){
  return !!s.custom && s.src!=='com' && ![s,s.autre,s.tiers].some(o=>o?.analyse?.format>=2);
}
export function swap(s,model=s.autre?.analyse?.model) {
  if(!model || !s.custom || s.src==='com' || s.analyse?.model===model)return s;
  const k=model==='lock' && s.analyse?.model==='precision'
    ? 'protection' : ['autre','tiers'].find(k=>s[k]?.analyse?.model===model);
  if(!k || !s[k]?.ev?.length)return s;
  const next={...s,[k]:{}};
  for(const key of KEYS) {
    if(Object.hasOwn(s,key))next[k][key]=s[key];
    if(Object.hasOwn(s[k],key))next[key]=s[k][key];else delete next[key];
  }
  return next;
}
// Sur certains exports les voies du centre s'annulent, ou une seule a été enregistrée.
// Corriger uniquement les tableaux destinés à l'analyse. Le lecteur garde le fichier d'origine.
export function channels(L,R) {
  if(!L?.length || L.length!==R?.length)throw new Error('Canaux audio incompatibles');
  let ll=0,rr=0,lr=0;
  for(let i=0;i<L.length;i+=7) {
    const a=L[i],b=R[i];ll+=a*a;rr+=b*b;lr+=a*b;
  }
  if(!Number.isFinite(ll+rr)||ll+rr<1e-12)return {L,R,mode:'silent'};
  if(Math.min(ll,rr)<.00001*Math.max(ll,rr)){
    const m=ll>rr?L:R;return {L:m,R:m,mode:'one'};
  }
  if(lr<-.97*Math.sqrt(ll*rr))return {L,R:R.map(x=>-x),mode:'phase'};
  return {L,R,mode:'plain'};
}
// Certains enregistrements se terminent par des applaudissements, quelques sons
// de menu puis un long silence. Le profil Live reste disponible intégralement.
// Chercher une extinction durable après un trait dense. Refuser toute coupe
// lorsque la musique reprend au niveau de la dernière phrase.
export function finale(E, notes, lim, dur) {
  if(dur-lim.fin<10 || notes.length<70 || lim.fin<60)return lim;
  const hz=22050/220;
  const levels=(a,z)=>{
    const y=[];
    for(let i=Math.max(0,Math.floor(a*hz));i<Math.min(E.F,z*hz);i+=25){
      let sum=0,m=0;
      for(let j=i;j<Math.min(i+25,E.F);j++){sum+=E.nrg[j];m++}
      y.push(sum/Math.max(1,m));
    }
    return y;
  };
  const quant=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.floor(q*a.length)]||0;
  let stop=lim.fin;
  for(let i=notes.length-1;i>=0;i--)if(notes[i].t<=lim.z){stop=notes[i].t;break;}
  for(let i=notes.length-1;i>=32;i--){
    const t=notes[i].t;
    if(t<Math.max(lim.fin*.76,stop-50))break;
    if(stop-t<12||notes[i+1]?.t-t<1.6||t-notes[i-32].t>6.5)continue;
    let n=0;
    for(let k=i+1;k<notes.length&&notes[k].t<t+10;k++)n++;
    if(n>7)continue;
    const base=quant(levels(t-8,t),.65),tail=levels(t+8,stop+1);
    if(base<.05||tail.length<16||quant(tail,.9)>base*.7||quant(tail,.1)>base*.25)continue;
    const end=levels(t+5,stop);
    if(!end.some(x=>x<base*.33))continue;
    return {...lim,z:t+.01,fin:Math.min(t+6,lim.fin),outro:true};
  }
  return lim;
}
