import { say as s, stretch, attacks } from './club.js';
import { median, offsets, riff } from './reprise.js';
const toPct=x=>Math.round(x*100);
const mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const within=(v,l,h)=>Math.max(l,Math.min(v,h));
const stamp=(song,d,gm)=>[song.id,d,+gm].join(':');
export function trim(span,field,delta,song,notes) {
 const next={a:span.a,z:span.z}, min=Math.min(1.25,song.dur);
 const n=span[field]+delta*60/(song.bpm||120);
 if(field==='a')next.a=within(n,0,next.z-min);
 else next.z=within(n,next.a+min,song.dur);
 return notes.some(n=>n.t>=next.a && n.t<next.z)?next:null;
}
export function localSpan(t,song,notes) {
 const closest=notes.reduce((a,n)=>Math.abs(n.t-t)<Math.abs(a.t-t)?n:a,notes[0]);
 return {a:Math.max(0,(closest?.t??t)-6),z:Math.min(song.dur,(closest?.t??t)+6)};
}
export function evolve(session,g,accelerate){
 const acc=g.acc,p=toPct(acc),me=session;
 const win=acc+1e-8>=me.goal && g.log.length>0;
 me.consecutive=win?me.consecutive+1:0;
 me.n++;
 me.best=Math.max(me.best||0,p);
 me.start??=p;
 const values=offsets(g.log,me.rate);
 me.lastLog=g.log;
 me.history.push({p,rate:me.rate,miss:g.miss,dev:values.length?Math.round(median(values)):null});
 if(me.history.length>12)me.history.shift();
 const stop=(me.count>0 && me.n>=me.count)||(me.count===-1 && me.consecutive>=2);
 let rate=me.rate;
 if(!stop && accelerate && win && rate<1)rate=Math.round(rate*10+1)/10;
 if(!stop && me.ease && acc<me.goal-.15 && rate>.5) rate=Math.round(rate*10-1)/10;
 return {stop,rate,win,p};
}
export function weakest(history,song,notes){
 const weak=riff(history,song.dur,8);
 if(weak)return weak;
 const miss=history.find(x=>x[1]===0);
 return miss?localSpan(miss[0],song,notes):null;
}
export function trainer({$,sv,save,read,onSpan,show,back,replay}){
 const prefs=sv.train ||= {goal:.9,count:0,demonstrate:false,ease:false};
 const stash=sv.marks ||= {};
 const label=(id,fr,en)=>$(id).textContent=s(fr,en);
 label('rtoggle','Entraîneur','Coach');
 label('fromPause','Répéter ici','Practice here');
 label('endRep','Bilan de séance','Session report');
 $('train').innerHTML=`
 <div id="trange"></div>
 <div class="cb-list">
  <button id="sLeft">${s('Début','Start')} −</button><button id="sRight">${s('Début','Start')} +</button>
  <button id="zLeft">${s('Fin','End')} −</button><button id="zRight">${s('Fin','End')} +</button>
 </div>
 <div class="cb-list">
  <button id="hotSpan">${s('Pic de densité','Peak density')}</button>
  <button id="markSave">${s('Garder','Save loop')}</button>
  <button id="markRecall">${s('Retrouver','Load loop')}</button>
 </div>
 <p id="markInfo" role="status"></p>
 <div class="cb-list" id="trgoal">${[75,85,90,95,100].map(n=>`<button data-q="${n}">${n} %</button>`).join('')}</div>
 <div class="cb-list" id="trcount">${[[0,'∞'],[3,'× 3'],[5,'× 5'],[-1,s('2 réussites de suite','2 wins in a row')]].map(([n,label])=>`<button data-q="${n}">${label}</button>`).join('')}</div>
 <label class="ck"><input id="trslow" type="checkbox">${s('Ralentir si je suis à plus de 15 points sous la cible','Slow down if I fall over 15 points short')}</label>
 <label class="ck"><input id="trdemo" type="checkbox">${s('Montrer le passage avant mon premier essai','Show the passage before my first try')}</label>
 <button id="trgo" class="big">${s('Démarrer la séance','Begin session')}</button>`;
 $('trainingEnd').innerHTML=`<h2>${s('Bilan de séance','Session report')}</h2><p id="trsummary"></p><div id="trlog"></div>
  <button id="trrepair" class="big">${s('Isoler les erreurs','Isolate errors')}</button>
  <button id="trretry">${s('Une autre séance','Another session')}</button>
  <button id="trback">${s('Au programme','Song list')}</button>`;
 const key=()=>{const {song,diff,gm}=read();return stamp(song,diff,gm);};
 const repaint=()=>{
   const {span,notes}=read(), id=key(), m=stash[id];
   $('trange').textContent=mm(span.a)+' – '+mm(span.z)+' · '+s('1 temps par pas · objectif ','one beat per step · target ')+toPct(prefs.goal)+' %';
   $('markRecall').disabled=!m;
   $('markInfo').textContent=m?s('Boucle gardée · ','Saved loop · ')+mm(m.a)+' – '+mm(m.z):'';
   $('trslow').checked=prefs.ease;
   $('trdemo').checked=prefs.demonstrate;
   for (const b of $('trgoal').children)b.setAttribute('aria-pressed',+b.dataset.q===toPct(prefs.goal));
   for (const b of $('trcount').children)b.setAttribute('aria-pressed',+b.dataset.q===prefs.count);
   $('rup').parentElement.lastChild.textContent=s(' Accélérer à partir de ',' Speed up at ')+toPct(prefs.goal)+' %';
   const none=!notes.some(n=>n.t>=span.a&&n.t<span.z);
   $('rgo').disabled=$('trgo').disabled=none;
 };
 $('rtoggle').onclick=()=>{
   $('train').hidden=!$('train').hidden;
   $('rtoggle').setAttribute('aria-expanded',!$('train').hidden);
   repaint();
   if(!$('train').hidden)$('train').scrollIntoView({block:'nearest'});
 };
 for(const [id,field,delta] of [['sLeft','a',-1],['sRight','a',1],['zLeft','z',-1],['zRight','z',1]])$(id).onclick=()=>{
   const {span,notes,song}=read(), n=trim(span,field,delta,song,notes);
   if(n)onSpan(n);else $('markInfo').textContent=s('Garde une attaque dans la boucle.','Keep an attack inside the loop.');
 };
 $('hotSpan').onclick=()=>{const {song,notes}=read();onSpan(stretch(attacks(notes),song,'rush'));};
 $('markSave').onclick=()=>{
   const id=key(),{span}=read();delete stash[id]; stash[id]={a:span.a,z:span.z};
   while(Object.keys(stash).length>48)delete stash[Object.keys(stash)[0]];
   save();repaint();
 };
 $('markRecall').onclick=()=>{
   const m=stash[key()],{song,notes}=read();
   if(m&&m.z<=song.dur&&notes.some(n=>n.t>=m.a&&n.t<m.z))onSpan(m);
   else $('markInfo').textContent=s('Boucle incompatible avec cette version.','The chart has changed.');
 };
 for(const [id,field] of [['trgoal','goal'],['trcount','count']])$(id).onclick=e=>{
   const b=e.target.closest('button[data-q]');if(!b)return;
   prefs[field]=+b.dataset.q/(field==='goal'?100:1);save();repaint();
 };
 $('trdemo').onchange=e=>{prefs.demonstrate=e.target.checked;save();};
 $('trslow').onchange=e=>{prefs.ease=e.target.checked;save();};
 $('trgo').onclick=()=>$('rgo').click();
 $('trback').onclick=back;
 function finish(me,g){
   const {song,notes}=read(), h=me.history;
   const weak=weakest(me.lastLog||g.log,song,notes);
   $('trsummary').textContent=[song.title,mm(me.a)+' – '+mm(me.z),s('Essais ','Attempts ')+me.n,s('Record ','Best ')+me.best+' %',s('Cible ','Goal ')+toPct(me.goal)+' %'].join(' · ');
   $('trlog').innerHTML=h.map((x,i)=>`<p><b>#${me.n-h.length+i+1} · ${toPct(x.rate)} %</b>  ${x.p} % · ${x.miss} ${s('ratés','misses')} · ${x.dev===null?'—':(x.dev>0?'+':'')+x.dev+' ms'}</p>`).join('');
   $('trrepair').hidden=!weak;
   $('trrepair').onclick=()=>replay(weak);
   $('trretry').onclick=()=>replay({a:me.a,z:me.z});
   show('trainingEnd');
   (weak?$('trrepair'):$('trretry')).focus();
 }
 function config(){return {...prefs,demo:!!prefs.demonstrate,consecutive:0,history:[]};}
 return {repaint,config,finish};
}
