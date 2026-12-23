// La salle réagit : lumières levées dans les passages calmes, ballons géants sur les longues séries, objets jetés quand le concert tourne mal.
// Rien ici ne touche au jeu ; chaque effet a son interrupteur dans les réglages.
import * as THREE from 'three';
import { Parts, U, lit, mat, ADD, clamp } from './shared.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1);

// ─── objets jetés ─── petits, ternes, reconnaissables ; r : rayon au sol, son : bruit à l'arrivée
const OBJETS = {
  bouteille: { r: 0.05, son: 'verre', g: () => new Parts().lathe([[0, 0], [0.042, 0], [0.044, 0.02], [0.044, 0.17], [0.018, 0.22], [0.015, 0.29], [0.019, 0.292], [0.019, 0.31], [0, 0.31]], { c: 0x2c5a34, p: [0, -0.15, 0], gloss: 0.9 }).cyl(0.045, 0.045, 0.07, { c: 0xcfc3a4, p: [0, -0.06, 0] }) },
  tomate: { r: 0.05, son: 'mou', g: () => new Parts().ball(0.055, { c: 0xb8281c, s: [1, 0.86, 1], gloss: 0.6 }).cone(0.026, 0.018, { c: 0x3c6a26, p: [0, 0.05, 0] }, 5) },
  canard: { r: 0.07, son: 'couic', g: () => new Parts().ball(0.075, { c: 0xe8b422, s: [1, 0.8, 1.25], gloss: 0.5 }).ball(0.048, { c: 0xe8b422, p: [0, 0.075, 0.055], gloss: 0.5 }).cone(0.018, 0.04, { c: 0xd8641c, p: [0, 0.07, 0.115], r: [Math.PI / 2, 0, 0] }).ball(0.008, { c: 0x0c0c0c, p: [0.022, 0.092, 0.092] }, 6).ball(0.008, { c: 0x0c0c0c, p: [-0.022, 0.092, 0.092] }, 6) },
  baguette: { r: 0.035, son: 'mou', g: () => new Parts().cyl(0.034, 0.034, 0.46, { c: 0xb8823e, r: [0, 0, Math.PI / 2] }, 9).ball(0.034, { c: 0xa8722e, p: [0.23, 0, 0], s: [1.6, 1, 1] }, 9).ball(0.034, { c: 0xa8722e, p: [-0.23, 0, 0], s: [1.6, 1, 1] }, 9) },
  tong: { r: 0.02, son: 'mou', g: () => new Parts().ball(0.12, { c: 0x2a7a94, s: [0.42, 0.09, 1] }).tor(0.045, 0.007, { c: 0xe6e0d4, p: [0, 0.012, 0.03], r: [-0.5, 0, 0] }, Math.PI) },
  rouleau: { r: 0.055, son: 'mou', g: () => new Parts().cyl(0.055, 0.055, 0.1, { c: 0xd8d4cc, r: [0, 0, Math.PI / 2] }, 16).cyl(0.02, 0.02, 0.104, { c: 0x6a5844, r: [0, 0, Math.PI / 2] }, 10) },
  chou: { r: 0.08, son: 'mou', g: () => { const p = new Parts().ball(0.075, { c: 0x5c8a3c }); for (let i = 0; i < 6; i++) p.ball(0.06, { c: i % 2 ? 0x6f9c48 : 0x4a7630, p: [Math.cos(i * 1.047) * 0.03, 0.005 * (i % 3), Math.sin(i * 1.047) * 0.03], s: [1, 0.95, 1] }, 9); return p; } },
};
const MAX = 14, G = 9.2;
export class Colere {
  constructor(scene, sons) { this.scene = scene; this.sons = sons; this.l = []; this.att = 0; this.k = 0; this.dure = 0; this.types = null; this.on = true; }
  prepare() { if (this.types) return; this.types = Object.entries(OBJETS).map(([id, o]) => { const g = o.g().geo(), m = new THREE.InstancedMesh(g, lit, MAX); m.count = 0; m.frustumCulled = false; m.userData.cast = 1; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(m); return { id, o, m }; }); this.dernier = -1; }
  vide() { this.l.length = 0; this.k = this.dure = 0; }
  // un lancer : du public vers les abords de la vedette, en cloche
  lance(cible, loin = 0) {
    this.prepare(); let i; do i = Math.floor(Math.random() * this.types.length); while (i === this.dernier); this.dernier = i; const s = Math.random() < 0.5 ? -1 : 1, a = V(cible.x + rnd(-3.4, 3.4), 1.5, rnd(6.2, 9)), b = V(cible.x + s * rnd(0.42, 1.25) + loin, 0.05, cible.z + rnd(-0.5, 0.9)), T = rnd(1.0, 1.35), v = V((b.x - a.x) / T, (b.y - a.y + G * T * T / 2) / T, (b.z - a.z) / T);
    if (this.l.length >= MAX) this.l[0].fin = Math.min(this.l[0].fin, U.uTime.value + 0.4); this.l.push({ i, p: a, v, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6))), w: V(rnd(-9, 9), rnd(-5, 5), rnd(-9, 9)), n: 0, fin: U.uTime.value + rnd(9, 13), s, t: T }); return s;
  }
  // k : mécontentement voulu (0..1) ; star : musicien visé ; rend l'esquive à jouer par la vedette
  update(dt, k, star, live) {
    let esq = 0; this.k += ((this.on ? k : 0) - this.k) * (1 - Math.exp(-dt * 1.5)); if (live && this.on && k > 0.05) this.dure += dt; else this.dure = Math.max(0, this.dure - dt * 2);
    if (live && this.on && k > 0.05 && this.dure > 1.4) { this.att -= dt; if (this.att <= 0) { this.att = rnd(2.4, 3.6) - 1.5 * k; const s = this.lance(star.pos); esq = -s; } } const T = U.uTime.value; if (!this.types) return 0; for (const t of this.types) t.m.count = 0;
    for (let j = this.l.length - 1; j >= 0; j--) { const o = this.l[j], ty = this.types[o.i], r = ty.o.r; o.v.y -= G * dt; o.p.addScaledVector(o.v, dt); const lent = o.n > 3; if (!lent) { const a = o.w.length() * dt; if (a > 1e-4) o.q.premultiply(Q.setFromAxisAngle(S.copy(o.w).normalize(), a)); }
      if (o.p.y < r && o.v.y < 0 && o.p.z < 3.4) { o.p.y = r; if (!o.n) this.sons?.(ty.o.son, clamp(-o.v.y / 7)); o.n++; o.v.y *= ty.o.son === 'couic' ? -0.42 : -0.28; o.v.x *= 0.55; o.v.z *= 0.5; o.w.multiplyScalar(0.45); if (o.n > 3) { o.v.set(0, 0, 0); o.w.set(0, 0, 0); } } if (o.n > 3) { o.v.y = 0; o.p.y = r; }
      const s = clamp((o.fin - T) * 2.5); if (s <= 0 || o.p.y < -3) { this.l.splice(j, 1); continue; } ty.m.setMatrixAt(ty.m.count++, M.compose(o.p, o.q, S.set(s * 1.5, s * 1.5, s * 1.5))); }
    for (const t of this.types) if (t.m.count) t.m.instanceMatrix.needsUpdate = true; return esq;
  }
}

// ─── mer de lumières ─── téléphones et briquets levés, qui se balancent ensemble
export class Lueurs {
  constructor(scene, n = 260) {
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), R = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const d = Math.pow(Math.random(), 0.7), z = 4.4 + d * 13; P.set([rnd(-1, 1) * (4.2 + z * 0.42), 1.72 + rnd(0, 0.42) + z * 0.012, z], i * 3); R.set([Math.random(), Math.random()], i * 2); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 2)); this.k = { value: 0 }; this.px = { value: 900 };
    this.m = new THREE.Points(g, mat(`attribute vec2 aR; uniform float k,uPx; varying float a,f; void main(){ float on=smoothstep(aR.x*.75,aR.x*.75+.25,k); vec3 p=position; float s=sin(uBeat*1.5708+p.x*.10+aR.y*.7); p.x+=s*.20; p.y+=(1.-abs(s))*.06-(1.-on)*.5; vec4 v=viewMatrix*vec4(p,1.); f=step(.72,aR.y); a=on*(f>.5?.75+.25*sin(uTime*13.+aR.x*40.):1.); gl_Position=v.z>-1.2?vec4(2.,2.,2.,1.):projectionMatrix*v; gl_PointSize=clamp(uPx*(f>.5?.055:.045)/-v.z,2.,26.); }`, `varying float a,f; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); vec3 c=f>.5?vec3(1.,.55,.18):vec3(.78,.88,1.); gl_FragColor=vec4(c*(exp(-r*r*18.)*1.5+exp(-r*r*3.2)*.20*smoothstep(1.,.6,r))*a,1.); }`, ADD, { k: this.k, uPx: this.px })); this.m.frustumCulled = false; this.m.renderOrder = 14; this.m.visible = false; scene.add(this.m); this.on = true;
  }
  update(dt, k) { const g = this.on ? k : 0; this.k.value += (g - this.k.value) * (1 - Math.exp(-dt * (g > this.k.value ? 0.9 : 1.8))); this.m.visible = this.k.value > 0.01; }
}

// ─── ballons géants ─── lâchés sur la foule à cent notes d'affilée, ils rebondissent de main en main
export class Ballons {
  constructor(scene) { this.scene = scene; this.l = []; this.on = true; this.m = null; }
  prepare() {
    if (this.m) return; this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), mat(`varying vec3 vN,vW,vP; varying float vI; void main(){ vP=position; vI=float(gl_InstanceID); vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`, `varying vec3 vN,vW,vP; varying float vI; void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float a=atan(vP.x,vP.z)/6.2832*8.; float s=step(.5,fract(a*.5)); vec3 c=mix(vec3(.92,.86,.88),vI<.5?vec3(.95,.12,.42):vI<1.5?vec3(.36,.16,.80):vec3(.06,.58,.78),s); if(abs(vP.y)>.93) c=vec3(.95,.90,.86); float r=pow(1.-max(dot(N,V),0.),3.); vec3 l=uAmb*2.+uKey*(.25+.45*max(N.y,0.))+uRimA*max(-N.x*.6-N.z*.5,0.)*.8+uRimB*max(N.x*.6-N.z*.5,0.)*.8; gl_FragColor=vec4(c*l*(.75+.4*uKick)+r*(uRimA+uRimB)*.22+pow(max(dot(reflect(-V,N),normalize(vec3(.2,.8,-.4))),0.),40.)*.8,1.); }`), 3); this.m.frustumCulled = false; this.m.count = 0; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(this.m);
  }
  lache(n = 3) { if (!this.on) return; this.prepare(); this.l = Array.from({ length: Math.min(3, n) }, (_, i) => ({ p: V(rnd(-3, 3), 6.5 + i * 1.6, rnd(7, 10)), v: V(rnd(-1, 1), 0, rnd(-0.6, 0.6)), r: [0.62, 0.5, 0.42][i], q: new THREE.Quaternion(), w: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), t: 0 })); this.fin = U.uTime.value + 22; }
  vide() { this.l.length = 0; }
  update(dt) {
    if (!this.m) return; const T = U.uTime.value, part = T > this.fin; this.m.count = 0; for (const o of this.l) { o.t += dt; o.v.y -= 3.4 * dt; o.p.addScaledVector(o.v, dt); const sol = 1.85 + o.r; if (o.p.y < sol && o.v.y < 0 && !part) { o.p.y = sol; o.v.y = rnd(2.6, 3.9); o.v.x = clamp(o.v.x * 0.4 + rnd(-1.6, 1.6) - o.p.x * 0.16, -2, 2); o.v.z = clamp(rnd(-1, 1) - (o.p.z - 8.5) * 0.35, -1.6, 1.6); o.w.set(rnd(-2.5, 2.5), rnd(-1, 1), rnd(-2.5, 2.5)); }
      const a = o.w.length() * dt; if (a > 1e-5) o.q.premultiply(Q.setFromAxisAngle(S.copy(o.w).normalize(), a)); if (o.p.y < -2) continue; this.m.setMatrixAt(this.m.count++, M.compose(o.p, o.q, S.set(o.r, o.r, o.r))); } if (part && this.l.every(o => o.p.y < -2)) this.l.length = 0; this.m.instanceMatrix.needsUpdate = true; this.m.visible = this.m.count > 0;
  }
}
