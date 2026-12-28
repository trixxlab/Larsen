import { say as s, FORMS, RIFFS, POLICIES, GOALS, INFO, CAREER, arrange, identify, attacks, result, duel, archive } from './club.js';

const mm = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const button = (id,name,on=false,disabled=false) =>
  `<button data-id="${id}" aria-pressed="${on}" ${disabled?'disabled':''}>${name}</button>`;
const menu = (field,names,choice) =>
  `<div class="cb-list" data-field="${field}">${Object.entries(names).map(([id,name])=>button(id,name,choice===id)).join('')}</div>`;
const score = n=>Math.round(n).toLocaleString();
const dot = (a,b) => a+' · '+b;
const keyOf = (song,d,l,h) => [song.id,d,l,h].join(':');
export function clubUI({$,show,save,sv,go,leave,read}) {
 const storage = sv.clubs ||= {stage:{},records:{}};
 const prefs = sv.clubPick ||= {form:'rush',riff:'original',rule:'libre',goal:'acc'};
 let tab='tour', step=0, cfg, data, key, prepared;
 const mission=()=>tab==='tour'?CAREER[step]:prefs;
 const setName=(id,fr,en)=>$(id).textContent=s(fr,en);
 setName('clubButton','Club','Club');
 $('clubButton').title=s('Carrière, deux à tour de rôle et parties sur mesure','Career, pass and play, and custom games');
 $('club').innerHTML=`<div class="cb-body">
 <header><button id="clubBack" class="ico" aria-label="${s('Retour','Back')}"><svg viewBox="0 0 24 24"><path d="M15 4L7 12L15 20"/></svg></button>
 <h2>Club</h2><strong id="clubSong"></strong></header>
 <div id="clubMode"></div>
 <div class="cb-area"><div id="clubChoices"></div>
 <section class="cb-card">
   <h3 id="clubMission"></h3>
   <div id="clubInfo"></div>
   <div id="clubRange"></div><b id="clubRecord"></b>
   <button id="clubGo" class="big"></button>
   <p>${s('Les records du Club sont séparés du concert classique. Les défis du programme sont suspendus.','Club scores are separate. Regular concert challenges are off.')}</p>
 </section></div></div>`;
 $('clubEnd').innerHTML=`<div class="cb-result"><h2 id="clubTitle"></h2><p id="clubDetail"></p><strong id="clubScore"></strong>
 <p id="clubStats"></p><p id="clubGoal"></p>
 <button class="big" id="clubNext"></button><button id="clubAgain">${s('Rejouer','Replay')}</button>
 <button id="clubHome">${s('Retour au Club','Back to Club')}</button></div>`;
 function catalogue() {
   data=read();
   key=keyOf(data.song,data.diff,data.lanes,identify(data.notes));
 }
 const stage=()=>storage.stage[key]||0;
 function draw() {
   const select=mission();
   $('clubSong').textContent=dot(data.song.title,data.difficulty)+' · '+data.lanes+' '+s('cordes','lanes');
   $('clubMode').innerHTML=menu('tab',{tour:s('Carrière','Career'),free:s('Sur mesure','Custom'),hot:s('À tour de rôle','Pass and play')},tab);
   if(tab==='tour') {
     $('clubChoices').innerHTML=`<p>${s('Gagne chaque épreuve pour ouvrir la suivante sur ce morceau et ce niveau.','Clear each stage to unlock the next one for this track and difficulty.')}</p>
     <div class="cb-steps" data-field="stage">${CAREER.map((c,i)=>button(i,
        `<b>${i<stage()?'✓':i>stage()?'◇':'▶'} ${String(i+1).padStart(2,'0')}</b> ${RIFFS[c.riff]}<small>${POLICIES[c.rule]} · ${FORMS[c.form]}</small>`,i===step,i>stage())).join('')}</div>`;
   } else {
     const choices=[
       ['form',s('Passage','Section'),FORMS],['riff',s('Partition','Chart'),RIFFS],
       ['rule',s('Règle','Rule'),POLICIES],['goal',s('Objectif','Goal'),GOALS]
     ];
     $('clubChoices').innerHTML=(tab==='hot'?`<p>${s('Deux personnes, un instrument. Objectif rempli, survie, points, précision puis série départagent les deux prises.','Two players, one instrument. Goal, survival, score, accuracy and streak decide the winner, in that order.')}</p>`:'')+
       choices.map(([field,name,list])=>'<h3>'+name+'</h3>'+menu(field,list,select[field])).join('');
   }
   const {form,riff,rule,goal}=select;
   const version=arrange(data.notes,data.song,data.lanes,form,riff);
   const id=[key,form,riff,rule,goal].join('/');
   const record=storage.records[id];
   const total=data.lanes===5?attacks(version.notes).length:version.notes.length;
   cfg={...select,id,key,lanes:data.lanes,total,version,hot:tab==='hot',record};
   $('clubMission').textContent=GOALS[goal];
   $('clubInfo').innerHTML=[[FORMS,form],[RIFFS,riff],[POLICIES,rule]].map(([labels,i])=>`<p><b>${labels[i]}</b> ${INFO[i]}</p>`).join('');
   $('clubRange').textContent=`${mm(version.a)} – ${mm(version.z)}   ·   ${total} ${s('gestes','hits')}`;
   $('clubRecord').textContent=record?dot(s('Record','Best'),score(record.score))+' · '+s('Écart tous les huit gestes','Split every eight hits'):'';
   $('clubGo').disabled=!version.notes.length;
   $('clubGo').textContent=!version.notes.length?s('Partition vide','Empty chart'):tab==='hot'?s('Joueur 1','Player 1'):tab==='tour'?s('Épreuve ','Stage ')+(step+1):s('Monter sur scène','Take the stage');
   prepared=true;
 }
 function open(reset=false){
   const last=key;
   catalogue();
   if(last!==key || reset) step=Math.min(stage(),CAREER.length-1);
   draw();show('club');$('club').scrollTop=0;
 }
 $('clubBack').onclick=leave;
 $('club').onclick=e=>{
   const b=e.target.closest('button[data-id]'); if(!b||b.disabled)return;
   const field=b.parentNode.dataset.field,id=b.dataset.id;
   if(field==='tab')tab=id;
   else if(field==='stage')step=+id;
   else {prefs[field]=id;save();}
   draw();
   $('club').querySelector(`[data-field="${field}"] button[data-id="${id}"]`)?.focus({preventScroll:true});
 };
 $('clubGo').onclick=()=>{if(prepared&&!$('clubGo').disabled)go(cfg);};
 function finish(g,r) {
   const row=result(g,r);
   const more=r.i!=null&&r.i<CAREER.length-1&&row.pass;
   const first=r.first, verdict=first?duel(first,row):0;
   const title=first?(verdict===0?s('Égalité','Draw'):(s('Victoire J','Player ')+(verdict>0?1:2)+(s('',' wins')))):row.lost?s('Sortie de scène','Knocked out'):row.pass?s('Objectif atteint','Goal met'):s('Objectif manqué','Missed target');
   const improved=archive(storage.records,r.id,row);
   if(row.pass&&r.i!=null) {
     storage.stage[r.key]=Math.max(storage.stage[r.key]||0,r.i+1);
   }
   save();
   $('clubTitle').textContent=title;
   $('clubDetail').textContent=dot(data.song.title,RIFFS[r.riff])+' · '+POLICIES[r.rule];
   $('clubScore').textContent=(first?s('J1  ','P1  ')+score(first.score)+s('  /  J2  ','  /  P2  '):r.hot?s('J1  ','P1  '):'')+score(row.score);
   $('clubStats').textContent= [row.pct+' %', s('Série ','Streak ')+row.best,
       g.perfect+' '+s('parfaits','perfect'),g.miss+' '+s('ratés','missed'),
       row.extra?'+'+score(row.extra)+' bonus':'', row.saves?'×'+row.saves+' '+s('sauvetages','saves'):''].filter(Boolean).join('  ·  ');
   const done=r.i===CAREER.length-1&&row.pass;
   $('clubGoal').textContent=[(row.pass?'✓ ':'✕ ')+GOALS[r.goal],improved?s('Record du Club','Club record'):'',
       done?s('Carrière complète sur ce titre !','Career complete on this track!'):''].filter(Boolean).join(' · ');
   const next=$('clubNext');
   next.hidden=!more&&(!r.hot||!!first);
   next.textContent=r.hot?s('Au tour du joueur 2','Player 2’s turn'):s('Épreuve suivante','Next stage');
   next.onclick=()=>{
     if(r.hot)go({...cfg,first:row,record:row});
     else {step=r.i+1;open();}
   };
   $('clubAgain').hidden=r.hot&&!first;
   $('clubAgain').onclick=()=>go({...cfg,record:storage.records[cfg.id]});
   $('clubHome').onclick=()=>open();
   show('clubEnd');$('clubEnd').scrollTop=0;
   (next.hidden?$('clubAgain'):next).focus({preventScroll:true});
 }
 return {open,finish,
   refresh(){if(prepared&&data.lanes!==read().lanes){open(true);}}
 };
}
