// Une ligne par attaque de Scène ou candidat écarté de peu. Ni titre,
// ni position absolue, ni durée du morceau, ni nom de codec en entrée.
import {FPS,PB} from './ears.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function lower(t,v){
  let a=0,z=t.length;
  while(a<z){const m=(a+z)>>1;if(t[m]<v)a=m+1;else z=m;}
  return a;
}
function similarity(a,b,k){
  let xy=0,xx=0,yy=0;
  for(let i=k;i<k+PB;i++){
    const x=a[i],y=b[i];xy+=x*y;xx+=x*x;yy+=y*y;
  }
  return xy/Math.sqrt(1e-10+xx*yy);
}
function profile(p,k){
  const v=[];
  for(let zone=0;zone<6;zone++){
    const start=k+zone*24;
    let sum=0,peak=0,rough=0;
    for(let i=start;i<start+24;i++){
      sum+=p[i];peak=Math.max(peak,p[i]);
      if(i>start)rough+=Math.abs(p[i]-p[i-1]);
    }
    v.push(sum/24,peak-sum/24,rough/23);
  }
  return v;
}
export function candidates(ev,more){
  const T=ev.map(n=>n.t),all=ev.map(n=>({n,kept:true}));
  let last=-1;
  for(const n of more){
    const j=lower(T,n.t);
    if(n.t-(T[j-1]??-1)<.060||(T[j]??Infinity)-n.t<.060||n.t-last<.060)continue;
    all.push({n,kept:false});last=n.t;
  }
  return all.sort((a,b)=>a.n.t-b.n.t);
}
export function evidence(E,ev,more,beats){
  const list=candidates(ev,more),times=list.map(c=>c.n.t);
  const {base,adapt,stereo}=E.proof;
  const curves=[base,adapt.on,adapt.general.on,E.on,E.hold,E.chord,E.nrg,...E.flux,...stereo];
  const pk=E.pk.map(p=>p[0]);
  const support=t=>{
    const i=lower(pk,t-.022);return Math.abs(pk[i]-t)<.022?E.pk[i][1]:0;
  };
  return list.map(({n,kept},idx)=>{
    const t=n.t, raw=E.pk[n.i][0], f=clamp(Math.round(raw*FPS),0,E.F-1);
    const bi=clamp(lower(beats,t)-1,0,beats.length-2);
    const period=clamp(beats[bi+1]-beats[bi],.18,1.3);
    const phase=(raw-beats[bi])/period;
    const dist=x=>Math.abs(x-Math.round(x));
    const lhs=t-(times[idx-1]??-1),rhs=(times[idx+1]??Infinity)-t;
    const x=[n.w,n.v,E.pk[n.i][1],n.v-E.pk[n.i][1],Number(kept),Math.abs(t-raw),
      dist(phase),dist(phase*2),dist(phase*3),dist(phase*4),dist(phase*6),dist(phase*8),
      Math.min(.25,lhs),Math.min(.25,rhs),Math.min(.1,Math.abs(lhs-rhs))];
    for(const delta of [-2,-1,1,2]){
      const other=list[idx+delta]?.n;
      const d=other?Math.abs(other.t-t):2;
      x.push(Math.min(d,.48),d<.48?other.v:0,d<.48?other.w:0);
    }
    for(const div of [4,3,2]){
      const dt=period/div;
      const level=k=>support(raw-k*dt)+support(raw+k*dt);
      const odd=level(1)+level(3),even=level(2)+level(4);
      x.push(odd,even,odd-even,level(1),level(2));
    }
    for(const r of [.22,.52,1.35]){
      const a=lower(times,t-r),z=lower(times,t+r);
      let v=0,w=0,count=0;
      for(let j=a;j<z;j++){v+=list[j].n.v;w+=list[j].n.v**2;if(list[j].kept)count++;}
      x.push(count/(2*r),(z-a)/(2*r),v/(z-a),w/(z-a),n.v-v/(z-a));
    }
    for(let i=0;i<curves.length;i++){
      const a=curves[i],at=k=>a[clamp(f+k,0,E.F-1)];
      const peak=Math.max(at(-1),at(0),at(1));
      const left=(at(-4)+at(-3)+at(-2))/3, right=(at(2)+at(3)+at(4))/3;
      x.push(peak,peak-left,peak-right);
      if(i<4)x.push(at(-1),at(1),Math.max(at(-8),at(-7)),Math.max(at(7),at(8)));
      if(i<7||i===8||i===9||i===11){
        const max=k=>Math.max(at(k-1),at(k),at(k+1));
        const l=max(-Math.round(Math.min(.27,lhs)*FPS)),r=max(Math.round(Math.min(.27,rhs)*FPS));
        x.push(peak-(l+r)*.5,Math.abs(l-r));
      }
    }
    const p=E.pr[n.i];
    for(const k of [0,PB]){
      x.push(...profile(p,k));
      for(const delta of [-2,-1,1,2]){
        const v=list[idx+delta]?.n;
        x.push(v&&Math.abs(v.t-t)<.46?similarity(p,E.pr[v.i],k):0);
      }
    }
    const A=E.flux.map(a=>a[f]),B=stereo.slice(3).map(a=>a[f]);
    x.push((A[0]+A[4])/(.015+A[1]+A[2]+A[3]),(B[1]+B[2])/(.015+A[1]+A[2]+A[3]));
    const near=Math.min(lhs,rhs)<=.11;
    const run=near&&((lhs<=.11&&rhs<=.11)
     || (lhs<=.11&&times[idx-1]-times[idx-2]<=.11)
     || (rhs<=.11&&times[idx+2]-times[idx+1]<=.11));
    return {n,kept,x,near,run};
  });
}
