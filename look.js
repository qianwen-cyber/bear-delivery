// Shared look: sky, fog, facade / ground / water shaders, final colour grade.
import * as THREE from 'three';
const C = h => new THREE.Color(h);
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: new THREE.Vector3(-.5, .25, -.8).normalize() }, uMoon: { value: new THREE.Vector3(.45, .55, .7).normalize() },
  uFogA: { value: C('#a9b3ad') }, uFogS: { value: C('#ffc68a') }, uFogD: { value: .0011 }, uZen: { value: C('#4f86a0') }, uMid: { value: C('#e3b48c') }, uHor: { value: C('#ffcf8f') },
  uSunC: { value: C('#ffb066') }, uSunVis: { value: 1 }, uDisc: { value: 1 }
};
export const NOISE = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const FOGU = `uniform float uTime,uNight,uFogD;uniform vec3 uSun,uFogA,uFogS;`;
export const FOGF = `
vec3 mistFog(vec3 col,vec3 w){vec3 d=w-cameraPosition;float L=length(d);vec3 r=d/max(L,.001);
 float hf=exp(-max(cameraPosition.y,0.)*.011);float k=r.y*.011*L;float hi=abs(k)<.001?1.:(1.-exp(-k))/k;
 float f=1.-exp(-(L*uFogD+L*.0021*hf*clamp(hi,0.,6.)));
 float s=pow(max(dot(normalize(vec3(r.x,r.y*.5,r.z)),normalize(vec3(uSun.x,uSun.y*.5,uSun.z))),0.),4.);
 return mix(col,mix(uFogA,uFogS,s),clamp(f,0.,.985));}`;
// Adds the shared fog and any extra code to a standard material.
export function dress(m, o = {}) {
  m.fog = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + (o.vpars || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp=transpose(mat3(viewMatrix))*mvPosition.xyz+cameraPosition;' + (o.vert || ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + FOGU + NOISE + FOGF + (o.fpars || ''))
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.color || ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || ''))
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.metal || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emissive || ''))
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{vec3 k=gl_FragColor.rgb;if(!(k.r+k.g+k.b<1e5))k=vec3(0.);gl_FragColor.rgb=mistFog(clamp(k,0.,40.),vWp);}');
  };
  m.customProgramCacheKey = () => o.key || 'mist'; return m;
}
// Building facades: every window is a small ray-traced room, so depth shifts as you fly past.
export const facade = () => dress(new THREE.MeshStandardMaterial({ roughness: .85 }), {
  key: 'facade',
  vpars: 'attribute vec3 aSize;attribute vec4 aSeed;attribute vec2 aGlow;flat varying vec2 vGl;varying vec3 vB;flat varying vec3 vNo;flat varying vec3 vSz;flat varying vec4 vSeed;',
  vert: 'vB=position*aSize;vNo=normal;vSz=aSize;vSeed=aSeed;vGl=aGlow;',
  fpars: `flat varying vec2 vGl;varying vec3 vB;flat varying vec3 vNo;flat varying vec3 vSz;flat varying vec4 vSeed;float gR,gM;vec3 gE;vec3 gN;
  vec3 pal(float s){ if(s<.14)return vec3(.78,.70,.58); if(s<.28)return vec3(.62,.34,.25); if(s<.42)return vec3(.82,.80,.74); if(s<.56)return vec3(.36,.50,.49); if(s<.70)return vec3(.86,.74,.58); if(s<.84)return vec3(.52,.53,.55); return vec3(.74,.50,.42);}
  vec3 lampc(float h){ return h<.55?vec3(1.,.66,.33):h<.8?vec3(1.,.82,.58):h<.93?vec3(.72,.92,1.):vec3(1.,.45,.38);}`,
  color: `{
   float style=floor(vSeed.x+.5),sd=vSeed.y;gR=.86;gM=0.;gE=vec3(0.);gN=vec3(0.);vec3 wall=pal(vSeed.z);
   if(vNo.y>.5){ vec2 q=vWp.xz; float n=fbm(q*.35); vec2 g=abs(fract(q/2.4)-.5); float ln=smoothstep(.485,.5,max(g.x,g.y))*(1.-smoothstep(20.,90.,distance(cameraPosition,vWp)));
     diffuseColor.rgb=mix(vec3(.33,.33,.31),vec3(.47,.44,.39),n)*(1.-.35*ln); float pud=smoothstep(.56,.64,fbm(q*.12+sd*9.)); diffuseColor.rgb*=1.-.45*pud; gR=mix(.9,.12,pud); }
   else {
    bool sx=abs(vNo.x)>.5; float u=sx?vB.z:vB.x, fw=sx?vSz.z:vSz.x, y=vB.y+vSeed.w; vec3 T=sx?vec3(0,0,1):vec3(1,0,0);
    float fid=(sx?1.:2.)+(vNo.x+vNo.z)*3.+sd*91.;
    float fh=style<.5?3.3:style<1.5?3.9:style<2.5?3.6:3.1, bw0=style<.5?3.2:style<1.5?1.9:style<2.5?6.:2.7;
    bool shop=y<4.6; if(shop){fh=4.6;bw0=5.2;}
    float nb=max(1.,floor(fw/bw0)),bw=fw/nb; float yy=shop?y:y-4.6; vec2 q=vec2(u/bw,yy/fh),id=floor(q),c=q-id; vec2 aa=max(fwidth(q),vec2(1e-4));
    vec2 lo,hi; if(shop){lo=vec2(.05,.06);hi=vec2(.95,.70);} else if(style<.5){lo=vec2(.17,.26);hi=vec2(.83,.80);} else if(style<1.5){lo=vec2(.035,.10);hi=vec2(.965,.97);} else if(style<2.5){lo=vec2(.012,.30);hi=vec2(.988,.82);} else {lo=vec2(.24,.30);hi=vec2(.76,.78);}
    vec2 a1=smoothstep(lo-aa*.6,lo+aa*.6,c),a2=smoothstep(hi+aa*.6,hi-aa*.6,c); float win=a1.x*a1.y*a2.x*a2.y; float far=smoothstep(.22,.7,max(aa.x,aa.y)); win=mix(win,(hi.x-lo.x)*(hi.y-lo.y),far);
    float top=vSz.y+vSeed.w; if(y>top-1.1)win=0.;
    float r1=h21(id+fid*7.3),r2=h21(id*1.7+fid*3.1+5.),r3=h21(id.yx+fid+9.);
    float st=fbm(vec2(u*.9+sd*40.,y*.05)),gr=fbm(vec2(u*.25,y*.25)+sd*20.); wall*=.74+.42*gr; wall*=1.-.30*smoothstep(.45,.75,st)*(style<1.5&&style>.5?.3:1.);
    if(style<.5||style>2.5){vec2 tl=fract(vec2(u,y)*vec2(4.,8.));float d=distance(cameraPosition,vWp);wall*=1.-.12*(1.-smoothstep(8.,40.,d))*step(.93,max(tl.x,tl.y));}
    wall*=.62+.38*smoothstep(0.,16.,y);
    float lip=smoothstep(hi.y+.10,hi.y+.02,c.y)*step(hi.y,c.y)*(1.-far); if(!shop&&(style<.5||style>2.5))wall*=1.+.35*lip;
    float under=smoothstep(lo.y-.16,lo.y,c.y)*step(c.y,lo.y)*(1.-far); if(!shop)wall*=1.-.35*under;
    vec3 V=normalize(vWp-cameraPosition); vec3 rd=vec3(dot(V,T),V.y,max(-dot(V,vNo),.03)); vec3 p=vec3(c.x*bw,c.y*fh,0.); float D=shop?6.:4.6;
    vec3 tt=vec3(((rd.x>0.?bw:0.)-p.x)/(abs(rd.x)<1e-4?1e-4:rd.x),((rd.y>0.?fh:0.)-p.y)/(abs(rd.y)<1e-4?1e-4:rd.y),D/rd.z); float t=min(tt.x,min(tt.y,tt.z)); vec3 hp=p+rd*t; bool bz=tt.z<=min(tt.x,tt.y),bx=!bz&&tt.x<=tt.y;
    vec3 rc; if(bz){rc=mix(vec3(.75,.66,.55),vec3(.52,.62,.60),r3); float nr=1.-smoothstep(.02,.09,max(aa.x,aa.y)); vec2 sh=floor(vec2(hp.x/bw*3.,hp.y/fh*4.)); if(h21(sh+id*3.)>.6&&hp.y<fh*.5)rc*=mix(1.,.45+.3*h21(sh+id),nr);} else if(bx)rc=mix(vec3(.62,.56,.48),vec3(.46,.52,.52),r3); else rc=rd.y>0.?vec3(.82):vec3(.34,.24,.17);
    float dl=length(hp-vec3(bw*.5,fh*.92,D*.5)); rc*=1.7/(1.+dl*dl*.16);
    float lf=mix(.12,.36,uNight)*(style>.5&&style<1.5?.85:1.); float lit=shop?step(.18,r1):step(1.-lf,r1); vec3 lc=lampc(r2); float hot=shop?0.:step(abs(y-vGl.x),vGl.y); lit=max(lit,hot); lc=mix(lc,vec3(1.35,.86,.42),hot); float cur=step(.55,r3)*step(c.x,lo.x+(hi.x-lo.x)*(.25+.35*r2)); rc=mix(rc,vec3(.80,.68,.52),cur*.8*(shop?0.:1.));
    vec3 room=rc*lc*(lit*mix(.75,1.25,r3)*(shop?1.5:1.)+.035); room=mix(room,vec3(.52,.42,.30)*lc*lf,far*.7);
    float mul=.0; if(!shop&&style>.5&&style<1.5){mul=step(.48,abs(c.y-.5));}
    vec3 glass=vec3(.022,.034,.036);
    diffuseColor.rgb=mix(wall*(1.-.5*mul),glass,win); gR=mix(.86,.07+.1*r2,win); gM=0.; gE=room*win*mix(.5,1.0,uNight);
    gN=(T*(r1-.5)+vec3(0,1,0)*(r2-.5))*.035*win*(1.-far);
    if(shop){ float sg=step(.74,c.y)*step(c.y,.95)*step(.03,c.x)*step(c.x,.97); vec3 sc=r2<.25?vec3(.75,.16,.10):r2<.5?vec3(.06,.40,.38):r2<.75?vec3(.86,.56,.12):vec3(.80,.76,.66); diffuseColor.rgb=mix(diffuseColor.rgb,sc,sg); gE+=sc*sg*uNight*1.3*step(.25,r3); }
   }}`,
  rough: 'roughnessFactor=gR;', metal: 'metalnessFactor=gM;', normal: 'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);', emissive: 'totalEmissiveRadiance+=gE;'
});
export const ground = (tex, P, W, N) => dress(new THREE.MeshStandardMaterial({ roughness: .9 }), {
  key: 'ground', uniforms: { uBlk: { value: tex } }, fpars: `uniform sampler2D uBlk;float gR;vec3 gE;`,
  color: `{ const float P=${P.toFixed(1)},W=${W.toFixed(1)},N=${N.toFixed(1)}; vec2 p=vWp.xz+P*N*.5; vec2 g=p/P; vec2 l=(g-floor(g+.5))*P; vec2 al=abs(l); float d=distance(cameraPosition,vWp),fd=1.-smoothstep(60.,240.,d);
   float n=fbm(vWp.xz*.6),n2=fbm(vWp.xz*.07); float road=1.-smoothstep(W*.5-4.1,W*.5-3.9,min(al.x,al.y)); vec3 c=mix(vec3(.050,.055,.058),vec3(.085,.088,.088),n);
   bool ax=al.x<al.y; float a=ax?l.x:l.y,b=ax?p.y:p.x; float inter=1.-step(W*.5-3.9,max(al.x,al.y)); float far=max(al.x,al.y);
   float dash=step(abs(a),.09)*step(.45,fract(b/7.)); float edge=step(abs(abs(a)-(W*.5-4.6)),.07); float zeb=step(W*.5-3.4,far)*step(far,W*.5-.4)*step(.5,fract(a/1.1))*step(abs(a),W*.5-4.4); float stopl=step(abs(far-(W*.5+.5)),.2)*step(abs(a),W*.5-4.4);
   float mk=(1.-inter)*max(max(dash*step(W*.5+1.,far),edge*step(W*.5+1.,far)),max(zeb,stopl))*(.55+.45*n); c=mix(c,vec3(.62,.60,.54),mk*mix(.35,1.,fd));
   vec2 tl=fract(vWp.xz/1.2); float jt=step(.95,max(tl.x,tl.y))*fd; vec3 side=mix(vec3(.23,.22,.205),vec3(.33,.31,.28),n)*(1.-.3*jt); side=mix(side,vec3(.42,.40,.36),step(min(al.x,al.y),W*.5-3.65));
   vec4 bk=texture2D(uBlk,(floor(g)+.5)/N); if(min(al.x,al.y)>W*.5&&bk.r>.5){ vec2 q=abs(fract(g)-.5)*P; float path=min(abs(q.x-q.y),abs(length(q)-13.)); side=mix(vec3(.07,.13,.055),vec3(.13,.19,.075),n)*(.7+.6*n2); side=mix(side,vec3(.40,.35,.28),1.-smoothstep(1.4,1.6,path)); }
   c=mix(side,c,road); float pud=smoothstep(.50,.62,n2+.12*n)*mix(.35,1.,road); c*=1.-.45*pud; diffuseColor.rgb=c; gR=mix(.88,.10,pud);
   float s=P/3.; float v=b/s; float k=floor(v); float sd=mod(k,2.)<.5?1.:-1.; vec2 q=vec2(a-sd*(W*.5-5.),(v-k-.5)*s); float pool=exp(-dot(q,q)*.022); vec3 wm=vec3(1.,.62,.30); gE=wm*pool*uNight*(diffuseColor.rgb*2.6+.015);
   vec3 V=normalize(cameraPosition-vWp); vec2 al2=normalize(V.xz+1e-4); vec2 ax2=ax?vec2(q.x,q.y):vec2(q.y,q.x); float along=dot(ax2,al2),acr=dot(ax2,vec2(-al2.y,al2.x)); gE+=wm*pud*uNight*.55*exp(-acr*acr*1.6)*exp(-pow(max(abs(along-5.)-1.,0.),2.)*.02)*(1.-V.y); }`,
  rough: 'roughnessFactor=gR;', emissive: 'totalEmissiveRadiance+=gE;'
});
export const water = () => dress(new THREE.MeshStandardMaterial({ color: '#0b2a2c', roughness: .1 }), {
  key: 'water', normal: `{vec2 p=vWp.xz;float d=distance(cameraPosition,vWp),k=1.-smoothstep(200.,1500.,d);float e=.6;vec2 a=vec2(uTime*.7,uTime*.45);
   #define WV(q) (fbm((q)*.10+a*.12)*2.2+fbm((q)*.42-a*.3)*.55)
   float h=WV(p),hx=WV(p+vec2(e,0.)),hz=WV(p+vec2(0.,e));vec3 wn=normalize(vec3((h-hx)/e*(.10+.35*k),1.,(h-hz)/e*(.10+.35*k)));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`
});
const skyF = `${NOISE}uniform float uTime,uNight,uSunVis,uDisc;uniform vec3 uSun,uMoon,uZen,uMid,uHor,uSunC,uFogA,uFogS;varying vec3 vD;
void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.20,h));c=mix(c,uZen,smoothstep(.10,.62,h));
 vec2 fs=normalize(uSun.xz),fd=normalize(d.xz+1e-5);float az=max(dot(fs,fd),0.);float sd=max(dot(d,uSun),0.);
 c=mix(c,uFogA*1.05,(1.-az)*.55*(1.-smoothstep(0.,.35,h)));c+=uSunC*(pow(sd,10.)*.35+pow(sd,90.)*.8)*uSunVis;
 c+=uSunC*smoothstep(.99955,.9998,sd)*26.*uSunVis*uDisc;
 vec2 cp=d.xz/(d.y+.16);float w=uTime*.004;float cl=fbm(cp*vec2(.9,1.7)+w+3.)*.65+fbm(cp*vec2(3.1,5.)-w*1.5)*.35;float cm=smoothstep(.50,.76,cl)*smoothstep(.015,.16,d.y);
 vec3 cc=mix(uFogA*.85,uSunC*1.25*uSunVis+uFogS*.55,pow(az,2.)*.8+.12);c=mix(c,cc,cm*.72*(1.-.45*uNight));
 vec3 sg=d*210.,sp=floor(sg);float sr=h21(sp.xy+sp.z*7.);c+=vec3(.8,.95,1.)*step(.9965,sr)*smoothstep(.32,.05,length(fract(sg)-.5))*1.6*smoothstep(.08,.4,h)*pow(uNight,3.)*(1.-cm)*(.35+.5*h21(sp.yz));
 float md=dot(d,uMoon);c+=vec3(.78,.95,.92)*(smoothstep(.9996,.99975,md)*3.*uDisc+pow(max(md,0.),160.)*.25)*pow(uNight,2.);
 float an=atan(d.z,d.x);for(int i=0;i<3;i++){float k=float(i);float r=.115-.032*k+(.075-.012*k)*(fbm(vec2(an*(2.6+k*1.9)+k*31.,k*3.))-.35)+.012*vn(vec2(an*40.,k));float m=smoothstep(r+.0018,r-.0018,d.y);vec3 mc=mix(mix(uFogA,uFogS,pow(az,4.)),uFogA*.32,.24+.20*k);c=mix(c,mc,m*step(-.35,sin(an+1.1)));}
 c=mix(c,mix(uFogA,uFogS,pow(az,4.)),smoothstep(.055,-.01,d.y)*.92);gl_FragColor=vec4(c,1.);}`;
export function sky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, fragmentShader: skyF, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.);gl_Position=p;}' }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}
const KEY = [
  { t: 0, z: '#2f7ea6', m: '#c9b9a8', h: '#ffc98c', s: '#ffab62', si: 7.0, fa: '#86a7b0', fs: '#ffc48c', el: 19, d: .0008, hs: '#8fc3dc', hg: '#6d5a4c', hi: 1.05, sv: 1 },
  { t: .42, z: '#31506f', m: '#c06f70', h: '#ff8a55', s: '#ff7a42', si: 3.0, fa: '#6a6b80', fs: '#f08e63', el: 5, d: .0012, hs: '#8390ad', hg: '#6a463f', hi: .7, sv: .9 },
  { t: .68, z: '#122b3b', m: '#4c4a66', h: '#c2645a', s: '#ff6a40', si: .0, fa: '#2f4654', fs: '#a45e59', el: -3, d: .0013, hs: '#7296a6', hg: '#5a4640', hi: 1.15, sv: .35 },
  { t: 1, z: '#04131a', m: '#0c3036', h: '#2a6763', s: '#8fd8cc', si: 2.6, fa: '#15424a', fs: '#2a6f69', el: -9, d: .0012, hs: '#66aeb4', hg: '#5a4638', hi: 1.55, sv: 0 }
];
export function setTime(t, sun, hemi) {
  let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1].t) i++; const a = KEY[i], b = KEY[i + 1], k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), mix = (o, p) => o.copy(C(a[p])).lerp(C(b[p]), k), n = p => a[p] + (b[p] - a[p]) * k;
  mix(U.uZen.value, 'z'); mix(U.uMid.value, 'm'); mix(U.uHor.value, 'h'); mix(U.uSunC.value, 's'); mix(U.uFogA.value, 'fa'); mix(U.uFogS.value, 'fs'); U.uFogD.value = n('d'); U.uSunVis.value = n('sv');
  const e = n('el') * Math.PI / 180, az = -2.2; U.uSun.value.set(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)); U.uNight.value = THREE.MathUtils.smoothstep(t, .12, .72);
  sun.intensity = n('si'); sun.color.copy(U.uSunC.value); sun.userData.dir = t > .68 ? U.uMoon.value : U.uSun.value; mix(hemi.color, 'hs'); mix(hemi.groundColor, 'hg'); hemi.intensity = n('hi');
}
export const GRADE = {
  uniforms: { tDiffuse: { value: null }, uSpeed: { value: 0 }, uT: { value: 0 }, uFlash: { value: 0 }, uFade: { value: 0 }, uAsp: { value: 1 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uSpeed,uT,uFlash,uFade,uAsp;varying vec2 vUv;
  vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
  void main(){vec2 c=vUv-.5;float r=length(c*vec2(uAsp,1.));float b=uSpeed*smoothstep(.22,.85,r)*.075;vec3 s=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
   for(int i=0;i<7;i++){float k=(float(i)+j)/7.;s+=texture2D(tDiffuse,vUv-c*b*k).rgb;}s/=7.;
   s+=vec3(1.,.72,.4)*uFlash*.5;if(!(s.r+s.g+s.b<1e5))s=vec3(0.);s=aces(s*1.3);s=pow(s,vec3(1./2.2));s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,1.10);s=mix(s,s*s*(3.-2.*s),.28);s*=1.-.42*smoothstep(.42,1.12,r);s+=(j-.5)*.018;s*=1.-uFade;gl_FragColor=vec4(s,1.);}`
};
