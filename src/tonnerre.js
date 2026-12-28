// Tonnerre. Toute la pose est évaluée dans le temps de la chanson.
// Un saut dans la répétition, un ralenti et la lecture directe donnent le même geste.
import { Vector3, Quaternion, Euler } from 'three';
import { clamp, smooth, lastIdx } from './shared.js';
const at = a => a[0], tau = 2 * Math.PI;
const v = () => new Vector3(), Y = new Vector3(0,1,0), Z = new Vector3(0,0,1);
const home = ['s','f','h','r'], disc = ['h','c','c2','r','x'];
const timeOf = (arr,t) => lastIdx(arr,t,at);
const side = i => i%2 ? 1 : -1;
const cymKey = k => k === 'o' ? 'h' : k;

// Les deux bras du haut se partagent les accents. Une crash qui tombe sur le
// charleston passe à droite, même si l'alternance normale l'aurait placée à gauche.
export function orchestration(song) {
  const d = song.drums || {}, rows = [], H = [[],[],[],[]];
  const sorted = a => (a || []).filter(Number.isFinite).sort((a,b)=>a-b);
  const hits = Object.fromEntries(disc.map(k=>[k,[]]));
  const keys = ['x','r','o','h','f','a','b','s','c2','c'];
  for (const k of keys) for (const t of d[k] || []) if (Number.isFinite(t)) rows.push([t,k]);
  rows.sort((a,b)=>a[0]-b[0]);
  let crash = 0, snare = 1, lastSnare = -100, last = -Infinity;
  for (const [t,k] of rows) {
    let q = k, hand;
    const free = i => !H[i].length || t-H[i].at(-1)[0]>.012;
    if (k==='c') {
      hand = crash ? 3 : 2;
      if (!free(hand)) hand = 5-hand;
      q = hand===3 ? 'c2' : 'c';
      crash = hand===2 ? 1 : 0;
    } else if (['r','c2'].includes(k)) hand=3;
    else if (['x','o','h'].includes(k)) hand=2;
    else {
      hand = k==='s' ? (t-lastSnare<.235 ? 1-snare : 0) : +(k==='f' || k==='b');
      if (!free(hand) && k!=='f') hand=1-hand;
      if (k==='s') { lastSnare=t; snare=hand; }
    }
    if (!free(hand)) continue;
    const row=[t,q];
    H[hand].push(row);
    hits[cymKey(q)]?.push(row);
    last=t;
  }
  const kick=sorted(d.k), click=sorted(d.i).filter(t=>t < (song.t0??0)-.002);
  const feet=[[],[]];
  for (let i=0;i<kick.length;i++) feet[i%2].push(kick[i]);
  last=Math.max(last,kick.at(-1)??-Infinity);
  const bows = Number.isFinite(song.dur) && song.dur-last<16 && song.dur-last>.45;
  return {H,hits,kick,click,feet,last,bows,prior:null,body:{},
    grip:v(),goal:v(),wrist:v(),elbow:v(),palm:v(),tip:v(),sh:v(),axis:v(),aim:v(),
    q:new Quaternion(),rot:new Euler(),ankle:v(),hip:v()};
}

const peak = (x,rise,fall) => x<0 ? smooth(-rise,0,x) : 1-smooth(0,fall,x);
function around(list,t,rise,fall) {
  const j=lastIdx(list,t);
  return Math.max(j<0 ? 0 : peak(t-list[j],rise,fall),
    j+1>=list.length ? 0 : peak(t-list[j+1],rise,fall));
}
export function pedal(seq,i,t) {
  const times=seq.feet[i], j=lastIdx(times,t);
  const prev=j<0 ? -100 : times[j], next=times[j+1]??Infinity;
  const gap=next-prev, press=peak(t-prev,.01,Math.min(.135,gap*.59));
  const wind=peak(t-next+.065,.072,.062)*smooth(.09,.24,gap);
  return press-.46*wind;
}

// La tête vise les toms avant le buste. Regrouper les quatre cibles évite
// les secousses lorsque les deux bras d'un même étage frappent ensemble.
export function posture(seq,kit,t,beat,E,front) {
  let left=0, right=0, reach=0, accent=0, sn=0;
  for (let i=0;i<4;i++) {
    const row=seq.H[i], j=timeOf(row,t);
    for(let n=Math.max(0,j-3);n<row.length && row[n][0]<t+.39;n++) {
      const dt=t-row[n][0], k=row[n][1], p=kit[k];
      const aim=p.x*peak(dt+.107,.255,.27);
      left=Math.min(left,aim); right=Math.max(right,aim);
      reach=Math.max(reach,smooth(.4,.8,p.z)*peak(dt+.024,.25,.24));
      if(k==='c'||k==='c2'||k==='x') accent=Math.max(accent,peak(dt-.045,.115,.34));
      if(k==='s') sn=Math.max(sn,peak(dt-.035,.095,.152));
    }
  }
  const b=seq.body;
  b.pedalL=pedal(seq,0,t); b.pedalR=pedal(seq,1,t);
  b.lead=left+right; b.reach=reach; b.accent=accent;
  b.click=around(seq.click,t,.105,.14);
  b.count=seq.click.length ? smooth(seq.click[0]-.39,seq.click[0]-.065,t)*
     (1-smooth(seq.click.at(-1)+.035,seq.click.at(-1)+.255,t)) : 0;
  b.end=seq.bows && front ? peak(t-seq.last-.56,.50,.92) : 0;
  b.shift=.018*(b.pedalR-b.pedalL)+.021*b.lead+.009*Math.sin(beat*Math.PI*.5)*E;
  b.nod=E*(.23*sn+.31*accent+.26*(.5+.5*Math.cos(tau*beat-.3))**1.5)
       -.22*b.count-.29*b.end+.105*b.click;
  return b;
}

export function torso(P,b,t,beat,E,focus) {
  const pl=P.pelvis, ch=P.chest, hd=P.head;
  const swell=Math.sin(t*2.85+.22);
  pl.position.set(b.shift,.62+.006*swell-.013*b.accent,-.14+.025*b.reach);
  pl.rotation.set(.05+.055*b.reach,-b.shift*1.1,-b.shift*1.8);
  ch.position.set(0,.12,0).applyQuaternion(pl.quaternion).add(pl.position);
  ch.rotation.set(.135+.125*b.reach+.165*b.nod+.03*swell,.14*b.lead-.6*b.shift+.07*Math.sin(beat*1.57)*E,
    -.10*b.lead-.035*Math.sin(beat*Math.PI)*E,'YXZ');
  hd.position.set(0,.455,0).applyQuaternion(ch.quaternion).add(ch.position);
  const toSolo=.23*clamp(focus,-1,1)*(.5+.5*Math.sin(beat*.41))*(1-Math.abs(b.lead));
  hd.rotation.set(-.135+b.nod+.1*b.reach+.028*swell,
    (.49*b.lead+toSolo+.085*Math.sin(beat*1.57))*(1-b.count)*(1-b.end),
    -.135*b.lead+.065*Math.sin(beat*1.57+1)*E,'YXZ');
}

// Le charleston suit l'ouverture réellement jouée. Les vibrations sont datées
// depuis l'attaque, y compris si aucun rendu n'est tombé dans ses 50 premières ms.
export function react(seq,cym,gong,t) {
  let ga=0;
  for(const key of disc) {
    const c=cym[key], u=c.userData, events=seq.hits[key], j=timeOf(events,t);
    const age=j<0 ? Infinity : t-events[j][0];
    const open=key==='h' && j>=0 && events[j][1]==='o';
    const rate=key==='h' ? (open?24:34) : key==='x'?19:key==='r'?14:16;
    const fade=key==='h' ? (open?4:13) : key==='r'?2.4:key==='x'?2.7:2.1;
    const amp=age<4 ? Math.exp(-age*fade) : 0;
    const a=age<4 ? age : 0;
    const kick=amp*u.k;
    c.rotation.x=u.rx-.267*kick*Math.sin(a*rate);
    c.rotation.z=u.rz-.17*kick*Math.sin(a*rate*.82)*Math.sign(c.position.x);
    u.a=amp;
    if(key==='h') {
      const until=(events[j+1]?.[0]??Infinity)-t;
      const nextOpen=events[j+1]?.[1]==='o';
      const aperture=open ? 1-smooth(.25,.55,age) : 0;
      const prepare=smooth(-.10,0,-until);
      c.position.y=.925+.043*(aperture+(+nextOpen-aperture)*prepare);
    }
    if(key==='x'||key==='c'||key==='c2') ga=Math.max(ga,Math.exp(-age*.9)*(.8+.2*(key==='x')));
  }
  gong.rotation.set(Math.sin(t*5.2)*.13*ga,0,Math.sin(t*3.1)*.03*ga);
  return ga;
}

// L'olive touche la surface, pas la vis centrale. Les coordonnées des disques
// sont locales pour suivre aussi le charleston lorsqu'il se soulève.
function contact(p,k,cym,kit,i,j) {
  const name=cymKey(k), disc=cym[name];
  if (disc) {
    if(name==='h') p.set(.073,.008,-.064);
    else if(name==='x') p.set(.141,.011,-.079);
    else if(name==='r') p.set(-.120,.01,-.065);
    else p.set(-Math.sign(disc.position.x)*.101,.007,-.158);
    return p.applyQuaternion(disc.quaternion).add(disc.position);
  }
  p.copy(kit[k]);
  if(k==='s') {
    // Répartir le roulement de part et d'autre du centre.
    p.x+=.048*side(i)+.016*Math.sin(1.43*j);
    p.z+=.023*Math.cos(2.4*j);
    p.y=.691-.12*(p.z-.36);
  } else if(k==='a'||k==='b') {
    p.x+=side(i)*.029; p.z-=.026;
    p.y=(k==='a'? .976:.986)+.10*(p.x-(k==='a'?-.2:.16))*(k==='a'?-1:1);
  } else if(k==='f') p.y=.706;
  return p;
}
export function trajectory(seq,i,t,beat,E,cym,kit) {
  const hits=seq.H[i], j=timeOf(hits,t), a=hits[j], n=hits[j+1];
  const sd=side(i), high=i>=2, b=seq.body, tip=seq.tip;
  const since=a?t-a[0]:10, till=n?n[0]-t:10;
  const gap=since+till;
  const from=a?a[1]:home[i], to=n?n[1]:home[i];
  contact(tip,from,cym,kit,i,j);
  contact(seq.goal,to,cym,kit,i,j+1);
  const x=smooth(0,1,1-till/Math.min(.38,gap));
  tip.lerp(seq.goal,x);
  const idle= smooth(.21,.56,since)*smooth(.24,.48,till);
  const swing=high ? smooth(.44,.84,since)*smooth(.31,.60,till) : 0;
  // Le rebond court cède la place à l'armé du prochain coup.
  const back=1-clamp(since/Math.min(.21,.72*gap));
  const arm=1-clamp(till/Math.min(.25,.68*gap));
  const snap=Math.sin(Math.PI*back)*(.49+.51*back);
  const prep=Math.sin(Math.PI*arm)*(.47+.53*arm);
  const base=Math.min(1,since/.12,till/.095);
  const accent=to==='x'||to==='c'||to==='c2';
  const power=(.56+.44*E)*(.4+.6*smooth(.068,.325,gap));
  const height=power*(.10*base+.18*snap+(accent? .31:.20)*prep);
  tip.y+=height;
  tip.z-=height*.28;
  tip.x+=height*sd*(high? .31:.14);
  // Se recentrer après un fill, au lieu de rester en suspens sur le dernier tom.
  const wave=Math.sin(beat*Math.PI*.5+i);
  if(high) seq.goal.set(sd*(.59+.035*wave),1.39+.074*wave,.264);
  else seq.goal.set(sd*.303,.868+.026*wave,.367);
  tip.lerp(seq.goal,idle);
  if(high) {
    seq.goal.set(sd*(.235-.227*b.click),1.57+.082*b.click,.423);
    tip.lerp(seq.goal,b.count);
    seq.goal.set(sd*.56,1.906,.19);
    tip.lerp(seq.goal,b.end);
  }
  const free=high ? swing*(1-b.count)*(1-b.end) : 0;
  b.flick=free*Math.sin(beat*Math.PI*.84+i)*1.12*sd;
  b.wrist=clamp(height*3.65+idle*.4+(high ? b.count*.77+b.end : 0));
  b.countGrip=high?b.count:0;
  b.signOff=high?b.end:0;
  b.index=j;
  return tip;
}

// Longueur de jeu lue sur kit.bin, de l'origine de la poignée au bout de l'olive.
// Plutôt que d'allonger les baguettes ou les avant-bras, rabattre l'axe de la
// baguette dans le cône de portée du bras. Les centres des mains restent liés au bois.
export const stickLength=.32725;
export function grip(seq,P,i,stick,tip) {
  const hi=i>=2, sd=side(i), arm=(i+2)%4, b=seq.body;
  const shoulder=seq.sh.set(sd*(hi? .20:.165)*P.L.w,hi? .39:.205,0)
    .applyQuaternion(P.chest.quaternion).add(P.chest.position);
  const aim=seq.aim.subVectors(tip,shoulder);
  const yaw=clamp(Math.atan2(aim.x,Math.max(.16,aim.z)),-1.18,1.18);
  const q=seq.q.setFromEuler(seq.rot.set(-1.44-.43*b.wrist,
     yaw*.72+sd*b.countGrip*.32,sd*(.25+b.wrist*.22),'YXZ'));
  const grip=seq.grip.set(0,-.068,-.03).applyQuaternion(q);
  const line=aim.sub(grip);
  const d=Math.max(1e-6,line.length());
  line.multiplyScalar(1/d);
  const axis=seq.axis.set(Math.sin(yaw)*.88,-.52+b.wrist*.93,Math.cos(yaw)).normalize();
  // Sur la caisse toute proche du torse, ouvrir les coudes. Une baguette
  // alignée sur la direction épaule-cible replierait le poignet contre l'épaule.
  axis.lerp(seq.goal.set(-sd*.65,-.44+b.wrist*.5,.78),1-smooth(.385,.69,d)).normalize();
  axis.lerp(seq.goal.set(-sd*.78,.54,.32),b.countGrip).normalize();
  axis.lerp(seq.goal.set(sd*.33,.92,.17),b.signOff).normalize();
  const reach=.605, length=stickLength;
  const cone=clamp((d*d+length*length-reach*reach)/(2*d*length),-1,1);
  const dot=axis.dot(line);
  if (dot<cone) {
    axis.addScaledVector(line,-dot).normalize().multiplyScalar(Math.sqrt(1-cone*cone));
    axis.addScaledVector(line,cone).normalize();
  }
  P.tg.copy(tip).sub(grip).addScaledVector(axis,-length);
  seq.elbow.set(sd*(hi?1:.91),hi?-.12:-.75,hi?-.47:-.28).normalize();
  seq.palm.set(sd*.35,1,.1);
  P.armTo(arm,P.tg,seq.palm,seq.elbow,q);
  stick.position.copy(P.hand[arm].position).add(grip);
  if(b.flick) axis.applyAxisAngle(Z,b.flick);
  stick.quaternion.setFromUnitVectors(Y,axis);
}
