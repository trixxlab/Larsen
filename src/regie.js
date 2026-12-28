// Régie locale. Gains en amplitude, égalisation en décibels. Le trajet direct reste sans anticipation.
import { lang } from './i18n.js';
export const PROFILS = {
  scene: [0, 0, 0, 1],
  casque: [0.8, -1.7, -1.4, .94],
  compact: [-4.5, 1.8, .8, .91],
  nuit: [-3.6, .9, -2.4, .62]
};
// Niveau intégré des deux pistes MP3 additionnées sans normalisation, mesuré avec ebur128.
// Le morceau le moins fort sert de référence. Ni la balance des pistes ni les fichiers ne changent.
export const LUFS = { cendres: -9.5, comete: -7.1, marteau: -7.3, meute: -7.7, nef: -7.4, neige: -8.1,
  orage: -6.8, ossuaire: -7.5, pleinphare: -7.4, proue: -7.9, titan: -7.9, turbine: -8.2 };
export const compensation = id => Object.hasOwn(LUFS,id) ? 10 ** ((-9.5 - LUFS[id])/20) : 1;
export const clamp = (x, min=0, max=1) => Math.min(max, Math.max(min, x));
export const DEFAULTS = Object.freeze({ profil:'scene', groupe:100, guitare:100, public:78, voix:90,
  salle:30, attaques:0, erreurs:100, coupe:88, mono:false, avance:false, egalise:true });
export function normalise(o={}) {
  const clean={ ...DEFAULTS };
  for (const [k,v] of Object.entries(DEFAULTS)) {
    if (typeof v==='number' && Number.isFinite(o?.[k])) clean[k] = clamp(o[k], 0, k==='guitare' ? 125 : 100);
    if (typeof v==='boolean' && typeof o?.[k]==='boolean') clean[k]=o[k];
  }
  if (typeof o?.profil==='string' && Object.hasOwn(PROFILS,o.profil)) clean.profil=o.profil;
  return clean;
}
// Valeurs dans [-2, 2]. Réserver ~0,35 dB en sortie, y compris quand une ovation recouvre le refrain.
export function limite(x, knee=.81, peak=.96) {
  const a = Math.abs(x), w=peak-knee;
  return a<knee ? x : Math.sign(x)*(knee+w*Math.tanh((a-knee)/w));
}
const curve = Float32Array.from({ length:4097 },(_,i)=>limite((i-2048)/1024));
export function vers(p,v,t,d=.016) {
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  else p.cancelScheduledValues(t);
  if (d) p.setTargetAtTime(v,t,d); else p.setValueAtTime(v,t);
}
export function gain(c,v,...out) {
  const n=c.createGain(); n.gain.value=v;
  for(const z of out)n.connect(z);
  return n;
}
export function pan(c,target,k) {
  if (!k || !c.createStereoPanner) return target;
  const n=c.createStereoPanner(); n.pan.value=clamp(k,-1,1); n.connect(target); return n;
}
function filtre(c,type,f,q,target) {
  const n=c.createBiquadFilter(); n.type=type;
  n.frequency.value=Math.min(f,c.sampleRate*.45); n.Q.value=q;
  n.connect(target); return n;
}

// Une salle courte en trois réflexions latérales, sans boucle de rétroaction.
// La voie directe du médiator et du clic ne traverse aucun délai.
function piece(c,out) {
  const send=gain(c,1);
  for(const [ms,az,v] of [[23,-.76,.39],[39,.78,.32],[69,-.16,.19]]) {
    const d=c.createDelay(.1); d.delayTime.value=ms/1000;
    send.connect(d); d.connect(gain(c,v,pan(c,out,az)));
  }
  return filtre(c,'highpass',260,-3,filtre(c,'lowpass',4800,-4,send));
}
export function construire(a) {
  const c=a.ctx;
  a.master=gain(c,1);
  const ceiling=c.createWaveShaper(); ceiling.curve=curve; ceiling.connect(a.master);
  const safety=gain(c,.5,ceiling);
  const direct=gain(c,1,safety), mono=gain(c,0,safety);
  // Calculer une vraie moyenne même avec un casque à une seule oreillette.
  mono.channelCountMode='explicit'; mono.channelCount=1; mono.channelInterpretation='speakers';
  const regie=gain(c,1,direct,mono);
  // Courbe douce sans retard réservée à l'écoute à faible volume.
  const nuit=c.createWaveShaper(); nuit.curve=Float32Array.from(curve,(_,i)=>Math.tanh((i-2048)/1120));
  nuit.connect(regie);
  const normal=gain(c,1,regie), doux=gain(c,0,nuit);
  const aigu=filtre(c,'highshelf',7200,1,normal); aigu.connect(doux);
  const medium=filtre(c,'peaking',2400,.8,aigu), bas=filtre(c,'lowshelf',140,1,medium);
  const sommateur=filtre(c,'highpass',21,-3,bas);
  a.music=gain(c,1,sommateur);
  a.fx=gain(c,.44,sommateur);
  const room=piece(c,a.fx), hall=gain(c,0,room);
  const foule=gain(c,1,a.fx,hall), voix=gain(c,1,a.fx,hall);
  const erreurs=gain(c,1,a.fx), pince=gain(c,0,a.fx);
  const groupe=gain(c,1), guitare=gain(c,1), assise=gain(c,1,a.music);
  a.console={regie, direct, mono, normal, doux, bas, medium, aigu, foule, voix, erreurs, pince,
    hall, groupe, guitare, assise};
  appliquer(a,true);
}
export function appliquer(a,init=false) {
  if(!a.console)return;
  const t=a.ctx.currentTime, m=a.mix, r=a.console, [lo,mid,hi,v]=PROFILS[m.profil];
  const nuit=m.profil==='nuit';
  const set=(x,v)=>vers(x.gain,v,t,init?0:.018);
  set(r.regie,v); set(r.bas,lo); set(r.medium,mid); set(r.aigu,hi);
  set(r.mono,+m.mono); set(r.direct,+!m.mono);
  set(r.normal,+!nuit); set(r.doux,+nuit);
  set(r.foule,m.public/100); set(r.voix,m.voix/100); set(r.erreurs,m.erreurs/100);
  set(r.pince,m.attaques/100); set(r.hall,m.salle/100); set(r.groupe,m.groupe/100);
  set(r.guitare,m.guitare/100);
  set(r.assise, m.egalise ? compensation(a.bufs?.catalogue) : 1);
}

const titres = {
  groupe:['Accompagnement','Backing track'], guitare:['Guitare séparée','Guitar stem'],
  public:['Public','Crowd'], voix:['Cris des guitaristes','Guitarist voices'],
  salle:['Réflexions de la salle','Room reflections'], attaques:['Clic du médiator','Pick sound'],
  erreurs:['Fautes et cordes à vide','Misses and extra strums'], coupe:['Atténuation après une faute','Attenuation after a miss'],
  mono:['Concert en mono','Mono concert mix'], avance:['Signal distinct pour avance ou retard','Different early and late cues'],
  egalise:['Égaliser le volume des 12 morceaux','Level the 12 built-in songs']
};
const profils={scene:['Scène','Stage'], casque:['Casque','Headphones'],compact:['Téléphone','Phone'],nuit:['Nuit','Night']};
const l=label=>label[lang==='fr'?0:1];
export function consoleSon(sv,save) {
  const panel=document.querySelector('#pan [data-p="son"]');
  if(!panel || panel.querySelector('#regie'))return;
  this.mix=normalise(sv.mix); appliquer(this);
  const el=document.createElement('section'); el.id='regie';
  el.style.cssText='display:grid;gap:8px;min-width:0;border-top:1px solid #fff3';
  el.innerHTML='<h3>'+l(['Mixage du concert','Concert mix'])+'</h3>'+
    '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px">'+Object.entries(profils).map(([id,n])=>
    '<button data-profil="'+id+'">'+l(n)+'</button>').join('')+'</div>'+
    '<p>'+l(['Le mixage agit sur le jeu et les extraits. Les curseurs de pistes ne séparent pas un fichier mixé.','These settings affect the game and previews. Stem controls do not split a mixed track.'])+'</p>'+
    Object.entries(titres).map(([id,n])=>{
      const key='mix-'+id;
      if(typeof DEFAULTS[id]==='boolean')return '<label class="ck"><input id="'+key+'" type="checkbox"> '+l(n)+'</label>';
      return '<label class="row"><span>'+l(n)+' <output id="'+key+'-v"></output></span><input id="'+key+'" type="range" min="0" max="'+(id==='guitare'?125:100)+'" step="1"></label>';
    }).join('')+
    '<p>'+l(['Un son sec signale une frappe en avance, un frottement une frappe en retard. Le clic du médiator est facultatif.','An early hit sounds dry, a late one scrapes. Pick clicks are optional.'])+'</p>'+
    '<button id="sonEssai">'+l(['Écouter les retours de jeu','Preview game cues'])+'</button>'+
    '<button id="sonReset">'+l(['Rétablir ce mixage','Reset concert mix'])+'</button>';
  panel.append(el);
  const byId=id=>el.querySelector('#'+id);
  const affiche=()=>{
    for(const b of el.querySelectorAll('[data-profil]')){
      const on=b.dataset.profil===this.mix.profil;
      b.setAttribute('aria-pressed',String(on)); b.style.background=on?'var(--a)':''; b.style.color=on?'var(--k)':'';
    }
    for(const k of Object.keys(titres)){
      const key='mix-'+k,v=this.mix[k],f=byId(key);
      if(f.type==='range'){ f.value=v; byId(key+'-v').textContent=v+' %'; } else f.checked=v;
    }
  };
  const change=()=>{
    sv.mix={...this.mix}; save(); appliquer(this); affiche();
  };
  for(const b of el.querySelectorAll('[data-profil]'))b.onclick=()=>{
    this.mix.profil=b.dataset.profil;change();this.init();this.ui();
  };
  for(const k of Object.keys(titres)){
    const f=byId('mix-'+k);
    f.oninput=()=>{this.mix[k]=f.type==='range'?+f.value:f.checked;change()};
  }
  byId('sonEssai').onclick=()=>{
    this.init(); const c=this.ctx, t=c.currentTime;
    if((this.essaiJusqua||0)>t)return; this.essaiJusqua=t+1.6;
    this.attaque(1,5,true,0,false,0,t+.03);
    this.attaque(0,5,false,-.055,false,0,t+.23);
    this.attaque(4,5,false,.055,false,0,t+.42);
    this.miss(1,5,0,t+.66); this.charge(true,t+.87); this.claps(t+1.27,.45);
  };
  byId('sonReset').onclick=()=>{ this.mix={...DEFAULTS}; change(); };
  affiche();
}
