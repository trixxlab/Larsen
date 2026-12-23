// Ouverture : le film pendant que la scène se prépare, puis les trois musiques du menu, tirées au hasard et enchaînées sans fin.
import { clamp } from './shared.js';
const url = f => (self.__img || (p => './' + p))('menu/' + f);
export function accueil({ $, sv, save, ici }) {
  // ─── musique du menu ─── ici() dit si l'écran courant la laisse jouer
  const el = new Audio(); el.preload = 'none'; let n = 0, v = 0, k = 0, essai = 0, t0 = 0; const pistes = [1, 2, 3], vol = () => 0.62 * (sv.men ?? 70) / 100 * sv.vol / 100;
  const tire = () => { const l = pistes.filter(x => x !== n && x !== sv.der); n = l[Math.floor(Math.random() * l.length)] || 1; sv.der = n; save(); el.src = url(`menu-${n}.mp3`); }; el.addEventListener('ended', () => { tire(); el.play().catch(() => {}); });
  function tick(dt) { const on = ici() && vol() > 0.001 && !document.hidden; k = clamp(k + (on ? dt / 1.1 : -dt / 0.45)); if (on && el.paused && performance.now() - essai > 700) { essai = performance.now(); if (!n) tire(); el.play().catch(() => {}); } if (!on && k <= 0 && !el.paused) el.pause(); const w = vol() * k * k; if (Math.abs(w - v) > 0.002 || (w === 0 && v)) el.volume = v = clamp(w); }
  // ─── film ─── avec le son si le navigateur l'accepte ; sinon muet, et le premier geste rend le son
  let fin = null; const f = $('film'), passe = () => { if (!fin) return; const g = fin; fin = null; f.pause(); $('intro').classList.remove('on'); $('intro').hidden = true; f.removeAttribute('src'); f.load(); g(); };
  function geste() { if (!fin) return false; if (f.muted && f.currentTime < 12 && !f.paused) { f.muted = false; f.volume = clamp(0.9 * sv.vol / 100); if (f.currentTime < 4) f.currentTime = 0; aide(); return true; } if (f.paused && !f.ended && performance.now() - t0 < 60000 && f.readyState > 1) { f.muted = false; f.play().then(aide).catch(passe); return true; } passe(); return true; }
  let dire = () => {}; const aide = () => dire(f.muted || f.paused);
  function film(textes) { return new Promise(async r => { fin = r; t0 = performance.now(); dire = m => { $('filmh').lastElementChild.textContent = m ? textes[0] : textes[1]; }; $('intro').hidden = false; $('intro').classList.add('on'); f.src = url('ouverture.mp4'); f.volume = clamp(0.9 * sv.vol / 100); f.onended = passe; f.onerror = passe; const garde = setTimeout(() => { if (f.readyState < 2) passe(); }, 9000); f.onplaying = () => { clearTimeout(garde); aide(); }; try { f.muted = false; await f.play(); } catch { f.muted = true; try { await f.play(); } catch { aide(); } } }); }
  $('intro').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); geste(); });
  return { tick, film, geste, passe, get enCours() { return !!fin; }, get el() { return el; }, coupe() { k = 0; el.pause(); } };
}
