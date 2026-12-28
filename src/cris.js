import { pan } from './regie.js';
import { tape } from './bruitages.js';
// Le cri de chaque guitariste : lancé quand la Fureur part, et quand on le choisit dans la loge. Tout est fabriqué ici, aucun enregistrement.
const courbe = (p, L, t) => { p.setValueAtTime(L[0][1], t + L[0][0]); for (const [x, v] of L.slice(1)) p.exponentialRampToValueAtTime(Math.max(1e-4, v), t + x); };
let bruit = null; const souffle = c => { if (bruit?.sampleRate === c.sampleRate) return bruit; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) d[i] = ((s = (s * 16807) % 2147483647) / 1073741824 - 1); return (bruit = b); };
const sature = (c, k) => { const w = c.createWaveShaper(), n = 1024, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = Math.tanh((i / (n - 1) * 2 - 1) * k); w.curve = a; w.oversample = '2x'; return w; };
// voix : une source riche passée dans des résonances (formants), comme une gorge
function voix(c, out, t, { ton, vol, formants, vib = 0, vf = 6, type = 'sawtooth', dist = 0, grain = 0, air = 0 }) {
  const z = ton.at(-1)[0], o = c.createOscillator(), g = c.createGain(), m = c.createGain(), fin = c.createGain(); o.type = type; courbe(o.frequency, ton, t); g.gain.value = 0; courbe(g.gain, [[0, 1e-4], ...vol], t); let src = o; o.start(t); o.stop(t + z + 0.05);
  if (vib) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = vf; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(vib, t + z * 0.45); l.connect(q); q.connect(o.detune); l.start(t); l.stop(t + z); }
  if (grain) { const l = c.createOscillator(), q = c.createGain(), a = c.createGain(); l.type = 'square'; courbe(l.frequency, [[0, grain], [z, grain * 0.7]], t); q.gain.value = 0.45; a.gain.value = 0.55; l.connect(q); q.connect(a.gain); src.connect(a); src = a; l.start(t); l.stop(t + z); }
  if (air) { const n = c.createBufferSource(), a = c.createGain(); n.buffer = souffle(c); a.gain.value = air; n.connect(a); a.connect(m); n.start(t); n.stop(t + z); }
  src.connect(m); for (const [f, q, a] of formants) { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.Q.value = q; if (Array.isArray(f)) courbe(b.frequency, f, t); else b.frequency.value = f; k.gain.value = a; m.connect(b); b.connect(k); k.connect(fin); }
  if (dist) { const w = sature(c, dist); fin.connect(w); w.connect(g); } else fin.connect(g); g.connect(out);
}
const cloche = (c, out, t, f, d, v) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; courbe(g.gain, [[0, v], [d, 1e-4]], t); o.connect(g); g.connect(out); o.start(t); o.stop(t + d); };
const choc = (c, out, t, f, q, d, v) => { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = souffle(c); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; courbe(g.gain, [[0, v], [d, 1e-4]], t); n.connect(b); b.connect(g); g.connect(out); n.start(t); n.stop(t + d); };
const CRIS = {
  // co-co-ri-cooo
  coq(c, o, t) { const F = [[1150, 5, 1.5], [2500, 7, 1.3], [3900, 8, 0.6]], S = (a, ton, d, k = 1) => voix(c, o, t + a, { ton, vol: [[0.025, 0.85 * k], [d * 0.7, 0.7 * k], [d, 1e-4]], formants: F, vib: 35, vf: 13, dist: 2.4, air: 0.06 }); S(0, [[0, 430], [0.05, 590], [0.13, 520]], 0.13); S(0.17, [[0, 500], [0.05, 690], [0.14, 610]], 0.14); S(0.35, [[0, 720], [0.06, 960], [0.19, 900]], 0.19); S(0.56, [[0, 820], [0.10, 1080], [0.42, 990], [0.70, 760], [0.98, 420]], 0.98, 1.05); },
  // clac, ressort, ding
  grillepain(c, o, t) { choc(c, o, t, 1800, 1.4, 0.06, 1.2); choc(c, o, t + 0.05, 420, 2, 0.12, 1.4); const s = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), q = c.createGain(); s.type = 'triangle'; courbe(s.frequency, [[0, 260], [0.42, 118]], t + 0.05); l.frequency.value = 27; q.gain.value = 60; l.connect(q); q.connect(s.frequency); courbe(g.gain, [[0, 0.42], [0.42, 1e-4]], t + 0.05); s.connect(g); g.connect(o); s.start(t + 0.05); l.start(t + 0.05); s.stop(t + 0.5); l.stop(t + 0.5); for (const [f, d, v] of [[2093, 1.5, 0.42], [4218, 0.9, 0.20], [6340, 0.5, 0.12], [2101, 1.3, 0.25]]) cloche(c, o, t + 0.40, f, d, v); },
  // l'appareil auditif part en larsen
  papy(c, o, t) { const w = sature(c, 2.2), g = c.createGain(); courbe(g.gain, [[0, 1e-3], [0.35, 0.10], [0.67, 0.19], [0.87, 0.145], [1.23, 1e-4]], t); w.connect(g); g.connect(o); for (const [f, k] of [[1, 1], [2.01, 0.35], [2.99, 0.18]]) { const s = c.createOscillator(), a = c.createGain(), l = c.createOscillator(), q = c.createGain(); courbe(s.frequency, [[0, 640 * f], [0.32, 1180 * f], [0.70, 1420 * f], [1.45, 1390 * f]], t); a.gain.value = k; l.frequency.value = 7.5; q.gain.value = 16; l.connect(q); q.connect(s.detune); s.connect(a); a.connect(w); s.start(t); l.start(t); s.stop(t + 1.5); l.stop(t + 1.5); } voix(c, o, t + 0.95, { ton: [[0, 150], [0.12, 205], [0.34, 250]], vol: [[0.03, 0.9], [0.22, 0.7], [0.34, 1e-4]], formants: [[[[0, 420], [0.3, 520]], 5, 1.6], [[[0, 1500], [0.3, 2000]], 8, 1.1], [2700, 9, 0.6]], dist: 1.6, air: 0.1 }); },
  // vocalise de diva
  pieuvra(c, o, t) { const F = [[850, 6, 1.5], [1250, 8, 1.1], [2850, 9, 1.0], [3500, 10, 0.5]]; voix(c, o, t, { ton: [[0, 440], [0.09, 523], [0.34, 523], [0.42, 659], [0.62, 659], [0.72, 1047], [1.55, 1047], [1.75, 880]], vol: [[0.06, 0.55], [0.6, 0.6], [0.8, 0.85], [1.4, 0.8], [1.75, 1e-4]], formants: F, vib: 62, vf: 6.1, air: 0.02 }); for (const [a, f] of [[0.80, 1568], [0.95, 2093]]) voix(c, o, t + a, { ton: [[0, f], [0.7, f]], vol: [[0.2, 0.12], [0.7, 1e-4]], formants: [[1600, 3, 1], [3000, 5, 0.8]], vib: 50, vf: 5.6 }); },
  // rugissement
  brushing(c, o, t) { voix(c, o, t, { ton: [[0, 92], [0.18, 168], [0.55, 142], [1.25, 64]], vol: [[0.07, 0.95], [0.6, 0.9], [1.25, 1e-4]], formants: [[[[0, 420], [0.25, 760], [1.2, 380]], 3, 1.7], [[[0, 1050], [0.25, 1350], [1.2, 900]], 4, 1.2], [2500, 4, 0.5]], grain: 31, dist: 3.2, air: 0.14 }); const s = c.createOscillator(), g = c.createGain(); courbe(s.frequency, [[0, 70], [1.1, 38]], t); courbe(g.gain, [[0, 1e-3], [0.1, 0.5], [1.1, 1e-4]], t); s.connect(g); g.connect(o); s.start(t); s.stop(t + 1.15); },
  // Vesper referme son masque de métal avant un chuchotement de scène.
  vesper(c,o,t){
    choc(c,o,t,925,2,.084,.93);
    for(const [f,v] of [[612,.18],[1514,.088],[3190,.045]])cloche(c,o,t+.016,f,.38,v);
    voix(c,o,t+.088,{ton:[[0,143],[.16,187],[.31,160],[.82,94]],vol:[[.036,.36],[.18,.88],[.29,.21],[.38,.67],[.82,.0001]],
      formants:[[[[0,520],[.45,860],[.82,390]],3,1.52],[1680,3.8,1.15], [2850,5,.53]],air:.42,dist:1.75,grain:36});
  },
  // Ivoire. Ailes puis deux appels rauques de corbeau aux formants mobiles.
  ivoire(c,o,t){
    for(const [a,f,k] of [[0,481,.89],[.4,410,.73]]){
      choc(c,o,t+a,930,1.7,.19,.56);
      voix(c,o,t+a+.026,{ton:[[0,f*.78],[.083,f],[.19,f*.89],[.36,f*.45]],vol:[[.028,k],[.09,k*.76],[.24,k*.62],[.36,.0001]],
        formants:[[[[0,1270],[.22,847]],3.4,1.46],[2030,4,.86],[3450,6,.47]],vib:37,vf:15,grain:51,air:.16,dist:2.1});
    }
  },
  // Magne. Impact de forge avec double résonance légèrement battante, souffle grave sous le casque.
  magne(c,o,t){
    choc(c,o,t,1080,.85,.132,1.04);
    choc(c,o,t+.024,3970,3,.18,.51);
    for(const [f,v,d] of [[161,.32,.5],[497,.156,.9],[504,.138,.72],[1351,.072,.46],[2150,.052,.28]])cloche(c,o,t,f,d,v);
    voix(c,o,t+.073,{ton:[[0,76],[.08,101],[.32,137],[.73,67]],vol:[[.08,.94],[.26,.83],[.58,.72],[.73,.0001]],
      formants:[[[[0,377],[.25,583],[.71,291]],3.4,1.62],[980,4,1.05],[2400,4,.61]],grain:26,air:.12,dist:2.75});
  }
};
// Détails de jeu de scène superposés aux signatures de la première troupe.
function gestes(c,o,id,t) {
  switch(id) {
    case 'coq':
      // Plumes au départ, puis battement d'aile sur la fin du cri.
      for(const dt of [0,.084,.98,1.13]){
        choc(c,o,t+dt,625,1.34,.17,.48);
        choc(c,o,t+dt+.022,2900,1.14,.093,.24);
      }
      break;
    case 'grillepain':
      // Loquet du chariot et deux rebonds du pain éjecté.
      choc(c,o,t+.027,690,2.4,.05,.79);
      for(const [a,v] of [[.67,.66],[.82,.36]]){
        choc(c,o,t+a,650,2.1,.109,v);
        choc(c,o,t+a+.018,2850,2.8,.048,v*.65);
      }
      break;
    case 'papy':
      // Interrupteur de l'aide auditive avant et après le sifflement.
      for(const dt of [0,1.235]){
        choc(c,o,t+dt,1220,1.7,.051,.63);
        choc(c,o,t+dt+.017,3330,1.6,.035,.23);
      }
      break;
    case 'pieuvra':
      // Ventouses dans les deux canaux.
      for(const [a,f,az] of [[.025,316,-.54],[.134,396,.45],[.243,264,-.17],[.68,311,.5],[1.21,382,-.45]]){
        const p=pan(c,o,az);
        tape(c,p,t+a,f,f*2.9,.088,.166,'sine',.009);
        choc(c,p,t+a+.019,970,3,.043,.21);
      }
      break;
    case 'brushing':
      for(const [a,az] of [[.014,-.31],[.218,.29]]){
        const p=pan(c,o,az);
        tape(c,p,t+a,146,52,.37,.31,'triangle');
        choc(c,p,t+a,389,.66,.24,.62);
        choc(c,p,t+a+.025,3190,2.1,.076,.24);
      }
      break;
  }
}


export const crie = id => Object.hasOwn(CRIS,id);
export function cri(ctx, out, id, vol = 1, t = ctx.currentTime + 0.02) { const f = CRIS[id]; if (!crie(id)) return false; const g = ctx.createGain(), l = ctx.createDynamicsCompressor(); g.gain.value = vol; l.threshold.value = -10; l.ratio.value = 6; l.attack.value = 0.003; l.release.value = 0.12; g.connect(l); l.connect(out); f(ctx, g, t); gestes(ctx,g,id,t); return true; }
