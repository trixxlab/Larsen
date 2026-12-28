// Modèles sculptés dans Blender : lecture des paquets .bin, matière commune, ossature et ombre portée.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { U, mat } from './shared.js';
export const NB = 25;
const cache = new Map();
let aniso = 4, res = 1; export const detail = (a, r) => { aniso = a; res = r; };
// Ombre portée du projecteur principal (posée par la scène quand la qualité le permet)
export const SH = { tSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShK: { value: 0 } };
export const SHADOW = `uniform sampler2D tSh; uniform mat4 uShM; uniform float uShK;
float shade(vec3 w){ if(uShK<.01) return 1.; vec3 q=(uShM*vec4(w,1.)).xyz*.5+.5; if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.) return 1.; float s=0.,z=q.z-.0016; float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)*6.28; mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a))*.0014; s+=step(z,texture2D(tSh,q.xy+R*vec2(-.7,-.4)).r)+step(z,texture2D(tSh,q.xy+R*vec2(.8,-.5)).r)+step(z,texture2D(tSh,q.xy+R*vec2(-.3,.9)).r)+step(z,texture2D(tSh,q.xy+R*vec2(.45,.35)).r)+step(z,texture2D(tSh,q.xy).r); float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y)); return mix(1.,s*.2,uShK*smoothstep(.01,.06,e)); }`;

const POS = o => `attribute vec2 aUv; ${o.skin ? `attribute vec4 aBone,aW; uniform mat4 B[${NB}];` : ''} ${o.tint ? 'attribute vec3 aTint; varying vec3 vT;' : ''} ${o.head || ''}
void main(){ ${o.vary ? 'vUv=aUv;' : ''} vec4 p=vec4(position,1.); ${o.pre || ''}
${o.skin ? 'mat4 S=B[int(aBone.x+.5)]*aW.x+B[int(aBone.y+.5)]*aW.y+B[int(aBone.z+.5)]*aW.z+B[int(aBone.w+.5)]*aW.w; vec4 w=S*p; mat3 R=mat3(S);' : o.inst ? 'mat4 S=modelMatrix*instanceMatrix; vec4 w=S*p; mat3 R=mat3(S);' : 'vec4 w=modelMatrix*p; mat3 R=mat3(modelMatrix);'} ${o.post || ''}`;
const VERT = o => (o.vary = 1, `varying vec2 vUv; varying vec3 vW,vRa,vRb,vRc; ` + POS(o) + ` ${o.tint ? 'vT=aTint;' : ''} vW=w.xyz; vRa=R[0]; vRb=R[1]; vRc=R[2]; gl_Position=projectionMatrix*viewMatrix*vec4(w.xyz,1.); }`);
const FRAG = o => `varying vec2 vUv; varying vec3 vW,vRa,vRb,vRc; ${o.tint ? 'varying vec3 vT;' : ''} uniform sampler2D tC,tN,tO; uniform float uGlow,uDim; uniform vec3 uTint; ${SHADOW} ${o.fhead || ''}
float ggx(vec3 N,vec3 H,float a){ float d=max(dot(N,H),0.); float q=d*d*(a*a-1.)+1.; return a*a/(3.1416*q*q); }
vec3 env(vec3 R,float r){ float s=mix(26.,2.2,r); vec3 c=uAmb*(1.2+R.y); c+=uRimA*(pow(max(dot(R,normalize(vec3(-.75,.35,-.55))),0.),s)*1.5+.10)+uRimB*(pow(max(dot(R,normalize(vec3(.75,.35,-.55))),0.),s)*1.5+.10); float st=smoothstep(.55-r*.5,.0,abs(R.y-.42-R.x*.08))*(.55+.45*smoothstep(.2-r,.5+r,abs(fract(R.x*1.6+.2)-.5)*2.)); c+=uKey*st*(.55+.35*uKick)*(1.-r*.45); c+=uKey*pow(max(dot(R,uKeyDir),0.),s*1.5)*1.6; return c+mix(uRimA,uRimB,.5+.5*R.x)*max(-R.y,0.)*.16; }
void main(){ vec3 V=normalize(cameraPosition-vW), n=texture2D(tN,vUv).xyz*2.-1.; mat3 R=mat3(vRa,vRb,vRc); vec3 N=normalize(R*n); ${o.two ? 'if(!gl_FrontFacing) N=-N;' : ''} vec3 al=texture2D(tC,vUv).rgb; al=al*al*(.3+.7*al)*1.25; vec3 o=texture2D(tO,vUv).rgb; ${o.tint ? 'al*=vT;' : ''} al*=uTint; ${o.mid || ''}
 float rm=${o.far ? '.42' : '1.'}; vec3 uRA=uRimA*rm,uRB=uRimB*rm; float ao=o.r*o.r*.35+o.r*.65, me=clamp(o.b*2.22,0.,1.)*step(o.b,.5), em=clamp((o.b-.55)*2.22,0.,1.), ro=clamp(1.-o.g*.93,.09,1.), a=ro*ro; float nv=max(dot(N,V),.02);
 vec3 F0=mix(vec3(.045),al*1.35,me), df=al*(1.-me); float sh=shade(vW+N*.012);
 vec3 La=normalize(vec3(-.8,.45,-.55)),Lb=normalize(vec3(.8,.4,-.55)); float kd=max(dot(N,uKeyDir),0.)*sh, ra=max(dot(N,La)*.8+.2,0.), rb=max(dot(N,Lb)*.8+.2,0.), hm=N.y*.5+.5;
 vec3 c=df*(uAmb*(.6+hm*1.5)*ao+uKey*kd*(1.25+.35*uKick)+(uRA*ra*ra+uRB*rb*rb)*(.85+.45*uKick)*ao+uKey*.10*ao*max(dot(N,V),0.));
 vec3 H=normalize(V+uKeyDir),Fk=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.); float vis=1./(4.*mix(nv,1.,.35)+.2);
 c+=Fk*uKey*ggx(N,H,a)*kd*vis*1.5; H=normalize(V+La); c+=(F0+.25*(1.-F0)*pow(1.-nv,4.))*uRA*ggx(N,H,a)*max(dot(N,La),0.)*vis*1.6*ao; H=normalize(V+Lb); c+=(F0+.25*(1.-F0)*pow(1.-nv,4.))*uRB*ggx(N,H,a)*max(dot(N,Lb),0.)*vis*1.6*ao;
 vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.); c+=env(reflect(-V,N),ro)*mix(1.,rm,.6)*Fe*ao*(.75+.55*sh)*(1.05+uFury*.3);
 float f=pow(1.-nv,3.2); c+=(uRA*smoothstep(.35,-.35,N.x)+uRB*smoothstep(-.35,.35,N.x))*f*(.22+.30*uKick+uFury*.25)*ao;
 c+=al*em*(2.2+3.2*uGlow); c+=df*uFlash*.7*(N.y*.4+.6)*ao; ${o.end || ''} c*=uDim;
 float d=length(cameraPosition-vW); c=mix(uFog,c,exp(-d*uFogD)); gl_FragColor=vec4(min(c,vec3(9.)),1.); }`;
const DEPTH = 'void main(){ gl_FragColor=vec4(1.); }';
// Matière « forge » : tex = paquet de trois images ; o = options (skin, inst, two…)
export function skin(tex, o = {}, un = {}) {
  const S = o.two ? THREE.DoubleSide : THREE.FrontSide, u = { tC: tex.C, tN: tex.N, tO: tex.O, uGlow: { value: 0 }, uDim: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, ...SH, ...(o.skin && { B: { value: Array.from({ length: NB }, () => new THREE.Matrix4()) } }), ...un };
  const m = mat(VERT({ ...o }), FRAG(o), { side: S }, u); m.depth = mat(POS(o) + 'gl_Position=projectionMatrix*viewMatrix*vec4(w.xyz,1.); }', DEPTH, { side: THREE.DoubleSide }, u); return m;
}
async function image(b) { const t = new THREE.Texture(); let im; try { const o = { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; im = await createImageBitmap(b, o); if (res < 1) im = await createImageBitmap(im, { resizeWidth: im.width * res, resizeHeight: im.height * res, resizeQuality: 'medium' }); } catch { im = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = URL.createObjectURL(b); }); } t.flipY = false; t.image = im; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t; }
// Paquet : entête JSON, géométrie en plans d'octets différenciés (zlib), images WebP
// Chargement sans à-coup : hors du premier démarrage, le travail est coupé en tranches et chaque texture monte seule vers la carte graphique
export const monte = { doux: false, f: null }; const tour = () => monte.doux ? new Promise(r => setTimeout(r, 10)) : 0;
const gonfle = async z => { try { return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); } catch { return unzlibSync(z); } };
export async function decode(buf) {
  const D = new DataView(buf); if (D.getUint32(0) !== 0x4c525331) throw new Error('modèle illisible'); const hl = D.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))); let at = 8 + hl; const raw = await gonfle(new Uint8Array(buf, at, H.g)); at += H.g; let q = 0; const G = {};
  const plane = (n, k) => { const o = new Uint8Array(n * k); for (let b = 0; b < k; b++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + raw[q++]) & 255; o[i * k + b] = v; } } return o; };
  for (const m of H.m) { const g = new THREE.BufferGeometry(), P = new Uint16Array(plane(m.nv, 6).buffer), F = new Float32Array(m.nv * 3); for (let i = 0; i < m.nv * 3; i++) F[i] = P[i] / 65535 * m.sc[i % 3] + m.lo[i % 3]; g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(plane(m.nv, 4).buffer), 2, true)); if (m.skin) { g.setAttribute('aBone', new THREE.BufferAttribute(plane(m.nv, 4), 4)); g.setAttribute('aW', new THREE.BufferAttribute(plane(m.nv, 4), 4, true)); } if (m.extra) g.setAttribute('aPoil', new THREE.BufferAttribute(plane(m.nv, m.extra), m.extra, true));
    const n = m.ni, I = m.nv > 65535 ? new Uint32Array(n) : new Uint16Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = raw[q + i] | raw[q + n + i] << 8 | raw[q + 2 * n + i] << 16; v += z & 1 ? -(z + 1) / 2 : z / 2; I[i] = v; } q += 3 * n; g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData = m; G[m.name.split('.')[0]] = g; if (m.ni > 6000) await tour(); }
  const imgs = H.i.map(([name, l]) => [name, l.map(n => { const b = new Blob([new Uint8Array(buf, at, n)], { type: 'image/webp' }); at += n; return b; })]); return { G, imgs };
}
// le manche, indispensable pour jouer, est glissé dans la page ; les autres paquets sont redemandés deux fois en cas de coupure
async function paquet(name) {
  if (name === 'manche') return Uint8Array.from(atob(__MANCHE__), c => c.charCodeAt(0)).buffer;
  for (let k = 0; ; k++) try { const r = await fetch(`./models/${name}.bin`); if (!r.ok) throw new Error('modèle ' + name + ' ' + r.status); return await r.arrayBuffer(); } catch (e) { if (k > 1) throw e; await new Promise(r => setTimeout(r, 500 + 1200 * k)); }
}
export function model(name, onP) {
  if (cache.has(name)) return cache.get(name).p; const c = {}; cache.set(name, c);
  c.p = (async () => { const { G, imgs } = await decode(await paquet(name)); onP?.(name); const t = {}; for (const [n, l] of imgs) { const [C, N, O] = await Promise.all(l.map(image)); for (const i of [C, N, O]) { await tour(); if (monte.doux) monte.f?.(i); } t[n] = { C: { value: C }, N: { value: N }, O: { value: O } }; } return { G, T: t[name] || Object.values(t)[0], tex: t }; })();
  c.p.catch(() => { if (cache.get(name) === c) cache.delete(name); }); return c.p;
}
// libère la mémoire graphique d'un décor quitté
export function free(name) { const c = cache.get(name); if (!c) return; cache.delete(name); c.p.then(({ G, tex }) => { for (const g of Object.values(G)) g.dispose(); for (const t of Object.values(tex)) for (const u of [t.C, t.N, t.O]) { u.value.dispose(); u.value.image?.close?.(); } }).catch(() => {}); }
// Rendu de l'ombre portée : seuls les objets marqués passent devant la lampe
export class Shadow {
  constructor(size = 1536) { this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType), generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.cam = new THREE.OrthographicCamera(-3.6, 3.6, 3.0, -2.4, 1, 16); this.list = []; }
  render(r, scene) {
    const c = this.cam, d = U.uKeyDir.value; c.position.set(0, 1.1, -0.3).addScaledVector(d, 8); c.lookAt(0, 1.1, -0.3); c.updateMatrixWorld(); SH.uShM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); const hid = [], old = []; scene.traverseVisible(o => { if (o.isMesh || o.isPoints) { if (o.material.depth && o.userData.cast) old.push([o, o.material]); else hid.push(o); } }); for (const o of hid) o.visible = false; for (const [o, m] of old) o.material = m.depth; const t = r.getRenderTarget(), ac = r.autoClear; SH.tSh.value = null; SH.uShK.value = 0; try {
      r.autoClear = true;
      r.setRenderTarget(this.rt);
      r.render(scene, c);
    } finally {
      r.autoClear = ac;
      for (const o of hid) o.visible = true;
      for (const [o, m] of old) o.material = m;
      r.setRenderTarget(t);
    }
    SH.tSh.value = this.rt.depthTexture; SH.uShK.value = 1;
  }
  off() { SH.uShK.value = 0; SH.tSh.value = null; }
}
