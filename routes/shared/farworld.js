// ---------- FARWORLD: one far world, seen the same way from every page (w3-farworld, 23 Dec) ----------
// The land, the water and the landmarks beyond each page's own scenery, from one source: map3d's land (map3d/build.py), packed by
// map3d/tools/farworld.py into farworld-data.js (FWD: campus metres, x east, y north, sea level 0; Keep Up z + 247.3).
// A page says where it sits in that world (FWD.frames[key]: page -> campus) and draws it after its own opaque scenery, in every pass:
//   FARWORLD.init(key,{w:corridor metres,dry:[[x0,y0,x1,y1],..] page rects where the page has its own water,water:0|1,...})   once, after GL is up
//   FARWORLD.draw({light,plane,res,...})   each pass, with the page's VP and eye (the engine's globals unless given)
// It uses the page's own depth (VP: the engine's 1.00002/-2n projection, or o.proj=[A,B] for ndc=A-B/d) out to most of the page's far
// plane, then squeezes everything further into the last sliver of depth, so the page's near world hides it where it stands in front and
// the far world shows wherever the page drew only sky or its own (lower, further) sea.
// Within `w` metres of the page's own road(s) (FWD.roads[key]) the far world is left out: the page's own land is there.
// Cheap: one 50 m grid of land (the page keeps ~1/3 in view), a 500 m ring to 40 km, ~70k one-triangle-pair trees, 5,200 boxes, a few
// hundred lamps and the landmark meshes (about 9k triangles), all static buffers built once.
const FARWORLD=(()=>{
const FW={on:true,ready:false,key:null,stats:{}};
let G=null,P={},T={},B={},F=null,opt={},C2P=null,P2C=null,tmpVP=new Float32Array(16);
const S=Math;
function dec(b64,Type){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Type(u.buffer)}
function compile(v,f){
 const g=G,p=g.createProgram();
 for(const [t,src] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const sh=g.createShader(t);g.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+src);g.compileShader(sh);
  if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error('farworld: '+g.getShaderInfoLog(sh));g.attachShader(p,sh)}
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error('farworld: '+g.getProgramInfoLog(p));
 const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const k=g.getActiveUniform(p,i).name;u[k.replace(/\[0\]$/,'')]=g.getUniformLocation(p,k)}
 return {p,u}}
function tex(w,h,ifmt,fmt,type,data,lin){const g=G,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
 g.texImage2D(g.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);const f=lin?g.LINEAR:g.NEAREST;
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t}
function vbuf(data,attrs,stride,inst){const g=G,b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
 for(const [loc,n,off] of attrs){g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,n,g.FLOAT,false,stride,off);if(inst)g.vertexAttribDivisor(loc,1)}return b}

// ---------------------------------------------------------------- GLSL shared by every program
const COMMON=`
uniform mat4 vp;uniform vec4 pj;            // pj: A,B (ndc = A - B/d), D0 (from here on squeeze), lim (ndc at D0)
uniform vec3 eyeC;uniform vec4 fineG;uniform vec4 fineN;uniform vec4 covG;  // fineG: x0,y0,r,_  fineN: nx,ny
uniform mat4 c2p;
uniform float kb,ztop;uniform vec2 nr;   // ztop: the far world's deepest depth (just short of 1, or of a page's sky sphere)

uniform vec4 cone;uniform vec2 coneR;   // a page standing on a summit: far land within coneR stays under ztop - slope*d (cone: x, y, ztop, slope; 0 slope = off)
float fwCone(vec2 xy,float z){if(cone.w<=0.)return z;float d=length(xy-cone.xy);return mix(min(z,cone.z-cone.w*d),z,smoothstep(coneR.x,coneR.y,d));}
float fwSink(vec2 xy){return smoothstep(nr.x*.55,nr.x+nr.y,length(xy-eyeC.xy));}   // 0 near: the far world goes down into the ground, 1 beyond the hand-over
   // nr: nothing of the far world nearer than nr.x m (the page's own world is there), dithered in over nr.y
   // kb: depth as if this far a little further (1.03): where the page has its own land or water at the same place, the page's wins
vec4 project(vec3 c){vec4 q=vp*vec4(c,1.);float d=max(q.w,1e-3)*kb,z=pj.x-pj.y/d;
 if(d>pj.z)z=pj.w+(ztop-pj.w)*(1.-pj.z/d);q.z=z*q.w;return q;}
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;
// The light: a page's own (o.glsl: the day roads' GLSL_LIGHT, so the far land takes the page's sun, sky light, haze and grade), or the
// far world's own (night and dusk: the page's fog colour as the haze, the page's post grade after).
const OWN=`
uniform vec3 sunD,sunC,amb,hazeA,hazeS,glowC;uniform vec4 air;   // air: visibility m, haze height m, night 0..1, exposure
vec3 hazeCol(vec3 v){float s=pow(max(dot(normalize(v),sunD),0.),3.);return mix(hazeA,hazeS,s*(1.-air.z));}
vec3 fwLit(vec3 alb,vec3 n){return alb*(sunC*max(dot(n,sunD),0.)+amb*(.6+.4*n.z));}
vec3 fwSky(vec3 v){return hazeCol(v);}
vec3 fwFin(vec3 col,vec3 c,float lights){vec3 v=c-eyeC;float d=length(v);
 float hz=exp(-max(min(c.z,eyeC.z+600.),0.)/max(air.y,1.));
 float k=1.-exp(-pow(d/air.x,1.15)*(.55+.45*hz)*(1.-.6*lights));
 return mix(col*air.w,hazeCol(v),clamp(k,0.,1.));}`;
const DAYB=g=>g+`
uniform vec3 sunD,sunC,amb,hazeA,hazeS,glowC;uniform vec4 air;uniform vec3 eyeP;
vec3 fwP(vec3 v){return mat3(c2p)*v;}
uniform vec4 fa;   // the far air: x 1/visibility (m), y the most it hides, z its scale height (m), w how far colour goes grey (m)
vec3 fwLit(vec3 alb,vec3 n){vec3 m=fwP(n);return alb*.6*(dySunC*max(dot(m,dySunD),0.)+dyAmb(m)*.7);}   // the pages' own albedos run about this dark
vec3 fwSky(vec3 v){return dySkyCol(normalize(fwP(v)));}
// clear late-morning air: the haze grows with distance (and is thinner up high), takes the colour of the sky low in that direction,
// and the colours go a little cooler and greyer with distance; never a flat white wash
vec3 fwFin(vec3 col,vec3 c,float lights){vec3 pp=(c2p*vec4(c,1.)).xyz,v=pp-eyeP;float d=length(v),dh=length(v.xy);
 vec3 hz=dySkyCol(normalize(vec3(v.xy,.03*dh+1.)));
 float k=(1.-exp(-d*fa.x*(.35+.65*exp(-max(c.z,0.)/fa.z))))*fa.y;
 float l=dot(col,vec3(.3,.59,.11));col=mix(col,mix(vec3(l),col,.7)*vec3(.92,.97,1.07),clamp(d/fa.w,0.,.65));
 return dyTone(mix(col,hz,k));}`;
let BACK=OWN;
const SHARED=`uniform vec4 mir;uniform float time;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}
bool fwNear(float d){return d<nr.x*.55;}   // nearer than this it has sunk away entirely (fwSink)
bool fwCut(vec3 wc){return dot(mir.xyz,(c2p*vec4(wc,1.)).xyz)<mir.w;}`;
// ---------------------------------------------------------------- the land (fine 50 m grid and the outer ring)
const LANDV=`${COMMON}
layout(location=0) in vec2 ij;
uniform sampler2D hT,hF,cov,msk;uniform vec4 g;uniform float outer;
out vec3 wc;out float hr;out vec3 nrm;out vec4 cv;
float hAt(ivec2 q){ivec2 s=textureSize(hT,0);q=clamp(q,ivec2(0),s-1);return texelFetch(hT,q,0).r*.05-200.;}
float hFine(vec2 p){vec2 f=(p-fineG.xy)/fineG.z;ivec2 s=textureSize(hF,0);f=clamp(f,vec2(0.),vec2(s)-1.001);ivec2 i=ivec2(f);vec2 u=f-vec2(i);
 float a=texelFetch(hF,i,0).r,b=texelFetch(hF,i+ivec2(1,0),0).r,c=texelFetch(hF,i+ivec2(0,1),0).r,d=texelFetch(hF,i+ivec2(1,1),0).r;return mix(mix(a,b,u.x),mix(c,d,u.x),u.y)*.05-200.;}
void main(){
 ivec2 q=ivec2(ij);vec2 xy=g.xy+ij*g.z;float h=hAt(q);
 float dx=hAt(q+ivec2(1,0))-hAt(q-ivec2(1,0)),dy=hAt(q+ivec2(0,1))-hAt(q-ivec2(0,1));
 vec2 fl=fineG.xy,fh=fineG.xy+(fineN.xy-1.)*fineG.z;
 if(outer>.5&&all(greaterThan(xy,fl))&&all(lessThan(xy,fh)))h=hFine(xy)-18.;          // under the fine land, out of its way
 vec2 cu=(xy-covG.xy)/(covG.z*covG.w);cv=outer>.5?vec4(0.,.12,0.,0.):textureLod(cov,cu,0.);
 hr=h;float z=max(h,0.);
 if(h>1.)z+=cv.r*14.+cv.g*5.;                 // the canopy stands on the land
 z=fwCone(xy,z);z=mix(-45.,z,fwSink(xy));                   // near the eye it goes down under the page's own land, smoothly: no cut edge
 nrm=normalize(vec3(-dx,-dy,2.*g.z));wc=vec3(xy,z);gl_Position=project(wc);}`;
const LANDF=()=>`${COMMON}${BACK}${SHARED}
uniform sampler2D msk;uniform float water,town;uniform vec3 gA,gB,gC;
in vec3 wc;in float hr;in vec3 nrm;in vec4 cv;out vec4 frag;
void main(){
 if(fwCut(wc))discard;
 vec2 mu=(wc.xy-fineG.xy)/(fineG.z*(fineN.xy-1.));vec2 m=textureLod(msk,mu,0.).rg;
 bool inF=all(greaterThanEqual(mu,vec2(0.)))&&all(lessThanEqual(mu,vec2(1.)));
 float d=length(wc-eyeC);if(fwNear(d))discard;
 vec3 v=wc-eyeC;float night=air.z;
 vec3 col;float lights=0.;
 if(hr<.4){ // the sea, the bay and the strait
  if(water<.5||(inF&&(m.g<.5||m.r<.5)))discard;
  float depth=clamp(-hr/40.,0.,1.);
  vec3 vv=normalize(v);
  vec3 n=normalize(vec3((vn(wc.xy*.021+time*.05)-.5)*.10+(vn(wc.xy*.093-time*.11)-.5)*.05,(vn(wc.yx*.017-time*.04)-.5)*.10,1.));
  float fr=.02+.98*pow(1.-max(-vv.z,0.),5.);
  vec3 deep=mix(vec3(.10,.25,.27),vec3(.02,.075,.11),depth);
  col=fwLit(deep,vec3(0.,0.,1.))*.55;
  vec3 r=reflect(vv,n);r.z=abs(r.z);
  col=mix(col,fwSky(r),clamp(fr,0.,.85));
  col+=sunC*pow(max(dot(r,sunD),0.),160.)*1.4*(1.-night);
  float shore=smoothstep(-6.,-.4,hr),wav=vn(vec2(wc.x*.035+time*.25,wc.y*.035))*vn(wc.xy*.12-time*.2);
  float surf=shore*smoothstep(.22,.5,wav+.3*shore)*.8;
  col=mix(col,fwLit(vec3(.80,.82,.80),vec3(0.,0.,1.)),surf);
 }else{
  if(inF&&m.r<.5)discard;
  vec3 n=normalize(nrm);
  float steep=1.-n.z,gn=vn(wc.xy*.011),gn2=vn(wc.xy*.067),gn3=vn(wc.xy*.23);
  vec3 grass=mix(gA,gB,gn)*(.9+.2*gn3);        // October's straw hills, the page's own gold
  grass=mix(grass,gC*(.8+.4*gn2),clamp(n.y*1.6+.25,0.,1.)*.6);   // the north faces keep their green (oak and scrub in the shade)
  vec3 alb=mix(grass,vec3(.25,.24,.22),smoothstep(.4,.75,steep));            // rock on the steep
  alb=mix(alb,vec3(.50,.46,.38),smoothstep(2.4,.6,hr)*(1.-cv.a));            // sand right by the water
  alb=mix(alb,vec3(.15,.16,.08)*(.75+.5*gn2),clamp(cv.g*1.4,0.,1.));        // oak, scrub, cypress
  alb=mix(alb,vec3(.24,.22,.11)+.05*step(.5,fract(wc.x*.04+wc.y*.01)),clamp(cv.b*1.2,0.,1.)); // vines and fields
  alb=mix(alb,vec3(.035,.06,.035)*(.7+.6*gn2),clamp(cv.r*1.6,0.,1.));        // the redwoods
  float tn=clamp(cv.a*1.6,0.,1.)*town;
  vec2 cu=mat2(.9877,.1564,-.1564,.9877)*wc.xy;                               // Port Aurelia's grid, turned 9 degrees
  vec2 gr=abs(fract(cu/133.)-.5)*133.;float fw=max(fwidth(cu.x),fwidth(cu.y));
  float street=max(1.-smoothstep(5.,5.+fw*1.5,gr.x),1.-smoothstep(5.,5.+fw*1.5,gr.y));
  street=mix(street,.16,smoothstep(6.,24.,fw));
  vec2 blk=floor(cu/133.);float bh=hsh(blk),roofs=vn(cu*.09);
  vec3 tc=mix(vec3(.40,.37,.33),vec3(.31,.30,.30),bh)*(.8+.35*roofs);tc=mix(tc,vec3(.47,.36,.29),step(.8,hsh(blk+3.))*.6);
  alb=mix(alb,mix(tc,vec3(.11,.11,.12),street),tn);
  col=fwLit(alb,n);
  lights=tn*night;
  float lit=.45+.55*bh;
  col+=lights*vec3(1.,.55,.22)*(street*1.5+.10+.25*step(.75,hsh(floor(cu/18.))))*lit*glowC.x;
 }
 frag=vec4(fwFin(col,wc,lights*.5),1.);}`;
// ---------------------------------------------------------------- the trees: one tree per 60 m cell, by the cover
const TREEV=`${COMMON}
uniform sampler2D hF,cov,msk;uniform vec4 tg;   // tg: cells across, cell size, near cut, far cut
out vec3 wc;out vec3 co;out float side;out float fade;out float sh;
const vec2 RED[12]=vec2[12](vec2(-.55,-.05),vec2(.55,-.05),vec2(0.,.34),vec2(-.5,.08),vec2(.5,.08),vec2(0.,.66),vec2(-.4,.34),vec2(.4,.34),vec2(0.,.88),vec2(-.27,.58),vec2(.27,.58),vec2(0.,1.));
const vec2 OAK[12]=vec2[12](vec2(-.62,.3),vec2(.62,.3),vec2(0.,0.),vec2(-.66,.28),vec2(-.02,.24),vec2(-.36,.82),vec2(.02,.2),vec2(.64,.22),vec2(.34,.76),vec2(-.4,.44),vec2(.4,.44),vec2(0.,1.));
float hFine(vec2 p){vec2 f=(p-fineG.xy)/fineG.z;ivec2 s=textureSize(hF,0);f=clamp(f,vec2(0.),vec2(s)-1.001);ivec2 i=ivec2(f);vec2 u=f-vec2(i);
 float a=texelFetch(hF,i,0).r,b=texelFetch(hF,i+ivec2(1,0),0).r,c=texelFetch(hF,i+ivec2(0,1),0).r,d=texelFetch(hF,i+ivec2(1,1),0).r;return mix(mix(a,b,u.x),mix(c,d,u.x),u.y)*.05-200.;}
void main(){
 int id=gl_InstanceID,nx=int(tg.x);vec2 cell=vec2(float(id%nx),float(id/nx));
 vec2 r2=vec2(hsh(cell),hsh(cell+17.3));vec2 xy=fineG.xy+(cell+r2)*tg.y;
 vec4 c=textureLod(cov,(xy-covG.xy)/(covG.z*covG.w),0.);
 float keep=textureLod(msk,(xy-fineG.xy)/(fineG.z*(fineN.xy-1.)),0.).r;
 float pick=hsh(cell+5.1),d=length(xy-eyeC.xy);
 bool red=pick<c.r*.95,oak=!red&&pick<c.r*.95+c.g*.8;
 float h=hFine(xy);
 if(!(red||oak)||keep<.5||h<2.||d<tg.z||d>tg.w){gl_Position=vec4(0.,0.,2.,1.);return;}
 fade=smoothstep(tg.z,tg.z+1000.,d);
 float s=hsh(cell+9.7),H=red?mix(34.,76.,s*s):mix(6.,15.,s),Wd=(red?H*.3:H*1.1)*(.85+.3*hsh(cell+4.4));
 vec2 o=red?RED[gl_VertexID]:OAK[gl_VertexID];
 vec2 tw=normalize(vec2(-(xy.y-eyeC.y),xy.x-eyeC.x));
 float base=h+(red?30.*c.r-H*.5:7.*c.g-H*.45);
 base=fwCone(xy,base);base=mix(-60.,base,fwSink(xy));
 wc=vec3(xy+tw*o.x*Wd,base+o.y*H);side=o.x;sh=mix(.45,1.15,clamp(o.y*1.15,0.,1.));   // dark under the crown, light at the top
 co=red?vec3(.05,.075,.045)*(.8+.4*hsh(cell+2.)):vec3(.19,.20,.10)*(.8+.4*hsh(cell+3.));
 gl_Position=project(wc);}`;
const TREEF=()=>`${COMMON}${BACK}${SHARED}
in vec3 wc;in vec3 co;in float side;in float fade;in float sh;out vec4 frag;
void main(){if(fwCut(wc))discard;if(fade<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;if(fwNear(length(wc-eyeC)))discard;
 vec3 v=normalize(wc-eyeC);vec3 n=normalize(vec3(-v.xy*.6+vec2(v.y,-v.x)*side*.9,.55));
 frag=vec4(fwFin(fwLit(co,n)*sh,wc,0.),1.);}`;
// ---------------------------------------------------------------- the city's buildings: instanced boxes
const BLDV=`${COMMON}
layout(location=0) in vec4 a;layout(location=1) in vec4 b;   // a: x,y,z,rot  b: w,d,h,seed
uniform sampler2D msk;
out vec3 wc;out vec3 n;out vec3 uvh;out float sd;out float ht;
const vec3 CN[8]=vec3[8](vec3(-1,-1,0),vec3(1,-1,0),vec3(1,1,0),vec3(-1,1,0),vec3(-1,-1,1),vec3(1,-1,1),vec3(1,1,1),vec3(-1,1,1));
const int IX[30]=int[30](0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7, 4,5,6,4,6,7);
const vec3 FN[5]=vec3[5](vec3(0,-1,0),vec3(1,0,0),vec3(0,1,0),vec3(-1,0,0),vec3(0,0,1));
void main(){
 float keep=textureLod(msk,(a.xy-fineG.xy)/(fineG.z*(fineN.xy-1.)),0.).r;
 if(keep<.5){gl_Position=vec4(0.,0.,2.,1.);return;}
 int f=gl_VertexID/6;vec3 c=CN[IX[gl_VertexID]];
 float cr=cos(a.w),sr=sin(a.w);vec2 l=vec2(c.x*b.x,c.y*b.y)*.5;vec2 p=a.xy+vec2(l.x*cr-l.y*sr,l.x*sr+l.y*cr);
 wc=vec3(p,mix(-80.,fwCone(a.xy,a.z),fwSink(a.xy))+c.z*b.z);vec3 fn=FN[f];n=vec3(fn.x*cr-fn.y*sr,fn.x*sr+fn.y*cr,fn.z);
 float along=f==0||f==2?c.x*b.x*.5:c.y*b.y*.5;uvh=vec3(along,c.z*b.z,float(f));sd=b.w;ht=b.z;
 gl_Position=project(wc);}`;
const BLDF=()=>`${COMMON}${BACK}${SHARED}
in vec3 wc;in vec3 n;in vec3 uvh;in float sd;in float ht;out vec4 frag;
void main(){if(fwCut(wc))discard;
 float d=length(wc-eyeC);if(fwNear(d))discard;
 vec3 base=mix(vec3(.82,.77,.68),vec3(.74,.74,.73),step(.5,sd));base=mix(base,vec3(.72,.58,.47),step(.8,sd));base=mix(base,vec3(.54,.62,.60),step(.93,sd));
 base=mix(base,mix(vec3(.50,.55,.58),vec3(.80,.74,.64),step(.3,fract(sd*7.))),smoothstep(26.,44.,ht));   // towers: glass or stone   // stucco: cream, grey, peach, a little green
 float roof=step(3.5,uvh.z);
 vec2 w=vec2(uvh.x/3.6,uvh.y/3.4);vec2 cw=floor(w);vec2 fw=fract(w);float fwd=fwidth(w.x)+fwidth(w.y);
 float win=step(.22,fw.x)*step(fw.x,.78)*step(.28,fw.y)*step(fw.y,.82)*(1.-roof)*step(4.,uvh.y);
 win=mix(win,.3*(1.-roof),smoothstep(.3,1.2,fwd));
 vec3 alb=mix(base,vec3(.20,.23,.27),win*mix(.10,.26,smoothstep(14.,30.,ht)));   // houses: mostly paint; towers: bands of glass
 if(roof>.5)alb=base*.82;
 vec3 col=fwLit(alb,n);
 float night=air.z,lit=step(.55-.25*sd,hsh(cw+sd*31.));
 vec3 wl=mix(vec3(1.,.72,.42),vec3(.75,.85,1.),step(.7,hsh(cw.yx+sd)));
 float L=night*win*(fwd>1.2?.32:lit)*glowC.y;
 col=col*(1.-night*.5)+L*wl*1.1;
 frag=vec4(fwFin(col,wc,L),1.);}`;
// ---------------------------------------------------------------- landmarks: built here, one static mesh
const MESHV=`${COMMON}
layout(location=0) in vec3 a;layout(location=1) in vec3 c;layout(location=2) in float k;
out vec3 wc;out vec3 co;out float mk;
void main(){wc=a;co=c;mk=k;gl_Position=project(a);}`;
const MESHF=()=>`${COMMON}${BACK}${SHARED}
uniform sampler2D msk;uniform float useMask;
in vec3 wc;in vec3 co;in float mk;out vec4 frag;
void main(){if(fwCut(wc))discard;
 if(useMask>.5&&textureLod(msk,(wc.xy-fineG.xy)/(fineG.z*(fineN.xy-1.)),0.).r<.5)discard;
 float d=length(wc-eyeC);if(d<200.)discard;
 vec3 n=normalize(cross(dFdx(wc),dFdy(wc)));if(dot(n,eyeC-wc)<0.)n=-n;
 int k=int(mk+.5);float night=air.z;
 vec3 col=fwLit(co,n);
 float L=0.;
 if(k==1){col+=night*co*vec3(1.,.85,.6)*(.45+.55*smoothstep(-30.,120.,wc.z-BRZ))*glowC.z;L=night*.6;}   // the bridge's floodlit steel
 if(k==3){col+=night*vec3(1.,.8,.5)*step(.55,hsh(floor(wc.xy*.25)+floor(wc.z*.3)))*.6;L=night;}           // lit windows
 if(k==4){col+=night*vec3(.5,.55,.65)*.18;}                                                                  // the dome under the stars
 frag=vec4(fwFin(col,wc,L),1.);}`;
const LAMPV=`${COMMON}
layout(location=0) in vec4 a;layout(location=1) in vec4 c;   // a: x,y,z,size m  c: r,g,b,kind (0 steady, 1 blink red, 2 lighthouse, 3 car)
uniform sampler2D msk;uniform vec4 lp;uniform float time;    // lp: focus*res.y/2, night, mirror-y?, _
uniform vec4 brg;                                            // the bridge: x, y0, y1, deck z
out vec3 col;out float fade;
void main(){
 vec3 p=a.xyz;float kind=c.w;
 if(kind>2.5&&kind<3.5){ // cars on the bridge: lanes in both directions
  float id=float(gl_VertexID),ln=mod(id,4.),dir=ln<2.?1.:-1.,ph=fract(hsh(vec2(id,3.1))+time*(22.+4.*hsh(vec2(id,7.)))/abs(brg.z-brg.y)*dir);
  p=vec3(brg.x+(ln-1.5)*3.4,mix(brg.y,brg.z,ph),brg.w+1.);}
 float keep=textureLod(msk,(p.xy-fineG.xy)/(fineG.z*(fineN.xy-1.)),0.).r;
 vec4 q=project(p);float d=q.w;
 if(kind>3.5)kind=kind<4.5?1.:0.;
 float on=kind==1.?step(.5,fract(time*.5+hsh(p.xy)*.1)):kind==2.?.55+.45*pow(.5+.5*cos(time*1.4),6.):1.;
 if(c.w>2.5&&c.w<3.5)on=1.;
 fade=on*(kind==1.?max(lp.y,.35):lp.y)*step(.5,keep+step(2.5,c.w))*step(220.,d);
 bool car=c.w>2.5&&c.w<3.5;col=c.rgb*(car?(mod(float(gl_VertexID),4.)<2.?1.:0.):1.)+(car&&mod(float(gl_VertexID),4.)>=2.?vec3(1.,.08,.04):vec3(0.));
 gl_PointSize=clamp(a.w*lp.x/d,1.6,kind==2.?40.:9.);
 if(fade<.01){gl_Position=vec4(0.,0.,2.,1.);return;}
 gl_Position=q;
 float hz=1.-exp(-pow(d/(lp.w*2.6),1.1));fade*=1.-.85*hz;}`;
const LAMPF=`in vec3 col;in float fade;out vec4 frag;
void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;float g=exp(-r*3.2);frag=vec4(col*g*fade,1.);}`;

// ---------------------------------------------------------------- build
// framesS keys [s, a,b,c,d,tx,ty,dz]: held between keys of the same frame, eased (turn and shift) between different ones
function frameAt(K,s){if(s<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++){const k0=K[i-1],k1=K[i];if(s<=k1[0]){let t=(s-k0[0])/S.max(k1[0]-k0[0],1e-6);t=t*t*(3-2*t);
 const a0=S.atan2(k0[3],k0[1]),a1=S.atan2(k1[3],k1[1]);let da=a1-a0;da=(da+S.PI)%(2*S.PI);if(da<0)da+=2*S.PI;da-=S.PI;const an=a0+da*t;
 return [S.cos(an),-S.sin(an),S.sin(an),S.cos(an),...[5,6,7].map(j=>k0[j]+(k1[j]-k0[j])*t)]}}return K[K.length-1].slice(1)}
FW.frameAt=frameAt;
function frameOf(key){const f=FWD.frames[key];if(!f)throw Error('farworld: no frame for '+key);return f}
function mat(f){// page -> campus as a 4x4 (column-major), and its inverse
 const [a,b,c,d,tx,ty,dz]=f;
 const p2c=[a,c,0,0, b,d,0,0, 0,0,1,0, tx,ty,dz,1];
 // inverse of a rotation (orthonormal): transpose
 const ix=-(a*tx+c*ty),iy=-(b*tx+d*ty);
 const c2p=[a,b,0,0, c,d,0,0, 0,0,1,0, ix,iy,-dz,1];return {p2c,c2p}}
function mulM(a,b,o){for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)o[j+i]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3];return o}
const xf=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
function grid(nx,ny,skip){// vertex (i,j) and triangles, in chunks of 32 cells with their bounds
 const v=new Float32Array(nx*ny*2);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){v[(j*nx+i)*2]=i;v[(j*nx+i)*2+1]=j}
 const idx=[],chunks=[],C=32;
 for(let cj=0;cj<ny-1;cj+=C)for(let ci=0;ci<nx-1;ci+=C){const off=idx.length;
  for(let j=cj;j<S.min(cj+C,ny-1);j++)for(let i=ci;i<S.min(ci+C,nx-1);i++){if(skip&&skip(i,j))continue;const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx.push(a,b,d,a,d,c)}
  if(idx.length>off)chunks.push({off,n:idx.length-off,i0:ci,j0:cj,i1:S.min(ci+C,nx-1),j1:S.min(cj+C,ny-1)})}
 return {v,idx:new Uint32Array(idx),chunks}}
function buildLand(){
 const g=G,fd=FWD.fine,od=FWD.outer,cd=FWD.cover;
 const hf=new Float32Array(dec(fd.h,Uint16Array)),ho=new Float32Array(dec(od.h,Uint16Array));
 T.hF=tex(fd.nx,fd.ny,g.R32F,g.RED,g.FLOAT,hf,false);T.hO=tex(od.n,od.n,g.R32F,g.RED,g.FLOAT,ho,false);
 T.cov=tex(cd.nx,cd.ny,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,dec(cd.c,Uint8Array),true);
 F={hf,nx:fd.nx,ny:fd.ny,x0:fd.x0,y0:fd.y0,r:fd.r};
 for(const [name,nx,ny,x0,y0,r,skip] of [['fine',fd.nx,fd.ny,fd.x0,fd.y0,fd.r,null],
   ['outer',od.n,od.n,od.x0,od.y0,od.r,(i,j)=>{const x=od.x0+i*od.r,y=od.y0+j*od.r;return x>fd.x0+od.r&&x+od.r<fd.x0+(fd.nx-1)*fd.r-od.r&&y>fd.y0+od.r&&y+od.r<fd.y0+(fd.ny-1)*fd.r-od.r}]]){
  const m=grid(nx,ny,skip),vao=g.createVertexArray();g.bindVertexArray(vao);vbuf(m.v,[[0,2,0]],8);
  const ib=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.idx,g.STATIC_DRAW);g.bindVertexArray(null);
  for(const c of m.chunks){c.x0=x0+c.i0*r;c.y0=y0+c.j0*r;c.x1=x0+c.i1*r;c.y1=y0+c.j1*r}
  B[name]={vao,chunks:m.chunks,g:[x0,y0,r,0],tex:name==='fine'?T.hF:T.hO,outer:name==='outer'?1:0}}
}
function hAt(x,y){const f=F,u=S.max(0,S.min(f.nx-1.001,(x-f.x0)/f.r)),v=S.max(0,S.min(f.ny-1.001,(y-f.y0)/f.r)),i=u|0,j=v|0,a=u-i,b=v-j,h=(ii,jj)=>f.hf[jj*f.nx+ii]*.05-200;
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b}
function buildMask(key,o){// the corridor round the page's own roads: R keep (land), G keep (water)
 const nx=F.nx,ny=F.ny,m=new Uint8Array(nx*ny*2).fill(255),W=o.w??450,Wd=o.wDry??W,r=F.r;
 const road=FWD.roads[key]||[];
 for(const [x,y] of road){if(x>=32767)continue;const R=S.max(W,Wd),i0=S.max(0,S.floor((x-R-F.x0)/r)),i1=S.min(nx-1,S.ceil((x+R-F.x0)/r)),j0=S.max(0,S.floor((y-R-F.y0)/r)),j1=S.min(ny-1,S.ceil((y+R-F.y0)/r));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=S.hypot(F.x0+i*r-x,F.y0+j*r-y);if(d<W)m[(j*nx+i)*2]=0;if(d<Wd&&o.dryRoad)m[(j*nx+i)*2+1]=0}}
 // the page's own water: page rectangles, in campus
 for(const R of o.dry||[]){const [x0,y0,x1,y1]=R;const cs=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>xf(P2C,[p[0],p[1],0]));
  const bx0=S.min(...cs.map(p=>p[0])),bx1=S.max(...cs.map(p=>p[0])),by0=S.min(...cs.map(p=>p[1])),by1=S.max(...cs.map(p=>p[1]));
  for(let j=S.max(0,S.floor((by0-F.y0)/r));j<=S.min(ny-1,S.ceil((by1-F.y0)/r));j++)for(let i=S.max(0,S.floor((bx0-F.x0)/r));i<=S.min(nx-1,S.ceil((bx1-F.x0)/r));i++){
   const q=xf(C2P,[F.x0+i*r,F.y0+j*r,0]);if(q[0]>=S.min(x0,x1)&&q[0]<=S.max(x0,x1)&&q[1]>=S.min(y0,y1)&&q[1]<=S.max(y0,y1))m[(j*nx+i)*2+1]=0}}
 for(const R of o.cut||[]){const [x0,y0,x1,y1]=R;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=xf(C2P,[F.x0+i*r,F.y0+j*r,0]);if(q[0]>=x0&&q[0]<=x1&&q[1]>=y0&&q[1]<=y1)m[(j*nx+i)*2]=0}}
 if(T.msk)G.deleteTexture(T.msk);T.msk=tex(nx,ny,G.RG8,G.RG,G.UNSIGNED_BYTE,m,true)}
function buildTrees(){T.treeN=[S.floor((F.nx-1)*F.r/60),S.floor((F.ny-1)*F.r/60)];B.tree={vao:G.createVertexArray()}}
function buildBld(){const g=G,d=FWD.bld,b=dec(d.b,Uint8Array),z=dec(d.z,Int16Array),n=d.n,out=new Float32Array(n*8),dv=new DataView(b.buffer);
 for(let i=0;i<n;i++){const o=i*8;out[i*8]=dv.getInt16(o,true)*2;out[i*8+1]=dv.getInt16(o+2,true)*2;out[i*8+2]=z[i]/4-1.5;out[i*8+3]=-b[o+7]/255*S.PI;
  out[i*8+4]=b[o+4];out[i*8+5]=b[o+5];out[i*8+6]=b[o+6]+1.5;out[i*8+7]=((i*2654435761)>>>0)/4294967296}
 const vao=g.createVertexArray();g.bindVertexArray(vao);vbuf(out,[[0,4,0],[1,4,16]],32,true);g.bindVertexArray(null);B.bld={vao,n}}
// ----- the landmark meshes
function buildMesh(){
 const V=[],lamps=[];
 const tri=(a,b,c,col,k)=>{for(const p of [a,b,c])V.push(p[0],p[1],p[2],col[0],col[1],col[2],k)};
 const quad=(a,b,c,d,col,k)=>{tri(a,b,c,col,k);tri(a,c,d,col,k)};
 // a box centred on (x,y) from z0 to z1, w across (x), l along (y), turned by h (radians, clockwise from north)
 const box=(x,y,z0,z1,w,l,h,col,k=0,top=1)=>{const c=S.cos(h),s=S.sin(h),P=(u,v,z)=>[x+u*c+v*s,y-u*s+v*c,z],W=w/2,L=l/2;
  const A=P(-W,-L,z0),Bq=P(W,-L,z0),Cq=P(W,L,z0),D=P(-W,L,z0),E=P(-W,-L,z1),Fq=P(W,-L,z1),Gq=P(W,L,z1),Hq=P(-W,L,z1);
  quad(A,Bq,Fq,E,col,k);quad(Bq,Cq,Gq,Fq,col,k);quad(Cq,D,Hq,Gq,col,k);quad(D,A,E,Hq,col,k);if(top)quad(E,Fq,Gq,Hq,col,k)};
 const bar=(p,q,r,col,k=0)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=S.hypot(...d);if(L<1e-3)return;const t=d.map(v=>v/L),u0=S.abs(t[2])>.9?[1,0,0]:[0,0,1];
  let u=[t[1]*u0[2]-t[2]*u0[1],t[2]*u0[0]-t[0]*u0[2],t[0]*u0[1]-t[1]*u0[0]];const ul=S.hypot(...u);u=u.map(v=>v/ul);const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
  const ring=(c)=>[0,1,2,3].map(i=>{const a=i*S.PI/2+S.PI/4;return [c[0]+(u[0]*S.cos(a)+w[0]*S.sin(a))*r,c[1]+(u[1]*S.cos(a)+w[1]*S.sin(a))*r,c[2]+(u[2]*S.cos(a)+w[2]*S.sin(a))*r]});
  const A=ring(p),Bq=ring(q);for(let i=0;i<4;i++){const j=(i+1)%4;quad(A[i],A[j],Bq[j],Bq[i],col,k)}};
 const lamp=(p,c,size,kind=0)=>lamps.push(p[0],p[1],p[2],size,c[0],c[1],c[2],kind);
 // Ascension Bridge, from Keep Up's own deck (FWD.bridge): towers, portals, main cables, deck, lamps, aircraft lights
 const br=FWD.bridge,deck=br.deck,tw=br.tw,ZT=br.z0+br.top,OR=[.62,.19,.10],X=tw[0][0];
 FW.bridge={x:X,y0:deck[0][1],y1:deck[deck.length-1][1],z:br.z0};
 for(let i=0;i<deck.length-1;i++){const a=deck[i],b=deck[i+1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=S.hypot(b[0]-a[0],b[1]-a[1]),h=S.atan2(b[0]-a[0],b[1]-a[1]),z=(a[2]+b[2])/2;
  box(m[0],m[1],z-7.5,z+.6,27,L+.4,h,OR,1);                                                          // deck and its stiffening truss
  for(const e of [-1,1]){lamps.push(m[0]+e*13.5,m[1],z+9.5,7,1,.72,.38,5)}
  if(i%3===0&&(S.abs(m[1]-tw[0][1])>40&&S.abs(m[1]-tw[1][1])>40)&&(m[1]>tw[0][1]||m[1]<tw[1][1]))box(m[0],m[1],-2,z-7.5,10,8,h,[.5,.48,.44],0)}   // approach piers
 const cab=s=>{const y0=deck[0][1],y1=deck[deck.length-1][1],t0=tw[0][1],t1=tw[1][1],mid=(t0+t1)/2,zm=(tw[0][2]+tw[1][2])/2+4;
  if((s-t0)*(s-t1)<=0){const u=(s-mid)/((t1-t0)/2);return zm+(ZT-zm)*u*u}
  const near0=S.abs(s-t0)<S.abs(s-t1),T0=near0?t0:t1,E=near0?y0:y1,z0=(near0?deck[0][2]:deck[deck.length-1][2])+2,u=(s-E)/(T0-E);return z0+(ZT-z0)*u-4*13*u*(1-u)};
 for(const e of [-1,1]){let prev=null;const y0=deck[0][1],y1=deck[deck.length-1][1],N=80;
  for(let i=0;i<=N;i++){const y=y0+(y1-y0)*i/N,p=[X+e*11.3,y,cab(y)];if(prev)bar(prev,p,1.1,OR,1);
   if(i%2===0)lamps.push(p[0],p[1],p[2]+1.4,4.5,1,.82,.55,5);prev=p}}
 for(const t of tw){const z0=t[2],x=t[0],y=t[1];
  for(const e of [-1,1]){box(x+e*11.7,y,-4,z0+36,8.2,10,0,OR,1);box(x+e*11.4,y,z0+36,z0+100,6.6,8.4,0,OR,1);box(x+e*11.1,y,z0+100,ZT+3,5.4,7,0,OR,1)}
  for(const zz of [z0-20,z0+28,z0+64,z0+96,z0+126])box(x,y,zz,zz+(zz>z0+120?7:5),22,6,0,OR,1);
  box(x,y,-6,1.5,34,24,0,[.45,.44,.41],0);                                                          // the pier in the water
  for(const e of [-1,1])lamps.push(x+e*11.1,y,ZT+4.5,11,1,.08,.04,4)}
 FW.nbV=V.length/7;for(let i=0;i<64;i++)lamp([0,0,0],[1,.95,.82],2.6,3);FW.nbL=lamps.length/8;
 // the observatory: drum and dome on the knoll; the lighthouse; the Solarium; the school; the gas station's canopy
 const L=FWD.lm,ring=(c,r0,r1,z0,z1,col,k,n=16)=>{for(let i=0;i<n;i++){const a=i/n*S.PI*2,b=(i+1)/n*S.PI*2;quad([c[0]+r0*S.cos(a),c[1]+r0*S.sin(a),z0],[c[0]+r0*S.cos(b),c[1]+r0*S.sin(b),z0],[c[0]+r1*S.cos(b),c[1]+r1*S.sin(b),z1],[c[0]+r1*S.cos(a),c[1]+r1*S.sin(a),z1],col,k)}};
 {const c=L.dome,z=c[2];box(c[0],c[1]+18,z-2,z+9,40,22,0,[.78,.76,.72],3);ring(c,14,14,z-2,z+10,[.86,.85,.82],4);for(let i=0;i<6;i++){const a=i/6*S.PI/2,b=(i+1)/6*S.PI/2;ring(c,14*S.cos(a),14*S.cos(b),z+10+14*S.sin(a),z+10+14*S.sin(b),[.92,.92,.9],4)}
  lamp([c[0],c[1],z+26],[1,.08,.04],8,1)}
 {const c=L.light,z=c[2];ring(c,3.6,2.6,z,z+22,[.95,.95,.92],0,10);ring(c,2.8,2.8,z+22,z+26,[.3,.32,.3],3,10);box(c[0]+7,c[1],z,z+6,9,7,0,[.9,.9,.86],3);lamp([c[0],c[1],z+24.5],[1,.95,.8],16,2);FW.lighthouse=[c[0],c[1],z+24.5]}
 {const c=L.sol,z=c[2];box(c[0],c[1],z,z+8,46,22,0.3,[.7,.8,.82],3);for(let i=0;i<6;i++){const a=i/6*S.PI/2,b=(i+1)/6*S.PI/2;ring([c[0],c[1]],11*S.cos(a),11*S.cos(b),z+8+9*S.sin(a),z+8+9*S.sin(b),[.68,.82,.86],3,12)}}
 {const c=L.school,z=c[2];box(c[0]-40,c[1]+5,z-3,z+17,150,26,0,[.58,.52,.45],3);box(c[0]-40,c[1]-55,z-3,z+15,150,22,0,[.58,.52,.45],3);box(c[0]-110,c[1]-25,z-3,z+16,24,90,0,[.58,.52,.45],3);
  box(c[0]+30,c[1]-25,z-3,z+15,24,90,0,[.58,.52,.45],3);box(c[0]-40,c[1]+5,z+17,z+46,9,9,0,[.6,.54,.47],3);ring([c[0]-40,c[1]+5],5,.4,z+46,z+56,[.25,.28,.3],0,4)}
 {const c=L.gas;box(c[0],c[1],c[2],c[2]+5.5,18,10,0,[.85,.85,.82],3);lamp([c[0],c[1],c[2]+5],[1,.9,.7],8)}
 // the container cranes on the docks
 for(const [x,y] of L.cranes){const z=hAt(x,y)+0,h=1.05,c=[.62,.24,.12];for(const u of [-8,8])for(const v of [-9,9])bar([x+u,y+v,z],[x+u,y+v,z+42],.9,c);box(x,y,z+40,z+46,22,24,h,c);bar([x,y,z+46],[x-48*S.sin(h+S.PI/2),y-48*S.cos(h+S.PI/2),z+48],1.6,c);
  lamp([x,y,z+48],[1,.08,.04],7,1);lamp([x,y,z+20],[1,.8,.5],7)}
 // sea stacks off the Big Sur cliffs
 for(const [x,y,r,h] of L.stacks){const c=[.32,.29,.25];ring([x,y],r,r*.45,-3,h,c,0,6);ring([x,y],r*.45,.5,h,h+3,c,0,6)}
 // lamps along the roads (FWD.lamps)
 const lp=dec(FWD.lamps.p,Int16Array);for(let i=0;i<lp.length;i+=3)lamp([lp[i],lp[i+1],lp[i+2]],[1,.66,.32],6);
 const g=G,vao=g.createVertexArray();g.bindVertexArray(vao);vbuf(new Float32Array(V),[[0,3,0],[1,3,12],[2,1,24]],28);g.bindVertexArray(null);B.mesh={vao,n:V.length/7};
 const lv=g.createVertexArray();g.bindVertexArray(lv);vbuf(new Float32Array(lamps),[[0,4,0],[1,4,16]],32);g.bindVertexArray(null);B.lamp={vao:lv,n:lamps.length/8};
 FW.stats.tris=V.length/21;FW.stats.lamps=lamps.length/8}

// ---------------------------------------------------------------- lighting presets (each page passes its own values over these)
const PRESET={
 night:{sun:[-.33,-.6,.73],sunC:[.05,.06,.09],amb:[.022,.027,.042],hazeA:[.06,.07,.1],hazeS:[.06,.07,.1],vis:9000,hh:500,night:1,exp:1,glow:[1,1,1]},
 day:{sun:[-.5,-.3,.6],sunC:[1.5,1.38,1.2],amb:[.38,.44,.55],hazeA:[.70,.74,.80],hazeS:[.95,.86,.70],vis:22000,hh:900,night:0,exp:1,glow:[0,0,0]},
 dusk:{sun:[-.9,.1,.08],sunC:[1.3,.62,.3],amb:[.20,.20,.30],hazeA:[.55,.45,.52],hazeS:[1.1,.62,.38],vis:20000,hh:700,night:.25,exp:1,glow:[1,1,.6]}};
FW.PRESET=PRESET;

function init(key,o={},gl0){
 G=gl0||gl;FW.key=key;opt=o;const f=o.frame||frameOf(key),m=mat(f);P2C=m.p2c;C2P=m.c2p;
 if(!FW.ready){const t=performance.now();
  BACK=o.glsl?DAYB(o.glsl):OWN;FW.day=!!o.glsl;
  P.land=compile(LANDV,LANDF());P.tree=compile(TREEV,TREEF());P.bld=compile(BLDV,BLDF());P.mesh=compile(MESHV,MESHF().replace(/BRZ/g,FWD.bridge.z0.toFixed(1)));P.lamp=compile(LAMPV,LAMPF);
  buildLand();buildTrees();buildBld();buildMesh();FW.ready=true;FW.stats.ms=S.round(performance.now()-t)}
 buildMask(key,o);return FW}
// page vectors (directions) -> campus
const dirC=v=>{const p=P2C;return [p[0]*v[0]+p[4]*v[1],p[1]*v[0]+p[5]*v[1],v[2]]};
function setCommon(pr,o,L){const g=G,u=pr.u;
 if(u.vp)g.uniformMatrix4fv(u.vp,false,tmpVP);if(u.pj)g.uniform4fv(u.pj,FW._pj);if(u.kb)g.uniform1f(u.kb,o.kb??opt.kb??1.03);if(u.ztop)g.uniform1f(u.ztop,FW._zt);if(u.cone){const k=o.cone||opt.cone;g.uniform4fv(u.cone,k?k.slice(0,4):[0,0,0,0]);g.uniform2fv(u.coneR,k?k.slice(4,6):[1,2])}if(u.nr)g.uniform2fv(u.nr,o.nr||opt.nr||[1400,500]);if(u.fa)g.uniform4fv(u.fa,o.fa||opt.fa||[1/16000,.8,900,30000]);
 const gr=o.grass||opt.grass||[[.31,.235,.10],[.40,.30,.13],[.15,.18,.08]];if(u.gA){g.uniform3fv(u.gA,gr[0]);g.uniform3fv(u.gB,gr[1]);g.uniform3fv(u.gC,gr[2])}if(u.eyeC)g.uniform3fv(u.eyeC,FW._eye);
 if(u.fineG)g.uniform4f(u.fineG,F.x0,F.y0,F.r,0);if(u.fineN)g.uniform4f(u.fineN,F.nx,F.ny,0,0);if(u.covG)g.uniform4f(u.covG,FWD.cover.x0,FWD.cover.y0,FWD.cover.r,FWD.cover.nx);
 if(u.c2p)g.uniformMatrix4fv(u.c2p,false,C2P);
 if(u.sunD)g.uniform3fv(u.sunD,L.sunD);if(u.sunC)g.uniform3fv(u.sunC,L.sunC);if(u.amb)g.uniform3fv(u.amb,L.amb);if(u.hazeA)g.uniform3fv(u.hazeA,L.hazeA);if(u.hazeS)g.uniform3fv(u.hazeS,L.hazeS);
 if(u.glowC)g.uniform3fv(u.glowC,L.glow);
 if(FW.day){if(typeof DAYLIGHT==='object'&&DAYLIGHT.bind)DAYLIGHT.bind(u);if(u.eyeP)g.uniform3fv(u.eyeP,FW._eyeP);
  const a=o.dyAir||(typeof dayAir!=='undefined'?[S.min(dayAir[0],o.thin??1.3e-4),dayAir[1],dayAir[2],dayAir[3]]:[1.3e-4,1,.92,1]);if(u.dyAir)g.uniform4fv(u.dyAir,a);if(u.dyWood)g.uniform4fv(u.dyWood,o.dyWood||[0,1,1,0])}if(u.air)g.uniform4f(u.air,L.vis,L.hh,L.night,L.exp);if(u.mir)g.uniform4fv(u.mir,o.plane||[0,0,1,-1e9]);if(u.time)g.uniform1f(u.time,o.t??performance.now()/1000)}
function bindTex(pr,list){const g=G;list.forEach(([n,t],i)=>{if(pr.u[n]==null)return;g.activeTexture(g.TEXTURE0+12+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(pr.u[n],12+i)});g.activeTexture(g.TEXTURE0)}
// The GL state draw() changes and puts back, kept in JS (perf-joins, 23 Dec): asking the context (isEnabled, getParameter DEPTH_FUNC,
// DEPTH_WRITEMASK, ACTIVE_TEXTURE) makes the page wait each frame until the GPU process has caught up with everything queued so far
// (WebKit: every one of them; Chrome: DEPTH_FUNC), which cost ~10 ms a frame. Asked once, then followed through the context's own calls.
function shadow(g){
 if(g.__fwShadow)return g.__fwShadow;
 const s={dt:g.isEnabled(g.DEPTH_TEST),cull:g.isEnabled(g.CULL_FACE),blend:g.isEnabled(g.BLEND),mask:g.getParameter(g.DEPTH_WRITEMASK),df:g.getParameter(g.DEPTH_FUNC),tu:g.getParameter(g.ACTIVE_TEXTURE)};
 const DT=g.DEPTH_TEST,CF=g.CULL_FACE,BL=g.BLEND,en=g.enable,dis=g.disable,dm=g.depthMask,dfn=g.depthFunc,at=g.activeTexture;
 g.enable=function(c){if(c===DT)s.dt=true;else if(c===CF)s.cull=true;else if(c===BL)s.blend=true;return en.call(this,c)};
 g.disable=function(c){if(c===DT)s.dt=false;else if(c===CF)s.cull=false;else if(c===BL)s.blend=false;return dis.call(this,c)};
 g.depthMask=function(f){s.mask=!!f;return dm.call(this,f)};
 g.depthFunc=function(f){s.df=f;return dfn.call(this,f)};
 g.activeTexture=function(u){s.tu=u;return at.call(this,u)};
 return g.__fwShadow=s}
// o: {vp, eye (page), near | proj:[A,B], plane (page mirror plane), light:{...} or preset name, t, res:[w,h], focus, skip:{trees,bld,lamps,mesh,water}}
function draw(o={}){
 if(!FW.on||!FW.ready)return;const g=G;
 const vp0=o.vp||VP,eye0=o.eye||eye,near=o.near??(typeof nearZ==='number'?nearZ:.045);
 mulM(vp0,C2P,tmpVP);const E=xf(P2C,eye0);FW._eye=E;FW._eyeP=eye0;
 const A=o.proj?o.proj[0]:1.00002,Bv=o.proj?o.proj[1]:2*near,far=A>1?Bv/(A-1):1e7,D0=o.d0??S.min(far*.86,1e7),lim=A-Bv/D0;FW._pj=[A,Bv,D0,lim];FW._zt=o.top?A-Bv/o.top:1-4e-7;
 const base=PRESET[typeof o.light==='string'?o.light:(o.light&&o.light.preset)||'night'],l={...base,...(typeof o.light==='object'?o.light:{})};
 const sd=dirC(l.sun),sl=S.hypot(...sd);const L={sunD:sd.map(v=>v/sl),sunC:l.sunC,amb:l.amb,hazeA:l.hazeA,hazeS:l.hazeS,vis:l.vis,hh:l.hh,night:l.night,exp:l.exp,glow:l.glow};
 const sk=Object.assign({},opt.skip||{},o.skip||{});
 const sh=shadow(g),was={dt:sh.dt,cull:sh.cull,blend:sh.blend,mask:sh.mask,prog:g.getParameter(g.CURRENT_PROGRAM),vao:g.getParameter(g.VERTEX_ARRAY_BINDING),tu:sh.tu,df:sh.df};
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.disable(g.CULL_FACE);g.disable(g.BLEND);
 // the land
 let pr=P.land;g.useProgram(pr.p);setCommon(pr,o,L);g.uniform1f(pr.u.water,sk.water||opt.water===0?0:1);g.uniform1f(pr.u.town,1);
 const fwd0=[tmpVP[3],tmpVP[7],tmpVP[11]];
 for(const name of ['outer','fine']){const b=B[name];bindTex(pr,[['hT',b.tex],['hF',T.hF],['cov',T.cov],['msk',T.msk]]);g.uniform4fv(pr.u.g,b.g);g.uniform1f(pr.u.outer,b.outer);g.bindVertexArray(b.vao);
  const cx=E[0],cy=E[1];b.chunks.sort((p,q)=>S.hypot((q.x0+q.x1)/2-cx,(q.y0+q.y1)/2-cy)-S.hypot((p.x0+p.x1)/2-cx,(p.y0+p.y1)/2-cy));
  for(const c of b.chunks){// far to near; cull chunks behind the camera: all corners with w < 0
   let any=false;for(const [x,y] of [[c.x0,c.y0],[c.x1,c.y0],[c.x0,c.y1],[c.x1,c.y1]])for(const z of [-60,600])if(fwd0[0]*x+fwd0[1]*y+fwd0[2]*z+tmpVP[15]>-50){any=true}
   if(any)g.drawElements(g.TRIANGLES,c.n,g.UNSIGNED_INT,c.off*4)}}
 // the trees
 if(!sk.trees){pr=P.tree;g.useProgram(pr.p);setCommon(pr,o,L);bindTex(pr,[['hF',T.hF],['cov',T.cov],['msk',T.msk]]);g.uniform4f(pr.u.tg,T.treeN[0],60,o.treeNear??opt.treeNear??1800,o.treeFar??14000);
  g.bindVertexArray(B.tree.vao);g.drawArraysInstanced(g.TRIANGLES,0,12,T.treeN[0]*T.treeN[1])}
 // the city
 if(!sk.bld){pr=P.bld;g.useProgram(pr.p);setCommon(pr,o,L);bindTex(pr,[['msk',T.msk]]);g.bindVertexArray(B.bld.vao);g.drawArraysInstanced(g.TRIANGLES,0,30,B.bld.n)}
 // the landmarks
 if(!sk.mesh){pr=P.mesh;g.useProgram(pr.p);setCommon(pr,o,L);bindTex(pr,[['msk',T.msk]]);g.bindVertexArray(B.mesh.vao);
  if(!sk.bridge){g.uniform1f(pr.u.useMask,0);g.drawArrays(g.TRIANGLES,0,FW.nbV)}g.uniform1f(pr.u.useMask,1);g.drawArrays(g.TRIANGLES,FW.nbV,B.mesh.n-FW.nbV)}
 // the lights
 if(!sk.lamps&&(L.night>.05||true)){pr=P.lamp;g.useProgram(pr.p);setCommon(pr,o,L);bindTex(pr,[['msk',T.msk]]);
  const res=o.res||[g.drawingBufferWidth,g.drawingBufferHeight],foc=o.focus??(typeof focus==='number'?focus:1.5);
  g.uniform4f(pr.u.lp,foc*res[1]/2,S.max(L.night,0),sk.bridge?0:1,L.vis);g.uniform4f(pr.u.brg,FW.bridge.x,FW.bridge.y0,FW.bridge.y1,FW.bridge.z+1);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false);g.bindVertexArray(B.lamp.vao);if(sk.bridge)g.drawArrays(g.POINTS,FW.nbL,B.lamp.n-FW.nbL);else g.drawArrays(g.POINTS,0,B.lamp.n);g.depthMask(true)}
 g.bindVertexArray(was.vao);g.useProgram(was.prog);g.activeTexture(was.tu);
 if(!was.blend)g.disable(g.BLEND);else g.enable(g.BLEND);if(was.cull)g.enable(g.CULL_FACE);if(!was.dt)g.disable(g.DEPTH_TEST);g.depthFunc(was.df);g.depthMask(was.mask)}
// one call from a page's frame: set up once (the day roads pass their GLSL_LIGHT and sun by themselves), then draw. o: init options and draw options together
FW.page=(key,o={})=>{
 if(!FW.ready||FW.key!==key){const day=o.day??(typeof GLSL_LIGHT==='string'&&typeof DAYLIGHT==='object');init(key,{...o,glsl:day?GLSL_LIGHT:null})}
 if(o.s!=null&&FWD.framesS&&FWD.framesS[key]){const f=frameAt(FWD.framesS[key],o.s),m=mat(f);P2C=m.p2c;C2P=m.c2p}   // a page whose road is shorter than the map's: its frame by s
 const day=FW.day;draw({...o,light:o.light||(day?{preset:'day',sun:typeof SUND!=='undefined'?SUND:[-.5,-.3,.6]}:'night')})};
FW.init=init;FW.draw=draw;FW.hAt=(x,y)=>hAt(x,y);FW.toCampus=p=>xf(P2C,p);FW.toPage=p=>xf(C2P,p);
return FW})();
