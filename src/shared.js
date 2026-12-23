import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Uniformes communs à toute la scène : temps, pulsation, lumières
const v = value => ({ value });
export const U = {
  uTime: v(0), uBeat: v(0), uKick: v(0), uSnare: v(0), uHat: v(0), uEnergy: v(0.4), uFury: v(0), uFlash: v(0), uNote: v(0), uPitch: v(0), uBass: v(0), uTreb: v(0),
  uKeyDir: v(new THREE.Vector3(0.2, 0.75, 0.65).normalize()), uKey: v(new THREE.Color(1, 0.9, 0.8)), uRimA: v(new THREE.Color(1, 0.3, 0.1)), uRimB: v(new THREE.Color(0.2, 0.5, 1)), uAmb: v(new THREE.Color(0.05, 0.05, 0.08)), uFog: v(new THREE.Color(0.1, 0.04, 0.03)), uFogD: v(0.02),
  uC1: v(new THREE.Color()), uC2: v(new THREE.Color()), uC3: v(new THREE.Color()),
};
export const GLSL = /* glsl */ `
uniform float uTime,uBeat,uKick,uSnare,uHat,uEnergy,uFury,uFlash,uNote,uPitch,uFogD,uBass,uTreb; uniform vec3 uKeyDir,uKey,uRimA,uRimB,uAmb,uFog,uC1,uC2,uC3;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; return fract(p*(p+p)); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
`;
export const mat = (vs, fs, o = {}, un = {}) => new THREE.ShaderMaterial({ vertexShader: 'precision highp float;' + GLSL + vs, fragmentShader: 'precision highp float;' + GLSL + fs, uniforms: { ...U, ...un }, ...o });
export const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
export const PLAIN = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

// Matériau unique des décors et des musiciens : couleurs par sommet, contre-jours colorés
const LIT_V = `attribute vec3 color; attribute vec2 aMat; varying vec3 vN,vW,vC; varying vec2 vM;
void main(){ vC=color; vM=aMat; vec4 p=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
 vec4 w=modelMatrix*p; vW=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`;
const LIT_F = `varying vec3 vN,vW,vC; varying vec2 vM;
void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=normalize(cameraPosition-vW); float nv=max(dot(N,V),0.);
 float k=max(dot(N,uKeyDir)*.75+.25,0.); k=mix(k,smoothstep(.12,.55,k)*.9,.55);
 vec3 La=normalize(vec3(-.8,.45,-.55)),Lb=normalize(vec3(.8,.4,-.55)); float ra=max(dot(N,La),0.),rb=max(dot(N,Lb),0.); float f=pow(1.-nv,2.6);
 vec3 R=reflect(-V,N); float g=vM.x; float sh=mix(10.,60.,g);
 vec3 sp=(uRimA*pow(max(dot(R,La),0.),sh*.35)+uRimB*pow(max(dot(R,Lb),0.),sh*.35))*(.25+g*1.6)+uKey*pow(max(dot(R,uKeyDir),0.),sh)*g*1.2;
 vec3 c=vC*(uAmb+uKey*k*(.62+.25*uKick)+uRimA*ra*.8+uRimB*rb*.8); c+=(uRimA*(ra*.6+.4)*smoothstep(.25,-.3,N.x)+uRimB*(rb*.6+.4)*smoothstep(-.25,.3,N.x))*f*(.55+.5*uKick+uFury*.4); c+=sp*(.05+vC*.95);
 c+=vC*vM.y*(1.+.8*uKick); c+=vC*uFlash*.7*max(N.y*.4+.6,0.);
 float d=length(cameraPosition-vW); c=mix(uFog,c,exp(-d*uFogD)); gl_FragColor=vec4(min(c,vec3(3.2)),1.); }`;
export const lit = mat(LIT_V, LIT_F); export const lit2 = mat(LIT_V, LIT_F, { side: THREE.DoubleSide });

// Assemble des primitives colorées en une seule géométrie
export class Parts {
  constructor() { this.l = []; }
  add(g, { c = 0x888888, p = [0, 0, 0], r = [0, 0, 0], s = 1, gloss = 0.2, em = 0 } = {}) {
    g = g.index ? g.toNonIndexed() : g.clone(); if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.position.count, col = new THREE.Color(c), C = new Float32Array(n * 3), M = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; M[i * 2] = gloss; M[i * 2 + 1] = em; }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(M, 2));
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s))); this.l.push(g); return this;
  }
  box(w, h, d, o) { return this.add(new THREE.BoxGeometry(w, h, d), o); }
  cyl(a, b, h, o, n = 14) { return this.add(new THREE.CylinderGeometry(a, b, h, n), o); }
  ball(r, o, n = 14) { return this.add(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), o); }
  cone(r, h, o, n = 10) { return this.add(new THREE.ConeGeometry(r, h, n), o); }
  tor(r, t, o, a = Math.PI * 2) { return this.add(new THREE.TorusGeometry(r, t, 6, 22, a), o); }
  lathe(pts, o, n = 16) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), o); }
  ext(pts, d, o, bevel = 0.012) { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); return this.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }), o); }
  geo() { return mergeGeometries(this.l); }
  mesh(m = lit) { return new THREE.Mesh(this.geo(), m); }
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// index du dernier élément dont la date est <= t
export function lastIdx(a, t, get = x => x) { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (get(a[m]) <= t) l = m + 1; else h = m; } return l - 1; }
