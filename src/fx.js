import * as THREE from 'three';
import { mat, ADD, PLAIN, U } from './shared.js';
// Étincelles balistiques calculées par le GPU
export class Sparks {
  constructor(scene, n = 1500, size = 1) {
    this.n = n; this.i = 0; const g = (this.geo = new THREE.BufferGeometry()); this.A = {}; for (const [k, s] of [['position', 3], ['vel', 3], ['col', 3], ['life', 4]]) { const a = new THREE.BufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.A[k] = a; } this.A.life.array.fill(-99);
    // chaque grain s'étire dans le sens de sa course, comme sur une photo de concert
    this.m = mat(`attribute vec3 vel,col; attribute vec4 life; varying vec3 vC,vD; varying float vA,vR; uniform float uPx,uTr,uForme; void main(){ float t=uTime-life.x,k=t/life.y; float ex=exp(-t*1.4); vec3 p=position+vel*(1.-ex)/1.4; p.y-=.5*life.z*t*t; vec3 w=vel*ex; w.y-=life.z*t; if(p.y<.02&&life.z>0.&&position.y<3.) { p.y=.02+abs(sin(t*9.))*.06*(1.-k); w*=.1; } vec4 v=modelViewMatrix*vec4(p,1.),q=modelViewMatrix*vec4(p-w*min(uTr,max(t,0.)),1.); gl_Position=(k<0.||k>1.||v.z>-.2)?vec4(2.,2.,2.,1.):projectionMatrix*v; vA=(1.-k)*(1.-k); vC=col; float s=max(1.6,life.w*uPx*${size.toFixed(2)}/-v.z*(1.-k*.6)); vec2 d=(v.xy/-v.z-q.xy/-q.z)*uPx; float L=min(length(d),70.); vR=fract(life.x*7.31+dot(vel,vec3(1.7,2.3,3.1)))*6.283; if(uForme>.5){ L=0.; s*=1.75; vA=1.-k*k; } gl_PointSize=s+L; vD=vec3(L>.5?normalize(d):vec2(1.,0.),L/(s+L)); }`,
      `varying vec3 vC,vD; varying float vA,vR; uniform float uForme; void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y;
 if(uForme>.5){ p=rot(vR+uTime*(vR-3.)*.9)*p; float m; vec3 c=vC; if(uForme<1.5){ p.y+=.1; float e=length(vec2(p.x*(1.5+.7*p.y),p.y)); m=smoothstep(.86,.74,e)*(.35+.65*smoothstep(.0,.5,abs(p.x)+.18)); c=mix(vC,vec3(1.,.42,.62),.72)*1.1; } else if(uForme<2.5){ float z=abs(fract(p.y*1.3+.25)*2.-1.)-.5; float d=abs(p.x-z*.62)*(1.+abs(p.y)); m=(exp(-d*22.)*1.3+exp(-d*6.)*.35)*smoothstep(1.,.75,abs(p.y)); c=mix(vC,vec3(.6,.8,1.),.6); } else if(uForme<3.5){ float r=length(p),a=atan(p.y,p.x); a=abs(mod(a+.5236,1.0472)-.5236); vec2 q=r*vec2(cos(a),sin(a)); float l=smoothstep(.085,.03,q.y)*step(q.x,.92); l=max(l,smoothstep(.07,.02,abs(q.y-(q.x-.42)*.8))*step(.42,q.x)*step(q.x,.68)); m=l*smoothstep(1.,.9,r); c=mix(vC,vec3(.75,.93,1.),.7); } else { float r=length(p),a=abs(mod(atan(p.x,p.y)/1.25664+.5,1.)-.5)*2.; m=smoothstep(1.,.82,r/mix(.94,.40,sqrt(a))); c=mix(vC,vec3(1.,.86,.42),.6); } m*=vA; if(m<.02) discard; gl_FragColor=vec4(c*m*1.7,1.); return; } float h=vD.z,x=dot(p,vD.xy); vec2 q=p-vD.xy*clamp(x,-h,h); float d=dot(q,q)/((1.-h)*(1.-h)); float a=exp(-d*3.5)-.03; if(a<0.) discard; a*=mix(1.,smoothstep(-1.,.7,x/max(h,.05)),step(.05,h)); gl_FragColor=vec4((vC+vec3(1.)*exp(-d*14.)*.8)*a*vA*2.4,1.); }`, ADD, { uPx: { value: 900 }, uTr: { value: 0.022 }, uForme: { value: 0 } });
    this.mesh = new THREE.Points(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; scene.add(this.mesh); this.dirty = 0; this.until = -Infinity; this.mesh.visible = false;
  }
  emit(x, y, z, vx, vy, vz, r, g, b, life, grav, size, wait = 0) { const i = this.i; this.i = (i + 1) % this.n; this.A.position.setXYZ(i, x, y, z); this.A.vel.setXYZ(i, vx, vy, vz); this.A.col.setXYZ(i, r, g, b); this.A.life.setXYZW(i, U.uTime.value + wait, life, grav, size); this.dirty++; this.until = Math.max(this.until, U.uTime.value + wait + life); }
  burst(n, p, sp, c, { up = 1, life = 0.8, grav = 9, size = 0.06, dir = null, cone = 1 } = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random(), s = sp * (0.3 + 0.7 * Math.random()), k = 0.6 + Math.random() * 0.7; this.emit(p.x, p.y, p.z, Math.cos(a) * s * cone * e + (dir ? dir.x * sp : 0), (up * (0.4 + Math.random())) * s * 0.8 + (dir ? dir.y * sp : 0), Math.sin(a) * s * cone * e + (dir ? dir.z * sp : 0), c.r * k, c.g * k, c.b * k, life * (0.4 + Math.random() * 0.8), grav, size * (0.5 + Math.random())); } }
  clear() {
    this.mesh.visible = false;
    this.until = -Infinity;
    this.i = this.dirty = 0;
    this.A.life.array.fill(-99);
    this.A.life.clearUpdateRanges();
    this.A.life.addUpdateRange(0, this.A.life.array.length);
    this.A.life.needsUpdate = true;
  }
  flush() {
    this.mesh.visible = U.uTime.value < this.until;
    if (!this.dirty) return;
    // Au passage de l'index zéro, deux intervalles contigus suffisent.
    const count = Math.min(this.n, this.dirty), start = (this.i + this.n - count) % this.n;
    const first = Math.min(count, this.n - start);
    for (const a of Object.values(this.A)) {
      a.addUpdateRange(start * a.itemSize, first * a.itemSize);
      if (first < count) a.addUpdateRange(0, (count - first) * a.itemSize);
      a.needsUpdate = true;
    }
    this.dirty = 0;
  }
}
// Éclair : ruban brisé face à la caméra
export class Bolt {
  constructor(scene, n = 22, w = 0.06, un) { this.n = n; this.w = w; const g = (this.g = new THREE.BufferGeometry()), idx = [], uv = new Float32Array(n * 4); for (let i = 0; i < n; i++) { uv.set([0, i / (n - 1), 1, i / (n - 1)], i * 4); if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } this.a = new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.a); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); this.col = { value: un || new THREE.Color(0.5, 0.7, 1) }; this.op = { value: 0 }; this.mesh = new THREE.Mesh(g, mat(PLAIN, `varying vec2 vUv; uniform vec3 col; uniform float op; void main(){ float d=abs(vUv.x*2.-1.); float a=exp(-d*d*60.)*3.+exp(-d*3.2)*.55-.022; gl_FragColor=vec4((col*a+vec3(1.)*exp(-d*d*90.)*2.)*op,1.); }`, { ...ADD, side: THREE.DoubleSide }, { col: this.col, op: this.op })); this.mesh.frustumCulled = false; scene.add(this.mesh); }
  set(a, b, jag, cam) { const P = this.a.array, d = new THREE.Vector3().subVectors(b, a), L = d.length(), p = new THREE.Vector3(), s = new THREE.Vector3(), v = new THREE.Vector3(); let ox = 0, oy = 0, oz = 0; for (let i = 0; i < this.n; i++) { const k = i / (this.n - 1), e = Math.sin(Math.PI * k); ox += (Math.random() - 0.5) * jag * L * 0.12; oy += (Math.random() - 0.5) * jag * L * 0.12; oz += (Math.random() - 0.5) * jag * L * 0.05; p.copy(a).addScaledVector(d, k); p.x += ox * e; p.y += oy * e; p.z += oz * e; v.subVectors(cam, p); s.crossVectors(d, v).normalize().multiplyScalar(this.w * (1.15 - k * 0.5)); P.set([p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z], i * 6); } this.a.needsUpdate = true; }
}
// Jet de flammes (panneau face à la caméra)
export const flameMat = (off, pw) => mat(`varying vec2 vUv; uniform float pw; void main(){ vUv=uv; vec4 o=modelMatrix*vec4(0.,0.,0.,1.); vec3 rt=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); float sx=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz); vec3 w=o.xyz+rt*position.x*sx+vec3(0.,position.y*sy*(.25+.75*pw),0.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  `varying vec2 vUv; uniform float off,pw; void main(){ if(pw<.01) discard; vec2 p=vec2(vUv.x*2.-1.,vUv.y); float t=uTime*2.6+off; float n=fbm(vec2(p.x*2.2+off,p.y*2.4-t*1.5)); float n2=fbm(vec2(p.x*4.5-off,p.y*5.-t*2.4)); p.x+=(n-.5)*1.1*p.y+(n2-.5)*.5*p.y; float w=.20+.55*p.y*(1.-p.y*.55); float d=abs(p.x)/w; float a=smoothstep(1.,.1,d)*smoothstep(1.,.25,p.y+n*.55)*smoothstep(0.,.03,vUv.y); a*=.55+n2*.9; vec3 c=mix(vec3(1.,.12,.02),vec3(1.,.55,.12),smoothstep(.15,.7,a)); c=mix(c,vec3(1.,.92,.65),smoothstep(.6,1.1,a)); c=mix(c,c.bgr*vec3(.7,.9,1.2),uFury*.85); gl_FragColor=vec4(c*a*pw*3.2,1.); }`, { ...ADD, side: THREE.DoubleSide }, { off: { value: off }, pw });
