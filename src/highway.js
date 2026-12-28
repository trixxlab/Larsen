// Le manche : quatre ou cinq cordes, quatre formes de notes, traînées, roulements, braises. Rendu par-dessus la scène avec sa propre caméra.
import * as THREE from 'three';
import { Parts, U, mat as mat0, ADD, clamp } from './shared.js';
import { Sparks, flameMat } from './fx.js'; import { model } from './models.js'; import { SKINS } from './loge.js'; import { FIXED } from './flow.js';
// couleurs des frettes : celles de Larsen, celles des guitares de jeu, et un jeu lisible quand le rouge et le vert se confondent
const ROSE = [1, 0.07, 0.34], AMB = [1, 0.60, 0.05], LIM = [0.32, 0.95, 0.10], CYA = [0.04, 0.70, 1], VIO = [0.56, 0.20, 1];
export const COLS = { larsen: { 4: [ROSE, AMB, [0.04, 0.80, 0.95], [0.56, 0.20, 1]], 5: [ROSE, AMB, LIM, CYA, VIO] }, guitare: { 4: [[0.10, 0.88, 0.12], [1, 0.06, 0.08], [1, 0.80, 0.06], [0.06, 0.36, 1]], 5: [[0.10, 0.88, 0.12], [1, 0.06, 0.08], [1, 0.80, 0.06], [0.06, 0.36, 1], [1, 0.36, 0.03]] }, contraste: { 4: [[0.05, 0.38, 1], [1, 0.62, 0.02], [0.92, 0.92, 0.95], [0.95, 0.10, 0.42]], 5: [[0.05, 0.38, 1], [1, 0.62, 0.02], [0.92, 0.92, 0.95], [0.95, 0.10, 0.42], [0.05, 0.85, 0.62]] } };
// formes de notes : préfixe des pièces Blender, taille des runes, contour rond
export const SHAPES = { galet: { k: 'galet', rune: 0.80, round: 1 }, vinyle: { k: 'vinyle', rune: 0.56, round: 1 }, gemme: { k: 'gemme', rune: 0.50, round: 1 }, mediator: { k: '', rune: 1 } };
const MAXN = 200, MAXF = 80, MAXT = 60, MAXD = 60, MAXR = 40, glf = x => (+x).toFixed(3);
const pick = (s = 1, hole = 0) => { const f = (S, k) => { S.moveTo(0, -0.43 * k); S.bezierCurveTo(0.12 * k, -0.43 * k, 0.44 * k, 0.05 * k, 0.43 * k, 0.24 * k); S.bezierCurveTo(0.42 * k, 0.40 * k, -0.42 * k, 0.40 * k, -0.43 * k, 0.24 * k); S.bezierCurveTo(-0.44 * k, 0.05 * k, -0.12 * k, -0.43 * k, 0, -0.43 * k); }; const S = new THREE.Shape(); f(S, s); if (hole) { const h = new THREE.Path(); f(h, hole); S.holes.push(h); } return S; };
// reflet de scène sur l'acier des pièces du manche
const SKY = `vec3 sky(vec3 R){ float s=smoothstep(.15,.95,R.y); vec3 c=mix(vec3(.035,.032,.045),vec3(.42,.43,.50),s*s); c+=vec3(1.5,1.42,1.32)*smoothstep(.13,.02,abs(R.z+.42-R.x*.3))*smoothstep(0.,.3,R.y); c+=vec3(.7,.66,.62)*smoothstep(.07,.0,abs(R.z-.30+R.x*.2))*smoothstep(0.,.3,R.y); return c+(uRimA*max(-R.x-.3,0.)+uRimB*max(R.x-.3,0.))*.14; }`;
const PIECE = 'varying vec3 vN,vL,vV; varying vec2 vP;';
export class Highway {
  constructor(n = 4) {
    this.n = n; const COL = COLS.larsen[n], LC = (this.LC = { value: COL.map(c => new THREE.Vector3(...c)) }), mat = (v, f, o, un) => mat0(v, f, o, { uLC: LC, ...un }), HW = n / 2, hw = glf(HW), mid = (n - 1) / 2; this.mid = mid;
    const S = (this.scene = new THREE.Scene()); this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 90); this.L = 12; this.vis = 1.3;
    this.u = { uP: { value: Array(n).fill(0) }, uH: { value: Array(n).fill(0) }, uL: { value: 12 }, uVis: { value: 1.3 }, uMeter: { value: 0.6 }, uShow: { value: 1 }, uSkin: { value: 0 }, uPos: { value: 0 }, uFast: { value: 0 }, uBrume: { value: 0 }, uRush: { value: 0 } }; this.rush = 0; this.flow = FIXED; this.uRn = { value: 1 }; this.shape = 'galet'; this.G = null; const cols = `uniform vec3 uLC[${n}]; vec3 lc(float i){ return uLC[int(clamp(i+.5,0.,${n - 1}.5))]; }`;
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(n + 0.6, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), mat('uniform float uL; varying vec3 p; void main(){ p=position; p.z=mix(5.5,-uL,-position.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', `varying vec3 p; uniform float uP[${n}],uH[${n}]; uniform float uL,uVis,uPos,uMeter,uShow,uSkin,uFast,uRush,uBrume; ${cols} ${SKINS}
      void main(){ float x=p.x+${hw},ln=clamp(floor(x),0.,${n - 1}.),f=fract(x)-.5; float far=clamp(-p.z/uL,0.,1.); float inn=step(abs(p.x),${hw}); vec3 L=lc(ln); float scr=p.z-uPos;
        // Touche en graphite. Le veinage décale les fibres sans faire vibrer les repères.
        float px=fwidth(p.x), pz=fwidth(p.z), shoulder=smoothstep(.28,.50,abs(f));
        float vein=ns(vec2(9.*p.x,scr*.58));
        float grain=ns(vec2(72.*p.x+vein*1.6,scr*.86));
        vec3 c=vec3(.014,.019,.037)*(.58+.65*vein+.5*grain);
        float slash=abs(fract(scr*.32-abs(f)*.32)-.5);
        c+=vec3(.014,.019,.027)*(1.-smoothstep(.005,.030+pz*.15,abs(slash-.28)));
        c=deckSkin(uSkin,c,p.xz,scr)*(1.-.60*shoulder);
        c+=L*(.012+.012*(1.-abs(f)*2.))*(1.-shoulder)*inn;
        float seam=.50-abs(f);
        c+=vec3(.045,.054,.072)*(1.-smoothstep(.004,.012+px,abs(seam-.030)))*inn;

        // Corde filée dans sa gorge. Le filet converge vers un trait doux au loin.
        float pr=uP[int(ln)],ht=uH[int(ln)];
        float vib=ht*sin(p.z*5.+uTime*70.)*.05;
        float side=f+vib,d=abs(side),w=.016+.45*px;
        float wire=1.-smoothstep(w-.55*px,w+.55*px,d);
        float fil=.5+.5*cos(p.z*170.+side*72.);
        float groove=1.-smoothstep(.023,.055+px,d);
        float sheen=1.-smoothstep(.0,.012+px,abs(side+.006));
        c*=1.-groove*.83*inn;
        c+=L*(.056+.34*ht)*(1.-smoothstep(.01,.17,d))*inn;
        float coil=1.+(fil-.5)*.62*(1.-smoothstep(.009,.025,pz));
        c+=(L*(.32+.25*sheen+1.6*ht)+vec3(.048+.33*sheen))*coil*wire*inn;
        float bm=exp(-far*4.2)*(1.-abs(f)*1.2)*smoothstep(4.5,0.,p.z);
        c+=L*(pr*.25*bm+ht*.46*exp(-far*3.)*(1.-abs(f))*smoothstep(4.5,0.,p.z))*inn;
        if(uFast>.02){ float sk=ns(vec2(p.x*9.+ln*3.,scr*.16)),v=smoothstep(.66,.92,sk)*uFast*(1.-far)*(.25+.75*uKick); c+=(vec3(.5,.42,.40)+L*.6)*v*inn*.34; float wv=fract((p.z*.11)+uTime*1.35); c+=vec3(1.,.72,.45)*uRush*pow(1.-abs(wv*2.-1.),9.)*(1.-far)*inn*.55; }
        if(uBrume>.01){ float sm=fbm(vec2(p.x*.8,p.z*.45+uTime*.35)); c=mix(c,vec3(.085,.078,.092)+uRimA*.05+uRimB*.05,uBrume*smoothstep(.34,.52,far+(sm-.5)*.22)*.96); }
        float hl=smoothstep(.05,.0,abs(p.z))*inn; c+=vec3(.55,.5,.5)*hl*.6;
        // La Fureur serpente le long des bords et dégage le centre des cordes.
        if(uFury>.01){
          float rim=${hw}-abs(p.x);
          float drift=p.z*1.7-uPos*.25;
          float off=ns(vec2(drift,sign(p.x)+4.))-.5;
          float fork=ns(vec2(3.5*drift,sign(p.x)+7.))-.5;
          float bolt=abs(rim-.14-.14*off-.083*fork);
          float thread=abs(rim-.19+.18*off-.048*fork);
          float arc=1.-smoothstep(.002,.021+px+min(.025,pz*.12),min(bolt,thread*1.8));
          vec3 halo=vec3(.03,.24,1.1)*(.044+.57*(1.-smoothstep(.02,.51,rim)));
          c+=(halo+vec3(.46,1.1,2.1)*arc+vec3(.08,.38,.9)*(1.-smoothstep(.0,.10,bolt)))*inn*uFury;
        }
        // Jauge sertie entre deux biseaux. La frontière lumineuse reste à la valeur exacte.
        float rl=smoothstep(${hw},${glf(HW + 0.02)},abs(p.x));
        if(rl>0.){
          float sideRail=(abs(p.x)-${glf(HW + 0.15)})/.15, e=abs(sideRail);
          vec3 mt=mix(vec3(1.,.08,.04),vec3(.95,.55,.13),smoothstep(.12,.6,uMeter));
          mt=mix(mt,vec3(.17,.61,1.55),uFury);
          float lv=step(far,uMeter)*(.86+.36*uKick);
          float cell=abs(fract(p.z*2.65)-.5), joint=smoothstep(.355,.46,cell);
          float segment=1.-joint*(1.-smoothstep(.060,.15,pz));
          float bevel=1.-smoothstep(.02,.15+.9*px,abs(e-.74));
          float edge=1.-smoothstep(.0,.10,abs(e-.91));
          float light=1.-smoothstep(.32,.44+px,e);
          vec3 rail=vec3(.055,.058,.079)*(.9+.42*sideRail-.42*joint);
          rail+=vec3(.43,.48,.6)*bevel*(1.-joint*.28)+mt*edge*.33;
          rail+=mt*(.045+lv*(.15+.93*segment))*light;
          rail+=vec3(.55,.45,.32)*lv*segment*(1.-smoothstep(.0,.14,e));
          rail+=mt*lv*(.12+.32*uFast)*(1.-e);
          c=mix(c,rail,rl);
        }
        float a=mix(.97,.84,smoothstep(.15,.83,far))*smoothstep(1.,.70,far)*smoothstep(${glf(HW + 0.32)},${glf(HW + 0.28)},abs(p.x))*uShow; if(uBrume>.01){ float nu=fbm(vec2(p.x*.8,p.z*.45+uTime*.35)); a=max(a,uBrume*smoothstep(.34,.50,far+(nu-.5)*.22)*smoothstep(1.,.80,far+(nu-.5)*.3)*smoothstep(${glf(HW + 0.32)},${glf(HW + 0.28)},abs(p.x))*uShow*.97); } gl_FragColor=vec4(c,a); }`, { transparent: true, depthWrite: false }, this.u)); deck.frustumCulled = false; S.add(deck);
    // notes forgées dans Blender : monture d'acier et émail bombé ; les notes de Fureur ont des lames
    const at = (n, s) => new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage), empty = () => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    this.contrast = { value: 0 };
    const nu = { uRn: this.uRn, uContrast: this.contrast }, nm = mat(`attribute vec4 aI; attribute vec2 aUv; ${PIECE} varying vec4 vI; void main(){ vI=aI; vL=position; vP=aUv; vec4 w=instanceMatrix*vec4(position,1.); vN=normal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `${PIECE} varying vec4 vI; uniform float uRn,uContrast; ${cols} ${SKY} void main(){ vec3 N=normalize(vN),V=normalize(vV),R=reflect(-V,N); float ho=step(7.5,vI.x),li=floor(vI.x-8.*ho+.5),part=floor(vP.x*8.),fz=vI.y; vec3 L=lc(li),B=mix(L,vec3(.20,.72,1.7),fz*.12),c; float fr=pow(1.-max(dot(N,V),0.),3.); vec2 p=vec2(vL.x,vL.z);
      // Acier bleui, tranche laquée et ligne de coupe sur les lames des notes étoilées.
      if(part<.5||part>1.5&&part<2.5){
        float band=smoothstep(.35,.52,vP.y)*(1.-smoothstep(.74,.82,vP.y));
        float bezel=1.-smoothstep(.015,.083,abs(vP.y-.42));
        vec3 steel=mix(vec3(.56,.60,.77),vec3(1.,.94,.83),ho);
        float brushed=.5+.5*cos(R.x*10.+2.*R.z);
        float bevelLight=pow(brushed,7.)*(1.-smoothstep(-.35,.20,R.y));
        c=sky(R)*steel*(.90-.43*band)+steel*(.011+.22*bevelLight);
        c+=B*(.016+(.095+.16*brushed)*band)+vec3(.33,.38,.48)*bezel;
        c+=B*.6*(1.-smoothstep(.0,.08,abs(vP.y-.74)));
        c*=.20+.80*smoothstep(.0,.055,vL.y);
        if(fz>.5){
          float blade=smoothstep(.415,.55,length(p));
          c=mix(c,vec3(.04,.18,.55)+sky(R)*vec3(.3,.72,1.3)+vec3(.38,1.0,2.1)*(bezel*.8+blade),fz);
        }
      }
      else if(part>2.5&&part<3.5){ float r=length(p),w=fwidth(r)*200.; float g=mix(.5,.5+.5*sin(r*200.),clamp(1.6-w*.5,0.,1.)),a=atan(p.y,p.x)+uTime*1.6+li; float sh=pow(abs(cos(a)),14.)+.6*pow(abs(cos(a*1.+1.9)),22.); vec3 b=mix(B,vec3(1.2,1.14,1.06),ho*.85); c=b*(.16+.26*g)*(1.-.35*smoothstep(.40,.43,r))+(b*.8+vec3(.25))*sh*(.35+.5*g)+sky(R)*.35+b*fr*.7; if(fz>.5) c+=vec3(.2,.7,1.8)*pow(fbm(p*6.+vec2(0.,-uTime*3.)),2.)*1.1; }
      else if(part>3.5){ vec3 F=normalize(cross(dFdx(vL),dFdy(vL))); F*=sign(F.y+1e-4); vec3 Q=reflect(-V,F),b=mix(B,vec3(1.25,1.2,1.12),ho*.8); float h=pow(max(dot(F,normalize(vec3(-.35,.8,.5))),0.),2.),t=fract(sin(dot(floor(F.xz*9.+.5),vec2(12.98,78.2)))*43758.5); vec3 T=refract(-V,F,.62); float i=abs(sin(T.x*11.+t*3.)*sin(T.z*9.+t*5.)); c=b*(.22+.75*h+.65*i*i)+sky(Q)*.75+(b*.4+.6)*pow(max(dot(Q,normalize(vec3(sin(uTime*.9+t*6.)*.5,.8,.4))),0.),40.)*1.8+b*fr*.6; if(fz>.5) c+=vec3(.2,.7,1.9)*i*1.1; }
      else {
        vec3 enamel=B*(.35+.64*smoothstep(.04,.78,vP.y)+fr*.4);
        if(uRn<.58) enamel=mix(vec3(1.02,.92,.79),B*.84,ho);
        else enamel=mix(enamel,vec3(1.22,1.17,1.12),ho*(uRn<.95?1.:smoothstep(.10,.44,vP.y)));
        float gl=pow(max(dot(R,normalize(vec3(-.26,.65,-.72))),0.),44.)
                +.70*pow(max(dot(R,normalize(vec3(.4,.83,.3))),0.),54.);
        float strip=1.-smoothstep(.0,.052,abs(R.x+.46+.32*R.z));
        c=enamel+gl*.42+sky(R)*.06+strip*.23*smoothstep(.08,.70,R.y);
        if(fz>.5) c+=vec3(.04,.28,.7)*fr;
      }
      // Repères dans l’émail. Liseré en creux pour détacher les traits sur une teinte claire.
      if((part>.5 && part<1.5 && uRn>.58) || part>3.5){
        vec2 st=p/uRn;
        if(uRn>.95){ st.y-=.088; st.x*=1.13; }
        float k=st.x/.135+li*.5, indexRune=floor(k+.5);
        float dx=abs(k-indexRune)*.135;
        float cap=max(dx-.033,abs(st.y)-.17+dx*.38);
        float aa=clamp(fwidth(st.x)*.5+fwidth(st.y)*.13,.005,.046);
        if(indexRune>=0. && indexRune<=li){
          c=mix(c,vec3(.006,.008,.016),.8*(1.-smoothstep(.012-aa,.012+aa,cap)));
          c=mix(c,mix(vec3(1.46,1.44,1.38),B*.15,ho),1.-smoothstep(-aa,aa,cap));
        }
      }
      // En contraste élevé, les notes liées portent un chevron même sur la corde blanche.
      if(uContrast>.5 && ho>.5){
        vec2 cp=vec2(abs(vL.x),vL.z);
        vec2 ab=vec2(.21,-.19), ap=cp-vec2(0.,.11);
        float dist=length(ap-ab*clamp(dot(ap,ab)/dot(ab,ab),0.,1.));
        float aa=clamp(fwidth(dist)*.65,.006,.04);
        c=mix(c,vec3(1.35),1.-smoothstep(.085-aa,.085+aa,dist));
        c=mix(c,vec3(.003,.004,.007),1.-smoothstep(.055-aa,.055+aa,dist));
      }
      c=mix(c,vec3(dot(c,vec3(.3)))*.30,vI.z); gl_FragColor=vec4(c,vI.w); }`, { transparent: true }, nu);
    const inst = n => { const m = new THREE.InstancedMesh(empty(), nm, n); m.userData.I = at(n, 4); m.count = 0; m.frustumCulled = false; m.renderOrder = 5; S.add(m); return m; }; this.notes = inst(MAXN); this.fnotes = inst(MAXF);
    // griffes des rails : une par temps, plus haute sur le premier de la mesure
    const dm = mat(`attribute vec2 aI; attribute vec2 aUv; ${PIECE} varying vec2 vD; void main(){ vD=aI; vL=position; vP=aUv; vec4 w=instanceMatrix*vec4(position,1.); vN=normal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `${PIECE} varying vec2 vD; uniform float uMeter; ${SKY} void main(){ vec3 N=normalize(cross(dFdx(vV),dFdy(vV))),V=normalize(vV),R=reflect(-V,N); vec3 mt=mix(vec3(1.,.08,.04),vec3(.95,.62,.25),smoothstep(.12,.6,uMeter)); mt=mix(mt,vec3(.25,.7,1.6),uFury); vec3 c=sky(R)*vec3(.80,.77,.84)+mt*smoothstep(.12,.36,vL.y)*(.35+1.3*uKick*vD.y+uFury); gl_FragColor=vec4(c,vD.x); }`, { transparent: true }, this.u);
    this.claws = new THREE.InstancedMesh(empty(), dm, MAXD); this.claws.userData.I = at(MAXD, 2); this.claws.count = 0; this.claws.frustumCulled = false; this.claws.renderOrder = 4; S.add(this.claws);
    const tg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5); tg.setAttribute('aI', at(MAXT, 4)); this.tI = tg.attributes.aI;
    this.trails = new THREE.InstancedMesh(tg, mat(`attribute vec4 aI; varying vec4 vI; varying vec2 q; varying float z; void main(){ vI=aI; q=vec2(position.x*2.,-position.z); vec4 w=instanceMatrix*vec4(position,1.); z=w.z; w.x+=sin(w.z*3.2+uTime*26.)*.05*aI.y; gl_Position=projectionMatrix*viewMatrix*w; }`, `varying vec4 vI; varying vec2 q; varying float z; uniform float uL,uBrume; ${cols} void main(){
      vec3 L=mix(lc(vI.x),vec3(.25,.75,1.6),step(1.5,vI.y));
      float on=min(vI.y,1.),d=abs(q.x);
      float rim=1.-smoothstep(.045,.15,abs(d-.81));
      float core=1.-smoothstep(.08,.65,d);
      float pulse=.5+.5*cos(z*5.2-uTime*8.+q.x*1.6);
      float streak=1.-smoothstep(.0,.20,abs(d-.33));
      // Terminaison d’épaisseur constante à l’écran, même sur une longue tenue.
      float tip=(1.-q.y)/max(fwidth(q.y),.0001);
      float cap=(1.-smoothstep(.8,2.4,tip))*smoothstep(-.94,-.77,z/(uL*(uBrume>0.?.5:1.)));
      vec3 c=L*(.21+.65*rim+.64*core+.28*streak);
      c+=on*(L+.25)*(.35+core*.65+streak*(.32+pulse));
      c+=(L+.6)*cap*(.5+.4*on)+vec3(.25)*rim;
      c=mix(c,vec3(.038+.044*rim),vI.z);
      gl_FragColor=vec4(c,(1.-smoothstep(.9,1.,d))*vI.w);
    }`, { transparent: true, depthWrite: false }, this.u), MAXT); this.trails.frustumCulled = false; this.trails.renderOrder = 3; S.add(this.trails);
    // traits de temps, posés sur les vrais temps du morceau ; roulements : bande à chevrons entre la première et la dernière note
    const bg = new THREE.PlaneGeometry(n, 0.6).rotateX(-Math.PI / 2); bg.setAttribute('aI', at(MAXD, 2)); this.bI = bg.attributes.aI; this.beats = []; this.bars = new THREE.InstancedMesh(bg, mat(`attribute vec2 aI; varying vec2 vI,q; void main(){
      vI=aI; q=position.xz;
      gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
    }`, `varying vec2 vI,q;
    void main(){
      // Frette satinée et doubles incrustations nacrées sur chaque départ de mesure.
      float px=fwidth(q.x),pz=fwidth(q.y),bar=vI.y;
      float w=mix(.012,.026,bar)+pz*.38;
      float line=1.-smoothstep(w-.60*pz,w+.60*pz,abs(q.y));
      float rim=1.-smoothstep(.003,.017+pz,abs(q.y-.056));
      float x=abs(abs(q.x)-(${hw}-1.));
      float diamond=x+abs(q.y)*.65;
      float aa=(px+.65*pz)*.55;
      float plate=(1.-smoothstep(.123-aa,.123+aa,diamond))*bar;
      float shell=(1.-smoothstep(.085-aa,.085+aa,diamond))*bar;
      float glint=1.-smoothstep(.0,.065,abs(q.y+x*.72));
      vec3 c=mix(vec3(.20,.24,.31),vec3(.62,.54,.42),bar);
      c=mix(c,vec3(.025,.018,.024),plate);
      c=mix(c,vec3(.82,.67,.40)+vec3(.44,.55,.72)*glint,shell);
      float a=max(plate,(line+rim*bar*.35)*mix(.50,.72,bar));
      gl_FragColor=vec4(c,vI.x*a);
    }`, { transparent: true, depthWrite: false }), MAXD); this.bars.frustumCulled = false; this.bars.renderOrder = 1; S.add(this.bars);
    const rg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5); rg.setAttribute('aI', at(MAXR, 4)); this.rI = rg.attributes.aI; this.uB = { value: 0 }; this.spins = new THREE.InstancedMesh(rg, mat('attribute vec4 aI; varying vec4 vI; varying vec2 q; varying float s; void main(){ vI=aI; q=vec2(position.x*2.,-position.z*aI.z); s=q.y; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', `varying vec4 vI; varying vec2 q; varying float s; uniform float uBp; ${cols} void main(){
      vec3 L=lc(vI.x);
      float x=q.x*.43,on=vI.y,e=length(vec2(x,s-clamp(s,.43,max(.43,vI.z-.43))))/.43;
      float aa=clamp(fwidth(e)*.62,.01,.15);
      float border=1.-smoothstep(.036-aa,.036+aa,abs(e-.935));
      float inner=1.-smoothstep(.0,.046+aa,abs(e-.72));
      float d=max(abs(q.x),e*.92);
      float phase=s*1.55+d*.42-uTime*(.6+on*2.6);
      float ch=abs(fract(phase)-.5), w=clamp(fwidth(phase)*.6,.02,.22);
      float arrow=(1.-smoothstep(.12-w,.12+w,ch))*(1.-smoothstep(.44,.72,d));
      float link=1.-smoothstep(.26-w,.26+w,abs(fract(s*3.1)-.5));
      float chain=link*smoothstep(.73,.80,e)*(1.-smoothstep(.87,.90,e));
      vec3 c=vec3(.014,.019,.032)+L*(.072+.96*border+.31*inner+.65*chain+.44*arrow);
      c+=on*(L+.28)*(.43*chain+1.23*border+(.73+uBp*1.2)*arrow);
      gl_FragColor=vec4(c,(1.-smoothstep(.96,1.,e))*vI.w*.90);
    }`, { transparent: true, depthWrite: false }, { uBp: this.uB }), MAXR); this.spins.frustumCulled = false; this.spins.renderOrder = 2; S.add(this.spins);
    // filets de vitesse, de part et d'autre du manche : ils ne se voient que lorsque la piste s'emballe
    { const N = 44, g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.InstancedMesh(g, mat(`varying float a; varying vec2 q; uniform float uPos,uL,uFast,uRush; void main(){ q=uv; float i=float(gl_InstanceID),s=h11(i*1.7),r=h11(i*3.1+4.),sd=mod(i,2.)*2.-1.; float len=uL+7.,z=mod(s*len*3.+uPos*(1.25+.5*r),len)-uL; vec3 p=position; p.x*=.018+.022*r; p.z*=1.2+3.4*uFast*(.5+r); p.x+=sd*(${hw}+.55+r*r*2.6); p.y+=.05+h11(i*5.3)*1.5*r; p.z+=z; float w=clamp(uFast*1.15+uRush*.8,0.,1.2); a=w*smoothstep(-uL,-uL*.55,z)*smoothstep(5.,1.,z)*(.35+.65*r); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, `varying float a; varying vec2 q; uniform float uMeter; void main(){ vec3 mt=mix(vec3(1.,.72,.42),vec3(.35,.8,1.7),uFury); gl_FragColor=vec4(mt*a*smoothstep(.5,.1,abs(q.x-.5))*smoothstep(0.,.35,q.y)*smoothstep(1.,.7,q.y),1.); }`, ADD, this.u), N); m.frustumCulled = false; m.renderOrder = 2; this.filets = m; S.add(m); }
    // cibles
    this.rec = []; this.fl = []; this.flames = []; for (let i = 0; i < n; i++) { const uu = { uC: { value: new THREE.Vector3(...COL[i]) }, uPr: { value: 0 }, uHi: { value: 0 } }; const m = new THREE.Mesh(empty(), mat(`attribute vec2 aUv; ${PIECE} void main(){ vL=position; vP=aUv; vec4 w=modelMatrix*vec4(position,1.); vN=normal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `${PIECE} uniform vec3 uC; uniform float uPr,uHi; ${SKY} void main(){ vec3 N=normalize(vN),V=normalize(vV),R=reflect(-V,N); vec3 c; if(vP.x<.125){ c=sky(R)*vec3(.62,.60,.66); c+=uC*smoothstep(.55,.95,vP.y)*(.55+.45*uKick+1.8*uPr+3.*uHi)+uC*(.05+.35*uPr+.8*uHi); } else c=sky(R)*vec3(1.1,1.0,.85)+uC*(.9*uPr+2.*uHi); gl_FragColor=vec4(c,1.); }`, {}, uu)); m.position.x = i - mid; m.renderOrder = 4; S.add(m); const pad = new THREE.Mesh(empty(), mat(`
        varying vec2 disc;
        void main(){ disc=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
        varying vec2 disc; uniform vec3 uC; uniform float uPr,uHi,uRn;
        void main(){
          // Fond de frette embouti. La découpe du médiator doit rester visible.
          vec2 uv=disc/.44;
          float r=length(uv), aa=.6*fwidth(r);
          float roundPad=1.-step(.95,uRn);
          float edge=abs(r-.82);
          float etch=1.-smoothstep(.017-aa,.017+aa,edge);
          float face=1.-smoothstep(.02,.74,r);
          float arc=smoothstep(.22,.38,abs(uv.x));
          float side=abs(uv.x)+.62*abs(uv.y);
          float bracket=1.-smoothstep(.0,.06,abs(side-.50));
          vec3 c=vec3(.006,.009,.021)+uC*(.018+.056*face);
          c+=uC*(.12+.4*arc)*etch*roundPad;
          c+=uC*.36*bracket*(1.-roundPad);
          c+=uC*.16*(1.-smoothstep(.0,.22,edge))*roundPad;
          // Les gravures reprennent le nombre de traits porté par la note.
          float k=disc.x/.082+.5*${glf(i)}, slot=floor(k+.5);
          float dx=abs(k-slot)*.082;
          float mark=max(dx-.021,abs(disc.y)-.102+dx*.7);
          float m=clamp(.5*fwidth(disc.x)+.15*fwidth(disc.y),.004,.03);
          if(slot>=0. && slot<=${glf(i)}) c+=(uC*.20+.018)*(1.-smoothstep(-m,m,mark));
          c+=uC*(.45*uPr+uHi*(1.+face))+(uC+.25)*(.6*uHi+.15*uPr)*etch;
          gl_FragColor=vec4(c,.986);
        }`, { transparent: true }, { ...uu, uRn: this.uRn })); pad.position.set(i - mid, 0.012, 0); pad.renderOrder = 4; S.add(pad); this.rec.push({ m, uu, pad });
      const pw = { value: 0 }, f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), flameMat(i * 5.1, pw)); f.position.set(i - mid, 0.05, 0.05); f.scale.set(1.25, 1.7, 1); f.frustumCulled = false; f.renderOrder = 8; S.add(f); this.fl.push(pw); this.flames.push(f); }
    this.ring = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2), mat(`varying vec2 vUv; varying float k; varying float id; uniform float uH[${n}]; void main(){ vUv=uv; id=float(gl_InstanceID); k=uH[gl_InstanceID]; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }`, `varying vec2 vUv; varying float k,id; ${cols} void main(){
      vec2 uv=vUv*2.-1.;
      float r=length(uv), R=.35+(1.-k)*.6, aa=.6*fwidth(r);
      float wave=1.-smoothstep(.013-aa,.013+aa,abs(r-R));
      float halo=1.-smoothstep(.0,.115,abs(r-R));
      vec2 dir=abs(uv)/max(r,.001);
      float slit=min(abs(dir.x-dir.y),min(dir.x,dir.y));
      float spokes=(1.-smoothstep(.016,.054,slit))*(1.-smoothstep(.012,.085,abs(r-R-.064)));
      float iris=1.-smoothstep(.0,.045+aa,abs(r-R*.78));
      float arc=smoothstep(.12,.22,slit);
      vec3 c=lc(id)*(.8*wave+.56*halo+iris*.8*arc+exp(-r*r*6.)*.87);
      c+=(lc(id)+.52)*(spokes+.36*wave);
      gl_FragColor=vec4(c*k*k*1.26,1.);
    }`, ADD, this.u), n); for (let i = 0; i < n; i++) this.ring.setMatrixAt(i, new THREE.Matrix4().makeTranslation(i - mid, 0.06, 0)); this.ring.frustumCulled = false; this.ring.renderOrder = 7; S.add(this.ring);
    this.sparks = new Sparks(S, 700, 1); this.press = Array(n).fill(0); this.hit = Array(n).fill(0); this.bump = 0; this.c = COL.map(c => new THREE.Color(...c)); this.M = new THREE.Matrix4();
    this.padG = [new THREE.ShapeGeometry(pick(0.98), 10).rotateX(-Math.PI / 2), new THREE.CircleGeometry(0.44, 40).rotateX(-Math.PI / 2)];
    this.ready = model('manche').then(({ G }) => { this.G = G; this.own(this.claws, G.dent); this.setShape(this.shape); this.miroir(this.gauche); });
  }
  own(m, g) { const q = g.clone(); if (!q.attributes.normal) q.computeVertexNormals(); if (m.userData.I) q.setAttribute('aI', m.userData.I); m.geometry.dispose(); m.geometry = q; }
  // forme des notes : galet, vinyle, gemme ou médiator
  setShape(id) { const s = SHAPES[id] || SHAPES.galet, G = this.G; this.shape = id; this.uRn.value = s.rune; if (!G || this.drawnShape === s) return; this.drawnShape = s; this.own(this.notes, G[s.k || 'note']); this.own(this.fnotes, G[s.k ? s.k + '_f' : 'fureur']); for (const r of this.rec) { this.own(r.m, G[s.k ? s.k + '_c' : 'cible']); r.pad.geometry = this.padG[s.round ? 1 : 0]; } }
  couleurs(k) { const C = (COLS[k] || COLS.larsen)[this.n]; if (this.pal === k) return; this.pal = k; this.contrast.value = k === 'contraste' && this.n === 5 ? 1 : 0; C.forEach((c, i) => { this.LC.value[i].set(...c); this.c[i].setRGB(...c); this.rec[i].uu.uC.value.set(...c); }); }
  // cote : 0 plein écran, -1 moitié gauche, 1 moitié droite (deux manches côte à côte)
  // manche de gaucher : l'image est retournée à la projection, les faces avant deviennent donc les faces arrière
  miroir(v) { this.gauche = !!v; this.scene.traverse(o => { const m = o.material; if (!m || m.side === THREE.DoubleSide || !!m.userData.inv === this.gauche) return; m.userData.inv = this.gauche; m.side = m.side === THREE.BackSide ? THREE.FrontSide : THREE.BackSide; m.needsUpdate = true; }); }
  resize(w, h, cote = 0) {
    this.w = w; this.h = h; this.cote = cote; const a = w / h / (cote ? 2 : 1), p = a < 0.9, tn = Math.tan(25 * Math.PI / 180), hy = p ? 0.60 : 0.62, fr = p ? 0.95 : Math.min(0.94, (0.4 + this.n * 0.1) / a), th = (p ? 17 : 19) * Math.PI / 180, fy = p ? 0.04 : 0.16; const d = (this.n / 2 + 0.3) / (fr * a * tn), de = Math.atan(hy * tn), R = d / Math.cos(de), H = R * Math.sin(th + de), D = R * Math.cos(th + de), ga = th - Math.atan(fy * tn);
    this.L = H / Math.tan(ga) - D; this.cam.aspect = a; this.cam.position.set(0, H, D); this.cam.rotation.set(-th, 0, 0); this.cam.updateProjectionMatrix(); if (this.gauche) { const e = this.cam.projectionMatrix.elements; e[0] *= -1; e[4] *= -1; e[8] *= -1; e[12] *= -1; this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert(); } if (cote) { this.cam.projectionMatrix.premultiply(new THREE.Matrix4().set(0.5, 0, 0, 0.5 * cote, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)); this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert(); } this.cam.updateMatrixWorld(); this.u.uL.value = this.L; this.hitY = 0.5 + hy / 2;
  }
  // position écran d'une cible, en pixels
  at(l, z = 0) { const v = new THREE.Vector3(l - this.mid, 0.05, z).project(this.cam); return [(v.x * 0.5 + 0.5) * this.w, (0.5 - v.y * 0.5) * this.h]; }
  strike(l, fury, big) { this.hit[l] = 1; const c = fury ? new THREE.Color(0.35, 0.8, 1.6) : this.c[l]; this.sparks.burst(big ? 16 : 9, { x: l - this.mid, y: 0.12, z: 0 }, 3.6, c, { up: 1.6, life: 0.55, size: 0.10, grav: 11 }); }
  strum() { this.bump = 1; this.uB.value = 1; }
  z(dy) { return -dy / this.vis * this.L; } // dy : distance de défilement (voir flow.js)
  update(t, dt, G) {
    const u = this.u, { M, tI, notes, fnotes, claws } = this, nI = notes.userData.I, fI = fnotes.userData.I, dI = claws.userData.I; const fw = this.flow, y0 = fw.pos(t), sp = fw.speed(t); u.uPos.value = y0 / this.vis * this.L; u.uVis.value = this.vis; u.uFast.value += (clamp((sp - 1.12) * 1.7) - u.uFast.value) * (1 - Math.exp(-dt * 4)); this.rush *= Math.exp(-dt * 1.1); u.uRush.value += (this.rush - u.uRush.value) * (1 - Math.exp(-dt * 9)); this.filets.visible = u.uFast.value > 0.02 || u.uRush.value > 0.02; const brume = u.uBrume.value; this.uB.value *= Math.exp(-dt * 10); this.bump *= Math.exp(-dt * 14); for (let i = 0; i < this.n; i++) { this.press[i] += ((G.down[i] ? 1 : 0) - this.press[i]) * (1 - Math.exp(-dt * (G.down[i] ? 60 : 16))); this.hit[i] *= Math.exp(-dt * 8); const h = G.held?.[i]; if (h) { this.hit[i] = Math.max(this.hit[i], 0.55); if (Math.random() < dt * 32) this.sparks.burst(2, { x: i - this.mid, y: 0.1, z: 0 }, 3, this.c[i], { up: 1.7, life: 0.5, size: 0.08, grav: 9 }); } const r = this.rec[i]; r.uu.uPr.value = this.press[i]; r.uu.uHi.value = this.hit[i]; r.m.position.y = 0.05 - this.press[i] * 0.06 + this.bump * 0.05; r.m.position.z = this.bump * 0.07; this.fl[i].value = clamp(this.hit[i] * 1.2 - 0.12) * (h ? 1.15 : 0.8); this.flames[i].visible = this.fl[i].value >= 0.01; }
    this.ring.visible = this.hit.some(k => k > .01);
    for (let i = 0; i < this.n; i++) { u.uP.value[i] = this.press[i]; u.uH.value[i] = this.hit[i]; } u.uMeter.value += (G.meter - u.uMeter.value) * (1 - Math.exp(-dt * 6));
    // griffes et traits : ils défilent avec les temps du morceau
    const B = this.beats, hw = this.n / 2 + 0.15, vis = this.vis, vb = vis * (brume ? 0.5 : 1), far = t + vis / 0.6, bI = this.bI; let c = 0, e = 0; for (let b = Math.max(0, this.last(B, t - 0.6, x => x)); b < B.length && B[b] < far && c < MAXD - 1; b++) { const dl = fw.pos(B[b]) - y0; if (dl > vis) break; const z = this.z(dl); if (z > 5) continue; const big = b % 4 === 0, a = clamp((1 - dl / vis) * 3.2) * u.uShow.value; for (const s of [-1, 1]) { M.makeScale(s, big ? 1 : 0.5, big ? 1 : 0.7).setPosition(s * hw, 0.0, z); claws.setMatrixAt(c, M); dI.setXY(c++, a, big ? 1 : 0.4); } M.makeTranslation(0, 0.004, z); this.bars.setMatrixAt(e, M); bI.setXY(e++, a, big ? 1 : 0); } claws.count = c; this.bars.count = e; claws.instanceMatrix.needsUpdate = dI.needsUpdate = this.bars.instanceMatrix.needsUpdate = bI.needsUpdate = true;
    // roulements
    if (!G.spinL) { const m = new Map(); for (const o of G.notes) if (o.r) { const g = m.get(o.r) || m.set(o.r, { id: o.r, a: o.t, z: o.t, l: new Set() }).get(o.r); g.z = o.t; g.l.add(o.l); } G.spinL = [...m.values()].map(g => ({ ...g, l: [...g.l] })); }
    let rc = 0; for (const g of G.spinL) { if (g.z < t - 0.1) continue; if (g.a > far || rc >= MAXR - 2) break; const on = G.spin?.id === g.id, a = this.z(Math.max(on ? 0 : -9, fw.pos(g.a) - y0)), z = this.z(Math.min(fw.pos(g.z) - y0, vb)); if (a - z < 0.05) continue; for (const l of g.l) { if (rc === MAXR) break; const s = Math.min(a, 4) - z + 0.96; M.makeScale(0.86, 1, s).setPosition(l - this.mid, 0.02, Math.min(a, 4) + 0.48); this.spins.setMatrixAt(rc, M); this.rI.setXYZW(rc++, l, on ? 1 : 0, s, clamp((1 + a / this.L) * 3)); } } this.spins.count = rc; this.spins.instanceMatrix.needsUpdate = this.rI.needsUpdate = true;
    // Les débuts sont triés, les fins peuvent se chevaucher sur d'autres cordes.
    // L'enveloppe des fins permet d'arrêter le parcours sans perdre de longue tenue.
    const N = G.notes;
    if (this.chart !== N || this.ends.length !== N.length) {
      this.chart = N;
      this.ends = new Float64Array(N.length);
      let end = -Infinity;
      for (let i = 0; i < N.length; i++) this.ends[i] = end = Math.max(end, N[i].t + (N[i].d || 0));
    }
    let n = 0, k = 0, q = 0; for (let i = Math.min(N.length - 1, this.last(N, far)); i >= 0; i--) { const o = N[i], tl = o.t - t; if (this.ends[i] < t - .4) break; const dl = fw.pos(o.t) - y0; if (dl > vis * (brume ? 0.62 : 1)) continue; const fade = brume ? clamp((0.5 - dl / vis) * 6) : clamp((1 - dl / vis) * 4), x = o.l - this.mid, fz = o.sp && !G.spLost?.has(o.sp) ? 1 : 0;
      if (o.d && k < MAXT && tl + o.d > -0.35 && !o.done) { const a = o.st === 1 ? 0 : Math.min(this.z(dl), 3), b = this.z(Math.min(fw.pos(o.t + o.d) - y0, vb)); if (a - b > 0.02) { M.makeScale(0.34 * (o.st === 1 && this.vibre ? 1 + this.vibre * 0.5 * Math.sin(t * 42) : 1), 1, a - b).setPosition(x, 0.03, a); this.trails.setMatrixAt(k, M); tI.setXYZW(k, o.l, o.st === 1 ? (G.fury ? 2 : 1) : 0, o.st === 2 ? 1 : 0, dl > vis * (brume ? 0.3 : 0.72) ? fade : 0.95); k++; } }
      if (o.st || n >= MAXN) { if (!(o.st === 2 && tl > -0.4 && n < MAXN)) continue; } if (tl < -0.4) continue; const z = this.z(dl), dead = o.st === 2 ? 1 : 0, sc = o.r && i && this.inner(N, i) ? 0.7 : 1; M.makeScale(sc, sc, sc).setPosition(x, 0.05 - (dead ? Math.min(0.5, -tl) * 0.4 : 0), z); const A = o.l + (o.h ? 8 : 0), al = dead ? clamp(1 + tl * 2.6) : fade; if (fz && q < MAXF) { fnotes.setMatrixAt(q, M); fI.setXYZW(q++, A, 1, dead, al); } else { notes.setMatrixAt(n, M); nI.setXYZW(n++, A, G.fury ? 0.6 : 0, dead, al); } }
    notes.count = n; fnotes.count = q; this.trails.count = k; notes.instanceMatrix.needsUpdate = fnotes.instanceMatrix.needsUpdate = this.trails.instanceMatrix.needsUpdate = nI.needsUpdate = fI.needsUpdate = tI.needsUpdate = true; this.sparks.flush();
  }
  inner(N, i) { const o = N[i]; for (let j = i - 1; j >= 0 && N[j].t > o.t - 0.4; j--) if (N[j].r === o.r && N[j].t < o.t - 0.004) return true; return false; }
  last(N, t, get = x => x.t) { let l = 0, h = N.length; while (l < h) { const m = (l + h) >> 1; if (get(N[m]) <= t) l = m + 1; else h = m; } return l - 1; }
}
