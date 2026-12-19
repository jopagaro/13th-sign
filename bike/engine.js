const scene=document.querySelector('#scene'),hud=document.querySelector('#hud'),ctx=hud.getContext('2d');
const gl=scene.getContext('webgl2',{alpha:false,antialias:!testing,preserveDrawingBuffer:testing,powerPreference:'high-performance'});
if(!gl)throw Error('Open the saved HTML in Safari or Chrome with WebGL 2 enabled.');
const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow}=Math,TAU=2*PI;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k)),pulse=x=>exp(-x*x);
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map(v=>v*b),dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],unit=a=>mul(a,1/(hypot(...a)||1)),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const up=[0,0,1],O=[0,0,0],I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],tr=([x,y,z])=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
function mm(a,b){let t=[];for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)t.push(a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]);return t}
function mv(m,[x,y,z]){return [0,1,2,3].map(i=>x*m[i]+y*m[i+4]+z*m[i+8]+m[i+12])}
let VP=I,eye=O,right,topV,fwd,focus=1,camRoll=0;
function camera(at,look,fov,bank=0,near=.045){
 eye=at;fwd=unit(sub(look,eye));right=unit(cross(fwd,up));topV=cross(right,fwd);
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
 let b=decode(data.bin);data.bin=null;
 for(let [i,o] of pts.entries()){
 o.base=o.p<0?i:pts[o.p].base;
 for(let name of ['s','g'])if(o[name]){
 const [start,n,t]=o[name],vao=gl.createVertexArray();o[name]={vao,t};gl.bindVertexArray(vao);
 buff(b.subarray(start,start+18*n));attr(0,3,gl.SHORT,18,0);attr(1,3,gl.BYTE,18,6,true);attr(2,2,gl.UNSIGNED_SHORT,18,10,true);attr(3,4,gl.UNSIGNED_BYTE,18,14);
 buff(b.subarray(start+18*n,start+18*n+2*t),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null)}
 }}
const vehicle=program(`
layout(location=0) in vec3 a;
layout(location=1) in vec3 b;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 mat;
uniform mat4 vp,m;uniform float fingers;
out vec3 w,n,c;out vec2 v;flat out int k;
void main(){vec3 l=a/9000.;
 if(fingers>0.&&l.y>.013){
 float f=smoothstep(.013,.034,l.y)*fingers*(1.-smoothstep(-.011,.029,l.x));
 l.y+=f*(.018+max(0.,.018-l.z)*1.17);
 l.z=mix(l.z,.016,f);
 }
 vec4 p=m*vec4(l,1.);w=p.xyz;n=mat3(m)*b;c=mat.rgb/255.;k=int(mat.a);v=uv;gl_Position=vp*p;}`,`
in vec3 w,n,c;in vec2 v;flat in int k;
uniform vec3 eye;
uniform vec4 mode,paint,tint;
uniform float brake,lamp;
uniform sampler2D actors,leather,bay,academy,dial,hero;
out vec4 frag;
void main(){
vec3 V=normalize(eye-w),N=normalize(n+vec3(.000001));if(dot(V,N)<0.)N=-N;
vec3 R=reflect(-V,N);
float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
float warm=clamp(dot(N,normalize(vec3(.57,.55,.7))),0.,1.);
float moon=max(0.,dot(N,normalize(vec3(-.44,-.52,.74))));
vec3 base=c;float alpha=1.;
vec3 light=vec3(.44,.44,.55)+vec3(.57,.44,.29)*warm+vec3(.34,.41,.59)*moon+.15*lamp;
float gloss=0.;
if(k==1)gloss=.24;if(k==2)gloss=.78;if(k==3)gloss=.34;
if(k==4){gloss=.287;light*=.93;if(paint.w>0.){base=paint.rgb;gloss=.4;}else base*=vec3(.90,.84,.71);}
if(k==5){gloss=.6;alpha=mode.z>1.5?.93:mode.z>.5?.52:.30+edge*.41;base=vec3(.02,.04,.06);}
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
if(tint.w>0.){
 // the player's rider: black leathers and a pale lid, where Vera wears ivory and navy
 if(k==9||(k==10&&base.r>.3&&base.g>base.r*.75)){base=tint.rgb*(.5+1.3*dot(base,vec3(.33)));gloss=.14;}
 if(k==12&&gloss>0.&&base.b>base.r*1.12){base=vec3(.8,.78,.72)*(.45+2.4*dot(base,vec3(.33)));gloss=.3;}
}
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
if(k==4&&paint.w==0.)col=col*vec3(.94,.91,.73)+.11*edge*vec3(1.,.94,.81);if(k==6)col=c*(1.+.8*brake)+vec3(.13,.015,.02)+brake*vec3(.3,.26,.15);
if(k==7)col=c*1.24;
if(k==16)col=texture(dial,v).rgb;
float fog=smoothstep(26.,178.,length(eye-w));
frag=vec4(mix(col,vec3(.105,.137,.21),fog),alpha);
}`);
function mat12(a){return [a[0],a[1],a[2],0,a[3],a[4],a[5],0,a[6],a[7],a[8],0,a[9],a[10],a[11],1]}
// Rest pose = the last key of the stage animation (riding position, visor down)
for(const o of pts)o.rest=mat12(o.m);
const euler=(x,y,z)=>mm(rz(z),mm(ry(y),rx(x)));   // Blender XYZ order, as the stage used
// ---------- rider rig: the two-bone solve of the Blender stage, run live ----------
function limb(i,a,b){
 // part i stretched from a to b; the rest roll is carried over by the shortest rotation
 const o=pts[i].rest,d=sub(b,a),z0=unit([o[8],o[9],o[10]]),z1=unit(d),c=cross(z0,z1),cd=dot(z0,z1),k=1/(1+cd+1e-6);
 const rot=v=>add(add(mul(v,cd),cross(c,v)),mul(c,dot(c,v)*k));
 return [...rot([o[0],o[1],o[2]]),0,...rot([o[4],o[5],o[6]]),0,...d,0,...a,1]
}
function joint(p1,p2,pole,r1,r2){
 const u0=sub(p2,p1),d=hypot(...u0),u=mul(u0,1/d),v=unit(sub(pole,mul(u,dot(pole,u)))),a=(r1*r1+d*d-r2*r2)/(2*d);
 return add(p1,add(mul(u,a),mul(v,sqrt(max(.00009,r1*r1-a*a)))))
}
const HIPS=[0,-.303,.861],footDown=mat12(pts[54].down);
// P: tuck 0..1, up 0..1 (sat up under braking), side -1..1 (hang-off, + right), lean (rad, bike lean),
// look (rad, + right), foot 0..1 (left foot down), wind 0..1, t (s)
function riderPose(P){
 const M={},side=P.side,ab=abs(side),tuck=P.tuck,up=P.up*(1-tuck);
 const tk=.80+.31*tuck-.3*up-.04*ab+.05*(P.wheelie||0);
 const hips=[side*.105,-.303-.03*tuck+.03*up,.861-.01*ab];
 const twist=mm(rz(-side*.2),ry(side*.17)),body=mm(twist,rx(-tk));
 const B=p=>add(hips,mv(body,p).slice(0,3));
 M[40]=mm(tr(hips),body);M[44]=tr(sub(hips,HIPS));
 const n1=B([0,0,.435]);
 const h=add(add(n1,mv(twist,[0,.078+.058*tuck-.02*up,.157-.066*tuck+.01*up]).slice(0,3)),[side*.035,0,-.02*ab]);
 M[33]=mm(tr(h),euler(-.06-.056*tuck+.1*up,-P.lean*.55-side*.06,-P.look));
 M[70]=limb(70,n1,sub(h,[0,0,.045]));
 M[38]=mm(tr([0,-.091,-.067]),euler(.14-1.5*P.wind+.05*sin(P.t*11)*P.wind,.044+P.lean*.5+.04*cos(P.t*11.1)*P.wind,0));
 for(const s of [-1,1]){
  const L=s<0,arm=L?46:49,leg=L?52:55,inside=s*side>0?ab:0;
  const sh=B([s*.146,.006,.39]),grip=[s*.263,.361,.919];
  const el=joint(sh,grip,[s*(.49-.22*tuck+.25*inside),-.73,-.93-.4*inside],.286,.282);
  M[arm]=limb(arm,sh,el);M[arm+1]=limb(arm+1,el,grip);
  const hip=add(hips,[s*.099,0,0]),down=L?P.foot:0;
  const boot=lerp([s*.227,-.301,.475],[s*.275,-.213,.086],down);
  const kn=joint(hip,boot,[s*(.26+1.15*inside),1,.05-.45*inside],.412,.411);
  M[leg]=limb(leg,hip,kn);M[leg+1]=limb(leg+1,kn,boot);
  const r=pts[leg+2].rest,f=L&&down>0?footDown:r,m=r.map((v,i)=>mix(v,f[i],down));
  m[12]=boot[0];m[13]=boot[1];m[14]=boot[2];M[leg+2]=m
 }
 return M
}
// Bike frame overrides. q: lean, pitch (wheelie +), stoppie 0..1, dive -1..1, steer (rad), dist (m rolled)
function bikePose(q,M={}){
 const lift=.085*(1-cos(q.lean));    // round tyre section: keep the contact patch on the road when banked
 const pitch=q.pitch>0?mm(tr([0,-.704,0]),mm(rx(q.pitch),tr([0,.704,0]))):mm(tr([0,.704,0]),mm(rx(-.085*q.stoppie),tr([0,-.704,0])));
 M[21]=mm(tr([0,0,lift]),mm(ry(q.lean),pitch));
 M[22]=mm(tr([0,-.704,.304]),mm(rx(-.024*q.dive),tr([0,.704,-.304-.012*abs(q.dive)])));
 M[23]=mm(pts[23].rest,rz(-q.steer));
 const spin=rx(-q.dist/.304);M[24]=mm(pts[24].rest,spin);M[25]=spin;
 return M
}
const idsOf=root=>pts.map((o,i)=>i).filter(i=>{let j=i;while(pts[j].p>=0)j=pts[j].p;return j===root});
const BIKE_IDS=idsOf(20),CAR_IDS=idsOf(0),RIDER_FROM=33,HEAD_IDS=new Set([33,35,36,37,38,39,70]);
// list: [{kind:'bike'|'car', root (4x4), M (overrides by part id), hide (Set), paint, tint, brake, s, steer, dist}]
function drawVehicles(list){
 const u=use(vehicle,['actors','leather','bay','academy','dial','hero']);
 gl.uniform4f(u.mode,0,0,0,0);gl.uniform1f(u.fingers,0);
 const glass=[];
 for(const v of list){
  const car=v.kind==='car',M=v.M||{};
  gl.uniform1f(u.brake,v.brake||0);gl.uniform1f(u.lamp,.9*pulse((Math.abs(v.s+18)%36-18)/6));
  let rider=-1;
  for(const i of car?CAR_IDS:BIKE_IDS){
   const o=pts[i];let m=M[i]||o.rest;
   if(i===0||i===20)m=v.root;
   if(car){
    if(i===1)m=ry(-v.steer*.022);
    if(i===13)m=mm(m,ry(v.steer*.77));
    if(i===4||i===8)m=mm(m,rz(-v.steer*.23));
    if([3,5,7,9].includes(i))m=mm(m,rx(-v.dist/.318));
    if(i===32)m=mm(m,rz(-v.steer*.26))
   }else{
    const r=i>=RIDER_FROM?1:0;
    if(r!==rider){rider=r;gl.uniform4fv(u.paint,r?[0,0,0,0]:v.paint||[0,0,0,0]);gl.uniform4fv(u.tint,r?v.tint||[0,0,0,0]:[0,0,0,0])}
   }
   o.model=o.p<0?m:mm(pts[o.p].model,m);
   if(v.hide&&v.hide.has(i))continue;
   if(o.s){gl.uniformMatrix4fv(u.m,false,o.model);gl.bindVertexArray(o.s.vao);gl.drawElements(gl.TRIANGLES,o.s.t,gl.UNSIGNED_SHORT,0)}
   if(o.g)glass.push([o.g,o.model,i===37?(v.tint?2:1):0])
  }
  if(car){gl.uniform4f(u.paint,0,0,0,0);gl.uniform4f(u.tint,0,0,0,0)}
  v.frame=pts[car?1:22].model;v.head=pts[car?32:33].model
 }
 gl.uniform4f(u.paint,0,0,0,0);gl.uniform4f(u.tint,0,0,0,0);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 for(const [q,m,visor] of glass){gl.uniform4f(u.mode,0,0,visor,0);gl.uniformMatrix4fv(u.m,false,m);gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.t,gl.UNSIGNED_SHORT,0)}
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
