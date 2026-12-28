// Petits transitoires sur l'horloge audio. Les filtres et les enveloppes n'agissent jamais sur le jugement.
import { gain, pan, clamp } from './regie.js';
const rnd=(a,b)=>a+(b-a)*Math.random();
export function enveloppe(c,target,t,d,v,attaque=.002) {
  const g=gain(c,0,target);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(Math.max(.00001,v),t+Math.min(d*.2,attaque));
  g.gain.exponentialRampToValueAtTime(.00001,t+d);
  g.gain.linearRampToValueAtTime(0,t+d+.004);
  return g;
}
export function tape(c,target,t,f,f2,d,v,type='sine',att=.002) {
  const o=c.createOscillator(), g=enveloppe(c,target,t,d,v,att);
  o.type=type; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f2,t+d);
  o.connect(g); o.start(t); o.stop(t+d+.006);
}
export function souffle(a,target,t,f,f2,d,v,q=1,type='bandpass',att=.002) {
  const c=a.ctx, s=c.createBufferSource(), b=c.createBiquadFilter(), g=enveloppe(c,target,t,d,v,att);
  s.buffer=a.noise; s.loop=true; b.type=type; b.Q.value=q;
  b.frequency.setValueAtTime(Math.min(c.sampleRate*.45,f),t);
  b.frequency.exponentialRampToValueAtTime(Math.min(c.sampleRate*.45,f2),t+d);
  s.connect(b); b.connect(g); s.start(t,Math.random()*.43); s.stop(t+d+.006);
}
export function azimut(l,n=5,duo=0) {
  const x=l==null?0:clamp(2*l/Math.max(1,n-1)-1,-1,1);
  return duo ? duo*.52+x*.17 : x*.42;
}
// Une seule faute audible par accord. Si plusieurs ratés suivent, on réduit leur intensité.
export function poidsFaute(gap) {
  return gap<.032?0:.36+.64*clamp((gap-.032)/.23);
}
export const Bruitages={
  attaque(l,n,pf,e,duo,j=0,t=this.ctx?.currentTime) {
    if(!this.ctx || !this.sfx || !(this.mix.attaques || (!pf && this.mix.avance)))return;
    if(t-(this.coups[j]??-1)<.021)return; this.coups[j]=t;
    const c=this.ctx, pos=azimut(l,n,duo?(j?1:-1):0);
    if(this.mix.attaques){
      const o=pan(c,this.console.pince,pos);
      souffle(this,o,t,3000+120*l,1200,.035,.43,1.3);
      tape(c,o,t,430+35*l,186,.047,.16,'triangle');
    }
    if(!pf && this.mix.avance){
      // Trop tôt = claquement sec. Trop tard = frottement feutré plus long.
      const o=pan(c,this.fx,pos);
      if(e<0){
        tape(c,o,t,1050,670,.045,.112,'triangle');
        souffle(this,o,t,3300,1950,.055,.20,1.5);
      }else{
        souffle(this,o,t,1200,460,.108,.38,.65,'bandpass',.006);
        tape(c,o,t,355,165,.104,.126,'triangle',.005);
      }
    }
  },
  miss(l,n=5,duo=0,t=this.ctx?.currentTime){
    if(!this.ctx||!this.sfx||!this.mix.erreurs)return;
    const c=this.ctx, key=duo+1, k=poidsFaute(t-(this.fautes[key]??-2));
    if(!k)return;
    this.fautes[key]=t;
    const o=pan(c,this.console.erreurs,azimut(l,n,duo));
    if(l===null) {
      // Médiator qui ripe sur les filets d'une corde.
      souffle(this,o,t,2600,395,.125,.57*k,1.5);
      tape(c,o,t,391,155,.085,.098*k,'triangle');
      souffle(this,o,t+.014,970,355,.11,.29*k,3);
      return;
    }
    const f=rnd(125,170)+12*(l||0);
    souffle(this,o,t,1770,790,.102,.57*k,2.1);
    tape(c,o,t,f*1.71,f*.88,.123,.14*k,'triangle');
    tape(c,o,t+.004,f,f*.55,.14,.192*k);
  },
  charge(prete,t=this.ctx?.currentTime){
    if(!this.ctx || !this.sfx)return;
    const c=this.ctx, o=this.fx;
    souffle(this,o,t,570,3300,.16,.29,1.3,'bandpass',.017);
    // Mécanisme de verrouillage, puis vibration de la capsule pleine.
    tape(c,o,t+.014,1130,980,.084,.093,'triangle');
    if(prete){
      tape(c,o,t+.056,690,540,.21,.115);
      tape(c,o,t+.056,1971,1900,.24,.048);
      souffle(this,o,t+.049,6100,1850,.24,.13,1.4);
    }
  },
  ui(){
    if(!this.ctx || !this.sfx)return;
    const c=this.ctx, t=c.currentTime;
    if(t-(this.clic??-2)<.028)return;
    this.clic=t;
    souffle(this,this.fx,t,2390,1240,.043,.4,1.5);
    tape(c,this.fx,t,220,85,.087,.20,'triangle');
    tape(c,this.fx,t+.015,850,496,.042,.083);
  },
  tick(hi){
    if(!this.ctx || !this.sfx)return;
    const c=this.ctx, t=c.currentTime;
    // Petit bloc de bois. L'accent de confirmation du contrôleur est plus clair.
    const f=hi?1695:953;
    tape(c,this.fx,t,f,f*.93,hi?.091:.065,hi?.38:.31,'sine',.0008);
    tape(c,this.fx,t,f*1.89,f*1.62,.038,.086);
    souffle(this,this.fx,t,f*1.45,f,.021,.18,2);
  },
  elan(k=1){
    if(!this.ctx || !this.sfx)return;
    const c=this.ctx, t=c.currentTime;
    souffle(this,this.fx,t,260,4200,.51,.29*k,1.2,'bandpass',.16);
    souffle(this,pan(c,this.fx,-.5),t+.075,900,5200,.44,.17*k,1.8,'bandpass',.14);
    souffle(this,pan(c,this.fx,.5),t+.075,2080,6800,.44,.155*k,1.5,'bandpass',.14);
    tape(c,this.fx,t,60,130,.45,.185*k,'sine',.057);
  },
  fury(){
    if(!this.ctx || !this.sfx)return;
    const c=this.ctx,t=c.currentTime;
    if(t-(this.derniereFureur??-2)<.095)return;
    this.derniereFureur=t;
    // Impact centré, accélération vers les bords, puis dégagement du médium de la voix.
    tape(c,this.fx,t,181,47,.34,.36);
    // Ouverture du contact puis grondement de la bobine sous le souffle.
    souffle(this,this.fx,t,2180,535,.084,.61,1.7);
    tape(c,this.fx,t+.039,104,72,.46,.165,'sine',.04);
    souffle(this,this.fx,t+.111,650,5070,.56,.61,2.1,'bandpass',.15);
    tape(c,this.fx,t,96,450,.4,.21,'triangle',.043);
    for(const j of [-1,1]){
      const p=pan(c,this.fx,.032*j);
      if(p.pan){ p.pan.setValueAtTime(.032*j,t); p.pan.linearRampToValueAtTime(.85*j,t+.37); }
      souffle(this,p,t,430,5370,.72,.68,1.32,'bandpass',.101);
      souffle(this,p,t+.04,3500,1000,.37,.31,1.6);
    }
  },
  boo(){
    if(!this.ctx||!this.sfx)return;
    const c=this.ctx,t=c.currentTime;
    souffle(this,this.fx,t,620,190,.73,.60,.92);
    tape(c,this.fx,t,116,42,.9,.42,'triangle',.021);
    tape(c,this.fx,t+.022,149,58,.68,.16,'triangle');
    souffle(this,this.fx,t+.12,720,240,.42,.33,.74,'bandpass',.038);
  }
};
