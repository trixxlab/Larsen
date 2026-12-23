// Les cinq guitaristes de la loge : silhouettes, points d'accroche, pelage en coquilles, tentacules, tartines, accessoires et guitares.
import * as THREE from 'three';
import { U, mat, clamp, lerp, ADD } from './shared.js';
import { model, skin, free } from './models.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), t1 = V(), t2 = V(), t3 = V();
// gros : taille de la tête. tete, visage, cou, dos : où se posent les accessoires [x, y, z, taille, inclinaison avant, inclinaison côté]
export const GENS = {
  coq: { h: 1.0, w: 1.02, col: 0x17141a, gros: 1.24, queue: -0.85, tete: [0, 0.262, -0.012, 0.98, -0.12, 0.10], visage: [0, 0.236, 0.118, 1.42], nez: [0, 0.196, 0.165, 1.15], cou: [0, 0.012, 0.045, 1.38], dos: [0, 0.23, -0.175, 1] },
  grillepain: { h: 1.0, w: 1.06, col: 0x26262c, gros: 1.2, pain: 1, tete: [0, 0.312, 0, 1.05, 0, 0.10], visage: [0, 0.206, 0.142, 1.92], nez: [0, 0.196, 0.120, 1.15], cou: [0, 0.0, 0.02, 1.06], dos: [0, 0.23, -0.155, 1] },
  papy: { h: 0.98, w: 0.92, col: 0x6a0c18, coat: 1, gros: 1.2, tete: [0, 0.262, -0.018, 0.93, -0.10, 0.06], visage: [0, 0.190, 0.112, 1.0], nez: [0, 0.176, 0.112, 1.05], cou: [0, 0.0, 0.03, 1.0], dos: [0, 0.23, -0.150, 1] },
  pieuvra: { h: 1.02, w: 0.86, col: 0x2c0a5a, coat: 1, gros: 1.12, tenta: 1, tete: [0, 0.545, -0.165, 0.86, -0.62, 0.0], visage: [0, 0.186, 0.116, 1.30], nez: [0, 0.166, 0.094, 0.9], cou: [0, 0.0, 0.0, 0.94], dos: [0, 0.20, -0.135, 1] },
  brushing: { h: 1.08, w: 1.20, col: 0xe8e0d4, gros: 1.08, tete: [0, 0.505, 0.055, 0.94, 0.16, 0.12], visage: [0, 0.200, 0.156, 1.12], nez: [0, 0.186, 0.146, 1.0], cou: [0, 0.0, 0.055, 1.20], dos: [0, 0.23, -0.190, 1.05] },
};
export const ANCIENS = { vesper: { gros: 1, tete: [0, 0.228, -0.012, 1.0, -0.06, 0.06], visage: [0, 0.165, 0.118, 1], nez: [0, 0.165, 0.108, 0.9], cou: [0, 0, 0.02, 0.98], dos: [0, 0.23, -0.145, 1] }, ivoire: { gros: 1, tete: [0, 0.228, -0.012, 1.0, -0.06, 0.06], visage: [0, 0.222, 0.152, 1.5], nez: [0, 0.042, 0.358, 0.95], cou: [0, 0, 0.02, 0.98], dos: [0, 0.23, -0.150, 1] }, magne: { gros: 1, tete: [0, 0.262, -0.012, 1.12, -0.04, 0.04], visage: [0, 0.180, 0.135, 1.1], nez: [0, 0.180, 0.13, 1], cou: [0, 0, 0.03, 1.2], dos: [0, 0.23, -0.19, 1.05] } };
// attaches de sangle des guitares : [talon, corne]
const SANGLE = { fleche: [[-0.46, 0.33, 0], [0.13, 0.10, 0]], etoile: [[-0.445, 0, 0], [0.235, 0.215, 0]], lame: [[-0.408, 0, 0], [0.300, 0.198, 0]], siamoise: [[-0.441, -0.07, 0], [0.255, 0.215, 0]], fendeuse: [[-0.300, 0, 0.018], [0.090, 0.150, 0]], vertebre: [[-0.300, 0, 0], [0.10, 0.100, 0.026]], thon: [[-0.465, 0, 0], [0.120, 0.128, 0]], bucheronne: [[-0.496, 0, 0], [0.088, 0.225, 0]], serrano: [[-0.426, 0, -0.02], [0.080, 0.095, -0.01]], concession: [[-0.440, 0, 0], [0.120, 0.126, 0]], tension: [[-0.500, -0.066, 0], [0.050, 0.215, 0]], trone: [[-0.440, 0, 0], [0.100, 0.155, 0]], brasero: [[-0.375, 0, -0.01], [0.060, 0.170, -0.01]], veuve: [[-0.444, 0, 0], [0.030, 0.095, 0]], cavendish: [[-0.440, -0.300, 0], [0.200, 0.255, -0.008]], blaster: [[-0.450, -0.02, 0], [0.118, 0.160, -0.02]] };
export const VISEE = ['coeurs', 'etoiles', 'pixel', 'groucho', 'visiere'];

// ─── pelage : la peau est redessinée en coquilles de plus en plus écartées, percées brin par brin ───
let COUCHES = 12; const PELAGES = new Set(); export const pelage = n => { COUCHES = n; for (const q of PELAGES) if (q.parent) { q.geometry.instanceCount = n; q.material.uniforms.uCou.value = n; } else PELAGES.delete(q); };
export function fourrure(geo, tex, un, os) {
  const g = new THREE.InstancedBufferGeometry(), A = geo.attributes.aPoil, I = geo.index.array, keep = []; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); for (let i = 0; i < I.length; i += 3) if (A.array[I[i] * 4 + 3] + A.array[I[i + 1] * 4 + 3] + A.array[I[i + 2] * 4 + 3] > 12) keep.push(I[i], I[i + 1], I[i + 2]);
  if (!keep.length) return null; g.setIndex(new THREE.BufferAttribute(I instanceof Uint32Array ? new Uint32Array(keep) : new Uint16Array(keep), 1)); g.instanceCount = COUCHES;
  const m = skin(tex, { skin: os, head: 'attribute vec4 aPoil; varying float vH,vL; uniform float uCou;', pre: 'float kh=(float(gl_InstanceID)+1.)/uCou; vH=kh; vL=aPoil.w; vec3 pn=aPoil.xyz*2.-1.; p.xyz+=pn*aPoil.w*.1*kh;', post: 'w.y-=kh*kh*vL*.024; w.xz+=kh*kh*vL*.010*vec2(sin(uTime*2.3+position.y*9.),cos(uTime*1.9+position.x*8.));', fhead: 'varying float vH,vL;', mid: 'if(vL<.05) discard; vec2 g=vUv*330.; vec2 ci=floor(g); float bh=h21(ci),bl=.45+.55*bh,bd=length(fract(g)-.5+.22*(vec2(h21(ci+7.1),h21(ci+3.7))-.5)); if(vH>bl||bd>.70*(1.-.88*vH/bl)) discard; al*=mix(.40,1.32,vH)*(.86+.28*bh); o.r*=mix(.45,1.,vH); o.g*=.55; o.b=0.; n=normalize(mix(n,vec3(0.,0.,1.),.6));' }, { uCou: { value: COUCHES }, ...un });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.matrixAutoUpdate = !os; PELAGES.add(q); return q;
}

// ─── tentacules : huit tubes souples sur les chaînes de Verlet des cheveux ───
export function tentacules(H) {
  const { n, k } = H, c = 9, N = n * k * c, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 3), idx = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) for (let a = 0; a < c; a++) { const o = (i * k + j) * c + a; uv.set([a / c, j / (k - 1), i], o * 3); if (j < k - 1) { const b = (i * k + j) * c + (a + 1) % c; idx.push(o, b, o + c, b, b + c, o + c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('h', new THREE.BufferAttribute(uv, 3)); g.setIndex(idx);
  const VS = 'attribute vec3 h; varying vec3 q,vN,vW; void main(){ q=h; vN=normal; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }';
  const m = mat(VS, `varying vec3 q,vN,vW; void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float a=abs(fract(q.x+.5)-.5)*2.; vec3 c=mix(vec3(.62,.05,.32),vec3(.20,.02,.42),smoothstep(.05,.85,q.y)); float n=ns(vec2(q.x*14.+q.z*9.,q.y*26.)); c*=.75+.5*n; c=mix(c,vec3(.35,.02,.50),smoothstep(.72,.8,ns(vec2(q.x*7.+q.z*3.,q.y*15.)))*.7);
    float un=smoothstep(.42,.30,a); c=mix(c,vec3(.95,.45,.70),un*.75); vec2 s=vec2(a/.16-1.,fract(q.y*15.)-.5); float r=length(s*vec2(.8,1.15)); float v=un*smoothstep(.46,.38,r)*step(q.y,.93); c=mix(c,vec3(1.,.72,.86)*(.45+.7*smoothstep(.12,.34,r)),v); N=normalize(N+v*vec3(0.,s.y*.6,0.));
    float nv=max(dot(N,V),0.); vec3 La=normalize(vec3(-.8,.45,-.55)),Lb=normalize(vec3(.8,.4,-.55)); float k=max(dot(N,uKeyDir)*.7+.3,0.); vec3 R=reflect(-V,N); vec3 o=c*(uAmb*2.+uKey*k*(1.05+.3*uKick)+uRimA*max(dot(N,La),0.)*.9+uRimB*max(dot(N,Lb),0.)*.9);
    o+=uKey*pow(max(dot(R,uKeyDir),0.),46.)*1.3+uRimA*pow(max(dot(R,La),0.),20.)*.8+uRimB*pow(max(dot(R,Lb),0.),20.)*.8+(uRimA*smoothstep(.3,-.3,N.x)+uRimB*smoothstep(-.3,.3,N.x))*pow(1.-nv,3.)*.5+c*uFlash*.6; o+=vec3(.1,.9,.8)*un*uFury*.35; float D=length(cameraPosition-vW); o=mix(uFog,o,exp(-D*uFogD)); gl_FragColor=vec4(min(o,vec3(5.)),1.); }`);
  m.depth = mat(VS, 'void main(){ gl_FragColor=vec4(1.); }'); const mesh = new THREE.Mesh(g, m); mesh.userData.cast = 1; mesh.frustumCulled = false;
  const pose = () => { const { p } = H, sc = H.scale; for (let i = 0; i < n; i++) { let ux = 0, uy = 0, uz = 0; for (let j = 0; j < k; j++) { const a = (i * k + j) * 3, e = j ? a - 3 : a, f = j < k - 1 ? a + 3 : a; t1.set(p[f] - p[e], p[f + 1] - p[e + 1], p[f + 2] - p[e + 2]).normalize(); if (!j) t2.set(H.c.x - p[a], 0.02, H.c.z - p[a + 2]); else t2.set(ux, uy, uz); t2.addScaledVector(t1, -t2.dot(t1)).normalize(); ux = t2.x; uy = t2.y; uz = t2.z; t3.crossVectors(t1, t2); const v = j / (k - 1), r = sc * (0.036 * Math.pow(1 - v, 0.75) + 0.0045) * (j === k - 1 ? 0.25 : 1); for (let b = 0; b < c; b++) { const w = b / c * Math.PI * 2, x = Math.cos(w), y = Math.sin(w), o = ((i * k + j) * c + b) * 3; for (let d = 0; d < 3; d++) { const s = t2.getComponent(d) * x + t3.getComponent(d) * y; nor[o + d] = s; pos[o + d] = p[a + d] + s * r; } } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return { mesh, pose };
}

// ─── tartines : elles sautent sur le temps et retombent dans la fente, têtes de mort grillées comprises ───
export class Tartines {
  constructor(head, geo, tex, gros) { this.l = [-1, 1].map(s => { const m = new THREE.Mesh(geo, skin(tex)); m.userData.cast = 1; m.scale.setScalar(gros); m.position.set(0, 0.292 * gros, 0.040 * s * gros); head.add(m); return { m, s, a: 9, h: 0, n: 0 }; }); this.g = gros; this.b = 0; this.haut = 0; }
  update(beat, dt, E, feu) {
    const b = Math.floor(beat), pas = feu ? 1 : E > 0.8 ? 2 : 4; if (b !== this.b) { this.b = b; if (E > 0.4 && b % pas === 0) { const i = (b / pas) & 1, t = this.l[i]; if (t.a > 1) { t.a = 0; t.h = 0.22 + 0.30 * E + (feu ? 0.12 : 0); t.n = E > 0.8 ? 2 : 1; } if (feu && this.l[1 - i].a > 1) Object.assign(this.l[1 - i], { a: 0, h: 0.42, n: 1 }); } }
    this.haut = 0; for (const t of this.l) { t.a += dt / (0.36 + t.h * 0.55); const u = clamp(t.a), y = 4 * u * (1 - u) * t.h; t.m.position.y = 0.292 * this.g + y; t.m.rotation.x = u < 1 ? t.s * t.n * Math.PI * 2 * u * u * (3 - 2 * u) : 0; t.m.rotation.z = Math.sin(u * Math.PI) * 0.12 * t.s; this.haut = Math.max(this.haut, y - 0.10); }
  }
}

// ─── accessoires ───
const PLACE = { tete: 'head', visage: 'head', cou: 'chest', dos: 'chest' };
const FLAMME = `varying vec2 vUv; void main(){ float n=fbm(vec2(vUv.x*3.,vUv.y*2.2+uTime*5.)); float v=vUv.y,k=smoothstep(.02,.35,v+n*.35-.12)*smoothstep(1.02,.8,v); vec3 c=mix(vec3(1.,.18,.02),mix(vec3(1.,.72,.22),vec3(.55,.75,1.),smoothstep(.80,1.,v)),smoothstep(.35,.85,v+n*.2)); gl_FragColor=vec4(c*k*(1.2+1.4*uKick+uFury),1.); }`;
export class Parure {
  constructor(P, A) { this.P = P; this.A = A; this.l = {}; this.v = {}; this.rx = V(); }
  async mettre(slot, id) {
    if (this.v[slot] === id) return; this.v[slot] = id; if (!id) return this.oter(slot);
    let M; try { M = await model('ac-' + id); } catch { return; } if (this.v[slot] !== id) return; this.oter(slot);
    const { P, A } = this, g = new THREE.Group(), S = { id, g, m: [], pack: 'ac-' + id }, a = id === 'nezrouge' ? A.nez : A[slot], k = PLACE[slot] === 'head' ? A.gros : 1, tx = M.tex.a, L = P.L; const ajoute = (geo, tex, par = g) => { const m = skin(tex, { two: id === 'chauve' || id === 'ange' || id === 'fraise' }), q = new THREE.Mesh(geo, m); q.userData.cast = 1; par.add(q); S.m.push(m); return q; };
    g.position.set(a[0] * k, a[1] * k, a[2] * k); g.scale.setScalar(a[3] * k); g.rotation.set(a[4] || 0, 0, a[5] || 0); S.y = g.position.y; S.rx = g.rotation.x; S.rz = g.rotation.z; if (slot === 'cou') { g.scale.set((0.55 + 0.45 * L.w) * 1.02, 1, a[3]); if (id === 'pointes') g.scale.x = L.w; }
    if (id === 'chauve' || id === 'ange') { S.ailes = [-1, 1].map(s => { const w = new THREE.Group(); w.scale.x = s; g.add(w); ajoute(M.G.a, tx, w); return w; }); } else { ajoute(M.G.a, tx); if (M.G.a.attributes.aPoil) { const f = fourrure(M.G.a, tx, {}, 0); if (f) { g.add(f); S.m.push(f.material); S.fur = f; } } }
    if (M.G.mobile) { S.mob = ajoute(M.G.mobile, M.tex.mobile); S.mob.position.fromArray(M.G.mobile.userData.pos || [0, 0, 0]); }
    if (id === 'reacteur') S.feu = [-1, 1].map(s => { const c = new THREE.ConeGeometry(0.046, 0.52, 18, 1, true); c.rotateX(Math.PI).translate(0, -0.26, 0); { const u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } const q = new THREE.Mesh(c, mat('varying vec2 vUv; void main(){ vUv=uv; vec4 p=vec4(position,1.); p.xz*=1.+.12*sin(uTime*40.+p.y*30.); gl_Position=projectionMatrix*modelViewMatrix*p; }', FLAMME, { ...ADD, side: THREE.DoubleSide })); q.position.set(0.092 * s, -0.222, -0.085); g.add(q); return q; });
    P[PLACE[slot]].add(g); g.visible = P.vu !== false; this.l[slot] = S;
  }
  oter(slot) { const S = this.l[slot]; if (!S) return; delete this.l[slot]; S.g.removeFromParent(); for (const m of S.m) m.dispose(); if (S.fur) S.fur.geometry.dispose(); S.feu?.forEach(q => { q.geometry.dispose(); q.material.dispose(); }); }
  vide() { for (const k of Object.keys(this.l)) this.oter(k); this.v = {}; }
  update(beat, dt, E, vel, pain) {
    const T = U.uTime.value, K = U.uKick.value, ph = beat - Math.floor(beat), bat = Math.pow(0.5 + 0.5 * Math.cos(ph * Math.PI * 2), 2), F = U.uFury.value; this.rx.lerp(vel, 1 - Math.exp(-dt * 6));
    for (const [slot, S] of Object.entries(this.l)) {
      const { g, id } = S; for (const m of S.m) m.uniforms.uGlow.value = 0.15 + K * 0.6 + F;
      if (slot === 'tete') { g.position.y = S.y + (pain ? Math.max(0, pain.haut) : 0) + (id === 'halo' ? Math.sin(T * 2) * 0.006 : 0); g.rotation.z = S.rz + (pain ? pain.haut * Math.sin(T * 9) * 1.5 : 0) + Math.sin(beat * Math.PI) * 0.03 * E; }
      if (id === 'helice') { S.w = lerp(S.w || 0, 3 + 26 * E + 30 * F + 22 * K, 1 - Math.exp(-dt * 3)); S.mob.rotation.y += S.w * dt; }
      else if (id === 'gyrophare') for (const m of S.m) m.uniforms.uGlow.value = (Math.sin(T * 11) > 0.2 ? 2.4 : 0) + F;
      else if (S.ailes) { const a = id === 'ange' ? 0.16 : 0.22, w = -0.22 + (a + 0.24 * E) * Math.sin(beat * Math.PI) - 0.35 * F * bat; S.ailes.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.y = s * (0.42 + w); q.rotation.z = s * (0.06 + 0.10 * Math.sin(beat * Math.PI + 0.7) * (0.4 + E)); }); }
      else if (S.feu) { S.j = lerp(S.j || 0.3, 0.25 + 0.55 * E * (0.4 + 0.6 * K) + 0.7 * F, 1 - Math.exp(-dt * 9)); S.feu.forEach((q, i) => { q.scale.set(0.8 + S.j * 0.25, S.j * (1 + 0.12 * Math.sin(T * 47 + i * 2)), 0.8 + S.j * 0.25); }); }
      else if (id === 'ballons') { g.rotation.z = lerp(g.rotation.z, clamp(this.rx.x * 0.22, -0.3, 0.3) + Math.sin(T * 1.1) * 0.05, 1 - Math.exp(-dt * 4)); g.rotation.x = clamp(-this.rx.z * 0.2, -0.3, 0.3) + Math.cos(T * 0.9) * 0.04 - 0.05; }
      else if (id === 'bouee') g.position.y = S.y + 0.03 * bat * (0.3 + E) - 0.01;
      else if (id === 'chaine') g.rotation.x = -0.05 * bat * E + clamp(-this.rx.y * 0.08, -0.1, 0.1);
      else if (id === 'ampli') g.scale.setScalar(1 + 0.02 * K);
    }
  }
}

// ─── guitares de la loge ───
const usage = new Map();
export async function guitare(id, fin, poser) {
  const M = await model('gt-' + id), g = new THREE.Group(), c = new THREE.Mesh(M.G['c_' + id], skin(M.tex.corps, fin[0], fin[1])), q = new THREE.Mesh(M.G['q_' + id], skin(M.tex.quinc)); for (const m of [c, q]) { m.userData.cast = 1; g.add(m); } usage.set(id, (usage.get(id) || 0) + 1);
  return { id, g, m: [c.material, q.material], strap: [SANGLE[id][1], SANGLE[id][0]], jeter() { g.removeFromParent(); c.material.dispose(); q.material.dispose(); const n = usage.get(id) - 1; usage.set(id, n); if (!n) free('gt-' + id); } };
}
