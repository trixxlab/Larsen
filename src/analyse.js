import {refine, generation, protectedSet, lockProfile} from './precision.js';
import { channels, finale } from './relecture.js';
// Écoute d'un fichier du joueur. listen() repère la guitare, le tempo, la batterie et les parties du morceau ;
// arrange() en tire la partition de chaque difficulté. Tout se passe sur l'appareil.
import { infer, blend, edition } from './adaptateur.js';
import { tr } from './i18n.js';
import { gain, rest, FPS, HOP, PB } from './ears.js'; import { Chunk, split, ZONES } from './chunk.js'; import { align, shift } from './charts.js'; import { stretch } from './stretch.js'; import { melody } from './melody.js'; import { revoir } from './reprises.js'; import { thin, rolls } from './jouable.js'; import { lows, find, title } from './moments.js';
// VERSION : l'augmenter fait réécouter toute la bibliothèque des joueurs. Les poids de la 3.0 ne l'ont pas changée : les partitions déjà écrites restent.
export const VERSION = 8; const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ─── 1. mesures brutes, réparties sur les cœurs disponibles ───
let make = null; export const workers = f => { make = f; }; export const carte = { on: false }; // carte graphique pour le réseau d'écoute
class Remote {
  constructor(w) { this.w = w; }
  ask(m, tr, onP, wait = 20000) {
    return new Promise((ok, ko) => {
      const w = this.w;
      const finish = (end, value) => {
        clearTimeout(this.timeout); w.onmessage = w.onerror = w.onmessageerror = this.abort = null;
        end(value);
      };
      this.abort = () => finish(ko, new Error('ouvrier arrêté'));
      const reset = ms => {
        clearTimeout(this.timeout); this.timeout = setTimeout(() => finish(ko, new Error('ouvrier muet')), ms);
      };
      reset(wait);
      w.onmessage = ({ data: d }) => {
        if (d.k === 'p') { reset(60000); return onP?.(d.p, d.s); }
        if (d.k === 'ok') finish(ok, d.r); else finish(ko, new Error(d.e));
      };
      w.onerror = w.onmessageerror = e => finish(ko, new Error(e.message || 'ouvrier refusé'));
      try { w.postMessage(m, tr); } catch (e) { finish(ko, e); }
    });
  }
  close() { this.abort?.(); this.w.terminate(); }
}
// étirement du son, à côté du jeu quand c'est possible
export async function slower(ch, rate, sr) { if (make) { let w; try { const c = ch.map(x => x.slice()); w = new Remote(make()); return await w.ask({ k: 'st', ch: c, rate, sr }, c.map(x => x.buffer), null, 90000); } catch (e) { console.warn('étirement sur place :', e.message); } finally { w?.close(); } } return stretch(ch, rate, sr); }
const STEP = ['Écoute du morceau…', 'Repérage de la guitare…', 'Écoute des hauteurs…'];
export async function features(L, R, onP = () => {}, cores = 1, light = false, compare = false) {
  const g = gain(L, R), all = Math.floor(L.length / HOP), E = { F: all, on: new Float32Array(all), hold: new Float32Array(all), chord: new Float32Array(all), flux: ZONES.map(() => new Float32Array(all)), nrg: new Float32Array(all), extra:light ? [] : Array.from({length:6},()=>new Float32Array(all)) };
  const put = (c, r) => { for (const k of ['on', 'hold', 'chord', 'nrg']) E[k].set(r[k], c.from); r.flux.forEach((f, i) => E.flux[i].set(f, c.from)); r.extra?.forEach((f,i)=>E.extra[i].set(f,c.from)); };
  // une image sur deux ouvriers : la même analyse qu'en une fois, au bit près
  const gang = []; let parts = null; if (make && cores > 1 && all > 6000) try {
    parts = split(L, R, cores); const pr = parts.map(() => [0, 0]), say = () => { let p = 0, s = 2; for (const x of pr) { p += x[0] / pr.length; s = Math.min(s, x[1]); } onP(p * 0.94, STEP[s]); };
    const got = await Promise.all(parts.map((c, i) => { const w = new Remote(make()); gang.push(w); const l = L.slice(c.s0, c.s1), r = R.slice(c.s0, c.s1); return w.ask({ k: 'go', L: l, R: r, g, off: c.off, from: c.from, to: c.to, all, light, gpu: carte.on }, [l.buffer, r.buffer], (p, s) => { pr[i] = [p, s]; say(); }); })); got.forEach((r, i) => put(parts[i], r));
  } catch (e) { console.warn('écoute sur un seul cœur :', e.message); for (const w of gang) w.close(); gang.length = 0; }
  if (!gang.length) { parts = split(L, R, 1); const c = new Chunk({ L, R, g, off: 0, from: 0, to: all, all, light, gpu: carte.on }); put(parts[0] = { from: 0, to: all }, await c.listen((p, s) => onP(p * 0.94, STEP[s]))); gang.push(c); }
  try {
    if (light) return E;
    onP(.95, 'Analyse des attaques rapides…'); await rest();
    const alternate=compare?{...E,extra:undefined}:null;
    const adapt=await infer(E);
    if(compare)E.proof={base:E.on,adapt,stereo:E.extra};
    Object.assign(E,blend(E,adapt));
    delete E.extra; E.adapted=true;
    onP(.98, 'Écriture de la partition…'); await rest();
    const empreintes=async part=>{
      part.fallback=secours(part);
      const pk=peaks(part.on,.12,4),pr=new Array(pk.length);
      const win=pk.map(([t],i)=>{
        const a=clamp(Math.round(t*FPS+2),0,all-3);
        const z=Math.round((pk[i+1]?.[0]??1e9)*FPS);
        return [a,Math.min(all,Math.max(a+3,Math.min(a+11,z)))];
      });
      await Promise.all(gang.map(async(w,i)=>{
        const c=parts[i],ix=[];
        win.forEach(([a],k)=>{if(a>=c.from&&a<c.to)ix.push(k)});
        const l=ix.map(k=>win[k]),r=w.w?await w.ask({k:'pr',l}):w.prints(l);
        ix.forEach((k,q)=>{pr[k]=r.subarray(q*2*PB,(q+1)*2*PB)});
      }));
      return {...part,pk,pr};
    };
    const result=await empreintes(E);
    if(alternate)result.alternate=await empreintes(alternate);
    return result;
  } finally { for (const w of gang) w.close?.(); }
}
// Morceau sans vraie guitare (piano, électro, voix seule) : le réseau entend trop peu de notes. On suit alors aussi les attaques du son.
export const MAIGRE = 1.1; // notes sûres par seconde de musique, sous lesquelles le secours s'active
export function secours(E) {
  let m = 0, n = 0; for (let f = 0; f < E.F; f++) m += E.nrg[f] / E.F; for (let f = 0; f < E.F; f++) n += E.nrg[f] > m * 0.25; const sec = n / FPS, sur = peaks(E.on, 0.4, 4).length; if (sec < 4 || sur / sec >= MAIGRE) return false;
  const env = new Float32Array(E.F), pre = new Float64Array(E.F + 1), R = Math.round(FPS * 0.7); for (let f = 0; f < E.F; f++) { env[f] = E.flux[1][f] + E.flux[2][f] + E.flux[3][f]; pre[f + 1] = pre[f] + env[f]; }
  for (let f = 1; f < E.F - 1; f++) { const a = Math.max(0, f - R), z = Math.min(E.F, f + R), u = (pre[z] - pre[a]) / (z - a), e = 0.25 * env[f - 1] + 0.5 * env[f] + 0.25 * env[f + 1]; if (E.nrg[f] > m * 0.12) E.on[f] = Math.max(E.on[f], Math.min(0.9, 0.3 * (e / (u + 1e-3) - 1))); }
  return true;
}
// sommets d'une courbe, position affinée entre deux images
export function peaks(o, th, gap) { const r = []; for (let f = 1; f < o.length - 1; f++) if (o[f] >= th && o[f] > o[f - 1] && o[f] >= o[f + 1]) { const a = o[f - 1], b = o[f], c = o[f + 1], x = f + 0.5 * (a - c) / (a - 2 * b + c - 1e-9); if (r.length && x - r.at(-1)[2] < gap) { if (b > r.at(-1)[1]) r[r.length - 1] = [x / FPS, b, x]; } else r.push([x / FPS, b, x]); } return r.map(([t, v]) => [t, v]); }
const hits = (o, sens, gap) => { const F = o.length, R = Math.round(FPS * 0.4), pre = new Float64Array(F + 1), r = []; let l = -99; for (let f = 0; f < F; f++) pre[f + 1] = pre[f] + o[f]; for (let f = 2; f < F - 2; f++) { const a = Math.max(0, f - R), z = Math.min(F, f + R), m = (pre[z] - pre[a]) / (z - a); if (o[f] > m * sens + 0.02 && o[f] >= o[f - 1] && o[f] > o[f + 1] && f - l > gap * FPS) { r.push(+((f - 0.5) / FPS).toFixed(3)); l = f; } } return r; };

// ─── 2. tempo et temps, même quand ça bouge ───
export function pulse(E) {
  const F = E.F, loc = Math.round(FPS), shape = w => { const env = new Float32Array(F), pre = new Float64Array(F + 1), e = new Float32Array(F); for (let f = 0; f < F; f++) { for (let i = 0; i < 5; i++) env[f] += E.flux[i][f] * w[i]; pre[f + 1] = pre[f] + env[f]; } for (let f = 0; f < F; f++) { const a = Math.max(0, f - loc), z = Math.min(F, f + loc), m = (pre[z] - pre[a]) / (z - a); e[f] = clamp((env[f] - m) / (m + 0.01), 0, 4); } const o = new Float32Array(F); for (let f = 1; f < F - 1; f++) o[f] = 0.25 * e[f - 1] + 0.5 * e[f] + 0.25 * e[f + 1]; return o; };
  const sm = shape([1.3, 0.6, 1, 0.9, 0.3]), envs = [sm, shape([0, 0, 0, 0, 1]), shape([0, 0, 1, 0, 0])];
  // périodes candidates, 72 à 216 à la minute ; ressemblance du son avec lui-même par fenêtre de douze secondes
  const K = 96, per = Array.from({ length: K }, (_, k) => FPS * 60 / (72 * 3 ** (k / (K - 1)))), W = Math.round(FPS * 6), hop = Math.round(FPS), T = Math.max(1, Math.floor(F / hop)), maxL = Math.ceil(per[0] * 4) + 2, sc = [];
  for (let i = 0; i < T; i++) { const c = i * hop, a = Math.max(0, c - W), z = Math.min(F, c + W), ac = new Float32Array(maxL + 2); for (const e of envs) { let mu = 0, n0 = 1e-3; for (let f = a; f < z; f++) mu += e[f] / (z - a); for (let f = a; f < z; f++) n0 += (e[f] - mu) ** 2; for (let l = 8; l <= maxL; l++) { let s = 0; for (let f = a; f < z - l; f++) s += (e[f] - mu) * (e[f + l] - mu); ac[l] += s / n0 * (z - a) / Math.max(1, z - a - l); } }
    // un vrai temps se retrouve à ses multiples de deux et à sa moitié, pas à son tiers
    const at = x => { const q = Math.floor(x), r = x - q; return ac[q] * (1 - r) + ac[q + 1] * r; }; sc.push(per.map(p => (at(p) + at(p * 2) + at(p * 4) + 0.5 * at(p / 2) - 0.7 * Math.max(0, at(p / 3)) - 0.5 * Math.max(0, at(p * 2 / 3))) * Math.exp(-0.5 * (Math.log2(60 * FPS / p / 150) / 0.8) ** 2))); }
  const all = per.map((_, k) => { let s = 0; for (const x of sc) s += x[k]; return s / T; }), top = Math.max(...all); for (const x of sc) for (let k = 0; k < K; k++) x[k] += 0.4 * Math.max(0, all[k]) ** 2 / (top || 1); // le morceau entier départage les passages ambigus
  // chemin le plus plausible : le tempo peut glisser, rarement sauter
  let D = sc[0].slice(); const bk = []; for (let i = 1; i < T; i++) { const n = new Array(K), b = new Int16Array(K); let g = 0; for (let k = 1; k < K; k++) if (D[k] > D[g]) g = k; for (let k = 0; k < K; k++) { let m = D[g] - 1.6, j = g; for (let d = -3; d <= 3; d++) { const q = k + d; if (q >= 0 && q < K && D[q] - Math.abs(d) * 0.12 > m) { m = D[q] - Math.abs(d) * 0.12; j = q; } } n[k] = m + sc[i][k]; b[k] = j; } bk.push(b); D = n; } let k = D.indexOf(Math.max(...D)); const path = [k]; for (let i = T - 2; i >= 0; i--) path.unshift((k = bk[i][k]));
  const P = f => per[path[clamp(Math.round(f / hop), 0, T - 1)]];
  // placement des temps : caisse claire et cymbales guident mieux qu'une double pédale continue
  const am = [0.35, 0.7, 0.9], mk = new Float32Array(F); for (let f = 0; f < F; f++) mk[f] = sm[f] * am[0] + envs[1][f] * am[1] + envs[2][f] * am[2];
  const S = new Float32Array(F), J = new Int32Array(F).fill(-1); for (let f = 0; f < F; f++) { const p = P(f); let m = 0, j = -1; for (let q = Math.round(f - p * 1.35); q <= f - p * 0.7; q++) if (q >= 0) { const v = S[q] - 400 * Math.log((f - q) / p) ** 2; if (v > m || j < 0) { m = v; j = q; } } S[f] = mk[f] + (j >= 0 ? Math.max(0, m) : 0); J[f] = j; }
  let f = F - 1; for (let q = Math.max(0, F - Math.round(P(F) * 1.5)); q < F; q++) if (S[q] > S[f] || f === F - 1) f = q; let bt = []; while (f >= 0) { bt.unshift(f); f = J[f]; }
  // lissage : chaque temps est recalé sur la droite de ses voisins
  const M = 6; bt = bt.map((x, i) => { let n = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (let q = Math.max(0, i - M); q <= Math.min(bt.length - 1, i + M); q++) { const d = q - i; n++; sx += d; sy += bt[q]; xx += d * d; xy += d * bt[q]; } const v = n * xx - sx * sx; return v ? (sy * xx - sx * xy) / v : x; }).map(x => (x - 0.5) / FPS);
  while (bt.length > 1 && bt[0] > bt[1] - bt[0]) bt.unshift(2 * bt[0] - bt[1]);
  // premier temps de la mesure : grosse caisse et cymbale sur le un, caisse claire sur deux et quatre
  const v = (e, t) => { const f = Math.round(t * FPS); return Math.max(e[f - 1] || 0, e[f] || 0, e[f + 1] || 0, e[f + 2] || 0); }, sco = [0, 1, 2, 3].map(o => { let s = 0; for (let i = o; i < bt.length - 4; i += 4) s += v(envs[0], bt[i]) + 0.4 * v(envs[1], bt[i]) - 0.5 * v(envs[2], bt[i]) + 0.8 * v(envs[2], bt[i + 1]) + 0.8 * v(envs[2], bt[i + 3]) - 0.5 * v(envs[2], bt[i + 2]); return s; }); return bt.slice(sco.indexOf(Math.max(...sco)));
}

// ─── 3. de l'écoute à la musique ───
const med = a => (a.length ? Float64Array.from(a).sort()[a.length >> 1] : 0), lower = (a, x) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (a[m] <= x) l = m + 1; else h = m; } return l; };
// position en temps (3,25 = un quart après le troisième temps) et retour
export const beatAt = (b, t) => { const i = clamp(lower(b, t) - 1, 0, b.length - 2); return i + (t - b[i]) / (b[i + 1] - b[i]); }, timeAt = (b, q) => { const i = clamp(Math.floor(q), 0, b.length - 2); return b[i] + (q - i) * (b[i + 1] - b[i]); };
// Bords du morceau. Un clip vidéo laisse souvent un silence puis un générique après la musique, ou un long bruitage avant :
// les notes isolées qui y traînent sont retirées, et fin dit quand le concert doit s'arrêter.
export function edges(E, ev, dur) {
  const n = Math.max(1, Math.floor(dur)), e = Array.from({ length: n }, (_, s) => { let v = 0, c = 0; for (let f = Math.floor(s * FPS); f < Math.min(E.F, (s + 1) * FPS); f++) { v += E.nrg[f]; c++; } return c ? v / c : 0; }), ref = [...e].sort((a, b) => a - b)[Math.floor(n * 0.6)] || 1, calm = e.map(v => v < ref * 0.07);
  const G = []; for (const x of ev) { const g = G.at(-1); if (g && x.t - g.z < 4.5) { g.z = x.t; g.n++; } else G.push({ a: x.t, z: x.t, n: 1 }); } const rate = g => g.n / Math.max(3, g.z - g.a), all = ev.length / Math.max(10, G.reduce((s, g) => s + g.z - g.a, 0)), alone = g => g.n < 6 || rate(g) < all * 0.12;
  // long silence dans la seconde moitié : ce qui suit n'est gardé que si c'est encore de la musique bien fournie
  for (let s = Math.floor(n / 2), c = 0; s < n; s++) { c = calm[s] ? c + 1 : 0; if (c < 8) continue; const t = s - 7, rest = G.filter(g => g.a > t), k = rest.reduce((v, g) => v + g.n, 0); if (rest.length && rest.length < G.length && (k / (dur - s) < all * 0.4 || dur - s < 40)) G.length -= rest.length; break; }
  const hush = (a, z) => { let m = 0, c = 0; for (let s = Math.ceil(a); s < Math.min(n, z); s++) { c = calm[s] ? c + 1 : 0; m = Math.max(m, c); } return m; }; // plus long silence entre deux instants
  while (G.length > 1) { const g = G.at(-1), p = G.at(-2), q = hush(p.z, g.a); if (g.a > dur * 0.4 && (alone(g) || q >= 25 || ((q >= 3 || g.a - p.z > 14) && (g.z - g.a < 15 || rate(g) < all * 0.6)))) G.pop(); else break; }
  while (G.length > 1) { const g = G[0], p = G[1]; if (g.a < dur * 0.4 && (alone(g) || (hush(g.z, p.a) >= 3 && g.z - g.a < 15)) && p.a - g.z > 4.5) G.shift(); else break; }
  const z = G.at(-1)?.z ?? dur; let fin = dur; for (let s = Math.ceil(z); s < n - 2; s++) if (calm[s] && calm[s + 1] && calm[s + 2]) { fin = Math.min(dur, s + 1); break; } return { a: (G[0]?.a ?? 0) - 0.01, z: z + 0.01, fin };
}
const DIV = [4, 3, 6, 8];
export const TUNE = { th: 0.46, grid: 0.06, run: 0.12, pull: 0.5, hold: 0.32, chord: 0.55, echo: 0.5 };
export function compose(E, dur, U = TUNE) {
  const bt = E.bt || pulse(E), pk = U.echo ? revoir(E, bt, U.echo, beatAt, timeAt) : E.pk, nb = bt.length, Q = pk.map(([t]) => beatAt(bt, t));
  // découpe de chaque temps : doubles croches, triolets, sextolets ou triples croches, selon ce qui colle le mieux alentour
  const sc = Array.from({ length: nb }, () => DIV.map(() => 0)); pk.forEach(([, v], i) => { const b = Math.floor(Q[i]); if (v < 0.25 || b < 0 || b >= nb - 1) return; const L = bt[b + 1] - bt[b]; DIV.forEach((d, k) => { const x = Q[i] * d, e = Math.abs(x - Math.round(x)) / d * L, cv = Math.min(0.95, 0.032 * d / L); sc[b][k] += v * ((e < 0.016 ? 1 : e < 0.024 ? 0.5 : 0) - cv) / (1 - cv) - (k ? 0.04 * v : 0); }); });
  const div = sc.map((_, b) => { let m = -1e9, g = 0; DIV.forEach((_, k) => { let s = 0; for (let j = -3; j <= 3; j++) s += (sc[b + j]?.[k] ?? 0) * (1 - Math.abs(j) / 5); if (s > m) { m = s; g = k; } }); return DIV[g]; });
  const grid = i => { const b = clamp(Math.floor(Q[i]), 0, nb - 1), d = div[b], x = Math.round(Q[i] * d) / d, t = timeAt(bt, x); return [x, t, Math.abs(t - pk[i][0])]; };
  // une note compte davantage si elle tombe sur la grille et prolonge une rafale régulière
  const T = pk.map(p => p[0]), has = (t, tol) => { const j = lower(T, t); let v = 0; for (const q of [j - 1, j]) if (T[q] != null && Math.abs(T[q] - t) < tol) v = Math.max(v, pk[q][1]); return v; };
  const G = pk.map((_, i) => grid(i)), ev = [], more = []; pk.forEach(([t, v], i) => { const [x, gt, e] = G[i], b = clamp(Math.floor(x), 0, nb - 2), s = (bt[b + 1] - bt[b]) / div[b]; let r = 0; for (const k of [1, 2]) r = Math.max(r, Math.min(has(t - s * k, 0.014), has(t + s * k, 0.014)), Math.min(has(t - s * k, 0.014), has(t - 2 * s * k, 0.016)), Math.min(has(t + s * k, 0.014), has(t + 2 * s * k, 0.016))); const w = v + (e < 0.02 ? U.grid : e < 0.03 ? 0 : -U.grid) + (r > 0.4 ? U.run : 0); if (w >= U.th - 0.2) (w >= U.th ? ev : more).push({ t: e < 0.03 ? t + (gt - t) * U.pull : t, q: x, v, i, w }); });
  for (let i = 1; i < ev.length;) if (ev[i].t - ev[i - 1].t < 0.055) ev.splice(ev[i].w > ev[i - 1].w ? i - 1 : i, 1); else i++;
  const edges0=edges(E,ev,dur),lim=E.adapted?finale(E,ev,edges0,dur):edges0; for (const l of [ev, more]) { const k = l.filter(n => n.t >= lim.a && n.t <= lim.z); l.length = 0; l.push(...k); }
  // Le contrôle final reçoit exactement les attaques de Scène et ses candidats
  // discrets. Le recalcul des tenues, frettes et sections suit cette étape.
  if(U.refine && E.adapted && !E.fallback && E.proof && ev.length>=12 && nb>=2){
    const checked=U.refine(E,ev,more,bt);
    if(checked && checked.length>=12){ev.length=0;for(const item of checked)ev.push(item);}
  }
  // tenues et accords
  const mean = (o, a, z) => { let s = 0, n = 0; for (let f = Math.max(0, Math.round(a * FPS)); f < Math.min(E.F, z * FPS); f++) { s += o[f]; n++; } return n ? s / n : 0; };
  ev.forEach((n, i) => { const nx = ev[i + 1]?.t ?? Math.min(dur, n.t + 2), g = nx - n.t; n.c = mean(E.chord, n.t - 0.01, n.t + 0.03); n.d = 0; if (g > 0.33) { let z = n.t + 0.12; while (z < nx && mean(E.hold, z, z + 0.08) > U.hold) z += 0.04; z = Math.min(z, nx); if (z - n.t > 0.28) n.d = Math.min(z - n.t, nx - n.t - Math.min(0.11, g * 0.25)); } });
  if (U.quick) return { ev, fin: lim.fin }; frets(ev, E);
  // notes plus discrètes, gardées pour qui veut une partition plus dense : placées entre leurs voisines
  const tv = ev.map(n => n.t), extra = []; for (const n of more) { const j = lower(tv, n.t), a = ev[j - 1], z = ev[j]; if ((a && n.t - a.t < 0.06) || (z && z.t - n.t < 0.06) || (extra.length && n.t - extra.at(-1)[0] < 0.06)) continue; const A = a?.f ?? z?.f ?? 2, Z = z?.f ?? A, f = Math.abs(Z - A) > 1 ? Math.round((A + Z) / 2) : clamp(A + (Z >= A ? 1 : -1), 0, 4); extra.push([+n.t.toFixed(3), 0, 0, f, +n.q.toFixed(3), Math.round(n.v * 100), Math.floor((n.q + 0.02) / 4), Math.round((U.th - n.w) * 100)]); }
  // batterie, parties, extrait
  const drums = { k: hits(E.flux[0], 1.7, 0.09), s: hits(E.flux[2], 1.9, 0.16), h: hits(E.flux[4], 1.7, 0.09) }, bars = Math.max(1, Math.ceil((nb - 1) / 4)), et = ev.map(n => n.t), stat = Array.from({ length: bars }, (_, i) => { const a = bt[Math.min(nb - 1, i * 4)], z = bt[Math.min(nb - 1, i * 4 + 4)] ?? a + 2; return [mean(E.nrg, a, z), (lower(et, z) - lower(et, a)) / Math.max(0.5, z - a) / 12, mean(E.flux[0], a, z) * 6, mean(E.flux[4], a, z) * 6, mean(E.hold, a, z) * 0.6]; });
  const cut = [0]; for (let i = 4; i < bars - 3; i++) { const A = [0, 0, 0, 0, 0], Z = [0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) { A[j] += stat[i - 1 - k][j] / 4; Z[j] += (stat[i + k] ?? stat.at(-1))[j] / 4; } stat[i].nov = Math.hypot(...A.map((x, j) => x - Z[j])); } for (let i = 4; i < bars - 3; i++) { const v = stat[i].nov; let top = true; for (let k = -4; k <= 4; k++) if ((stat[i + k]?.nov ?? 0) > v) top = false; if ((top && v > 0.13) || i - cut.at(-1) >= 16) if (i - cut.at(-1) >= 4) cut.push(i); }
  const avg = (i, j) => { const z = cut[i + 1] ?? bars; let s = 0; for (let k = cut[i]; k < z; k++) s += stat[k][j]; return s / (z - cut[i]); }, en = cut.map((_, i) => avg(i, 0)), dn = cut.map((_, i) => avg(i, 1)), hi = Math.max(...en), md = med(dn), sections = cut.map((c, i) => ({ t: i ? +bt[c * 4].toFixed(3) : 0, i: +(0.35 + 0.65 * clamp((en[i] / hi - 0.55) / 0.42)).toFixed(2), n: '', play: dn[i] > md * 1.35 && dn[i] > 0.5 ? 'lead' : 'riff' }));
  const body = sections.map((s, i) => [s.t > dur * 0.12 && s.t < dur * 0.8 ? s.i + dn[i] * 0.4 : 0, s.t]).sort((a, b) => b[0] - a[0])[0], beat = med(bt.slice(1).map((x, i) => x - bt[i]));
  drums.c = sections.slice(1).map(s => s.t); const r3 = x => Math.round(x * 1000) / 1000;
  return { ev: ev.map(n => [r3(n.t), r3(n.d), Math.round(n.c * 100), n.f, r3(n.q), Math.round(n.v * 100), n.b]), more: extra, beats: bt.map(r3), t0: r3(bt[0]), beat, bpm: 60 / beat, drums, sections: sections.filter((x, i) => !i || x.t < lim.fin - 2), bass: drums.k.map((t, i) => [t, (i * 5) % 12]), hot: body[1] || dur * 0.3, fin: r3(lim.fin) };
}
// Frettes : on monte quand la mélodie monte, on reste quand la note se répète, et une mesure déjà entendue reprend le même dessin.
function frets(ev, E) {
  const pr = ev.map(n => E.pr[n.i]), F = melody(pr, ev.map(n => n.t)), sharp = pr.map(p => { const o = new Float32Array(PB); let s = 0; for (let b = 0; b < PB; b++) { let m = 0, c = 0; for (let k = Math.max(0, b - 12); k <= Math.min(PB - 1, b + 12); k++) { m += p[k]; c++; } const v = Math.max(0, p[b] - m / c); o[b] = v; s += v * v; } s = Math.sqrt(s) || 1; for (let b = 0; b < PB; b++) o[b] /= s; return o; });
  const cos = (a, b) => { let s = 0; for (let i = 0; i < PB; i++) s += a[i] * b[i]; return s; }, bars = new Map(), seen = []; ev.forEach((n, i) => { n.f = F[i]; n.b = Math.floor((n.q + 0.02) / 4); (bars.get(n.b) || bars.set(n.b, []).get(n.b)).push(i); });
  for (const [b, L] of bars) {
    // mesure déjà entendue (même rythme, même couleur) : même dessin sous les doigts
    const pos = L.map(i => ev[i].q - b * 4); let best = 0.78, src = null; for (const s of seen) { let m = 0, c = 0; s.pos.forEach((p, k) => { const j = pos.findIndex(x => Math.abs(x - p) < 0.09); if (j >= 0) { m++; c += cos(sharp[L[j]], sharp[s.L[k]]); } }); const r = 2 * m / (pos.length + s.pos.length), v = m ? r * (0.45 + 0.55 * c / m) : 0; if (r > 0.72 && v > best) { best = v; src = s; } }
    if (src) for (const [k, i] of L.entries()) { const j = src.pos.findIndex(p => Math.abs(p - pos[k]) < 0.09); if (j >= 0) ev[i].f = ev[src.L[j]].f; }
    if (L.length > 2) { seen.push({ L, pos }); if (seen.length > 64) seen.shift(); }
  }
}

// ─── 4. partition d'une difficulté ───
// phrases de Fureur : une à deux mesures bien remplies, toutes les six à neuf mesures
function phrases(out) { let sp = 0, nb = 3; const nBar = out.at(-1)?.b ?? 0, by = new Map(); for (const n of out) (by.get(n.b) || by.set(n.b, []).get(n.b)).push(n); while (nb < nBar) { const g = [...(by.get(nb) || []), ...((by.get(nb)?.length ?? 0) < 6 ? by.get(nb + 1) || [] : [])]; if (g.length >= 4) { sp++; for (const n of g) n.sp = sp; nb += 6 + Math.floor(hash(nb + 9) * 3); } else nb++; } }
const HOPO = 0.4, SET = [{ gap: 0.48, chord: 0, fr: 3, hold: 0.45 }, { gap: 0.26, chord: 0.66, fr: 4, hold: 0.4 }, { gap: 0.135, chord: 0.52, fr: 5, hold: 0.33 }, { gap: 0.058, chord: 0.46, fr: 5, hold: 0.28 }], hash = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
// den : densité voulue par le joueur, de -2 (aéré) à 2 (chargé)
export function arrange(s, di, lanes = 5, den = 0) {
  const D = { ...SET[di] }, bt = s.beats; if (lanes === 4) { D.gap = [0.52, 0.295, 0.185, 0.094][di]; D.fr = 4; } if (den) D.gap = di === 3 ? [0.17, 0.11, 0, 0.052, 0.046][den + 2] : D.gap * [1.6, 1.25, 0, 0.8, 0.62][den + 2]; const src = den > 0 && s.more ? [...s.ev, ...s.more.filter(m => m[7] <= den * 10)].sort((a, b) => a[0] - b[0]) : s.ev, E = src.map(([t, d, c, f, q, v, b], i) => ({ t, d, c: c / 100, f, q, v: v / 100, b, i }));
  const metric = q => { const x = Math.round(q * 12); return x % 48 === 0 ? 4 : x % 24 === 0 ? 3.4 : x % 12 === 0 ? 3 : x % 6 === 0 ? 1.8 : x % 3 === 0 ? 0.7 : x % 4 === 0 ? 0.9 : 0; }, kept = thin(E.map(n => ({ ...n, w: metric(n.q) + n.v * 1.2 + Math.min(1.2, n.d) })), di, lanes === 5 ? { gap: D.gap, gapE: den && di === 3 ? D.gap : 0.058 } : { gap: D.gap, gapE: 0.094 });
  const out = []; let pf = -1, po = -1, rep = 0, pm = false;
  kept.forEach((n, i) => {
    const nx = kept[i + 1]?.t ?? 1e9, g0 = i ? n.t - kept[i - 1].t : 9, g1 = nx - n.t; let l = D.fr === 5 ? n.f : Math.round(n.f / 4 * (D.fr - 1)); if (pf >= 0 && l === po && n.f !== pf && D.fr < 5) l = clamp(l + Math.sign(n.f - pf), 0, D.fr - 1); // une montée reste une montée
    rep = l === po ? rep + 1 : 0; if (lanes === 4 && rep && g0 < 0.2) l = l === 0 ? 1 : l === 3 ? 2 : l + (hash(i) > 0.5 ? 1 : -1); pf = n.f;
    let d = n.d; const gap = Math.min(g0, g1); if (d && kept.length < E.length) d = Math.min(n.d, g1 - 0.1); d = d >= D.hold ? d : 0;
    const beat = bt[clamp(Math.floor(n.q) + 1, 1, bt.length - 1)] - bt[clamp(Math.floor(n.q), 0, bt.length - 2)], ch = D.chord && n.c > D.chord && gap > (di === 3 ? 0.13 : 0.2), h = lanes === 5 && di >= 1 && i > 0 && !ch && !pm && l !== po && g0 < Math.min(0.19, beat * HOPO);
    out.push({ t: n.t, l, p: n.f, d, b: n.b, ...(h && { h: 1 }) }); if (ch) { const w = di === 3 && n.c > 0.85 && hash(n.f * 7 + 1) > 0.6 ? 2 : 1, l2 = l + w < D.fr ? l + w : l - w; out.push({ t: n.t, l: l2, p: n.f, d, b: n.b }); } po = l; pm = !!ch;
  });
  phrases(out); if (lanes === 5) rolls(out, di);
  return out.map(({ b, ...n }, id) => ({ ...n, id }));
}

const shape = E => { let m = 1e-9; return Array.from({ length: 24 }, (_, i) => { let v = 0; const a = Math.floor(E.F * i / 24), z = Math.max(a + 1, Math.floor(E.F * (i + 1) / 24)); for (let f = a; f < z; f++) v += E.nrg[f] || 0; v /= z - a; m = Math.max(m, v); return v; }).map(v => Math.round(v / m * 100)); };
const tune = ev => ev.map(([t, d, , f, , v]) => [t, d || 0.12, 4 + f * 4.5, v / 100]), r3 = x => Math.round(x * 1000) / 1000;

// ─── 5. partition de la communauté, posée sur l'enregistrement du joueur ───
// C : sortie de charts.js ; E : features(…, light) ; dur : durée de l'audio
export function adopt(C, E, dur, L = null, R = null) {
  const bestDifficulty = () => [...C.charts].reverse().find(c => c?.length) || [];
  const guide = bestDifficulty(), ts = [...new Set(guide.map(n => n[0]))], all = new Float32Array(E.F); for (let f = 0; f < E.F; f++) all[f] = E.flux[1][f] + E.flux[2][f] + 0.3 * (E.flux[0][f] + E.flux[3][f]);
  const al = align(ts, all, FPS), sync = al.gain > 1.06 && Math.abs(al.off) > 0.04 ? al.off : 0; if (sync) shift(C, sync); for (let i = 0; i < 4; i++) if (C.charts[i]) {
    const playable = C.charts[i].filter(n => n[0] > 0.05 && n[0] < dur - 0.2);
    // Une difficulté vide ferait croire au sélecteur qu'il dispose d'une partition exacte.
    C.charts[i] = playable.length ? playable : null;
  }
  const best = bestDifficulty();
  const bt = C.beats.filter(t => t > -0.5 && t < dur + 2), ev = [];
  if (bt.length < 2) throw new Error(tr('la partition ne correspond pas à cette musique'));
  for (const [t, l, d] of best) { if (t < 0.05 || t > dur - 0.2) continue; const p = ev.at(-1); if (p && t - p[0] < 0.004) { p[2] = 90; p[1] = Math.max(p[1], d); continue; } const q = beatAt(bt, t); ev.push([t, d, 0, l, r3(q), 90, Math.floor((q + 0.02) / 4)]); }
  const mean = (o, a, z) => { let s = 0, n = 0; for (let f = Math.max(0, Math.round(a * FPS)); f < Math.min(E.F, z * FPS); f++) { s += o[f]; n++; } return n ? s / n : 0; }, cut = C.sec.filter(([t]) => t < dur - 1).sort((a, b) => a[0] - b[0]); if (cut.length < 2) { cut.length = 0; for (let i = 0; i < bt.length; i += 32) cut.push([bt[i], '']); }
  const et = ev.map(n => n[0]), S = cut.map(([t, n], i) => { const z = cut[i + 1]?.[0] ?? dur; return { t: i ? r3(t) : 0, n: n.slice(0, 40), e: mean(E.nrg, t, z), r: (lower(et, z) - lower(et, t)) / Math.max(1, z - t) }; }), hi = Math.max(...S.map(s => s.e), 1e-6), md = med(S.map(s => s.r)), sections = S.map(({ t, n, e, r }) => ({ t, n, i: +(0.35 + 0.65 * clamp((e / hi - 0.55) / 0.42)).toFixed(2), play: /solo|lead/i.test(n) || r > md * 1.4 ? 'lead' : 'riff' }));
  const own = C.drums.k?.length > 20, drums = own ? { k: C.drums.k, s: C.drums.s || [], h: C.drums.h || [] } : { k: hits(E.flux[0], 1.7, 0.09), s: hits(E.flux[2], 1.9, 0.16), h: hits(E.flux[4], 1.7, 0.09) }; drums.c = [...(own ? C.drums.c || [] : []), ...sections.slice(1).map(s => s.t)].sort((a, b) => a - b);
  const beat = med(bt.slice(1).map((x, i) => x - bt[i])), hot = S.map((s, i) => [s.t > dur * 0.1 && s.t < dur * 0.8 ? sections[i].i + Math.min(1, s.r / 8) : 0, s.t]).sort((a, b) => b[0] - a[0])[0][1] || dur * 0.3, mel = tune(ev);
  const o = { ev, more: [], beats: bt.map(r3), t0: r3(bt.find(t => t >= 0) ?? 0), beat, bpm: 60 / beat, drums, sections, bass: drums.k.map((t, i) => [t, (i * 5) % 12]), hot, env: shape(E), riff: mel, lead: mel, charts: C.charts, by: C.by || '', sync: r3(sync) }; return L ? { ...o, ...strong(L, R, o, dur) } : o;
}
// partition jouée par le joueur lui-même : ses frappes, ramenées sur la grille du morceau
export function transcribe(s, L, lanes) {
  const bt = s.beats || [], snap = t => { if (bt.length < 3) return t; const q = beatAt(bt, t), i = clamp(Math.floor(q), 0, bt.length - 2), l = bt[i + 1] - bt[i]; let b = t, e = 1e9; for (const d of DIV) { const x = Math.round(q * d) / d, c = Math.abs(x - q) * l + (d === 4 ? 0 : 0.012) + (d === 8 ? 0.012 : 0); if (c < e) { e = c; b = timeAt(bt, x); } } return Math.abs(b - t) < 0.09 ? b : t; };
  const by = new Map(); for (const n of L) { const t = r3(snap(n.t)), z = n.d > 0.3 ? snap(n.t + n.d) - t : 0, k = Math.round(t * 200); const g = by.get(k) || by.set(k, { t, n: new Map() }).get(k); g.n.set(n.l, Math.max(g.n.get(n.l) || 0, z)); }
  const G = [...by.values()].sort((a, b) => a.t - b.t), out = []; G.forEach((g, i) => { const nx = G[i + 1]?.t ?? 1e9, pv = G[i - 1], one = g.n.size === 1, l0 = [...g.n.keys()][0], h = lanes === 5 && pv && one && pv.n.size === 1 && [...pv.n.keys()][0] !== l0 && g.t - pv.t < Math.min(0.175, (s.beat || 0.5) * HOPO); for (const [l, d] of g.n) { const z = Math.min(d, nx - g.t - 0.08); out.push({ t: g.t, l, d: z >= 0.25 ? r3(z) : 0, h: h ? 1 : 0, b: Math.floor((beatAt(bt.length > 2 ? bt : [0, 1, 2], g.t) + 0.02) / 4) }); } });
  phrases(out); return out.map(n => [n.t, n.l, n.d, n.h, n.sp || 0]);
}
// partition exacte (communauté ou joueur) → notes du jeu
export const exact = c => c.map(([t, l, d, h, sp], id) => ({ t, l, p: l, d, ...(h && { h: 1 }), ...(sp && { sp }), id }));

// moments forts, et parties nommées quand le fichier ne le fait pas
export function strong(L, R, s, dur) {
  const { moments, names } = find(lows(L, R, s.beats), s.ev.map(n => n[0]), s.beats, s.sections, dur), told = s.sections.some(x => x.n), K = [[/solo|shred/i, 'solo'], [/chorus|refrain/i, 'refrain'], [/break ?down|cassure|mosh/i, 'cassure'], [/outro|final|ending/i, 'final']], T = title(names);
  if (!told) return { moments, sections: s.sections.map((x, i) => ({ ...x, n: T[i] || '' })) };
  const own = s.sections.map((x, i) => { const k = K.find(([r]) => r.test(x.n)); return k && { t: x.t, z: s.sections[i + 1]?.t ?? dur, k: k[1], f: { solo: 0.4, refrain: 0.55, cassure: 0.9, final: 0.75 }[k[1]] }; }).filter(Boolean); return { moments: own.length > 1 ? [...own, ...moments.filter(m => m.k === 'reprise' && own.every(o => Math.abs(o.t - m.t) > 3 && !(m.t > o.t && m.t < o.z)))].sort((a, b) => a.t - b.t) : moments };
}
export async function listen(left, right, onP = () => {}, cores = 1) {
  const {L,R,mode}=channels(left,right),dur=L.length/22050;
  if(mode==='silent'||dur<1)throw new Error(tr('Aucun signal musical exploitable'));
  const E=await features(L,R,onP,cores,false,true),env=shape(E);
  E.bt=pulse(E);
  let locked=null;
  const inspect=(e,ev,more,bt)=>{
    const selected=refine(e,ev,more,bt);
    if(selected){
      const ids=protectedSet(ev,selected);
      if(ids.size>selected.length)locked=ids;
    }
    return selected;
  };
  const from=(e,model,guard=false)=>{
    const precise=model==='precision';
    const s=compose(e,dur,precise?{...TUNE,refine:guard?lockProfile(locked):inspect}:TUNE),mel=tune(s.ev);
    const analyse={edition:precise?generation:model==='scene'?edition:0,model,mode,fallback:e.fallback,format:2};
    if(precise)analyse.guard=guard;
    return {...s,analyse,...strong(L,R,s,dur),env,riff:mel,lead:mel};
  };
  const scene=from(E,'scene');
  onP(.988,'Vérification des attaques…');await rest();
  let precise;
  if(scene.ev.length>=12&&!E.fallback)precise=from(E,'precision');
  if(locked){
    await rest();
    const clean=precise;
    precise=from(E,'precision',true);
    precise.protection=clean;
  }
  delete E.proof;
  await rest();
  const live=from(E.alternate,'live');
  onP(1,'Partition prête');
  if(scene.ev.length<12)return live;
  if(!precise || precise.ev.length<12){
    if(live.ev.length>=12)scene.autre=live;
    return scene;
  }
  precise.autre=scene;
  if(live.ev.length>=12)precise.tiers=live;
  return precise;
}
