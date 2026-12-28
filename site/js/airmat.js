// What the bomber is painted with: a skin with seams, wear and markings drawn into it, glass you can see through, and propellers turning too fast to see.
import * as THREE from 'three'; import { wire, U } from './light.js'; import { NOISE, BUMP, VD, VV, S } from './surf.js'; import { panes, PROPS } from './fort.js';
/** How the aircraft has moved since the last picture, so the smoothing between pictures follows it instead of smearing it. */
export const HOP = { value: new THREE.Matrix4() };
/* Kinds of surface (the code each face carries): 1 body, 2 and 3 top and underside of the wing, 4 fin, 5 and 6 tailplane, 7 engine cowling, 8 plain paint or metal, 9 inside. Measures are the aircraft's own metres. */
const SKIN = NOISE + BUMP + `varying vec2 vU;varying vec3 vTn;varying vec4 vEx;flat varying float vL;float sR=.6,sMe=0.;vec2 sN=vec2(0);
float cov(float d,float f){return clamp(.5-d/f,0.,1.);}
float ln(float d,float w,float f){return clamp((w*.5+f*.5-abs(d))/f,0.,1.)*min(1.,w/f*1.3+.12);}
float seam(float x,float P,float f,float k){float i=floor(x/P);return ln(x-(i+.5+(hs(vec2(i,k))-.5)*.4)*P,.011,f);}
float bx(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float st5(vec2 p){const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785);p.x=abs(p.x);p-=2.*max(dot(a,p),0.)*a;p-=2.*max(dot(b,p),0.)*b;p.x=abs(p.x);p.y-=1.;vec2 e=.382*vec2(.587785,.809017)-vec2(0.,1.);float h=clamp(dot(p,e)/dot(e,e),0.,1.);return length(p-e*h)*sign(p.y*e.x-p.x*e.y);}
/* the national mark, and the group's: a black P on a white triangle */
void star(inout vec3 c,vec2 p,float f){vec2 q=vec2(abs(p.x)-1.43,p.y);float o=min(length(p)-1.03,bx(q,vec2(.67,.35)));if(o>.1)return;c=mix(c,vec3(.017,.027,.062),cov(o,f));float w=min(st5(p/.98)*.98,max(bx(q,vec2(.57,.25)),1.03-length(p)));c=mix(c,vec3(.60,.59,.53),cov(w,f));}
void tri(inout vec3 c,vec2 p,float f){float t=max(-p.y-.62,abs(p.x)*.867+p.y*.498-.498);if(t>.1)return;c=mix(c,vec3(.62,.61,.55),cov(t,f));vec2 q=p-vec2(.02,.12);float g=min(bx(p-vec2(-.13,-.07),vec2(.075,.43)),q.x>0.?abs(length(q)-.17)-.068:min(bx(q-vec2(-.05,.17),vec2(.06,.068)),bx(q-vec2(-.05,-.17),vec2(.06,.068))));c=mix(c,vec3(.012),cov(g,f));}
/* a flush window: dark glass with a thin frame */
void win(inout vec3 c,inout float g,vec2 p,vec4 r,float f){float d=bx(p-r.xy,r.zw-.05)-.05;c=mix(c,vec3(.045,.043,.028),cov(d-.035,f));float k=cov(d,f);c=mix(c,vec3(.012,.016,.018),k);g=max(g,k);}
`;
const PAINT = `
vec2 p=vU;float cd=length(vW-uCamW),K=floor(vEx.y+.5),r=vEx.z;vec2 fw=max(fwidth(p),vec2(1e-4));float f=max(fw.x,fw.y),gl=0.,ch=0.,L=0.,near=1.-smoothstep(9.,22.,cd);vec3 c=vTn;gAO=vEx.w;
if(K<7.5){
 float a=fb(p*vec2(.45,.8)+r*37.),b=ns(p*vec2(2.1,2.9)+r*11.),t=ns(p*17.+r*5.),z=ns(p*vec2(61.,53.)+r*9.)*.6+ns(p*vec2(23.,29.)+r*3.)*.4;
 vec3 od=mix(vec3(.060,.060,.030),vec3(.084,.080,.045),a*.75+b*.25),gr=mix(vec3(.165,.187,.205),vec3(.225,.245,.260),a*.7+.3*b);float low=0.,dirt=0.,soot=0.;
 if(K<1.5){float s=sign(p.y),h=abs(p.y),R=1.2*clamp(1.-(-p.x-3.)*.062,.4,1.),y=cos(h)*R;low=smoothstep(-.05,.05,h-2.02-.11*sin(p.x*1.7+s)-.07*sin(p.x*4.1)+(b-.5)*.12);
  float fy=max(fw.y*1.2,1e-4);L=max(seam(p.x,1.02,fw.x,3.),ln(fract(h/.4488+.5)-.5,.009,max(fw.y/.4488,1e-4))*.75);L=max(L,.35*near*ln(fract(p.x/.51)-.5,.02,fw.x/.51));
  vec3 q=vec3(p.x,y,s);float fq=max(fw.x,fw.y*R*sin(h)+1e-4);
  win(c,gl,q.xy,vec4(6.98,.12,.17,.17),fq);
 c=mix(od,gr,low);
  win(c,gl,q.xy,vec4(7.0,.14,.15,.15),fq);win(c,gl,q.xy,vec4(6.18,.16,.36,.24),fq);win(c,gl,q.xy,vec4(5.42,.24,.15,.13),fq);win(c,gl,q.xy,vec4(-1.15,.40,.20,.17),fq);win(c,gl,q.xy,vec4(s>0.?-5.55:-6.05,.14,.46,.29),fq);win(c,gl,vec2(p.x,h),vec4(-1.1,.0,.62,.30),max(fw.x,fw.y));
  if(s>0.){float d=abs(bx(q.xy-vec2(-8.72,.03),vec2(.34,.44)));L=max(L,ln(d,.02,fq));}
  L*=1.-gl;star(c,vec2(-(p.x+7.32)*s,((1.42-h)*.86))/.53,fq/.53);
  dirt=smoothstep(.55,.9,ns(vec2(p.x*.9,h*7.)))*low*.5;ch=smoothstep(.80,.88,z*.8+b*.2+.10*smoothstep(6.9,7.5,p.x)-.02);}
 else if(K<3.5){float s=abs(p.x),R=sign(p.x),le=3.44-.148*s,te=-2.65+.106*s,w=le-te,q=(le-p.y)/w;low=K>2.5?1.:0.;c=low>.5?gr:od;float ed=min(q,1.-q)*w;if(low<.5)c=mix(c,vec3(.030,.052,.024),smoothstep(.50,.62,ns(vec2(s*.62,R*7.+step(.5,q)*13.))*.8+.2*b)*smoothstep(1.05,.62,ed+.35*ns(vec2(s*2.1,q*3.))));
  float fc=fw.y/w+fw.x*.03;L=max(max(ln(q-.13,.011/w,fc),ln(q-.33,.011/w,fc)),max(ln(q-.52,.011/w,fc),ln(q-.68,.011/w,fc)))*step(q,.79)*.8;L=max(L,seam(s,.92,fw.x,floor(q*3.1)+low*9.)*step(q,.79));
  float al=step(9.05,s)*step(s,14.4)*step(.795,q),fl=step(1.55,s)*step(s,8.95)*step(.80,q)*low;if(al>.5||fl>.5){c*=al>.5?1.1:.97;float rb=abs(fract(s/.34)-.5);c*=1.-.10*al*smoothstep(.12,.0,rb)*(1.-smoothstep(.1,.5,fw.x/.34));L=0.;}
  L=max(L,ln(q-.795,.03/w,fc)*step(1.55-low*.1,s)*step(s,14.4)*(s>9.05?1.:low));L=max(L,max(ln(s-9.05,.028,fw.x),ln(s-14.4,.028,fw.x))*step(.795,q));if(R<0.)L=max(L,ln(bx(vec2(s-10.3,q-.955),vec2(.62,.028)),.016,fw.x));
  for(int i=0;i<2;i++){float e=s-(i<1?4.25:7.95),g=smoothstep(1.35-low*.9,-.6,p.y);soot=max(soot,g*exp(-e*e*(low>.5?9.:5.))*(low>.5?.8:.34)*(.55+.6*ns(vec2(e*9.,p.y*.7))));L=max(L,low<.5?ln(length(vec2(e+1.35,p.y-.35))-.1,.014,f):0.);}
  if(low<.5){soot=max(soot,.42*smoothstep(1.9,1.75,s)*step(.12,q)*step(q,.62)*(.7+.5*t));star(c,vec2(p.x+10.65,p.y-.22)/.98,f/.98);tri(c,vec2(p.x-10.95,p.y-.1)/1.28,f/1.28);}else star(c,vec2(p.x-10.65,p.y-.22)/.98,f/.98);
  {float d=bx(vec2(s-9.62,q-.004),vec2(.2,.018));gl=cov(d*3.,fw.x*2.);c=mix(c,vec3(.02,.024,.026),gl);}
  ch=smoothstep(.79,.87,z*.78+b*.22+.17*smoothstep(.03,.0,q)+.09*smoothstep(2.6,1.3,s)*(1.-low)*smoothstep(.7,.2,q)-.03);}
 else if(K<4.5){c=od;float y=p.y,hx=-12.78+.02*y;c=mix(c,vec3(.030,.052,.024),smoothstep(.52,.64,ns(vec2(y*.8,3.)))*smoothstep(.8,.3,min(p.x+13.95,20.)));float ru=step(p.x,hx);L=max(seam(y,.62,fw.y,5.),seam(p.x,.9,fw.x,7.))*(1.-ru);if(ru>.5){c*=1.07;c*=1.-.1*smoothstep(.13,.0,abs(fract(y/.31)-.5))*(1.-smoothstep(.1,.5,fw.y/.31));}L=max(L,ln(p.x-hx,.034,fw.x));L=max(L,ln(bx(vec2(p.x+13.62,y-1.75),vec2(.14,.42)),.016,f));tri(c,vec2((p.x+12.3)*(r>.5?1.:-1.),y-3.02)/.98,f/.98);ch=smoothstep(.83,.9,z*.8+b*.2);}
 else if(K<6.5){float s=abs(p.x),hx=-12.05-.02*s;low=K>5.5?1.:0.;c=low>.5?gr:od;float el=step(p.y,hx)*step(.55,s);L=max(seam(s,.8,fw.x,9.),seam(p.y,.75,fw.y,4.))*(1.-el);if(el>.5){c*=1.08;c*=1.-.1*smoothstep(.13,.0,abs(fract(s/.31)-.5))*(1.-smoothstep(.1,.5,fw.x/.31));}L=max(L,ln(p.y-hx,.034,fw.y)*step(.55,s));L=max(L,ln(bx(vec2(s-1.5,p.y+13.0),vec2(.6,.1)),.016,f));ch=smoothstep(.83,.9,z*.8+b*.2);}
 else{float d=p.x,h=abs(p.y);low=smoothstep(-.05,.05,h-1.98+(b-.5)*.2+.1*sin(d*2.));c=mix(od,gr,low);float fg=fw.y/.2094;L=max(ln(d-.98,.02,fw.x),ln(d-1.27,.035,fw.x));L=max(L,step(.98,d)*step(d,1.27)*ln(fract(p.y/.2094)-.5,.07,fg)*step(h,2.5));L=max(L,ln(fract(p.y/1.0472+.25)-.5,.012,fw.y/1.0472)*step(d,.98)*.9);L=max(L,seam(d-1.27,.78,fw.x,2.)*step(1.3,d));L=max(L,ln(d-.16,.012,fw.x)*.6);
  dirt=smoothstep(.40,.85,ns(vec2(h*7.+r*31.,d*.55)))*smoothstep(.3,1.5,d)*(.35+.65*smoothstep(1.,2.4,h));soot=smoothstep(1.3,3.2,d)*smoothstep(1.9,2.8,h)*.5;ch=smoothstep(.80,.88,z*.8+b*.2+.13*smoothstep(.07,.0,d)-.02);}
 c*=1.-.62*L*(low>.5?.8:1.);c=mix(c,vec3(.022,.019,.014),clamp(dirt*.45+soot*.72,0.,.85));ch*=(1.-gl)*(1.-smoothstep(16.,42.,cd)*.6);c=mix(c,vec3(.30,.31,.32),ch*.62);sMe=ch*.45;c*=.94+.12*t*near;
 sR=mix(.60+.12*a-.1*b,.055,gl);sR=mix(sR,.4,ch);sN=(vec2(ns(p*vec2(3.3,2.4)+r*7.),ns(p*vec2(2.4,3.3)+r*7.+40.))-.5)*.05*(1.-gl);
 if(!gl_FrontFacing){float fr=max(smoothstep(.13,.07,abs(fract(p.x/.46)-.5)),smoothstep(.12,.06,abs(fract(p.y/.2618)-.5)));c=mix(vec3(.060,.068,.040),vec3(.10,.105,.07),fr);if(gl>.5&&K<1.5)discard;sR=.7;sMe=0.;gAO=K<1.5?.42:.5;sN=vec2(0.);}
}else{if(vL>32.5&&vL<33.5){sMe=1.;c*=.8+.35*ns(p*23.);}else c*=.9+.2*ns(p*9.);sR=r;}
diffuseColor.rgb=c;`;
let mat = null;
export const airMat = () => mat ??= wire(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), { key: 'air', vdecl: VD + 'uniform mat4 uHop;', vert: VV, move: 'vec3 was=(uHop*vec4(vW,1.)).xyz;', decl: SKIN, surf: PAINT, rough: 'roughnessFactor=clamp(sR,.04,1.);', metal: 'metalnessFactor=sMe;', norm: 'normal=bump(normal,vU,sN,1.);' }, { ...S, uHop: HOP });
/* ---- glass and propellers, laid over the finished picture ---- */
const SEE = `precision highp float;uniform highp sampler2D dT;uniform vec2 px,nf;uniform vec3 uSunCol,uFogC,uSunW,uCamW,uBounce;uniform float uTime;in vec3 W,N;in vec2 q;in float D;flat in float id;layout(location=0) out vec4 o;float deep(){return nf.x*nf.y/(nf.y-texture(dT,gl_FragCoord.xy*px).r*(nf.y-nf.x));}
vec3 sky(vec3 r){vec3 h=uFogC*1.1,z=uFogC*vec3(.36,.56,.92),g=uFogC*vec3(.20,.24,.10)+uBounce*.5;return mix(g,mix(h,z,pow(clamp(r.y,0.,1.),.55)),smoothstep(-.10,.05,r.y));}`;
const VS = 'out vec3 W,N;out vec2 q;out float D;flat out float id;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=mat3(modelMatrix)*normal;q=uv;id=floor(position.x);vec4 v=viewMatrix*w;D=-v.z;gl_Position=projectionMatrix*v;}';
const GLASS = SEE + `void main(){if(deep()<D-.012)discard;vec3 V=normalize(W-uCamW),n=normalize(N);float in1=step(0.,dot(n,V));if(in1>.5)n=-n;float c=-dot(n,V),F=min(1.,(.045+.955*pow(1.-c,5.))*1.7);vec3 R=reflect(V,n);float s=max(dot(R,uSunW),0.);vec3 k=sky(R)*F+uSunCol*(pow(s,1400.)*5.+pow(s,90.)*.05)*(1.-in1);o=vec4(k,clamp(F+.055,0.,1.));}`;
const BLADE = SEE + `void main(){float r=length(q);if(r>1.8||deep()<D-.03)discard;float a=atan(q.y,q.x),t=1.5*a+uTime*5.3+id*1.7,b=pow(abs(cos(t)),7.),l=smoothstep(1.62,1.65,r),k=(.075+.21*b)*smoothstep(1.9,.5,r)*smoothstep(.12,.22,r)*(1.-smoothstep(1.745,1.785,r));vec3 li=uFogC*.55+uSunCol*.10,c=mix(vec3(.030),vec3(.42,.30,.03),l*.8);float g=pow(abs(cos(a-.9)),36.)*.035*smoothstep(1.75,.3,r);k*=mix(1.,1.25,l);o=vec4(c*li*k+uSunCol*g*.35,k);}`;
let air = null;
/** The see-through parts of the aircraft: one set, kept and moved. set(M) puts them where the aircraft is. */
export function airGlass(gfx) {
  if (air) return air; const u = { dT: gfx.C.dT, px: gfx.C.px, nf: { value: new THREE.Vector2(.1, 5200) }, uSunCol: U.uSunCol, uFogC: U.uFogC, uSunW: U.uSunW, uCamW: U.uCamW, uBounce: U.uBounce, uTime: U.uTime }, mk = (g, f, order) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VS, fragmentShader: f, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = order; m.visible = false; gfx.fx.add(m); return m; };
  const P = [], T = [], I = [], n = 40, N = []; for (const [x, y, z] of PROPS) { const b = P.length / 3; P.push(x, y, z); T.push(0, 0); N.push(0, 0, 1); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a) * 1.83, s = Math.sin(a) * 1.83; P.push(x + c, y + s, z); T.push(c, s); N.push(0, 0, 1); I.push(b, b + 1 + i, b + 1 + (i + 1) % n); } } const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); d.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); d.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); d.setIndex(I);
  const A = [mk(panes().geo(), GLASS, 4), mk(d, BLADE, 5)]; return air = { set(M) { for (const m of A) { m.matrix.copy(M); m.matrixWorldNeedsUpdate = true; } }, show(v) { for (const m of A) m.visible = v; }, all: A };
}
/** Get the graphics card ready to paint the aircraft before it is first seen, so the flight does not begin with a stall. */
export async function ready(g, flock) {
  const r = g.r, q = flock.set(-1, 0), was = r.getRenderTarget(), J = []; if (!q.cap) flock.grow(q, 1); const go = (t, o, s) => { r.setRenderTarget(t); J.push(r.compileAsync(o, g.cam, s)); }; go(g.gb, q.o, g.scene); for (const m of airGlass(g).all) go(g.hd, m, g.fx); r.setRenderTarget(was); await Promise.race([Promise.all(J), new Promise(ok => setTimeout(ok, 9000))]);
}
