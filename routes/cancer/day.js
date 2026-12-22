// ---------- CANCER: daylight. Geometry kit, sun and shadows, materials, sky, and the light on the cars ----------
// Taken over from ../regents/day.js, by the sea at half past one: the sun higher and behind the sea, the colours a little quieter than on the Regents' road,
// and three more surfaces (the pool, sand, cloth). A group of the kit may say hide:()=>true to be left out for a while (the sheet over the cream car).
let seed=1014;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// where the sun stands: compass heading in radians (0 = +y, clockwise) and height. Early afternoon in October, over the sea to the south-west
const SUNH=-2.45,SUNE=.74,SUND=[sin(SUNH)*cos(SUNE),cos(SUNH)*cos(SUNE),sin(SUNE)];
// materials of the array textures, in layer order; the first NMAP of them have a relief map
const MATS=['bark','block','asph','duff','grass','plank','shing','brick','litter'],NMAP=2;

// ===== the kit: every surface is written as quads with a colour (0 to 2, linear-ish), a material number and a normal =====
const K=(()=>{
 let F=new Float32Array(7*6*8192),n=0,opt={};let B=new Uint8Array(F.buffer),Q=new Int8Array(F.buffer);const raw=[];
 const c8=v=>v<0?0:v>2?255:v*127.5;
 function vert(w,u,v,c,k,N){
  if(n+7>F.length){const t=new Float32Array(F.length*2);t.set(F);F=t;B=new Uint8Array(F.buffer);Q=new Int8Array(F.buffer)}
  F[n]=w[0];F[n+1]=w[1];F[n+2]=w[2];F[n+3]=u;F[n+4]=v;const b=n*4+20;B[b]=c8(c[0]);B[b+1]=c8(c[1]);B[b+2]=c8(c[2]);B[b+3]=c[3]===undefined?255:clamp(c[3])*255;
  Q[b+4]=N[0]*127;Q[b+5]=N[1]*127;Q[b+6]=N[2]*127;B[b+7]=k;n+=7}
 const face=(A,B,C)=>{const x=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),y=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),z=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]),l=hypot(x,y,z)||1;return [x/l,y/l,z/l]};
 const four=(N,A,B,C)=>N?typeof N[0]==='number'?[N,N,N,N]:N:(N=face(A,B,C),[N,N,N,N]);
 // A,B,C,D go round the quad; uv=[u at A and D, v at A and B, u at B and C, v at C and D]; N = one normal, four, or none for a flat face
 function q(A,B,C,D,c,k=5,uv=[0,0,1,1],N){const [x,y,r,b]=uv,m=four(N,A,B,C);vert(A,x,y,c,k,m[0]);vert(B,r,y,c,k,m[1]);vert(C,r,b,c,k,m[2]);vert(A,x,y,c,k,m[0]);vert(C,r,b,c,k,m[2]);vert(D,x,b,c,k,m[3])}
 // the same with its own uv, and if wanted its own colour, at each corner
 function q4(A,B,C,D,a,b,c,d,col,k=5,N){const m=four(N,A,B,C),o=Array.isArray(col[0])?col:[col,col,col,col];vert(A,...a,o[0],k,m[0]);vert(B,...b,o[1],k,m[1]);vert(C,...c,o[2],k,m[2]);vert(A,...a,o[0],k,m[0]);vert(C,...c,o[2],k,m[2]);vert(D,...d,o[3],k,m[3])}
 function tri(A,B,C,a,b,c,col,k=5,N){const m=N||face(A,B,C);vert(A,...a,col,k,m);vert(B,...b,col,k,m);vert(C,...c,col,k,m)}
 function post(P,Q,r,c,sides=6,r2=r,k=5){
  const t=unit(sub(Q,P)),u=unit(cross(t,abs(t[2])>.91?[1,0,0]:up)),v=cross(u,t),o=i=>add(mul(u,cos(TAU*i/sides)),mul(v,sin(TAU*i/sides))),L=hypot(...sub(Q,P));let h=o(0);
  for(let i=1;i<=sides;i++){const l=o(i);q(add(P,mul(h,r)),add(P,mul(l,r)),add(Q,mul(l,r2)),add(Q,mul(h,r2)),c,k,[(i-1)/sides,L*.25,i/sides,0],[h,l,l,h]);h=l}}
 function frameAt(o,h){const U=[cos(h),-sin(h)],V=[sin(h),cos(h)];return (u,v,z=0)=>[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v,o[2]+z]}
 const frame=(s,x=0)=>frameAt(at(s,x),heading(s));
 // box in a frame. um: texture repeats in metres when a number is given
 function box(F,u0,v0,z0,u1,v1,z1,c,k=5,um=0,lid=c,kl=k){
  const W=um?(u1-u0)/um:1,D=um?(v1-v0)/um:1,Z=um?(z1-z0)/um:1;
  q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,k,[0,Z,W,0]);q(F(u1,v1,z1),F(u0,v1,z1),F(u0,v1,z0),F(u1,v1,z0),c,k,[0,Z,W,0]);
  q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),c,k,[0,Z,D,0]);q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),c,k,[0,Z,D,0]);
  q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),lid,kl,[0,0,W,D]);if(z0>.3)q(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0),c,k,[0,0,W,D])}
 function put(){if(!n)return;const a=F.slice(0,n),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i+=7)for(let j=0;j<3;j++){lo[j]=min(lo[j],a[i+j]);hi[j]=max(hi[j],a[i+j])}
  raw.push({from:-1e9,to:1e9,far:900,...opt,a,n:n/7,c:mul(add(lo,hi),.5),rad:hypot(...sub(hi,lo))*.5});n=0}
 // options: from/to = the stretch (player s) in which it can be drawn, far = draw distance in metres, flat = throws no shadow, blend = 'add' or 'mix'
 function group(o,fn){put();const was=opt;opt={...was,...o};fn();put();opt=was}
 function done(){put();let verts=0;
  for(const c of raw){c.vao=gl.createVertexArray();gl.bindVertexArray(c.vao);buff(c.a);attr(0,3,gl.FLOAT,28,0);attr(1,2,gl.FLOAT,28,12);attr(2,4,gl.UNSIGNED_BYTE,28,20,true);attr(3,3,gl.BYTE,28,24,true);attr(4,1,gl.UNSIGNED_BYTE,28,27);gl.bindVertexArray(null);verts+=c.n;c.a=null}
  return {chunks:raw,quads:verts/6}}
 return {q,q4,tri,post,frame,frameAt,box,group,put,done}
})();

// ===== light shared by the road, the scenery and the cars =====
const GLSL_LIGHT=`
uniform highp sampler2DShadow dyNear,dyFar;uniform highp mat4 dyM1,dyM2;uniform vec4 dyAir,dyWood;
const vec3 dySunD=vec3(${SUND.map(v=>v.toFixed(5))}),dySunC=vec3(3.30,2.86,2.30),dySky=vec3(.40,.58,.96),dyGnd=vec3(.40,.32,.21);
float dyTap(highp sampler2DShadow m,vec3 p,float r){return (texture(m,p+vec3(-r,-.4*r,0.))+texture(m,p+vec3(.4*r,-r,0.))+texture(m,p+vec3(r,.4*r,0.))+texture(m,p+vec3(-.4*r,r,0.))+texture(m,p))*.2;}
// how much sun reaches a point: sharp close to the car, soft further on, an average of the wood beyond the maps
float dySun(vec3 w,vec3 n,float nl){
 vec3 o=w+n*(.035+.05*(1.-nl)),a=(dyM1*vec4(o,1.)).xyz,b=(dyM2*vec4(w+n*.22,1.)).xyz;
 vec2 e=abs(a.xy-.5),f=abs(b.xy-.5);float i=smoothstep(.498,.44,max(e.x,e.y)),j=smoothstep(.498,.42,max(f.x,f.y)),v=dyWood.y;
 if(j>0.)v=mix(v,dyTap(dyFar,b,.0007),j);if(i>0.)v=mix(v,dyTap(dyNear,a,.0007),i);return v;}
vec3 dyAmb(vec3 n){float z=n.z*.5+.5;return mix(dyGnd,dySky,z*z*(3.-2.*z))*dyWood.z;}
vec3 dySkyCol(vec3 d){float z=max(d.z,0.),g=max(dot(d,dySunD),0.);
 vec3 c=mix(vec3(.40,.58,.86),vec3(.045,.13,.42),1.-exp(-z*3.2));
 return c*1.05+vec3(1.,.74,.44)*(.40*pow(g,5.)+.75*pow(g,42.))*(1.-.45*z);}
// what a polished surface sees: sky above, the dark edge of the trees at the side, ground below
vec3 dyEnv(vec3 r){float edge=dyWood.x*(.50+.10*sin(atan(r.x,r.y)*23.)+.05*sin(atan(r.x,r.y)*61.));
 vec3 c=dySkyCol(r),t=vec3(.030,.044,.020)+.035*dyWood.y;c=mix(t,c,smoothstep(edge-.03,edge+.07,r.z+.06));return mix(c,vec3(.085,.072,.05),smoothstep(.02,-.05,r.z));}
vec3 dyHaze(vec3 c,vec3 w,vec3 e){vec3 v=w-e;float d=length(v);v/=d;float g=max(dot(v,dySunD),0.);
 vec3 h=mix(vec3(.36,.54,.82),vec3(1.15,.86,.56),.06+.74*pow(g,3.))*dyAir.y;float k=1.-exp(-pow(d*dyAir.x,1.25));return mix(c,h,k*dyAir.z);}
vec3 dyTone(vec3 c){c*=.80*max(dyAir.w,1.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,.97),0.,1.);}
`;
// The kit's vehicle shader hands every lit pixel to dayCar (see DAY in racekit/engine.js)
const DAYLIGHT={top:'#0b2a5c60',vignette:'#04060a42',glsl:GLSL_LIGHT+`
vec3 dayCar(vec3 base,vec3 col,vec3 N,vec3 V,float gloss,int k,vec3 w,vec3 c,float painted,float brake,out float fr){
 fr=pow(1.-clamp(dot(N,V),0.,1.),5.);
 if(k==13||k==14||k==16)return col;
 vec3 R=reflect(-V,N),b=pow(max(base,0.),vec3(2.2));float nl=max(dot(N,dySunD),0.),vis=dySun(w,N,nl);
 if(k==6)b=pow(c,vec3(2.2))*.8+vec3(.05,0.,0.);if(k==7)b=pow(c,vec3(2.2))*.75;bool me=k==4&&painted<.5;if(me)b*=vec3(1.75,.45,.16);
 vec3 o=b*(dySunC*nl*vis+dyAmb(N));
 float f0=k==4||k==6||k==7?.045:k==2?.45:k==5?.05:gloss*.12,H=max(dot(R,dySunD),0.);
 if(f0>0.){vec3 tint=k==2?vec3(1.,.97,.92):me?vec3(1.,.62,.5):vec3(1.);o+=dyEnv(R)*tint*(f0+(1.-f0)*fr*(k==4||k==5||k==2?.85:.35));o+=dySunC*vis*(pow(H,k==4||k==5?700.:60.)*(k==4||k==5?7.:gloss*1.5)+pow(H,26.)*(k==4?.12:0.));}
 if(k==6)o+=vec3(1.5,.05,.02)*brake;
 return dyTone(dyHaze(o,w,eye));}
`,
// everybody in the kit's cast (racekit/rider.js): k 0 cloth, 1 skin, 2 hair, 3 leather, 4 lacquer, 5 metal
person:`
vec3 dayPerson(vec3 base,vec3 N,vec3 V,float g,int k,float occ,vec3 w,vec3 cabin){
 vec3 b=pow(max(base,0.),vec3(2.2));if(k==1)b=mix(vec3(dot(b,vec3(.3,.6,.1))),b,.72)*vec3(1.02,.97,1.12);float d=dot(N,dySunD),vis=dySun(w,N,max(d,0.)),e=1.-clamp(dot(N,V),0.,1.),nl=k==1?max((d+.25)/1.25,0.):max(d,0.);
 vec3 sun=dySunC*vis,o=b*(sun*nl*(k==1?vec3(1.,.93,.88):vec3(1.))*mix(.75,1.,occ)+dyAmb(N)*mix(.30,1.,occ)*1.05);
 if(k==1)o+=b*vec3(.55,.20,.10)*sun*e*e*.35;
 if(k==0)o+=b*sun*pow(e,3.)*.22;
 vec3 R=reflect(-V,N);float H=max(dot(R,dySunD),0.);o+=sun*pow(H,mix(7.,70.,g))*(k==2?.10*(.3+2.*dot(b,vec3(.33))):k==1?.035:g*g*.35)*occ;
 if(k>=3)o+=dyEnv(R)*(.04+.9*pow(e,5.))*g*occ;
 return dyTone(dyHaze(o,w,eye));}
`,bind(u){
 for(const [n,i,t] of [['dyNear',8,smNear],['dyFar',9,smFar]])if(u[n]&&t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.uniform1i(u[n],i)}
 if(u.dyM1&&smNear)gl.uniformMatrix4fv(u.dyM1,false,smNear.m);if(u.dyM2&&smFar)gl.uniformMatrix4fv(u.dyM2,false,smFar.m);
 if(u.dyAir)gl.uniform4f(u.dyAir,...dayAir);if(u.dyWood)gl.uniform4f(u.dyWood,...dayWood);gl.activeTexture(gl.TEXTURE0)}};
let dayAir=[.0016,1,.9,1],dayWood=[0,.8,1,0];

// ===== shadow maps: one for the cars and the road close by, one for the trees of the next two hundred metres =====
let smNear,smFar;
function shadowMap(size,half,back,ahead){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {t,fb,size,half,back,ahead,m:I,p:I}}
const LF=mul(SUND,-1),LR=unit(cross(LF,up)),LT=cross(LR,LF);
function aim(S,c){const px=2*S.half/S.size,a=round(dot(c,LR)/px)*px,b=round(dot(c,LT)/px)*px,d=dot(c,LF),h=S.half,L=S.back+S.ahead;S.a=a;S.b=b;S.d=d;
 const row=(v,k,o)=>[v[0]*k,v[1]*k,v[2]*k,o],X=row(LR,1/h,-a/h),Y=row(LT,1/h,-b/h),Z=row(LF,2/L,(-d+S.back)*2/L-1),W=[0,0,0,1],mat=R=>{const m=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)m.push(R[i][j]);return m};
 S.p=mat([X,Y,Z,W]);S.m=mat([X.map((v,i)=>v*.5+W[i]*.5),Y.map((v,i)=>v*.5+W[i]*.5),Z.map((v,i)=>v*.5+W[i]*.5),W])}
const CUT=`uniform sampler2D forest,flora;void main(){if(k==2&&texture(forest,v).a<.4||k==4&&texture(flora,v).a<.4)discard;}`;
const depPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=4) in float e;uniform mat4 p;out vec2 v;flat out int k;void main(){v=b;k=int(e+.5);gl_Position=p*vec4(a,1.);}`,`in vec2 v;flat in int k;`+CUT);
const depCar=program(`layout(location=0) in vec3 a;uniform mat4 p,m;void main(){gl_Position=p*(m*vec4(a/9000.,1.));}`,`void main(){}`);
function shadowPass(S,cars,t){
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.fb);gl.viewport(0,0,S.size,S.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,5);
 let u=use(depPr,['forest','flora']);gl.uniformMatrix4fv(u.p,false,S.p);
 for(const c of chunks){if(c.blend||c.flat||curS<c.from||curS>c.to||c.hide&&c.hide())continue;const r=c.rad,z=dot(c.c,LF)-S.d;if(abs(dot(c.c,LR)-S.a)>S.half+r||abs(dot(c.c,LT)-S.b)>S.half+r||z<-S.back-r||z>S.ahead+r)continue;gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 if(cars){u=use(depCar);gl.uniformMatrix4fv(u.p,false,S.p);
  const solid=(M,o)=>{gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,o.t,gl.UNSIGNED_SHORT,0)};
  const rig=(M,st)=>{const X=[];for(const i of RIGS[0]){const o=pts[i];let a=o.rest;if(i===0)a=M;const m=X[i]=o.p<0?a:mm(X[o.p],a);if(o.s)solid(m,o.s);if(o.g)solid(m,o.g)}};
  if(cars.me)rig(cars.me);
  for(const e of fleetList.concat(parkedInView())){if(e.d>90||e.me)continue;if(e.m.parts){const X=[];e.m.parts.forEach((o,i)=>{const m=X[i]=o.p<0?mm(e.M,o.m):mm(X[o.p],o.m);if(o.s)solid(m,o.s);if(o.g)solid(m,o.g)})}else if(e.m.rig===0)rig(e.M);else if(e.m.stat){gl.uniformMatrix4fv(u.m,false,e.M);gl.bindVertexArray(e.m.stat.vao);gl.drawElements(gl.TRIANGLES,e.m.stat.n,gl.UNSIGNED_INT,0)}}}
 drawPeople(t,S);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

// ===== materials =====
const TEX=['road','forest','flora','signs','hall'];
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=3) in vec3 n;layout(location=4) in float e;
uniform mat4 vp;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;
void main(){w=a;v=b;co=vec4(c.rgb*2.,c.a);nn=n;k=int(e+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,nn;in vec4 co;flat in int k;
uniform sampler2D road,forest,flora,signs,hall;uniform highp sampler2DArray mats,norms;
uniform vec3 eye;uniform float time;uniform vec4 cars[8];uniform int carN;out vec4 frag;
${GLSL_LIGHT}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec3 M(int l,vec2 p){vec3 c=texture(mats,vec3(p,float(l))).rgb;return c*c*(.6+.4*c);}
// relief from a normal map, with the tangent frame taken from the picture itself
vec3 relief(int l,vec2 p,vec3 N,float s){vec3 t=texture(norms,vec3(p,float(l))).xyz*2.-1.;vec3 a=dFdx(w),b=dFdy(w);vec2 x=dFdx(p),y=dFdy(p);float d=x.x*y.y-x.y*y.x;if(abs(d)<1e-12)return N;
 vec3 T=normalize((a*y.y-b*x.y)/d),B=normalize((b*x.x-a*y.x)/d);return normalize(N*t.z+(T*t.x+B*t.y)*s);}
void main(){
 vec3 E=eye-w;float d=length(E);E/=d;
 vec3 G=normalize(cross(dFdx(w),dFdy(w)));if(dot(G,E)<0.)G=-G;vec3 N=normalize(nn+vec3(1e-5));if(dot(N,G)<0.)N=-N;
 vec3 al=co.rgb*co.rgb,add_=vec3(0.);float ao=co.a,wet=0.,thin=0.,shine=0.,rough=40.,hz=1.;
 if(k==1){ // the road. v = metres across and along, co.r damp, co.g leaves, co.b width of the marked lanes / 4
  float x=v.x,y=v.y,pw=max(.01,fwidth(x)),u=texture(road,v*.061).r,g=texture(road,v*.79).r,hw=co.b*4.;
  vec3 t=M(2,v*.145);float l=dot(t,vec3(.4));al=mix(vec3(l),t,.6)*vec3(1.04,1.,.94)*1.95*(.72+.5*u);
  al=mix(al,vec3(.095,.093,.09)*(.7+.5*g),.52)*.74;
  float tr=exp(-pow((abs(abs(x)-hw*.46)-.78)/.36,2.));al*=1.-.20*tr;al*=1.-.10*step(.62,vn2(vec2(floor(x/2.4)*7.3,y*.031)))*step(abs(x),hw);
  float wear=.45+.55*smoothstep(.28,.55,g*.6+u*.5),on=co.b>.2?1.:0.;
  float yl=1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123)),wl=1.-smoothstep(.055-pw*.4,.066+pw,abs(abs(x)-hw));
  // round the lighthouse (y is the road's metre): one way, so no yellow in the middle; a long white arrow every 45 m, pointing the way round
  if(y>${A.j}.&&y<${A.k}.){yl=0.;float py=max(fwidth(y),.01),ay=mod(y-${A.j+3}.,45.),hl=7.6,sl=5.;
   float sh=smoothstep(-py,py,ay)*(1.-smoothstep(sl-py,sl+py,ay))*(1.-smoothstep(.15-pw,.15+pw,abs(x)));
   float hd=smoothstep(sl-py,sl+py,ay)*(1.-smoothstep(-pw,pw,abs(x)-.62*(hl-ay)/(hl-sl)))*step(ay,hl);
   wl=max(wl,max(sh,hd)*on);}
  al=mix(al,vec3(.72,.40,.055),yl*on*wear*.9);al=mix(al,vec3(.62,.60,.55),wl*on*wear*.85);
  float dirt=smoothstep(hw+.25,hw+1.5,abs(x)+(u-.5)*1.6);al=mix(al,M(3,v*.21)*1.1,dirt*.85*on);
  float lane=max(hw,3.),edge=smoothstep(lane-1.3,lane+.7,abs(x)),trk=exp(-pow((abs(abs(x)-lane*.46)-.78)/.62,2.)),cov=co.g*mix(.42*(1.-.88*trk)+.12*smoothstep(.5,0.,abs(x)),1.,edge),lm=smoothstep(1.-cov,1.22-cov,vn2(v*vec2(1.1,.42))*.62+vn2(v*vec2(3.4,2.1))*.38+.10);
  vec4 lv=texture(mats,vec3(v*.62,8.));float L=lv.a*lm*smoothstep(75.,25.,d);al=mix(al,lv.rgb*lv.rgb*1.05,L);al=mix(al,vec3(.17,.10,.045),lm*smoothstep(25.,75.,d)*.40);
  float pu=vn2(v*vec2(.30,.11)+7.)*.62+u*.38;wet=smoothstep(.70-.34*co.r,.80-.26*co.r,pu)*step(.02,co.r)*(1.-L);al*=1.-.52*wet*smoothstep(0.,.5,co.r);al*=1.-.22*co.r;
  for(int i=0;i<carN;i++){vec2 q=w.xy-cars[i].xy;vec2 c=vec2(q.x*cars[i].w-q.y*cars[i].z,q.x*cars[i].z+q.y*cars[i].w);ao*=1.-.72*exp(-pow(abs(c.x)/.95,4.)-pow(abs(c.y)/2.15,6.));}
  N=normalize(N+vec3((g-.5)*.10,(u-.5)*.06,0.)*(1.-wet));
 }else if(k==2||k==4){ // leaves: painted cards, lit through from behind
  vec4 q=k==2?texture(forest,v):texture(flora,v);if(q.a<.4)discard;float far=smoothstep(40.,260.,d);
  al=q.rgb*q.rgb*co.rgb*(k==2?1.15:1.);thin=q.r>q.g*1.3&&k==2?0.:1.;N=normalize(mix(N,G,.25));
 }else if(k==3){vec2 p=v;N=relief(0,p,N,d<90.?1.5:0.);float m=texture(road,p*.3).r;al*=M(0,p)*5.2*(.6+.8*m);al=mix(al,vec3(.10,.125,.035)*(.4+m),smoothstep(2.2,0.,co.a<.995?co.a*3.:9.)*.0);}
 else if(k==5){al*=.75+.5*texture(road,v).r;}
 else if(k==6){al=texture(signs,v).rgb;al*=al*co.rgb;shine=.1;}
 else if(k==7){al*=.5;shine=1.;rough=500.;} // glass
 else if(k==8){N=relief(1,v,N,d<90.?1.25:0.);float m=texture(road,v*.37).r,s=texture(road,w.xy*.05+w.z*.07).r;al*=M(1,v)*3.3*(.55+.8*m);
  float ms=smoothstep(.60,.86,s*.6+m*.4+.22*N.z)*.55;al=mix(al,vec3(.085,.115,.032)*(.5+m),ms);}
 else if(k==9){vec3 t=texture(hall,v).rgb;float warm=smoothstep(.16,.42,t.r-t.b)*smoothstep(.38,.62,t.r+t.g*.5-.25);float gl=warm*step(.42,t.g);t=pow(t,vec3(1.7));al=mix(t*vec3(1.25,1.12,1.05)*co.rgb*1.5,vec3(.02,.028,.036),gl);shine=.04+.9*gl;rough=300.;}
 else if(k==10){ // ground. co: r dry grass, g moss and green, b brightness; litter under the trees
  ao=1.;float n=1.-smoothstep(50.,160.,d),u=texture(road,w.xy*.021).r,g=texture(road,w.xy*.31).r;
  vec3 du=M(3,w.xy*.17)*vec3(1.2,.86,.60)*1.0,gr=M(4,w.xy*.15)*vec3(.42,.60,.22),dr=mix(M(4,w.xy*.13),vec3(dot(M(4,w.xy*.13),vec3(.5))),.6)*vec3(.86,.60,.24)*(.42+.5*texture(road,w.xy*.006).r+.7*g*u);float q1=vn2(w.xy*.055),q2=vn2(w.xy*.17+4.),q3=vn2(w.xy*.60);dr=mix(dr,gr*vec3(1.05,.86,.80),smoothstep(.42,.72,q1*.7+q2*.35)*.8);dr*=.66+.55*q3*(.5+q2);dr=mix(dr,M(3,w.xy*.19)*vec3(.62,.46,.32),smoothstep(.66,.80,q2*.7+q3*.3)*.75);{float nr=1.-smoothstep(30.,110.,d),ts=vn2(w.xy*1.9)*.55+vn2(w.xy*4.3)*.45,tr=sin(w.z*3.1+q2*7.+q1*9.);dr*=mix(.92,.50+.95*smoothstep(.28,.72,ts),nr);dr*=1.-.30*smoothstep(.70,.96,tr)*smoothstep(.985,.93,N.z)*smoothstep(.3,.6,q1+q2*.3);}gr=mix(gr,dr,smoothstep(.45,.8,q1)*.35);gr*=.75+.45*q3;
  al=mix(du,gr,clamp(co.g*1.6-.35+(u-.5)*1.7,0.,1.));al=mix(al,dr,clamp(co.r*1.5-.2+(u-.5)*.9,0.,1.));
  vec4 lv=texture(mats,vec3(w.xy*.56,8.));float lc=smoothstep(1.-co.a,1.22-co.a,q2*.45+q3*.55+.12);al=mix(al,lv.rgb*lv.rgb,lv.a*n*lc*.9);al=mix(al,vec3(.17,.10,.045),lc*(1.-n)*.45);
  float st=smoothstep(.80,.62,N.z);vec3 rk=mix(vec3(.13,.105,.07),vec3(.20,.18,.14),texture(road,vec2(w.x+w.y,w.z*3.)*.09).r)*(.35+.9*texture(road,(w.xy+w.zz)*.21).r);al=mix(al,rk,st);
  al*=co.b*(.72+.5*g);N=normalize(N+vec3(g-.5,texture(road,w.yx*.27).r-.5,0.)*.55);
 }else if(k==11){vec3 pk=M(5,v);al*=mix(vec3(dot(pk,vec3(.4))),pk,.26)*4.6*(.7+.6*texture(road,v*.2).r);}
 else if(k==12){al*=M(6,v)*2.2;}
 else if(k==13){ // painted boards: v in metres
  float b=fract(v.y/.16);al*=(.84+.16*smoothstep(0.,.16,b))*(.82+.3*texture(road,v*.23).r);N=normalize(N+vec3(0.,0.,.35*smoothstep(.2,0.,b)));}
 else if(k==14){ // the bay
  vec2 p=w.xy;float t=time;vec3 n=vec3(0.);for(int i=0;i<6;i++){float f=float(i),s=.03*pow(2.15,f);vec2 q=p*s*mat2(.8,.6,-.6,.8)+t*vec2(.13,.08)*(1.+f*.45);n.xy+=(vec2(vn2(q),vn2(q+31.))-.5)*(f<1.5?.45:1.)*(1.-smoothstep(120.*(6.5-f),420.*(6.5-f),d));}
  // the swell of the Pacific, long and from the north-west, under the chop
  float sw1=sin(dot(p,vec2(.55,.83))*.085-t*.95+vn2(p*.004)*3.),sw2=sin(dot(p,vec2(.72,.69))*.14-t*1.3);n.xy+=vec2(.55,.83)*sw1*.16*(1.-smoothstep(300.,1500.,d))+vec2(.72,.69)*sw2*.07*(1.-smoothstep(150.,700.,d));
  N=normalize(vec3(n.xy*.34,1.));float F=.03+.97*pow(1.-max(dot(E,N),0.),5.);vec3 R=reflect(-E,N);R.z=abs(R.z)+.02;
  vec3 deep=vec3(.010,.050,.082)*(1.+.25*smoothstep(.1,.9,co.r));float lane=vn2(p*vec2(.0016,.006));
  vec3 c=deep*(1.+.35*lane)+dySkyCol(R)*F*.9;c+=vec3(3.4,2.6,1.7)*pow(max(dot(R,dySunD),0.),180.)*(.35+1.3*smoothstep(.70,.86,vn2(p*2.1+t*1.3)));
  // kelp: dark beds lying on the water a little way out
  float kp=smoothstep(.25,.5,co.r)*(1.-smoothstep(.85,.97,co.r))*smoothstep(.58,.76,vn2(p*.045)*.55+vn2(p*.27)*.30+vn2(p*1.3)*.15);c=mix(c,vec3(.030,.026,.010)+dySkyCol(R)*F*.35,kp*.6);
  c=dyHaze(c,w,eye);frag=vec4(dyTone(c),1.);return;}
 else if(k==15){ // wooded or grassy hills beyond the detailed ground. co.r dry grass
  vec2 hp=w.xy+vec2(w.z*1.3,-w.z*.9);float a=vn2(hp*.16)*.6+texture(road,hp*.052).r*.6,b=vn2(w.xy*.47+9.),c2=vn2(w.xy*.011);vec3 tr=mix(vec3(.026,.042,.016),vec3(.085,.105,.030),a*b*1.2*(.4+1.2*texture(road,w.xy*.043).r));tr=mix(tr,vec3(.22,.145,.03),smoothstep(.72,.90,vn2(w.xy*.13+3.))*.30);
  tr*=.45+1.25*smoothstep(.25,.75,vn2(hp*.23)*.55+vn2(hp*.61+3.)*.45)*(.7+.6*texture(road,hp*.17).r);float shd=clamp(-dot(N.xy,normalize(dySunD.xy))*3.2+(vn2(w.xy*.017)-.5)*1.3+(N.z-.93)*-4.,0.,1.);
  al=mix(tr,vec3(.26,.170,.060)*(.6+.5*a),smoothstep(.42,.58,co.r+(c2-.5)*.5)*(1.-smoothstep(.35,.75,shd)*.85));N=normalize(N+vec3(a-.5,b-.5,0.)*1.3*(1.-co.r*.8));ao*=.55+.6*a;
 }else if(k==16){shine=.25;rough=80.;} // painted metal
 else if(k==17){ // creek water: v.x across, v.y along
  float f=texture(road,vec2(v.x*.7,v.y*.16-time*.22)).r,f2=texture(road,vec2(v.x*2.1,v.y*.45-time*.5)).r,fo=smoothstep(.62,.95,f*.6+f2*.5+co.r*.35);
  al=mix(vec3(.035,.055,.04),vec3(.8,.84,.82),fo);shine=.9*(1.-fo);rough=220.;N=normalize(N+vec3(f-.5,f2-.5,0.)*.4);}
 else if(k==18){vec2 p=w.xy;float st=step(.5,fract(v.x/5.2));vec3 t=M(4,p*.16);float l=dot(t,vec3(.45));al=mix(t,vec3(.6,1.,.32)*l,.75)*vec3(.92,1.05,.8)*co.rgb*(.84+.22*st)*(.8+.4*texture(road,p*.05).r);
  vec4 lv=texture(mats,vec3(p*.28,8.));al=mix(al,lv.rgb*lv.rgb,lv.a*smoothstep(.52,.30,texture(road,p*.013).r)*smoothstep(80.,30.,d));thin=.25;}
 else if(k==19){frag=vec4(dyTone(mix(al,dyHaze(al,w,eye),smoothstep(.0004,.0018,dyAir.x))),1.);return;} // far things with their own light
 else if(k==20){al*=M(7,v)*2.4;}
 else if(k==21){al*=.4+.9*texture(road,v).r;vec3 l=M(3,v*.6);al*=.5+l*2.4;} // earth and gravel
 else if(k==22){ // the pool: tiles under clear water, light rippling on them. co.r: depth
  vec2 p=w.xy;float t=time;vec3 n=vec3(0.);for(int i=0;i<3;i++){float f=float(i),sc=.9*pow(2.1,f);vec2 q=p*sc*mat2(.8,.6,-.6,.8)+t*vec2(.21,.13)*(1.+f*.4);n.xy+=(vec2(vn2(q),vn2(q+17.))-.5)*.55;}
  N=normalize(vec3(n.xy*.30,1.));float F=.02+.98*pow(1.-max(dot(E,N),0.),5.);vec3 R=reflect(-E,N);R.z=abs(R.z)+.02;
  vec2 g=fract(p/.25);float tile=step(.06,g.x)*step(.06,g.y),ca=pow(abs(sin((p.x+n.x*2.)*5.1+t*.7)*sin((p.y+n.y*2.)*4.3-t*.5)),6.);
  vec3 bot=mix(vec3(.30,.62,.66),vec3(.62,.80,.80),tile)*(1.+.9*ca);vec3 c=bot*exp(-co.r*vec3(1.1,.34,.22))*(dySunC*.30+dyAmb(vec3(0.,0.,1.))*.5)+dySkyCol(R)*F*.8;
  c+=vec3(3.4,2.9,2.3)*pow(max(dot(R,dySunD),0.),260.)*1.6;frag=vec4(dyTone(dyHaze(c,w,eye)),1.);return;}
 else if(k==23){al*=.82+.18*texture(road,v*2.).r;thin=1.;} // cloth in the sun: umbrellas, linen, the sheet; the light comes through it
 else if(k==26){ // the coast's ground. co: r dry grass, g ice plant (on the land) or sand (on the shore), b brightness, a the shore below the cliff
  ao=1.;vec2 p=w.xy;float q1=vn2(p*.055),q2=vn2(p*.17+4.),q3=vn2(p*.6),g=texture(road,p*.31).r,u=texture(road,p*.021).r,nr=1.-smoothstep(30.,120.,d);
  // October grass, gold and straw, greener in the hollows and on the side away from the sun; dark clumps of coyote brush
  vec3 gt=M(4,p*.13);float gl=dot(gt,vec3(.333)),sh=clamp(-dot(N.xy,normalize(dySunD.xy))*2.2,0.,1.);
  vec3 gold=mix(vec3(gl),gt,.35)*vec3(.92,.66,.30)*(.50+.55*g*u+.25*q3)*(.8+.4*co.r);
  vec3 grn=M(4,p*.15)*vec3(.50,.56,.26)*(.8+.4*q2);
  vec3 c1=mix(gold,grn,clamp((1.-co.r)*.9+sh*.35-.15,0.,1.)*.75);
  c1*=mix(.92,.55+.95*smoothstep(.25,.75,vn2(p*1.9)*.55+vn2(p*4.3)*.45),nr);
  float br=smoothstep(.58,.70,vn2(p*.31)*.55+vn2(p*1.07+2.)*.28+sh*.42+(1.-co.r)*.12)*(1.-co.a);
  vec3 bush=vec3(.050,.066,.032)*(.6+.9*vn2(p*2.7))*(.85+.3*q2);c1=mix(c1,bush,br*.92);
  // ice plant: thick mats at the cliff's edge, green going red, now and then a pink flower
  float ip=co.g*(1.-co.a)*smoothstep(.30,.50,vn2(p*.37)*.65+vn2(p*1.6)*.35+co.g*.25);
  vec3 ice=mix(vec3(.030,.062,.016),vec3(.075,.040,.020),smoothstep(.55,.9,vn2(p*2.4+7.)))*(.75+.55*vn2(p*6.3));ice=mix(ice,vec3(.45,.14,.30),smoothstep(.88,.93,vn2(p*8.7))*smoothstep(.6,.75,vn2(p*.9))*.6);
  c1=mix(c1,ice,ip);
  c1=mix(c1,M(3,p*.21)*vec3(.95,.80,.62)*(.6+.6*g),smoothstep(.22,.06,co.r)*(1.-co.a));
  // the shore: sand in the coves, a rock shelf between them; wet and dark where the sea reaches
  vec3 sd=vec3(.215,.175,.125)*(.82+.22*texture(road,p*.11).r+.14*texture(road,p*.73).r);
  vec3 shelf=mix(vec3(.045,.042,.038),vec3(.085,.075,.062),texture(road,p*.23).r)*(.7+.5*q3);
  vec3 c2=mix(shelf,sd,smoothstep(.35,.65,co.g));
  // the cliffs: layers of sandstone and mudstone, runnels down them, dark and wet at the foot
  float st=smoothstep(.84,.50,N.z);
  // the beds dip gently and pinch out; some are hard and stand out as ledges, the soft ones between are runnelled
  float zz=w.z+(p.x*.011-p.y*.007)+(vn2(p*.03)-.5)*3.+(vn2(p*.19)-.5)*.5,bands=vn2(vec2(zz*.9,(p.x+p.y)*.004))*.65+(sin(zz*1.7)*.5+.5)*.35,thin2=sin(zz*7.3+vn2(p*.35)*2.5)*.5+.5;
  float hard=smoothstep(.55,.85,vn2(vec2(zz*1.3,(p.x-p.y)*.01+4.)));
  vec3 rk=mix(vec3(.080,.072,.064),vec3(.150,.118,.080),smoothstep(.2,.8,bands));rk=mix(rk,vec3(.15,.095,.050),smoothstep(.6,.9,vn2(vec2(zz*.45,(p.x+p.y)*.012)))*.6);rk=mix(rk,vec3(.17,.155,.135),hard*.45);
  float run=vn2(vec2((p.x-p.y)*.55+(p.x+p.y)*.2,zz*.12))*.6+vn2(vec2((p.x-p.y)*1.9,zz*.4))*.4;
  rk*=(.84+.24*thin2*(1.-hard))*(.75+.45*texture(road,vec2(p.x+p.y,zz*3.)*.07).r)*(.70+.5*run);
  rk=mix(rk,vec3(.22,.21,.20),smoothstep(.80,.93,vn2(vec2((p.x-p.y)*2.3,zz*.08)))*smoothstep(3.,8.,w.z)*.35);
  float lip=smoothstep(.95,.80,N.z)*smoothstep(.60,.80,N.z);rk=mix(rk,vec3(.12,.08,.045)*(.7+.6*g),lip*.5*(1.-co.a));
  vec3 land=mix(c1,c2,co.a);al=mix(land,rk,st);
  N=normalize(N+vec3(0.,0.,((thin2-.5)*.5+hard*.6-.2)*st)+vec3(g-.5,texture(road,p.yx*.27).r-.5,0.)*(.45-.25*st));
  // at the sea's edge: the wet band, the swash running up the sand and back, weed on the rocks
  float wz=w.z,sw=.22+.30*pow(max(sin(time*.66+p.x*.004+p.y*.003),0.),3.)+.12*sin(time*.31+p.y*.01);
  float wet=smoothstep(.85,.35,wz)*co.a;al*=1.-.55*wet;al=mix(al,al*vec3(.55,.75,.45),smoothstep(1.3,.6,wz)*smoothstep(.2,.6,wz)*(1.-smoothstep(.35,.65,co.g))*co.a*.8);
  float film=smoothstep(sw+.03,sw-.05,wz)*co.a;shine=film*.38+wet*.10;rough=film>.5?260.:60.;
  float lace=smoothstep(.30,0.,abs(wz-sw))*smoothstep(.50,.80,texture(road,p*.35+time*.02).r);al=mix(al,vec3(.50,.52,.52),lace*co.a*.42);
  al*=co.b*(.80+.36*g);
 }
 else if(k==24){vec2 p=w.xy;float a=texture(road,p*.11).r,b=texture(road,p*.73).r,r2=vn2(p*vec2(.9,2.6)+vn2(p*.2)*3.);al*=vec3(1.08,.98,.82)*(.80+.25*a+.18*b)*(.94+.12*r2);N=normalize(N+vec3(b-.5,a-.5,0.)*.12);} // sand
 float nl=max(dot(N,dySunD),0.),vis=k==15?1.:dySun(w,k==2||k==4?dySunD:G,nl);
 vec3 c;
 if(thin>.5){float bk=max(-dot(N,dySunD),0.),look=pow(max(dot(-E,dySunD),0.),3.);
  c=al*(dySunC*vis*(.22+.55*nl+.30*bk)+dyAmb(vec3(N.xy*.6,.55))*ao)+al*al*dySunC*vis*(look*1.1+bk*.35);}
 else c=al*(dySunC*nl*vis+dyAmb(N)*ao);
 if(wet>0.||shine>0.){vec3 R=reflect(-E,N);float F=.04+.96*pow(1.-max(dot(E,N),0.),5.);vec3 ev=dyEnv(R);float H=max(dot(R,dySunD),0.);
  c+=wet*(ev*F*.85+dySunC*vis*(pow(H,90.)*1.1));c+=shine*(ev*(F+.05)+dySunC*vis*pow(H,rough)*1.4);}
 frag=vec4(dyTone(dyHaze(c+add_,w,eye)),1.);}`);
// light in the air: shafts, mist, spray. Drawn last, added to or laid over the picture
const airPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=4) in float e;uniform mat4 vp;out vec2 v;out vec3 w;out vec4 co;flat out int k;
void main(){w=a;v=b;co=c;k=int(e+.5);gl_Position=vp*vec4(a,1.);}`,`in vec2 v;in vec3 w;in vec4 co;flat in int k;uniform sampler2D road;uniform vec3 eye;uniform float time;out vec4 frag;
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){float d=length(w-eye),n=texture(road,vec2(w.x+w.y,w.z*1.4)*.013+vec2(time*.003,-time*.002)).r,m=texture(road,vec2(w.x-w.y,w.z*2.)*.031-vec2(time*.006,0.)).r,a;
 if(k==3){ // surf: v.x metres out from the water's edge, v.y along the shore; co.r how rocky. Sets of waves come in, break and run up
  float x=v.x,y=v.y,t=time,f=0.,lace=texture(road,w.xy*.075+vec2(t*.012,0.)).r*.55+texture(road,w.xy*.29-vec2(0.,t*.03)).r*.45,rk=co.r;
  for(int i=0;i<3;i++){float fi=float(i),q=fract(t/11.+fi/3.+.22*sin(y*.011+fi*2.1)+y*.0007),xc=40.*(1.-q)-2.5,brk=smoothstep(17.+10.*rk,7.,xc)*smoothstep(-2.,1.,xc);
   float crest=exp(-pow((x-xc)/(.7+1.2*brk),2.)),trail=step(xc,x)*exp(-(x-xc)/(2.5+7.*q));
   float sect=smoothstep(.30,.70,vn2(vec2(y*.035+fi*7.,q*3.)));f+=brk*(crest*(.45+.65*sect)+trail*.75*smoothstep(.30,.62,lace+.25*(1.-q))*(.5+.5*sect));}
  f+=smoothstep(5.+4.*rk,0.,x)*smoothstep(-2.5,.3,x)*smoothstep(.34,.62,lace)*(.55+.4*rk);
  f*=smoothstep(42.,30.,x);
  a=clamp(f,0.,1.)*smoothstep(2600.,250.,d)*(.55+.45*smoothstep(.25,.75,lace));float tq=smoothstep(26.,2.,x)*smoothstep(-1.,2.,x)*.10*smoothstep(1800.,200.,d);frag=vec4((vec3(.80,.84,.85)*a+vec3(.02,.16,.15)*tq*(1.-a))*co.a,a*co.a);return;}
 if(k==4){ // fog lying against the cliffs: v.x along, v.y up; drifts slowly along the coast
  float n1=texture(road,vec2((w.x+w.y)*.005+time*.0035,w.z*.025)).r,n2=texture(road,vec2((w.x-w.y)*.014-time*.006,w.z*.06+.3)).r;
  float prof=smoothstep(0.,.3,v.y)*smoothstep(1.,.35,v.y)*smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x);
  vec3 Nf=normalize(cross(dFdx(w),dFdy(w)));float face=smoothstep(.08,.45,abs(dot(Nf,normalize(w-eye))));
  a=face*prof*smoothstep(.40,1.0,n1*.7+n2*.5+.3*(1.-v.y))*smoothstep(30.,110.,d)*smoothstep(5000.,1200.,d);frag=vec4(vec3(.60,.60,.59)*a*co.a,a*co.a);return;}
 if(k==1){a=exp(-pow(v.x*2.1,2.))*smoothstep(0.,.25,v.y)*smoothstep(1.,.72,v.y)*(.45+.9*m)*smoothstep(2.,16.,d)*smoothstep(260.,120.,d);}
 else a=smoothstep(0.,.42,v.x)*smoothstep(1.,.58,v.x)*smoothstep(0.,.3,v.y)*smoothstep(1.,.25,v.y)*smoothstep(.62,1.25,n+m)*smoothstep(5.,30.,d);
 frag=vec4(co.rgb*2.*a*co.a,a*co.a);}`);
// leaves coming down round the car
const leafPr=program(`uniform mat4 vp;uniform vec3 eye,ru,rt;uniform float time,amount;out vec2 v;out float sh;
float h(float n){return fract(sin(n*91.17)*43758.5453);}
void main(){float i=float(gl_VertexID/6);int j=gl_VertexID%6;vec2 c=j==0||j==3?vec2(0.):j==1?vec2(1.,0.):j==2||j==4?vec2(1.):vec2(0.,1.);
 vec3 B=vec3(46.,46.,15.),p=vec3(h(i),h(i+200.),h(i+400.))*B;p.z-=time*(.7+.6*h(i+9.));p.xy+=vec2(sin(time*(.8+h(i+5.))+i),cos(time*(.7+h(i+6.))+i*2.))*.9;
 vec3 o=eye+vec3(0.,0.,3.5)-B*.5;p=o+mod(p-o,B);float a=time*(1.5+3.*h(i+3.))+i;vec3 X=ru*cos(a)+rt*sin(a),Y=normalize(cross(X,vec3(sin(a*.7),cos(a*.7),.4)));
 if(h(i+77.)>amount){gl_Position=vec4(2.,2.,2.,1.);return;}
 v=(vec2(1.,3.)+vec2(h(i+1.)*2.,h(i+2.)*2.)+c)*.125;v=vec2(h(i+1.)*.8,h(i+2.)*.8)+c*.052;sh=.6+.5*h(i+8.);if(length(p-eye)<2.2){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=vp*vec4(p+(X*(c.x-.5)+Y*(c.y-.5))*.095,1.);}`,`in vec2 v;in float sh;uniform highp sampler2DArray mats;out vec4 frag;void main(){vec4 q=texture(mats,vec3(v,8.));if(q.a<.5)discard;frag=vec4(min(q.rgb*1.5*sh,1.),1.);}`);

// leaves whirled up behind the cars: each has a short life, from the road behind the car up, round and down
const wakePr=program(`uniform mat4 vp,m;uniform vec3 eye,ru,rt;uniform float time,amount,v0;out vec2 v;out float sh;float h(float n){return fract(sin(n*91.17)*43758.5453);}
void main(){float i=float(gl_VertexID/6);int j=gl_VertexID%6;vec2 c=j==0||j==3?vec2(0.):j==1?vec2(1.,0.):j==2||j==4?vec2(1.):vec2(0.,1.);
 float T=time*(.9+.5*h(i+3.))+h(i)*7.,k=floor(T),a=T-k,z=i+k*.37;float amt=h(z+5.);vec3 p=vec3((h(z+1.)-.5)*2.+sin(a*5.+i)*.35*a,-2.1-a*v0*(.22+.3*h(z+2.)),.06+sin(a*3.14)*(.25+1.1*h(z+4.)*h(z+6.)));
 if(amt>amount){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 P=(m*vec4(p,1.)).xyz;float q=time*(5.+6.*h(i+8.))+i;vec3 X=ru*cos(q)+rt*sin(q),Y=normalize(cross(X,vec3(sin(q*.7),cos(q*.7),.4)));
 v=vec2(h(i+1.)*.8,h(i+2.)*.8)+c*.052;sh=.6+.5*h(i+8.);gl_Position=vp*vec4(P+(X*(c.x-.5)+Y*(c.y-.5))*.095,1.);}`,`in vec2 v;in float sh;uniform highp sampler2DArray mats;out vec4 frag;void main(){vec4 q=texture(mats,vec3(v,8.));if(q.a<.5)discard;frag=vec4(min(q.rgb*1.4*sh,1.),1.);}`);
let wakeS=0,wakeT=0,wakeV=0;
function wake(t,me,s,x){const dt=t-wakeT;if(dt>0&&dt<.2)wakeV+=((s-wakeS)/dt-wakeV)*.1;else if(dt)wakeV=30;wakeS=s;wakeT=t;
 const L=[[me,wakeV,s,x],...fleetList.filter(e=>e.d<70&&e.k!=='traffic').map(e=>[e.M,40,e.s,0])];let u=0;gl.disable(gl.CULL_FACE);
 for(const [M,v,q,X] of L){const p=at(q,X),am=clamp((litter(q)*.8+drift(p[0],p[1]))*sm(9,24,v));if(am<.03)continue;if(!u){u=use(wakePr);bindArrays(u);gl.uniform3fv(u.ru,right);gl.uniform3fv(u.rt,topV);gl.uniform1f(u.time,t);gl.bindVertexArray(null)}
  gl.uniformMatrix4fv(u.m,false,M);gl.uniform1f(u.v0,v);gl.uniform1f(u.amount,am);gl.drawArrays(gl.TRIANGLES,0,6*46)}}

// ===== sky: deep above, pale and warm low down, thin high cloud, the sun itself =====
const skyPr=program(full,`in vec2 uv;uniform sampler2D road;uniform vec3 f,r,t;uniform float time;out vec4 frag;
${GLSL_LIGHT}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);vec3 c=dySkyCol(d);float g=max(dot(d,dySunD),0.),z=max(d.z,0.);
 c=mix(c,vec3(.92,.78,.60),exp(-z*13.)*(.30+.45*g*g));
 // the marine layer: a low bank of fog lying out on the sea, its top uneven, brightest towards the sun
 {float az=atan(d.x,d.y),top=.007+.010*vn(vec2(az*5.,1.))+.005*vn(vec2(az*21.,3.)),fb=smoothstep(top+.007,top-.003,d.z),sd=max(dot(normalize(d.xy+1e-4),normalize(dySunD.xy)),0.);
  c=mix(c,vec3(.86,.86,.86)+vec3(.30,.22,.12)*pow(sd,6.),fb*(.35+.35*sd));}
 if(d.z>.015){vec2 p=d.xy/(z+.14)*.95+vec2(time*.0025,0.);float n=fb(p*vec2(1.15,1.5)),m=fb(p*vec2(1.15,1.5)+dySunD.xy*.22),cl=smoothstep(.515,.70,n+.10*(vn(p*.33+5.)-.5))*smoothstep(.02,.12,d.z),lit=clamp(.62+(n-m)*3.4,0.,1.);
  c=mix(c,mix(vec3(.46,.56,.72),vec3(1.55,1.42,1.24),lit)*(1.+.6*pow(g,12.)),cl*.82);}
 c+=vec3(4.,3.4,2.5)*smoothstep(.99955,.99985,g)+vec3(1.,.78,.5)*(.8*pow(g,600.)+.25*pow(g,90.));frag=vec4(dyTone(c/max(dyAir.w,1.)),1.);}`);
function daySky(){
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);const u=use(skyPr,['road']);gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform1f(u.time,envT);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)}

// ===== the pictures of the materials, moved from the kit's single textures into two arrays =====
function matArrays(){
 const arr=(names,n)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.RGBA8,1024,1024,n);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  names.forEach((k,i)=>{const s=textures[k];gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,s,0);gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,0,0,1024,1024);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);gl.deleteTexture(s);delete textures[k]});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
 ARR.mats=arr(MATS.map(k=>k==='litter'?k:'m_'+k),MATS.length);ARR.norms=arr(MATS.slice(0,NMAP).map(k=>'n_'+k),NMAP)}
const ARR={};
function bindArrays(u){for(const [n,i] of [['mats',10],['norms',11]])if(u[n]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,ARR[n]);gl.uniform1i(u[n],i)}gl.activeTexture(gl.TEXTURE0)}

// ===== frame =====
let chunks=[],sceneInfo,curS=0,envT=0,drawnQuads=0;const beacons=[];
function visible(){
 const out=[];for(const c of chunks){if(curS<c.from||curS>c.to||c.hide&&c.hide())continue;
  const e=sub(c.c,eye),z=dot(e,fwd),r=c.rad,D=hypot(...e);if(D-r>c.far||z<-r)continue;
  const x=abs(dot(e,right)),y=abs(dot(e,topV)),tx=16/9/focus,ty=1/focus;if(x-z*tx>r*sqrt(1+tx*tx)||y-z*ty>r*sqrt(1+ty*ty))continue;c.z=D-r;out.push(c)}
 return out.sort((a,b)=>a.z-b.z)}
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 curS=s;envT=t;drawnQuads=0;if(!smNear){smNear=shadowMap(2048,21,230,60);smFar=shadowMap(2048,105,330,150)}
 dayAir=airOf(s);dayWood=woodOf(s);
 const f=unit([fwd[0],fwd[1],0]),me=surface(s,x,yaw),g=add(eye,mul(f,15));g[2]=me[14]+.5;aim(smNear,g);const g2=add(eye,mul(f,84));g2[2]=height(s+78);aim(smFar,g2);
 shadowPass(smNear,{me},t);shadowPass(smFar,null,t);
 gl.viewport(0,0,scene.width,scene.height);daySky();
 const list=visible();let u=use(envPr,TEX);DAYLIGHT.bind(u);bindArrays(u);gl.uniform1f(u.time,t);
 const C=[[me[12],me[13],sin(heading(s)+yaw),cos(heading(s)+yaw)],...fleetList.filter(e=>e.d<80).map(e=>[e.M[12],e.M[13],e.M[4],e.M[5]])].slice(0,8);gl.uniform4fv(u['cars[0]'],new Float32Array(C.flat()));gl.uniform1i(u.carN,C.length);
 for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n);drawnQuads+=c.n/6}
 drawPeople(t);wake(t,me,s,x);
 const la=leavesAt(s);if(la>0){u=use(leafPr);bindArrays(u);gl.uniform3fv(u.ru,right);gl.uniform3fv(u.rt,topV);gl.uniform1f(u.time,t);gl.uniform1f(u.amount,la);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,6*150)}
 u=use(airPr,['road']);gl.uniform1f(u.time,t);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);
 for(const c of list.reverse())if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
}
