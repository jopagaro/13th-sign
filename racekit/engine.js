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
 if(aniso&&name==='road')gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.generateMipmap(gl.TEXTURE_2D)}
function use(pr,names=[]){gl.useProgram(pr.p);let u=pr.u;
 names.forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[n]);gl.uniform1i(u[n],i)});
 if(u.vp)gl.uniformMatrix4fv(u.vp,false,VP);if(u.eye)gl.uniform3fv(u.eye,eye);return u}
const buff=(b,kind=gl.ARRAY_BUFFER)=>{const o=gl.createBuffer();gl.bindBuffer(kind,o);gl.bufferData(kind,b,gl.STATIC_DRAW);return o};
function attr(i,n,t,d,offset,normalized=false){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,normalized,d,offset)}
function decode(s){let b=atob(s),a=new Uint8Array(b.length);for(let j=0;j<a.length;j++)a[j]=b.charCodeAt(j);return a}
const pts=data.parts;
function meshes(){
 DAY=typeof DAYLIGHT==='object'?DAYLIGHT:null;vehicle=vehicleProgram();
 let b=decode(data.bin);data.bin=null;
 for(let [i,o] of pts.entries()){
 o.base=o.p<0?i:pts[o.p].base;o.rest=mat12(o.k?o.k[o.k.length-1]:o.m);
 for(let name of ['s','g'])if(o[name]){
 const [start,n,t]=o[name],vao=gl.createVertexArray();o[name]={vao,t};gl.bindVertexArray(vao);
 buff(b.subarray(start,start+18*n));attr(0,3,gl.SHORT,18,0);attr(1,3,gl.BYTE,18,6,true);attr(2,2,gl.UNSIGNED_SHORT,18,10,true);attr(3,4,gl.UNSIGNED_BYTE,18,14);
 buff(b.subarray(start+18*n,start+18*n+2*t),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null)}
 }}
// Daylight: a road by day defines DAYLIGHT={glsl,bind(u),vignette,top}. `glsl` is added to the vehicle shader and holds dayCar(), which lights every pixel of
// every vehicle in place of the night's lamps (and dayPerson() for the people, see rider.js); bind(u) hands over its uniforms. Head lamps, lamp halos and lamp
// pools are then off and only brake lights glow. Without it DAY is null, every shader is the same text as before and nothing below changes.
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
uniform float brake,lamp,dark;uniform vec4 haze;
uniform sampler2D actors,leather,sms,sleep,bay,academy,dial,hero;
out vec4 frag;
// racekit paint finish, set by fleetDraw for a car whose paint carries .finish (paintFinish below), else all 0: finish x flake 0..1, y flake size in mm,
// z chrome trim, w on; pearl rgb seen at grazing angles, w amount; rim rgb, w gloss of painted wheels (0 to 1) or 2 bare metal, only while that car's wheels are drawn
uniform vec4 finish,pearl,rim;
#define PAINT_FINISH
vec3 fkQ;float fkW;
uint fkH(uvec3 u){uint h=u.x*0x8da6b343u^u.y*0xd8163841u^u.z*0xcb1ab31fu;h^=h>>16;h*=0x7feb352du;h^=h>>15;h*=0x846ca68bu;h^=h>>16;return h;}
// One light (from L, colour C with its shadow) on metallic paint of linear colour b: a sheen of the paint's own colour round the mirror direction, and the
// flakes in it. One flake per cell of the car's own space, tilted at random; it glints when the half vector lies along it, so glints show only in a highlight.
// When a cell is smaller than a pixel the glints give way to their average. A road's dayCar adds it for k 4: o+=paintFlake(b,N,V,sunDir,sunColour*shadow),
// inside #ifdef PAINT_FINISH, as rider.js compiles dayCar too.
vec3 paintFlake(vec3 b,vec3 N,vec3 V,vec3 L,vec3 C){
 float nl=dot(N,L);if(finish.x<=0.||nl<=0.)return vec3(0.);
 vec3 H=normalize(L+V);float nh=max(dot(N,H),0.);
 uint h=fkH(uvec3(ivec3(floor(fkQ))+32768));
 vec3 t=vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/511.5-1.;
 float g=smoothstep(.9975,.9993,dot(normalize(N+t*.2),H))*step(.8,float(h>>30)/3.);
 g=mix(g,.007*pow(nh,60.),smoothstep(.7,2.2,fkW));
 return C*finish.x*(b*(.55*pow(nh,14.)+.9*pow(nh,90.))*nl*5.+g*.75*vec3(1.,.97,.92));
}
${DAY?DAY.glsl:''}void main(){
vec3 V=normalize(eye-w),N=normalize(n+vec3(.000001));if(dot(V,N)<0.)N=-N;
fkQ=lp*(1000./max(finish.y,.2));fkW=length(fwidth(fkQ));
vec3 R=reflect(-V,N);
float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
float warm=clamp(dot(N,normalize(vec3(.57,.55,.7))),0.,1.);
float moon=max(0.,dot(N,normalize(vec3(-.44,-.52,.74))));
vec3 base=c;float alpha=1.;
vec3 light=vec3(.44,.44,.55)+vec3(.57,.44,.29)*warm+vec3(.34,.41,.59)*moon+.15*lamp;
float gloss=0.;
if(k==1)gloss=.24;if(k==2)gloss=.78;if(k==3)gloss=.34;
if(k==4){gloss=.287;light*=.93;if(paint.w>0.){base=paint.rgb;gloss=.34;}else base*=vec3(.90,.84,.71);}
if(k==5){gloss=.6;alpha=mode.z>1.5?.93:mode.z>.5?.52:.30+edge*.41;base=vec3(.02,.04,.06);}
int kd=k; // the material dayCar is told: bare metal wheels are lit as brightwork (2)
if(finish.w>0.){ // the paint finish: pearl towards the edges and metallic flop (darker at grazing angles); chrome brightwork; the body's own dark tones (shut lines, vents) in the new paint
 if(k==4){float e=1.-clamp(dot(N,V),0.,1.);base=mix(base,pearl.rgb,pearl.w*smoothstep(.2,.9,e));base*=(1.-.32*finish.x*e*e)*(1.-.2*finish.x);}
 if(k==2&&finish.z>0.){base*=.42;gloss=1.;}
 if(k<2&&paint.w>.5&&paint.w<1.5){float hi=max(c.r,max(c.g,c.b));if(hi<(k==0?.32:.6)&&hi-min(c.r,min(c.g,c.b))>.05&&c.b<max(c.r,c.g))base=paint.rgb*clamp(hi*1.3,.12,1.);}
}
if(rim.w>0.&&(k==3||k==2)){ // the wheel: alloy is material 3, the 911's polished Fuchs 2
 base=rim.rgb*min(1.,dot(c,vec3(.333))/.42);gloss=rim.w>1.5?.78:rim.w;if(rim.w>1.5)kd=2;}
if(k==8||k==9){
 float rough=texture(leather,vec2(w.x+w.y,w.z)*3.).r;
 base*=.68+.55*rough;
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
if(gloss>0.){
 vec2 st=vec2(atan(R.x,R.y)*.3183+.5,clamp(.477-R.z*.48,.01,.98));
 vec3 sky=textureLod(bay,st,1.9).rgb;
 vec3 school=textureLod(academy,st,2.).rgb;
 vec3 env=mix(school,sky,mode.z<0.?0.:smoothstep(0.,80.,w.y));
 float line=smoothstep(.0,.03,R.z-.1)*(1.-smoothstep(.15,.3,R.z));
 vec3 hi=vec3(1.,.68,.34)*pow(max(0.,dot(R,normalize(vec3(.58,.53,.56)))),35.)+vec3(.65,.79,1.)*pow(max(0.,dot(R,normalize(vec3(-.52,-.63,.58)))),58.);
 col+=gloss*(env*(.44+edge)+line*vec3(.3,.41,.58)+hi*(1.+lamp)+vec3(.24,.29,.4)*edge);
}
if(k==4&&finish.x>0.)col+=paintFlake(base,N,V,normalize(vec3(.58,.53,.56)),vec3(1.,.68,.34)*(.5+lamp))+paintFlake(base,N,V,normalize(vec3(-.52,-.63,.58)),vec3(.65,.79,1.)*.4);
if(k==4)col=paint.w>0.?col+.08*edge*vec3(.85,.93,1.):col*vec3(.94,.91,.73)+.11*edge*vec3(1.,.94,.81);if(k==6)col=c*(1.+.8*brake)+vec3(.13,.015,.02)+brake*vec3(.3,.26,.15);
if(k==7)col=mix(paint.w>1.5&&ly<-1.?c*.22:c*1.24,vec3(.02,.022,.026)+col*.12,dark);   // dark: the lamps are off (a road's headLamps(s))
if(paint.w>1.5&&k!=6&&k!=7)col*=.5;
if(k==13)col=texture(sms,v).rgb;
if(k==14)col=texture(sleep,v).rgb*.63;
if(k==16)col=texture(dial,v).rgb;
${DAY?'float fr;vec3 lit=dayCar(base,col,N,V,gloss,kd,w,c,paint.w,brake,fr);frag=vec4(lit,alpha);return;\n':''}float fog=smoothstep(26.,haze.w,length(eye-w));
frag=vec4(mix(col,haze.rgb,fog),alpha);
}`);
function mat12(a){return [a[0],a[1],a[2],0,a[3],a[4],a[5],0,a[6],a[7],a[8],0,a[9],a[10],a[11],1]}
function pose(t,mCar,mBike,phone,dist,bdist,steer,lean,brake,slot=true){
 let z=clamp((t-4)*8,0,147.999),j=floor(z),showBike=slot&&bdist-dist<160&&bdist-dist> -45&&t>11;
 const u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);
 gl.uniform1f(u.brake,brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(dist+18)%36-18)/6));gl.uniform1f(u.dark,typeof headLamps==='function'?1-headLamps(dist):0);
 gl.uniform4f(u.mode,pulse((t-10.04)/.063)+pulse((t-17.74)/.054),pulse((t-17.18)/.058),0,sm(15.72,16.3,t)-sm(18,18.65,t));
 const air=RT.airAt(dist)||[178,.105,.137,.21];gl.uniform4f(u.haze,air[1],air[2],air[3],max(120,air[0]));
 if(DAY)DAY.bind(u);
 const glass=[],hers=[];let veil=null;
 function draw(o,q){gl.uniformMatrix4fv(u.m,false,o.model);gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.t,gl.UNSIGNED_SHORT,0)}
 for(let [i,o] of pts.entries()){
 if(phone?o.base<72:o.base>=72||o.base==20&&!showBike||o.base==0&&ME==='bike')continue;
 if(PEOPLE&&i>75&&/^Hero /.test(o.n))continue;
 let a=o.k?lerp(o.k[j],o.k[j+1],z-j):o.m,m=mat12(a);
 if(i===0)m=mCar;if(i===20)m=mBike;
 if(i===72)m[13]+=840,m[14]-=20;
 if(i===21)m=ry(lean);
 if(i===1)m=ry(-steer*.022);
 if(i===13)m=mm(m,ry(steer*.77));
 if(i===4||i===8)m=mm(m,rz(-steer*.23));
 if([3,5,7,9,24,25].includes(i))m=mm(m,rx(i<20?-dist/.318:-bdist/.304));
 if(i===32&&t>20)m=mm(m,rz(-steer*.26));
 if(i===33&&t>20)m=mm(m,ry(-lean*.52));
 o.local=m;o.model=o.p<0?m:mm(pts[o.p].model,m);
 if(RIDER.part(i)){hers[i]=m;continue}
 if(i===51)gl.uniform1f(u.fingers,sm(16.16,16.69,t)-sm(18.94,19.57,t));
 if(o.s)draw(o,o.s);
 if(i===51)gl.uniform1f(u.fingers,0);if(o.g)glass.push(o)
 }
 if(PEOPLE&&!phone&&ME!=='bike')seatPerson(air,'eli',pts[1].model,{steer:t<21?0:steer,head:headTurn(pts[32].local,'eli'),blink:t<21?pulse((t-10.04)/.063)+pulse((t-17.74)/.054):0,cabin:t<21?[1.02,1.1,1.22]:[1.12,1.17,1.28],lamp:.9*pulse((Math.abs(dist+18)%36-18)/6)});
 if(RIDER.on&&!phone&&showBike){
  const at=pts[22].model; // hers: the same part matrices the jointed rider was drawn with
  veil=RIDER.draw(at,hers,air,{who:'vera',d:hypot(at[12]-eye[0],at[13]-eye[1],at[14]-eye[2]),lamp:.9*pulse((Math.abs(bdist+18)%36-18)/6),blink:pulse((t-17.18)/.058),open:hers[36]?max(0,atan2(hers[36][6],hers[36][5]))/1.05:0});
  use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero'])
 }
 const more=phone?[]:fleetDraw(u,t,brake,dist,air);if(veil)more.push(()=>{veil();use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero'])});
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
   const hub=/^Hub/.test(q.n),e={p:q.p,m:mat12(q.m),steer:hub&&/front/.test(q.n),spin:q.p>=0&&/^Hub/.test(o.parts[q.p].n)};
   if(!hide.includes(i))for(const k of ['s','g'])if(q[k]){const [v,n,t]=q[k];e[k]={vao:meshVao(b,v,n,b.subarray(v+18*n,v+18*n+2*t)),t}}
   return e});
  m.wheelR=o.wheelR||.318;o.bin=null}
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
  const e=Object.assign({m,k,s,x,yaw,dir,M,d:hypot(M[12]-eye[0],M[13]-eye[1],M[14]-eye[2]),vis:dot(sub([M[12],M[13],M[14]],eye),fwd)>-4&&s<F.s+290},o);fleetList.push(e);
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
  const {fig,M}=F.me,e={m:CARMESH['996'],k:'bike',s:F.s,x:F.x,yaw,dir:1,M,d:hypot(M[12]-eye[0],M[13]-eye[1],M[14]-eye[2]),vis:1,me:1,lit:F.me.lit,P:fig.M,paint:RT.paint,suit:BIKE.GEAR,hide:F.helmet?BIKE.HEAD:null,brake:F.brake>.1?1:0,lean:fig.P.lean,steer:0,cool:1};
  fleetList.push(e);
  if(!F.helmet){const B=mm(M,fig.M[21]);for(const [p,head] of [[[0,.876,.785],1],[[0,-.91,.845],0]]){
   const w=mv(B,p).slice(0,3);if(dot(sub(eye,w),[M[4],M[5],M[6]])*(head?1:-1)>.2)F.glow.push(head?{p:w,c:[.8,.9,1],r:.8,a:.5,min:3,far:330}:{p:w,c:[1,.096,.027],r:.6,a:.4+.4*e.brake,min:2.2,far:260})}}
 }
 if(t<0)return;
 S.o.forEach((o,i)=>{
  if(!i&&o.d.slot)return;
  put(CARMESH[o.d.mesh]||CARMESH[o.k==='car'?'e911':'996'],o.k,racing?o.s:gridS(o,i,t),racing?o.x:o.d.g[1],racing?o.y:0,1,{rider:o.d.name,paint:o.d.paint,who:o.d.driver,ph:i,lean:racing?o.lean:0,brake:racing?o.br:1-sm(18.8,20.7,t),steer:racing?clamp(o.y*5,-1,1):0,cool:o.k==='bike',P:o.k==='bike'&&!o.d.mesh.parts?BIKE.rival(t,racing?o.s:0,racing?o.v:0,racing?o.lean:0,racing?o.br:0):null})
 });
 for(const e of S.tr)put(streetMesh(e.mesh),'car',e.s,e.x,e.y,e.dir,{dim:1,ph:e.ph,paint:e.paint,lean:0,brake:max(e.br,.12),steer:0,blink:e.hit>0,cool:e.ph>7});
}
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
 // and its own people on the pavements: folkInView(t) draws them
 if(typeof folkInView==='function'){folkInView(t);use(vehicle,VT)}
 // a road may add its own parked cars: parkedInView() returns [{m:CARMESH[name],M,paint,d:distance,vis:1,s,k:'car',brake:0,steer:0,lean:0}]
 const all=typeof parkedInView==='function'?fleetList.concat(parkedInView()):fleetList;if(!all.length)return glass;
 const draw=(M,vao,n,type,off=0)=>{gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,n,type,off)};
 for(const e of all){
  const m=e.m,P=e.paint||[0,0,0];if(!e.vis)continue;
  const fin=P.finish||null,rimU=fin&&fin.rim;if(fin!==fon){fon=fin;gl.uniform4fv(u.finish,fin?fin.u:z4);gl.uniform4fv(u.pearl,fin?fin.pearl:z4)}
  gl.uniform1f(u.brake,e.brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(e.s+18)%36-18)/6));gl.uniform1f(u.dark,e.dark||0);   // e.dark: a road may put a rider's lamps out (Scorpio)
  if(m.stat){
   const q=m.stat;
   gl.uniform4f(u.paint,P[0],P[1],P[2],2);draw(e.M,q.vao,q.n,gl.UNSIGNED_INT);
   glass.push(()=>{gl.uniform4f(u.mode,0,0,0,0);draw(e.M,q.vao,q.g,gl.UNSIGNED_INT,4*q.n)});continue
  }
  if(m.parts){
   const X=[];gl.uniform4f(u.paint,P[0],P[1],P[2],e.paint?e.dim?2:1:0);
   m.parts.forEach((o,i)=>{
    let a=o.p<0?mm(e.M,o.m):o.m;if(o.steer)a=mm(a,rz(-e.steer*.23));if(o.spin)a=mm(a,rx(-e.s/m.wheelR));
    const M=X[i]=o.p<0?a:mm(X[o.p],a);
    if(o.s){if(rimU&&o.spin)gl.uniform4fv(u.rim,rimU);draw(M,o.s.vao,o.s.t,gl.UNSIGNED_SHORT);if(rimU&&o.spin)gl.uniform4fv(u.rim,z4)}
    if(o.g)glass.push(()=>{gl.uniform4f(u.mode,0,0,0,0);draw(M,o.g.vao,o.g.t,gl.UNSIGNED_SHORT)})
   });
   if(PEOPLE&&m.seat&&e.d<130&&e.ph!==undefined){gl.uniform4f(u.paint,0,0,0,0);seatPerson(air,driverOf(e,m),mm(X[1],tr(m.seat)))}
   continue
  }
  const car=m.rig===0;let dyed=-1;
  gl.uniform4f(u.paint,P[0],P[1],P[2],e.paint?1:0);
  for(const i of RIGS[m.rig]){
   // far away the cabin, the script and the driver's face are a pixel or two
   if(car&&(e.d>75&&(i===12||i>=14)||PEOPLE&&i>=32))continue;
   const o=pts[i];let a=o.rest;
   if(i===m.rig)a=e.M;
   else if(e.P)a=e.P[i]||a;
   else if(i===21)a=ry(e.lean);
   else if(i===1)a=ry(-e.steer*.022-e.lean*.07);
   else if(i===4||i===8)a=mm(a,rz(-e.steer*.23));
   else if(i===3||i===5||i===7||i===9)a=mm(a,rx(-e.s/.318));
   else if(i===24||i===25)a=mm(a,rx(-e.s/.304));
   else if(i===33)a=mm(a,ry(-e.lean*.52));
   const M=scr[i]=o.p<0?a:mm(scr[o.p],a);
   // drivers of other cars are dark figures; other riders wear the bike's colour
   const dye=car?+(i>=32):i>=33&&e.paint?e.suit?3:2:0;
   if(dye!==dyed){dyed=dye;const c=dye===3?e.suit:dye===2?P.map(v=>.25+v*.9):[.34,.34,.4];gl.uniform4f(u.suit,c[0],c[1],c[2],dye)}
   if(e.hide&&e.hide.includes(i)||RIDER.part(i)&&(!e.me||RIDER.player))continue;
   const wheel=rimU&&car&&(i===3||i===5||i===7||i===9);
   if(o.s){if(wheel)gl.uniform4fv(u.rim,rimU);draw(M,o.s.vao,o.s.t,gl.UNSIGNED_SHORT);if(wheel)gl.uniform4fv(u.rim,z4)}
   if(o.g)glass.push(()=>{gl.uniform4f(u.mode,0,0,i===37?e.suit?2:1:0,0);draw(M,o.g.vao,o.g.t,gl.UNSIGNED_SHORT)})
  }
  if(car&&PEOPLE&&e.d<130&&e.ph!==undefined)seatPerson(air,driverOf(e,m),scr[1]);
  if(!car&&RIDER.on&&(!e.me||RIDER.player)){
   const veil=RIDER.draw(scr[22],e.P||{},air,{who:riderOf(e),d:e.me?0:e.d,lamp:.9*pulse((Math.abs(e.s+18)%36-18)/6),head:!e.hide});
   use(vehicle,VT);if(veil)glass.push(()=>{veil();use(vehicle,VT)})
  }
  gl.uniform4f(u.suit,0,0,0,0)
 }
 if(fon){gl.uniform4fv(u.finish,z4);gl.uniform4fv(u.pearl,z4)}
 gl.uniform4f(u.paint,0,0,0,0);gl.uniform1f(u.brake,brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(dist+18)%36-18)/6));gl.uniform1f(u.dark,typeof headLamps==='function'?1-headLamps(dist):0);
 return glass
}
// Light on the road for the vehicles in fleetList: head lamp pool, tail lamp glow and the shadow under the body, drawn as a strip
// of road-following quads over the finished road (the road shader itself only knows the player and the original bike).
const fxPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec3 w;out vec4 d,e;
void main(){w=a;d=b;e=c;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w;in vec4 d,e;uniform sampler2D road;uniform vec3 eye;uniform vec2 fogd;uniform float time;out vec4 frag;
float sq(float a){return a*a;}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
void main(){
 float vis=1.-.92*smoothstep(fogd.x,fogd.y,length(w-eye)),sh=0.;
 vec2 D=d.xy;vec3 col=vec3(0.);
 if(e.a<2.){
  vec2 q=d.zw*.134;q=1.-abs(mod(q,2.)-1.); // folded: the picture does not tile and its edge would show down the middle of the road
  float u=texture(road,q).r,grain=texture(road,d.zw*.79).r,wtr=max(0.,(u*.78+grain*.22-.53)*3.),refl=.31+wtr*.79;
  if(e.a<1.){
   float ext=e.a*2.;
   col=mix(vec3(1.,.929,.736),vec3(.82,.9,1.),e.b)*cone(D-vec2(0.,ext))*e.r*(.13+.31*u+.19*wtr);
   col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.+ext)/3.7))*(.31+e.g*.56)*refl;
   sh=.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/(2.39+ext),4.));
  }else{
   col=vec3(.82,.9,1.)*cone(D)*e.r*(.19+.24*u);
   col+=vec3(1.,.055,.03)*exp(-sq(D.x*3.)-sq((D.y+1.5)/2.3))*refl*.75;
   sh=.90*exp(-sq(D.x/.49)-sq(D.y/1.43));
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
function roadFX(t,F){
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
 const u=use(fxPr,['road']),air=RT.airAt(F.s);gl.uniform2f(u.fogd,7,RT.fog||(air?max(110,air[0]*.85):135));gl.uniform1f(u.time,t);
 gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);
 attr(0,3,gl.FLOAT,44,0);attr(1,4,gl.FLOAT,44,12);attr(2,4,gl.FLOAT,44,28);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-3);
 gl.drawArrays(gl.TRIANGLES,0,a.length/11);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
