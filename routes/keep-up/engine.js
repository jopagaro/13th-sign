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
uniform vec4 mode,wardrobe;
uniform float brake,lamp;
uniform sampler2D actors,leather,sms,sleep,bay,academy,dial,hero;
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
if(k==4){gloss=.287;light*=.93;base*=vec3(.90,.84,.71);}
if(k==5){gloss=.6;alpha=mode.z>.5?.52:.30+edge*.41;base=vec3(.02,.04,.06);}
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
if(k==4)col=col*vec3(.94,.91,.73)+.11*edge*vec3(1.,.94,.81);if(k==6)col=c*(1.+.8*brake)+vec3(.13,.015,.02)+brake*vec3(.3,.26,.15);
if(k==7)col=c*1.24;
if(k==13)col=texture(sms,v).rgb;
if(k==14)col=texture(sleep,v).rgb*.63;
if(k==16)col=texture(dial,v).rgb;
float fog=smoothstep(26.,178.,length(eye-w));
frag=vec4(mix(col,vec3(.105,.137,.21),fog),alpha);
}`);
function mat12(a){return [a[0],a[1],a[2],0,a[3],a[4],a[5],0,a[6],a[7],a[8],0,a[9],a[10],a[11],1]}
function pose(t,mCar,mBike,phone,dist,bdist,steer,lean,brake){
 let z=clamp((t-4)*8,0,147.999),j=floor(z),showBike=bdist-dist<160&&bdist-dist> -45&&t>11;
 const u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);
 gl.uniform1f(u.brake,brake);gl.uniform1f(u.lamp,.9*pulse((Math.abs(dist+18)%36-18)/6));
 gl.uniform4f(u.mode,pulse((t-10.04)/.063)+pulse((t-17.74)/.054),pulse((t-17.18)/.058),0,sm(15.72,16.3,t)-sm(18,18.65,t));
 const glass=[];
 function draw(o,q){gl.uniformMatrix4fv(u.m,false,o.model);gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.t,gl.UNSIGNED_SHORT,0)}
 for(let [i,o] of pts.entries()){
 if(phone?o.base<72:o.base>=72||o.base==20&&!showBike)continue;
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
 o.model=o.p<0?m:mm(pts[o.p].model,m);
 if(i===51)gl.uniform1f(u.fingers,sm(16.16,16.69,t)-sm(18.94,19.57,t));
 if(o.s)draw(o,o.s);
 if(i===51)gl.uniform1f(u.fingers,0);if(o.g)glass.push(o)
 }
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 for(let o of glass){gl.uniform4f(u.mode,0,0,o===pts[37]?1:0,0);draw(o,o.g)}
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
