// Le Club. Toutes les variantes travaillent sur des copies de la partition, hors classement solo.
import { lang } from './i18n.js';
export const say = (fr,en) => lang === 'fr' ? fr : en;
const names = rows => Object.fromEntries(rows.map(([id,fr,en]) => [id, say(fr,en)]));
export const FORMS = names([
 ['all','Intégrale','Full song'],['rush','Sprint · 25 s','Sprint · 25 s'],
 ['final','Final · 40 s','Finale · 40 s'],['quiet','Respiration · 25 s','Breather · 25 s'],
 ['break','Contretemps · 25 s','Offbeats · 25 s'],['oct','Premières 64 attaques','First 64 attacks']
]);
export const RIFFS = names([
 ['original','Original','Original'],['solo','Mélodie','Top line'],['duo','Deux doigts','Two fingers'],
 ['pendule','Balancier','Pendulum'],['ocean','Vagues','Waves'],['pulse','Pulsation','Pulse'],
 ['power','Accords rock','Power chords'],['hold','Legato','Legato'],['stac','Staccato','Staccato'],
 ['ciseau','Mains croisées','Cross hands'],['relais','Question / réponse','Call & response']
]);
export const POLICIES = names([
 ['libre','Libre','Free'],['feu','Feu continu','On fire'],['strict','Microchirurgie','Pinpoint'],
 ['survie','Dernier souffle','Last breath'],['bouclier','Armure','Armour'],['quitte','Quitte ou double','Double or nothing'],
 ['regulier','Métronome','Metronome'],['caisse','Cagnotte','Jackpot'],['rescue','Paratonnerre','Lightning rod'],
 ['lance','Lance-flammes','Flamethrower'],['ascension','Ascension','Ascent']
]);
export const INFO = names([
 ['all','Toute la partition avec ses silences.','Play the whole chart, including rests.'],
 ['rush','Le passage le plus dense.','The busiest passage.'],
 ['final','Termine sur la dernière attaque et sa tenue.','Finish on the last attack and its sustain.'],
 ['quiet','Le passage actif le plus aéré, au moins douze attaques si possible.','The sparsest active stretch, with at least twelve attacks if possible.'],
 ['break','Vise le passage le plus riche en notes entre les temps.','Tackle the section with the most notes off the beat.'],
 ['oct','Une course sur un nombre fixe de gestes, à tout tempo.','A fixed number of attacks at any tempo.'],
 ['original','',''],
 ['solo','Joue seulement la voix aiguë de chaque accord.','Play the top note of every chord.'],
 ['duo','Une main suffit, sur les deux premières cordes.','Use just one hand on the first two lanes.'],
 ['pendule','Alterne main gauche et main droite à chaque attaque.','Alternate between left and right on each attack.'],
 ['ocean','Monte et redescends tout le manche au rythme des attaques.','Climb and descend the neck in time with the attacks.'],
 ['pulse','Une seule frappe par temps occupé, la plus proche du temps fort.','One attack per occupied beat, as close to the beat as possible.'],
 ['power','Sur chaque accent de deux temps, ajoute une seconde corde.','Add a second lane on every other beat accent.'],
 ['hold','Les gestes espacés deviennent des tenues de quatre temps au maximum.','Spaced notes become sustains up to four beats long.'],
 ['stac','Chaque attaque devient brève et doit être jouée séparément.','Every attack is short and must be played separately.'],
 ['ciseau','Les cordes extérieures échangent avec leurs voisines.','The outside lanes swap with their neighbours.'],
 ['relais','Alterne toutes les quatre mesures entre les deux moitiés du manche.','Switch sides of the neck every four bars.'],
 ['libre','Marque le plus de points possible, la salle ne te sort pas.','Aim high without getting booed off.'],
 ['feu','La Fureur démarre automatiquement dès la demi-charge.','Fury kicks in automatically at half charge.'],
 ['strict','Fenêtres resserrées d’un tiers. Pas de recalage progressif.','Hit windows shrink by a third. No adaptive timing.'],
 ['survie','Quatre vies. Récupère une vie après douze Parfaits de suite.','Four lives. Regain a life with twelve consecutive Perfects.'],
 ['bouclier','Un loupé consomme 25 % de Fureur pour protéger ta série.','A miss burns 25% Fury to protect your streak.'],
 ['quitte','Chaque Parfait en série ajoute 15 points à la mise. Dix de suite la doublent. Une erreur la perd.','Each consecutive Perfect stakes 15 points. Ten cash out double. Any error wipes the stake.'],
 ['regulier','Enchaîne les écarts à moins de 20 ms les uns des autres pour +30 par paire.','Keep consecutive timing errors within 20 ms for +30 per pair.'],
 ['caisse','Gagne 10 points de réserve par note. Déclenche ta Fureur pour les encaisser avant la prochaine faute.','Bank 10 per hit. Activate Fury to collect before the next mistake.'],
 ['rescue','La Fureur est remplacée par une seconde chance. Une demi-charge soigne la salle sous les 20 %.','Fury becomes a lifeline. Half a charge heals the crowd below 20%.'],
 ['lance','Pars à pleine charge. En Fureur, les Parfaits rendent de l’énergie et les fautes la vident.','Start fully charged. In Fury, Perfects refill it and mistakes drain it.'],
 ['ascension','Pars à ×1. Cinq Parfaits de suite font grimper le multiplicateur jusqu’à ×4. Une faute relance la montée à ×1.','Start at ×1. Each five consecutive Perfects raise it up to ×4. Mistakes reset it.']
]);
const cut = (v,a,z) => Math.min(z,Math.max(a,v));
const beat = (t,song) => {
 const b = song.beats;
 if (!b?.length || b.length < 2) return (t - (song.t0 || 0)) * (song.bpm || 120) / 60;
 let l=0,h=b.length-1;
 while(h-l>1) { const i=(l+h)>>1; if (b[i] > t) h=i; else l=i; }
 return l - 4 + (t-b[l])/Math.max(.05,b[h]-b[l]);
};
export function attacks(notes) {
 const out=[];
 for (const n of notes) {
   if (!out.length || n.t-out.at(-1).t>.004) out.push({t:n.t,part:[]});
   out.at(-1).part.push(n);
 }
 return out;
}
export function stretch(events,song,form) {
 const whole={a:0,z:song.dur};
 if (!events.length || form==='all') return whole;
 const last = events.at(-1);
 const end = Math.min(song.dur,Math.max(...last.part.map(n=>n.t+(n.d||0)))+.24);
 if (form==='final') return {a:Math.max(0,last.t-40),z:end};
 if (form==='oct') return {a:events[0].t,z:events.length<=64?end:Math.min(end,events[64].t-.001)};
 if (end-events[0].t<=25) return {a:events[0].t,z:end};
 let choice=null, rank=-Infinity, n=0, sync=0;
 const weights=events.map(e=>{ const x=beat(e.t,song); return Math.abs(x-Math.round(x))>.21?1:0; });
 for(let i=0;i<events.length;i++){
   const a=Math.min(end-25,events[i].t), z=a+25;
   while(n<events.length && events[n].t<z) sync+=weights[n++];
   const count=n-i;
   const val=form==='quiet'?(count<12?count:1e6-count):form==='break'?sync+count*.00001:count;
   if(val>rank){rank=val; choice={a,z};}
   if (z>=end-1e-6) break;
   sync-=weights[i];
 }
 return choice;
}
export function arrange(notes,song,lanes,form='all',riff='original') {
 const src=attacks(notes), {a,z}=stretch(src,song,form);
 let E = src.filter(e=>e.t>=a && e.t<z);
 if (riff==='pulse') {
   const pulse=new Map();
   for(const e of E) {
     const x=beat(e.t,song),i=Math.round(x),d=Math.abs(i-x);
     if(!pulse.has(i)||pulse.get(i).d>d) pulse.set(i,{d,e});
   }
   E=[...pulse.values()].map(q=>q.e);
 }
 const out=[], span=lanes-1;
 E.forEach(({t,part},i)=>{
   const top=part.reduce((a,b)=>a.l>b.l?a:b);
   const length=(E[i+1]?.t??z)-t-.065, arc=i%(2*span);
   const single=['solo','pendule','duo','ocean','pulse','relais'].includes(riff);
   const bt=beat(t,song);
   let group=(single?[top]:part).map(n=>({...n}));
   if(riff==='power' && group.length===1 && Math.abs(bt-Math.round(bt/2)*2)<=.13) {
     group.push({...top,l:top.l+2<lanes?top.l+2:top.l-2});
   }
   for (const n of group) {
     if (riff==='duo') n.l%=2;
     if (riff==='pendule') n.l=i%2 ? span-top.l%2 : top.l%2;
     if (riff==='ocean') n.l=arc>span?2*span-arc:arc;
     if (riff==='relais') n.l=(Math.floor(bt/16)&1?span-1:0)+top.l%2;
     if (riff==='ciseau') n.l=([1,0,3,2,4][n.l]);
     n.d= Math.min(n.d||0,z-n.t);
     if (riff==='hold' && length>=.21) n.d=Math.min(length, 240/(song.bpm||120));
     if (riff==='stac') n.d=0;
     if (riff!=='original') {
       delete n.r; delete n.h; // liaisons et roulements ne sont plus les mêmes
       n.t=t;
       n.d=Math.max(0,Math.min(n.d,length));
     } else if (i===0) delete n.h;
     n.id=out.length;
     out.push(n);
   }
 });
 // Les courts extraits et partitions importées ont besoin de phrases complètes.
 if (form!=='all'||riff!=='original'||!out.some(n=>n.sp)) {
   for(const n of out) delete n.sp;
   const groups=attacks(out);
   const every=Math.max(5,Math.min(24,Math.floor(groups.length/3)));
   groups.forEach((g,i)=>{ if (i%every<Math.min(5,every-1)) for (const n of g.part) n.sp=Math.floor(i/every)+1; });
 }
 return {notes:out,a,z};
}
export function identify(notes) {
 // Séparer deux modifications locales de partition et borner la clé de sauvegarde.
 let id=2166136261;
 for(const n of notes) {
   for(const x of [Math.round(n.t*1000),n.l,Math.round((n.d||0)*1000),n.h||0,n.r||0,n.sp||0]) id=Math.imul(id^x,16777619);
 }
 return (id>>>0).toString(36);
}
export const GOALS=names([
 ['acc','85 % de précision','85% accuracy'],['no','Aucun raté','No misses'],
 ['chain','Série sur un quart du parcours','Chain a quarter of the chart'],['stars','3 médiators','3 picks'],
 ['clean','80 % de Parfaits','80% Perfects'],['streak','Dernières 20 sans faute','Last 20 unbroken']
]);
export const CAREER=[
 ['pulse','oct','libre','acc'],['duo','quiet','feu','chain'],['solo','final','ascension','stars'],
 ['pendule','rush','bouclier','streak'],['ocean','break','regulier','acc'],['hold','final','quitte','clean'],
 ['relais','oct','survie','no'],['power','rush','lance','stars'],['ciseau','all','caisse','chain'],['original','all','strict','clean']
].map(([riff,form,rule,goal],i)=>({riff,form,rule,goal,i}));
export function target(g,goal,total=g.ev?.length??g.notes.length) {
 switch(goal){
   case 'no':return !g.miss && !g.drops && !g.ghosts;
   case 'chain':return g.best>=Math.ceil(total*.25);
   case 'stars':return g.stars>=3;
   case 'clean':return g.perfect>=Math.ceil(total*.8);
   case 'streak':return g.streak>=Math.min(20,total);
   default:return g.acc>=.85;
 }
}
export function configure(g,run) {
 const rule=run.rule;
 g.nofail=true;
 if (rule==='strict') {g.D={...g.D,win:g.D.win*2/3};if(g.ev) g.w*=2/3;g.souple=false;}
 if (rule==='rescue') g.activate=()=>false;
 if (rule==='lance') g.energy=1;
 if (rule==='ascension') Object.defineProperty(g,'mult',{get(){return (1+Math.min(3,Math.floor(run.perfects/5)))*(this.fury?2:1);}});
 if (rule==='bouclier') {
   const reset=g.break.bind(g);
   g.break=()=>{if(g.energy>=.25 && g.streak>0) {g.energy-=.25;run.saves++;} else reset();};
 }
}
export function trial(cfg,record=null) {
 return {...cfg,record,saves:0,pot:0,perfects:0,health:4,bonus:0,trace:[],j:0,previous:null};
}
// Les primes sont attribuées au jugement, jamais par image de rendu.
export function bonus(g,run,kind,pf,offset=null,roll=false) {
 const r=run.rule;
 const pay=n=>{run.bonus+=n;g.score+=n;};
 if(kind==='charge') {if(r==='feu')g.activate();return;}
 if(kind==='fury') {if(r==='caisse'){pay(run.pot);run.pot=0;}return;}
 const hit=kind==='hit', perfect=hit&&pf;
 if (perfect) run.perfects++; else run.perfects=0;
 if(r==='quitte') {
   run.pot=perfect?run.pot+15:0;
   if(run.pot>=150){pay(run.pot*2);run.pot=0;}
 }
 if(r==='regulier'&&!roll) {
   if(hit&&run.previous!=null&&offset!=null&&Math.abs(offset-run.previous)<=.020) pay(30);
   run.previous=hit?offset:null;
 }
 if(r==='caisse') run.pot=hit?run.pot+10:0;
 if(r==='lance' && g.fury) g.energy=cut(g.energy+(perfect ? .065 : hit ? 0 : -.16),0,1);
 if(r==='survie'){
   if(!hit) run.health--;
   if(perfect&&run.perfects%12===0) run.health=Math.min(run.health+1,4);
   if(run.health<=0)run.lost=true;
 }
 if(r==='rescue'&&!hit && g.meter<.20 && g.energy>=.5){g.meter=Math.min(1,g.meter+.5);g.energy-=.5;run.saves++;}
 if(r==='rescue'&&g.meter<=0) run.lost=true;
 if(hit||kind==='miss'){
   run.j++;
   if(run.j%8===0) run.trace.push(Math.round(g.score));
 }
}
export function result(g,run) {
 return {score:Math.round(g.score),pass:!run.lost&&target(g,run.goal),lost:!!run.lost,
   pct:Math.round(g.acc*100),best:g.best,trace:run.trace,extra:run.bonus,saves:run.saves};
}
export function duel(a,b) {
 return Math.sign((+a.pass-+b.pass)||(+b.lost-+a.lost)||(a.score-b.score)||(a.pct-b.pct)||(a.best-b.best));
}
export function archive(save,key,entry,limit=60){
 const beats=!entry.lost&&(!save[key]||save[key].score<entry.score);
 if(beats) {
   delete save[key];
   save[key]={score:entry.score,trace:entry.trace.slice(0,512)};
   while(Object.keys(save).length>limit) delete save[Object.keys(save)[0]];
 }
 return beats;
}
export function feedback(g,r) {
 const base={survie:'♥ '+Math.max(0,r.health)+'/4',bouclier:'◇ '+r.saves,rescue:'✚ '+r.saves+' · '+Math.round(g.energy*100)+' %',ascension:'×'+g.mult,quitte:'+'+r.pot,caisse:'+'+r.pot,regulier:'+'+r.bonus};
 const progress={
   acc:Math.round(g.acc*100)+' / 85 %',
   no:say('Fautes ','Errors ')+(g.miss+(g.ghosts||0)+(g.drops||0)),
   stars:g.stars+' / 3 ♦',
   chain:g.best+' / '+Math.ceil(r.total*.25),
   clean:g.perfect+' / '+Math.ceil(r.total*.8),
   streak:g.streak+' / '+Math.min(20,r.total)
 };
 const i=r.trace.length-1, prev=r.record?.trace?.[i];
 let delta='';
 if(prev!=null)delta=(r.trace[i]>=prev?'+':'−')+Math.abs(r.trace[i]-prev);
 return [r.hot?(r.first?say('J2','P2'):say('J1','P1')):'',progress[r.goal],base[r.rule],delta].filter(Boolean).join('   ·   ');
}
