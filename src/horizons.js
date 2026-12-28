// Éléments du lointain. Géométrie fixe regroupée par décor, animations sur le GPU.
import * as THREE from 'three';
import { Parts, mat, ADD, PLAIN } from './shared.js';

const tau = Math.PI * 2;
const sides = [-1, 1];

// Les conduits en fonte laissent voir les foyers à travers leurs ouïes.
export function hautsFourneaux(g) {
  const steel = { c: 0x33262b, gloss: 0.6 }, rim = { c: 0x8e452a, gloss: 0.85 };
  const P = new Parts();
  const stacks = sides.flatMap(s => [[s * 4.8, -16, 7.3], [s * 12.4, -18, 8.6], [s * 18.8, -21, 6.8]]);
  // Le foyer central reste plus sombre pour préserver la silhouette du piston en portrait.
  stacks.push([0, -19.5, 8.85]);
  for (const [x, z, y] of stacks) {
    P.cyl(1.05, 1.65, 14, { ...steel, p: [x, 4, z] }, 12);
    P.cyl(0.82, 1.12, 5, { ...steel, p: [x, 13.5, z] }, 12);
    P.cyl(1.4, 1.6, 4.9, { c: x ? 0xff5010 : 0xb82e12, em: x ? 0.82 : 0.26, p: [x, y, z] }, 12);
    for (let j = -4; j <= 4; ++j) {
      const r = 1.62 - j * 0.025;
      P.cyl(r, r + 0.05, j % 4 === 0 ? 0.54 : 0.36, { ...steel, p: [x, y + j * 0.58, z] }, 12);
    }
    for (const a of [-1, 0, 1]) {
      P.box(0.17, 5.2, 0.22, { ...rim, p: [x + a * 1.25, y, z + 1.63 - Math.abs(a) * 0.57], r: [0, a, 0] });
    }
    for (const h of [-2.6, 2.6]) P.cyl(1.77, 1.8, 0.15, { ...rim, p: [x, y + h, z] }, 12);
  }
  g.add(P.mesh());
}

// Les filaments de laitier accélèrent dès la sortie du creuset.
export const coulee = /* glsl */ `
  void main() {
    float fall = 1. - vUv.y, t = uTime * 2.9;
    float y = sqrt(.035 + fall) * 14. - t;
    float x = 2. * vUv.x - 1. + .085 * sin(y * 2.3) * fall;
    float vein = ns(vec2(x * 13., y * 1.9));
    float slag = ns(vec2(x * 6., y * .85 + t * .13));
    float width = .35 - .19 * fall + .14 * slag + .06 * uKick;
    float edge = abs(x) / width;
    float jet = 1. - smoothstep(.7, 1.1, edge);
    float drops = smoothstep(.7, .91, vein) * (1. - smoothstep(.5, .97, abs(x)));
    vec3 hot = mix(vec3(1.,.09,.008), vec3(1.9,1.05,.27),
                   smoothstep(.1, .95, .88 * vein + .44 * slag - edge * .3));
    vec3 glow = vec3(.44,.07,.008) * exp(-x*x*6.);
    gl_FragColor = vec4(glow + hot * (jet + drops) * (1. + .3 * uKick), 1.);
  }
`;

// Une géante gazeuse et ses anneaux. Le signe de la profondeur sépare les
// deux moitiés des anneaux, pour que l'astre occulte uniquement l'arrière.
export function planete(g) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), mat(PLAIN, /* glsl */ `
    varying vec2 vUv;
    void main() {
      vec2 p = rot(.39) * ((vUv - .5) * vec2(4.5, 3.));
      float r = length(p);
      float rr = length(vec2(p.x, p.y * 3.75));
      float aa = max(.003, fwidth(rr));
      vec3 c = vec3(.13,.25,.84);
      float a = exp(-abs(r - 1.) * 10.) * .62;
      if (r < 1.) {
        vec3 n = vec3(p, sqrt(max(0., 1. - r*r)));
        float s = dot(n, normalize(vec3(.82,.48,-.39)));
        float lat = p.y * 9. - .9 * n.z;
        float w = ns(vec2(p.x * 2. + uTime * .07, lat));
        float band = .35 * sin(lat * 3.5 + w) + ns(vec2(p.x,lat * 3. + w));
        vec3 gas = mix(vec3(.11,.12,.43), vec3(.54,.65,1.), clamp(band,0.,1.));
        c = vec3(.015,.006,.052) + gas * (.06 + 1.6 * smoothstep(-.25,.62,s));
        c += vec3(.32,.68,1.) * pow(1. - n.z, 2.) * (.48 + max(s, 0.));
        a = 1.;
      }
      if (rr < 2. && rr > 1.14 && (p.y < 0. || r > 1.)) {
        float grain = .75 + .25 * sin(rr * 84.) * (1. - smoothstep(.03, .11, aa));
        float ring = smoothstep(1.16,1.34,rr) * (1. - smoothstep(1.76,1.92,rr));
        ring *= smoothstep(.026, .026 + aa, abs(rr - 1.59)) * grain;
        ring += .68 * (1. - smoothstep(.009, .009 + aa, abs(rr - 1.94)));
        vec3 dust = mix(vec3(.44,.39,.93), vec3(1.,.64,.52), smoothstep(-.8,1.6,p.x));
        c = mix(c, dust, ring / max(.001, a + ring * (1. - a)));
        a += ring * (1. - a);
      }
      gl_FragColor = vec4(c, a);
    }
  `, { transparent: true, depthWrite: false }));
  m.position.set(-15.9, 7, -23);
  m.renderOrder = -8;
  g.add(m);
}

// Deux chaînes de montagnes en relief. Le décalage entre les crêtes
// et le pied des versants fait varier leur silhouette avec la caméra.
export function cimes(g) {
  const positions = [], indices = [];
  const hash = i => { const x = Math.sin(i * 73.11 + 42.78) * 13758.54; return x - Math.floor(x); };
  const cols = 170, rows = 7;
  for (let layer = 0; layer < 2; layer++) {
    const base = positions.length / 3;
    for (let i = 0; i <= cols; i++) {
      const x = (i - cols * .5) * .37;
      const seed = i + layer * 273;
      const crag = 1. - Math.abs((x * .135 + layer * .52 + 12) % 2 - 1.);
      const crest = 3.2 + crag * 4.65 + hash(seed) * .7 + .52 * Math.sin(x * 2.9)
        + .75 * Math.sin(x * 1.35 + layer) - layer * 3.35;
      for (let j = 0; j <= rows; j++) {
        const k = j / rows;
        positions.push(x + Math.sin(seed * .5) * k * .62, crest * (1. - k) - 2.2 * k,
          -31 + layer * 7.2 + k * 5 + hash(seed * 19 + j) * .91);
        if (j === rows || i === cols) continue;
        const n = base + i * (rows + 1) + j;
        indices.push(n, n + 1, n + rows + 1, n + 1, n + rows + 2, n + rows + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, mat(`
    varying vec3 vW, vN;
    void main(){ vN = normal; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }
  `, /* glsl */ `
    varying vec3 vW, vN;
    void main(){
      vec3 face = normalize(cross(dFdx(vW), dFdy(vW)));
      vec3 n = normalize(mix(face, vN, .64));
      vec2 uv = vec2(vW.x*1.6 + vW.y*.36, vW.y*.59);
      float ridge = fbm(uv);
      float grain = ns(uv * 6.);
      float l = clamp(dot(n, normalize(vec3(-.84,.5,.18))) + ridge * .6 - .14,0.,1.);
      float snow = smoothstep(5.3,6.9,vW.y + n.y + (ridge-.48)*4.1 + grain);
      vec3 rock = mix(vec3(.008,.022,.062), vec3(.056,.16,.24), l);
      vec3 ice = mix(vec3(.045,.15,.26), vec3(.42,.79,.93), l);
      vec3 c = mix(rock, ice, snow) * (.66 + ridge * .44 + grain * .24);
      c += vec3(.034,.12,.143) * (1. - smoothstep(.2,4.7,vW.y + ridge));
      gl_FragColor = vec4(c,1.);
    }
  `, { side: THREE.DoubleSide })));
}

// Effluves électriques sur le pourtour des quatre électrodes en cuivre.
export function couronnes(g, electrodes) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.5, 3.25), mat(/* glsl */ `
    varying vec2 vUv;
    varying float seed;
    void main() {
      vec4 c = instanceMatrix * vec4(0., 0., 0., 1.);
      seed = c.x;
      vUv = uv;
      vec4 p = modelViewMatrix * c;
      p.xy += position.xy * instanceMatrix[0][0];
      gl_Position = projectionMatrix * p;
    }
  `, /* glsl */ `
    varying vec2 vUv;
    varying float seed;
    void main() {
      vec2 p = (vUv - .5) * vec2(4.15, 5.4);
      float r = length(p);
      vec2 dir = p / max(r,.001);
      float t = uTime * 2.4 + seed;
      float a = ns(dir * 7. + t);
      float b = ns(dir * 19. - t * 1.7);
      float d = r - .99 - a * .29 - .16 * b;
      float strand = exp(-abs(d) * 24.) + .42 * exp(-abs(d - .28 * (b-.5)) * 38.);
      float field = exp(-abs(r - 1.) * 4.);
      vec3 c = mix(uC1,uC2,a) * field * .44 + vec3(.38,.83,1.) * strand;
      gl_FragColor = vec4(c * (.5 + .55 * uNote + .48 * uSnare), 1.);
    }
  `, ADD), electrodes.length);
  electrodes.forEach((v, i) => {
    const s = i % 2 ? 1.45 : 1;
    m.setMatrixAt(i, new THREE.Matrix4().makeScale(s, s, s).setPosition(v.x, v.y - .68 * s, v.z + .16));
  });
  m.renderOrder = 2;
  g.add(m);
}

// Tracés de tension sur les côtés du mur à LED. Même grille que le motif central.
export const oscillogramme = /* glsl */ `
  float signalLine(vec2 p, float t, float drive) {
    float x = abs(p.x);
    float f = sin(15. * x - t) + .55 * sin(28. * x + t * .6);
    float y = f * (.085 + .18 * drive) * smoothstep(.5,.91,x);
    float d = abs(y - p.y);
    return (.74 * exp(-d * 19.) + .17 * exp(-d * 4.)) * smoothstep(.49,.85,x);
  }
  vec3 scope(vec2 p, vec2 id, float r) {
    float t = 3. * uTime;
    vec3 trace = uC1 * signalLine(p, t, uKick + .26 * uEnergy)
               + uC2 * signalLine(p, -t, uSnare + .32 * uEnergy);
    float grid = max(step(mod(id.x, 6.), .5), step(mod(id.y, 6.), .5));
    float side = abs(p.x);
    float rail = step(.87,abs(p.y)) * step(.67,side) * step(side,1.65);
    float sweep = .3 + .7 * pow(max(0.,cos(side * 4. - t)),4.);
    float tick = rail * step(1.,mod(id.x,3.)) * step(abs(p.y),.95);
    vec3 panel = vec3(.015,.043,.115) * (.44 + .55 * grid + .32 * cos(r * 8. - t));
    return trace + panel + tick * mix(uC1,uC3,.35) * sweep * .85;
  }
`;

// Rosace à lancettes. Les contours de plomb et les filets dorés sont
// filtrés à l'échelle d'un pixel, quelle que soit la distance de la caméra.
export const rosace = /* glsl */ `
  varying vec2 vUv;
  float seam(float d, float halfWidth, float aa) {
    return 1. - smoothstep(halfWidth, halfWidth + aa, abs(d));
  }
  void main() {
    vec2 p = vUv * 2. - 1.;
    float r = length(p), a = atan(p.y, p.x) + 3.141593;
    float px = max(.001, .72 * fwidth(r));
    float sector = a * 1.909859;
    float id = floor(sector);
    float x = (fract(sector) - .5) * r * .524;
    float y = r - .455;
    // Fuseaux et médaillons facettés, enchâssés dans deux cercles d'or.
    float lance = abs(x) + .96 * y*y + .18 * abs(y) - .095;
    vec2 q = vec2((fract(sector * 2.) - .5) * .218, r - .814);
    float bead = length(q);
    float lead = min(abs(r - .224), min(abs(r - .687), abs(r - .946)));
    float gold = min(abs(lead - .023), abs(r - .992));
    vec3 ruby = vec3(.83,.038,.045), blue = vec3(.025,.16,.60), amber = vec3(.99,.48,.082);
    vec3 c;
    if (r < .224) {
      float star = .138 + .042 * cos(6. * a);
      c = mix(ruby, amber, step(r, star));
      lead = min(lead, abs(r - star));
      gold = min(gold, abs(r - .074));
    } else if (r < .687) {
      c = mix(blue * .6, mix(amber, ruby, mod(id,2.)), step(lance, 0.));
      float heart = abs(x) + .45 * abs(y);
      c = mix(c, vec3(1.,.79,.31), step(heart,.053));
      lead = min(lead, min(abs(lance), abs(heart - .053)));
      lead = min(lead, .262 * r - abs(x));
    } else {
      float k = mod(floor(sector * 2.),3.);
      c = mix(ruby * .44, k < .5 ? ruby : (k < 1.5 ? blue : uC3), step(bead,.09));
      lead = min(lead, abs(bead - .09));
      gold = min(gold, abs(abs(q.x) + abs(q.y) - .047));
    }
    float glass = .46 + .74 * ns(p * 34.) + .24 * ns(p * 78.);
    float ripple = exp(-abs(r - .21 - .53 * uPitch) * 14.);
    float glow = .87 + .52 * uEnergy + .84 * uNote * ripple
                 + .66 * uKick * step(r,.67) + .58 * uSnare * step(.68,r);
    c *= glass * glow;
    c = mix(c, vec3(1.,.57,.14) * glow, seam(gold,.0035,px));
    c = mix(c, vec3(.012,.009,.023), seam(lead,.007,px));
    gl_FragColor = vec4(c,1.);
  }
`;

// Ligne télégraphique au bord de la route. Les portées sont espacées en
// coordonnées monde, c'est la perspective qui donne le rythme des traverses.
export function ligneTelegraphique(g) {
  const P = new Parts(), bois = { c: 0x301020 }, cuivre = { c: 0xa94422, gloss: .78, em: .44 };
  for (const s of sides) {
    let previous;
    for (let i = 0; i < 5; i++) {
      const z = -10.6 - i * 5.6, x = s * 6.35, y = 8.25 + .22 * Math.sin(i * 2.8);
      P.cyl(.116,.195,y+2, { ...bois, p: [x,y*.5-1,z] }, 8);
      for (const dy of [0, -.77]) {
        P.box(2.7,.15,.16, { ...bois, p: [x,y+dy,z] });
        for (const a of sides) {
          P.cyl(.087,.113,.31, { ...cuivre, p: [x + a * 1.08,y+dy+.15,z] }, 6);
          P.box(.08,.99,.1, { ...bois, p: [x + a * .4,y+dy-.31,z], r: [0,0,-a*.93] });
          if (!previous) continue;
          const dx = x + a * 1.08;
          const cable = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(dx, previous.y + dy + .25, previous.z),
            new THREE.Vector3(dx, (y + previous.y) * .5 + dy - 1.65 + a * .24, z + 2.8),
            new THREE.Vector3(dx, y + dy + .25, z)
          );
          P.add(new THREE.TubeGeometry(cable, 10, .044, 4), bois);
        }
      }
      previous = { y, z };
    }
  }
  g.add(P.mesh());
}

// Les encensoirs pendent entre les côtes, légèrement en avant du mur d'os.
export function encensoirs(g) {
  const P = new Parts(), metal = { c: 0x493344, gloss: .78 }, gold = { c: 0xba8049, gloss: .88 };
  const lamps = sides.flatMap(s => [[s * 2.67, 4.93,-6.8], [s * 4.33, 5.85,-8.2]]);
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.1, 3.85), mat(`
    varying vec2 vUv;
    varying float seed;
    void main() {
      vUv = uv;
      vec4 c = instanceMatrix * vec4(0.,0.,0.,1.);
      seed = c.x;
      vec4 p = modelViewMatrix * c;
      p.xy += position.xy;
      gl_Position = projectionMatrix * p;
    }
  `, /* glsl */ `
    varying vec2 vUv;
    varying float seed;
    void main() {
      vec2 p = vUv * 2. - 1.;
      float n = ns(vec2(p.x*7. + seed, p.y * 6. - uTime * 2.8));
      float d = dot(p,p);
      float flicker = .66 + n * .36 + .23 * uNote;
      float flame = exp(-p.y*p.y*23. - pow(abs(p.x + p.y * (n - .5) * .4)*9.,2.));
      vec3 c = vec3(.24,.91,.36) * exp(-d*6.) * .28 + vec3(.72,1.,.51) * flame;
      gl_FragColor = vec4(c * flicker, 1.);
    }
  `, ADD), lamps.length);
  lamps.forEach(([x,y,z],i) => {
    P.cyl(.025,.025,11-y, { ...metal, p: [x,(y+11)*.5,z] }, 5);
    for (let k=0; k<9; k++) P.ball(.061, { ...gold, p: [x,y+1.12+k*.23,z] }, 5);
    P.cyl(.27,.29,1.04, { c: 0x83de4d, em: .52, p: [x,y,z] }, 6);
    for (const s of sides) {
      P.cyl(.5,.53,.105, { ...gold, p: [x,y+s*.52,z] }, 8);
      P.cone(.47,.52, { ...metal, p: [x,y+s*.82,z], r: [s<0?Math.PI:0,0,0] }, 8);
      P.ball(.081, { ...gold, p: [x,y+s*1.1,z] }, 7);
      for (const a of sides) {
        P.box(.043,.39,.052, { ...metal, p: [x + a*.10, y + s*.32, z+.35], r: [0,0,s*a*.58] });
      }
    }
    for (let j=0; j<6; j++) {
      const a = (j+.5) * tau / 6;
      const pos = [x + .4 * Math.sin(a), y, z + .4 * Math.cos(a)];
      P.cyl(.046,.046,1.02, { ...metal, p: pos }, 5);
      P.add(new THREE.OctahedronGeometry(.078), { ...gold, p: pos, s: [1,2.1,1] });
    }
    halo.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x,y,z+.45));
  });
  halo.renderOrder = 4;
  g.add(P.mesh(), halo);
}

// Corniche en laiton et éventail d'émail autour du coq du théâtre.
export function eventail(g) {
  const P = new Parts(), gold = { c: 0xe7a958, gloss: .96, em: .21 };
  const centre = [0, 4.55, -8.56];
  for (const [radius, thickness] of [[2.6,.049],[2.85,.074],[3.07,.028]]) {
    P.add(new THREE.TorusGeometry(radius, thickness, 5, 80), { ...gold, p: centre });
  }
  for (const s of sides) for (let i=-3; i<=3; ++i) {
    const r = 5.88 - Math.abs(i) * .36, a = i * .235;
    const rot = [0, 0, (s < 0 ? Math.PI : 0) + a];
    const p = [0,4.55,-8.8];
    P.ext([[2.82,-.26],[r-.5,-.4],[r,0],[r-.5,.4],[2.82,.26]], .08,
      { c: i % 2 ? 0x731b59 : 0x48235f, gloss: .45, em: .14, p, r: rot });
    P.ext([[2.89,-.065],[r-.67,-.115],[r-.13,0],[r-.67,.115],[2.89,.065]], .068,
      { ...gold, p: [0,4.55,-8.68], r: rot });
    P.box(r-3.54,.036,.055, { c: 0xffc475, em: .84,
      p: [s * Math.cos(a) * (r+2.55)*.5, 4.55+s*Math.sin(a)*(r+2.55)*.5, -8.59], r: rot });
  }
  for (let i=0; i<22; i++) {
    const a = i * tau / 22;
    P.add(new THREE.OctahedronGeometry(.11), { ...gold,
      p: [Math.cos(a)*2.97,4.55+Math.sin(a)*2.97,-8.47], r: [0,0,a], s: [1.32,.68,.78] });
  }
  g.add(P.mesh());
}
