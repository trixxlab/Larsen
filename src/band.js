import * as Tonnerre from './tonnerre.js';
import { downbeat, finger, phrase, reach, soloist } from './gestes.js';
import { accent, placer, departPas, semelle } from './danse.js';
// Fonte Noire : quatre musiciens masqués, sculptés dans Blender, animés par les notes réelles du morceau (squelette, cinématique inverse, cheveux et basques simulés).
import * as THREE from 'three';
import { lit2, clamp, lerp, smooth, lastIdx, U, mat } from './shared.js';
import { model, skin, free } from './models.js'; import { relief, face, gene, inverse } from './relief.js';
import { GENS, ANCIENS, Parure, Tartines, tentacules, fourrure, guitare } from './vedettes.js';
// finitions débloquées dans la loge : la vedette seule porte la guitare et la tenue choisies
export const FIN = { value: 0 }, TEN = { value: 0 }, GUITARE = ['origine', 'corail', 'nuit', 'chrome', 'or', 'toxique', 'bonbon'], TENUE = ['origine', 'argentique', 'pourpre', 'royale', 'givre', 'spectre', 'paillettes'];
const MG = `if(uFin>.5&&uMoi>.5){ float hi=max(al.r,max(al.g,al.b)),k=smoothstep(.012,.05,hi)*(1.-smoothstep(.12,.3,o.b)),t=clamp(sqrt(hi)*1.15,0.,1.); vec3 f; if(uFin<1.5) f=mix(vec3(.45,.05,.05),vec3(1.,.40,.30),t); else if(uFin<2.5) f=mix(vec3(.05,.015,.16),vec3(.34,.10,.85),t*t); else if(uFin<3.5){ f=vec3(.80,.84,.90)*(.35+.65*t); o.b=mix(o.b,.42,k); o.g=mix(o.g,.93,k); } else if(uFin<4.5){ f=vec3(1.,.66,.20)*(.40+.60*t); o.b=mix(o.b,.42,k); o.g=mix(o.g,.84,k); } else if(uFin<5.5) f=mix(vec3(.02,.05,.01),vec3(.36,.95,.06),t*t); else { f=mix(vec3(.62,.015,.16),vec3(1.,.16,.46),t); o.g=mix(o.g,.86,k); } al=mix(al,f,k); }`;
const MT = `if(uTen>.5&&uMoi>.5){ float l=dot(al,vec3(.35,.5,.15)),hi=max(al.r,max(al.g,al.b)),lo=min(al.r,min(al.g,al.b)),s=(hi-lo)/max(hi,.001),h=(al.r-al.g)/max(al.r-al.b,.001); float peau=smoothstep(.30,.40,h)*smoothstep(.80,.68,h)*smoothstep(.25,.35,s)*smoothstep(.85,.75,s)*smoothstep(.05,.10,l)*step(al.b,al.r),t=clamp(sqrt(l)*1.2,0.,1.),k=(1.-peau); if(uTen<1.5) al=vec3(l)*vec3(1.05,1.03,1.); else if(uTen<2.5) al=mix(al,mix(vec3(.05,.01,.09),vec3(.62,.22,.92),t),k); else if(uTen<3.5){ float d=smoothstep(.30,.55,t); al=mix(al,mix(vec3(.09,.006,.012)+vec3(.30,.02,.03)*t,vec3(1.,.66,.22)*t,d),k); o.b=mix(o.b,.40,d*k*step(o.b,.5)); } else if(uTen<4.5) al=mix(al,mix(vec3(.012,.05,.09),vec3(.60,.90,1.),t),k); else if(uTen<5.5) al=mix(vec3(.004,.03,.018),vec3(.10,.50,.30),t)*.8;
 else { float m=k*smoothstep(.085,.035,l)*step(o.b,.5); vec2 g=vUv*230.; g.x+=.5*mod(floor(g.y),2.); vec2 i=floor(g),q=fract(g)-.5; float a=h21(i),b2=h21(i+7.3),r=length(q); float dq=smoothstep(.50,.42,r); vec3 tl=(vec3(h21(i+1.7),h21(i+3.1),h21(i+5.9))-.5)*.85; N=normalize(mix(N,N+tl,m*dq)); al=mix(al,mix(vec3(.10,.09,.12),mix(vec3(.80,.80,.88),vec3(1.,.62,.82),step(.72,a)),dq),m); o.g=mix(o.g,.86,m); o.b=mix(o.b,.43,m*dq); float ec=pow(max(0.,sin(uTime*(1.5+b2*3.)+a*40.+dot(vW,vec3(9.,7.,5.)))),26.); eclat=m*dq*ec; } }`;
const ME = `c+=vec3(1.,.93,1.)*eclat*(.5+.6*uKick); if(uTen>4.5&&uTen<5.5&&uMoi>.5) c+=vec3(.10,1.,.50)*(pow(1.-nv,2.)*.9+.06*(.5+.5*sin(vW.y*26.-uTime*5.)))*(.7+.5*uKick);`;
// La poursuite est attachée à la pondération de l'os du crâne (indice 2).
// Elle reste sur le visage en plein saut, dans la loge et sur le praticable.
const PORTRAIT = `{
  vec3 fill=normalize(vec3(-.46,.21,.87));
  float face=smoothstep(.12,.94,vPortrait)*(.66+.34*uMoi);
  float wrap=smoothstep(-.4,.95,dot(N,fill));
  vec3 white=mix(uKey,vec3(1.,.92,.84),.72);
  vec3 side=mix(uRA,uRB,smoothstep(-.25,.25,N.x));
  c+=face*ao*(white*df*wrap*(.51-.22*kd)
    +white*(.035+.14*me)*pow(max(0.,dot(N,normalize(fill+V))),34.)
    +(.1+sqrt(al)*.2)*side*pow(1.-nv,1.8)*(.65+.35*N.y));
}`;

// Le velours des tissus mats diffuse au ras des fibres. Le resserrement
// des reflets métalliques est limité par la taille du pixel à l'écran.
const HABIT = `{
  float cloth=(1.-me)*(1.-em)*smoothstep(.32,.68,ro)*(1.-vPortrait);
  vec3 light=mix(uRA,uRB,smoothstep(-.55,.55,N.x));
  float edge=(1.-nv)*(1.-nv);
  c+=cloth*ao*(.032+sqrt(al)*.33)*(light*(.25+1.35*edge)+uKey*hm*.30);
  c+=me*ao*mix(al,vec3(1.),.38)*light*edge*.21;
}`;
const TENUE_SHADER = {
  skin: 1, head: 'varying float vPortrait;',
  pre: 'vPortrait=dot(aW,vec4(1.)-step(vec4(.5),abs(aBone-2.)));',
  fhead: 'varying float vPortrait; uniform float uTen,uMoi; float eclat=0.;',
  mid: MT + `{
    vec3 width=fwidth(N);
    o.g=min(o.g,mix(.97,.64,smoothstep(.08,.72,dot(width,width))));
  }`,
  end: PORTRAIT + HABIT + ME
};

// Vernis des corps de guitare. Deux rangs de rampes se réfléchissent
// dans le galbe quand l'instrument pivote, jusque sur les finitions sombres.
const CORPS = {
  fhead: 'uniform float uFin,uMoi;', mid: MG,
  end: `{
    vec3 r=reflect(-V,N);
    float line=r.y-.30*r.x;
    float w=clamp(fwidth(line),.012,.22);
    float strip=1.-smoothstep(.03,.065+w,abs(line-.26));
    float echo=1.-smoothstep(.01,.025+w,abs(line+.56));
    float falloff=smoothstep(-.36,.42,r.z)*(.7+.3*sh);
    vec3 shine=mix(uRA,uRB,smoothstep(-.6,.6,r.x));
    float fresnel=.14+.36*pow(1.-nv,2.);
    c+=ao*(1.-em)*fresnel*(shine*.28+falloff*.065/(.065+w)*
       (strip*(shine+uKey*1.35)+echo*shine*.8));
  }`
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), t1 = V(), t2 = V(), t3 = V(), bx = V(), by = V(), bz = V(), M = new THREE.Matrix4();
const Q1 = new THREE.Quaternion(), P0 = V(), P1 = V(), P2 = V(), P3 = V(), P4 = V(), P5 = V(), P6 = V();
const TP = V(), HD = V(), PO = V(), HW = V(), HB = V(), HC = V();
const LEN = { thigh: 0.47, shin: 0.46, arm: 0.31, fore: 0.30 };

// membre orienté de a vers b, le « devant » tourné vers pole
function place(o, a, b, pole) { by.subVectors(a, b).normalize(); bz.copy(pole).addScaledVector(by, -pole.dot(by)).normalize(); bx.crossVectors(by, bz); M.makeBasis(bx, by, bz); o.quaternion.setFromRotationMatrix(M); o.position.copy(a); }
// articulation à deux os
function ik(a, target, l1, l2, pole, mid) { t1.subVectors(target, a); let d = t1.length(); const mx = (l1 + l2) * 0.998; if (d > mx) { target.copy(a).addScaledVector(t1, mx / d); d = mx; } t1.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); t2.copy(pole).addScaledVector(t1, -pole.dot(t1)).normalize(); return mid.copy(a).addScaledVector(t1, x).addScaledVector(t2, h); }

const LOOK = {
  vesper: { hair: [0x5a120a, 0xb8300c], hairN: 40, hairL: 0.60, arc: 0.98, col3: [0.425, -0.030, 0.198], h: 1, w: 0.94, coat: 1, strap: [[0.30, 0.17, 0], [-0.42, 0.04, -0.02]], col: 0x1a1014 },
  magne: { hair: [0x4a2c18, 0x9a6234], hairN: 14, hairL: 0.34, h: 1.06, w: 1.24, low: 1, strap: [[0.24, 0.17, 0], [-0.39, 0.03, -0.02]], col: 0x2a1a10 },
  ivoire: { hair: [0x8a96a8, 0xc6d2e0], hairN: 38, hairL: 0.72, arc: 0.94, col3: [0.470, -0.050, 0.212], h: 1.08, w: 0.88, coat: 1, strap: [[0.40, 0.19, 0], [-0.33, 0.0, -0.02]], col: 0x14171c },
  tonnerre: { hair: [0x15101a, 0x4a3a5c], hairN: 26, hairL: 0.50, h: 1.02, w: 1.12, bras: 4 }, ...GENS,
};

// Mèches : chaînes de Verlet rendues en larges rubans, dont le shader découpe les brins un à un
class Hair {
  constructor(L, head, chest) {
    this.head = head; this.fresh = true; this.c = V(); if (L.tenta) return this.tenta(L, chest); this.n = L.hairN; this.k = 8; this.seg = L.hairL / (this.k - 1); this.c3 = L.col3; this.chest = chest; const n = this.n, k = this.k; this.p = new Float32Array(n * k * 3); this.q = new Float32Array(n * k * 3); this.root = []; this.len = [];
    for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1) - 0.5) * Math.PI * (L.arc || (L.low ? 0.95 : 1.25)), up = L.low ? 0.12 + 0.03 * (i % 3) : 0.15 + 0.125 * ((i * 7) % 5) / 4, r = 0.104 - Math.max(0, up - 0.22) * 0.55; this.root.push(V(Math.sin(a) * r * 0.86, up, Math.cos(a) * r - 0.022)); this.len.push(0.72 + 0.5 * ((i * 13) % 7) / 6); }
    const pos = new Float32Array(n * k * 6), uv = new Float32Array(n * k * 6), nor = new Float32Array(n * k * 6), idx = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const o = (i * k + j) * 2; uv.set([0, j / (k - 1), i, 1, j / (k - 1), i], o * 3); if (j < k - 1) idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('h', new THREE.BufferAttribute(uv, 3)); g.setIndex(idx);
    const VS = 'attribute vec3 h; varying vec3 q; varying vec3 vT,vW; void main(){ q=h; vT=normal; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', CUT = 'float s=q.x*11.+sin(q.y*7.+q.z*2.)*.35, id=floor(s)+q.z*17., r=h11(id), f=abs(fract(s)-.5)*2.; float w=fwidth(s); float thin=mix(1.,.62,q.y); if(q.y>.52+.48*r||(w<.55&&f>thin+.18-abs(q.x-.5)*q.y*.6)||abs(q.x-.5)>.5-.10*r) discard;';
    const m = mat(VS, `varying vec3 q,vT,vW; uniform vec3 cA,cB;
      vec3 fibre(vec3 T, vec3 V, vec3 L, vec3 c, float sh){
        float tl=dot(T,L), d=dot(T,normalize(L+V))+sh;
        // Double reflet anisotrope, le second teinté par la fibre.
        float primary=pow(max(1.-d*d,0.),64.);
        d-=.24;
        float secondary=pow(max(1.-d*d,0.),20.);
        return c*sqrt(max(1.-tl*tl,0.))+
          (vec3(.18)+c*.94)*primary+(.015+sqrt(c)*.31)*secondary;
      }
      void main(){ ${CUT} vec3 T=normalize(vT),V=normalize(cameraPosition-vW);
      float distant=smoothstep(.32,1.15,w);
      r=mix(r,.5,distant); f=mix(f,.577,distant);
      vec3 c=mix(cA,cB,clamp(q.y*.7+r*.35-.1,0.,1.))*(.55+.6*r)*mix(1.,.55,f*f); c*=mix(.45,1.,smoothstep(0.,.35,q.y));
      vec3 La=normalize(vec3(-.8,.45,-.55)),Lb=normalize(vec3(.8,.4,-.55)); vec3 o=vec3(0.); float sh=.07*(r-.5);
      #define KJ(L,C,K) o+=C*fibre(T,V,L,c,sh)*K;
      KJ(uKeyDir,uKey,.62) KJ(La,uRimA,(.30+.25*uKick)) KJ(Lb,uRimB,(.30+.25*uKick)) o+=c*uAmb*2.+c*uFlash*.6; float D=length(cameraPosition-vW); o=mix(uFog,o,exp(-D*uFogD)); gl_FragColor=vec4(min(o,vec3(5.)),1.); }`, { side: THREE.DoubleSide }, { cA: { value: new THREE.Color(L.hair[0]) }, cB: { value: new THREE.Color(L.hair[1]) } });
    m.depth = mat(VS, `varying vec3 q; void main(){ ${CUT} gl_FragColor=vec4(1.); }`, { side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(g, m); this.mesh.userData.cast = 1; this.mesh.frustumCulled = false;
  }
  tenta(L, chest) { const n = (this.n = 8), k = (this.k = 11), g = L.gros; this.seg = 0.062; this.chest = chest; this.p = new Float32Array(n * k * 3); this.q = new Float32Array(n * k * 3); this.root = []; this.len = []; this.rc = 0.150; this.hc = V(0, 0.30 * g, -0.045 * g); for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1) - 0.5) * Math.PI * 1.12, r = 0.108 * g; this.root.push(V(Math.sin(a) * r, (0.215 + 0.055 * (i % 2)) * g, Math.cos(a) * r - 0.020 * g)); this.len.push([1, 1.25, 0.9, 1.3, 1.2, 0.95, 1.2, 1.05][i]); } const T = tentacules(this); this.mesh = T.mesh; this.tube = T.pose; }
  update(dt, cam, wind) {
    const { n, k, p, q, head } = this, mw = head.matrixWorld, sc = this.scale || 1, acc = Math.min(0.05, (this.acc || 0) + dt), sub = Math.floor(acc * 120), h = 1 / 120, w = HW, c = this.c, b2 = HB, g = -11 * h * h; if (this.hc) c.copy(this.hc).applyMatrix4(mw); else c.set(0, 0.195, -0.012).applyMatrix4(mw); b2.set(0, 0.30, 0.015).applyMatrix4(this.chest.matrixWorld); const cr = (this.rc || 0.122) * sc, br = 0.185 * sc, on = this.tube ? U.uKick.value * 9 + U.uFury.value * 7 : 0, T0 = U.uTime.value, cx = c.x, cy = c.y, cz = c.z, ex = b2.x, ey = b2.y, ez = b2.z, cr2 = cr * cr, br2 = br * br, C3 = this.c3, fr = C3 ? C3[2] * sc : 0, fr2 = fr * fr; if (C3) HC.set(0, C3[0], C3[1]).applyMatrix4(this.chest.matrixWorld); const fx = HC.x, fy = HC.y, fz = HC.z; this.acc = acc - sub / 120; if (this.fresh && !sub) return;
    const pose = this.fresh ? 110 : 0; // des cheveux neufs sont d'abord posés, sans élan : ils retombent sur les épaules avant la première image
    for (let s = 0; s < sub + pose; s++) for (let i = 0; i < n; i++) { const b = i * k * 3, mou = s < pose; w.copy(this.root[i]).applyMatrix4(mw); const sg = this.seg * this.len[i] * sc;
      if (!s && pose) for (let j = 0; j < k; j++) { p[b + j * 3] = q[b + j * 3] = w.x; p[b + j * 3 + 1] = q[b + j * 3 + 1] = w.y - j * sg; p[b + j * 3 + 2] = q[b + j * 3 + 2] = w.z - j * 0.01; }
      p[b] = w.x; p[b + 1] = w.y; p[b + 2] = w.z; const wx = Math.sin(U.uTime.value * 2.1 + i) * wind * h * h, wz = Math.cos(U.uTime.value * 1.7 + i * 2) * wind * 0.5 * h * h, vy = this.tube ? (8.2 + on * (0.6 + 0.4 * Math.sin(i * 2.1))) * h * h : 0, vx = this.tube ? (3.2 + on * 0.5) * h * h : 0;
      for (let j = 1; j < k; j++) { const a = b + j * 3; for (let d = 0; d < 3; d++) { const o = p[a + d]; p[a + d] = o + (mou ? 0 : (o - q[a + d]) * (vy ? 0.93 : 0.965)) + (d === 1 ? (mou ? g * 7 : g) + vy * (j / k) : d ? wz + vx * Math.cos(T0 * 2.2 + i * 1.7 - j * 0.75) : wx + vx * Math.sin(T0 * 2.6 + i * 2.3 - j * 0.8)); q[a + d] = o; } }
      for (let it = 0; it < 2; it++) for (let j = 1; j < k; j++) { const a = b + j * 3, e = a - 3; let dx = p[a] - p[e], dy = p[a + 1] - p[e + 1], dz = p[a + 2] - p[e + 2]; const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5, f = sg / l; if (j === 1) { p[a] = p[e] + dx * f; p[a + 1] = p[e + 1] + dy * f; p[a + 2] = p[e + 2] + dz * f; } else { const m = (1 - f) * 0.5; p[a] -= dx * m; p[a + 1] -= dy * m; p[a + 2] -= dz * m; p[e] += dx * m; p[e + 1] += dy * m; p[e + 2] += dz * m; }
        dx = p[a] - cx; dy = p[a + 1] - cy; dz = p[a + 2] - cz; let r = dx * dx + dy * dy + dz * dz; if (r < cr2) { r = cr / Math.sqrt(r); p[a] = cx + dx * r; p[a + 1] = cy + dy * r; p[a + 2] = cz + dz * r; } dx = p[a] - ex; dy = p[a + 1] - ey; dz = p[a + 2] - ez; r = dx * dx + dy * dy + dz * dz; if (r < br2) { r = br / Math.sqrt(r); p[a] = ex + dx * r; p[a + 1] = ey + dy * r; p[a + 2] = ez + dz * r; } if (C3 && j > 1) { dx = p[a] - fx; dy = p[a + 1] - fy; dz = p[a + 2] - fz; r = dx * dx + dy * dy + dz * dz; if (r < fr2) { r = fr / Math.sqrt(r); p[a] = fx + dx * r; p[a + 1] = fy + dy * r; p[a + 2] = fz + dz * r; } } } }
    this.fresh = false; if (this.tube) return this.tube(); const P = this.mesh.geometry.attributes.position.array, N = this.mesh.geometry.attributes.normal.array;
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = (i * k + j) * 3, e = j ? a - 3 : a, f = j < k - 1 ? a + 3 : a, o = (i * k + j) * 6; t1.set(p[f] - p[e], p[f + 1] - p[e + 1], p[f + 2] - p[e + 2]).normalize(); t2.set(p[a] - c.x, (p[a + 1] - c.y) * 0.4, p[a + 2] - c.z).normalize(); t3.set(cam.x - p[a], cam.y - p[a + 1], cam.z - p[a + 2]).normalize(); t2.lerp(t3, 0.55); t3.crossVectors(t1, t2).normalize().multiplyScalar(0.036 * sc * (0.75 + 0.5 * Math.sin((j / (k - 1)) * 2.6))); P[o] = p[a] - t3.x; P[o + 1] = p[a + 1] - t3.y; P[o + 2] = p[a + 2] - t3.z; P[o + 3] = p[a] + t3.x; P[o + 4] = p[a + 1] + t3.y; P[o + 5] = p[a + 2] + t3.z; N[o] = N[o + 3] = t1.x; N[o + 1] = N[o + 4] = t1.y; N[o + 2] = N[o + 5] = t1.z; }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
  jeter() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

const S1 = V(), S2 = V(), S3 = V(), EU = new THREE.Euler(), SENS = [V(0, 0, 1), V(0, 0.2, 1), V(0, 1, 0), V(0, 0.1, -1), V(-0.7, 0, -0.7), V(-1, 0, 0)];
// Sangle : ruban de cuir tendu de la corne de l'instrument à l'épaule, puis dans le dos
class Strap {
  constructor(L, scene) { const n = (this.n = 14), g = new THREE.BufferGeometry(), c = new THREE.Color(L.col), C = new Float32Array(n * 6), A = new Float32Array(n * 4), idx = []; for (let i = 0; i < n * 2; i++) { C.set([c.r, c.g, c.b], i * 3); A[i * 2] = 0.5; } for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); for (const [k, a, s] of [['position', new Float32Array(n * 6), 3], ['normal', new Float32Array(n * 6), 3], ['color', C, 3], ['aMat', A, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, s)); g.setIndex(idx); this.mesh = new THREE.Mesh(g, lit2); this.mesh.frustumCulled = false; scene.add(this.mesh); this.L = L; this.K = SENS.map(() => V()); this.O = SENS.map(() => V()); this.cv = new THREE.CatmullRomCurve3(this.K, false, 'centripetal'); this.pa = g.attributes.position; this.na = g.attributes.normal; }
  update(P) {
    if (!P.gt && !P.L.strap) return;
    const { L, n, K, O, cv } = this, w = L.w, I = P.inst.matrixWorld, C = P.chest.matrixWorld, S = P.gt ? P.gt.strap : L.strap, h = S[0], b = S[1], pa = this.pa, na = this.na, sc = P.g.scale.x; let prev = false;
    K[0].set(h[0], h[1], h[2]).applyMatrix4(I); K[1].set(0.15 * w, 0.30, 0.150 * (0.55 + 0.45 * w)).applyMatrix4(C); K[2].set(0.115 * w, 0.435, 0.03).applyMatrix4(C); K[3].set(0.02, 0.32, -0.145 * (0.5 + 0.5 * w)).applyMatrix4(C); K[4].set(-0.17 * w, 0.05, -0.12).applyMatrix4(C); K[5].set(b[0], b[1], b[2]).applyMatrix4(I);
    for (let q = 0; q < 6; q++) O[q].copy(SENS[q]).transformDirection(C);
    for (let i = 0; i < n; i++) { const u = i / (n - 1), x = u * 5, j = Math.min(4, Math.floor(x)); cv.getPoint(Math.min(1, u + 1e-3), S1); cv.getPoint(Math.max(0, u - 1e-3), S2); S1.sub(S2); cv.getPoint(u, S2); t1.lerpVectors(O[j], O[j + 1], x - j).normalize(); t2.crossVectors(S1, t1).normalize().multiplyScalar(0.027 * sc); if (prev && S3.dot(t2) < 0) t2.negate(); prev = true; S3.copy(t2); pa.setXYZ(i * 2, S2.x - t2.x, S2.y - t2.y, S2.z - t2.z); pa.setXYZ(i * 2 + 1, S2.x + t2.x, S2.y + t2.y, S2.z + t2.z); na.setXYZ(i * 2, t1.x, t1.y, t1.z); na.setXYZ(i * 2 + 1, t1.x, t1.y, t1.z); } pa.needsUpdate = na.needsUpdate = true;
  }
}

const X = V(1, 0, 0), Y = V(0, 1, 0), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), M4 = new THREE.Matrix4(), hinge = (o, x, y, z, ax, az) => o.makeRotationFromEuler(EU.set(ax, 0, az)).setPosition(0, 0, 0).premultiply(M4.makeTranslation(x, y, z)).multiply(M4.makeTranslation(-x, -y, -z));
class Player {
  constructor(id, scene) {
    this.moi = { value: 0 }; this.vu = true; this.tour = 1; const L = (this.L = LOOK[id]), G = (this.g = new THREE.Group()); this.id = id; G.scale.setScalar(L.h * 1.06); scene.add(G); const bone = () => { const o = new THREE.Object3D(); G.add(o); return o; }, two = () => [bone(), bone()];
    this.pelvis = bone(); this.chest = bone(); this.head = bone(); this.thigh = two(); this.shin = two(); this.foot = two(); this.arm = two(); this.fore = two(); this.hand = two(); this.bones = [this.pelvis, this.chest, this.head, ...this.thigh, ...this.shin, ...this.foot, ...this.arm, ...this.fore, ...this.hand];
    if (L.bras === 4) { for (const k of ['arm', 'fore', 'hand']) this[k].push(bone(), bone()); this.plus = ['arm', 'fore', 'hand'].flatMap(k => this[k].slice(2)); } this.fing = [0, 0, 0, 0]; this.tail = [0, 1, 2].map(() => ({ a: 0, v: 0, b: 0, w: 0 })); this.vel = V(); this.last = V();
    this.ready = model(id).then(({ G: geo, T, tex }) => { const g = geo[id], m = (this.m = skin(T, TENUE_SHADER, { uTen: TEN, uMoi: this.moi })), me = (this.me = new THREE.Mesh(g, m)); me.frustumCulled = false; me.userData.cast = 1; me.matrixAutoUpdate = false; me.visible = this.vu; scene.add(me); this.inv = g.userData.bones.map(r => new THREE.Matrix4().set(r[0], r[3], r[6], r[9], r[1], r[4], r[7], r[10], r[2], r[5], r[8], r[11], 0, 0, 0, 1).invert()); if (g.attributes.aPoil && (this.fur = fourrure(g, T, { B: m.uniforms.B, uDim: m.uniforms.uDim, uTint: m.uniforms.uTint }, 1))) { this.fur.visible = this.vu; scene.add(this.fur); } if (geo.toast) this.pain = new Tartines(this.head, geo.toast, tex.toast, L.gros); });
    if (id !== 'tonnerre') { this.inst = bone(); this.inst.userData.L = 0.7; this.strap = new Strap(L, scene); if (!GENS[id]) { this.ready = Promise.all([this.ready, model('g').then(({ G: geo, T }) => { const m = (this.orig = new THREE.Mesh(geo['g_' + id], (this.im = skin(T, CORPS, { uFin: FIN, uMoi: this.moi })))); m.userData.cast = 1; m.visible = !this.gt; this.inst.add(m); if (!this.gt) this.inst.userData.L = id === 'ivoire' ? 0.86 : 0.7; this.moule(); })]); } this.par = new Parure(this, GENS[id] || ANCIENS[id]); }
    if (L.hairN || L.tenta) { this.hair = new Hair(L, this.head, this.chest); this.hair.scale = L.h * 1.06; scene.add(this.hair.mesh); }
    this.feet = [V(-0.24, 0, 0.05), V(0.24, 0, 0.02)]; this.step = [1, 1]; this.from = [V(), V()]; this.to = [this.feet[0].clone(), this.feet[1].clone()]; this.elb = V(); this.sh = V(); this.tg = V(); this.pole = V(); this.fret = 0.4; this.str = 0; this.jump = 0; this.yaw = 0; this.bang = 0; this.seed = id.length * 1.7; this.pos = V(); this.home = V(); this.fin = 0;
  }
  // montre ou cache tout ce qui appartient au musicien
  montrer(v) { if (this.vu === v) return; this.vu = v; this.g.visible = v; for (const o of [this.me, this.fur, this.hair?.mesh, this.strap?.mesh]) if (o) o.visible = v; if (v && this.hair) this.hair.fresh = true; if (this.par) for (const S of Object.values(this.par.l)) S.g.visible = v; }
  // guitare choisie dans la loge ; « origine » rend au musicien son propre instrument
  async jouer(id) { if (id === 'origine' && !this.orig && GENS[this.id]) id = 'lame'; if (this.vg === id) return; this.vg = id; let g = null; if (id !== 'origine') { try { g = await guitare(id, [CORPS, { uFin: FIN, uMoi: this.moi }]); } catch { return; } if (this.vg !== id) return g.jeter(); } this.gt?.jeter(); this.gt = g; if (g) this.inst.add(g.g); if (this.orig) this.orig.visible = !g; this.inst.userData.L = !g && this.id === 'ivoire' ? 0.86 : 0.7; this.moule(); }
  moule() { const l = this.gt ? this.gt.g.children : this.orig ? [this.orig] : []; this.rel = l.length ? relief(l) : null; this.cp = null; }
  equiper(l) { return Promise.all([this.jouer(l.modele || 'origine'), ...['tete', 'visage', 'cou', 'dos'].map(k => this.par.mettre(k, l[k] || ''))]); }
  adieu() { this.par?.vide(); this.gt?.jeter(); this.hair?.jeter(); this.strap?.mesh.removeFromParent(); this.g.removeFromParent(); for (const o of [this.me, this.fur]) if (o) { o.removeFromParent(); o.material.dispose(); } this.fur?.geometry.dispose(); free(this.id); }
  appui(i, stance) {
    return t3.set((i ? 1 : -1) * stance, 0, i ? .10 : -.05).applyAxisAngle(Y, this.yaw).add(t1.set(this.pos.x, 0, this.pos.z));
  }
  pieds(stance) {
    const m = this.marche;
    m.direction = [this.yaw, this.yaw]; m.depuis = m.direction.slice();
    m.longueur = [0, 0]; m.erreur = [0, 0]; m.vitesse = [0, 0];
    m.trace = -1; m.x0 = this.pos.x; m.z0 = this.pos.z;
    m.pointes = [0, 0]; m.ank = V(); m.hip = V();
    for (let i = 0; i < 2; i++) {
      const h = this.appui(i, stance);
      this.from[i].copy(h); this.to[i].copy(h); this.feet[i].copy(h); this.step[i] = 1;
    }
  }
  legs(pel, dt, stance, pas = .17) {
    const m = this.marche;
    const dx = (this.pos.x - m.x0) / Math.max(dt, .001), dz = (this.pos.z - m.z0) / Math.max(dt, .001);
    m.x0 = this.pos.x; m.z0 = this.pos.z;
    const libre = this.step[0] >= 1 && this.step[1] >= 1;
    // Raccourcir la foulée à grande vitesse. Anticiper le déplacement
    // du bassin et verrouiller la position de contact, angle compris.
    if (libre && m.repli === 0) {
      const seuil = m.actif ? clamp(pas - Math.hypot(dx, dz) * .065, .085, .135) : pas;
      for (let i = 0; i < 2; i++) {
        const h = this.appui(i, stance);
        m.erreur[i] = Math.hypot(h.x - this.to[i].x, h.z - this.to[i].z, .54 * (m.direction[i] - this.yaw));
      }
      const i = departPas(m.erreur, m.trace, seuil, dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw));
      if (i !== -1) {
        this.from[i].copy(this.to[i]); this.to[i].copy(this.appui(i, stance));
        this.to[i].x += clamp(dx * .14, -.18, .18);
        this.to[i].z += clamp(dz * .14, -.18, .18);
        m.depuis[i] = m.direction[i];
        m.direction[i] = this.yaw;
        m.longueur[i] = this.to[i].distanceTo(this.from[i]);
        m.vitesse[i] = 4.1 + 1.65 * clamp(Math.hypot(dx, dz));
        m.trace = i; this.step[i] = 0;
      } else if (Math.max(...m.erreur) < seuil * .75) m.trace = -1;
    }
    // Le bassin descend le strict nécessaire quand une jambe tendue
    // atteindrait sa limite. Le buste suit le bassin avant de poser les bras.
    let flexionBassin = 0;
    for (let i = 0; i < 2; i++) {
      if (this.step[i] + dt * m.vitesse[i] < 1) continue;
      const hip = m.hip.set((i ? 1 : -1) * .085 * this.L.w, -.06, 0).applyQuaternion(this.pelvis.quaternion).add(pel);
      const ancre = m.ank.copy(this.to[i]).sub(this.off);
      const rayon = (.997 * (LEN.thigh + LEN.shin)) ** 2 - (hip.x - ancre.x) ** 2 - (hip.z - ancre.z) ** 2;
      flexionBassin = Math.max(flexionBassin, hip.y - .085 - this.jump - Math.sqrt(Math.max(0, rayon)));
    }
    const correction = Math.min(.13, flexionBassin);
    pel.y -= correction;
    this.chest.position.y -= correction;
    this.head.position.y -= correction;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const u = this.step[i] = Math.min(1, this.step[i] + dt * m.vitesse[i]);
      const k = smooth(0, 1, u);
      const f = this.feet[i].lerpVectors(this.from[i], this.to[i], k);
      const marque = i === m.pied && libre && !this.jump
        ? m.tap * (.5 - .5 * Math.cos(m.tempo * 2 * Math.PI)) : 0;
      m.pointes[i] = lerp(m.pointes[i], marque, 1 - Math.exp(-dt * 36));
      const { hauteur, flexion } = semelle(u, m.longueur[i], m.repli, m.pointes[i]);
      const avant = m.pied === i;
      f.y = hauteur + this.jump + (avant ? .125 : .048) * m.repli;
      const hip = m.hip.set(s * .085 * this.L.w, -.06, 0).applyQuaternion(this.pelvis.quaternion).add(pel);
      const ank = m.ank.copy(f).sub(this.off);
      ank.y = f.y + .085;
      const direction = lerp(m.depuis[i], m.direction[i], k);
      // Le pied libre revient derrière la jambe. La réception réutilise
      // exactement les appuis précédents et la jambe d'appel reste plus basse.
      if (m.repli) ank.add(t1.set(0, 0, (avant ? -.130 : -.047) * m.repli).applyAxisAngle(Y, direction));
      this.pole.set(s * .35, 0, 1).applyAxisAngle(Y, lerp(direction, this.yaw, .45));
      ik(hip, ank, LEN.thigh, LEN.shin, this.pole, this.elb);
      place(this.thigh[i], hip, this.elb, this.pole);
      place(this.shin[i], this.elb, ank, this.pole);
      this.foot[i].position.copy(ank);
      this.foot[i].rotation.set(flexion, direction + s * .35, 0, 'YXZ');
    }
  }
  armTo(i, target, palm, elbowPole, q) { const s = i % 2 ? 1 : -1; this.sh.set(s * (i > 1 ? 0.165 : 0.2) * this.L.w, i > 1 ? 0.205 : 0.39, 0).applyQuaternion(this.chest.quaternion).add(this.chest.position); ik(this.sh, target, LEN.arm, LEN.fore, elbowPole, this.elb); place(this.arm[i], this.sh, this.elb, elbowPole); place(this.fore[i], this.elb, target, palm); this.hand[i].position.copy(target); if (q) this.hand[i].quaternion.copy(q); else this.hand[i].quaternion.copy(this.fore[i].quaternion); }
  // main droite : le coude tourne autour de l'axe épaule-main jusqu'à ce que le bras passe devant la caisse
  coude(target, dt, I) {
    const N = P0.set(-0.8, -0.2, -0.75).applyQuaternion(this.chest.quaternion); if (!this.rel) return N.normalize(); const inv = inverse(I.position, I.quaternion), b = 0.5 + 0.5 * this.L.w, ra = (this.L.manche || 0.050) * b, rb = ra * 0.72; this.sh.set(-0.2 * this.L.w, 0.39, 0).applyQuaternion(this.chest.quaternion).add(this.chest.position); const ax = P1.subVectors(target, this.sh).normalize(); N.addScaledVector(ax, -N.dot(ax)).normalize(); const O = P2.crossVectors(ax, N); let best = 1e9, bt = 0;
    for (let k = -2; k <= 7; k++) { const a = k * 0.2, q = P3.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(O, Math.sin(a) * this.tour); ik(this.sh, P4.copy(target), LEN.arm, LEN.fore, q, P5); const c = gene(this.rel, inv, P5, target, ra, rb, 8, 0, 0.86) * 14 + gene(this.rel, inv, this.sh, P5, ra, ra, 5, 0.3, 1) * 9 + Math.abs(a - 0.5) * 0.05 + Math.max(0, a - 0.9) * 0.35 + Math.abs(a - (this.ca ?? a)) * 0.03; if (c < best) { best = c; bt = a; } }
    this.ca = this.cp == null ? bt : lerp(this.ca, bt, 1 - Math.exp(-dt * 9)); this.cp = 1; return N.multiplyScalar(Math.cos(this.ca)).addScaledVector(O, Math.sin(this.ca) * this.tour).normalize();
  }
  // basques du manteau : trois pans à deux étages, balancés par les mouvements du bassin
  sway(dt, amp, dn) {
    if (!this.L.coat && !this.L.queue) return; const p = t1.copy(this.pelvis.position).add(this.off || t2.set(0, 0, 0)); if (dt > 0) { t2.subVectors(p, this.last).divideScalar(Math.max(dt, 1 / 240)); this.vel.lerp(t2, 1 - Math.exp(-dt * 14)); } this.last.copy(p); const T = U.uTime.value, st = Math.min(dt, 0.033);
    this.tail.forEach((c, i) => { const wind = 0.10 + 0.07 * Math.sin(T * 1.9 + i * 1.7) + amp * (0.12 + 0.16 * dn) + 0.03 * Math.sin(T * 5.3 + i * 2.4), goal = wind + clamp(this.vel.z * 0.22 - this.vel.y * 0.25, -0.12, 0.6); c.v += ((goal - c.a) * 46 - c.v * 7) * st; c.a += c.v * st; c.w += ((c.a * 0.9 + Math.sin(T * 3.1 + i) * 0.06 - c.b) * 30 - c.w * 5.5) * st; c.b += c.w * st; });
  }
  // matrices d'ossature envoyées au shader
  pose() {
    if (!this.m) return; const B = this.m.uniforms.B.value, I = this.inv; for (let i = 0; i < 15; i++) B[i].multiplyMatrices(this.bones[i].matrixWorld, I[i]); const hw = this.hand[1].matrixWorld;
    for (let i = 0; i < 4; i++) { hinge(M2, -0.029 + 0.0193 * i, -0.086, -0.004, this.fing[i], 0); B[15 + i].multiplyMatrices(hw, M2).multiply(I[14]); }
    const pw = this.pelvis.matrixWorld, kq = this.L.queue || 1; if (this.plus) for (let i = 0; i < 6; i++) B[19 + i].multiplyMatrices(this.plus[i].matrixWorld, I[15 + i]); else for (let i = 0; i < 3; i++) { const c = this.tail[i], x = (i - 1) * 0.11, s = (i - 1); hinge(M2, x, 0.0, -0.10, c.a * kq, s * (0.05 + Math.abs(c.a) * 0.25) * (kq < 0 ? -0.6 : 1)); hinge(M3, x * 1.5, -0.32, -0.17, c.b * 0.8 * kq, s * 0.04); B[19 + i].multiplyMatrices(pw, M2).multiply(I[0]); B[22 + i].multiplyMatrices(pw, M2).multiply(M3).multiply(I[0]); }
    this.m.uniforms.uGlow.value = 0.15 + U.uKick.value * 0.5 + U.uFury.value; if (this.im) this.im.uniforms.uGlow.value = U.uNote.value * 0.8 + U.uFury.value; if (this.gt) for (const m of this.gt.m) m.uniforms.uGlow.value = U.uNote.value * 0.9 + U.uFury.value; this.strap?.update(this);
  }
}

export class Band {
  constructor(scene) {
    this.p = { vesper: new Player('vesper', scene), magne: new Player('magne', scene), ivoire: new Player('ivoire', scene), tonnerre: new Player('tonnerre', scene) }; this.scene = scene; this.kit = this.drums(scene); this.spread = 1; this.spot = 0; this.star = 'vesper'; this.vague = 0; this.loge = null; this.trio = [this.p.vesper, this.p.magne, this.p.ivoire];
    this.stick = [0, 1, 2, 3].map(() => { const o = new THREE.Object3D(); this.p.tonnerre.g.add(o); return o; }); this.ready = Promise.all([...Object.values(this.p).map(p => p.ready), this.kitReady]);
  }
  // change la vedette : l'ancienne reste en scène jusqu'à ce que la nouvelle soit prête et habillée
  async choisir(id, look) {
    const n = ++this.vague, W = (this.arrive ||= {}); this.voulu = id; let P = this.p[id];
    if (!P) { if (!(P = W[id])) { P = W[id] = new Player(id, this.scene); P.montrer(false); } const part = () => { if (W[id] === P) { delete W[id]; P.adieu(); } }; try { await P.ready; } catch (e) { part(); throw e; } if (n !== this.vague) { if (this.voulu !== id) part(); return false; } if (W[id] === P) { delete W[id]; this.p[id] = P; } }
    const neuf = this.star !== id; await P.equiper(look); if (n !== this.vague) return false; this.star = id; for (const k of Object.keys(this.p)) { const o = this.p[k]; if (o === P || k === this.invite) continue; if (GENS[k]) { o.adieu(); delete this.p[k]; } else if (k !== 'tonnerre') o.equiper({}); } if (neuf && P.hair) P.hair.fresh = true; return true;
  }
  // battle : un second guitariste monte sur scène, face à la vedette
  async inviter(id, look = {}) { if (id === this.star) return; if (this.invite && this.invite !== id) this.congedier(); let P = this.p[id]; if (!P) { P = new Player(id, this.scene); P.montrer(false); await P.ready; this.p[id] = P; } this.invite = id; await P.equiper({ modele: 'origine', ...look }); P.set = false; if (P.hair) P.hair.fresh = true; }
  congedier() { const id = this.invite; this.invite = null; if (!id || id === this.star) return; const P = this.p[id]; if (!P) return; if (GENS[id]) { P.adieu(); delete this.p[id]; } else if (id !== 'tonnerre') P.equiper({}); }
  drums(scene) {
    const g = new THREE.Group(); scene.add(g); this.cym = {}; const CY = { h: ['cy_h', -0.62, 0.925, 0.4, 0.3], c: ['cy_c', -0.62, 1.31, 0.85, 1], c2: ['cy_d', 0.62, 1.33, 0.85, 1], r: ['cy_r', 0.86, 1.0, 0.42, 0.4], x: ['cy_x', -0.95, 1.37, 0.55, 1] };
    for (const [k, [n, x, y, z, e]] of Object.entries(CY)) { const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(k === 'h' ? 0.05 : 0.24, 0, k === 'h' ? 0 : -x * 0.22); o.userData = { rx: o.rotation.x, rz: o.rotation.z, a: 0, k: e, n }; g.add(o); this.cym[k] = o; }
    { const o = new THREE.Object3D(); o.position.set(0, 1.70, -0.80); g.add(o); this.cadre = o; const q = (this.gong = new THREE.Object3D()); q.position.y = 0.56; o.add(q); }
    this.kitReady = model('kit').then(({ G, tex }) => { const m = (this.km = skin(tex.k)), mo = (this.om = skin(tex.s)), mc = skin(tex.k), ms = skin(tex.k), mt = n => (G[n].userData.t === 's' ? mo : n === 'stick' ? ms : n === 'kit' ? m : mc); const put = (p, n) => { const q = new THREE.Mesh(G[n], mt(n)); q.userData.cast = 1; p.add(q); return q; }; put(g, 'kit'); put(g, 'os'); put(this.cadre, 'cadre'); put(this.gong, 'gong').position.y = -0.56; this.gm = mc; for (const o of Object.values(this.cym)) put(o, o.userData.n); const b = put(g, 'cy_h'); b.position.set(-0.62, 0.905, 0.4); b.rotation.x = Math.PI; for (const s of this.stick) put(s, 'stick'); this.sm = ms; });
    // emblème sur les grosses caisses
    this.emb = mat(PV, `varying vec2 vUv; float bx(vec2 p,vec2 b){ vec2 d=abs(p)-b; return max(d.x,d.y); } void main(){ vec2 p=vUv*2.-1.; float r=length(p),a=atan(p.y,p.x); if(r>1.) discard; float n=fbm(vec2(a*3.2+sin(a)*2.,r*4.-uTime*1.3)),fl=smoothstep(.62+.30*n+.16*uKick,.60,r)*smoothstep(.50,.66,r)*(.35+n); float ring=smoothstep(.022,.0,abs(r-.615))+smoothstep(.016,.0,abs(r-.93)); float k=floor((a/6.28318+uTime*.012)*24.),f=fract((a/6.28318+uTime*.012)*24.)-.5; float run=step(abs(r-.775),.085)*step(abs(abs(f)-.16-.10*h11(k+3.)),.07)*step(.25,h11(k*7.+1.)); run+=step(abs(r-.775+(h11(k)-.5)*.10),.018)*step(abs(f),.28);
      vec2 q=p*1.18+vec2(0.,.03); float d=bx(q-vec2(.03,.20),vec2(.38-.02*q.y,.085)); float co=max(abs(q.y-.205)-.085*(1.-(q.x-.36)*2.6),max(.36-q.x,q.x-.70)); float ta=max(abs(q.y-.235)-.05,max(-q.x-.50,q.x+.30)); float pi=bx(q-vec2(0.,.02),vec2(.13+.35*pow(abs(q.y-.02),1.3),.15)); float ba=bx(q-vec2(0.,-.20),vec2(.32-.35*max(q.y+.2,0.),.075)); d=min(min(min(d,co),min(ta,pi)),ba); float an=smoothstep(.012,-.012,d),ed=smoothstep(.030,.0,abs(d)); float ch=fbm(p*5.+vec2(0.,-uTime*.6)); vec3 feu=mix(uC1,vec3(1.,.62,.25),.45); vec3 c=feu*(fl*(.9+2.2*uKick)+(ring+run)*(.45+1.5*uKick)+an*(.10+.55*ch*ch+1.5*uKick*ch)+ed*(.7+2.0*uKick)+exp(-r*r*5.)*.10*(1.+3.*uKick)); gl_FragColor=vec4(c+.008,1.); }`);
    for (const x of [-0.36, 0.36]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.31, 40), this.emb); m.position.set(x, 0.345, 1.147); g.add(m); }
    this.at = { s: V(-0.24, 0.71, 0.36), a: V(-0.2, 0.98, 0.68), b: V(0.16, 0.98, 0.68), f: V(0.54, 0.73, 0.34), h: V(-0.56, 0.95, 0.42), o: V(-0.56, 0.95, 0.42), c: V(-0.56, 1.32, 0.76), c2: V(0.56, 1.34, 0.76), r: V(0.78, 1.04, 0.42), x: V(-0.88, 1.38, 0.5) }; return g;
  }
  // répartit les coups entre les quatre mains : les deux basses tiennent les fûts, les deux hautes les cymbales
  setSong(S) {
    this.S=S;
    this.percu=Tonnerre.orchestration(S);
    this.H=this.percu.H; this.k=this.percu.kick;
    this.riff=S.riff||[]; this.lead=S.lead||[]; this.bass=S.bass||[];
    for (const p of Object.values(this.p)) { p.set=false; if (p.hair) p.hair.fresh=true; }
  }

  sect(t) { const s = this.S.sections, i = lastIdx(s, t, x => x.t); return s[Math.max(0, i)]; }
  guitar(P, t, beat, dt, E, o) {
    const { g, L } = P, bass = P === this.trio[2], chord = !bass && !!o.chord;
    const line = bass ? this.bass : chord ? this.riff : this.lead;
    const a = phrase(line,t,bass,chord);
    const cl = !!o.loge, T = U.uTime.value;
    const reset = !P.set || P.cl !== cl || P.soloAt == null || t < P.soloAt - .025 || t - P.soloAt > .26;
    P.soloAt = t;
    const damp = rate => reset ? 1 : 1 - Math.exp(-dt*rate);
    const force = cl ? .10 : o.calme ? .32 : .31 + .69*E;
    const b = beat * o.half + o.ph, dn = downbeat(b,0), nod = downbeat(b,.091);
    const amp = E * (.6+.4*o.fire);
    const signature = soloist(P.id,beat,force);
    P.bang = lerp(P.bang, o.bang * amp * (1-.68*a.breath), damp(3));
    P.focus = lerp(P.focus ?? 0, cl ? 0 : a.focus, damp(14));
    P.arch = lerp(P.arch ?? 0, o.arch, damp(17));
    // Le bras ne se lève qu'en plein silence. Le second guitariste peut
    // relancer la salle sous le solo sans interrompre une note tenue.
    const audience = !cl && !o.calme && !bass && o.arch >= 0 && !o.esq ? a.arm : 0;
    P.salue = lerp(P.salue ?? 0,audience,damp(23));
    const wave = P.salue, rest = a.breath * (1-wave);
    const breath = Math.sin(T * (2.35 + .038 * P.seed) + P.seed);
    const sway = Math.sin(beat * Math.PI * .5 + o.ph*6) * .045 * (.5+amp);
    const bounce = Math.abs(Math.sin(beat * Math.PI)) * .03 * amp;
    P.off = P.off || V(); P.jump = o.jump || 0;
    if (!P.set || P.cl !== cl || Math.hypot(o.x-P.pos.x,o.z-P.pos.z) > (cl ? .2 : 2.2)) {
      P.set = true; P.cl = cl; P.pos.x = o.x; P.pos.z = o.z; P.yaw = cl ? 0 : o.yaw;
      P.pieds(.25+.12*o.low); if (P.hair) P.hair.fresh = true;
    }
    P.pos.x += clamp(o.x-P.pos.x,-dt*1.3,dt*1.3); P.pos.z += clamp(o.z-P.pos.z,-dt*1.3,dt*1.3);
    P.yaw = o.loge ? 0 : lerp(P.yaw,o.yaw,1-Math.exp(-dt*3)); g.rotation.y = o.loge ? o.loge.rot : 0;
    P.off.set(P.pos.x,0,P.pos.z); g.position.set(P.pos.x*g.scale.x,o.y,P.pos.z*g.scale.x);
    const pl = P.pelvis;
    pl.position.set(sway,.90-.07*o.low-bounce-.045*dn*P.bang+P.jump,-.02);
    pl.rotation.set(.05+.10*o.low,P.yaw+sway*.8,sway*-.9,'YXZ');
    const ch = P.chest;
    const esq=o.esq||0;
    ch.position.set(0,.12 + .009*rest*breath,0).applyQuaternion(pl.quaternion).add(pl.position);
    ch.rotation.set(.06+.36*dn*P.bang+.10*o.low-.32*P.arch+signature.lean-.093*rest-.043*rest*breath-.105*wave,
      P.yaw+sway*1.4+Math.sin(T*.7+P.seed)*.05+signature.turn,
      sway*.9+signature.roll+wave*.087+esq*.34,'YXZ');
    const hd = P.head;
    hd.position.set(0,.455,0).applyQuaternion(ch.quaternion).add(ch.position);
    const down = -.08 + ch.rotation.x*.70 + (nod*.96-.28)*P.bang - .35*P.arch;
    const checking = P.focus * (1 - .75*P.bang*nod) * (1 - Math.min(1,Math.abs(o.look||0)));
    hd.rotation.set(clamp(down+signature.nod+.31*checking-.16*wave+Math.abs(esq)*.22,-.78,1.22),
      P.yaw*.7+Math.sin(b*Math.PI*2)*.10*P.bang+Math.sin(T*.9+P.seed*3)*.10+o.look+signature.gaze+.42*checking,
      Math.sin(b*Math.PI)*.16*P.bang+signature.tilt-.087*checking+esq*.30, 'YXZ');
    P.legs(pl.position,dt,.25+.12*o.low,o.loge ? .03 : o.calme ? .07 : .17);

    const I = P.inst;
    I.position.set(-.05,.05-.06*o.low - .024*rest,.200*Math.max(1,L.w*.98)).applyQuaternion(ch.quaternion).add(ch.position);
    I.rotation.set(-.12+ch.rotation.x*.5,P.yaw-.22+signature.turn*.70,
      .34+.30*P.arch+.09*Math.sin(beat*Math.PI*.5)*amp+signature.neck-.075*rest,'YXZ');
    // La prise s'effectue dans le repère du manche avant l'IK des deux os.
    P.fret = lerp(P.fret,a.fret,damp(69));
    const desired = .16+I.userData.L*(.90-P.fret*.72)+a.vibrato*.008;
    const shoulder = P1.set(.20*L.w,.39,0).applyQuaternion(ch.quaternion).add(ch.position).applyMatrix4(inverse(I.position,I.quaternion));
    const y = -.092 + a.vibrato*.006, z = -.012;
    const x = reach(desired,y,z,shoulder,(LEN.arm+LEN.fore)*.99);
    P.tg.set(x,y,z).applyQuaternion(I.quaternion).add(I.position);
    Q1.setFromRotationMatrix(M.makeBasis(P2.set(-1,0,0),P3.set(0,-.82,-.57),P4.set(0,-.57,.82))).normalize().premultiply(I.quaternion);
    P.armTo(1,P.tg,P2.set(-.15,-.5,.85).applyQuaternion(I.quaternion),P3.set(.9,-.75,.15).normalize(),Q1);
    P.hand[1].rotateZ(.126*a.vibrato);
    for(let i=0;i<4;i++) P.fing[i] = lerp(P.fing[i],finger(a,i),damp(53));

    const mute = a.damp*a.active;
    const pickX = -.055 - .048*mute + (bass ? .037 : 0) + a.pick*.011;
    const pickY = .072 + a.pick*.044;
    const depth = P.rel ? Math.max(face(P.rel,pickX,pickY-.038,.03),face(P.rel,pickX-.046,pickY,.02)) : 0;
    const baseZ = clamp(depth+.057,.094,.145);
    const pickZ = baseZ + (bass ? .033*a.attack : .015*Math.abs(a.pick)) + .014*rest;
    P.str = a.pick;
    P.tg.set(pickX,pickY,pickZ).applyQuaternion(I.quaternion).add(I.position);
    if(wave>0) {
      // Arc devant le torse, hors du volume de la guitare.
      const salute = P2.set(-.45+.063*Math.sin(beat*Math.PI),.84,.19).applyQuaternion(ch.quaternion).add(ch.position);
      P.tg.lerp(salute,wave).add(P3.set(0,0,.123*Math.sin(wave*Math.PI)).applyQuaternion(ch.quaternion));
    }
    P6.copy(P.coude(P.tg,dt,I));
    if(wave>0) P6.lerp(P2.set(-.90,-.59,.18).normalize().applyQuaternion(ch.quaternion),wave).normalize();
    P.armTo(0,P.tg,P2.set(.10,.1,1).applyQuaternion(I.quaternion),P6);
    P.hand[0].rotateX(-.12 - .25*mute + (bass ? .21*a.attack : 0));
    P.hand[0].rotateZ((a.pick*.255+.15)*(1-wave));
    P.sway(dt,amp,dn);
  }

  notes(list, t, get) { const i = lastIdx(list, t, x => x[0]), n = list[i]; if (!n) return { a: 0, p: 0, alt: 0, sus: 0, n: 0 }; const e = t - n[0]; return { a: Math.exp(-e * 7), p: get(n), alt: i % 2 ? 1 : -1, sus: n[1] > 0.4 && e < n[1] && e > 0.12 ? 1 : 0, n: i, e, on: e < (n[1] || 0.3) + 0.3 }; }
  update(t, beat, dt, cam, live) {
    if (!this.S) return; const s = this.sect(t), E = this.loge ? Math.max(0.6, Math.min(0.9, s.i)) : live ? s.i : 0.35, w = this.spread, idx = this.S.sections.indexOf(s), solo = s.play !== 'riff', A = this.p, st = this.S.bpm > 150 ? 0.5 : 1, bar = beat / 4, sl = this.S.bpm < 100;
    const r = this.notes(this.riff, t, n => n[2]), l = this.notes(this.lead, t, n => n[2]), b = this.notes(this.bass, t, n => n[1]), pick = n => (n.on ? n.alt * (1 - Math.min(1, n.e * 9) * 0.35) : -0.6 + 0.1 * Math.sin(U.uTime.value * 2));
    const st1 = this.star, C1 = A[st1], iv = this.duel && A[this.invite] ? this.invite : null, dk = ['ivoire', 'vesper', 'magne'].find(k => k !== st1 && k !== iv), G1 = A[iv || ['magne', 'vesper', 'ivoire'].find(k => k !== st1 && k !== dk)], D1 = A[dk], lg = this.loge, co = this.cote && !lg, V1 = solo ? l : r, sw = idx % 4;
    const eq = this.esqT ? (U.uTime.value - this.esqT) / 0.42 : 9, esq = Math.abs(eq) < 1 ? (this.esq || 0) * Math.cos(eq * Math.PI / 2) ** 2 : 0; this.trio = [C1, G1, D1]; for (const q of Object.values(A)) q.montrer(q === A.tonnerre || this.trio.includes(q)); if (lg) lg.rot = lg.rot || 0;
    const cue = { t, beat, s, duree: this.S.dur || Infinity, depart: this.S.t0 ?? this.S.sections[0].t, face: co, duel: !!iv, loge: !!lg, large: w > 1, rapide: st === .5, fureur: U.uFury.value, coup: accent(this.S, beat, t) };
    this.guitar(C1, t, beat, dt, E, placer(C1, 0, { calme: !live, esq, loge: lg, x: lg ? 0 : iv ? -1.18 * Math.min(w, 1.25) : co ? (solo ? -1.22 : [-1.36, -1.24, -1.46, -1.30][sw]) * w : solo ? 0 : [0, -0.25, 0.25, 0][sw] * w, z: lg ? 2.3 : iv ? 1.5 : solo ? (co ? 2.35 : 1.75) : co ? 1.95 : 1.15, y: 0, yaw: iv ? 0.42 : co ? 0.20 + (solo ? Math.sin(bar * 0.8) * 0.22 : 0) : solo ? Math.sin(bar * 0.8) * 0.25 : 0.05, ph: 0, half: sl ? 1 : st, bang: lg ? 0.14 : solo ? 0.28 : 0.95, fire: V1.a, low: lg ? 0.3 : solo ? 0.55 : 0.8, arch: solo ? 0.35 + 0.35 * V1.sus : 0, look: solo ? 0.25 : 0, fret: solo ? clamp(0.25 + V1.p / 28) : clamp(V1.p / 13), sus: V1.sus, on: V1.on, note: Math.round(V1.p), chord: !solo, strum: pick(V1) }, cue, dt));
    this.guitar(G1, t, beat, dt, E, placer(G1, 1, { calme: !live, x: iv ? 1.18 * Math.min(w, 1.25) : co ? (sw === 2 ? 0.18 : -0.12) * w : (-1.32 - (sw === 2 ? 0.2 : 0)) * w, z: iv ? 1.5 : co ? 0.25 : sw === 1 ? 0.95 : 0.5, y: 0, yaw: iv ? -0.42 : co ? 0.05 : 0.28, ph: 0.0, half: sl ? 0.5 : st, bang: 0.8, fire: r.a, low: 0.9, arch: 0, look: 0, fret: clamp(r.p / 13), sus: 0, on: r.on, note: Math.round(r.p), chord: 1, strum: pick(r) }, cue, dt));
    this.guitar(D1, t, beat, dt, E, placer(D1, 2, { calme: !live, x: iv ? 0.1 : (1.32 + (sw === 3 ? 0.2 : 0)) * w, z: iv ? -0.55 : sw === 3 ? 1.0 : 0.45, y: 0, yaw: -0.22, ph: sl ? 0 : 0.5 * st, half: sl ? 1 : st, bang: 1, fire: b.a, low: 0.6, arch: 0.05, look: -0.05, fret: clamp(0.1 + b.p / 20), sus: 0, on: b.on, note: Math.round(b.p), strum: b.alt * 0.5 }, cue, dt));
    // batteur
    const P = A.tonnerre, g = P.g, k = g.scale.x, by0 = this.riser;
    g.position.set(0, by0, this.dz); this.kit.position.set(0, by0, this.dz);
    this.kit.scale.setScalar(k); P.pos.set(0,0,0); P.off ||= V(); P.yaw = 0;
    const seq = this.percu;
    const body = Tonnerre.posture(seq,this.at,t,beat,E,live && !this.loge);
    Tonnerre.torso(P,body,t,beat,E,solo ? A[this.star].pos.x : 0);
    this.ga = Tonnerre.react(seq,this.cym,this.gong,t);
    const ki=lastIdx(this.k,t), kd=ki>=0 ? Math.exp(-(t-this.k[ki])*16) : 0;
    for(let i=0;i<2;i++) {
      const sd=i?1:-1, pulse=i?body.pedalR:body.pedalL;
      const hip=seq.hip.set(sd*.085*P.L.w,-.06,0).applyQuaternion(P.pelvis.quaternion).add(P.pelvis.position);
      const an=seq.ankle.set(sd*.3,.144-.026*pulse,.401+.009*pulse);
      ik(hip,an,LEN.thigh,LEN.shin,seq.elbow.set(sd*.50,.60,.60),P.elb);
      const po=seq.palm.set(sd*.3,.3,1).normalize();
      place(P.thigh[i],hip,P.elb,po); place(P.shin[i],P.elb,an,po);
      P.foot[i].position.copy(an); P.foot[i].rotation.set(-.19+.26*pulse,sd*.2,0);
    }
    for(let i=0;i<4;i++) {
      const tip=Tonnerre.trajectory(seq,i,t,beat,E,this.cym,this.at);
      Tonnerre.grip(seq,P,i,this.stick[i],tip);
      const hit=seq.H[i][body.index];
      const continuous=seq.prior!==null && t>=seq.prior && t-seq.prior<.15;
      if(hit && (continuous ? hit[0]>seq.prior : t-hit[0]<.05)) this.onHit?.(hit[1],this.at[hit[1]]);
    }
    seq.prior=t;
    if (this.km) { this.km.uniforms.uGlow.value = 0.15 + kd * 1.9 + U.uFury.value * 0.8; this.om.uniforms.uGlow.value = 0.5 + U.uSnare.value * 1.8 + U.uFury.value; this.gm.uniforms.uGlow.value = 0.1 + this.ga * 1.6 + U.uFury.value * 0.8; }

    this.scene.updateMatrixWorld(); for (const q of Object.values(A)) { if (!q.vu) continue; q.pain?.update(beat, dt, E, live && U.uFury.value > 0.5); q.par?.update(beat, dt, E, q.vel, q.pain); q.pose(); q.hair?.update(dt, cam, 1.2 + E * 2); }
  }
}
const PV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
