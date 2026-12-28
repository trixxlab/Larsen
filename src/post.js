// Post-traitement : scène HDR multi-échantillonnée → éblouissement → étalonnage → anticrénelage sur l'image finale.
import * as THREE from 'three';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { U } from './shared.js';
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', val = value => ({ value });
const pass = (fs, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 px;' + fs, uniforms: { t: val(null), px: val(new THREE.Vector2()), ...u }, depthTest: false, depthWrite: false, ...o });
export class Post {
  constructor(r) {
    this.r = r;
    // Le WebGL 2 de certains appareils ne sait rendre que dans une cible RGBA8.
    this.hdr = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    const type = this.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const h = { type, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type, samples: this.hdr ? 4 : 0 }); this.ldr = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.m = Array.from({ length: 5 }, () => new THREE.WebGLRenderTarget(4, 4, h));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.hurt = val(0); this.calm = val(1); this.smaa = this.hdr ? new SMAAPass() : null;
    if (this.smaa) { this.smaa.renderToScreen = true; this.smaa.clear = true; }
    this.aa = this.hdr ? 'smaa' : 'fxaa';
    // Extraction douce. Une cible 8 bits ne peut contenir de valeurs au-dessus de 1.
    this.down = pass(`uniform float k,hdr;
      vec3 g(float x,float y){ return min(texture2D(t,v+vec2(x,y)*px).rgb,vec3(12.)); }
      void main(){
        vec3 c=(g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.))*.18+g(0.,0.)*.28;
        if(k>.5){
          float l=mix(max(c.r,max(c.g,c.b)),dot(c,vec3(.21,.72,.07)),.27);
          vec2 gate=mix(vec2(.54,1.02),vec2(.80,1.86),hdr);
          c*=smoothstep(gate.x,gate.y,l)*mix(.48,1.,hdr)/(1.+.035*l);
        }
        gl_FragColor=vec4(max(c,0.),1.);
      }`, { k: val(0), hdr: val(+this.hdr) });
    this.up = pass('void main(){ vec3 s=texture2D(t,v).rgb*4.; s+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.; s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb; gl_FragColor=vec4(s/16.*.85,1.); }', {}, { blending: THREE.AdditiveBlending, transparent: true });
    // Optique et étalonnage sur la passe de sortie. Aucun tampon supplémentaire.
    this.fin = pass(`uniform sampler2D b;
      uniform float uKick,uFlash,uFury,hurt,calm,uTime,streak;
      void main(){
        vec2 c=v-.5;
        // Masque plus rectangulaire sur grand écran. La ligne de frappe reste dégagée.
        vec2 e=abs(c)*2.;
        float edge=smoothstep(.35,1.45,mix(dot(e,e)*.56,max(e.x*e.x,e.y*e.y),.46));
        vec2 o=c*edge*(.0028*min(uFlash,1.)+.0055*hurt)*calm;
        vec3 x=vec3(texture2D(t,v+o).r,texture2D(t,v).g,texture2D(t,v-o).b);
        vec3 g=texture2D(b,v).rgb;
        x+=g*(.192+.05*uKick+.085*uFury);
        if(streak>.5){
          // Reflet horizontal des projecteurs, prélevé dans le halo au quart de la résolution.
          vec2 d=vec2(.016*px.x/px.y,0.);
          vec3 ray=texture2D(b,v+d).rgb+texture2D(b,v-d).rgb;
          ray+=.52*(texture2D(b,v+d*2.7).rgb+texture2D(b,v-d*2.7).rgb);
          x+=max(ray-vec3(1.05),0.)*vec3(.015,.018,.024)*calm;
        }
        x*=1.-edge*.48;
        x+=edge*(vec3(.39,.012,.003)*hurt+vec3(.012,.108,.41)*uFury*(.72+.28*sin(uTime*9.)*calm));
        // Virage froid dans les basses lumières, ambre dans les blancs. Protéger les couleurs saturées.
        x=max(x,0.);
        float peak=max(x.r,max(x.g,x.b));
        float neutral=min(x.r,min(x.g,x.b))/(peak+.0001);
        vec3 tint=mix(vec3(.86,1.04,1.28),vec3(1.09,1.018,.94),smoothstep(.085,.65,peak));
        x*=mix(vec3(1.),tint,.42+.58*neutral);
        x=pow(x*1.04,vec3(1.14));
        float pk=max(x.r,max(x.g,x.b))+1e-4;
        vec3 ch=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
        float tp=(pk*(2.51*pk+.03))/(pk*(2.43*pk+.59)+.14);
        x=mix(ch,x/pk*tp,.62*(1.-smoothstep(3.,9.,pk)));
        x=pow(clamp(x,0.,1.),vec3(1./2.2));
        // Tramage interlacé fixe, atténué aux deux extrémités de la gamme.
        float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float mid=dot(x,vec3(.21,.72,.07));
        gl_FragColor=vec4(clamp(x+(n-.5)*(.004+.028*mid*(1.-mid)),0.,1.),1.);
      }`, { b: val(null), uKick: U.uKick, uFlash: U.uFlash, uFury: U.uFury, hurt: this.hurt, calm: this.calm, uTime: U.uTime, streak: val(0) });
    this.fxaa = pass(`float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); } void main(){ vec3 m=texture2D(t,v).rgb; float a=L(texture2D(t,v-px).rgb),b=L(texture2D(t,v+vec2(px.x,-px.y)).rgb),c=L(texture2D(t,v+vec2(-px.x,px.y)).rgb),d=L(texture2D(t,v+px).rgb),M=L(m); float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d))); if(hi-lo<max(.035,hi*.1)){ gl_FragColor=vec4(m,1.); return; }
      vec2 g=vec2(-((a+b)-(c+d)),((a+c)-(b+d))); float k=max((a+b+c+d)*.03125,.0078); g=clamp(g/(min(abs(g.x),abs(g.y))+k),-8.,8.)*px; vec3 A=.5*(texture2D(t,v+g*(1./3.-.5)).rgb+texture2D(t,v+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb); float l=L(B); gl_FragColor=vec4((l<lo||l>hi)?A:B,1.); }`, {});
  }
  quality(samples, aa) { this.fin.uniforms.streak.value = +(this.hdr && samples > 0); if (!this.hdr) return; if (this.rt.samples !== samples) { this.rt.samples = samples; this.rt.dispose(); } this.aa = aa; }
  size(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.rt.setSize(w, h); this.ldr.setSize(w, h); this.smaa?.setSize(w, h); this.m.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))); this.fin.uniforms.px.value.set(1 / w, 1 / h); this.fxaa.uniforms.px.value.set(1 / w, 1 / h); }
  go(mat, to) { this.q.material = mat; this.r.setRenderTarget(to); this.r.render(this.s, this.cam); }
  // dessin d'essai dans un coin de la cible principale (même format que l'image finale)
  coin(draw) {
    const r = this.r, previous = r.getRenderTarget();
    this.rt.scissor.set(0, 0, 2, 2);
    this.rt.scissorTest = true;
    try {
      r.setRenderTarget(this.rt);
      draw();
    } finally {
      this.rt.scissorTest = false;
      this.rt.scissor.set(0, 0, this.w, this.h);
      r.setRenderTarget(previous);
    }
  }
  render(draw) {
    const r = this.r; r.autoClear = false; r.setRenderTarget(this.rt); r.clear(); draw(); const M = this.m, D = this.down; let src = this.rt; M.forEach((m, i) => { D.uniforms.t.value = src.texture; D.uniforms.px.value.set(1 / src.width, 1 / src.height); D.uniforms.k.value = i ? 0 : 1; this.go(D, m); src = m; });
    for (let i = M.length - 1; i > 0; i--) { this.up.uniforms.t.value = M[i].texture; this.up.uniforms.px.value.set(1 / M[i].width, 1 / M[i].height); this.go(this.up, M[i - 1]); }
    this.fin.uniforms.t.value = this.rt.texture; this.fin.uniforms.b.value = M[0].texture; this.go(this.fin, this.ldr);
    if (this.aa === 'smaa') this.smaa.render(r, null, this.ldr); else { this.fxaa.uniforms.t.value = this.ldr.texture; this.go(this.fxaa, null); }
  }
}
