// Les pancartes du public : des cartons peints à la main, au nom du joueur, du morceau et de la vedette.
// Elles se lèvent quand le concert prend et disparaissent quand il tourne mal.
import * as THREE from 'three';
import { U, mat, clamp, smooth } from './shared.js';
import { tr } from './i18n.js';
const CW = 512, CH = 256, PL = [[2.3, 4.25], [-2.75, 4.35], [3.5, 4.6], [-4.1, 4.9], [-1.7, 6.3], [1.9, 6.5], [4.9, 5.9], [-5.2, 6.4]], NB = PL.length;
const FONDS = ['#f0e4c8', '#ffd23c', '#f4f0ea', '#c99a62', '#f0e4c8', '#ff9a4a', '#ffd23c', '#f4f0ea'], ENCRES = ['#15100e', '#b01226', '#1a2f9a', '#15100e', '#c23a08', '#15100e', '#5a1a8a', '#c23a08'];
const suite = s => () => (s = (s * 16807) % 2147483647) / 2147483647; // tirage reproductible : une même pancarte garde son écriture
// une ligne de lettres au gros feutre : chacune un peu de travers, repassée deux fois
function ecrit(x, txt, cx, cy, larg, haut, encre, r) {
  const F = "'Big Shoulders Display','Arial Narrow',sans-serif"; let t = haut; x.font = `900 ${t}px ${F}`; const w = x.measureText(txt).width; if (w > larg) t *= larg / w; x.font = `900 ${t}px ${F}`; x.fillStyle = encre; x.textBaseline = 'middle'; x.textAlign = 'center'; const L = [...txt], ws = L.map(c => x.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0); let p = cx - tot / 2;
  L.forEach((c, i) => { x.save(); x.translate(p + ws[i] / 2, cy + (r() - 0.5) * t * 0.09); x.rotate((r() - 0.5) * 0.11); x.fillText(c, 0, 0); x.globalAlpha = 0.45; x.fillText(c, (r() - 0.5) * 5, (r() - 0.5) * 5); x.restore(); p += ws[i]; });
}
const coeur = (x, cx, cy, s, c) => { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0.9); x.bezierCurveTo(-1.5, -0.1, -0.9, -1.1, 0, -0.4); x.bezierCurveTo(0.9, -1.1, 1.5, -0.1, 0, 0.9); x.fill(); x.restore(); };
// le coq en trois coups de pinceau : crête, tête, bec, barbillon
const coq = (x, cx, cy, s) => { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = '#c8142c'; for (const [a, b, r] of [[-0.32, -0.80, 0.24], [0, -0.96, 0.27], [0.32, -0.80, 0.22], [0.26, 0.52, 0.20]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = '#15100e'; x.beginPath(); x.ellipse(0, 0, 0.62, 0.70, 0, 0, 7); x.fill(); x.fillStyle = '#ff8a14'; x.beginPath(); x.moveTo(0.50, -0.16); x.lineTo(1.16, 0.10); x.lineTo(0.48, 0.30); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0.20, -0.16, 0.17, 0, 7); x.fill(); x.fillStyle = '#15100e'; x.beginPath(); x.arc(0.26, -0.14, 0.08, 0, 7); x.fill(); x.restore(); };
export class Pancartes {
  constructor(scene) {
    this.on = true; this.cle = ''; this.h = new Float32Array(NB); this.c = document.createElement('canvas'); this.c.width = CW * 2; this.c.height = CH * 4; this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    // le carton, un peu bombé, et son bâton (uv négatifs)
    const g = new THREE.PlaneGeometry(0.86, 0.43, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.10 * p.getX(i) ** 2); const b = new THREE.PlaneGeometry(0.030, 0.62), n = p.count, P = [...p.array], T = [...g.attributes.uv.array], I = [...g.index.array]; for (let i = 0; i < 4; i++) { P.push(b.attributes.position.getX(i), b.attributes.position.getY(i) - 0.515, -0.012); T.push(-1, b.attributes.position.getX(i) / 0.03 + 0.5); } I.push(...[...b.index.array].map(i => i + n));
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); G.setIndex(I); G.setAttribute('aC', new THREE.InstancedBufferAttribute(Float32Array.from({ length: NB }, (_, i) => i), 1));
    this.m = new THREE.InstancedMesh(G, mat(`attribute float aC; varying vec2 vT; varying vec3 vW; varying float vC; void main(){ vT=uv; vC=aC; vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `varying vec2 vT; varying vec3 vW; varying float vC; uniform sampler2D tP; uniform float uPub;
      void main(){ float dos=gl_FrontFacing?0.:1.; vec2 q=vec2(mix(vT.x,1.-vT.x,dos),vT.y); vec3 al; if(vT.x<-.5) al=vec3(.20,.12,.06)*(.6+.5*vT.y); else al=texture2D(tP,vec2((q.x+mod(vC,2.))*.5,1.-(1.-q.y+floor(vC*.5))*.25)).rgb;
        vec3 La=normalize(vec3(-4.6,5.2,-1.6)-vW),Lb=normalize(vec3(4.6,5.2,-1.6)-vW); float pw=.55+.6*uKick+uEnergy*.35; vec3 c=al*(uAmb*2.2+vec3(.17)+(uKey*.5+(uRimA*max(La.y,0.)+uRimB*max(Lb.y,0.))*.45)*(.35+.65*pw*(1.-.45*dos))*(.5+uPub)+uFlash*.35); float d=length(cameraPosition-vW); c=mix(uFog,c,exp(-d*uFogD)); gl_FragColor=vec4(min(c,vec3(1.6)),1.); }`, { side: THREE.DoubleSide }, { tP: { value: this.t }, uPub: (this.pub = { value: 0 }) }), NB);
    this.m.frustumCulled = false; this.m.visible = false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(1, 1, 1);
  }
  // nom : signature du joueur ; titre : morceau ; star : prénom de scène de la vedette
  texte({ nom = '', titre = '', star = '' } = {}) {
    nom = nom.trim(); const cle = [nom, titre, star].join('|'); if (cle === this.cle) return; this.cle = cle; const x = this.c.getContext('2d');
    const L = [[nom || 'LARSEN', nom ? tr('n° 1') : '', 'c'], [titre, '', ''], [tr('PLUS FORT !'), '', ''], [star, '', 'c'], ['', '', 'q'], [nom || tr('ENCORE !'), nom ? tr('président !') : '', ''], [tr('SOLO !'), '', ''], [tr('ENCORE !'), '', 'q']];
    L.forEach(([a, b, d], i) => {
      const r = suite(97 + i * 131), X = (i % 2) * CW, Y = (i >> 1) * CH; x.save(); x.beginPath(); x.rect(X, Y, CW, CH); x.clip(); x.translate(X, Y); x.fillStyle = FONDS[i]; x.fillRect(0, 0, CW, CH);
      for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(60,30,10,${r() * 0.05})`; x.fillRect(r() * CW, r() * CH, 30 + r() * 160, 1 + r() * 3); } x.strokeStyle = ENCRES[(i + 3) % 8]; x.lineWidth = 9; x.globalAlpha = 0.85; x.beginPath(); for (const [k, [u, v]] of [[20, 22], [CW - 22, 17], [CW - 17, CH - 21], [23, CH - 18]].entries()) x[k ? 'lineTo' : 'moveTo'](u + (r() - 0.5) * 9, v + (r() - 0.5) * 9); x.closePath(); x.stroke(); x.globalAlpha = 1;
      const q = d === 'q', c = d === 'c', ox = q && a ? 74 : c ? -34 : 0, W = CW - 84 - (q && a ? 150 : c ? 90 : 0); if (a) ecrit(x, a.toUpperCase(), CW / 2 + ox, b ? CH * 0.40 : CH * 0.52, W, b ? 122 : 158, ENCRES[i], r); if (b) ecrit(x, b.toUpperCase(), CW / 2 + ox, CH * 0.77, W, 62, ENCRES[(i + 1) % 8], r); if (c) coeur(x, CW - 74, CH * 0.5, 38, '#c8142c'); if (q) coq(x, a ? 96 : CW / 2, CH * 0.57, a ? 66 : 84); x.restore();
    }); this.t.needsUpdate = true;
  }
  // part : proportion levée (0..1) ; cam : position de la caméra, devant laquelle les cartons s'effacent
  update(beat, dt, part, cam, pub, bpm) {
    const M = this.M, T = U.uTime.value, k = bpm > 150 ? 0.5 : 1; let vu = 0; this.pub.value = pub; if (!this.on) part = 0;
    for (let i = 0; i < NB; i++) { const w = i < Math.round(part * NB) ? 1 : 0; this.h[i] += (w - this.h[i]) * (1 - Math.exp(-dt * (w ? 2.2 + (i % 3) * 0.7 : 3.4))); const [x, z] = PL[i], d = Math.hypot(x - cam.x, z - cam.z), h = this.h[i] * smooth(2.5, 3.7, d); if (h < 0.02) { M.makeScale(0, 0, 0); this.m.setMatrixAt(i, M); continue; } vu++; const b = beat * k + i * 0.13, s = Math.abs(Math.sin(b * Math.PI)) * 0.07;
      this.P.set(x + Math.sin(b * Math.PI * 0.5 + i) * 0.05, -1.15 + h * 2.62 + s - z * 0.02, z); this.E.set(-0.10 + Math.sin(T * 0.8 + i) * 0.05, Math.PI + Math.atan2(x, z + 2) * 0.55 + Math.sin(T * 0.5 + i * 2) * 0.10, Math.sin(b * Math.PI * 0.5 + i * 1.7) * 0.11, 'YXZ'); this.m.setMatrixAt(i, M.compose(this.P, this.Q.setFromEuler(this.E), this.S)); }
    this.m.visible = vu > 0; if (vu) this.m.instanceMatrix.needsUpdate = true; void clamp;
  }
}
