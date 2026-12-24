const scene=document.querySelector('#scene'),hud=document.querySelector('#hud'),ctx=hud.getContext('2d');
const gl=scene.getContext('webgl2',{alpha:false,antialias:!testing,preserveDrawingBuffer:testing,powerPreference:'high-performance'});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4, and was shut down at 8)
{const e=gl&&gl.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
if(!gl)throw Error('Open the saved HTML in Safari or Chrome with WebGL 2 enabled.');
const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow}=Math,TAU=2*PI;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k)),pulse=x=>exp(-x*x);
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map(v=>v*b),dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],unit=a=>mul(a,1/(hypot(...a)||1)),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const up=[0,0,1],O=[0,0,0],I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],tr=([x,y,z])=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
function mm(a,b){let t=[];for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)t.push(a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]);return t}
function mv(m,[x,y,z]){return [0,1,2,3].map(i=>x*m[i]+y*m[i+4]+z*m[i+8]+m[i+12])}
let nearZ=.045,VP=I,eye=O,right,topV,fwd,focus=1,camRoll=0;
function camera(at,look,fov,bank=0,near=.045){
 nearZ=near;eye=at;fwd=unit(sub(look,eye));right=unit(cross(fwd,up));topV=cross(right,fwd);
 if(bank){right=add(mul(right,cos(bank)),mul(topV,sin(bank)));topV=cross(right,fwd)}
 const [a,b,c]=right,[d,e,f]=topV,[g,h,i]=fwd;focus=1/tan(fov*PI/360);
 VP=mm([focus*.5625,0,0,0,0,focus,0,0,0,0,1.00002,1,0,0,-near*2,0],[a,d,g,0,b,e,h,0,c,f,i,0,-dot(right,eye),-dot(topV,eye),-dot(fwd,eye),1])
}
function program(v,f){
 let p=gl.createProgram();for(let [ty,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
 let sh=gl.createShader(ty);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 let u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){let k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}
 return {p,u}
}
const textures={},aniso=gl.getExtension('EXT_texture_filter_anisotropic');
function texture(name,im,repeat=true){const t=textures[name]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(!repeat)for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 // anisotropic filtering on every picture, so facades along a street, tunnel walls and signs seen at a glance stay sharp (8x tiling, 4x the clamped atlases)
 if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,min(repeat?8:4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.generateMipmap(gl.TEXTURE_2D)}
// Alpha to coverage for cut-out leaves (render polish, 23 Dec). In a kit's colour pass, in place of `if(q.a<T)discard;`:
//   ${COVER}  ...  float cv=cover(q.a,T);if(cv<.02)discard;  ...  frag=vec4(colour,cv);   (every other material in that pass writes alpha 1)
// and draw the opaque chunks between A2C(1) and A2C(0). The 4x MSAA buffer (post.js) then turns the edge into up to 4 coverage samples:
// smooth leaf edges that do not crawl. Shadow and depth-only passes keep their plain discard.
const COVER=`float cover(float a,float t){return clamp((a-t)/max(fwidth(a),1e-4)+.5,0.,1.);}`;
const A2C=on=>on?gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE):gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
function use(pr,names=[]){gl.useProgram(pr.p);let u=pr.u;
 // fix-cars: on the vehicle program 'bay' and 'academy' stand for the cars' own surroundings (carEnv below), not the bay and Academy pictures
 names.forEach((n,i)=>{if(pr===vehicle&&CARENV_ALIAS[n])n=CARENV_ALIAS[n];gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[n]);gl.uniform1i(u[n],i)});
 if(u.vp)gl.uniformMatrix4fv(u.vp,false,VP);if(u.eye)gl.uniform3fv(u.eye,eye);return u}
const buff=(b,kind=gl.ARRAY_BUFFER)=>{const o=gl.createBuffer();gl.bindBuffer(kind,o);gl.bufferData(kind,b,gl.STATIC_DRAW);return o};
function attr(i,n,t,d,offset,normalized=false){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,normalized,d,offset)}
function decode(s){let b=atob(s),a=new Uint8Array(b.length);for(let j=0;j<a.length;j++)a[j]=b.charCodeAt(j);return a}
const pts=data.parts;
// ---------- fix-cars (polish 23 Dec): what the cars' paint, glass and chrome reflect at night ----------
// Two small panoramas drawn at load (equirectangular, 512x256: azimuth across, straight up at the top, the horizon at the middle): 'wenv', the
// country (redwood and hill tops black against a blue night, a few far lamps, a dark wet road below) and 'cenv', the city (a skyline of lit windows
// under a sodium glow, street lamps, their streaks in the wet road). A road mixes them by CARENV below (or ROUTE.carEnv: 0 country .. 1 city, or a
// function of s). They replace the painted Academy and bay pictures every car used to reflect on every road.
const CARENV_ALIAS={bay:'cenv',academy:'wenv'};
const CARENV={leo:1,aries:1,scorpio:1,'cruise-altair-siberia':1,gemini:.75,virgo:.65,home:.45,libra:.5,pisces:.15,
 keepup:s=>typeof A==='object'&&A.ramp?sm(A.t2b-150,A.ramp+100,s):0};
function carEnvAt(s){const v=typeof RT==='object'&&RT.carEnv!==undefined?RT.carEnv:CARENV[typeof RT==='object'?RT.id:''];return clamp(typeof v==='function'?v(s):v||0)}
function carEnvTextures(){
 const W=512,H=256,Y=H/2;let q=11;const rn=()=>((q=Math.imul(1103515245,q)+12345|0)>>>0)/4294967296;
 const make=(name,city)=>{
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  let gr=g.createLinearGradient(0,0,0,Y);   // the sky: dark overhead, a glow along the horizon (sodium over a city, moonlit blue over the hills)
  gr.addColorStop(0,city?'#0b0b12':'#05080f');gr.addColorStop(.55,city?'#1a1720':'#0d1424');gr.addColorStop(.85,city?'#302828':'#22304a');gr.addColorStop(1,city?'#56402e':'#3a4660');g.fillStyle=gr;g.fillRect(0,0,W,Y);   // cars-shade: the city's sodium-lit cloud a little brighter. (This fill had been commented out by mistake: with no sky drawn, the faint
  // edges of the horizon glows un-premultiplied to full gold on upload, so roofs and bonnets mirrored gold-brown instead of the dark sky.)
  if(!city)for(let i=0;i<90;i++){g.fillStyle=`rgba(230,235,255,${.25+.5*rn()})`;g.fillRect(rn()*W,rn()*Y*.7,1,1)}
  const moon=(x,y,r)=>{const m=g.createRadialGradient(x,y,0,x,y,r*6);m.addColorStop(0,'rgba(235,240,255,1)');m.addColorStop(.16,'rgba(200,215,255,.5)');m.addColorStop(1,'rgba(120,140,200,0)');g.fillStyle=m;g.fillRect(x-r*6,y-r*6,r*12,r*12)};
  moon(W*.62,Y*.42,3);
  const glow=(x,y,r,col,a)=>{const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,`rgba(${col},${a})`);m.addColorStop(1,`rgba(${col},0)`);g.fillStyle=m;g.fillRect(x-r,y-r,2*r,2*r)};
  const lamps=[];
  if(city){
   // the skyline: blocks of different heights, windows lit warm or cold, now and then a neon band
   for(let x=0;x<W;){const w=5+rn()*22,h=10+rn()*rn()*84,top=Y-h;   // cars-shade: taller, so bonnets and roofs mirror facades, not only sky
   g.fillStyle=`rgb(${8+rn()*8|0},${9+rn()*8|0},${14+rn()*10|0})`;g.fillRect(x,top,w+1,h);
    for(let yy=top+2;yy<Y-2;yy+=3)for(let xx=x+1;xx<x+w-1;xx+=2)if(rn()<.3){const warm=rn()<.75;g.fillStyle=warm?`rgba(255,${190+rn()*40|0},${110+rn()*40|0},${.55+.45*rn()})`:`rgba(170,205,255,${.5+.4*rn()})`;g.fillRect(xx,yy,1,1)}
    if(rn()<.12){g.fillStyle=rn()<.5?'rgba(255,60,120,.9)':'rgba(60,200,255,.9)';g.fillRect(x+1,top+3+rn()*h*.5,w-2,1)}
    x+=w}
   glow(W*.25,Y,90,'255,150,70',.22);glow(W*.75,Y,110,'255,140,60',.2);
   for(let x=6;x<W;x+=26+rn()*20)lamps.push([x,Y-3-rn()*9,1]);
   for(let x=0;x<W;x+=40+rn()*30){g.fillStyle=`rgba(255,${170+rn()*50|0},${90+rn()*50|0},.55)`;g.fillRect(x,Y-4,10+rn()*16,3)}   // cars-shade: lit shop fronts at street level
   for(let x=10;x<W;x+=48+rn()*40)lamps.push([x,Y-22-rn()*44,1.3])   // and street lamps overhead, for the bonnet and roof
  }else{
   // the woods and the ridges: redwood spires and round hill tops in black, a few far lamps on the slopes
   g.fillStyle='#05080a';g.beginPath();g.moveTo(0,Y);for(let x=0;x<=W;x+=2){const ridge=10+8*Math.sin(x*.021)+6*Math.sin(x*.057+1)+(rn()<.35?rn()*16:0);g.lineTo(x,Y-ridge)}g.lineTo(W,Y);g.closePath();g.fill();
   for(let i=0;i<60;i++){const x=rn()*W,h=14+rn()*34,w=3+rn()*4;g.beginPath();g.moveTo(x-w,Y);g.lineTo(x,Y-h);g.lineTo(x+w,Y);g.fill()}
   for(let i=0;i<14;i++)lamps.push([rn()*W,Y-2-rn()*6,.55])
  }
  for(const [x,y,a] of lamps){glow(x,y,7,'255,190,110',.55*a);g.fillStyle=`rgba(255,235,200,${a})`;g.fillRect(x-.5,y-.5,1.5,1.5)}
  // below the horizon: the wet road, dark, with each light drawn down it in a streak
  gr=g.createLinearGradient(0,Y,0,H);gr.addColorStop(0,city?'#1c1612':'#10141c');gr.addColorStop(.25,'#08090c');gr.addColorStop(1,'#030305');g.fillStyle=gr;g.fillRect(0,Y,W,Y);
  for(const [x,y,a] of lamps){const s=g.createLinearGradient(0,Y,0,Y+50);s.addColorStop(0,`rgba(255,180,100,${.4*a})`);s.addColorStop(1,'rgba(255,180,100,0)');g.fillStyle=s;g.fillRect(x-1.5,Y,3,50)}
  texture(name,c,true)};
 make('wenv',0);make('cenv',1)
}
// the street lamp a vehicle at s passes under: the same 36 m beat as the old whole-body `lamp` pulse, now a place the paint can mirror
function lampNear(s){const n=Math.round(s/36),sl=n*36;return [...at(sl,n%2?5.6:-5.6,7.2),DAY?0:.3+.6*pulse((Math.abs(s+18)%36-18)/6)]}
// cars-shade: the next lamp along (ahead or behind, whichever is nearer after the one being passed), a little dimmer out in the country
function lampNext(s){const r=Math.round(s/36),n=r+(s>=r*36?1:-1),sl=n*36;return [...at(sl,n%2?5.6:-5.6,7.2),DAY?0:.55*(.35+.65*carEnvAt(s))]}
// cars-shade: a vehicle's own frame and wheels for carAO (front axle y, rear axle y, wheel radius, half track)
const A911=[1.106,-1.165,.318,.7],ABIKE=[.72,-.704,.304,.08],ANONE=[0,0,0,0];
function carAxles(m){if(m.ax)return m.ax;if(m.rig===0)return m.ax=A911;if(m.rig===20)return m.ax=ABIKE;
 if(m.parts){let f=-9,r=9,t=0;for(const o of m.parts)if(o.spin){const h=m.parts[o.p].m;f=max(f,h[13]);r=min(r,h[13]);t=max(t,abs(h[12]))}if(t>0)return m.ax=[f,r,m.wheelR||.33,t]}
 return m.ax=[1.3+(m.len||0)*.45,-1.3-(m.len||0)*.45,.33,.75]}
function carFrame(u,M,A){gl.uniformMatrix4fv(u.carM,false,M||I);gl.uniform4fv(u.carA,M?A:ANONE)}
function meshes(){
 DAY=typeof DAYLIGHT==='object'?DAYLIGHT:null;vehicle=vehicleProgram();carEnvTextures();
 let b=decode(data.bin);data.bin=null;
 for(let [i,o] of pts.entries()){
 o.base=o.p<0?i:pts[o.p].base;o.rest=mat12(o.k?o.k[o.k.length-1]:o.m);
 for(let name of ['s','g'])if(o[name]){
 const [start,n,t]=o[name],vao=gl.createVertexArray();o[name]={vao,t};gl.bindVertexArray(vao);
 buff(b.subarray(start,start+18*n));attr(0,3,gl.SHORT,18,0);attr(1,3,gl.BYTE,18,6,true);attr(2,2,gl.UNSIGNED_SHORT,18,10,true);attr(3,4,gl.UNSIGNED_BYTE,18,14);
 buff(b.subarray(start+18*n,start+18*n+2*t),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null)}
 }}
// Daylight: a road by day defines DAYLIGHT={glsl,bind(u),vignette,top}. `glsl` is added to the vehicle shader and declares the sun, sky and air (dySun, dyEnv, dyAmb, dyHaze, dyTone) the cars are lit by (CARMAT: cars-shade; it used to hold a dayCar() of its own), lighting every pixel of
// every vehicle in place of the night's lamps (and dayPerson() for the people, see rider.js); bind(u) hands over its uniforms. Head lamps, lamp halos and lamp
// pools are then off and only brake lights glow. Without it DAY is null, every shader is the same text as before and nothing below changes.
// ---------- cars-shade (polish, 23 Dec 2026): ONE car material ----------
// Every vehicle surface (k 0..7) is shaded by cmSurface() in racekit/carmat.js (CARMAT_CORE, the same text the walked pages use), in linear light,
// the same by day and by night. This sets only the light it is shaded in:
//  cEnv(R,rough)  what a surface mirrors: by day the road's own sky and tree line (dyEnv), by night its country or city panorama (wenv/cenv)
//  cIrr(N)        the light from all round: by day dyAmb (sky above, sunlit ground below), by night the panorama blurred right down
//  cKey(i,...)    by day the sun with the road's own shadow maps (dySun); by night the street lamp being passed, the next one, and the moon
// and carAO from where a point lies on the car (carM, carA: the underside and sills, the wheels tucked under the arches).
const CARPAINT=CARMAT_PAINT;
function CARMAT(){const day=!!DAY,dn=day&&/\bdyNight\b/.test(DAY.glsl);return `
#define CM_NL 3
#define CM_KS ${day?'1.':'3.'}
#define CM_FLAKE
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
${day?`
vec3 cEnv(vec3 R,float r){return mix(dyEnv(R)*1.5,dyAmb(R)*1.15,smoothstep(.03,.45,r));}   // the sky seen in a lacquer reads brighter than the scene's own sky picture
vec3 cIrr(vec3 N){return dyAmb(N);}
vec3 cKey(int i,vec3 w,vec3 N,out vec3 L){L=dySunD;if(i>0)return vec3(0.);return dySunC*dySun(w,N,max(dot(N,L),0.));}
float cLit(){return ${dn?'dyNight.z':'0.'};}`:`
vec3 cPan(vec3 R,float lod){vec2 st=vec2(atan(R.x,R.y)*.15915+.5,clamp(.5-asin(clamp(R.z,-1.,1.))*.3183,.01,.99));
 return mix(lin(textureLod(wenv,st,lod).rgb),lin(textureLod(cenv,st,lod).rgb),envk.x)*envk.y*(.7+2.*haze.rgb);}
vec3 cEnv(vec3 R,float r){return cPan(R,mix(.2,6.,sqrt(r)))*mix(2.8,2.5,envk.x);}   // the lights mirrored are much brighter than the paint they show in
vec3 cIrr(vec3 N){float warm=clamp(dot(N,normalize(vec3(.57,.55,.7))),0.,1.),moon=max(0.,dot(N,normalize(vec3(-.44,-.52,.74))));
 return lin(vec3(.40,.40,.50)+vec3(.50,.38,.25)*warm+vec3(.30,.37,.53)*moon)*mix(.66,.82,envk.x)+cPan(N,6.5)*1.6;}   // out in the woods a little less fill: the lamps and the sky's line read on the lacquer
vec3 cKey(int i,vec3 w,vec3 N,out vec3 L){
 if(i==2){L=normalize(vec3(-.44,-.52,.74));return vec3(.16,.2,.3);}
 vec4 q=i==0?lampP:lampQ;L=q.xyz-w;float d=length(L);L/=max(d,.01);return vec3(1.,.74,.45)*q.w*(150./(d*d+6.));}
float cLit(){return 1.-dark;}`}
${CARMAT_CORE}
vec3 carSurface(int k,int kd,vec3 base,vec3 N,vec3 V,vec3 w,inout float alpha){
 mat3 B=transpose(mat3(carM));vec3 cq=B*(w-carM[3].xyz),cn=B*N;
 float me=k==4&&paint.w<.5&&base.r>2.5*base.g&&base.b>1.6*base.g&&base.r<.6?1.:0.;   // the 911's own 118,20,41 (not Aria's 194,18,26, nor a cream or teal 911)
 // r-cars: road grime (grime x how much, yzw its colour): low on the body, thrown up behind each wheel, over the tail on a wet road; dust on the wheels
 cmDirt=0.;
 if(grime.x>0.&&k!=2&&k<5&&carA.z>0.){
  float low=1.-smoothstep(.10,.66,cq.z),arch=0.;
  for(int i=0;i<2;i++){float dy=cq.y-(i==0?carA.x:carA.y)+.42;arch=max(arch,exp(-dy*dy/.22)*(1.-smoothstep(.25,.85,cq.z))*smoothstep(carA.w-.35,carA.w+.05,abs(cq.x)));}
  float tail=envk.z*smoothstep(-.35,-.85,cn.y)*(1.-smoothstep(.35,.95,cq.z)),
   nz=.5+.28*sin(cq.x*7.3+cq.y*2.1)*sin(cq.y*5.7-cq.z*9.1)+.22*sin(cq.y*13.3+cq.z*17.)*sin(cq.x*11.+cq.z*5.),   // soft streaks, no cells
   m=k==3?grime.x*.7:clamp((low*low*.8+arch*.6+tail*.7)*grime.x*(.55+.6*nz)*(1.-.6*smoothstep(.2,.8,cn.z)),0.,.55);
  base=mix(base,grime.yzw,m);cmDirt=m;}
 vec3 o=cmSurface(kd,base,N,V,w,lp,me,cLit()*(k==7&&paint.w>1.5&&ly<-1.?.12:1.),brake,k==5?1.:cmAO(cq,cn.z,carA,k),alpha);
 ${/[#&]cs=env\b/.test(location.hash)?'o=cEnv(reflect(-V,N),.02);':''}   // #cs=env: what the paint mirrors, alone (a check)
 return o;}
${day?`
// everything else in a vehicle (seats, people of the old rig, screens) by day: the road's sun, sky and air, as each road's dayCar did
vec3 dayRest(vec3 base,vec3 col,vec3 N,vec3 V,float gloss,int k,vec3 w){
 if(k==13||k==14||k==16)return col;
 float fr=pow(1.-clamp(dot(N,V),0.,1.),5.);vec3 R=reflect(-V,N),b=lin(base);float nl=max(dot(N,dySunD),0.),vis=dySun(w,N,nl);
 vec3 o=b*(dySunC*nl*vis+dyAmb(N));float f0=gloss*.12,H=max(dot(R,dySunD),0.);
 if(f0>0.){o+=dyEnv(R)*(f0+(1.-f0)*fr*.35);o+=dySunC*vis*pow(H,60.)*gloss*1.5;}
 return dyTone(dyHaze(o,w,eye));}`:''}
`}
let DAY=null,vehicle;const vehicleProgram=()=>program(`
layout(location=0) in vec3 a;
layout(location=1) in vec3 b;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 mat;
uniform mat4 vp,m;uniform float fingers;
out vec3 w,n,c,lp;out vec2 v;out float ly;flat out int k;
void main(){vec3 l=a/9000.;ly=l.y;lp=l;
 if(fingers>0.&&l.y>.013){
 float f=smoothstep(.013,.034,l.y)*fingers*(1.-smoothstep(-.011,.029,l.x));
 l.y+=f*(.018+max(0.,.018-l.z)*1.17);
 l.z=mix(l.z,.016,f);
 }
 vec4 p=m*vec4(l,1.);w=p.xyz;n=mat3(m)*b;c=mat.rgb/255.;k=int(mat.a);v=uv;gl_Position=vp*p;}`,`
in vec3 w,n,c,lp;in vec2 v;in float ly;flat in int k;
uniform vec3 eye;
uniform vec4 mode,wardrobe,paint,suit;
uniform float brake,lamp,dark,vfade;uniform vec4 haze;
uniform sampler2D actors,leather,sms,sleep,cenv,wenv,dial,hero;
// fix-cars: envk x how much city (0 country .. 1 city), y brightness; lampP the street lamp being passed (xyz) and how lit it is (w)
uniform vec4 envk,lampP;
// cars-shade: the vehicle's own frame (carM: its line and heading, z 0 on the road) and wheels (carA: front axle y, rear axle y, wheel radius, half track;
// z 0 = not known), and the next street lamp along (lampQ), so two highlights slide over the body
uniform mat4 carM;uniform vec4 carA,lampQ;
uniform vec4 grime;   // r-cars: road grime on this vehicle (x amount, yzw colour), set per car (rcGrimeOf)
out vec4 frag;
vec3 carEnv(vec3 R,float lod){
 vec2 st=vec2(atan(R.x,R.y)*.15915+.5,clamp(.5-asin(clamp(R.z,-1.,1.))*.3183,.01,.99));
 return mix(textureLod(wenv,st,lod).rgb,textureLod(cenv,st,lod).rgb,envk.x)*envk.y*(.7+2.*haze.rgb);}
// racekit paint finish, set by fleetDraw for a car whose paint carries .finish (paintFinish below), else all 0: finish x flake 0..1, y flake size in mm,
// z chrome trim, w on; pearl rgb seen at grazing angles, w amount; rim rgb, w gloss of painted wheels (0 to 1) or 2 bare metal, only while that car's wheels are drawn
uniform vec4 finish,pearl,rim;
#define PAINT_FINISH
vec3 fkQ;float fkW;
uint fkH(uvec3 u){uint h=u.x*0x8da6b343u^u.y*0xd8163841u^u.z*0xcb1ab31fu;h^=h>>16;h*=0x7feb352du;h^=h>>15;h*=0x846ca68bu;h^=h>>16;return h;}
// One light (from L, colour C with its shadow) on metallic paint of linear colour b: a sheen of the paint's own colour round the mirror direction, and the
// flakes in it. One flake per cell of the car's own space, tilted at random; it glints when the half vector lies along it, so glints show only in a highlight.
// When a cell is smaller than a pixel the glints give way to their average. carSurface (CARMAT) adds it for k 4 for each light.
vec3 paintFlake(vec3 b,vec3 N,vec3 V,vec3 L,vec3 C){
 float nl=dot(N,L);if(finish.x<=0.||nl<=0.)return vec3(0.);
 vec3 H=normalize(L+V);float nh=max(dot(N,H),0.);
 uint h=fkH(uvec3(ivec3(floor(fkQ))+32768));
 vec3 t=vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/511.5-1.;
 float g=smoothstep(.9975,.9993,dot(normalize(N+t*.2),H))*step(.8,float(h>>30)/3.);
 g=mix(g,.007*pow(nh,60.),smoothstep(.7,2.2,fkW));
 return C*finish.x*(b*(.55*pow(nh,14.)+.9*pow(nh,90.))*nl*5.+g*.75*vec3(1.,.97,.92));
}
${DAY?DAY.glsl:''}${CARMAT()}void main(){
// racekit render: a vehicle near the end of its draw distance fades out by a dither (vfade 0 whole, 1 gone) instead of vanishing in one frame
if(vfade!=0.){float vh=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(vfade>0.?vh<vfade:vh>=-vfade)discard;}   // cars-models: below 0, the other half of the same dither (a kit car's far version fading in, LOD)
vec3 V=normalize(eye-w),N=normalize(n+vec3(.000001));if(dot(V,N)<0.)N=-N;
fkQ=lp*(1000./max(finish.y,.2));fkW=length(fwidth(fkQ));
vec3 R=reflect(-V,N);
float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
float warm=clamp(dot(N,normalize(vec3(.57,.55,.7))),0.,1.);
float moon=max(0.,dot(N,normalize(vec3(-.44,-.52,.74))));
vec3 base=c;float alpha=1.;
vec3 light=vec3(.44,.44,.55)+vec3(.57,.44,.29)*warm+vec3(.34,.41,.59)*moon+(k<=7?.07:.15)*lamp;
float gloss=0.;
if(k==1)gloss=.24;if(k==2)gloss=.78;if(k==3)gloss=.34;
// fix-cars: the player's 911 keeps its own burgundy (vertex colour 118,20,41, the approved Ridge Gate car) with no warm cast, as in the courtyard
if(k==4){gloss=.287;light*=.93;if(paint.w>0.){base=paint.rgb;gloss=.34;}}
// fix-cars: tinted glass that reflects (Schlick, F0 .06): a hard top reads as a hard top, the cabin is seen dimly through it
if(k==19)alpha=.06+.62*pow(1.-clamp(dot(N,V),0.,1.),5.);   // r-cars: a clear lamp cover: mostly see-through, a reflection at a glance
if(k==5){gloss=.6;alpha=mode.z>1.5?.93:mode.z>.5?.52:clamp(.68+.30*pow(1.-clamp(dot(N,V),0.,1.),5.),0.,.95);base=vec3(.012,.018,.024);}   // cars-shade: a little darker (.46 was)
int kd=k; // the material carSurface is told: bare metal wheels are lit as brightwork (2)
if(finish.w>0.){ // the paint finish: pearl towards the edges and metallic flop (darker at grazing angles); chrome brightwork; the body's own dark tones (shut lines, vents) in the new paint
 if(k==4){float e=1.-clamp(dot(N,V),0.,1.);base=mix(base,pearl.rgb,pearl.w*smoothstep(.2,.9,e));base*=(1.-.32*finish.x*e*e)*(1.-.2*finish.x);}
 if(k==2&&finish.z>0.){base*=.42;gloss=1.;}
 if(k<2&&paint.w>.5&&paint.w<1.5&&finish.w>.75){float hi=max(c.r,max(c.g,c.b));if(hi<(k==0?.32:.6)&&hi-min(c.r,min(c.g,c.b))>.05&&c.b<max(c.r,c.g))base=paint.rgb*clamp(hi*1.3,.12,1.);}
}
if(rim.w>0.&&(k==3||k==2)){ // the wheel: alloy is material 3, the 911's polished Fuchs 2
 base=rim.rgb*min(1.,dot(c,vec3(.333))/.42);gloss=rim.w>1.5?.78:rim.w;if(rim.w>1.5){kd=3;base*=1.45;}}   // r-cars: bare metal wheels are bright alloy (k 3, keeps its silver at night), not a dark mirror
if(k==8||k==9){
 float rough=texture(leather,vec2(w.x+w.y,w.z)*3.).r;
 base*=.68+.55*rough;
 if(k==8&&paint.w>.5&&paint.w<1.5&&c.r>.25&&c.r>c.b*1.4)gloss=.035+.05*rough;   // motion-interior: tan and cognac hide in a rigged car keeps a soft, uneven sheen (carpet and headliner stay matt)
 if(k==9){
  light=vec3(.61,.61,.68)+warm*vec3(.48,.37,.28)+moon*vec3(.21,.24,.34);
  if(c.r>.6){gloss=.047;base*=vec3(1.,.963,.97);}
  else{base*=.83+.095*sin((w.x+w.y)*1170.)+.23*rough;base+=vec3(.038,.026,.022)*edge;}
 }
}
if(k>=10&&k<=12){
 vec2 t=v*vec2(1774.,887.);
 float lid=k==11?mode.x:mode.y;
 if(k>10){
  vec2 p=t-vec2(k==11?449.:1334.,k==11?289.:329.);
  p.x=abs(p.x)-(k==11?64.:67.);
  float a=clamp(1.-pow(abs(p.x)/32.,2.),0.,1.);
  float dy=p.y+p.x*.083;
  if(dy<10.*a&&dy>(-12.*a)&&a>0.){
   if(dy<(-12.+21.*lid)*a)t.y-=13.+dy;
   else if(dy<(-10.+21.*lid)*a)t.y-=2.;
   else t.x+=mode.w*(k==11?-4.:4.)*a;
  }
 }
 base=texture(actors,t/vec2(1774.,887.)).rgb;
 light=vec3(.65,.67,.76)+warm*vec3(.46,.36,.26)+moon*vec3(.23,.24,.28);
 if(k==12&&(v.y<.288||v.y>.49||abs(v.x-.752)>.085))gloss=.15;
 if(k==11)base+=vec3(.079,.058,.036)*edge;
 if(k==10)base*=.974+.052*texture(leather,vec2(w.x+w.y,w.z)*4.).r;
 if(k==10&&v.x<.49&&base.r<.21)base*=vec3(.96,1.,1.15);

}
if(k==17||k==18){
 if(k==17){vec4 q=texture(hero,v);if(q.a<.4)discard;base=q.rgb;}
 light=vec3(.65,.67,.76)+warm*vec3(.46,.36,.26)+moon*vec3(.23,.24,.28);
 base+=vec3(.05,.036,.022)*edge;
}
if(wardrobe.w>0.){
 if((k==10&&base.r<.42)||k==9)base=wardrobe.rgb*(.45+dot(base,vec3(1.55)));
 if(k==11&&base.r<.34)base*=vec3(wardrobe.w);
 if(k==0&&c.r>.36&&c.b>.24&&c.b<.36)base*=vec3(.62,.64,.69);
}
// racekit: paint.w 1 repaints the body colour of a rigged model, 2 marks a static street car; suit.w 1 dims a driver to a figure, 2 dyes a rider's leathers and helmet, 3 is the player riding
if(suit.w>2.5){ // the player's rider: leathers of one colour and a pale lid
 if(k==9||(k==10&&base.r>.3&&base.g>base.r*.75)){base=suit.rgb*(.5+1.3*dot(base,vec3(.33)));gloss=.14;}
 if(k==12&&gloss>0.&&base.b>base.r*1.12){base=vec3(.8,.78,.72)*(.45+2.4*dot(base,vec3(.33)));gloss=.3;}
}else if(suit.w>1.5){if(k==0||k==9||k==10||(k==12&&(v.y<.288||v.y>.49||abs(v.x-.752)>.085))){float L=dot(base,vec3(.333));if(L>.4)base=suit.rgb*L*1.3;}}
else if(suit.w>0.&&(k==17||k==18||k==9||k==0))base*=suit.rgb;
if(k==15)base*=texture(leather,v*2.).rgb;
vec3 col=base*light;
vec3 hi=vec3(1.,.68,.34)*pow(max(0.,dot(R,normalize(vec3(.58,.53,.56)))),35.)+vec3(.65,.79,1.)*pow(max(0.,dot(R,normalize(vec3(-.52,-.63,.58)))),58.);
// cars-shade: every vehicle surface (k 0..7) goes through the one car material, carSurface() (CARMAT below), by day and by night alike
if(k<=7||k==19){vec3 o=k==19?carSurface(5,5,base,N,V,w,alpha):carSurface(k,kd,base,N,V,w,alpha);
${DAY?' frag=vec4(dyTone(dyHaze(o,w,eye)),alpha);return;\n':''} col=pow(max(o,0.),vec3(1./2.2));
}else if(gloss>0.){
 vec3 env=carEnv(R,2.);
 float line=smoothstep(.0,.03,R.z-.1)*(1.-smoothstep(.15,.3,R.z));
 col+=gloss*(env*(.44+edge)+line*vec3(.3,.41,.58)+hi*(1.+lamp)+vec3(.24,.29,.4)*edge);
}
if(paint.w>1.5&&k!=6&&k!=7)col*=.5;
if(k==13)col=texture(sms,v).rgb;
if(k==14)col=texture(sleep,v).rgb*.63;
if(k==16)col=texture(dial,v).rgb;
${DAY?'frag=vec4(dayRest(base,col,N,V,gloss,k,w),alpha);return;\n':''}float fog=smoothstep(26.,haze.w,length(eye-w));
frag=vec4(mix(col,haze.rgb,fog),alpha);
}`);
function mat12(a){return [a[0],a[1],a[2],0,a[3],a[4],a[5],0,a[6],a[7],a[8],0,a[9],a[10],a[11],1]}
function pose(t,mCar,mBike,phone,dist,bdist,steer,lean,brake,slot=true){
 let z=clamp((t-4)*8,0,147.999),j=floor(z),showBike=slot&&bdist-dist<160&&bdist-dist> -45&&t>11;
 const u=use(vehicle,VT);
 gl.uniform1f(u.brake,brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(dist+18)%36-18)/6));gl.uniform1f(u.dark,typeof headLamps==='function'?1-headLamps(dist):0);
 gl.uniform4f(u.envk,carEnvAt(dist),1.9,!DAY&&RT.wet!==false?1:0,0);gl.uniform4fv(u.grime,rcGrimeOf(dist,null));   // r-cars: envk z the wet road (grime over the tail)gl.uniform4fv(u.lampP,lampNear(dist));gl.uniform4fv(u.lampQ,lampNext(dist));   // fix-cars: the road's own surroundings in the paint, the lamp overhead (cars-shade: and the next)
 gl.uniform4f(u.mode,pulse((t-10.04)/.063)+pulse((t-17.74)/.054),pulse((t-17.18)/.058),0,sm(15.72,16.3,t)-sm(18,18.65,t));
 const air=RT.airAt(dist)||[178,.105,.137,.21];gl.uniform4f(u.haze,air[1],air[2],air[3],max(120,air[0]));
 if(DAY)DAY.bind(u);
 const glass=[],hers=[];let veil=null,cfb=-1;const fxMe=typeof FX==='object'&&!phone&&ME==='car'&&!!FX.me.M;   // cars-fx: the player's car is moving under FX
 function draw(o,q){gl.uniformMatrix4fv(u.m,false,o.model);gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.t,gl.UNSIGNED_SHORT,0)}
 for(let [i,o] of pts.entries()){
 if(phone?o.base<72:o.base>=72||o.base==20&&!showBike||o.base==0&&ME==='bike')continue;
 if(PEOPLE&&i>75&&/^Hero /.test(o.n))continue;
 let a=o.k?lerp(o.k[j],o.k[j+1],z-j):o.m,m=mat12(a);
 if(i===0)m=mCar;if(i===20)m=mBike;
 if(i===72)m[13]+=840,m[14]-=20;
 if(i===21)m=ry(lean);
 if(i===1)m=fxMe&&FX.me.Bm?FX.me.Bm:ry(-steer*.022);   // cars-fx: the sprung body on its springs (fx.js)
 if(i===13)m=mm(m,ry(steer*.77));
 if(i===4||i===8)m=mm(m,rz(-steer*.23));
 if([3,5,7,9,24,25].includes(i))m=mm(m,rx(i<20?-(fxMe?FX.me.roll:dist)/.318:-bdist/.304));   // cars-fx: rolled as far as shows without strobing
 if(i===32&&t>20)m=mm(m,rz(-steer*.26));
 if(i===33&&t>20)m=mm(m,ry(-lean*.52));
 o.local=m;o.model=o.p<0?m:mm(pts[o.p].model,m);
 if(RIDER.part(i)){hers[i]=m;continue}
 if(i===51)gl.uniform1f(u.fingers,sm(16.16,16.69,t)-sm(18.94,19.57,t));
 if(o.base!==cfb){cfb=o.base;carFrame(u,cfb===0?mCar:cfb===20?mBike:null,cfb===0?A911:ABIKE)}   // cars-shade: whose frame (carAO)
 if(o.s)draw(o,o.s);
 if(fxMe&&o.s&&(i===3||i===5||i===7||i===9))FX.copy(o.model,o.s,FX.me.span);
 if(i===51)gl.uniform1f(u.fingers,0);if(o.g)glass.push(o)
 }
 if(PEOPLE&&!phone&&ME!=='bike'&&!MIRRORING)seatPerson(air,'eli',pts[1].model,{steer:t<21?0:steer,head:headTurn(pts[32].local,'eli'),blink:t<21?pulse((t-10.04)/.063)+pulse((t-17.74)/.054):0,cabin:t<21?[1.02,1.1,1.22]:[1.12,1.17,1.28],lamp:.9*pulse((Math.abs(dist+18)%36-18)/6)});
 if(RIDER.on&&!phone&&showBike&&!(MIRRORING&&bdist-dist>40)){
  const at=pts[22].model; // hers: the same part matrices the jointed rider was drawn with
  veil=RIDER.draw(at,hers,air,{who:'vera',d:hypot(at[12]-eye[0],at[13]-eye[1],at[14]-eye[2]),lamp:.9*pulse((Math.abs(bdist+18)%36-18)/6),blink:pulse((t-17.18)/.058),open:hers[36]?max(0,atan2(hers[36][6],hers[36][5]))/1.05:0});
  use(vehicle,VT)
 }
 if(!phone&&!MIRRORING&&ME==='car'&&slot!==false)rcLights.me(mCar,t,dist,brake);   // r-cars: the 911's own beams in the air
 const more=phone?[]:fleetDraw(u,t,brake,dist,air);if(!MIRRORING)rcLights.frame(more,t,dist);if(veil&&!MIRRORING)more.push(()=>{veil();use(vehicle,VT)});
 if(typeof FX==='object')FX.copies(u);   // cars-fx: fast wheels smeared round their axles
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 for(let o of glass){gl.uniform4f(u.mode,0,0,o===pts[37]?1:0,0);draw(o,o.g)}
 for(let g of more)g();
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
}
const full=`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;
const skypr=program(full,`in vec2 uv;uniform sampler2D bay;uniform vec3 f,r,t;uniform float fog;out vec4 frag;
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float x=atan(d.x,d.y)/3.14159;
 vec3 c=texture(bay,vec2(.71+x,clamp(.514-d.z*1.1,.0,.97))).rgb;
 c=mix(c,vec3(.085,.124,.193),fog*(1.-smoothstep(.0,.39,abs(d.z))));frag=vec4(c*.88,1.);}`);
function sky(s){
 gl.disable(gl.DEPTH_TEST);let u=use(skypr,['bay']);
 gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform1f(u.fog,1-sm(1600,1880,s));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
}

// ---------- racekit: every vehicle except the player's car and the original rival bike ----------
// Mesh table. `rig` is the root part of an articulated model in parts.json (wheels turn, rider leans). A name without `rig` is
// either a static model packed in data.cars (cars.json + cars.bin: the same 18-byte vertices, body paint = material 4, tyres on z=0,
// +Y forward) or an articulated one in data.models (name.json + name.dat from wt-game/cars, which brings its own lamp positions and
// needs no row here: pack it and write mesh:'name' in ROUTE). head/tail are lamps (mirrored in x when x is not 0), len is the extra length over the 911.
const CARMESH={
 e911:{rig:0,head:[[.645,1.996,.693]],tail:[[.59,-2.09,.561]],len:0},
 '996':{rig:20,head:[[0,.876,.785]],tail:[[0,-.91,.845]],len:0},
 sedan:{head:[[.64,2.36,.6]],tail:[[.59,-2.42,.83]],len:.3},
 suv:{head:[[.69,2.31,.82]],tail:[[.77,-2.3,1.1]],len:.26},
 towncar:{head:[[.63,2.72,.77]],tail:[[.65,-2.72,.76]],len:.6}};
// A paint with a finish: paintFinish([r,g,b],{flake,size,pearl,rims,chrome}) is the colour carrying .finish, and goes wherever a paint goes (an opponent's
// color, a parked car's paint). See "Paint finish" in README.md. A paint without .finish draws as before.
const RIMS={dark:[.035,.036,.04,.3],gunmetal:[.15,.155,.165,.5],silver:[.45,.46,.47,2]};
function paintFinish(rgb,o={}){const p=rgb.slice(0,3),r=o.rims,q=o.pearl;
 p.finish={u:[o.flake||0,o.size||2.5,o.chrome?1:0,1],pearl:q?[q[0],q[1],q[2],q[3]??.35]:[0,0,0,0],rim:!r?null:typeof r==='string'?RIMS[r]:[r[0],r[1],r[2],r[3]||.4]};return p}
// the parts of each rig worth drawing for somebody else's vehicle (the ponytail, the phone and Eli's hands are left out)
const RIGS={0:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,32,79,80,89],20:pts.map((o,i)=>i).filter(i=>{let j=i;while(pts[j].p>=0)j=pts[j].p;return j===20&&i!==38&&i!==39})};
function meshVao(b,v,n,ix){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 buff(b.subarray(v,v+18*n));attr(0,3,gl.SHORT,18,0);attr(1,3,gl.BYTE,18,6,true);attr(2,2,gl.UNSIGNED_SHORT,18,10,true);attr(3,4,gl.UNSIGNED_BYTE,18,14);
 buff(ix,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return vao}
// a street car by name; when a page was packed without that one, any other street car it does have
const streetMesh=k=>{const has=k=>CARMESH[k]&&(CARMESH[k].parts||CARMESH[k].stat);return CARMESH[has(k)?k:['saloon','offroad','taxi','sedan','suv','towncar'].find(has)]};
// cars-models: where a kit car (cars/media) changes to its far version: from LOD[0] to LOD[1] metres, the two cross-faded
const LOD=[38,50];
function kitCars(){
 if(data.cars){
  const b=decode(data.cars.bin);
  for(const [name,o] of Object.entries(data.cars.index)){
   const m=CARMESH[name]=CARMESH[name]||{head:[],tail:[],len:.3};
   m.stat={vao:meshVao(b,o.v[0],o.v[1],b.slice(o.i[0],o.i[0]+4*(o.i[1]+o.i[2]))),n:o.i[1],g:o.i[2]}}}
 for(const [name,o] of Object.entries(data.models||{})){
  const b=decode(o.bin),m=CARMESH[name]=Object.assign({len:max(0,(o.size?o.size[1]:4.3)-4.3),head:(o.lamps||{}).head||[],tail:(o.lamps||{}).tail||[],both:1},CARMESH[name]);
  const hide=o.optional?(data.people||data.cast?['driver','blinds']:o.hide||[]).map(k=>o.optional[k]):[];m.seat=o.seat;m.who=o.who;
  m.parts=o.parts.map((q,i)=>{
   const hub=/^Hub/.test(q.n),e={p:q.p,m:mat12(q.m),steer:hub&&/front/.test(q.n),spin:q.p>=0&&/^Hub/.test(o.parts[q.p].n)&&q.n[0]!=='@',body:q.p===0&&/sprung chassis|• body$/.test(q.n)};   // body: cars-fx springs
   if(!hide.includes(i))for(const k of ['s','g'])if(q[k]){const [v,n,t]=q[k];e[k]={vao:meshVao(b,v,n,b.subarray(v+18*n,v+18*n+2*t)),t}}
   if(o.lod){const l=o.lod[i];e.lod={};if(l&&!hide.includes(i))for(const k of ['s','g'])if(l[k]){const [v,n,t]=l[k];e.lod[k]={vao:meshVao(b,v,n,b.subarray(v+18*n,v+18*n+2*t)),t}}}   // cars-models: the far version (cars/tools/lod.py)
   return e});
  m.wheelR=o.wheelR||.318;m.lod=!!o.lod;o.bin=null;
  // cars-models: a motorcycle of cars/media (kind 'bike') is the rig of the 996 (root 20: its poses, lean, rider) with the meshes of parts 24-27 swapped (part.r)
  if(o.kind==='bike'){m.rig=20;m.swap={};o.parts.forEach((q,i)=>{if(q.r!==undefined)m.swap[q.r]=m.parts[i]});delete m.parts}}
 kitPeople()
}
// ---------- optional: people in the cars (ROUTE people:true; see rider.js, which draws them) ----------
// Drivers sit in the 911's own coordinates; a model of data.models says in `seat` how far to move them, in `who` who drives it by default, and
// its `driver` (the old dark figure) and `blinds` (black panes behind the glass) are left out. CABIN is the light inside a car: it lifts the people only.
// Cars from parkedInView() stand empty (they have no `ph`).
let PEOPLE=null;const CABIN=[1.2,1.17,1.18];let PLAIN=['man1','woman','man2'];
function kitPeople(){if(!data.people||!RIDER.seat)return;PEOPLE=data.people;PLAIN=PLAIN.filter(n=>RIDER.who[n])}
// the player's head follows the old head pivot: its turn away from the last key, about their own neck
function headTurn(L,who){const p=RIDER.who[who];if(!p)return null;const k=pts[32].k,A=k?k[k.length-1]:pts[32].m,n=p.I.neck,R=[];for(let c=0;c<3;c++)for(let i=0;i<3;i++)R[c*3+i]=L[i]*A[c]+L[4+i]*A[3+c]+L[8+i]*A[6+c];
 return mat12([...R,...[0,1,2].map(i=>n[i]-R[i]*n[0]-R[3+i]*n[1]-R[6+i]*n[2])])}
function seatPerson(air,who,M,o={}){
 RIDER.seat(RIDER.who[who]?who:PLAIN[0],M,air,{d:hypot(M[12]-eye[0],M[13]-eye[1],M[14]+.9-eye[2]),cabin:CABIN,...o});use(vehicle,VT)}
const driverOf=(e,m)=>e.who||m.who||PLAIN[floor((e.ph||0)*7.3)%3];
// who rides a motorcycle: the player's own rider in this race, else by the name of the opponent
const riderOf=e=>e.me?'elirider':String(e.rider||'vera').toLowerCase();
let fleetList=[];
const VT=['actors','leather','sms','sleep','bay','academy','dial','hero'];
// Lists what is in view (opponents beyond the original bike, then traffic) with its matrix and lamps. Called once per frame from take().
function fleet(t,S,F,racing,yaw=0){
 fleetList.length=0;
 if(RT.intro&&t<19.56||t<0&&!F.me)return;
 const far=roadStart+track.length-3,air=RT.airAt(F.s),reachS=air?clamp(air[0],200,620):275;
 const put=(m,k,s,x,yaw,dir,o)=>{
  if(!m||m.rig===undefined&&!m.stat&&!m.parts)m=CARMESH.e911;
  if(s<F.s-70||s>F.s+reachS||s>far||s<roadStart+3)return;
  const pitch=atan((height(s+1)-height(s-1))*.5),M=dir>0?surface(s,x,yaw):mm(tr(at(s,x)),mm(rz(PI-heading(s)-yaw),rx(-pitch)));
  const e=Object.assign({m,k,s,x,yaw,dir,M,d:hypot(M[12]-eye[0],M[13]-eye[1],M[14]-eye[2]),vis:dot(sub([M[12],M[13],M[14]],eye),fwd)>-4,fade:sm(reachS*.82,reachS,s-F.s)},o);fleetList.push(e);   // drawn out to the air's own reach (was cut at 290 m), the last 18 % faded
  // lamp halos: head lamps when the camera is ahead of the car, tail lamps when it is behind
  const nose=[M[4],M[5],M[6]];
  for(const [list,head] of [[m.head,1],[m.tail,0]])for(const p of list)for(const sx of p[0]&&!m.both?[-1,1]:[1]){
   const w=mv(M,[p[0]*sx,p[1],p[2]]).slice(0,3),to=sub(eye,w),d=hypot(...to),f=dot(nose,to)/d*(head?1:-1);
   if(f<.03||d>reachS+55||!sightline(w,s,F.eyeS))continue;
   const a=sm(.03,.3,f);
   if(DAY){if(!head&&e.brake>.1)F.glow.push({p:w,c:[1,.096,.027],r:.6,a:.5*e.brake*a,min:2,far:160});continue}
   const c=e.cool?[.8,.9,1]:[1,.86,.6];
   if(head)F.glow.push({p:w,c,r:k==='bike'?1.5:1.75,a:.42*a,min:9,far:reachS+55},{p:w,c:[1,.97,.88],r:.62,a:a,min:4,far:reachS+55});
   else F.glow.push({p:w,c:[1,.096,.027],r:.7,a:(k==='bike'?.72:.32+.42*e.brake)*a*(e.blink?.4+.6*(t*2.4%1<.5):1),min:2.2,far:max(260,reachS*.8)})
  }
 };
 if(F.me){
  // the player's own bike, with its tail lamp (and head lamp when seen from the front) as halos
  const {fig,M}=F.me,e={m:CARMESH[RT.ride]||CARMESH['996'],k:'bike',s:F.s,x:F.x,yaw,dir:1,M,d:hypot(M[12]-eye[0],M[13]-eye[1],M[14]-eye[2]),vis:1,me:1,lit:F.me.lit,P:fig.M,paint:RT.paint,suit:BIKE.GEAR,hide:F.helmet?BIKE.HEAD:null,brake:F.brake>.1?1:0,lean:fig.P.lean,steer:0,cool:1};
  fleetList.push(e);
  if(!F.helmet){const B=mm(M,fig.M[21]);for(const [p,head] of [[[0,.876,.785],1],[[0,-.91,.845],0]]){
   const w=mv(B,p).slice(0,3);if(dot(sub(eye,w),[M[4],M[5],M[6]])*(head?1:-1)>.2)F.glow.push(head?{p:w,c:[.8,.9,1],r:.8,a:.5,min:3,far:330}:{p:w,c:[1,.096,.027],r:.6,a:.4+.4*e.brake,min:2.2,far:260})}}
 }
 if(t<0)return;
 S.o.forEach((o,i)=>{
  if(!i&&o.d.slot)return;
  // motion-cars: shown where the race has it, its nose the way it really goes and its front wheels steered for it (shownOf below)
  const D=shownOf(o,t,racing?o.s:gridS(o,i,t),racing?o.x:o.d.g[1],racing?o.y:0,o.k,racing);
  put(CARMESH[o.d.mesh]||CARMESH[o.k==='car'?'e911':'996'],o.k,racing?o.s:gridS(o,i,t),D.x,D.y,1,{rider:o.d.name,paint:o.d.paint,who:o.d.driver,ph:i,lean:racing?o.lean:0,brake:racing?o.br:1-sm(18.8,20.7,t),steer:racing?D.steer:0,cool:o.k==='bike',P:o.k==='bike'&&!o.d.mesh.parts?BIKE.rival(t,racing?o.s:0,racing?o.v:0,racing?o.lean:0,racing?o.br:0):null})
 });
 // motion-cars: traffic's front wheels follow the road's bends (each the right way for the way it drives) and its lane changes; rs: an oncoming
 // car's wheels roll forwards for it (its s falls as it drives: they used to spin backwards)
 for(const e of S.tr)put(streetMesh(e.mesh),'car',e.s,e.x,e.y,e.dir,{dim:1,ph:e.ph,paint:e.paint,lean:0,brake:max(e.br,.12),steer:clamp(e.dir*atan(2.5*roadK(e.s))/.23+clamp(e.y*4,-.6,.6),-1.6,1.6),blink:e.hit>0,cool:e.ph>7,rs:e.dir<0?-1:1});
}
// motion-cars: the road's own bend here (radians a metre, + to the right), from heading() either side
const roadK=s=>(heading(s+2)-heading(s-2))/4;
// motion-cars: what is shown of an opponent, never written back to it (raceStep, the pilots and the results read only o). The race eases an
// opponent across the road on its own (o.x) and turns its nose after it (o.y), late and at no speed at all: Vera slid 11-14 degrees across in the
// Virgo gate's squeeze, Bianca 84 degrees for a frame as she left the Libra grid, and every car slid sideways to the kerb after the flag. Shown,
// a car goes where its nose points (bicycle geometry: its heading turns only while it rolls, at most a full lock a metre), its nose the way it
// really goes, and the little it cannot follow at walking pace is made up as it gets going (never more than half a metre behind standing still).
// Its front wheels are steered for the bend it drives (the road's own and its own across it), a motorcycle's bars likewise.
const SHOWN=new WeakMap();
function shownOf(o,t,s,x,y,k,racing){
 let D=SHOWN.get(o);
 if(!D||!racing||t<D.t-1e-6||t-D.t>.5||abs(s-D.s)>15||abs(x-D.x)>4){D={t,s,x,px:x,y,vx:0,steer:D&&racing?D.steer:0};SHOWN.set(o,D);return D}
 const dt=t-D.t;if(dt<1e-5)return D;
 const ds=s-D.s,v=ds/dt,err=x-D.x,kmax=k==='bike'?1.0:.6,ymax=k==='bike'?2.0:1.2;D.vx=ease(D.vx||0,(x-D.px)/dt,20,dt);const vx=D.vx;
 D.t=t;D.s=s;D.px=x;
 // the way it goes (its sideways speed smoothed: the race starts a move across at full rate in one frame), and a little more to make up what
 // the picture is behind; standing, its nose stays where it is; no faster round than a driver (1.2 rad/s) or a rider (2) swings it
 const want=abs(v)>.3?clamp(atan((vx+err/.35)/v),-1.2,1.2):D.y,lim=min(kmax*abs(ds),ymax*dt),turn=clamp(ease(D.y,want,20,dt)-D.y,-lim,lim);D.y+=turn;
 const go=ds*Math.tan(D.y),left=x-(D.x+go),give=.03*abs(ds)+max(0,abs(left)-.5)*min(1,3*dt);D.x+=go+clamp(left,-give,give);
 if(abs(ds)>.004){const kap=roadK(s)+turn/ds;D.steer=ease(D.steer,clamp(atan(2.4*kap)/.23,-1.8,1.8),8,dt)}
 return D}
// A lamp halo is drawn over the picture, so ask whether the road itself hides it: a crest between, a tunnel wall, or a bend deep in the trees.
function sightline(p,s,s0){ // s0: how far along the road the camera stands
 for(let k=1;k<8;k++){
  const q=k/8,m=lerp(eye,p,q),sk=mix(s0,s,q),c=at(sk),off=hypot(m[0]-c[0],m[1]-c[1]);
  if(c[2]>m[2]+.25&&off<30||off>(tunnelAt(sk,(a,b)=>+(sk>a-4&&sk<b+4))?5.8:RT.sight||22))return false
 }
 return true
}
function fleetDraw(u,t,brake,dist,air){
 const glass=[],scr=[],z4=[0,0,0,0];let fon=null; // fon: the paint finish now in the shader (paintFinish)
 // render: each vehicle's fade (fleet(): its last stretch of draw distance) is set for its body here and carried into its glass, drawn later
 let fd=0;{const push=glass.push.bind(glass);glass.push=fn=>{const f=fd;return push(f?()=>{gl.uniform1f(u.vfade,f);fn();gl.uniform1f(u.vfade,0)}:fn)}}
 // and its own people on the pavements: folkInView(t) draws them
 if(typeof folkInView==='function'&&!MIRRORING){folkInView(t);use(vehicle,VT)}
 // a road may add its own parked cars: parkedInView() returns [{m:CARMESH[name],M,paint,d:distance,vis:1,s,k:'car',brake:0,steer:0,lean:0}]
 let all=typeof parkedInView==='function'?fleetList.concat(parkedInView()):fleetList;if(!all.length)return glass;
 if(MIRRORING)all=all.filter(e=>e.d<MIRROR_REACH);   // fix-cars: in the wet road only what is near enough to be made out
 const draw=(M,vao,n,type,off=0)=>{gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,n,type,off)};
 for(const e of all){
  const m=e.m,P=e.paint||[0,0,0];if(!e.vis||e.fade>=1)continue;
  if((e.fade||0)!==fd){fd=e.fade||0;gl.uniform1f(u.vfade,fd)}
  const fin=P.finish||(m.parts&&!e.dim?RC_KITFIN:null),rimU=fin&&fin.rim;   // r-cars: a kit car in a plain colour still gets flake and pearl (RC_KITFIN)if(fin!==fon){fon=fin;gl.uniform4fv(u.finish,fin?fin.u:z4);gl.uniform4fv(u.pearl,fin?fin.pearl:z4)}
  gl.uniform1f(u.brake,e.brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(e.s+18)%36-18)/6));gl.uniform1f(u.dark,e.dark||0);   // e.dark: a road may put a rider's lamps out (Scorpio)
  gl.uniform4fv(u.lampP,lampNear(e.s||0));gl.uniform4fv(u.lampQ,lampNext(e.s||0));carFrame(u,e.M,carAxles(m));gl.uniform4fv(u.grime,rcGrimeOf(e.s||0,e));   // r-cars: grime
  if(!MIRRORING)rcLights.car(e,t,m);   // fix-cars: the lamp this one is passing; cars-shade: the next, and its frame
  if(m.stat){
   const q=m.stat;
   gl.uniform4f(u.paint,P[0],P[1],P[2],2);draw(e.M,q.vao,q.n,gl.UNSIGNED_INT);
   glass.push(()=>{gl.uniform4f(u.mode,0,0,0,0);draw(e.M,q.vao,q.g,gl.UNSIGNED_INT,4*q.n)});continue
  }
  if(m.parts){
   const X=[];gl.uniform4f(u.paint,P[0],P[1],P[2],e.paint?e.dim?2:1:0);
   const pass=far=>m.parts.forEach((o,i)=>{
    let a=o.p<0?mm(e.M,o.m):o.m;if(o.steer)a=mm(a,rz(-e.steer*.23));if(o.spin)a=mm(a,rx(-(e.rs||1)*(e.fxRoll??e.s)/m.wheelR));if(o.body&&e.fxB)a=mm(a,e.fxB);   // cars-fx: rolled, sprung (motion-cars: rs, an oncoming car's forwards)
    const M=X[i]=o.p<0?a:mm(X[o.p],a),q=far?o.lod||o:o;
    if(q.s){if(rimU&&o.spin)gl.uniform4fv(u.rim,rimU);draw(M,q.s.vao,q.s.t,gl.UNSIGNED_SHORT);if(rimU&&o.spin)gl.uniform4fv(u.rim,z4);if(o.spin&&e.fxSpan)FX.copy(M,q.s,e.fxSpan,rimU)}
    if(q.g)glass.push(()=>{gl.uniform4f(u.mode,0,0,0,0);draw(M,q.g.vao,q.g.t,gl.UNSIGNED_SHORT)})
   });
   // cars-models: past LOD[0] metres the far version (cars/tools/lod.py), cross-faded by the same dither as the fade at the end of the draw distance
   const lk=m.lod?sm(LOD[0],LOD[1],e.d):0,f0=e.fade||0;
   if(lk<=0)pass(0);else if(lk>=1)pass(1);else if(f0>0)pass(lk>.5);
   else{fd=lk;gl.uniform1f(u.vfade,fd);pass(0);fd=-lk;gl.uniform1f(u.vfade,fd);pass(1);fd=f0;gl.uniform1f(u.vfade,fd)}
   if(PEOPLE&&m.seat&&e.d<130&&e.ph!==undefined&&!MIRRORING){gl.uniform4f(u.paint,0,0,0,0);seatPerson(air,driverOf(e,m),mm(X[1],tr(m.seat)),{car:e})}   // r-feel: car, so FEEL knows whose hands and head
   continue
  }
  const car=m.rig===0;let dyed=-1;
  gl.uniform4f(u.paint,P[0],P[1],P[2],e.paint?1:0);
  for(const i of RIGS[m.rig]){
   // far away the cabin, the script and the driver's face are a pixel or two
   if(car&&(e.d>150&&(i===12||i>=14)||PEOPLE&&i>=32))continue;   // render: the cabin stays to 150 m (was 75: it vanished in plain sight)
   const o=pts[i];let a=o.rest;
   if(i===m.rig)a=e.M;
   else if(e.P){a=e.P[i]||a;if((i===24||i===25)&&e.fxRoll!==undefined)a=mm(a,rx((e.fxOdo-e.fxRoll)/.304))}   // cars-fx: a bike's wheels as far as shows
   else if(i===21)a=ry(e.lean);
   else if(i===1)a=e.fxB||ry(-e.steer*.022-e.lean*.07);   // cars-fx: on springs
   else if(i===4||i===8)a=mm(a,rz(-e.steer*.23));
   else if(i===3||i===5||i===7||i===9)a=mm(a,rx(-(e.rs||1)*(e.fxRoll??e.s)/.318));   // motion-cars: rs (fleet()), oncoming wheels roll forwards
   else if(i===24||i===25)a=mm(a,rx(-(e.fxRoll??e.s)/.304));
   else if(i===33)a=mm(a,ry(-e.lean*.52));
   const M=scr[i]=o.p<0?a:mm(scr[o.p],a);
   // drivers of other cars are dark figures; other riders wear the bike's colour
   const dye=car?+(i>=32):i>=33&&e.paint?e.suit?3:2:0;
   if(dye!==dyed){dyed=dye;const c=dye===3?e.suit:dye===2?P.map(v=>.25+v*.9):[.34,.34,.4];gl.uniform4f(u.suit,c[0],c[1],c[2],dye)}
   if(e.hide&&e.hide.includes(i)||RIDER.part(i)&&(!e.me||RIDER.player))continue;
   const wheel=rimU&&car&&(i===3||i===5||i===7||i===9);
   const sw=m.swap&&m.swap[i],os=sw?sw.s:o.s,og=sw?sw.g:o.g;   // cars-models: another bike's own mesh for this part
   if(os){if(wheel)gl.uniform4fv(u.rim,rimU);draw(M,os.vao,os.t,gl.UNSIGNED_SHORT);if(wheel)gl.uniform4fv(u.rim,z4);if(e.fxSpan&&(i===3||i===5||i===7||i===9||i===24||i===25))FX.copy(M,os,e.fxSpan,wheel?rimU:null)}
   if(og)glass.push(()=>{gl.uniform4f(u.mode,0,0,i===37?e.suit?2:1:0,0);draw(M,og.vao,og.t,gl.UNSIGNED_SHORT)})
  }
  if(car&&PEOPLE&&e.d<130&&e.ph!==undefined&&!MIRRORING)seatPerson(air,driverOf(e,m),scr[1],{car:e});   // r-feel
  if(!car&&RIDER.on&&(!e.me||RIDER.player)&&!(e.fade>.5)&&!(MIRRORING&&e.d>40)){   // a fading bike's rider goes at half fade (a pixel or two by then)
   const veil=RIDER.draw(scr[22],e.P||{},air,{who:riderOf(e),d:e.me?0:e.d,lamp:.9*pulse((Math.abs(e.s+18)%36-18)/6),head:!e.hide});
   use(vehicle,VT);if(veil&&!MIRRORING)glass.push(()=>{veil();use(vehicle,VT)})
  }
  gl.uniform4f(u.suit,0,0,0,0)
 }
 if(fon){gl.uniform4fv(u.finish,z4);gl.uniform4fv(u.pearl,z4)}
 if(fd){fd=0;gl.uniform1f(u.vfade,0)}
 gl.uniform4f(u.paint,0,0,0,0);gl.uniform1f(u.brake,brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(dist+18)%36-18)/6));gl.uniform1f(u.dark,typeof headLamps==='function'?1-headLamps(dist):0);
 gl.uniform4fv(u.lampP,lampNear(dist));gl.uniform4fv(u.lampQ,lampNext(dist));carFrame(u,null);gl.uniform4fv(u.grime,rcGrimeOf(dist,null));
 return glass
}
// ---------- r-cars (racing wave, 23 Dec 2026): grime, and light in the air round the cars at night ----------
// RC_KITFIN: the finish a kit car (cars/media) gets when its road gives it a plain colour: some flake, no pearl, its own wheels (w .5: dark trims stay dark).
const RC_KITFIN={u:[.42,2.2,0,.5],pearl:[0,0,0,0],rim:null};
// rcGrimeOf(s,e): road grime on a vehicle s metres down the road: dust by day, a dark wet film (and spray over the tail) on a wet night road, a dry
// city film otherwise; it builds over the first few kilometres. The player's car (e null) carries less. ROUTE.grime: false (none) or a number (scale).
const RC_GRIME={dust:[.50,.43,.33],wet:[.10,.09,.08],dry:[.22,.21,.19]};
function rcGrimeOf(s,e){const g=RT.grime;if(g===false||location.hash.includes('fx=off'))return [0,0,0,0];
 const c=RC_GRIME[DAY?'dust':RT.wet!==false?'wet':'dry'],d=max(0,(s||0)-roadStart),k=typeof g==='number'?g:1;
 const a=e&&e.dim?.38:(.20+.42*(1-Math.exp(-d/2400)))*(e?1:.55);return [a*k,c[0],c[1],c[2]]}
// rcLights: by night each car's tail lamps leave a short red streak along the way it went (its last ~0.13 s: a long exposure at speed, nothing standing
// still), and its head lamps throw beams into the air, stronger in thick air and in the spray of a wet road. Collected while the fleet is drawn
// (rcLights.car, rcLights.me for the player's beams), drawn once with the glass (rcLights.frame), added light (ONE, ONE), no depth writes. Not by day, not in the
// wet-road mirror, not with #fx=off.
const rcLights=(()=>{
 const pr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;uniform mat4 vp;out vec4 col;out vec2 q;out vec3 w;
void main(){col=b;q=c;w=a;gl_Position=vp*vec4(a,1.);}`,`in vec4 col;in vec2 q;in vec3 w;uniform vec3 eye;uniform vec2 fogd;out vec4 frag;
void main(){float vis=1.-smoothstep(fogd.x,fogd.y,length(w-eye));float a=col.a*exp(-3.2*q.x*q.x)*vis;frag=vec4(col.rgb*a,a);}`);
 const buf=gl.createBuffer(),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);attr(0,3,gl.FLOAT,36,0);attr(1,4,gl.FLOAT,36,12);attr(2,2,gl.FLOAT,36,28);gl.bindVertexArray(null);
 const H=new Map(),A=[],WIN=.13,on=()=>!DAY&&!location.hash.includes('fx=off');let last=-1;
 const vtx=(p,c,a,u,v)=>A.push(p[0],p[1],p[2],c[0],c[1],c[2],a,u,v);
 const strip=(L,c)=>{   // L: [{p,w,a}] newest first; a ribbon turned to the camera
  for(let i=0;i+1<L.length;i++){const P=L[i],Q=L[i+1],d=sub(Q.p,P.p),n=unit(cross(d,sub(eye,P.p)));if(!(n[0]===n[0]))continue;
   const p0=add(P.p,mul(n,P.w)),p1=sub(P.p,mul(n,P.w)),q0=add(Q.p,mul(n,Q.w)),q1=sub(Q.p,mul(n,Q.w));
   const pa=P.a*sm(1.5,5,hypot(...sub(P.p,eye))),qa=Q.a*sm(1.5,5,hypot(...sub(Q.p,eye)));   // nothing thick right in front of the lens
   for(const [p,a,u] of [[p0,pa,1],[p1,pa,-1],[q1,qa,-1],[p0,pa,1],[q1,qa,-1],[q0,qa,1]])vtx(p,c,a,u,0)}};
 function trail(key,w,t,k){
  let h=H.get(key);if(!h||t<h.t-1e-6||t-h.t>.25){h={t,l:[]};H.set(key,h)}h.t=t;
  if(!h.l.length||t>h.l[0].t+1e-4)h.l.unshift({t,p:w});else h.l[0].p=w;while(h.l.length>2&&h.l[h.l.length-2].t<t-WIN)h.l.pop();
  const l=h.l;if(l.length<2)return;let len=0;for(let i=1;i<l.length;i++)len+=hypot(...sub(l[i].p,l[i-1].p));if(len<.6)return;
  const g=min(1,(len-.6)/2.5);strip(l.map((o,i)=>({p:o.p,w:.06*(1-.75*i/(l.length-1)),a:g*k*(1-i/(l.length-1))**1.3})),[1,.07,.02])}
 function beam(M,lp,sx,k,len,rad){
  const f=unit([M[4],M[5],M[6]]),r=unit([M[0],M[1],M[2]]),z=unit([M[8],M[9],M[10]]),ax=unit(sub(add(f,mul(r,sx*.025)),mul(z,.045))),
   o=mv(M,[lp[0]*sx,lp[1]+.04,lp[2]]).slice(0,3),b1=unit(cross(ax,z)),b2=cross(b1,ax),N=10,T=[0,.12,.4,1],ring=[];
  if(hypot(...sub(o,eye))>140)return;
  for(const t of T){const c=add(o,mul(ax,t*len)),R=.06+t*rad,q=[];for(let i=0;i<=N;i++){const g=2*PI*i/N,d=add(mul(b1,cos(g)),mul(b2,sin(g))),p=add(c,mul(d,R)),
   v=unit(sub(eye,p)),e=abs(dot(d,v));q.push({p,a:k*(1-t)**1.7*sm(0,.1,t)*e*e,u:0})}ring.push(q)}
  for(let j=0;j+1<ring.length;j++)for(let i=0;i<N;i++){const a=ring[j][i],b=ring[j][i+1],c=ring[j+1][i+1],d=ring[j+1][i];
   for(const o of [a,b,c,a,c,d])vtx(o.p,[1,.9,.72],o.a,o.u,0)}}
 return {
  car(e,t,m){if(!on()||e.d>170||!e.vis||e.fade>.6)return;const key=(e.ph===undefined?'p':(e.dim?'t':'o'))+(e.ph??e.s|0);if(e.ph===undefined)return;   // parked cars: no streaks
   const both=m.both,k=e.k==='bike';const tl=m.tail||[],hd=m.head||[];
   for(let j=0;j<tl.length;j++)for(const sx of tl[j][0]&&!both?[-1,1]:[1]){const p=tl[j];trail(key+'t'+j+sx,mv(e.M,[p[0]*sx,p[1],p[2]]).slice(0,3),t,(k?.9:.55)*(1+1.3*(e.brake||0)))}
   if(!(e.dark>.5)&&e.d<140){const wet=RT.wet!==false?1:0,heavy=(1+.9*wet)*(.8+.4*sm(140,40,(RT.airAt(e.s)||[178])[0]));
    for(let j=0;j<hd.length;j++)for(const sx of hd[j][0]&&!both?[-1,1]:[1])beam(e.M,[hd[j][0],hd[j][1],hd[j][2]],sx,(e.dim?.035:.05)*heavy,k?11:15,k?1.3:1.7)}},
  me(M,t,dist,brake){if(!on()||typeof headLamps==='function'&&headLamps(dist)<.5)return;const wet=RT.wet!==false?1:0,heavy=(1+.9*wet)*(.8+.4*sm(140,40,(RT.airAt(dist)||[178])[0]));
   for(const sx of [-1,1])beam(M,CARMESH.e911.head[0],sx,.05*heavy,16,1.7)},
  frame(more,t,dist){if(!A.length)return;const data=new Float32Array(A);A.length=0;const air=RT.airAt(dist)||[178];
   more.push(()=>{const u=use(pr);gl.uniform2f(u.fogd,20,max(90,air[0]*.9));gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
    gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,data.length/9);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);use(vehicle,VT)})}}})();
// ---------- fix-cars: the vehicles in the wet road ----------
// A road's mirror pass calls mirrorFleet(plane) (plane [a,b,c,d]: a x + b y + c z = d, the road surface) with its mirror target bound, after it has drawn
// its own scenery there; or mirrorFleet(null,vp,eye) with its own mirrored matrix and eye. The player's car or bike and everyone within MIRROR_REACH are
// drawn again upside down, as take() is about to pose them (race.js keeps that frame's state in MIRROR_NOW and lists the fleet before the road is drawn).
// No people on the pavements, no drivers, no riders beyond 40 m, no halos: at 640x360 under the road's ripples they would not be made out.
let MIRRORING=false,MIRROR_NOW=null,MIRROR_TO=null,MIRROR_DONE=-1;const MIRROR_REACH=90;
// cars-shade: MIRROR_TO, set by a road drawn inside another road's world (KROAD: Keep Up's road on Going Home and Virgo), maps that world's points
// into this one: the plane and the camera are taken across, so the cars stand where they are. MIRROR_DONE: the frame a road's mirror last drew them.
function mirrorFleet(plane,vp,ey){
 const N=MIRROR_NOW;if(!N||N.phone||MIRRORING)return;MIRROR_DONE=N.t;
 const VP0=VP,eye0=eye;
 let VPh=VP0,eyeh=eye0;
 if(plane&&MIRROR_TO){const T=MIRROR_TO,o=T([0,0,0]),X=sub(T([1,0,0]),o),Y=sub(T([0,1,0]),o),Z=sub(T([0,0,1]),o),n=[plane[0],plane[1],plane[2]],nh=sub(T(n),o),p=T(mul(n,plane[3]));
  plane=[...nh,dot(nh,p)];VPh=mm(VP0,[X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,-dot(X,o),-dot(Y,o),-dot(Z,o),1]);eyeh=T(eye0)}
 if(plane){const [a,b,c,d]=plane;VP=mm(VPh,[1-2*a*a,-2*a*b,-2*a*c,0,-2*a*b,1-2*b*b,-2*b*c,0,-2*a*c,-2*b*c,1-2*c*c,0,2*a*d,2*b*d,2*c*d,1]);eye=sub(eyeh,mul([a,b,c],2*(dot(eyeh,[a,b,c])-d)))}
 else{VP=vp;eye=ey}
 MIRRORING=true;
 try{pose(N.t,N.mc,N.mb,false,N.s,N.b,N.turn,N.lean,N.brake,N.slot)}finally{MIRRORING=false;VP=VP0;eye=eye0}
}
// Light on the road for the vehicles in fleetList: head lamp pool, tail lamp glow and the shadow under the body, drawn as a strip
// of road-following quads over the finished road (the road shader itself only knows the player and the original bike).
const fxPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec3 w;out vec4 d,e;
void main(){w=a;d=b;e=c;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w;in vec4 d,e;uniform sampler2D road,mir;uniform vec3 eye;uniform vec2 fogd,scr;uniform float time,mon;out vec4 frag;
float sq(float a){return a*a;}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
void main(){
 float vis=1.-.92*smoothstep(fogd.x,fogd.y,length(w-eye)),sh=0.;
 vec2 D=d.xy;vec3 col=vec3(0.);
 // fix-cars: contact shadows. A core under the sills and a soft spread a little past the body, so a car sits on the wet road instead of floating
 // over it; e.a below 0 is the player's car (the shadow alone: its lamps are the road's own business)
 #define CONTACT(ext) max(.9*exp(-pow(abs(D.x)/1.12,4.)-pow(abs(D.y)/(2.45+ext),4.)),.62*exp(-sq(D.x/1.75)-sq(D.y/(3.4+ext))))
 // cars-shade: on a road with no mirror of its own drawn with the cars (mon 1), the cars' own mirror picture (carMirror) laid on the wet road round them
 if(mon>0.&&e.a<2.){vec2 q=d.zw*.134;q=1.-abs(mod(q,2.)-1.);float u=texture(road,q).r,g=texture(road,d.zw*.79).r,wt=max(0.,(u*.78+g*.22-.53)*3.);
  vec2 sp=gl_FragCoord.xy*scr+vec2((g-.5)*.004,0.);vec4 m=texture(mir,sp)*.5+texture(mir,sp+vec2(0.,.006))*.3+texture(mir,sp-vec2(0.,.006))*.2;
  float L=e.a<0.?2.6:e.a>=1.?1.:2.6+e.a*2.,ed=exp(-pow(abs(D.x)/2.6,4.))*smoothstep(-L-5.5,-L-2.5,D.y)*(1.-smoothstep(L+1.5,L+4.,D.y));
  col+=m.rgb*(.22+.55*wt)*ed;}
 if(e.a<0.){float ext=(-e.a-1.)*2.;sh=CONTACT(ext);}
 else if(e.a<2.){
  vec2 q=d.zw*.134;q=1.-abs(mod(q,2.)-1.); // folded: the picture does not tile and its edge would show down the middle of the road
  float u=texture(road,q).r,grain=texture(road,d.zw*.79).r,wtr=max(0.,(u*.78+grain*.22-.53)*3.),refl=.31+wtr*.79;
  if(e.a<1.){
   float ext=e.a*2.;
   col=mix(vec3(1.,.929,.736),vec3(.82,.9,1.),e.b)*cone(D-vec2(0.,ext))*e.r*(.13+.31*u+.19*wtr);
   col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.+ext)/3.7))*(.31+e.g*.56)*refl;
   sh=CONTACT(ext);
  }else{
   col=vec3(.86,.9,1.)*cone(D)*e.r*(.09+.12*u);   // fix-cars: a motorcycle's single lamp lights a narrow strip, a pack of them no longer burns the wet road white (was .19+.24u)
   col+=vec3(1.,.055,.03)*exp(-sq(D.x*3.)-sq((D.y+1.5)/2.3))*refl*.75;
   sh=max(.90*exp(-sq(D.x/.49)-sq(D.y/1.43)),.42*exp(-sq(D.x/.8)-sq(D.y/2.)));
  }
 }else if(e.a<3.){
  // parking bay for cruise routes: a lit outline, corner brackets and slow chevrons running into the bay
  float hx=e.r,L=e.g,ed=max(abs(D.x)-hx,max(-D.y,D.y-L));
  float line=(1.-smoothstep(.05,.11,abs(ed+.1)))*step(.55,max(step(hx-1.3,abs(D.x)),max(step(D.y,1.3),step(L-1.3,D.y)))*.5+.5*step(.5,fract(D.y*.5+abs(D.x)*.5)));
  float ins=step(ed,-.2),ch=ins*smoothstep(.72,.8,fract((abs(D.x)*.55-D.y)*.22+time*.5))*(1.-smoothstep(hx-.9,hx-.3,abs(D.x)));
  col=vec3(.5,.84,1.)*(line*(.75+.25*sin(time*3.5))+ch*.3+ins*.05);
 }else{
  // the shaft of light that marks the destination from a distance
  col=vec3(.42,.78,1.)*exp(-sq(D.x*2.2))*(1.-smoothstep(.0,1.,D.y))*(.24+.06*sin(time*2.+D.y*9.));vis=1.-.5*smoothstep(fogd.x,fogd.y*3.,length(w-eye));
 }
 frag=vec4(col*vis*(1.-sh),sh*vis);}`);
const fxBuf=gl.createBuffer(),fxVao=gl.createVertexArray();
const dirPool=(e,s,dir)=>clamp(1-abs(e.s+e.dir*17-s-dir*17)/30);
// cars-shade: the cars in a wet road that has no mirror drawn with them (Pisces, Altair to Siberia; and any road whose mirror did not call mirrorFleet
// this frame): mirrored about the road under the player into a half-size picture of their own, which the light pass below lays on the road round
// each car, broken by the road's own wet patches. ROUTE.carMirror=false turns it off.
let CARMIR=null,MIRON=false;
// perf-joins (23 Dec): the clear colour is tracked, not read back. gl.getParameter(COLOR_CLEAR_VALUE) every frame made the
// browser wait for the GPU to catch up (Chrome, Pisces: 6.4 s of every 8 s). Same colour restored, same picture.
let CLEARC=null;
function clearColorNow(){
 if(!CLEARC){CLEARC=Array.from(gl.getParameter(gl.COLOR_CLEAR_VALUE));const cc=gl.clearColor.bind(gl);gl.clearColor=(r,g,b,a)=>{CLEARC[0]=r;CLEARC[1]=g;CLEARC[2]=b;CLEARC[3]=a;cc(r,g,b,a)}}
 return CLEARC.slice()}
function carMirror(F){
 const w=max(1,scene.width>>1),h=max(1,scene.height>>1);
 if(!CARMIR||CARMIR.w!==w||CARMIR.h!==h){
  if(CARMIR){gl.deleteTexture(CARMIR.t);gl.deleteRenderbuffer(CARMIR.d);gl.deleteFramebuffer(CARMIR.f)}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
  const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
  CARMIR={t,d,f,w,h}}
 const cc=clearColorNow(),M=surface(F.s,F.x,0),n=[M[8],M[9],M[10]],p=[M[12],M[13],M[14]];
 gl.bindFramebuffer(gl.FRAMEBUFFER,CARMIR.f);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 mirrorFleet([...n,dot(n,p)]);
 gl.clearColor(cc[0],cc[1],cc[2],cc[3]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,scene.width,scene.height)}
function roadFX(t,F){
 MIRON=!DAY&&!F.phone&&MIRROR_NOW&&MIRROR_DONE!==MIRROR_NOW.t&&RT.carMirror!==false&&!(typeof ROUTE==='object'&&ROUTE.carMirror===false);
 if(MIRON)carMirror(F);
 const a=[],P=RT.park;
 const quad=(A,B,C,D,b,c)=>{for(const i of [0,1,2,0,2,3])a.push(...[A,B,C,D][i],...b[i],...c)};
 for(const e of fleetList){if(e.lit||DAY)continue;
  // pools that fall on the same stretch share it, so a pack does not burn the road white
  let n=dirPool(e,F.s,1)+(F.slot?dirPool(e,F.b,1)*.6:0);for(const o of fleetList)if(o!==e)n+=dirPool(e,o.s,o.dir);
  const dir=e.dir,bike=e.k==='bike',c=[1/(1+.62*n),e.brake,+!!e.cool,bike?1:e.m.len*.5];
  for(let j=-9;j<(bike?39:42);j+=3){
   const s0=e.s+dir*j,s1=e.s+dir*(j+3),X=5.9;
   const pt=(s,x,y)=>[at(s,x,.028),[(x-e.x)*dir-e.yaw*y,y,x,s]];
   const p=[pt(s0,-X,j),pt(s0,X,j),pt(s1,X,j+3),pt(s1,-X,j+3)];
   quad(...p.map(v=>v[0]),p.map(v=>v[1]),c)
  }
 }
 // fix-cars: the player's car gets the same contact shadow at night
 if(!DAY&&ME==='car'&&F.h!==undefined){const e={s:F.s,x:F.x,yaw:F.h},c=[0,0,0,-1-.5*CARMESH.e911.len];
  for(let j=MIRON?-10:-4;j<(MIRON?8:4);j+=2){const pt=(s,x,y)=>[at(s,x,.028),[(x-e.x)-e.yaw*y,y,x,s]],X=3.2,p=[pt(e.s+j,e.x-X,j),pt(e.s+j,e.x+X,j),pt(e.s+j+2,e.x+X,j+2),pt(e.s+j+2,e.x-X,j+2)];quad(...p.map(v=>v[0]),p.map(v=>v[1]),c)}}
 if(P&&F.s>P.from-420){
  const mid=(P.x[0]+P.x[1])*.5,hx=(P.x[1]-P.x[0])*.5,L=P.to-P.from;
  for(let j=-2;j<L+2;j+=2){
   const pt=(s,x)=>[at(P.from+s,mid+x,.03),[x,s,0,0]],X=hx+1;
   const p=[pt(j,-X),pt(j,X),pt(j+2,X),pt(j+2,-X)];quad(...p.map(v=>v[0]),p.map(v=>v[1]),[hx,L,0,2])
  }
  const c=at((P.from+P.to)*.5,mid),H=26;
  quad(add(c,mul(right,-1.6)),add(c,mul(right,1.6)),add(add(c,mul(right,1.6)),[0,0,H]),add(add(c,mul(right,-1.6)),[0,0,H]),[[-1,0,0,0],[1,0,0,0],[1,1,0,0],[-1,1,0,0]],[0,0,0,3])
 }
 if(!a.length)return;
 const u=use(fxPr,['road']),air=RT.airAt(F.s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,MIRON?CARMIR.t:null);gl.uniform1i(u.mir,1);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(u.mon,MIRON?1:0);gl.uniform2f(u.scr,1/scene.width,1/scene.height);gl.uniform2f(u.fogd,7,RT.fog||(air?max(110,air[0]*.85):135));gl.uniform1f(u.time,t);
 gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);
 attr(0,3,gl.FLOAT,44,0);attr(1,4,gl.FLOAT,44,12);attr(2,4,gl.FLOAT,44,28);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-3);
 gl.drawArrays(gl.TRIANGLES,0,a.length/11);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
