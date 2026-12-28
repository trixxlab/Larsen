// Scène de concert commune : plancher, amplis, pont lumière, pyrotechnie, foule, réalisateur caméra.
import * as THREE from 'three';
import { U, lit, lit2, mat, ADD, PLAIN, clamp, lerp, smooth, lastIdx } from './shared.js';
import { Sparks, flameMat } from './fx.js';
import { Band } from './band.js'; import { pelage } from './vedettes.js'; import { Public } from './public.js'; import { Pancartes } from './pancartes.js'; import { Feux } from './feux.js'; import { Colere, Lueurs, Ballons } from './ambiance.js'; import { beatAt } from './analyse.js';
import { THEMES } from './themes.js'; import { model, skin, free, Shadow, SH, SHADOW } from './models.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// haut-parleurs des baffles : quatre cônes de 13 cm aux coins (±0,17 ; ±0,17), poussés par les graves réellement entendus
const MEMBRANE = `vP=position; { vec2 q=abs(position.xy)-.17; float r=length(q),on=step(.186,position.z); float g=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].y*1.9); float b=uBass*(.80+.35*g); p.z+=on*smoothstep(.140,.030,r)*(b*.050-.004+.004*uTreb*sin(uTime*90.+g*20.)); p.xy+=on*normalize(q+1e-4)*sign(position.xy)*b*.004*step(r,.150); p.y+=b*.007*(.5+position.y)*(.6+instanceMatrix[3].y*.35); p.x+=sin(uTime*47.+g*30.)*uBass*.0022; }`;
const CONE = `{
  vec2 q=(abs(vP.xy)-.17)*sign(vP.xy);
  float r=length(q), aa=max(fwidth(r),.001);
  float front=step(.186,vP.z)*(1.-smoothstep(.145,.15+aa,r));
  vec3 rim=mix(uRimA,uRimB,smoothstep(-1.,1.,vW.x));
  vec3 lamp=mix(rim,vec3(1.,.64,.34),.28);
  vec2 axis=q/max(r,.001);
  // Membrane annelée et dôme central, rainures filtrées en plan large.
  float ridge=sin(345.*r)*(1.-smoothstep(.003,.011,aa));
  float dish=smoothstep(.03,.07,r)*(1.-smoothstep(.1,.133,r));
  float glint=max(dot(axis,vec2(-.6,.8)),0.);
  float cap=1.-smoothstep(.027,.043+aa,length(q-vec2(-.006,.008)));
  c*=1.+front*dish*(ridge*.23-.38+glint*.55);
  c+=front*(glint*glint*.17*rim*dish+cap*(lamp*(.04+uBass*.44)+uKey*glint*.12));
  // Couronne en secteurs. Les points chauds reprennent l'enveloppe des graves.
  float sectors=cos(atan(q.y,q.x+.00001)*16.);
  float ring=1.-smoothstep(.004,.009+aa,abs(r-.138));
  float breaks=mix(.88, smoothstep(-.9,-.35,sectors),1.-smoothstep(.005,.017,aa));
  float ripple=1.-smoothstep(.003,.019+aa,abs(r-fract(uBeat)*.139));
  c+=front*lamp*(ring*breaks*(.13+.92*uBass)+ripple*uBass*.30);
}`;

// Six façades de 70 cm sur le devant du praticable. Les ouvertures en
// losanges et la foudre découpée sont calées sur les montants du modèle.
const FACADE = `{
  vec2 p=vec2(mod(vW.x,.70)-.35,vW.y-.53);
  vec2 edge=vec2(.302,.45)-abs(p);
  float d=min(edge.x,edge.y);
  float panel=step(abs(vW.x),2.1)*step(-.34,vW.z)*step(vW.z,-.21)*
    smoothstep(.72,.93,N.z)*smoothstep(.0,.015,d);
  vec2 xy=vec2(p.x*sign(vW.x),p.y);
  float edgeWidth=max(.002,fwidth(d));
  float rail=1.-smoothstep(.003,.006+edgeWidth,abs(d-.029));
  float halo=exp(-max(0.,d)*13.);
  vec2 cell=vec2(p.x+p.y,p.x-p.y)/.047;
  float resolution=1.-smoothstep(.35,1.,max(fwidth(cell.x),fwidth(cell.y)));
  float grille=mix(.40,smoothstep(.31,.44,length(fract(cell)-.5)),resolution);
  float y=xy.y, skew=xy.x-.392*y;
  float cut=max(abs(xy.x-y)-.123,max(min(y-.033,skew-.032),min(-y-.033,-skew-.032)));
  // Réserver les deux grilles centrales à l'enclume lumineuse du modèle.
  float bolt=step(.70,abs(vW.x))*(1.-smoothstep(-.003,max(.003,fwidth(cut)),cut));
  vec3 band=mix(uRimA,uRimB,step(0.,vW.x));
  vec3 steel=mix(uKey,band,.5);
  vec3 vent=c*(.48+.65*grille)+steel*(.009+.025*grille+.044*halo);
  vent+=band*(.09+.16*uEnergy)*rail+steel*bolt*(.025+.135*grille+.05*uEnergy);
  c=mix(c,vent,panel*(1.-em));
}`;

// Les volumes de lumière traversent le même champ de brume en coordonnées
// monde. Une caméra en mouvement ne fait plus glisser le grain sur la scène.
const BEAM_VS = `
  varying vec3 vN,vP,vWorld;
  varying float y;
  void main(){
    y=-position.y/9.;
    vec4 v=modelViewMatrix*vec4(position,1.);
    vN=normalMatrix*normal;
    vP=v.xyz;
    vWorld=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*v;
  }`;
const BEAM_FS = `
  varying vec3 vN,vP,vWorld;
  varying float y;
  uniform vec3 col;
  uniform float pw;
  void main(){
    float depth=abs(dot(normalize(vN),normalize(vP)));
    vec2 h=vWorld.xy+vWorld.z*vec2(.48,-.36)+uTime*vec2(-.21,.085);
    float haze=.52+.7*ns(h*1.25)+.38*ns(h*3.1);
    float core=smoothstep(.78,.995,depth);
    float ray=(.60*depth*depth+.58*core)*pow(max(1.-y,0.),1.45);
    float lens=exp(-y*21.);
    vec3 tint=mix(col,vec3(1.),.14*core+.28*lens);
    gl_FragColor=vec4(tint*pw*ray*(.19*haze+.49*lens),1.);
  }`;
const FLOOR_VS = `
  varying vec3 w;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    w=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`;
const FLOOR_FS = `
  varying vec3 w;
  uniform vec3 uFeet[6];
  uniform vec4 uAxis[12],uLens[12];
  ${SHADOW}
  // Les six appuis viennent des matrices de chevilles une fois le pas posé.
  float occlusion(vec2 p){
    float visibility=1.;
    for(int i=0;i<6;i++){
      float lift=clamp(uFeet[i].y*2.,0.,1.);
      vec2 d=(p-uFeet[i].xz)*vec2(6.6,4.7);
      float r=dot(d,d);
      visibility*=1.-(1.-lift)*(.64*exp(-r/(1.+lift*2.))+.26*exp(-r*.12));
    }
    // Bande d'ombre au pied de la batterie, des quatre retours et des micros.
    vec2 a=vec2(abs(p.x),p.y);
    vec2 riser=max(vec2(a.x-2.10,p.y+.29),0.);
    vec2 foot=a-vec2(2.375,1.725);
    vec2 box=max(vec2(min(abs(a.x-.85),abs(a.x-2.5))-.27,abs(a.y-2.72)-.15),0.);
    visibility*=1.-.77*exp(-dot(riser,riser)*14.);
    visibility*=1.-.79*exp(-dot(foot,foot)*24.);
    return visibility*(1.-.86*exp(-dot(box,box)*31.));
  }
  void main(){
    vec2 p=w.xz;
    // Chaque lame possède sa teinte, son fil dévié et sa propre coupe.
    float lane=floor(p.x*2.2+.5);
    vec2 board=vec2(p.x*2.2+.5,p.y*.45+h11(lane)*3.);
    float seed=h21(floor(board)+7.);
    vec2 seam=(.5-abs(fract(board)-.5))/vec2(2.2,.45);
    float d=min(seam.x,seam.y);
    float aa=clamp(fwidth(d),.001,.05);
    float groove=1.-smoothstep(.002,.005+aa,d);
    float lip=1.-smoothstep(.002,.004+aa,abs(d-.009));
    float waves=ns(vec2(p.x*3.,p.y*.65)+seed*31.);
    float gr=ns(vec2(68.*p.x+waves*3.,2.*p.y))*.65+ns(p*7.+seed*71.)*.35;
    float base=(.42+.85*gr)*(.58+.84*seed)*(.88+.21*waves);
    vec3 V=normalize(cameraPosition-w);
    float sd=shade(w+vec3(0.,.02,0.));
    vec3 key=uKey*(.029+.043*sd)+uC1*.009;
    vec3 c=(vec3(.034,.019,.016)+key*(.42+.58*waves))*base;
    float rf=pow(1.-max(V.y,0.),2.5);
    vec3 bounce=mix(uRimA,uRimB,smoothstep(-1.,1.,p.x));
    c+=bounce*(.018+.067*rf)*gr*exp(-abs(p.y+.29)*.85)*
      (1.-smoothstep(1.95,2.38,abs(p.x)))*(.74-.26*cos(p.x*8.976));
    // Section du cône par le plan. Le rayon transversal est mesuré
    // perpendiculairement à l'axe, même à forte inclinaison.
    for(int i=0;i<12;i++){
      vec4 lamp=uLens[i];
      if(lamp.w<=.001) continue;
      vec4 axis=uAxis[i];
      vec2 delta=p-axis.xy;
      float axial=dot(delta,axis.zw);
      float r2=max(0.,dot(delta,delta)-axial*axial)*lamp.z;
      float pool=(.50*(1.-smoothstep(.16,1.19,r2))+.50*exp(-.51*r2))*sd;
      // Le reflet de la lentille sur le vernis suit le point de vue.
      vec2 reflected=lamp.xy-p+V.xz*(i<6?5.1:5.85)/max(.2,V.y);
      reflected*=vec2(1.38,.22);
      float streak=rf*exp(-dot(reflected,reflected));
      vec3 color=i%2==0?uRimA:uRimB;
      c+=color*lamp.w*(.36*pool+.55*streak)*(.52+.70*gr);
    }
    c+=uC1*uFury*.12*(.5+.5*sin(length(p)*9.-uTime*14.))*exp(-length(p)*.35);
    c*=1.+(.32*lip-.78*groove)*.009/(.009+aa);
    c*=occlusion(p)*mix(.53,1.,sd);
    gl_FragColor=vec4(c*(1.+uFlash*2.),1.);
  }`;

export class Stage {
  constructor() {
    const S = (this.scene = new THREE.Scene()), M = new THREE.Matrix4(), E = new THREE.Euler(), Qt = new THREE.Quaternion(), O = V(1, 1, 1); this.cam = new THREE.PerspectiveCamera(42, 1, 0.1, 260); this.band = new Band(S); this.band.riser = 1.137; this.band.dz = -2.1; this.sparks = new Sparks(S, 1800); this.shift = 0; this.shake = 0; this.themeId = null; this.live = false; this.pyro = 0; this.cx = V(0, 2, 9); this.ct = V(0, 1.4, 0); this.shotN = null; this.ck = 0; this.kind = 0; this.fov = 42;
    // matériel de scène modelé dans Blender : podium, nez de scène, mur d'amplis, structure, retours
    const many = (g, m, l, cast) => { const q = new THREE.InstancedMesh(g, m, l.length); l.forEach(([p, r = [0, 0, 0], k = 1], i) => q.setMatrixAt(i, M.compose(V(...p), Qt.setFromEuler(E.set(...r)), O.set(k, k, k)))); q.frustumCulled = false; q.userData.cast = cast; S.add(q); return q; };
    const sets = model('scene').then(({ G, T }) => {
      const m = skin(T, { inst: 1 }), amps = [], heads = []; for (const s of [-1, 1]) for (let c = 0; c < 4; c++) { const n = 3 - (c === 3 ? 1 : 0), x = s * (2.75 + c * 0.84), z = -1.9 + c * 0.12; for (let k = 0; k < n; k++) amps.push([[x, 0.42 + k * 0.81, z], [0, -s * 0.05 * c, 0]]); heads.push([[x, 0.42 + n * 0.81 - 0.27, z], [0, -s * 0.05 * c, 0]]); }
      many(G.cab, skin(T, { inst: 1, head: 'varying vec3 vP;', fhead: 'varying vec3 vP;', pre: MEMBRANE, end: CONE }), amps, 1); this.led = skin(T, { inst: 1 }); many(G.ampli, this.led, heads, 1); const tr = []; for (const [y, z] of [[5.46, -1.04], [6.06, -3.24]]) for (let i = -3; i <= 3; i++) tr.push([[i * 2, y, z]]); for (const s of [-1, 1]) for (const z of [-1.04, -3.24]) for (let i = 0; i < 4; i++) tr.push([[s * 6.75, -0.2 + i * 2, z], [0, 0, Math.PI / 2]]); many(G.truss, m, tr);
      many(G.retour, m, [-2.5, -0.85, 0.85, 2.5].map(x => [[x, 0, 2.72], [0, Math.PI / 2 + x * 0.06, 0]]), 1); const ar = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ar.push([[s * 5.75, 7.0 - i * 0.325, 0.9 - i * i * 0.018], [i * 0.075, -s * 0.12, 0]]); many(G.array, m, ar); many(G.pied, m, [[[-2.35, 0, 1.75], [0, 0.4, 0]], [[2.4, 0, 1.7], [0, -0.5, 0]]], 1); many(G.caisse, m, [[[-5.4, 0, -0.9], [0, 0.35, 0]], [[-5.3, 0.72, -0.95], [0, 0.2, 0], 0.8], [[5.5, 0, -0.8], [0, -0.3, 0]], [[6.3, 0, 0.1], [0, 1.2, 0]], [[-6.2, 0, 0.3], [0, -1.1, 0]]], 1);
      many(G.lyre, m, this.beams.map(b => [[b.g.position.x, b.g.position.y, b.g.position.z], [0, 0, 0], 1.15])); for (const b of this.beams) { const q = new THREE.Mesh(G.projo, (b.m = skin(T))); q.scale.setScalar(1.15); b.g.add(q); b.m.uniforms.uTint.value = b.tint = new THREE.Color(1, 1, 1); }
    });
    const base = model('socle').then(({ G, T }) => { this.sm = skin(T, { end: FACADE, mid: 'if(o.b>.55) al=mix(uC1,uC2,.55)*.9;' }); for (const n of ['estrade', 'nez']) { const q = new THREE.Mesh(G[n], this.sm); q.userData.cast = n === 'estrade'; q.frustumCulled = false; S.add(q); } });
    // plancher verni : reflets étirés des projecteurs
    this.feet = Array.from({ length: 6 }, () => V(0, 9, 0));
    this.axes = Array.from({ length: 12 }, () => new THREE.Vector4());
    this.lenses = Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0));
    this.direction = V(0, -1, 0);
    const floor = mat(FLOOR_VS, FLOOR_FS, {}, {
      ...SH, uFeet: { value: this.feet }, uAxis: { value: this.axes }, uLens: { value: this.lenses }
    });
    S.add(new THREE.Mesh(new THREE.PlaneGeometry(13, 7).rotateX(-Math.PI / 2), floor));
    // faisceaux
    const bg = new THREE.CylinderGeometry(0.05, 0.85, 9, 20, 1, true).translate(0, -4.5, 0); this.beams = []; 
    for (let i = 0; i < 12; i++) { const back = i >= 6, k = i % 6, col = { value: k % 2 ? U.uRimB.value : U.uRimA.value }, pw = { value: 1 }; const m = new THREE.Mesh(bg, mat(BEAM_VS, BEAM_FS, { ...ADD, side: THREE.DoubleSide }, { col, pw })); const g = new THREE.Group(); g.position.set((k - 2.5) * 1.9, back ? 5.85 : 5.1, back ? -3.2 : -1.05); g.add(m); m.renderOrder = 10; S.add(g); this.beams.push({ g, pw, k, back, col }); }
    // jets de flammes
    this.fpw = { value: 0 }; this.flames = [-5.2, -3.9, -2.1, 2.1, 3.9, 5.2].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), flameMat(i * 3.7, this.fpw)); m.position.set(x, 0, Math.abs(x) > 3 ? 0.8 : -0.3); m.scale.set(1.7, Math.abs(x) > 3 ? 4.4 : 3.3, 1); m.frustumCulled = false; m.renderOrder = 12; S.add(m); return m; });
    // fumée
    this.smoke = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat(`varying vec2 vUv; varying float s; void main(){ vUv=uv; vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); s=h11(o.x*7.+o.z*3.); float sz=length(instanceMatrix[0].xyz); o.x+=sin(uTime*.13+s*9.)*1.4; vec4 v=viewMatrix*o; v.xy+=position.xy*sz*vec2(1.7,.75); gl_Position=projectionMatrix*v; }`, `varying vec2 vUv; varying float s; void main(){ vec2 p=vUv*2.-1.; float n=fbm(p*1.5+vec2(s*30.+uTime*.12,uTime*.05)); float a=smoothstep(1.,.0,length(p))*smoothstep(.25,.75,n)*.16; vec3 c=mix(uRimA,uRimB,smoothstep(-.5,.5,p.x+s-.5))*(.14+.16*uKick)+uFog*.7+uFlash*.12; gl_FragColor=vec4(c,a); }`, { transparent: true, depthWrite: false }), 14); { const M = new THREE.Matrix4(); for (let i = 0; i < 14; i++) { const s = 2.6 + (i % 5) * 0.5; M.makeScale(s, s, s).setPosition(((i * 37) % 100) / 100 * 13 - 6.5, 0.35 + (i % 3) * 0.3, -3 + ((i * 53) % 100) / 100 * 6); this.smoke.setMatrixAt(i, M); } } this.smoke.frustumCulled = false; this.smoke.renderOrder = 11; S.add(this.smoke);
    this.public = new Public(S); this.feux = new Feux(S); Feux.salle(S); this.colere = new Colere(S, (k, v) => this.bruit?.(k, v)); this.lueurs = new Lueurs(S); this.ballons = new Ballons(S); this.pancartes = new Pancartes(S); this.meter = 0.6; this.noir = 0; this.over = null; this.shadow = new Shadow(1024); this.ready = Promise.all([this.band.ready, sets, base, this.public.ready]);
    this.band.onHit = (k, p) => { if ('cx'.includes(k[0])) { const q = p.clone().multiplyScalar(1.04).add(V(0, this.band.riser, this.band.dz)); this.sparks.burst(5, q, 1.6, U.uC2.value, { life: 0.5, size: 0.05, grav: 6 }); } };
  }
  theme(id) { if (this.themeId === id) return; this.themeId = id; const T = THEMES[id]; for (const [u, c] of [['uKey', T.key], ['uRimA', T.a], ['uRimB', T.b], ['uAmb', T.amb], ['uFog', T.fog], ['uC1', T.c1], ['uC2', T.c2], ['uC3', T.c3]]) U[u].value.setRGB(...c); U.uFogD.value = T.fogD; const V0 = this.vieux; if (V0?.id === id) { this.th.dispose(); this.th = V0; this.vieux = null; } else {
      // le nouveau décor se prépare en coulisses ; l'ancien reste en scène tant qu'il n'est pas prêt à être dessiné
      const g = new THREE.Group(); g.visible = false; this.scene.add(g); if (this.th?.vu) this.vieux = this.th; else this.th?.dispose(); const all = T.build(g, this), th = (this.th = { id, vu: false, update: all, dispose: () => { th.mort = true; free('d-' + id); this.scene.remove(g); g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== lit && o.material !== lit2) o.material.dispose?.(); }); } });
      th.ready = Promise.resolve(all.ready).then(() => this.compile?.(g)).catch(e => { console.warn('décor :', e); }).then(() => { if (th.mort) return; g.visible = th.vu = true; if (this.th === th) { this.vieux?.dispose(); this.vieux = null; } });
    } this.tcol = [new THREE.Color(...T.a), new THREE.Color(...T.b)]; }
  quality(q) { this.q = q; pelage(q.poils); this.public.quality(q); this.feux.quality(q); if (q.shadow && this.shadow.rt.width !== q.shadow) { this.shadow.rt.dispose(); this.shadow = new Shadow(q.shadow); } this.smoke.count = q.smoke; this.beams.forEach((b, i) => { b.g.children[0].visible = q.beams > 8 || i % 3 !== 1; }); }
  song(S) { this.S = S; this.over = null; this.lastM = null; this.moment = null; this.vue = this.pyro = this.shake = this.elan = this.frisson = this.noir = 0; this.clap = false; this.sparks.clear(); this.feux.clear(); this.colere.vide(); this.ballons.vide(); this.band.setSong(S); this.snare = S.drums.s || []; this.kick = S.drums.k || []; this.crash = [...(S.drums.c || []), ...(S.drums.x || [])].sort((a, b) => a - b); this.hat = [...(S.drums.h || []), ...(S.drums.r || [])].sort((a, b) => a - b); this.lastC = -1; this.lastSec = -1; this.shotN = null; this.ck = 0; this.kind = 0; this.lastSn = -1; }
  resize(w, h) { this.w = w; this.h = h; this.port = w / h < 0.9; this.cam.aspect = w / h; this.band.spread = this.port ? 0.92 : 1.45; }
  // passe d'ombre, avant l'image principale
  shade(r) { if (this.q?.shadow) this.shadow.render(r, this.scene); else this.shadow.off(); }
  boom(k = 1) { this.pyro = Math.max(this.pyro, k); this.shake = Math.max(this.shake, 0.5 * k); }
  // séries : des gerbes d'abord, puis des fusées, puis la pluie de confettis
  combo(n) { const F = this.feux; if (n < 50) return F.gerbe([-4.7, 4.7], 0.8); this.boom(0.8); F.gerbe(n >= 100 ? [-4.7, -3.2, 3.2, 4.7] : [-4.7, 4.7], 1.1); if (n >= 100) F.salve(n >= 200 ? 5 : 3, 1.4); if (n % 100 === 0) this.ballons.lache(n >= 200 ? 3 : 2); if (n >= 200 && n % 100 === 0) F.confettis(); }
  // entrée dans un moment fort : chaque genre a sa mise en scène
  temps(m) {
    const F = this.feux, f = m.f; if (m.k === 'reprise') { this.boom(0.8 + f * 0.5); U.uFlash.value = 0.6 + f * 0.6; F.gerbe([-4.7, 4.7], 0.7); if (f > 0.6) F.salve(2, 0.5); }
    else if (m.k === 'refrain') { this.boom(0.9); this.vue = 2.4; U.uFlash.value = 0.9; F.gerbe([-4.7, -3.2, 3.2, 4.7], 1.3); F.salve(f > 0.6 ? 3 : 2, 1.6); }
    else if (m.k === 'cassure') { this.boom(1.2); U.uFlash.value = 1.2; this.noir = 1; F.gerbe([-3.2, 3.2], 0.5, 1.0, 1.6); }
    else if (m.k === 'solo') { const x = this.band.p[this.band.star].pos.x; F.gerbe([x - 1.3, x + 1.3], 1.5, 0.4, 0.8); }
    else { this.boom(1.3); U.uFlash.value = 1; this.vue = 2.6; F.salve(7, 5); F.confettis(); }
  }
  // fin de concert : ovation ou déception, visibles derrière l'écran de résultats
  finale(ok, stars) { this.over = ok && stars >= 2 ? 'ovation' : 'decu'; this.overT = U.uTime.value; if (ok && stars >= 4) { this.feux.salve(12, 8); this.feux.confettis(); } else if (ok && stars >= 2) this.feux.salve(4, 3); }
  get party() { return !!this.over && U.uTime.value - this.overT < 12; }
  mood(s, live, fury) { if (!live) return this.party ? this.over : 'attente'; if (this.meter < 0.2 || this.brut < 0.2) return 'decu'; if (this.moment) return this.moment.k; if (fury) return 'refrain'; return s.play !== 'riff' ? 'solo' : s.i < 0.5 ? 'doux' : 'normal'; }
  update(t, dt, live, fury) {
    const S = this.S, bpm = S.bpm, beat = S.beats ? beatAt(S.beats, t) : (t - S.t0) * bpm / 60, s = this.band.sect(t), e = live ? s.i : 0.35; this.live = live; const age = (l) => { const i = lastIdx(l, t); return i < 0 ? 9 : t - l[i]; };
    U.uTime.value += dt; U.uBeat.value = beat; U.uKick.value = Math.exp(-age(this.kick) * 9) * (live ? 1 : 0.4); const sa = age(this.snare); U.uSnare.value = Math.exp(-sa * 8); U.uHat.value = Math.exp(-age(this.hat) * 14); U.uEnergy.value = lerp(U.uEnergy.value, e, 1 - Math.exp(-dt * 3)); U.uFury.value = lerp(U.uFury.value, fury ? 1 : 0, 1 - Math.exp(-dt * 6)); U.uFlash.value *= Math.exp(-dt * 7); { const N = this.son, k = N ? N[0] : U.uKick.value * 1.6, h = N ? N[1] : U.uHat.value * 0.7; U.uBass.value = k > U.uBass.value ? k : lerp(U.uBass.value, k, 1 - Math.exp(-dt * 16)); U.uTreb.value = h; } this.beat = beat;
    const gi = lastIdx(s.play === 'riff' ? S.riff || [] : S.lead || [], t, x => x[0]), gn = (s.play === 'riff' ? S.riff : S.lead)?.[gi]; U.uNote.value = gn ? Math.exp(-(t - gn[0]) * 6) : 0; if (gn) U.uPitch.value = lerp(U.uPitch.value, clamp(gn[2] / 24), 1 - Math.exp(-dt * 12));
    // la Fureur vire tout au bleu incandescent
    const f = U.uFury.value, [a, b] = this.tcol; U.uRimA.value.setRGB(lerp(a.r, 0.10, f), lerp(a.g, 0.45, f), lerp(a.b, 1.5, f)); U.uRimB.value.setRGB(lerp(b.r, 0.30, f), lerp(b.g, 0.30, f), lerp(b.b, 1.4, f));
    const si = S.sections.indexOf(s); if (si !== this.lastSec) { if (live && this.lastSec >= 0 && si > this.lastSec) { this.boom(s.i > 0.8 ? 1 : 0.4); U.uFlash.value = 1; if (s.i > 0.9) for (const x of [-4.5, 4.5]) this.sparks.burst(110, V(x, 0.1, 1.2), 7, new THREE.Color(1, 0.75, 0.35), { up: 2.2, life: 1.6, cone: 0.35, grav: 7, size: 0.07 }); } this.lastSec = si; }
    const ci = lastIdx(this.crash, t); if (ci !== this.lastC) { if (live && ci > this.lastC && s.i > 0.9 && ci % 2 === 0) this.pyro = Math.max(this.pyro, 0.75); this.lastC = ci; } if (live && s.play !== 'riff' && s.i >= 0.95 && Math.random() < dt * 14) { const v = this.band.p[this.band.star]; this.sparks.burst(2, V(v.pos.x + 0.35, 1.35, v.pos.z + 0.4), 2.2, U.uC2.value, { life: 0.6, size: 0.045 }); }
    this.pyro *= Math.exp(-dt * 2.1); this.fpw.value = clamp(this.pyro * 1.15 - 0.06); for (const f of this.flames) f.visible = this.fpw.value >= .01; if (fury && Math.random() < dt * 0.9) this.boom(0.8);
    if (live && this.moment !== this.lastM) { if (this.moment) this.temps(this.moment); this.lastM = this.moment; } this.noir *= Math.exp(-dt * 2.6); if (live && this.frisson) this.shake = Math.max(this.shake, this.frisson * 0.55);
    const hum = this.mood(s, live, fury), P = this.public; P.pub.value = lerp(P.pub.value, { refrain: 0.75, final: 0.9, reprise: 0.6, ovation: 0.9, cassure: 0.05, decu: 0.12, attente: 0.30, doux: 0.35 }[hum] ?? 0.28, 1 - Math.exp(-dt * 3)); P.cache(!!this.band.loge); P.update(beat, dt, this.jeu && (hum === 'normal' || hum === 'doux') && this.clap ? 'claps' : hum, bpm); this.feux.update(dt); const V1 = this.band.p[this.band.star], calme = live && hum !== 'decu' && !fury && (s.i < 0.62 || this.moment?.k === 'cassure' && s.i < 0.8); this.lueurs.update(dt, calme ? 1 : this.over === 'ovation' && this.party ? 0.5 : 0); this.ballons.update(dt); this.pancartes.update(beat, dt, this.band.loge || hum === 'decu' || hum === 'cassure' ? 0 : { refrain: 1, final: 1, ovation: 1, reprise: 0.75, solo: 0.75, doux: 0.25, attente: 0.5 }[hum] ?? (this.meter > 0.55 ? 0.5 : 0.25), this.cam.position, P.pub.value, bpm); const esq = this.colere.update(dt, live ? clamp((0.3 - (this.brut ?? 1)) / 0.3) : 0, V1, live); if (esq) { this.band.esq = esq; this.band.esqT = U.uTime.value + 0.62; }
    const mode = this.calm ? 0 : si % 4; for (const L of this.beams) { const q = beat * 0.25, x = L.back ? 0.35 : -0.25; let rx, rz; if (mode === 0) { rz = Math.sin(q * Math.PI + L.k * 0.9) * 0.55; rx = x + Math.cos(q * 2 + L.k) * 0.2; } else if (mode === 1) { rz = (L.k - 2.5) * 0.22 * Math.cos(q * Math.PI); rx = x - 0.25 * Math.sin(q * Math.PI); } else if (mode === 2) { rz = ((Math.floor(beat) + L.k) % 3 - 1) * 0.5; rx = x; } else { rz = Math.sin(q * 4 + L.k * 2) * 0.4; rx = x - 0.45 + Math.sin(q * 3) * 0.3; } const l = 1 - Math.exp(-dt * 9); L.g.rotation.z = lerp(L.g.rotation.z, rz, l); L.g.rotation.x = lerp(L.g.rotation.x, rx, l); const on = mode === 2 ? ((Math.floor(beat * 2) + L.k) % 2 ? 0.25 : 1.3) : 0.75; if (L.tint) { const q = L.pw.value * 1.6 + 0.05; L.tint.copy(L.col.value).multiplyScalar(0.55).addScalar(0.5); L.m.uniforms.uGlow.value = q; } L.pw.value = (1 - this.noir * (this.calm ? .12 : .85)) * on * (.25 + .6 * U.uEnergy.value + (this.calm ? .12 : .75) * U.uKick.value * e) * (live ? 1 : 0.7); }
    this.band.spread = this.port ? 0.92 : 1.45; this.band.cote = !!this.jeu && !this.port && !this.duel; this.band.duel = !!this.duel; this.camera(t, beat, dt, s, e, live); this.band.update(t, beat, dt, this.cam.position, live); if (this.sm) this.sm.uniforms.uGlow.value = U.uKick.value * 0.8 + U.uFury.value - 0.2; if (this.led) this.led.uniforms.uGlow.value = 0.2 + U.uNote.value; this.th?.update(t, dt, beat, this, live); this.sparks.flush();
    this.lightFloor();
  }
  lightFloor() {
    this.band.trio.forEach((q, i) => {
      for (let j = 0; j < 2; j++) {
        const f = this.feet[i * 2 + j];
        if (q.vu && q.g.visible) f.set(0, -.085, .06).applyMatrix4(q.foot[j].matrixWorld);
        else f.set(0, 9, 0);
      }
    });
    for (let i = 0; i < this.beams.length; i++) {
      const { g, pw } = this.beams[i], p = g.position;
      const d = this.direction.set(0, -1, 0).applyQuaternion(g.quaternion);
      const distance = p.y / Math.max(.001, -d.y), radius = .05 + distance * .8 / 9;
      const cx = p.x + d.x * distance, cz = p.z + d.z * distance;
      const strength = g.children[0].visible
        ? pw.value * (1 - smooth(8, 9, distance)) * (1 - smooth(4, 5, Math.abs(cz))) : 0;
      this.axes[i].set(cx, cz, d.x, d.z);
      this.lenses[i].set(p.x, p.z, 1 / (radius * radius), strength);
    }
  }
  camera(t, beat, dt, s, e, live) {
    const bars = beat / 4, n = Math.floor(bars / (this.S.bpm > 150 ? 4 : 2)), cut = n !== this.shotN, p = this.port; const T = U.uTime.value, lead = this.band.p[this.band.star].pos, solo = s.play !== 'riff'; if (cut) { this.shotN = n; this.kind = !live ? 0 : solo && n % 2 ? 2 : [0, 1, 7, 3, 0, 5, 8, 2, 0, 4, 7, 1, 8, 5][((n % 14) + 14) % 14]; this.ck = 0; } if (this.vue > 0) { this.vue -= dt; if (this.kind !== 6) { this.kind = 6; this.ck = 0; this.saut = 1; } } else if (this.kind === 6) { this.kind = 0; this.ck = 0; this.saut = 1; } this.ck += dt; const k = this.ck, d = p ? 1 : 0.86; let pos, tgt, fov = p ? 44 : 38;
    if (this.kind === 0) { pos = V(Math.sin(T * 0.16) * 1.6, 1.75 + Math.sin(T * 0.21) * 0.25, 11.2 * d - Math.min(1.5, k * 0.12)); tgt = V(0, 2.3, 0); }
    else if (this.kind === 1) { pos = V(-3.2 + k * 0.28, 0.85, 7.6 * d); tgt = V(-0.2, 1.95, 0); }
    else if (this.kind === 2) { pos = V(lead.x + 1.1 - k * 0.12, 1.25, lead.z + 3.9); tgt = V(lead.x * 1.05, 1.45, lead.z); }
    else if (this.kind === 3) { pos = V(1.7 - k * 0.15, 2.5, 3.6); tgt = V(0, 2.05, -2); }
    else if (this.kind === 4) { pos = V(3.4 - k * 0.3, 1.0, 7.6 * d); tgt = V(0.2, 1.95, 0); }
    else if (this.kind === 7) { const h = this.band.riser, z = this.band.dz; pos = V((p ? -0.7 : -1.9) + k * 0.16, h + 0.85 + k * 0.05, z + (p ? 4.3 : 3.9)); tgt = V(p ? 0 : this.band.cote ? -1.25 : -0.35, h + 1.32, z); fov = p ? 46 : 42; } // le batteur, à hauteur de fûts
    else if (this.kind === 8) { const m = this.band.trio[n % 2 ? 1 : 2].pos, s = m.x < 0 ? 1 : -1; pos = V(m.x + s * (p ? -0.35 : 1.5 - k * 0.10), 0.85 + k * 0.04, m.z + 3.8); tgt = V(m.x + (p ? 0 : s * 1.15), 1.62, m.z); fov = p ? 44 : 40; } // un des deux compagnons, en contre-plongée
    else if (this.kind === 6) { pos = V(-0.55 + k * 0.42, 4.25 - k * 0.10, -3.0); tgt = V(0.1, 0.65, 6); fov = p ? 60 : 54; } // au-dessus des quatre bras du batteur
    else { pos = V(-2 + k * 0.35, 4.2 - k * 0.2, 10.6 * d); tgt = V(0, 1.9, -0.8); }
    if (this.band.cote) { // grand écran, en jeu : la vedette tient la gauche du manche
      if (this.kind === 1) { pos.set(-1.3 + k * 0.16, 0.95, 6.6); tgt.set(0.2, 1.9, 0); } else if (this.kind === 2) { pos.set(lead.x + 1.42 - k * 0.09, 1.25, lead.z + 3.75); tgt.set(lead.x + 1.16, 1.58, lead.z); } else if (this.kind === 5) tgt.x = 0.9; else if (this.kind === 0) pos.z -= 0.7; }
    if (!live) { pos.set(Math.sin(T * 0.13) * 2.2, 1.7, p ? 8.6 : 8.2); tgt.set(0, 1.55, 0); }
    if (this.accueil && !this.band.loge) { const dx = p ? 0 : -1.05; /* le menu tient la gauche, le coq la droite */ pos.set(Math.sin(T * 0.17) * 0.7 - 0.15 + dx, 0.95 + Math.sin(T * 0.23) * 0.08, p ? 6.6 : 5.6); tgt.set(dx, p ? 1.45 : 1.42, 0.8); fov = p ? 42 : 40; }
    if (this.duel && live) { const q = Math.floor(n / 2) % 4, a = this.band.p[this.band.star]?.pos, b = this.band.p[this.band.invite]?.pos; if (p || q % 2 === 0 || !b) { pos.set(Math.sin(T * 0.2) * 0.9, 1.35, p ? 8.4 : 7.4); tgt.set(0, 1.45, 0.4); } else { const v = q === 1 ? a : b, s2 = q === 1 ? 1 : -1; pos.set(v.x + s2 * 1.5, 1.2, v.z + 3.9); tgt.set(v.x + s2 * 0.35, 1.42, v.z); } fov = p ? 44 : 40; }
    if (this.pose) { const v = this.band.p[this.band.star].pos; if (p) { pos.set(v.x + 0.9, 1.45, v.z + 6.2); tgt.set(v.x + 0.05, 1.42, v.z); } else { pos.set(v.x + 1.0, 1.0, v.z + 3.7); tgt.set(v.x + 0.25, 1.35, v.z - 0.4); } fov = 42; this.saut = 1; }
    if (this.band.loge) { const g = this.band.loge, S = this.band.p[this.band.star], h = S.g.scale.x, c = { corps: [1.02, 0, p ? 4.5 : 3.55, 40], tete: [1.80, 0, p ? 2.55 : 1.65, 36], guitare: [1.22, 0.10, p ? 2.7 : 2.05, 38], dos: [1.35, 0, p ? 3.4 : 2.7, 40] }[g.vue || 'corps'], z0 = 2.3 * h, z = c[2] * (g.zoom || 1) * (g.vue === 'tete' ? { grillepain: 1.32, pieuvra: 1.42, brushing: 1.38, coq: 1.25, papy: 1.12 }[this.band.star] || 1 : 1); if (g.vue === 'tete') { const m = S.head.matrixWorld.elements; g.ty = lerp(g.ty ?? m[13] + 0.13 * h, m[13] + 0.13 * h, 1 - Math.exp(-dt * 2)); c[0] = g.ty / h - (p ? 0.10 : 0); } tgt.set(c[1], c[0] * h, z0); pos.set(c[1] + 0.12, c[0] * h + 0.10 + (g.haut || 0) * z, z0 + z); fov = c[3]; }
    // Le réglage de confort est évalué avant toute secousse, y compris au premier impact.
    const fixed = this.calm && this.jeu && !this.pose && !this.band.loge;
    if (fixed) {
      pos.set(0, 1.75, p ? 10.2 : this.duel ? 7.4 : 8.6);
      tgt.set(0, this.duel ? 1.45 : 2.25, this.duel ? .4 : 0);
      fov = p ? 44 : 40;
    }
    if (this.calm) this.shake = 0;
    const l = fixed || (cut || this.saut) && (live || this.pose) && !this.band.loge ? 1 : 1 - Math.exp(-dt * 3); this.cx.lerp(pos, l); this.ct.lerp(tgt, l); this.fov = lerp(this.fov, fov, l); this.saut = 0; this.shake *= Math.exp(-dt * 5); const q = this.calm ? 0 : this.shake * 0.09 + U.uKick.value * 0.012 * e; const c = this.cam; c.position.copy(this.cx); c.position.x += Math.sin(T * 61) * q; c.position.y += Math.cos(T * 73) * q; c.lookAt(this.ct); c.rotation.z += Math.sin(T * 0.4) * (this.calm || this.band.loge ? 0 : 0.012) + Math.sin(T * 57) * q * 0.15; this.elan = (this.elan || 0) * Math.exp(-dt * 1.6); c.fov = this.calm ? this.fov : this.fov * (1 + (live ? this.elan * 0.13 : 0) - U.uKick.value * 0.008 * e - (live ? (this.frisson || 0) * 0.016 : 0)); c.updateProjectionMatrix(); c.projectionMatrix.elements[9] -= this.shift; c.projectionMatrix.elements[8] -= this.shiftX || 0; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
  }
}
export { smooth, PLAIN };
