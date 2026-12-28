import { pan, gain, vers, clamp } from './regie.js';
import { tape, souffle as grain } from './bruitages.js';
// Le public s'entend : mains frappées sur le temps, clameurs, huées, bruits des objets qui tombent, cœur qui bat. Tout est fabriqué ici, aucun enregistrement.
const rnd = (a, b) => a + Math.random() * (b - a);
let bruit = null; const souffle = c => { if (bruit?.sampleRate === c.sampleRate) return bruit; const n = c.sampleRate * 3, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return (bruit = b); };
// une claque de foule : quatre-vingts mains pas tout à fait ensemble, calculée une fois
let main = null; const mains = c => { if (main?.sampleRate === c.sampleRate) return main; const sr = c.sampleRate, n = sr * 0.34 | 0, b = c.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let h = 0; h < 70; h++) { const g = (Math.random() + Math.random() + Math.random()) / 3, a = Math.floor(g * 0.052 * sr), f = rnd(700, 2300) / sr * 6.283, q = rnd(0.010, 0.026) * sr, v = rnd(0.25, 1) ** 2; let y1 = 0, y2 = 0; const r = Math.exp(-1 / (q * 0.55)), c1 = 2 * r * Math.cos(f), c2 = -r * r; for (let i = 0; i < q * 7 && a + i < n; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / (q * 0.5)), y = x + c1 * y1 + c2 * y2; y2 = y1; y1 = y; d[a + i] += y * v * 0.045; } } for (let i = 0; i < n; i++) { const e = i / sr; d[i] = Math.tanh(d[i]) + (Math.random() * 2 - 1) * 0.02 * Math.exp(-e * 16); } } return (main = b); };
const filtre = (c, type, f, q) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
// bourdonnement de mille voix : souffle passé dans les résonances d'une gorge, avec un frémissement lent
function choeur(c, out, t, d, v, F, monte = 0.3, bas = 0) {
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = souffle(c); s.loop = true; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + monte); g.gain.setValueAtTime(v, t + Math.max(monte, d * 0.55)); g.gain.exponentialRampToValueAtTime(0.0004, t + d); for (const [f, q, a, f2] of F) { const b = filtre(c, 'bandpass', f, q), k = c.createGain(); if (f2) b.frequency.linearRampToValueAtTime(f2, t + d); k.gain.value = a; s.connect(b); b.connect(k); k.connect(g); } g.connect(out); s.start(t, Math.random() * 2); s.stop(t + d + 0.1);
  for (let i = 0; i < 9; i++) { const o = c.createOscillator(), k = c.createGain(), b = filtre(c, 'bandpass', F[0][0] * rnd(0.85, 1.2), 3), a = t + rnd(0, monte * 1.2), z = a + d * rnd(0.45, 0.8), f = (bas ? rnd(92, 190) : rnd(210, 520)); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * (bas ? 1.06 : 0.86), a); o.frequency.linearRampToValueAtTime(f * (bas ? 0.86 : 1.1), z); k.gain.setValueAtTime(0.0001, a); k.gain.exponentialRampToValueAtTime(v * 0.10, a + monte * 0.7 + 0.05); k.gain.exponentialRampToValueAtTime(0.0003, z); o.connect(b); b.connect(k); k.connect(out); o.start(a); o.stop(z + 0.05); }
}
// Une salve irrégulière de mains isolées, au centre et dans les deux tribunes.
// Tampon stéréo calculé une fois par fréquence d'échantillonnage, puis lu par fragments.
let salve=null;
function gradins(c) {
  if(salve?.sampleRate===c.sampleRate)return salve;
  const sr=c.sampleRate,n=Math.round(sr*2.7), b=c.createBuffer(2,n,sr);
  const L=b.getChannelData(0),R=b.getChannelData(1);
  for(let i=0;i<355;i++) {
    const t=Math.floor(rnd(0,n-sr*.11)), am=rnd(.16,1)**2, p=rnd(.02,.98);
    const f=rnd(630,1880), dur=rnd(.008,.025), d=Math.round(dur*sr*3);
    const alpha=2*Math.PI*f/sr,r=Math.exp(-1/(.0038*sr)),k=2*r*Math.cos(alpha);
    let z=0,j=0;
    const a=am*Math.sqrt(1-p), g=am*Math.sqrt(p), delta=Math.round(p*sr*.00041);
    for(let s=0;s<d;s++){
      const bruit=(Math.random()*2-1), q=z;
      z=k*z-r*r*j+bruit; j=q;
      const x=(bruit*.22+z*.0042)*Math.exp(-s/(sr*dur*.52));
      L[t+s]+=x*a; R[t+s+delta]+=x*g;
    }
  }
  salve=b; return b;
}
function ovation(c,o,t,d,v) {
  const b=c.createBufferSource(),g=gain(c,0,o);
  b.buffer=gradins(c); b.loop=true; b.playbackRate.value=rnd(.95,1.04);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(.75*v,t+d*.19);
  g.gain.setTargetAtTime(.19*v,t+d*.52,d*.19);
  g.gain.linearRampToValueAtTime(0,t+d);
  b.connect(g); b.start(t,rnd(.04,1.89)); b.stop(t+d+.03);
  // Appels individuels très courts en hauteur, sans recouvrir la guitare.
  for(const [a,f,k,az] of [[.12,590,.047,-.42],[.4,367,.042,.53],[.56,461,.035,.23]]) {
    const u=t+d*a, len=Math.min(d*.34,.68);
    const h=c.createOscillator(),q=gain(c,0,pan(c,o,az));
    h.frequency.setValueAtTime(f*.64,u);
    h.frequency.exponentialRampToValueAtTime(f*1.35,u+len*.41);
    h.frequency.exponentialRampToValueAtTime(f*.84,u+len);
    q.gain.setValueAtTime(0,u);
    q.gain.linearRampToValueAtTime(v*k,u+len*.38);
    q.gain.exponentialRampToValueAtTime(.0001,u+len);
    h.connect(q);h.start(u);h.stop(u+len+.01);
  }
}

export const Foule = {
  claps(at, v=.5) {
    const c=this.ctx;if(!c||!this.sfx||!this.mix.public)return;
    const t=Math.max(c.currentTime,at), s=c.createBufferSource();
    s.buffer=mains(c);
    // Le début du groupe de mains flotte d'environ 25 ms dans le tampon.
    // Anticiper sa lecture et poser un coup de premier rang exactement sur le temps.
    const avance=Math.min(.024,t-c.currentTime);
    s.playbackRate.value=rnd(.95,1.06);
    s.connect(gain(c,v*.75,this.balcon));
    s.start(t-avance);
    const o=pan(c,this.balcon,rnd(-.64,.64));
    grain(this,o,t,1540,990,.063,.87*v,2.1);
    grain(this,o,t+rnd(.006,.013),910,645,.068,.62*v,2.8);
  },
  clameur(v=.5,d=2.4) {
    const c=this.ctx;if(!c||!this.sfx||!this.mix.public)return;
    const t=c.currentTime+.02;
    // Un premier gradin entre avant le second. Le second s'attarde un peu plus.
    choeur(c,pan(c,this.balcon,-.27),t,d*.9,v*.50,[[820,1.2,1.1],[1500,1.3,.7,1750],[2900,1.6,.32]],Math.min(.33,d*.16));
    choeur(c,pan(c,this.balcon,.33),t+.092,d,v*.42,[[740,1.35,.96,935],[1700,1.4,.84,1450],[3200,1.7,.22]],Math.min(.62,d*.24));
    ovation(c,this.balcon,t,d,v);
    // Plusieurs rangées d'applaudissements pour les longues ovations du bilan.
    if(d>3.1)for(let i=0;i<9;i++)this.claps(t+.19+i*d*.078+rnd(0,.11),v*(.34-.022*i));
  },
  huee(v=.5,d=2.2) {
    const c=this.ctx;if(!c||!this.sfx||!this.mix.public)return;
    const t=c.currentTime+.02;
    choeur(c,this.balcon,t,d,v*.76,[[330,2.4,1.3,270],[760,3,.45,620],[2300,2,.05]],.35,1);
    // Reflux plus grave au fond du gradin, puis deux coups de pied.
    grain(this,this.balcon,t+.23,470,180,d*.89,v*.42,.97,'bandpass',.42);
    for(const a of [.28,.57])tape(c,this.balcon,t+a,105,63,.18,v*.18);
  },
  rappel(n=4,pas=.66) {
    const c=this.ctx;if(!c)return;
    if(!this.sfx||!this.mix.public)return n*pas*2;
    const t=c.currentTime+.1;
    for(let i=0;i<n;i++) {
      const a=t+i*pas*2,v=.45+.5*i/n, o=pan(c,this.balcon,(i%2?.33:-.33)*(1-i/n));
      choeur(c,o,a,pas*.75,v*.60,[[520,2.2,1.2],[1500,3,.5]],.05);
      choeur(c,o,a+pas*.62,pas*.95,v*.75,[[480,2.4,1.3],[980,3,.7],[2500,3,.2]],.05);
      this.claps(a,v*.58);this.claps(a+pas*.62,v*.75);
      tape(c,o,a+pas*.62,109,66,.22,v*.21);
    }
    return n*pas*2;
  },
  impact(k,v=.6) {
    const c=this.ctx;if(!c||!this.sfx)return;
    const t=c.currentTime;
    // Un groupe d'objets identiques s'entend comme un seul événement rapproché.
    if(t-(this.objets?.[k]??-1)<.042)return;
    (this.objets||={})[k]=t;
    const o=pan(c,this.balcon,rnd(-.39,.39)); v=.25+.6*v;
    if(k==='verre'){
      tape(c,o,t,152,72,.084,.29*v);
      grain(this,o,t,4900,3300,.105,.23*v,1.1,'highpass');
      // Éclats épars et petites retombées sur le bois.
      for(let j=0;j<7;j++){
        const f=rnd(1980,5780), p=pan(c,this.balcon,rnd(-.72,.72));
        const start=t+rnd(0,.097);
        tape(c,p,start,f,f*.996,rnd(.08,.26),.086*v);
        if(j<3)tape(c,p,start+.09+j*.029,f*.82,f*.81,.078,.046*v);
      }
    }else if(k==='couic'){
      // Compression et retour du caoutchouc.
      const z=filtre(c,'bandpass',1880,2.1);
      z.connect(o);
      tape(c,z,t,567,1560,.106,.76*v,'sawtooth',.012);
      tape(c,z,t+.062,1480,683,.148,.49*v,'sawtooth',.007);
      tape(c,z,t+.175,854,1185,.093,.22*v,'triangle',.012);
      grain(this,o,t,490,270,.14,.48*v,1.2);
    }else{
      grain(this,o,t,350,120,.152,.83*v,.5,'lowpass');
      tape(c,o,t,133,55,.099,.31*v);
      grain(this,o,t+.039,910,300,.12,.19*v,1.3);
      tape(c,o,t+.117,96,59,.112,.097*v);
    }
  },
  coeur(v=.5) {
    const c=this.ctx;if(!c||!this.sfx)return;
    // Le second battement se rapproche en cas de danger. Le frottement rend le cœur
    // audible sur de petits haut-parleurs sans gonfler davantage le grave.
    const t=c.currentTime;
    for(const [a,k] of [[0,1],[.21-.072*v,.68]]){
      tape(c,this.fx,t+a,86,40,.22,v*k*.81,'sine',.011);
      tape(c,this.fx,t+a,168,95,.107,v*k*.23,'triangle',.009);
      grain(this,this.fx,t+a,640,224,.093,.18*v*k,1.1);
    }
  },
  etouffe(k) {
    if(!this.ctx||this.ek===k||k>0&&Math.abs((this.ek||0)-k)<.02)return;
    this.ek=k;
    const f=Math.min(20000,this.ctx.sampleRate*.46);
    vers(this.sourd.frequency,k<=0?f:f*(900/f)**(k*.85),this.ctx.currentTime,.18);
  },
  whammy(w) {
    const c=this.ctx;if(!c||!this.vib)return;
    const t=c.currentTime; w=clamp(w);
    if(w===this.dernierWhammy&&this.lastSolo===this.solo)return;
    this.dernierWhammy=w;this.lastSolo=this.solo;
    if(this.solo) {
      vers(this.vib.delayTime,.0049*w,t,.024);
      vers(this.vibA.gain,.00188*w,t,.027);
      vers(this.vibO.frequency,5.1+1.6*w,t,.065);
      vers(this.lp.frequency,Math.min(c.sampleRate*.46,20000-11250*w),t,.039);
    }else{
      vers(this.wah.gain,7.1*w,t,.033);
      vers(this.wah.Q,1.1+.75*w,t,.026);
      vers(this.wah.frequency,420*4.4**w,t,.032);
    }
  },
};
