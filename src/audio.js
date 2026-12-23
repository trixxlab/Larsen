// Lecture des deux pistes, horloge lissée, bruits de jeu.
import { tr } from './i18n.js';
import { cri } from './cris.js'; import { Foule } from './foule.js';
import { SONGS_META } from './songs.js'; import { stretch } from './stretch.js';
const BASE = 0.92, KNEE = 0.82;
export class AudioEngine {
  constructor() { this.ctx = null; this.cache = new Map(); this.offset = 0; this.playing = false; this.vol = 1; this.sfx = 1; this.rate = 1; this.stretcher = stretch; }
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const C = window.AudioContext || window.webkitAudioContext, c = (this.ctx = new C({ latencyHint: 'interactive' })); c.resume();
    this.master = c.createGain(); this.master.gain.value = 0.9 * this.vol; this.meter = c.createAnalyser(); this.meter.fftSize = 2048; this.master.connect(this.meter); this.spec = c.createAnalyser(); this.spec.fftSize = 1024; this.spec.smoothingTimeConstant = 0.2; this.spec.minDecibels = -78; this.spec.maxDecibels = -14; this.meter.connect(this.spec); this.sb = new Uint8Array(512); this.niv = [0, 0, 60, 60]; this.route();
    // renfort des moments forts : graves relevés avant un écrêteur doux, sans retard ; la marge vient d'un niveau de base plus bas
    this.bus = c.createGain(); this.low = c.createBiquadFilter(); this.low.type = 'lowshelf'; this.low.frequency.value = 105; this.low.gain.value = 0; this.deep = c.createBiquadFilter(); this.deep.type = 'peaking'; this.deep.frequency.value = 58; this.deep.Q.value = 0.9; this.deep.gain.value = 0; this.lift = c.createGain(); this.lift.gain.value = BASE / 2; this.soft = c.createWaveShaper(); this.soft.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = (i / 2048 - 1) * 2, a = Math.abs(x), y = a < KNEE ? a : KNEE + (1 - KNEE) * Math.tanh((a - KNEE) / (1 - KNEE)); return Math.sign(x) * y; }); this.sourd = c.createBiquadFilter(); this.sourd.type = 'lowpass'; this.sourd.frequency.value = 20000; this.sourd.Q.value = 0.4; this.ek = 0; this.bus.connect(this.sourd); this.sourd.connect(this.low); this.low.connect(this.deep); this.deep.connect(this.lift); this.lift.connect(this.soft); this.soft.connect(this.master);
    this.gB = c.createGain(); this.gG = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000;
    // fichier du joueur : pas de piste guitare séparée, on creuse donc ses fréquences quand une note est ratée
    this.dip = [[420, 0.7], [1100, 0.6], [2600, 0.7]].map(([f, q]) => { const b = c.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = f; b.Q.value = q; b.gain.value = 0; return b; }); this.gB.connect(this.dip[0]); this.dip[0].connect(this.dip[1]); this.dip[1].connect(this.dip[2]); this.wah = c.createBiquadFilter(); this.wah.type = 'peaking'; this.wah.Q.value = 1.6; this.wah.gain.value = 0; this.dip[2].connect(this.wah); this.wah.connect(this.bus); this.vib = c.createDelay(0.03); this.vib.delayTime.value = 0; this.vibO = c.createOscillator(); this.vibA = c.createGain(); this.vibO.frequency.value = 6.2; this.vibA.gain.value = 0; this.vibO.connect(this.vibA); this.vibA.connect(this.vib.delayTime); this.vibO.start(); this.gG.connect(this.lp); this.lp.connect(this.vib); this.vib.connect(this.bus); this.fx = c.createGain(); this.fx.gain.value = 0.5 * this.sfx / Math.max(0.05, this.vol); this.fx.connect(this.master);
    const n = c.sampleRate * 0.6 | 0; this.noise = c.createBuffer(1, n, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  // instant, sur l'horloge audio, où passe le temps t du morceau
  when(t) { return this.at0 + (t - this.from) / this.rate; }
  // k : force 0..1,5 du renfort, à partir de l'instant at
  boost(k, at = 0) { if (!this.ctx) return; const t = Math.max(at, this.ctx.currentTime), up = k > 0.001; for (const [p, v] of [[this.low.gain, 3.4 * k], [this.deep.gain, 3 * k], [this.lift.gain, BASE / 2 * (1 + 0.10 * Math.min(1, k))]]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, up ? 0.012 : 0.35); } this.bk = k; }
  // chute de basse au départ d'un moment, puis coup de grave sous chaque grosse caisse
  sub(at, f, f2, d, v) { const c = this.ctx; if (!c || !this.playing) return; const t = Math.max(at, c.currentTime), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(this.lift); o.start(t); o.stop(t + d + 0.02); (this.subs ||= new Set()).add(o); o.onended = () => { this.subs.delete(o); g.disconnect(); }; }
  drop(at, k, d) { this.sub(at, 88, 33, d, 0.42 * k); } thump(at, k) { this.sub(at, 72, 46, 0.13, 0.26 * k); }
  // sortie normale, ou de secours par un élément <audio> (chemin différent dans le navigateur)
  route() {
    const c = this.ctx; if (!c) return; this.master.disconnect(); this.master.connect(this.meter); if (this.el) { this.el.pause(); this.el.srcObject = null; this.el = null; }
    if (this.alt && c.createMediaStreamDestination) { const d = c.createMediaStreamDestination(); this.master.connect(d); this.el = new Audio(); this.el.srcObject = d.stream; this.el.play().catch(() => { this.alt = false; this.route(); }); } else this.master.connect(c.destination);
  }
  // contexte neuf : évite de rester accroché à une sortie débranchée. À appeler depuis un clic.
  renew() { const old = this.ctx; this.stop(); this.ctx = null; this.gv = null; this.init(); old?.close?.().catch(() => {}); }
  volume(k = 1) { if (!this.ctx) return; const t = this.ctx.currentTime; this.master.gain.cancelScheduledValues(0); this.master.gain.setTargetAtTime(0.9 * this.vol * k, t, 0.03); this.fx.gain.value = 0.5 * this.sfx / Math.max(0.05, this.vol); }
  // ce que l'on entend vraiment : graves et aigus de 0 à 1, normalisés sur le volume du moment (enceintes, vumètres)
  ecoute(dt) {
    if (!this.spec || this.ctx.state !== 'running') return null; const b = this.sb, N = this.niv; this.spec.getByteFrequencyData(b); let lo = 0, hi = 0; for (let i = 1; i < 4; i++) lo = Math.max(lo, b[i]); for (let i = 60; i < 180; i++) hi += b[i]; hi /= 120; if (lo < 12 && hi < 3) return null;
    N[2] = Math.max(lo, N[2] - dt * 12, 60); N[3] = Math.max(hi, N[3] - dt * 10, 24); const a = Math.max(0, (lo / N[2] - 0.62) / 0.38) ** 1.5, c = Math.max(0, (hi / N[3] - 0.35) / 0.65) ** 1.3; N[0] = a > N[0] ? N[0] + (a - N[0]) * Math.min(1, dt * 45) : N[0] * Math.exp(-dt * 9); N[1] = c > N[1] ? N[1] + (c - N[1]) * Math.min(1, dt * 45) : N[1] * Math.exp(-dt * 12); return N;
  }
  level() { const d = new Float32Array(2048); this.meter.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; return Math.sqrt(s / 2048); }
  async test() {
    this.renew(); const c = this.ctx; await Promise.race([c.resume(), new Promise(r => setTimeout(r, 800))]); const t0 = c.currentTime; let m = 0;
    for (const [i, f] of [[0, 110], [1, 165], [2, 220], [3, 330]]) setTimeout(() => { this.tone(f, f, 0.45, 0.7); this.tone(f * 1.5, f * 1.5, 0.45, 0.5); }, i * 260);
    for (let i = 0; i < 24; i++) { await new Promise(r => setTimeout(r, 60)); m = Math.max(m, this.level()); } return { state: c.state, moves: c.currentTime - t0 > 0.5, level: m };
  }
  async load(id, onP = () => {}) {
    if (this.cache.has(id)) return this.cache.get(id);
    const S = SONGS_META.find(s => s.id === id), got = [0, 0], tot = [1, 1];
    const one = async (k, i) => {
      const r = await fetch(`./audio/${id}-${k}.mp3`); if (!r.ok) throw new Error('audio ' + r.status); tot[i] = +r.headers.get('content-length') || S.dur * (i ? 16000 : 12000);
      let ab; if (r.body?.getReader) { const rd = r.body.getReader(), ch = []; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); got[i] += value.length; onP(Math.min(0.9, (got[0] + got[1]) / (tot[0] + tot[1]) * 0.9)); } ab = await new Blob(ch).arrayBuffer(); } else ab = await r.arrayBuffer();
      return new Promise((ok, ko) => { const p = this.ctx.decodeAudioData(ab, ok, ko); p?.catch?.(ko); });
    };
    const [g, b] = await Promise.all([one('g', 0), one('b', 1)]);
    // certains décodeurs gardent le silence ajouté par l'encodeur MP3 : on le retire
    const skew = b.duration - S.len / 44100, lead = skew > 0.02 ? 1105 / 44100 : 0;
    const o = { g, b, lead }; this.cache.clear(); this.cache.set(id, o); onP(1); return o;
  }
  // fichier du joueur, décodé à la demande ; un seul gardé en mémoire (un morceau décodé pèse lourd)
  async own(id, get, onP = () => {}) {
    if (this.cache.has(id)) return this.cache.get(id); const f = await get(); if (!f) throw new Error(tr('fichier introuvable')); onP(0.2); this.cache.clear(); const dec = async x => { const ab = await x.arrayBuffer(); return new Promise((ok, ko) => { const p = this.ctx.decodeAudioData(ab, ok, ko); p?.catch?.(ko); }); };
    const o = { b: null, g: null, lead: 0 }; if (f.b) { let n = 0; const all = f.b.length + f.g.length, mix = async l => { let m = null; for (const x of l) { const d = await dec(x).catch(() => null); onP(0.2 + 0.7 * ++n / all); if (d) m = m ? this.sum(m, d) : d; } return m; }; o.b = await mix(f.b); o.g = await mix(f.g); if (!o.b) { o.b = o.g; o.g = null; } if (!o.b) throw new Error(tr('aucune piste lisible')); } else { onP(0.4); o.b = await dec(f); }
    this.cache.set(id, o); onP(1); return o;
  }
  sum(a, b) { const n = Math.max(a.length, b.length), ch = Math.max(a.numberOfChannels, b.numberOfChannels), o = this.ctx.createBuffer(ch, n, a.sampleRate); for (let c = 0; c < ch; c++) { const y = o.getChannelData(c); for (const x of [a, b]) { const d = x.getChannelData(Math.min(c, x.numberOfChannels - 1)); for (let i = 0; i < d.length; i++) y[i] += d[i]; } } return o; }
  // passage ralenti sans changer la hauteur : { b, g } couvrant [from, to] en secondes du morceau
  async slow(bufs, from, to, rate) { const c = this.ctx, l = bufs.lead || 0, L = [bufs.b, bufs.g].filter(Boolean), sr = L[0].sampleRate, a = Math.max(0, Math.floor((from + l) * sr)), z = Math.min(L[0].length, Math.ceil((to + l) * sr)), ch = L.flatMap(b => Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i).subarray(a, Math.min(z, b.length)))), y = await this.stretcher(ch, rate, sr); let k = 0; const out = L.map(b => { const o = c.createBuffer(b.numberOfChannels, y[0].length, sr); for (let i = 0; i < b.numberOfChannels; i++) o.copyToChannel(y[k++], i); return o; }); return { b: out[0], g: bufs.g ? out[1] : null, base: a / sr - l, rate }; }
  play(bufs, from = -1.5, k = 1) { // k : vitesse de lecture, le son monte avec
    this.stop(); const c = this.ctx, at = c.currentTime + 0.12, r = (this.rate = (bufs.rate || 1) * k), base = bufs.base ?? -(bufs.lead || 0), pos = (from - base) / r; this.at0 = at; this.from = from; this.k = k; this.src = [];
    for (const [b, g] of [[bufs.b, this.gB], [bufs.g, this.gG]]) if (b) { const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = k; s.connect(g); const p = bufs.rate ? pos : from + (bufs.lead || 0), sil = (bufs.rate ? Math.max(0, -pos) : Math.max(0, -from)) / k; s.start(at + sil, bufs.rate ? Math.max(0, p) : Math.max(0, from) + (bufs.lead || 0)); this.src.push(s); }
    this.gG.gain.cancelScheduledValues(0); this.gG.gain.value = 1; this.gB.gain.value = 1; for (const b of this.dip) { b.gain.cancelScheduledValues(0); b.gain.value = 0; } this.gv = 1; this.bufs = bufs; this.playing = true; this.solo = !!bufs.g; this.est = from - 0.12 * r; this.pw = performance.now();
  }
  stop() { for (const s of this.src || []) { try { s.stop(); } catch {} s.disconnect(); } this.src = []; this.playing = false; for (const o of this.subs || []) try { o.stop(); } catch {} if (this.ctx) { this.boost(0); this.etouffe(0); this.whammy(0); } }
  latency() { const c = this.ctx; return !c ? 0 : Math.min(0.3, (c.outputLatency || 0) || (c.baseLatency || 0)); }
  // la latence annoncée tremble de quelques millisecondes d'une image à l'autre : on la lisse
  lag(dt) { const l = this.latency(); this.ls = this.ls == null || Math.abs(l - this.ls) > 0.06 ? l : this.ls + (l - this.ls) * Math.min(1, dt * 0.8); return this.ls; }
  // temps musical entendu, lissé entre deux blocs audio
  time() {
    if (!this.playing) return this.est ?? 0; const now = performance.now(), rs = Math.max(0, (now - this.pw) / 1000), dt = rs * this.rate; this.pw = now; const raw = this.from + (this.ctx.currentTime - this.at0 - this.lag(rs)) * this.rate;
    if (this.ctx.state !== 'running') return this.est; this.est += dt; const e = raw - this.est; if (Math.abs(e) > 0.08 * this.rate) this.est = raw; else this.est += e * (1 - Math.exp(-rs * 3.6)); return this.est;
  }
  pause() { this.at = this.time(); this.stop(); }
  resume() { this.play(this.bufs, Math.max(this.bufs.rate ? this.bufs.base - 0.5 : -1, this.at - 1.2 * this.rate), this.k); return this.at; }
  // fin de concert : le morceau s'éteint en douceur sous les applaudissements
  fondu(d = 2.6) { const c = this.ctx; if (!c || !this.playing) return this.stop(); const l = this.src, g = [this.gB, this.gG].filter(Boolean), t = c.currentTime; for (const x of g) { x.gain.cancelScheduledValues(t); x.gain.setTargetAtTime(0, t, d / 4); } this.playing = false; this.boost(0); clearTimeout(this.fo); const o = this.src; this.fo = setTimeout(() => { if (this.src === o) this.stop(); }, d * 1000); void l; }
  // la piste s'emballe : souffle qui monte
  // cri du guitariste choisi
  cri(id, v = 0.6) { if (this.ctx && this.fx) cri(this.ctx, this.fx, id, v); }
  elan(k = 1) { this.burst(260, 0.9, 0.55, 0.32 * k, 'bandpass', 3800); this.tone(55, 110, 0.4, 0.16 * k, 'sine'); }
  guitar(on) { if (!this.playing) return; if (!this.solo) { const v = on ? 0 : -15, t = this.ctx.currentTime; if (this.gv === v) return; this.gv = v; for (const b of this.dip) { b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(v, t, on ? 0.006 : 0.02); } return; } const c = this.ctx, g = this.gG.gain, v = on ? 1 : 0.06; if (this.gv === v && on) return; this.gv = v; g.cancelScheduledValues(c.currentTime); g.setTargetAtTime(v, c.currentTime, on ? 0.006 : 0.02); }
  burst(f, q, d, v, type = 'bandpass', f2 = f) { const c = this.ctx; if (!c) return; const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b); b.connect(g); g.connect(this.fx); s.start(t, Math.random() * 0.2, d + 0.02); }
  tone(f, f2, d, v, type = 'sawtooth') { const c = this.ctx; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + d + 0.02); }
  miss() { const f = 180 + Math.random() * 160; this.burst(900 + Math.random() * 900, 4, 0.09, 0.5); this.tone(f, f * 0.72, 0.08, 0.16, 'square'); }
  ui() { this.burst(2600, 2, 0.05, 0.35); this.tone(110, 82, 0.12, 0.25); }
  // carillon des hauts faits : cloche d'acier en arpège, harmoniques inharmoniques, souffle d'air au départ
  haut(big = false) {
    const c = this.ctx; if (!c) return; const t0 = c.currentTime + 0.02, out = c.createGain(), d = c.createDelay(0.5), fb = c.createGain(), hp = c.createBiquadFilter(); out.gain.value = 0.9; d.delayTime.value = 0.21; fb.gain.value = 0.34; hp.type = 'highpass'; hp.frequency.value = 500; out.connect(this.fx); out.connect(hp); hp.connect(d); d.connect(fb); fb.connect(d); fb.connect(this.fx); this.burst(3200, 1.2, 0.35, 0.10, 'bandpass', 7800);
    const N = big ? [329.63, 493.88, 659.26, 830.61, 987.77, 1318.5] : [493.88, 659.26, 830.61, 1318.5]; N.forEach((f, i) => { const t = t0 + i * 0.085, last = i === N.length - 1, L = last ? 2.4 : 1.3; for (const [k, a, l] of [[1, 0.30, 1], [2.004, 0.13, 0.7], [2.76, 0.085, 0.38], [5.4, 0.045, 0.16]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * (last ? 1.15 : 0.8), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t + L * l); o.connect(g); g.connect(out); o.start(t); o.stop(t + L * l + 0.05); } });
    for (const f of [82.41, 123.47, 164.81]) { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), t = t0 + N.length * 0.085 - 0.085; o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(220, t + 1.6); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.075, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0004, t + 1.8); o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 1.9); } setTimeout(() => { try { fb.disconnect(); d.disconnect(); out.disconnect(); } catch {} }, 5200);
  }
  fury() { this.burst(300, 1, 0.9, 1, 'bandpass', 6000); this.tone(82, 330, 0.7, 0.3); this.tone(123, 494, 0.7, 0.2); }
  tick(hi) { this.tone(hi ? 1500 : 1000, hi ? 1400 : 950, 0.05, 0.6, 'square'); }
  boo() { this.burst(420, 1.2, 0.58, 0.7, 'bandpass', 220); this.tone(98, 40, 0.8, 0.4); }
}
Object.assign(AudioEngine.prototype, Foule);
