// Le dragon d'os de la Comète : cage thoracique à cœur de braise, cou et queue de vertèbres, ailes en deux segments, pattes agrippées aux rochers.
// Il respire, bat des ailes sur la mesure, claque des mâchoires avec la caisse claire, change de côté toutes les huit mesures et rugit sur les temps forts.
import * as THREE from 'three';
import { U, mat, ADD, PLAIN, clamp, lerp, smooth } from './shared.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), PI = Math.PI;
const O = V(), Z = V(0, 0, 1), NC = 17, NQ = 24, H0 = new THREE.Vector3(1.36 - 1.42, -1.22 - 1.22, 0).normalize(); // axe de pliure de l'aile : poignet → dernier doigt
const FEU = `varying vec2 vUv; uniform float k; void main(){ vec2 p=vec2(vUv.x*2.-1.,vUv.y); float w=.10+p.y*.78; float n=fbm(vec2(p.x*2.6/(w+.1),p.y*3.2-uTime*5.5)),m=fbm(vec2(p.x*6.,p.y*7.-uTime*9.)+n); float f=smoothstep(w,.0,abs(p.x)+(n-.5)*.38*p.y)*smoothstep(1.05,.25,p.y+(m-.5)*.7)*smoothstep(0.,.05,p.y); vec3 c=mix(vec3(1.,.16,.03),vec3(1.,.82,.42),pow(f,1.6)); c=mix(c,vec3(.25,.55,1.)*1.2,uFury*.75); gl_FragColor=vec4(c*f*f*2.8*k,1.); }`;
export function dragon(K, g) {
  const D = new THREE.Group(), E = 2.75; D.position.set(0, 4.55, -11.5); g.add(D); const B = new THREE.Group(); B.scale.setScalar(E); D.add(B);
  const cage = K.one('cage', [0, 0, 0], [0, 0, 0], 1, B, 1), hd = K.one('crane', [0, 0, 0], [0, 0, 0], E * 1.02, g, 1), jaw = K.one('machoire', [0, -0.045, -0.36], [0, 0, 0], 1, hd, 1);
  // ailes : l'épaule tourne autour de z et de y, la main se plie sur l'axe poignet → dernier doigt
  const wings = [-1, 1].map(s => { const m = new THREE.Group(); m.position.set(s * 0.62, 0.74, -0.36); m.scale.set(s, 1, 1); B.add(m); const r = new THREE.Group(); m.add(r); K.one('aile1', [0, 0, 0], [0, 0, 0], 1, r); const h = K.one('aile2', [1.42, 1.22, 0], [0, 0, 0], 1, r); return { r, h }; });
  const legs = [-1, 1].map(s => K.one('patte', [s * 0.90, 0.80, 0.08], [0, 0, 0], [s, 1, 1], B));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = V(), P = Array.from({ length: NC + 1 }, () => V()), T = Array.from({ length: NQ + 1 }, () => V()), a = V(), b = V(), c = V(), d = V(), x = V(), look = V();
  const VT = K.many('vertebre', Array.from({ length: NC + NQ }, () => [[0, -50, 0]])); let IM = null; // les vertèbres : un seul maillage instancié
  const flou = (n, w, h, fs, un) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(PLAIN, fs, { ...ADD, side: THREE.DoubleSide }, un)); n.add(m); return m; };
  const kc = { value: 1 }, coeur = flou(B, 1.45, 1.45, `varying vec2 vUv; uniform float k; void main(){ vec2 p=vUv*2.-1.; float r=length(p),a=atan(p.y,p.x); float n=fbm(vec2(a*2.,r*3.-uTime*1.6)); vec3 c=mix(vec3(1.,.14,.05),vec3(1.,.72,.35),exp(-r*4.)); c=mix(c,vec3(.25,.55,1.),uFury*.7); float f=exp(-r*r*9.)*2.1+exp(-r*2.6)*(.35+n*.75)*smoothstep(1.,.35,r); gl_FragColor=vec4(c*f*k,1.); }`, { k: kc }); coeur.position.set(0, 0.10, 0.10);
  const kf = { value: 0 }, feu = new THREE.Group(); hd.add(feu); feu.position.set(0, -0.06, 0.62); feu.rotation.x = 0.22; for (let i = 0; i < 3; i++) { const m = flou(feu, 1.5, 3.0, FEU, { k: kf }); m.geometry.translate(0, 1.5, 0); m.geometry.rotateX(PI / 2); m.rotation.z = i * PI / 3; }
  const kg = { value: 0 }, gorge = flou(hd, 0.5, 0.5, 'varying vec2 vUv; uniform float k; void main(){ float r=length(vUv*2.-1.); gl_FragColor=vec4(mix(vec3(1.,.25,.06),vec3(.3,.6,1.),uFury*.7)*exp(-r*r*5.)*smoothstep(1.,.6,r)*k,1.); }', { k: kg }); gorge.position.set(0, -0.06, 0.12);
  const at = (p, d0, i, s) => { M.lookAt(d0, O, UP); Q.setFromRotationMatrix(M); M.compose(p, Q, S.setScalar(s)); IM?.setMatrixAt(i, M); };
  let cote = 1, cible = 1, rug = 0, mach = 0, k0 = -1, sec = null, fu = 0; const hp = V(4.2, 6.2, -6.8), c0 = V();
  return (t, dt, beat, St, live) => {
    St.bete = hd;
    IM = VT.children[0] || null; const tm = U.uTime.value, e = U.uEnergy.value, kick = U.uKick.value, sn = U.uSnare.value, bar = Math.floor(beat / 32), f = U.uFury.value;
    if (bar !== k0) { k0 = bar; cible = bar % 2 ? -1 : 1; } if (live && St.lastSec !== sec) { sec = St.lastSec; if (e > 0.55) rug = 1; } if (f > 0.5 && fu <= 0.5) rug = 1.25; fu = f;
    rug = Math.max(0, rug - dt / 2.4); const R = smooth(0, 1, rug * 3) * (rug > 0 ? 1 : 0), br = Math.sin(tm * 1.1); cote += (cible - cote) * (1 - Math.exp(-dt * 1.5));
    // corps : respiration, balancement
    B.scale.set(E * (1 + br * 0.008 + kick * 0.010), E, E * (1 + br * 0.014 + kick * 0.014)); D.position.y = 4.55 + br * 0.05 - kick * 0.05; D.rotation.set(-0.06 - R * 0.10, cote * 0.10 + Math.sin(tm * 0.3) * 0.03, -cote * 0.045); D.updateMatrixWorld();
    // tête : elle guette d'un côté de la scène, puis de l'autre, et se dresse pour rugir
    // elle vise un point de l'écran, pas de la salle : quel que soit le plan, la gueule reste dans l'image, au-dessus des amplis
    const cam = St.cam, zt = -5.0 + Math.sin(tm * 0.29) * 0.4 - R * 0.7 - Math.abs(Math.abs(cote) - 1) * 2.2; a.set(cote * ((St.port ? 0.40 : 0.43) + Math.sin(tm * 0.37) * 0.025), (St.port ? 0.60 : 0.64) + Math.sin(tm * 0.53) * 0.03 + R * 0.10 - kick * 0.012 * (1 - R), 0.5).unproject(cam); b.setFromMatrixPosition(cam.matrixWorld); a.sub(b); const vu = a.z < -0.05; if (vu) a.multiplyScalar((zt - b.z) / a.z).add(b); if (!vu || a.y > 9) a.set(cote * 4.55, 5.7, -6.9); a.x = clamp(a.x, -6.5, 6.5); a.y = Math.max(a.y, 3.5); if (b.distanceToSquared(c0) > 1.5) hp.copy(a); c0.copy(b);
    hp.lerp(a, 1 - Math.exp(-dt * 5)); look.set(hp.x * 0.42 + cote * 0.5, 2.2 + R * 6.2, 5.5); hd.position.copy(hp); M.lookAt(look, hp, UP); Q.setFromRotationMatrix(M); Q2.setFromAxisAngle(Z, -cote * 0.12 + Math.sin(tm * 0.7) * 0.05); Q.multiply(Q2); hd.quaternion.slerp(Q, 1 - Math.exp(-dt * 6)); hd.updateMatrixWorld();
    mach = lerp(mach, Math.max(0.10 + 0.05 * br, R * 0.72, sn * 0.36 * (0.4 + e), U.uNote.value * 0.16 * e), 1 - Math.exp(-dt * 20)); jaw.rotation.x = mach; kg.value = 0.8 + mach * 3.2 + kick * 0.5; kf.value = lerp(kf.value, R * (rug < 1.15 ? 1 : 0), 1 - Math.exp(-dt * 7)); feu.visible = kf.value > 0.02; feu.scale.set(1, 1, 0.5 + kf.value * 0.8);
    // cou : courbe de Bézier du garrot à la nuque
    a.set(0, 1.10, 0.06).applyMatrix4(B.matrixWorld); d.set(0, 0.10, -0.42).applyMatrix4(hd.matrixWorld); b.set(cote * -0.9, 2.9 + R * 0.5, 0.5).applyMatrix4(D.matrixWorld).setY(a.y + 2.3 + R * 0.5); c.set(0, 0.55, -1.55).applyMatrix4(hd.matrixWorld);
    for (let i = 0; i <= NC; i++) { const u = i / NC, v = 1 - u; P[i].set(0, 0, 0).addScaledVector(a, v * v * v).addScaledVector(b, 3 * v * v * u).addScaledVector(c, 3 * v * u * u).addScaledVector(d, u * u * u); P[i].y += Math.sin(tm * 2.1 - i * 0.45) * 0.05 * u; }
    for (let i = 0; i < NC; i++) { x.copy(P[i]).add(P[i + 1]).multiplyScalar(0.5); const s = P[i].distanceTo(P[i + 1]) / 0.30; b.copy(P[i + 1]).sub(P[i]); at(x, b, i, clamp(s, 1.2, 2.9) * (1.06 - i / NC * 0.12)); }
    // queue : elle descend derrière la scène puis remonte de l'autre côté
    a.set(0, -1.15, -0.22).applyMatrix4(B.matrixWorld); for (let i = 0; i <= NQ; i++) { const u = i / NQ; T[i].set(a.x - cote * (Math.sin(u * 2.5) * 9.6 * u ** 0.6), a.y - 1.5 * Math.sin(u * PI * 0.75) + u * u * u * 7.4 + Math.sin(tm * 1.7 - u * 6) * 0.45 * u, a.z - 1.2 * Math.sin(u * PI) + u * 1.5); }
    for (let i = 0; i < NQ; i++) { x.copy(T[i]).add(T[i + 1]).multiplyScalar(0.5); b.copy(T[i]).sub(T[i + 1]); at(x, b, NC + i, clamp(T[i].distanceTo(T[i + 1]) / 0.32, 0.9, 2.8) * (1.05 - i / NQ * 0.62)); } if (IM) IM.instanceMatrix.needsUpdate = true;
    // ailes : battement ample sur deux temps, grandes ouvertes au rugissement
    const w = Math.sin(beat * PI * 0.5) * (0.07 + e * 0.10), o = lerp(0.18, -0.14, clamp(e * 0.7 + R)); for (const { r, h } of wings) { r.rotation.set(0.05, 0.30 + w * 1.4 - R * 0.22, -o + w * 0.8 - 0.10); Q.setFromAxisAngle(H0, 0.42 + w * 2.2 - R * 0.42 - e * 0.10); h.quaternion.copy(Q); }
    legs.forEach((l, i) => l.rotation.set(-0.10 - D.rotation.x + Math.sin(tm * 1.1 + i) * 0.01, 0, 0));
    kc.value = 0.55 + kick * 1.3 + R * 0.8; coeur.scale.setScalar(1 + kick * 0.16); coeur.quaternion.copy(D.quaternion).invert(); for (const [o2, v] of [[cage, 0.5 + kick * 1.2], [hd, 0.9 + kick * 0.8 + R * 1.6]]) if (o2.userData.m) { o2.userData.m.uniforms.uGlow.value = v; o2.userData.m.uniforms.uTint.value.setRGB(0.80, 0.74, 0.70); }
    if (jaw.userData.m) { jaw.userData.m.uniforms.uGlow.value = 0.6; jaw.userData.m.uniforms.uTint.value.setRGB(0.80, 0.74, 0.70); }
    if (Math.random() < dt * (10 + kf.value * 90)) { x.set((Math.random() - 0.5) * 0.2, -0.1, 0.5 + Math.random() * 0.3).applyMatrix4(hd.matrixWorld); a.set(0, 0.2, 1).transformDirection(hd.matrixWorld).multiplyScalar(kf.value * 9); St.sparks.emit(x.x, x.y, x.z, a.x + (Math.random() - 0.5), a.y - 0.4 + (Math.random() - 0.5), a.z + (Math.random() - 0.5), 1, 0.42 - f * 0.1, 0.12 + f * 0.8, 1.5, 0.4 + kf.value * 2, 0.09); }
  };
}
