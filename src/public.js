// Le public : six silhouettes modelées dans Blender, neuf gestes calculés au démarrage. Chacun choisit le sien selon le morceau.
import * as THREE from 'three';
import { U, mat, clamp } from './shared.js'; import { model } from './models.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), FR = 32, sg = [-1, 1], Q = THREE.Quaternion, PI = Math.PI, W2 = PI * 2, L1 = 0.275, L2 = 0.25;
const OS = ['pelvis', 'chest', 'head', 'arm0', 'arm1', 'fore0', 'fore1', 'thigh0', 'thigh1', 'shin0', 'shin1', 'hair', 'phone'], NO = OS.length, NAMES = ['chevelu', 'costaud', 'casquette', 'queue', 'longue', 'crete'];
export const GESTES = ['calme', 'poing', 'tete', 'claps', 'cornes', 'vague', 'filme', 'saut', 'air']; const LOOP = [4, 2, 2, 2, 4, 4, 4, 2, 2];
// articulations au repos : mêmes valeurs que joints() dans blender/public.py
const J = (() => { const j = { pelvis: V(0, 0.95, 0), chest: V(0, 1.10, 0), head: V(0, 1.47, -0.005), hair: V(0, 1.52, -0.07) }; sg.forEach((s, i) => { const S = V(s * 0.185, 1.405, -0.005), E = S.clone().addScaledVector(V(s * 0.45, -0.89, 0).normalize(), L1), W = E.clone().addScaledVector(V(s * 0.28, -0.95, 0.10).normalize(), L2); j['arm' + i] = S; j['fore' + i] = E; j['w' + i] = W; j['thigh' + i] = V(s * 0.09, 0.90, 0); j['shin' + i] = V(s * 0.105, 0.49, 0.012); }); j.phone = j.w1.clone().addScaledVector(j.w1.clone().sub(j.fore1).normalize(), 0.115); return j; })();
const eu = (x, y = 0, z = 0) => new Q().setFromEuler(new THREE.Euler(x, y, z)), turn = (a, b) => new Q().setFromUnitVectors(a, b), pulse = (b, k = 1) => Math.pow(0.5 + 0.5 * Math.cos(W2 * b), k);

// une posture : b = temps écoulés dans la boucle. y : saut, c : flexion, p/t/h : bassin, torse, tête ; a : mains (repère du torse), tw : paumes
function geste(g, b) {
  const S = Math.sin, P = { y: 0, c: 0.06, dx: 0, p: [0, 0, 0], t: [0, 0, 0], h: [0, 0, 0], q: 0, a: [V(-0.30, 0.86, 0.10), V(0.30, 0.86, 0.10)], tw: [0, 0], f: 0 }, k = pulse(b, 1.5), up = Math.abs(S(PI * b));
  if (g === 0) { const w = S(W2 * b / 4); P.dx = w * 0.035; P.p[2] = -w * 0.03; P.t = [0.02 + k * 0.03, w * 0.05, w * 0.04]; P.h = [0.04 + k * 0.10, w * 0.10, 0]; P.c = 0.10 + k * 0.10; P.a[0].y += w * 0.02; P.a[1].y -= w * 0.02; }
  else if (g === 1) { P.y = up * 0.07; P.c = 0.12 + k * 0.30; P.t = [0.06 + k * 0.08, 0.16, 0.05]; P.h = [-0.10 + k * 0.22, -0.1, 0]; P.a[0] = V(-0.26, 1.62 + up * 0.34, 0.20 - up * 0.10); P.a[1] = V(0.27, 1.05 + up * 0.05, 0.20); }
  else if (g === 2) { const d = S(W2 * b); P.c = 0.22 + k * 0.22; P.p = [0.10 + k * 0.10, 0, 0]; P.t = [0.16 + k * 0.42, 0, d * 0.05]; P.h = [-0.18 + k * 0.85, 0, S(PI * b) * 0.12]; P.q = -0.35 + pulse(b + 0.22, 1.2) * 1.1; P.a = [V(-0.30, 1.0 + k * 0.05, 0.26), V(0.30, 1.0 + k * 0.05, 0.26)]; }
  else if (g === 3) { const d = 0.045 + 0.30 * Math.pow(Math.abs(S(PI * b / 2)), 0.8); P.c = 0.10 + pulse(b / 2, 3) * 0.16; P.t = [-0.04, 0, 0]; P.h = [-0.12 + pulse(b / 2, 2) * 0.12, 0, 0]; P.a = [V(-d, 1.88 - d * 0.25, 0.12), V(d, 1.88 - d * 0.25, 0.12)]; P.tw = [-1.2, 1.2]; }
  else if (g === 4) { const w = S(W2 * b / 4); P.dx = w * 0.03; P.c = 0.10 + k * 0.16; P.t = [0.02, -0.14, -0.05 + w * 0.05]; P.h = [-0.06 + k * 0.24, 0.08, 0]; P.a[1] = V(0.24 + w * 0.05, 1.86 + k * 0.05, 0.12); P.a[0] = V(-0.29, 0.92, 0.12); }
  else if (g === 5) { const w = S(W2 * b / 4); P.dx = w * 0.06; P.c = 0.10; P.p[2] = -w * 0.05; P.t = [-0.05, 0, -w * 0.13]; P.h = [-0.14, 0, w * 0.10]; P.a = [V(-0.22 + w * 0.10, 1.86, 0.08), V(0.22 + w * 0.10, 1.86, 0.08)]; }
  else if (g === 6) { const w = S(W2 * b / 4); P.dx = w * 0.015; P.t = [-0.02, -0.10, 0]; P.h = [-0.10, 0.10, -0.04]; P.a[1] = V(0.13, 1.72 + w * 0.012, 0.30); P.a[0] = V(-0.02, 1.56, 0.30); P.tw = [0, 2.6]; P.f = 1; }
  else if (g === 7) { const j = Math.pow(Math.abs(S(PI * b / 2)), 0.75), l = pulse(b / 2, 4); P.y = j * 0.30; P.c = 0.10 + l * 0.62; P.t = [0.02 + l * 0.18, 0, 0]; P.h = [-0.16 + l * 0.30, 0, 0]; P.q = -0.25 + l * 0.7; P.a = [V(-0.24, 1.66 + j * 0.24, 0.12), V(0.24, 1.66 + j * 0.24, 0.12)]; }
  else { P.c = 0.24 + k * 0.10; P.p[0] = -0.06; P.t = [-0.16 + k * 0.05, 0.22, 0.06]; P.h = [0.10 + k * 0.34, -0.1, 0.05]; P.a = [V(-0.06, 1.08 + S(W2 * b * 2) * 0.07, 0.25), V(0.46, 1.34 + S(W2 * b / 2) * 0.03, 0.22)]; P.tw = [0.4, 2.2]; }
  return P;
}
function matrices(P, out, o) {
  const M = {}, put = (n, p, q, k = 1) => { const m = new THREE.Matrix4().compose(p, q, V(k, k, k)); M[n] = m.multiply(new THREE.Matrix4().makeTranslation(-J[n].x, -J[n].y, -J[n].z)); return M[n]; }, at = (m, v) => v.clone().applyMatrix4(m), drop = 0.82 * (1 - Math.cos(P.c));
  const qp = eu(...P.p), qc = qp.clone().multiply(eu(...P.t)), qh = qc.clone().multiply(eu(...P.h)); put('pelvis', V(P.dx, J.pelvis.y + P.y - drop, 0), qp); put('chest', at(M.pelvis, J.chest), qc); put('head', at(M.chest, J.head), qh); put('hair', at(M.head, J.hair), qh.clone().multiply(eu(P.q - P.h[0] * 0.6)));
  for (let i = 0; i < 2; i++) {
    const s = sg[i], T = at(M.chest, P.a[i]), hi = clamp((P.a[i].y - 1.25) / 0.5), S = at(M.chest, J['arm' + i].clone().add(V(-s * 0.02 * hi, 0.045 * hi, 0))), d = T.clone().sub(S), l = clamp(d.length(), 0.08, 0.519); d.normalize(); const x = (L1 * L1 - L2 * L2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)), po = V(s * (0.9 - hi * 0.2), -0.6 + hi * 0.2, -0.35 + hi * 0.55); po.addScaledVector(d, -po.dot(d)).normalize();
    const E = S.clone().addScaledVector(d, x).addScaledVector(po, h), w = S.clone().addScaledVector(d, l), a0 = J['fore' + i].clone().sub(J['arm' + i]).normalize().applyQuaternion(qc), qa = turn(a0, E.clone().sub(S).normalize()).multiply(qc), f = w.sub(E).normalize(), b0 = J['w' + i].clone().sub(J['fore' + i]).normalize().applyQuaternion(qa), qf = turn(b0, f).multiply(qa); if (P.tw[i]) qf.premultiply(new Q().setFromAxisAngle(f, P.tw[i]));
    put('arm' + i, S, qa); put('fore' + i, E, qf); const ql = eu(-P.c, 0, 0), qs = eu(P.c, 0, 0); put('thigh' + i, at(M.pelvis, J['thigh' + i]), ql); put('shin' + i, at(M['thigh' + i], J['shin' + i]), qs);
  }
  { const q = new Q(); M.fore1.decompose(V(0, 0, 0), q, V(0, 0, 0)); put('phone', at(M.fore1, J.phone), q, P.f || 0.0001); }
  OS.forEach((n, j) => { const e = M[n].elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out[o + j * 12 + r * 4 + c] = e[c * 4 + r]; });
}
function film() { const A = new Float32Array(NO * 12 * FR * GESTES.length); GESTES.forEach((_, g) => { for (let f = 0; f < FR; f++) matrices(geste(g, f / FR * LOOP[g]), A, (g * FR + f) * NO * 12); }); const t = new THREE.DataTexture(A, NO * 3, FR * GESTES.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }

const VS = `attribute vec2 aUv; attribute vec4 aBone,aW,aAnim; attribute vec3 aSk,aSh,aHr,aVe; uniform sampler2D tB; varying vec2 vUv; varying vec3 vW,vRa,vRb,vRc,vSk,vSh,vHr,vVe;
mat4 os(int b,int r){ int x=b*3; vec4 p=texelFetch(tB,ivec2(x,r),0),q=texelFetch(tB,ivec2(x+1,r),0),s=texelFetch(tB,ivec2(x+2,r),0); return mat4(p.x,q.x,s.x,0.,p.y,q.y,s.y,0.,p.z,q.z,s.z,0.,p.w,q.w,s.w,1.); }
mat4 pose(int r){ return os(int(aBone.x+.5),r)*aW.x+os(int(aBone.y+.5),r)*aW.y; }
void main(){ float mx=fract(aAnim.w)*1.002; mat4 S=pose(int(aAnim.x+.5))*(1.-aAnim.z)+pose(int(aAnim.y+.5))*aAnim.z; if(mx>.004) S=S*(1.-mx)+pose(int(aAnim.w))*mx;
 vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); float near=smoothstep(NEAR,distance(o.xz,cameraPosition.xz)); mat4 I=instanceMatrix*S; vec4 w=I*vec4(position,1.); w.y-=(1.-near)*2.2; vW=w.xyz; mat3 R=mat3(I); vRa=R[0]; vRb=R[1]; vRc=R[2]; vUv=aUv; vSk=aSk; vSh=aSh; vHr=aHr; vVe=aVe; gl_Position=projectionMatrix*viewMatrix*w; }`.replace('NEAR', '2.1,3.0');
const FS = `varying vec2 vUv; varying vec3 vW,vRa,vRb,vRc,vSk,vSh,vHr,vVe; uniform sampler2D tC,tN,tO; uniform float uPub;
void main(){ vec3 m=smoothstep(.22,.78,texture2D(tC,vUv).rgb),o=texture2D(tO,vUv).rgb; float ex=smoothstep(.14,.30,o.b); vec3 k0=mix(vec3(.020,.018,.022),vHr,ex),k1=mix(vVe.bgr*.12+vec3(.012,.013,.020),vVe,ex);
 vec3 al=mix(mix(mix(k0,mix(vSk,vec3(dot(vSk,vec3(.3,.5,.2))),.22)*.85,m.r),mix(vSh,vec3(.42,.36,.24)+vSh*.6,m.r),m.g),mix(mix(k1,vec3(.35,.36,.40),m.r),mix(vSh.bgr*.8+vec3(.02),vec3(.55,.8,1.),m.r),m.g),m.b); float em=m.r*m.g*m.b;
 vec3 N=normalize(mat3(vRa,vRb,vRc)*(texture2D(tN,vUv).xyz*2.-1.)),V=normalize(cameraPosition-vW); float ao=o.r*(.45+.55*smoothstep(-1.1,.45,vW.y)),nv=max(dot(N,V),0.),g=o.g;
 vec3 La=normalize(vec3(-4.6,5.2,-1.6)-vW),Lb=normalize(vec3(4.6,5.2,-1.6)-vW),Lc=normalize(vec3(0.,2.4,-1.)-vW); float a=max(dot(N,La)*.75+.25,0.),b=max(dot(N,Lb)*.75+.25,0.),c0=max(dot(N,Lc),0.),pw=.55+.65*uKick+uEnergy*.35;
 vec3 c=al*(uAmb*1.6*ao+(uRimA*a*a+uRimB*b*b)*1.15*pw*ao+uKey*c0*(.35+.3*uKick)*ao+(uKey*.55+(uRimA+uRimB)*.35)*(uPub*(.35+.65*max(dot(N,normalize(vec3(.1,.8,.6))),0.))+.05)*ao+uFlash*.8*c0);
 float f=pow(1.-nv,2.6)*max(-N.z*.6+.4+N.y*.5,0.); c+=(uRimA*smoothstep(.3,-.4,N.x)+uRimB*smoothstep(-.3,.4,N.x))*f*(.16+.34*g)*pw*ao; vec3 H=normalize(V+La); c+=uRimA*pow(max(dot(N,H),0.),12.+60.*g)*g*.5*pw; H=normalize(V+Lb); c+=uRimB*pow(max(dot(N,H),0.),12.+60.*g)*g*.5*pw;
 c=mix(c,vec3(.55,.8,1.)*1.5,em); float d=length(cameraPosition-vW); c=mix(uFog,c,exp(-d*uFogD)); gl_FragColor=vec4(min(c,vec3(4.)),1.); }`;
const lin = h => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; }, PEAU = [0xf0c2a0, 0xe0a883, 0xc98d63, 0x9a6540, 0x6b4229, 0x4a2c1c].map(lin), CHEV = [0x17110e, 0x2a1a12, 0x4a2f1c, 0x8a5a2c, 0xc49a56, 0x8a1c14, 0x1c2a6a, 0x6a6a70].map(lin), TEE = [0x141416, 0x1a1a1e, 0x101014, 0x3a0f12, 0x26262c, 0x5a5a60, 0x1c2430, 0x4a1a10].map(lin), VES = [0x2c4266, 0x3a5a84, 0x1c2a42, 0x141418, 0x5a6a80, 0x3a2418].map(lin);
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, pick = (w, r) => { let s = 0; for (const x of w) s += x; r *= s; for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return 0; };
// envies selon l'ambiance :      calme poing tete claps cornes vague filme saut air
const ENVIE = { claps: [0.2, 1, 0.6, 9, 0.8, 0, 0.4, 0.5, 0], attente: [6, 0.3, 0, 0.4, 0.8, 0, 1.2, 0, 0], doux: [2.5, 0.5, 0.5, 2, 1.5, 3.5, 2, 0, 0.2], normal: [0.8, 3, 2.6, 1.2, 2, 0.4, 0.6, 1, 0.4], refrain: [0, 4, 1, 1, 1.4, 0.8, 0.5, 4.5, 0.2], solo: [0.3, 1, 1, 1.4, 4, 0.8, 1.8, 0.4, 2.4], cassure: [0, 1.4, 7, 0, 1, 0, 0.2, 1.2, 0.3], reprise: [0, 2.4, 1, 0, 0.8, 0, 0.2, 7, 0], final: [0, 3.5, 1.4, 1.2, 2, 0.8, 0.8, 4, 0.4], decu: [7, 0, 0, 0, 0, 0, 0.6, 0, 0], ovation: [0, 3, 0, 5, 3, 1, 1, 3, 0] };
export class Public {
  constructor(scene) { this.scene = scene; this.l = []; this.pub = { value: 0 }; this.mood = ''; this.ready = model('public').then(({ G, T }) => this.build(G, T)); }
  // rangs en quinconce, un peu bousculés ; les premiers spectateurs servis sont répartis dans toute la salle
  build(G, T) {
    const place = []; for (let r = 0; r < 14; r++) { const z = 4.0 + r * 0.68, w = 5.4 + r * 0.55, n = Math.floor(w * 2 / 0.66); for (let c = 0; c <= n; c++) { const i = place.length, x = -w + c * 0.66 + (r % 2) * 0.33 + (rnd(i, 1) - 0.5) * 0.22; place.push([x, z + (rnd(i, 2) - 0.5) * 0.24, r]); } } this.total = place.length;
    this.P = place.map(([x, z, r], i) => ({ x, z, r, k: rnd(i, 3) + (r > 8 ? 1 : 0) })).sort((a, b) => a.k - b.k).map((p, i) => ({ ...p, i, m: pick([3, 1.6, 2.4, 2.2, 2.4, 1.3], rnd(i, 4)), s: 0.93 + rnd(i, 5) * 0.13, w: 0.95 + rnd(i, 6) * 0.12, a: (rnd(i, 7) - 0.5) * 0.7 + Math.atan2(p.x, p.z + 1.5) * 0.8, lag: (rnd(i, 8) - 0.5) * 0.14, g: 0, h: 0, mx: 0, next: 0, n: i }));
    const un = { tB: { value: film() }, tC: T.C, tN: T.N, tO: T.O, uPub: this.pub }; this.m = mat(VS, FS, {}, un); this.G = G; const M = new THREE.Matrix4(), q = new Q(), Y = V(0, 1, 0);
    // deux finesses par silhouette : près de la caméra et au fond
    for (const n of NAMES) for (const far of [0, 1]) { const src = G[far ? n + '2' : n], g = new THREE.InstancedBufferGeometry(); g.index = src.index; for (const k of ['position', 'aUv', 'aBone', 'aW']) g.setAttribute(k, src.attributes[k]); const cap = this.P.filter(p => NAMES[p.m] === n).length, at = {}; for (const [k, s] of [['aAnim', 4], ['aSk', 3], ['aSh', 3], ['aHr', 3], ['aVe', 3]]) { at[k] = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); g.setAttribute(k, at[k]); } at.aAnim.setUsage(THREE.DynamicDrawUsage); const m = new THREE.InstancedMesh(g, this.m, cap); m.frustumCulled = false; m.count = 0; this.scene.add(m); this.l.push({ m, at, far, k: NAMES.indexOf(n), ids: [] }); }
    for (const p of this.P) { p.M = new THREE.Matrix4().compose(V(p.x, -1.12 - p.r * 0.05, p.z), q.setFromAxisAngle(Y, PI + p.a).clone(), V(p.s * p.w, p.s, p.s * p.w)); p.c = [PEAU[pick([3, 4, 3, 2, 2, 1.5], rnd(p.i, 9))], TEE[Math.floor(rnd(p.i, 10) * TEE.length)], CHEV[pick([4, 4, 3, 2, 2, 0.7, 0.5, 0.8], rnd(p.i, 11))], VES[Math.floor(rnd(p.i, 12) * VES.length)]]; }
    this.quality(this.q || { crowd: 190 });
  }
  // la loge se visite sans personne devant l'objectif
  cache(non) { if (non === this.non) return; this.non = non; for (const b of this.l) b.m.visible = !non && b.ids.length > 0; }
  quality(q) { this.q = q; if (!this.P) return; const N = Math.min(q.crowd, this.P.length), fine = q.crowd >= 150; for (const b of this.l) { b.ids = this.P.filter(p => p.i < N && p.m === b.k && (p.r > (fine ? 4 : -1)) === !!b.far); b.m.count = b.ids.length; b.ids.forEach((p, i) => { b.m.setMatrixAt(i, p.M); ['aSk', 'aSh', 'aHr', 'aVe'].forEach((k, j) => b.at[k].setXYZ(i, ...p.c[j])); }); b.m.instanceMatrix.needsUpdate = true; for (const a of Object.values(b.at)) a.needsUpdate = true; b.m.visible = !this.non && b.ids.length > 0; } }
  // mood : ambiance voulue ; beat : temps ; les changements de geste se propagent en vague, pas d'un bloc
  update(beat, dt, mood, bpm) {
    if (!this.P || this.non) return; const T = U.uTime.value, k = bpm > 168 ? 0.5 : 1; if (mood !== this.mood) { const vite = mood === 'claps' || mood === 'reprise' || mood === 'refrain' || mood === 'final'; for (const p of this.P) p.next = Math.min(p.next, T + rnd(p.n++, 13) * (vite ? 0.45 : 1.6)); this.mood = mood; } const E = ENVIE[mood] || ENVIE.normal, row = (g, b) => { // Le son de salle tombe sur B[1], B[3]… même après 168 BPM.
      const u = (g === 3 && mood === 'claps' ? b - 1 : b * k) / LOOP[g]; return (u - Math.floor(u)) * FR; };
    for (const b of this.l) { const A = b.at.aAnim.array; for (let i = 0; i < b.ids.length; i++) { const p = b.ids[i]; if (T > p.next) { const g = pick(E, rnd(p.n++, 14)); if (g !== p.g) { p.h = p.g; p.g = g; p.mx = 1; } p.next = T + 4 + rnd(p.n, 15) * 7; } if (p.mx > 0) p.mx = Math.max(0, p.mx - dt * 2.6); const c = row(p.g, beat + p.lag), f = Math.floor(c), s = p.mx * p.mx * (3 - 2 * p.mx); A[i * 4] = p.g * FR + f; A[i * 4 + 1] = p.g * FR + (f + 1) % FR; A[i * 4 + 2] = c - f; A[i * 4 + 3] = p.h * FR + Math.floor(row(p.h, beat + p.lag)) + s * 0.99; } b.at.aAnim.needsUpdate = true; }
  }
}
