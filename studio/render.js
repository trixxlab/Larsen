// Rend chaque morceau en deux pistes (guitare du joueur / reste du groupe) et exporte la partition scénique.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SR, rng, strings, amp, clean, reverb, echo, drumKit, pad, voice, filt, biquad } from './dsp.js';
import { CAB, LCAB, wah, crush, acoustic, twang, synthBass, season, ambience, solo, SOLO } from './couleurs.js'; import { SONGS } from './longs.js';

const here = dirname(fileURLToPath(import.meta.url)), OUT = join(here, '../public/audio'), TMP = join(here, '../.tmp');
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(join(here, '../src/songs'), { recursive: true });
const only = process.argv[2];
if (!only) throw new Error('Usage : node render.js <morceau> (ou node all.js pour tout rendre en parallèle)');

let Z = 16; // pas par mesure : 16 en binaire, 12 en ternaire
function parse(str, bars, secBars, tm, cb) {
  const tk = str.trim().split(/\s+/), n = tk.length, own = Math.max(1, Math.round(n / Z)); void bars;
  if (n % Z) throw new Error(`Tablature de ${n} pas : « ${str.slice(0, 40)}… »`);
  for (let r = 0; r * own < secBars; r++) for (let i = 0; i < n; i++) {
    const b = r * own + i / Z; if (b >= secBars) break; const c = tk[i]; if (c === '-' || c === '.') continue;
    let d = 1; while (i + d < n && tk[i + d] === '-') d++;
    const at = tm(b); cb(at, tm(b + d / Z) - at, c, r * Z * own + i);
  }
}
function wav(file, L, R) {
  const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { b.writeInt16LE(Math.max(-32767, Math.min(32767, L[i] * 32767)) | 0, 44 + i * 4); b.writeInt16LE(Math.max(-32767, Math.min(32767, R[i] * 32767)) | 0, 46 + i * 4); } writeFileSync(file, b);
}
const rms = (a, b) => { let s = 0, n = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]) + (b ? Math.abs(b[i]) : 0); if (v > 1e-3) { s += v * v; n++; } } return Math.sqrt(s / Math.max(1, n)); };

for (const S of SONGS.filter(s => s.id === only)) {
  Z = S.steps || 16; const Q4 = Z / 4, t00 = Date.now(), bar = 240 / S.bpm, rig = S.rig || {}, x0 = S.sections[0].x?.[0] || S.sections[0].x || 1, lead0 = 240 / S.bpm / x0,
    // allure propre à chaque partie : x (facteur) ou x: [début, fin] (accélération continue)
    allure = s => { const [a, z] = Array.isArray(s.x) ? s.x : [s.x || 1, s.x || 1], k = z - a; return Math.abs(k) < 1e-6 ? b => b * bar / a : b => bar * s.bars / k * Math.log(1 + k * b / (s.bars * a)); }, dur = lead0 + S.sections.reduce((q, s) => q + allure(s)(s.bars), 0) + 1.5, grid = [0, 1, 2, 3].map(i => i * lead0 / 4), N = Math.ceil(dur * SR);
  const rh = [], ld = [], hm = [], cl = [], bs = [], pads = [], ml = [], ml2 = [], dr = [], ev = { r: [], l: [] }, secs = []; let t = lead0;
  for (let i = 0; i < 4; i++) dr.push([i * lead0 / 4, 'i', 0.9]); const am = [];
  for (const s of S.sections) {
    const len = s.once ? 1e9 : s.bars, go = allure(s), T0 = t, tm = b => T0 + go(b), key = s.key || 0; secs.push({ t, n: s.n, i: s.i, play: s.play || 'riff', ...(s.m && { m: s.m }), ...(s.f && { f: s.f }) }); am.push([t, s.amb || 0]); for (let q = 0; q < s.bars * 4; q++) grid.push(tm(q / 4));
    if (s.riff) parse(s.riff, len, s.bars, tm, (tt, d, c, k) => {
      const rv = +c.slice(1) + key, m = S.low + rv, mute = c[0] === 'm', acc = k % Q4 === 0 ? 1 : 0.86; if (tt > dur) return;
      rh.push({ t: tt, d: mute ? Math.min(d, 0.14) : d * 0.97, m, v: mute ? 0.85 * acc : 1, mute, ch: c[0] }); bs.push({ t: tt, d: d * 0.96, m: m - 12, v: acc });
      if (!s.play) ev.r.push([tt, d, rv, mute ? 0 : 1]);
    });
    if (s.lead) parse(s.lead, len, s.bars, tm, (tt, d, c) => {
      const v = parseInt(c.replace(/[^\d-]/g, ''), 10), up = S.low + (S.up ?? 24) + key, m = up + v, o = { t: tt, d: d * 0.98, m, v: 0.9, vib: c.includes('~') ? 1 : 0, leg: c.includes("'") };
      if (c.includes('^')) { o.from = m - 2; o.glide = 0.13; } else if (d > bar / 5) { o.from = m - 1; o.glide = 0.045; } ld.push(o); ev.l.push([tt, d, v + key, d > bar / 9 ? 1 : 0]);
      if (s.harm) { const pc = ((v % 12) + 12) % 12; let j = s.harm.indexOf(pc); const oct = Math.floor(v / 12) * 12; const hv = j < 0 ? v + 3 : s.harm[(j + 2) % 7] + oct + (j + 2 >= 7 ? 12 : 0); hm.push({ ...o, m: up + hv, from: o.from != null ? up + hv + (o.from - m) : undefined }); }
    });
    if (s.clean) parse(s.clean.split(' ').map(x => x + ' -').join(' '), len, s.bars, tm, (tt, d, c) => { cl.push({ t: tt, d: d * 2.6, m: S.low + 12 + +c + key, v: 0.8 }); bs.push(...(ev.l.length % 8 ? [] : [{ t: tt, d: bar * 0.95, m: S.low + key + (+c > 6 ? +c - 12 : +c), v: 0.7 }])); ev.l.push([tt, d, +c + key, 0]); });
    for (const [k, L, u] of [['mel', ml, S.melUp], ['mel2', ml2, S.mel2Up]]) if (s[k]) parse(s[k], len, s.bars, tm, (tt, d, c) => L.push({ t: tt, d: d * 0.96, m: S.low + 24 + key + parseInt(c.replace(/[^\d-]/g, ''), 10) + (u || 0), v: 0.9 }));
    if (s.pad) { const n = s.pad.length, L = s.bars === 16 ? 1 : Math.max(1, s.bars / n >= 2 && n < 4 ? s.bars / n : 1); for (let b = 0, i = 0; b < s.bars; b += L, i++) { const r = s.pad[i % n], mn = [0, 5, 7].includes(r) && !(r === 7), third = mn ? 3 : 4; const base = S.low + key + (S.padUp ?? 24) + (r > 7 ? r - 12 : r); pads.push({ t: tm(b), d: (tm(b + L) - tm(b)) * 0.98, ms: [base, base + third, base + 7, base + 12], v: 0.5 + s.i * 0.5 }); } }
    for (let b = 0; b < s.bars; b++) {
      const fill = s.fill && b === s.bars - 1, P = fill ? s.fill : s.dr; if (s.once && b) break;
      for (const [k, str] of Object.entries(P)) for (let i = 0; i < Z; i++) if (str[i] === 'x') { if (k === 'c' && b % 2 && i === 0 && s.bars > 4 && b !== 0) { if (P.h || P.r) continue; } dr.push([tm(b + i / Z), k, k === 'k' ? (i % Q4 ? 0.86 : 1) : 'hrox'.includes(k) ? (i % Q4 ? 0.7 : 1) : 1]); }
    }
    t = tm(s.bars);
  }
  dr.sort((a, b) => a[0] - b[0]);
  // guitares rythmiques doublées, une par oreille
  const poly = (list, seed, det) => { const v = [[], [], []]; for (const n of list) { v[0].push(n); if (n.ch !== 's') v[1].push({ ...n, m: n.m + (n.ch === 'h' ? 5 : 7), v: n.v * (n.mute ? 0.5 : 0.85), t: n.t + 0.002 }); if (n.ch === 'p') v[2].push({ ...n, m: n.m + 12, v: n.v * 0.6, t: n.t + 0.004 }); } const o = new Float32Array(N); v.forEach((l, i) => { const b = strings(N, l, seed + i, { detune: det, release: 0.012 }); for (let j = 0; j < N; j++) o[j] += b[j]; }); return o; };
  const RH = { tight: 95, mid: 3, cab: 'creuse', ...rig.rh }, LD = { gain: 60, tight: 200, mid: 8, cab: 'chaude', echo: 0.32, room: 1.1, ...rig.ld }, CLK = rig.cl || 'chorus';
  const ra = (b, o) => { const y = amp(b, { gain: RH.gain || S.gain, tight: RH.tight, mid: RH.mid, g2: RH.g2, bias: RH.bias, cabinet: CAB[RH.cab], level: 0.5, ...o }); if (RH.crush) crush(y, RH.crush, 3); if (RH.gate) { let e = 0, g = 0; for (let i = 0; i < N; i++) { e = Math.max(Math.abs(y[i]), e * 0.9994); g += ((e > RH.gate ? 1 : 0) - g) * 0.01; y[i] *= g; } } return y; };
  const gL = ra(poly(rh, S.seed, 0.0022)), gR = ra(poly(rh, S.seed + 50, 0.0026), { gain: (RH.gain || S.gain) * 0.85, mid: RH.mid + 1, tight: RH.tight * 0.93 });
  const lOpt = { sustain: LD.sustain || 16, damp: LD.damp ?? 0.10, pick: 0.22, detune: 0.0008, release: 0.02, loose: 0.002 }, LO = { gain: LD.gain, tight: LD.tight, mid: LD.mid, g2: LD.g2, cabinet: LCAB[LD.cab] };
  const l1 = amp(strings(N, ld, S.seed + 7, lOpt), { ...LO, level: 0.55 }); if (LD.wah) wah(l1); if (LD.octave) { const o = amp(strings(N, ld.map(n => ({ ...n, m: n.m - 12, from: n.from && n.from - 12 })), S.seed + 8, lOpt), LO); for (let i = 0; i < N; i++) l1[i] = l1[i] * 0.75 + o[i] * LD.octave; }
  const l2 = hm.length ? amp(strings(N, hm, S.seed + 9, lOpt), { ...LO, gain: LD.gain * 0.92, level: 0.5 }) : new Float32Array(N);
  const [cL, cR] = !cl.length ? [new Float32Array(N), new Float32Array(N)] : CLK === 'acoustique' ? acoustic(N, cl, S.seed + 13) : CLK === 'twang' ? twang(N, cl, S.seed + 13) : clean(strings(N, cl, S.seed + 13, { sustain: 5, damp: 0.12, release: 0.3 }), 0.7);
  // basse : corps propre + médium saturé
  const BS = { kind: 'mediator', gain: 14, dirt: 0.55, body: 0.42, ...rig.bs }, bd = BS.kind === 'synthe' ? synthBass(N, bs) : strings(N, bs, S.seed + 21, BS.kind === 'doigts' ? { sustain: 6, damp: 0.42, pick: 0.24, release: 0.05 } : { sustain: 5, damp: 0.3, pick: 0.1, release: 0.02 }), bg = amp(bd.slice(), { gain: BS.gain, tight: 160, mid: 3, level: 0.30, cabinet: BS.kind === 'fuzz' ? [['hp', 110], ['pk', 700, 0.8, 5], ['pk', 1700, 1, 4], ['lp', 3000]] : [['hp', 170], ['pk', 900, 0.8, 3], ['lp', BS.kind === 'doigts' ? 1900 : 3400]] });
  filt(bd, ['hp', 34], ['lp', BS.kind === 'synthe' ? 900 : 420, 0.7]); for (let i = 0; i < N; i++) bd[i] = Math.tanh(bd[i] * 3.2) * BS.body + bg[i] * BS.dirt;
  // assise grave des morceaux aux notes longues, où la corde de basse s'éteint trop vite (S.sub : niveau)
  const sub = new Float32Array(N); if (S.sub) { const L = [...bs].sort((a, b) => a.t - b.t); let p = 0, e = 0, f = 0; for (let i = 0, q = -1; i < N; i++) { const x = i / SR; while (q + 1 < L.length && L[q + 1].t <= x) q++; const n = L[q], on = n && x < n.t + n.d; if (on) { const w = 440 * 2 ** ((n.m - 69) / 12); f = f ? f + (w - f) * 0.004 : w; } e += ((on ? 0.65 + 0.35 * Math.exp(-(x - n.t) * 3) : 0) - e) * (on ? 0.004 : 0.0012); p += 2 * Math.PI * f / SR; sub[i] = (Math.sin(p) + 0.6 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)) * e * S.sub; } }
  // batterie
  const DK = rig.dr || {}, kit = season(drumKit(S.seed, S.kit), DK, S.low, S.seed), dL = new Float32Array(N), dR = new Float32Array(N), room = new Float32Array(N), duck = new Float32Array(N).fill(1), Rv = rng(S.seed + 3);
  const PAN = { k: 0, s: 0.04, a: -0.45, b: 0, f: 0.5, h: 0.42, o: 0.42, c: -0.5, x: 0.6, r: -0.55, i: 0.2, v: 0.5, w: -0.15, z: -0.2, y: 0.1, j: 0.35 }, LV = { k: 0.98, s: 0.95, a: 0.85, b: 0.85, f: 0.95, h: 0.40, o: 0.44, c: 0.56, x: 0.50, r: 0.38, i: 0.3, v: 0.5, w: 0.95, z: 0.6, y: 0.6, j: 0.34, ...DK.lv }, SND = { s: 0.5, a: 0.35, b: 0.35, f: 0.35, c: 0.12, k: 0.05, i: 0.2, v: 0.35, w: 0.5, z: 0.5, y: 0.4, j: 0.1, ...DK.send };
  let cn = 0; for (const [tt, k, v] of dr) { const smp = kit[k][Math.floor(Rv() * 4)], i0 = Math.round((tt + (tt > lead0 ? (Rv() - 0.5) * 0.003 : 0)) * SR), g = LV[k] * v * (0.95 + Rv() * 0.1), p = PAN[k] * (k === 'c' && cn++ % 2 ? -1 : 1), gl = g * Math.min(1, 1 - p * 0.7), gr = g * Math.min(1, 1 + p * 0.7), sd = (SND[k] || 0.03) * g;
    for (let i = 0; i < smp.length && i0 + i < N; i++) { const j = i0 + i; if (j < 0) continue; dL[j] += smp[i] * gl; dR[j] += smp[i] * gr; room[j] += smp[i] * sd; }
    if (k === 'k') for (let i = 0; i < 3500 && i0 + i < N; i++) duck[Math.max(0, i0 + i)] = Math.min(duck[Math.max(0, i0 + i)], 0.62 + 0.38 * i / 3500); }
  const [rL, rR] = reverb(room, { size: DK.room ?? (S.kit ? 0.86 : 0.72), damp: DK.damp ?? 0.3, pre: 0.008, hp: 180 }); const wet = 0.85 * (DK.wet ?? 1); if (DK.gated) { const open = new Uint8Array(N); for (const [tt, k] of dr) if ('sabf'.includes(k)) open.fill(1, Math.round(tt * SR), Math.min(N, Math.round((tt + DK.gated) * SR))); let g = 0; for (let i = 0; i < N; i++) { g += (open[i] - g) * (open[i] ? 0.02 : 0.003); rL[i] *= g * 2.4; rR[i] *= g * 2.4; } }
  // nappes
  const pd = S.keys ? pad(N, pads, S.keys) : [new Float32Array(N), new Float32Array(N)], pr = rms(pd[0]) || 1, pg = S.keys ? (S.keysGain || (S.keys === 'choir' || S.keys === 'organ' ? 0.075 : 0.05)) / pr : 0;
  const send = new Float32Array(N); for (let i = 0; i < N; i++) send[i] = (pd[0][i] + pd[1][i]) * pg * 0.6; const [pL, pR] = S.keys ? reverb(send, { size: 0.9, pre: 0.03 }) : pd;
  const sing = (L, k) => L.length ? (SOLO.has(k) ? solo : voice)(N, L, k) : new Float32Array(N), mv = sing(ml, S.mel); { const g = ml.length ? (S.melGain || 0.085) / (rms(mv) || 1) : 0, w = sing(ml2, S.mel2), h = ml2.length ? (S.mel2Gain || 0.08) / (rms(w) || 1) : 0; for (let i = 0; i < N; i++) mv[i] = mv[i] * g + w[i] * h; } const mr = 1, [mL, mR] = ml.length + ml2.length ? reverb(mv, { size: 0.86, pre: 0.025 }) : [mv, mv];
  const [aL, aR] = S.amb ? ambience(N, S.amb, x => { let q = am.length - 1; while (q > 0 && am[q][0] > x) q--; return x < am[0][0] ? am[0][1] * x / am[0][0] : am[q][1]; }, S.seed) : [new Float32Array(N), new Float32Array(N)], ag = S.amb ? (S.ambGain || 0.06) / (rms(aL) || 1) : 0;
  // ambiance du solo
  const beat = 60 / S.bpm, both = new Float32Array(N); for (let i = 0; i < N; i++) both[i] = l1[i] + l2[i] * 0.8 + (cL[i] + cR[i]) * 0.7;
  const e1 = echo(both, beat * (LD.time || 0.75), LD.echo, 0.75 * LD.echo), e2 = echo(both, beat * (LD.time ? LD.time * 1.5 : 1), LD.echo, 0.69 * LD.echo), [vL, vR] = reverb(both, { size: LD.size || 0.87, pre: 0.03 }), vg = LD.room, WD = 1 - (rig.width ?? 0.88);
  // répartition : la partie jouée va sur la piste du joueur
  const own = new Float32Array(N); for (let q = 0; q < secs.length; q++) { const a = Math.round((secs[q].t - 0.01) * SR), b = q + 1 < secs.length ? Math.round((secs[q + 1].t - 0.01) * SR) : N; if (secs[q].play === 'riff') own.fill(1, Math.max(0, a), b); } let sm = 0; for (let i = 0; i < N; i++) { sm += (own[i] - sm) * 0.004; own[i] = sm; }
  const G = [new Float32Array(N), new Float32Array(N)], B = [new Float32Array(N), new Float32Array(N)];
  const gn = 0.15 / rms(gL), gm = 0.15 / rms(gR), ln = 0.17 / (rms(l1) || 1), hn = hm.length ? 0.115 / rms(l2) : 0, cg = cl.length ? 0.13 / rms(cL) : 0, bn = 0.17 * (S.bass || 1) / rms(bd), RG = rig.guitars ?? 1, DG = rig.drums ?? 1;
  for (let i = 0; i < N; i++) {
    const a = gL[i] * gn, b = gR[i] * gm, o = own[i], rg = 0.80 + 0.20 * o, k = duck[i];
    const Lg = (a * (1.07 - WD) + b * WD) * rg * RG, Rg = (b * (1.07 - WD) + a * WD) * rg * RG, ps = 0.88;
    G[0][i] = Lg * o * ps + l1[i] * ln * 0.92 + e1[i] * ln * 0.8 + vL[i] * ln * vg + cL[i] * cg; G[1][i] = Rg * o * ps + l1[i] * ln * 0.8 + e2[i] * ln * 0.8 + vR[i] * ln * vg + cR[i] * cg;
    const h = l2[i] * hn, bb = (bd[i] * bn + sub[i]) * k; B[0][i] = Lg * (1 - o * ps) + h * 0.55 + bb + (dL[i] * 0.50 + rL[i] * wet) * DG + aL[i] * ag + pL[i] * 1.6 + pd[0][i] * pg * 0.75 + (mv[i] * 0.85 + mL[i] * 1.3) * mr; B[1][i] = Rg * (1 - o * ps) + h + bb + (dR[i] * 0.50 + rR[i] * wet) * DG + aR[i] * ag + pR[i] * 1.6 + pd[1][i] * pg * 0.75 + (mv[i] + mR[i] * 1.3) * mr;
  }
  // mastering : le gain est calculé sur la somme puis appliqué aux deux pistes
  for (const b of [...G, ...B]) filt(b, ['ls', 90, 0.7, 1], ['pk', 320, 0.8, -1.5], ['hs', 7500, 0.7, 2.5], ...(rig.eq || []));
  const LA = 220, drive = 1.45 * (rig.drive || 1); let env = 0, slow = 0; const pk = new Float32Array(N); for (let i = 0; i < N; i++) pk[i] = Math.max(Math.abs(G[0][i] + B[0][i]), Math.abs(G[1][i] + B[1][i])) * drive;
  const mx = new Float32Array(N); { const q = new Int32Array(N); let h = 0, tl = 0; for (let i = 0; i < N + LA; i++) { if (i < N) { while (tl > h && pk[q[tl - 1]] <= pk[i]) tl--; q[tl++] = i; } const c = i - LA; if (c >= 0) { while (q[h] < c) h++; mx[c] = pk[q[h]]; } } }
  for (let i = 0; i < N; i++) { slow += (pk[i] * pk[i] - slow) * 0.0002; const cg2 = 1 / Math.max(1, Math.pow(Math.sqrt(slow) / 0.42, 0.35)); const want = Math.max(1, mx[i] * cg2 / 0.93); env = want > env ? env + (want - env) * 0.03 : env + (want - env) * 0.0005; const g = drive * cg2 / Math.max(1, env); const fade = Math.min(1, (N - i) / (SR * 1.2)); for (const b of [...G, ...B]) b[i] *= g * fade; }
  // relief : les passages calmes restent en dessous des refrains (S.dyn : écart en décibels pour une intensité nulle)
  if (S.dyn) { let v = -1; for (let q = 0, i = 0; i < N; i++) { while (q + 1 < secs.length && i / SR >= secs[q + 1].t - 0.05) q++; const w = 10 ** (S.dyn * (secs[q].i - 1) / 20); v = v < 0 ? w : v + (w - v) * 0.00025; for (const b of [...G, ...B]) b[i] *= v; } }
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(G[0][i] + B[0][i]), Math.abs(G[1][i] + B[1][i])); const nrm = 0.95 / peak; for (const b of [...G, ...B]) for (let i = 0; i < N; i++) b[i] *= nrm;
  wav(join(TMP, S.id + '-g.wav'), ...G); wav(join(TMP, S.id + '-b.wav'), ...B);
  for (const [k, br] of [['g', '80k'], ['b', '112k']]) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(TMP, `${S.id}-${k}.wav`), '-c:a', 'libmp3lame', '-b:a', br, '-map_metadata', '-1', join(OUT, `${S.id}-${k}.mp3`)]);
  const r3 = x => Math.round(x * 1000) / 1000, group = {}; for (const [tt, k] of dr) (group[k] ||= []).push(r3(tt));
  writeFileSync(join(here, `../src/songs/${S.id}.json`), JSON.stringify({ id: S.id, title: S.title, style: S.style, bpm: S.bpm, ...(Z !== 16 && { div: Z }), theme: S.theme, level: S.stars, t0: r3(lead0), dur: r3(N / SR), len: N, sections: secs.map(s => ({ ...s, t: r3(s.t) })), ...(S.sections.some(s => s.x) && { beats: [...grid, t, 2 * t - grid.at(-1), 3 * t - 2 * grid.at(-1)].map(r3) }), drums: group, riff: ev.r.map(n => n.map(r3)), lead: ev.l.map(n => n.map(r3)), bass: bs.sort((a, b) => a.t - b.t).map(n => [r3(n.t), n.m - S.low + 12]) }));
  console.log(S.title, dur.toFixed(1) + 's', 'rms', rms(G[0].map((x, i) => x + B[0][i])).toFixed(3), 'guitare', rms(G[0]).toFixed(3), 'groupe', rms(B[0]).toFixed(3), 'crête', nrm.toFixed(2), (Date.now() - t00) + 'ms');
}
if (!process.env.KEEP) for (const k of 'gb') rmSync(join(TMP, `${only}-${k}.wav`));
