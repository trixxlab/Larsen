// Ouverture : le film pendant que la scène se prépare, puis les trois musiques du menu, tirées au hasard et enchaînées sans fin.
import { clamp } from './shared.js';
const url = f => (self.__img || (p => './' + p))('menu/' + f);
export function accueil({ $, sv, save, ici, menuLocal }) {
  // ─── musique du menu ─── ici() dit si l'écran courant la laisse jouer
  const el = new Audio(); el.preload = 'none'; el.volume = 0; let n = 0, v = 0, k = 0, essai = 0, t0 = 0, env = null; const N = [0, 0]; const pistes = [1, 2, 3], vol = () => 0.62 * (sv.men ?? 70) / 100 * sv.vol / 100;
  let derive=0,local=menuLocal, changer=0;
  const tire=()=>{
    const l=pistes.filter(x=>x!==n && x!==sv.der);
    n=l[Math.floor(Math.random()*l.length)]||1;sv.der=n;save();
    // À chaque piste, repartir de zéro même si la précédente était à plein volume.
    const tour=++changer;
    k=0; env=null; el.volume=v=0;
    if(!local){
      el.src='./audio/'+['cendres','proue','pleinphare'][n-1]+'-b.mp3';
      return;
    }
    el.src=url('menu-'+n+'.mp3');
    fetch(url('menu-'+n+'.bin')).then(r=>r.ok?r.arrayBuffer():null)
      .then(b=>{if(b && tour===changer)env=new Uint8Array(b)}).catch(()=>{});
  };
  const reprendre=()=>{essai=performance.now();el.play().catch(()=>{});};
  el.addEventListener('ended',()=>{
    if(!ici()||document.hidden){n=0;return;}
    tire(); reprendre();
  });
  // Un fichier de menu local peut être absent. Après une erreur de décodage, garder
  // les accompagnements déjà installés pour la session, sans boucle de tentatives.
  el.addEventListener('error',()=>{
    if(!local)return;
    local=false;tire();if(ici()&&!document.hidden)reprendre();
  });
  function tick(dt) {
    const cible=vol(), on=ici() && cible>.001 && !document.hidden;
    if(on && el.paused && performance.now()-essai>700){
      if(!n)tire();
      reprendre();
    }
    if(!on)k=clamp(k-dt/.40);
    else if(!el.paused && el.readyState>=2)k=clamp(k+dt/.78);
    if(!on&&k===0&&!el.paused)el.pause();
    // Raccord à pente nulle, même pendant le temps de préparation du lecteur.
    const fin=Number.isFinite(el.duration)?clamp((el.duration-el.currentTime)/.62):1;
    const u=Math.min(fin,k), f=u*u*(3-2*u);
    derive=cible===0?0:derive+(cible-derive)*(1-Math.exp(-dt*24));
    const w=derive*f;
    if(Math.abs(w-v)>.0005||(w===0&&v))el.volume=v=clamp(w);
  }
  // graves et aigus de la musique du menu à l'instant entendu (enveloppe préparée à 60 Hz) : ils poussent les enceintes
  function niveau() { if (!env || el.paused || k <= 0) return null; const i = Math.round(el.currentTime * 60) * 2; N[0] = (env[i] || 0) / 255 * k; N[1] = (env[i + 1] || 0) / 255 * k; return N; }
  // le groupe joue au tempo de ce que l'on entend : les trois musiques battent à 176. Rend l'avance du temps de scène.
  function avance(t, dt, S) { if (!env || el.paused || S.beats) return dt; const B = S.bpm, m = B < 124 ? 0.5 : 1, r = 176 * m / B, e = (el.currentTime - 0.06) * 176 / 60 * m - (t - S.t0) * B / 60; return dt * r + (((e % 1) + 1.5) % 1 - 0.5) * 60 / B * (1 - Math.exp(-dt * 3)); }
  // ─── film ─── avec le son si le navigateur l'accepte ; sinon muet, et le premier geste rend le son
  let fin = null; const f = $('film'), passe = () => { if (!fin) return; const g = fin; fin = null; f.pause(); $('intro').classList.remove('on'); $('intro').hidden = true; f.removeAttribute('src'); f.load(); g(); };
  function geste() { if (!fin) return false; if (f.muted && f.currentTime < 12 && !f.paused) { f.muted = false; f.volume = clamp(0.9 * sv.vol / 100); if (f.currentTime < 4) f.currentTime = 0; aide(); return true; } if (f.paused && !f.ended && performance.now() - t0 < 60000 && f.readyState > 1) { f.muted = false; f.play().then(aide).catch(passe); return true; } passe(); return true; }
  let dire = () => {}; const aide = () => dire(f.muted || f.paused);
  function film(textes) { return new Promise(async r => { fin = r; t0 = performance.now(); dire = m => { $('filmh').lastElementChild.textContent = m ? textes[0] : textes[1]; }; $('intro').hidden = false; $('intro').classList.add('on'); f.src = url('ouverture.mp4'); f.volume = clamp(0.9 * sv.vol / 100); f.onended = passe; f.onerror = passe; const garde = setTimeout(() => { if (f.readyState < 2) passe(); }, 9000); f.onplaying = () => { clearTimeout(garde); aide(); }; try { f.muted = false; await f.play(); } catch { f.muted = true; try { await f.play(); } catch { aide(); } } }); }
  $('intro').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); geste(); });
  return { loin: false, tick, niveau, avance, film, geste, passe, get enCours() { return !!fin; }, get el() { return el; }, coupe() { k = 0; el.volume=v=0; el.pause(); } };
}
