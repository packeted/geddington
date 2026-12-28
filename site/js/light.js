// Light shared by every surface: the sun with soft cascaded shadows, sky light dimmed by what stands around, haze.
import * as THREE from 'three';
const V3 = THREE.Vector3, V4 = THREE.Vector4, M4 = THREE.Matrix4, v = (x) => ({ value: x });
export const U = { uSunW: v(new V3(.4, .6, .3)), uSunV: v(new V3()), uSunCol: v(new V3(3, 2.8, 2.5)), uSh0: v(null), uSh1: v(null), uSh2: v(null), uSh3: v(null), uShM: v([new M4, new M4, new M4, new M4]), uShK: v([new V4, new V4, new V4, new V4]), uShN: v(4), uSkyMap: v(null), uSkyBox: v(new V4(0, 0, 1, 1)), uEnvK: v(1), uIn: v([0, 0, 0, 0, 0, 0].map(() => new V4)), uInH: v([0, 0, 0, 0, 0, 0].map(() => new V4)), uInA: v([0, 0, 0, 0, 0, 0].map(() => new THREE.Vector2(1, 0))), uInK: v([0, 0, 0, 0, 0, 0]), uTime: v(0), uWet: v(0), uJit: v(0), uFogC: v(new V3(.5, .55, .6)), uFogS: v(new V3(1, .9, .7)), uFog: v(new V4(.002, .03, 0, 0)), uCamW: v(new V3()), uBounce: v(new V3(.1, .09, .07)), uSnow: v(0), uInv: v(new M4), uPVp: v(new M4) };
/** A phone or tablet: the same scene, with fewer samples where a small screen hides the difference. */
export const LITE = globalThis.matchMedia?.('(pointer:coarse)').matches; const TAPS = LITE ? 6 : 9;
export const SHADOW = `
uniform highp sampler2DShadow uSh0,uSh1,uSh2,uSh3;uniform mat4 uShM[4];uniform vec4 uShK[4];uniform float uJit;uniform int uShN;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float tapSh(int i,vec3 p){return i==0?texture(uSh0,p):i==1?texture(uSh1,p):i==2?texture(uSh2,p):texture(uSh3,p);}
float sunOne(vec3 w){for(int i=0;i<uShN;i++){vec3 p=(uShM[i]*vec4(w,1.)).xyz*.5+.5;if(p.x>.004&&p.y>.004&&p.x<.996&&p.y<.996&&p.z<1.)return tapSh(i,vec3(p.xy,p.z-.0003));}return 1.;}
float sunShade(vec3 w,vec3 n,float ndl){
 for(int i=0;i<uShN;i++){vec4 k=uShK[i];vec3 o=w+n*k.z*(1.6-ndl);vec3 p=(uShM[i]*vec4(o,1.)).xyz;p.xy=p.xy*.5+.5;p.z=p.z*.5+.5;
  if(p.x>.006&&p.y>.006&&p.x<.994&&p.y<.994&&p.z<1.){float a=(ign(gl_FragCoord.xy)+uJit)*6.2831853,s=0.;float R=k.w;for(int j=0;j<${TAPS};j++){float r=sqrt((float(j)+.5)/${TAPS}.)*R,t=a+float(j)*2.39996;vec2 q=clamp(p.xy+vec2(cos(t),sin(t))*r,.003,.997);s+=tapSh(i,vec3(q,p.z-.00012));}return s/${TAPS}.;}}
 return 1.;}`;
export const HAZE = `
uniform vec3 uFogC,uFogS,uCamW,uSunW;uniform vec4 uFog;
vec4 haze(vec3 w){vec3 d=w-uCamW;float L=length(d);d/=max(L,1e-4);float h=uCamW.y,k=uFog.y,dy=d.y*k;float a=uFog.x*exp(-k*max(h,-20.))*(abs(dy*L)<1e-3?L:(1.-exp(-dy*L))/dy);float f=1.-exp(-max(a,0.));float s=max(dot(d,uSunW),0.);vec3 c=uFogC+uFogS*(pow(s,6.)*.35+pow(s,48.)*.6);return vec4(c,clamp(f,0.,.985));}`;
const FRAG = `
layout(location=1) out highp vec4 gN;layout(location=2) out lowp vec4 gA;layout(location=3) out mediump vec2 gV;
varying vec3 vW;uniform vec3 uSunV,uSunCol,uBounce,uSunW,uCamW;uniform sampler2D uSkyMap;uniform vec4 uSkyBox,uIn[6],uInH[6];uniform vec2 uInA[6];uniform float uInK[6];uniform float uEnvK,uTime,uWet,uSnow;
float gTrans=0.,gSky=1.,gAO=1.;
bool indoor(vec3 w){for(int i=0;i<6;i++)if(uInK[i]>0.&&(i<4||uInH[i].z>0.)){vec2 r=w.xz-uIn[i].xy;vec2 e=abs(vec2(r.x*uInA[i].x+r.y*uInA[i].y,-r.x*uInA[i].y+r.y*uInA[i].x));if(e.x<uIn[i].z+.02&&e.y<uIn[i].w+.02-(w.y-uInH[i].x)*uInH[i].z&&w.y>uInH[i].x&&w.y<uInH[i].y)return true;}return false;}
float skyVis(vec3 w,vec3 n){vec2 q=(w.xz-uSkyBox.xy)*uSkyBox.zw;vec4 s=texture2D(uSkyMap,q);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;float h=w.y-s.g;float open=mix(s.r,1.,smoothstep(0.,1.,h/max(s.b,.5)));vec2 q2=q+n.xz*2.2*uSkyBox.zw;open=min(1.,mix(open,mix(texture2D(uSkyMap,q2).r,1.,smoothstep(0.,1.,h/max(s.b,.5))),.6)+.03);for(int i=0;i<6;i++){if(uInK[i]>0.){vec2 r=w.xz-uIn[i].xy;vec2 e=abs(vec2(r.x*uInA[i].x+r.y*uInA[i].y,-r.x*uInA[i].y+r.y*uInA[i].x));if(e.x<uIn[i].z&&e.y<uIn[i].w-(w.y-uInH[i].x)*uInH[i].z&&w.y>uInH[i].x&&w.y<uInH[i].y)open=uInK[i];}}return open;}
`;
/** Hook a standard material to the shared light. parts: {vdecl, vert (sets transformed/objectNormal), decl, surf (may set diffuseColor, roughnessFactor...), norm, emit, move (sets `was`, where the point stood a moment ago, for things that move by themselves)} */
export function wire(m, parts = {}, uni = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uni); const N = parts.world ?? '\n#ifdef USE_INSTANCING\nvW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n';
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uTime;\n' + (parts.move ? 'uniform mat4 uPVp;varying vec3 vC0,vC1;' : '') + (parts.vdecl || '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (parts.vnorm || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (parts.vert || '')).replace('#include <project_vertex>', '#include <project_vertex>\n' + N + (parts.move ? `{${parts.move}vC0=(uPVp*vec4(was,1.)).xyw;vC1=(uPVp*vec4(vW,1.)).xyw;}` : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (parts.move ? 'varying vec3 vC0,vC1;' : '') + FRAG + SHADOW + '\n' + (parts.decl || ''))
      .replace('#include <map_fragment>', parts.surf || '').replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (parts.rough || '')).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (parts.metal || ''))
      .replace('#include <normal_fragment_maps>', parts.norm || '').replace('#include <emissivemap_fragment>', parts.emit || '')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        vec3 wN=inverseTransformDirection(normal,viewMatrix);float nl=dot(normal,uSunV);float sh=0.;if(nl>-.35)sh=sunShade(vW,inverseTransformDirection(nonPerturbedNormal,viewMatrix),clamp(nl,0.,1.));
        {IncidentLight d2;d2.direction=uSunV;d2.color=uSunCol*sh;d2.visible=true;RE_Direct(d2,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
         if(gTrans>0.)reflectedLight.directDiffuse+=diffuseColor.rgb*uSunCol*sh*gTrans*(.35*max(0.,-nl)+.12*max(0.,.6+nl))*.3183;}`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        gSky=skyVis(vW,wN);{float o=gSky*gAO;if(indoor(vW)){float l=dot(iblIrradiance,vec3(.3,.5,.2));iblIrradiance=mix(iblIrradiance,vec3(1.04,1.,.92)*l,.8)*(1.-.3*max(wN.y,0.)*smoothstep(4.,8.,vW.y-6.));}iblIrradiance*=o*uEnvK;iblIrradiance+=uBounce*(.6-.4*wN.y)*o*3.1416;float so=clamp(o*1.25-.05,0.,1.);if(indoor(vW))radiance=mix(radiance,vec3(1.06,1.,.88)*dot(radiance,vec3(.3,.5,.2)),.85);radiance*=mix(so,so*so,.5)*uEnvK;}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        vec3 amb=reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular;float lt=dot(outgoingLight,vec3(.3,.6,.1));gl_FragColor=vec4(min(outgoingLight,vec3(400.)),clamp(dot(amb,vec3(.3,.6,.1))/max(lt,1e-4),0.,1.));gN=vec4(normal,roughnessFactor);gA=vec4(sqrt(clamp(diffuseColor.rgb,0.,1.)),metalnessFactor*.5+(gTrans>0.?.501:0.));gV=${parts.move ? '(vC0.xy/vC0.z-vC1.xy/vC1.z)*.5' : 'vec2(0.)'};`)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '').replace('#include <premultiplied_alpha_fragment>', '').replace('#include <dithering_fragment>', '');
  };
  m.customProgramCacheKey = () => parts.key || JSON.stringify(parts).length + (parts.surf || '').slice(0, 80); return m;
}
/** What draws a thing into the shadow map. */
export function shadowMat(parts = {}, uni = {}, side = THREE.DoubleSide) { return new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, ...uni }, side, defines: parts.defines || {}, vertexShader: `#include <common>\nuniform float uTime;varying vec2 vQ;${parts.vdecl || ''}\nvoid main(){vec3 objectNormal=normal;vec3 transformed=position;vQ=vec2(0);${parts.vnorm || ''}${parts.vert || ''}\n#ifdef USE_INSTANCING\ntransformed=(instanceMatrix*vec4(transformed,1.)).xyz;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}`, fragmentShader: `varying vec2 vQ;${parts.fdecl || ''}\nvoid main(){${parts.frag || ''}gl_FragColor=vec4(1.);}` }); }
export const plainShadow = shadowMat({}, {}, THREE.DoubleSide);
