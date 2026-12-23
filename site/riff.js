// Le riff jouable du site : le vrai manche, les vraies règles et le vrai rendu final du jeu, posés sur un plan filmé dans le jeu.
import * as THREE from 'three';
import { Highway } from '../src/highway.js'; import { Post } from '../src/post.js'; import { Game } from '../src/game.js'; import { U, clamp } from '../src/shared.js';

const AVANT = -2.6, TIC = [-2.4, -1.8, -1.2, -0.6], VIS = 1.5;
// le plan filmé est déjà étalonné : on défait la courbe pour que le rendu final du jeu la refasse à l'identique, manche compris
const FOND = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, k: { value: new THREE.Vector2(1, 1) }, on: { value: 0 }, uKick: U.uKick }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 k; uniform float on,uKick;
  void main(){ vec3 y=min(pow(texture2D(t,(v-.5)*k+.5).rgb,vec3(2.2)),.96),a=2.51-2.43*y,b=.59*y-.03; vec3 x=(b+sqrt(max(b*b+4.*a*.14*y,0.)))/(2.*a); x=pow(max(x,0.),vec3(1./1.17))/1.02; vec2 c=v-.5; x/=1.-smoothstep(.18,.62,dot(c,c))*.5; gl_FragColor=vec4(x*on*(.62+.10*uKick),1.); }` });

export async function riff({ canvas, video, base, on }) {
  const D = await fetch(base + 'riff.json').then(r => r.json()), R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  const post = new Post(R), hw = new Highway(4), fond = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), FOND); q.frustumCulled = false; fond.add(q); await hw.ready;
  const phone = matchMedia('(pointer:coarse)').matches; post.quality(phone ? 0 : 4, phone ? 'fxaa' : 'smaa'); hw.setShape('galet'); hw.vis = VIS; hw.beats = D.beats; U.uRimA.value.setRGB(1, 0.25, 0.6); U.uRimB.value.setRGB(0.35, 0.3, 1);
  const tex = new THREE.VideoTexture(video); tex.colorSpace = THREE.NoColorSpace; FOND.uniforms.t.value = tex;

  let G = null, etat = 'demo', t = AVANT, visible = false, lt = 0, W = 0, H = 0, net = 1, lent = 0, ctx = null, bufs = null, gG = null, at0 = 0, src = [], hit = 0, miss = 0;
  const partie = bot => new Game(D.notes, 1, { bot, nofail: true, lanes: 4, on: { hit: (l, pf, n, e) => { hw.strike(l, false, pf); if (!bot) { hit++; guitare(1); on.coup?.(l, pf, G); } }, miss: l => { if (!bot) { miss++; guitare(0); on.rate?.(l, G); } }, drop: () => { if (!bot) guitare(0); } } });
  const guitare = v => gG && gG.gain.setTargetAtTime(v ? 1 : 0.03, ctx.currentTime, v ? 0.004 : 0.02);
  const taille = () => { const r = canvas.getBoundingClientRect(); W = Math.max(2, r.width); H = Math.max(2, r.height); const px = Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.5, Math.sqrt(2.6e6 / (W * H))) * net; R.setPixelRatio(px); R.setSize(W, H, false); post.size(Math.round(W * px), Math.round(H * px)); hw.resize(W, H); };
  const couvre = () => { const v = (video.videoWidth || 16) / (video.videoHeight || 9), a = W / H; FOND.uniforms.k.value.set(a < v ? a / v : 1, a < v ? 1 : v / a); FOND.uniforms.on.value += ((video.readyState > 1 ? 1 : 0) - FOND.uniforms.on.value) * 0.08; };
  const demo = () => { etat = 'demo'; G = partie(true); t = AVANT + 1.6; }; demo();
  function image(n) {
    if (!visible) return; requestAnimationFrame(image); const raw = n - lt, dt = clamp(raw / 1000, 0, 0.05); lt = n; if (!raw) return;
    if (etat === 'jeu') { const v = ctx.currentTime - at0 - (ctx.outputLatency || ctx.baseLatency || 0); t += dt; if (Math.abs(v - t) > 0.05) t = v; else t += (v - t) * 0.12; } else t += dt;
    G.update(t, dt); if (etat === 'demo' && t > D.fin + 1) demo(); if (etat === 'jeu' && t > D.fin + 0.5) fin(); if (etat === 'jeu') on.temps?.(clamp(t / D.fin), t < 0 ? TIC.filter(x => x > t).length : 0);
    const i = hw.last(D.beats, t, x => x); U.uTime.value += dt; U.uKick.value = t >= 0 && i >= 0 && i % 2 === 0 ? Math.exp(-(t - D.beats[i]) * 9) : U.uKick.value * Math.exp(-dt * 9); hw.u.uMeter.value += (G.meter - hw.u.uMeter.value) * 0.1; couvre(); hw.update(t, dt, G);
    post.render(() => { R.render(fond, cam); R.clearDepth(); R.render(hw.scene, hw.cam); });
    // machine lente : on baisse la définition plutôt que la cadence
    if (raw < 250) { lent += (raw - lent) * 0.05; if (lent > 24 && net > 0.5) { net = Math.max(0.5, net * 0.8); lent = 12; taille(); } }
  }
  async function son() { if (!ctx) { ctx = new (self.AudioContext || self.webkitAudioContext)({ latencyHint: 'interactive' }); const out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); gG = ctx.createGain(); gG.connect(out); ctx.out = out; } const r = ctx.resume(); bufs ||= Promise.all(['b', 'g'].map(k => fetch(`${base}riff-${k}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)))); await r; return bufs; }
  const silence = () => { for (const s of src) try { s.stop(); } catch {} src = []; };
  function fin() { const n = hit + miss, a = n ? hit / n : 0; etat = 'fin'; on.fin?.({ a, serie: G.best, score: Math.round(G.score) }); demo(); etat = 'demo'; }
  taille(); new ResizeObserver(taille).observe(canvas);
  return {
    get etat() { return etat; }, get G() { return G; }, get t() { return t; },
    voir(v) { if (v && !visible) { visible = true; lt = performance.now(); lent = 12; requestAnimationFrame(image); } else if (!v) visible = false; },
    async jouer() { const [b, g] = await son(); silence(); G = partie(false); hit = miss = 0; gG.gain.cancelScheduledValues(0); gG.gain.value = 1; at0 = ctx.currentTime - AVANT + 0.05; for (const [x, o] of [[b, ctx.out], [g, gG]]) { const s = ctx.createBufferSource(); s.buffer = x; s.connect(o); s.start(at0); src.push(s); }
      for (const [i, x] of TIC.entries()) { const o = ctx.createOscillator(), v = ctx.createGain(), a = at0 + x; o.type = 'square'; o.frequency.value = i ? 880 : 1320; v.gain.setValueAtTime(0.0001, a); v.gain.exponentialRampToValueAtTime(0.16, a + 0.002); v.gain.exponentialRampToValueAtTime(0.0004, a + 0.07); o.connect(v); v.connect(ctx.out); o.start(a); o.stop(a + 0.08); src.push(o); } t = AVANT; etat = 'jeu'; },
    stop() { silence(); demo(); },
    appuie(l, ts) { if (etat === 'jeu') G.press(l, t - clamp((performance.now() - ts) / 1000, 0, 0.05)); }, lache(l) { if (etat === 'jeu') G.release(l, t); },
    corde(x) { const r = canvas.getBoundingClientRect(); let b = 0, d = 1e9; for (let l = 0; l < 4; l++) { const e = Math.abs(hw.at(l)[0] - (x - r.left)); if (e < d) { d = e; b = l; } } return b; },
  };
}
