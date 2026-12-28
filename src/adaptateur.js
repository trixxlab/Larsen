// Lecture locale des mixages compressés. Les poids préexistants, y compris
// leur sortie « accord », sont gelés. L'adaptation voit 11 instants sur 240 ms.
import data from './adaptation.js';
import catalogue from './general.js';
import { FPS, rest } from './ears.js';
const cap=(x,a,b)=>Math.max(a,Math.min(x,b));
const sigmoid=x=>1/(1+Math.exp(-cap(x,-30,30)));
const logit=p=>{const x=cap(p,.003,.997);return Math.log(x/(1-x));};
const cache=new WeakMap();
export const edition = data.epoch;
function parameters(d) {
  if(!cache.has(d))cache.set(d,d.params.map(s=>new Float32Array(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)));
  return cache.get(d);
}
function dense(x, w, bias, out) {
  for(let i=0;i<out.length;i++){
    let sum=bias[i];
    for(let k=0,j=i;k<x.length;k++,j+=out.length)sum+=x[k]*w[j];
    out[i]=Math.max(0,sum);
  }
}
async function head(E,suspend,data){
  const [u,a,v,b,w,c]=parameters(data), {mu,std,taps}=data, N=E.F;
  const raw=[E.on,E.hold,E.chord,E.nrg,...E.flux,...E.extra], x=new Float32Array(17*N);
  const window=new Float32Array(taps.length*17), h=new Float32Array(40), p=new Float32Array(24);
  const on=new Float32Array(N),hold=new Float32Array(N);
  for(let f=0;f<N;f++){
    for(let k=0;k<17;k++){
      let m=k>=15?logit(raw[k-15][f]):raw[k][f];
      if((k>=4&&k<=8)||(k>=12&&k<=14))m=Math.log1p(16*m);
      x[f*17+k]=cap((m-mu[k])/std[k],-5,5);
    }
  }
  let last=performance.now();
  for(let f=0;f<N;f++){
    let i=0;
    for(const delta of taps){
      const offset=cap(f+delta,0,N-1)*17;
      for(let j=offset;j<offset+17;j++)window[i++]=x[j];
    }
    dense(window,u,a,h);dense(h,v,b,p);
    let s=c[0]+logit(E.on[f])*.48,t=c[1]+logit(E.hold[f])*.48;
    for(let j=0;j<p.length;j++){s+=p[j]*w[j*2];t+=p[j]*w[j*2+1];}
    on[f]=sigmoid(s);hold[f]=sigmoid(t);
    if(!(f%512)&&performance.now()-last>24){await suspend();last=performance.now();}
  }
  return {on,hold};
}
export async function infer(E,suspend=rest){
  const fast=await head(E,suspend,data);
  const general=await head(E,suspend,catalogue);
  return {...fast,general};
}
// Reste proche du modèle généraliste si le signal ne ressemble pas aux guitares
// du lot. En particulier, un passage de batterie seule ne doit pas créer un solo.
export function blend(E,N,amount=1) {
  const size=E.F, extent=Math.round(1.5*FPS), original=E.on;
  const sums=new Float64Array(size+1), possible=new Float64Array(size+1);
  for(let i=0;i<size;i++)possible[i+1]=possible[i]+(N.on[i]>.36&&N.on[i]>N.on[i-1]&&N.on[i]>=N.on[i+1]?1:0);
  for(let i=0;i<size;i++)sums[i+1]=sums[i]+(original[i]>.4&&original[i]>original[i-1]&&original[i]>=original[i+1]?1:0);
  const on=new Float32Array(size),hold=new Float32Array(size);
  for(let i=0;i<size;i++){
    const a=Math.max(0,i-extent),z=Math.min(size,i+extent+1);
    const density=(sums[z]-sums[a])*FPS/Math.max(1,z-a);
    // Une rafale de six attaques/s ou plus augmente le poids de la tête rapide.
    // Les fenêtres traversent les frontières entre ouvriers. Le calcul a lieu une fois par morceau.
    const active=(possible[z]-possible[a])*FPS/Math.max(1,z-a);
    const speed=cap((active-4)/4,0,1);
    const fast=.12+.88*speed*speed*(3-2*speed);
    const mix=cap(.15+density*.235,.15,.82)*amount;
    on[i]=original[i]*(1-mix)+(N.on[i]*fast+N.general.on[i]*(1-fast))*mix;
    // Calibration sur le lot de validation. Les traits lents exigent davantage de certitude.
    on[i]=Math.pow(on[i],1.30-.25*speed);
    hold[i]=E.hold[i]*(1-mix)+(N.general.hold[i]*.80+.20*N.hold[i])*mix;
    if(E.nrg[i]<.001 && E.nrg[Math.min(i+1,size-1)]<.001) on[i]=hold[i]=0;
  }
  return {on,hold};
}
