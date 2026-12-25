// ---------- AQUARIUS (from ../regents/day.js, with ../taurus/day.js's pieces that move): daylight. Geometry kit, sun and shadows, materials, sky, and the light on the cars ----------
let seed=1014;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// where the sun stands: compass heading in radians (0 = +y, clockwise) and height. Half past two on an October Sunday: south-west, high enough for short shadows
const SUNH=-2.6,SUNE=.68,SUND=[sin(SUNH)*cos(SUNE),cos(SUNH)*cos(SUNE),sin(SUNE)];
// materials of the array textures, in layer order; the first NMAP of them have a relief map
const MATS=['bark','block','asph','duff','grass','plank','shing','brick','litter'],NMAP=2;

// LIT(w, c): while set (garage.js, inside the shop), the colour and in alpha the light of each corner of an indoor surface, from where it is: pools under the lamps
let LIT=null;
// ===== the kit: every surface is written as quads with a colour (0 to 2, linear-ish), a material number and a normal =====
const K=(()=>{
 let F=new Float32Array(7*6*8192),n=0,opt={};let B=new Uint8Array(F.buffer),Q=new Int8Array(F.buffer);const raw=[];
 const c8=v=>v<0?0:v>2?255:v*127.5;
 function vert(w,u,v,c,k,N){if(LIT&&k>=22&&k<=27&&k!==25&&k!==26)c=LIT(w,c);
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
uniform highp sampler2DShadow dyNear,dyFar;uniform highp mat4 dyM1,dyM2;uniform vec4 dyAir,dyWood,dySea;
const vec3 dySunD=vec3(${SUND.map(v=>v.toFixed(5))}),dySunC=vec3(3.35,2.70,1.98),dySky=vec3(.36,.58,1.06),dyGnd=vec3(.40,.32,.21);
float dyTap(highp sampler2DShadow m,vec3 p,float r){return (texture(m,p+vec3(-r,-.4*r,0.))+texture(m,p+vec3(.4*r,-r,0.))+texture(m,p+vec3(r,.4*r,0.))+texture(m,p+vec3(-.4*r,r,0.))+texture(m,p))*.2;}
// how much sun reaches a point: sharp close to the car, soft further on, an average of the wood beyond the maps
float dySun(vec3 w,vec3 n,float nl){
 vec3 o=w+n*(.035+.05*(1.-nl)),a=(dyM1*vec4(o,1.)).xyz,b=(dyM2*vec4(w+n*(.12+.10*(1.-nl)),1.)).xyz;
 vec2 e=abs(a.xy-.5),f=abs(b.xy-.5);float i=smoothstep(.498,.44,max(e.x,e.y)),j=smoothstep(.498,.42,max(f.x,f.y)),v=dyWood.y;
 if(j>0.)v=mix(v,dyTap(dyFar,b,.0007),j);if(i>0.)v=mix(v,dyTap(dyNear,a,.0007),i);return v;}
vec3 dyAmb(vec3 n){float z=n.z*.5+.5;return mix(dyGnd,dySky,z*z*(3.-2.*z))*dyWood.z;}
vec3 dySkyCol(vec3 d){float z=max(d.z,0.),g=max(dot(d,dySunD),0.);
 vec3 c=mix(vec3(.34,.56,.90),vec3(.018,.095,.40),1.-exp(-z*3.6));
 return c*1.05+vec3(1.,.74,.44)*(.40*pow(g,5.)+.75*pow(g,42.))*(1.-.45*z);}
// what a polished surface sees: sky above, the dark edge of the trees at the side, ground below
vec3 dyEnv(vec3 r){float edge=dyWood.x*(.50+.10*sin(atan(r.x,r.y)*23.)+.05*sin(atan(r.x,r.y)*61.));
 vec3 c=dySkyCol(r),t=vec3(.030,.044,.020)+.035*dyWood.y;c=mix(t,c,smoothstep(edge-.03,edge+.07,r.z+.06));return mix(c,vec3(.085,.072,.05),smoothstep(.02,-.05,r.z));}
vec3 dyHaze(vec3 c,vec3 w,vec3 e){vec3 v=w-e;float d=length(v);v/=d;float g=max(dot(v,dySunD),0.);
 vec3 h=mix(vec3(.36,.54,.82),vec3(1.15,.86,.56),.06+.74*pow(g,3.))*dyAir.y;float k=1.-exp(-pow(d*dyAir.x,1.25));return mix(c,h,k*dyAir.z);}
vec3 dyTone(vec3 c){c*=.80*max(dyAir.w,1.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,1.13),0.,1.);}
`;
// The kit's vehicle shader lights the cars from the sun, sky and air declared here (see CARMAT in racekit/engine.js)
const DAYLIGHT={top:'#0b2a5c60',vignette:'#04060a42',glsl:GLSL_LIGHT+`
// cars-shade: the cars' own light (dayCar) is now the kit's one car material, carSurface() in racekit/engine.js, lit by this file's dySun/dyEnv/dyAmb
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
 if(u.dyAir)gl.uniform4f(u.dyAir,...dayAir);if(u.dyWood)gl.uniform4f(u.dyWood,...dayWood);if(u.dySea){const h=heading(A.end)+SEASUN[0],e=SEASUN[1];gl.uniform4f(u.dySea,daySea,sin(h)*cos(e),cos(h)*cos(e),sin(e))}gl.activeTexture(gl.TEXTURE0)}};
let dayAir=[.0016,1,.9,1],dayWood=[0,.8,1,0],daySea=0;   // daySea: unused here (Saturday's page fades its bay into the next page's sea)
// the sun of that page where its road begins (its SUNH and SUNE: the road there runs to heading 0), turned to lie the same way from this road's end
const SEASUN=[-2.45,.74];

// ===== shadow maps: one for the cars and the road close by, one for the trees of the next two hundred metres =====
let smNear,smFar;
function shadowMap(size,half,back,ahead){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {t,fb,size,half,back,ahead,m:I,p:I}}
const LF=mul(SUND,-1),LR=unit(cross(LF,up)),LT=cross(LR,LF);
function aim(S,c){const px=2*S.half/S.size,a=round(dot(c,LR)/px)*px,b=round(dot(c,LT)/px)*px,d=dot(c,LF),h=S.half,L=S.back+S.ahead;S.a=a;S.b=b;S.d=d;
 const row=(v,k,o)=>[v[0]*k,v[1]*k,v[2]*k,o],X=row(LR,1/h,-a/h),Y=row(LT,1/h,-b/h),Z=row(LF,2/L,(-d+S.back)*2/L-1),W=[0,0,0,1],mat=R=>{const m=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)m.push(R[i][j]);return m};
 S.p=mat([X,Y,Z,W]);S.m=mat([X.map((v,i)=>v*.5+W[i]*.5),Y.map((v,i)=>v*.5+W[i]*.5),Z.map((v,i)=>v*.5+W[i]*.5),W])}
const CUT=`uniform sampler2D forest,flora,oak;void main(){if(k==2&&texture(forest,v).a<.4||k==4&&texture(flora,v).a<.4||k==28&&texture(oak,v).a<.5)discard;}`;
const depPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=4) in float e;uniform mat4 p,mdl;out vec2 v;flat out int k;void main(){v=b;k=int(e+.5);gl_Position=p*(mdl*vec4(a,1.));}`,`in vec2 v;flat in int k;`+CUT);
const depCar=program(`layout(location=0) in vec3 a;uniform mat4 p,m;void main(){gl_Position=p*(m*vec4(a/9000.,1.));}`,`void main(){}`);
function shadowPass(S,cars,t){
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.fb);gl.viewport(0,0,S.size,S.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,5);
 let u=use(depPr,['forest','flora','oak']);gl.uniformMatrix4fv(u.p,false,S.p);gl.uniformMatrix4fv(u.mdl,false,I);
 for(const c of chunks){if(c.blend||c.flat||curS<c.from||curS>c.to||c.hide&&c.hide())continue;const r=c.rad,z=dot(c.c,LF)-S.d;if(abs(dot(c.c,LR)-S.a)>S.half+r||abs(dot(c.c,LT)-S.b)>S.half+r||z<-S.back-r||z>S.ahead+r)continue;gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 if(cars){u=use(depCar);gl.uniformMatrix4fv(u.p,false,S.p);
  const solid=(M,o)=>{gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,o.t,gl.UNSIGNED_SHORT,0)};
  const rig=(M,st)=>{const X=[];for(const i of RIGS[0]){const o=pts[i];let a=o.rest;if(i===0)a=M;const m=X[i]=o.p<0?a:mm(X[o.p],a);if(o.s)solid(m,o.s);if(o.g)solid(m,o.g)}};
  if(cars.me&&ROUTE.player!=='bike')rig(cars.me);
  for(const e of fleetList.concat(parkedInView())){if(e.d>90||e.me)continue;if(e.m.parts){const X=[];e.m.parts.forEach((o,i)=>{const m=X[i]=o.p<0?mm(e.M,o.m):mm(X[o.p],o.m);if(o.s)solid(m,o.s);if(o.g)solid(m,o.g)})}else if(e.m.rig===0)rig(e.M);else if(e.m.stat){gl.uniformMatrix4fv(u.m,false,e.M);gl.bindVertexArray(e.m.stat.vao);gl.drawElements(gl.TRIANGLES,e.m.stat.n,gl.UNSIGNED_INT,0)}}}
 pieces(S);u=use(depPr,['forest','flora','oak']);gl.uniformMatrix4fv(u.p,false,S.p);gl.uniformMatrix4fv(u.mdl,false,I);
 drawPeople(t,S);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

// ===== materials =====
const TEX=['road','forest','flora','signs','shop','oak'];
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=3) in vec3 n;layout(location=4) in float e;
uniform mat4 vp,mdl;uniform float time;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;
void main(){vec4 P=mdl*vec4(a,1.);w=P.xyz;v=b;co=vec4(c.rgb*2.,c.a);nn=mat3(mdl)*n;k=int(e+.5);vec3 p=P.xyz;if(k==2||k==4||k==28){float t=k==4?fract(b.x*4.):k==2?1.-fract(b.y):.6,f=dot(p.xy,vec2(.071,.093)),g=.55+.45*sin(time*.21+p.x*.004+p.y*.003);p.xy+=vec2(sin(time*1.27+f)+.4*sin(time*2.9+f*1.7),cos(time*1.05+f*.8))*.16*t*g;p.xy+=vec2(sin(time*6.3+dot(p,vec3(1.3,1.7,2.1))),cos(time*5.7+dot(p,vec3(2.3,.7,1.1))))*.025*t;}gl_Position=vp*vec4(p,1.);}`,`
in vec2 v;in vec3 w,nn;in vec4 co;flat in int k;
uniform sampler2D road,forest,flora,signs,shop,oak;uniform highp sampler2DArray mats,norms;
uniform vec3 eye;uniform float time;uniform vec4 cars[8];uniform int carN;out vec4 frag;
${GLSL_LIGHT}${COVER}float cv=1.;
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
  al=mix(al,vec3(.125,.122,.118)*(.7+.5*g),.45);
  float tr=exp(-pow((abs(abs(x)-hw*.46)-.78)/.36,2.));al*=1.-.20*tr;al*=1.-.10*step(.62,vn2(vec2(floor(x/2.4)*7.3,y*.031)))*step(abs(x),hw);
  // visual-sat-sun: the Boatyards' lane (land.js lanes gives co.b a small value there, vss-yard.js): old, patched, oily asphalt; tyre-dark tracks,
  // crack sealer, sand drifted in at the edges, a faded yellow working line and the drains. Looks only: the line, width and grip are the road's.
  float by=co.b<.2?clamp(co.b*10.,0.,1.):0.;
  if(by>.01){vec2 gq=vec2((x+40.)/2.9,(y+3.)/6.7),cl=floor(gq),fc=fract(gq);float pr=vn2(cl*vec2(3.1,1.7)+.5),pt=step(.6,pr);
   float ex=min(fc.x-.07,.93-fc.x)*2.9,ey=min(fc.y-.09,.91-fc.y)*6.7,pe=min(ex,ey),pin=pt*step(0.,pe);
   vec3 b0=al*(.60+.30*u);b0=mix(b0,vec3(.066,.064,.061)*(.80+.40*g),pin*.86);b0=mix(b0,vec3(.032,.031,.03),pt*(1.-smoothstep(.0,.07+pw,abs(pe)))*.8);
   float c1=abs(vn2(v*vec2(.62,.3)+3.)-.5),ck=(1.-smoothstep(.007,.022+pw*.6,c1))*step(.52,vn2(v*.11+9.))*(1.-pin);b0=mix(b0,vec3(.03),ck*.75);
   float tt=exp(-pow((abs(abs(x)-2.15)-.82)/.3,2.));b0*=1.-.24*tt*(.6+.4*u);
   float oil=smoothstep(.60,.80,vn2(v*vec2(.9,.32)+21.)*.7+u*.3)*exp(-pow((abs(x)-2.15)/.75,2.)),ol2=smoothstep(.80,.93,vn2(v*.47+5.));b0*=1.-.55*max(oil,ol2*.8);
   float sd=smoothstep(5.3,7.1,abs(x)+(u-.5)*1.3+(g-.5)*.6);b0=mix(b0,M(3,v*.21)*1.12,sd*.78);
   float fy=(1.-smoothstep(.055-pw*.4,.07+pw,abs(abs(x)-5.7)))*(.30+.70*smoothstep(.3,.6,g*.6+u*.5));b0=mix(b0,vec3(.64,.46,.10),fy*.62*(1.-sd*.7));
   float dr=step(abs(abs(x)-6.62),.28)*step(abs(mod(y,37.)-18.5),.42);b0=mix(b0,vec3(.045)*(.5+.9*step(.45,fract(y*7.))),dr);
   al=mix(al,b0,by);}
  float wear=.45+.55*smoothstep(.28,.55,g*.6+u*.5),on=co.b>.2?1.:0.;
  float yl=1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123)),wl=1.-smoothstep(.055-pw*.4,.066+pw,abs(abs(x)-hw));
  al=mix(al,vec3(.72,.40,.055),yl*on*wear*.9);al=mix(al,vec3(.62,.60,.55),wl*on*wear*.85);
  float dirt=smoothstep(hw+.25,hw+1.5,abs(x)+(u-.5)*1.6);al=mix(al,M(3,v*.21)*1.1,dirt*.85*on);
  float lane=max(hw,3.),edge=smoothstep(lane-1.3,lane+.7,abs(x)),trk=exp(-pow((abs(abs(x)-lane*.46)-.78)/.62,2.)),cov=co.g*mix(.42*(1.-.88*trk)+.12*smoothstep(.5,0.,abs(x)),1.,edge),lm=smoothstep(1.-cov,1.22-cov,vn2(v*vec2(1.1,.42))*.62+vn2(v*vec2(3.4,2.1))*.38+.10);
  vec4 lv=texture(mats,vec3(v*.62,8.));float L=lv.a*lm*smoothstep(75.,25.,d);al=mix(al,lv.rgb*lv.rgb*1.05,L);al=mix(al,vec3(.17,.10,.045),lm*smoothstep(25.,75.,d)*.40);
  float pu=vn2(v*vec2(.30,.11)+7.)*.62+u*.38;wet=smoothstep(.70-.34*co.r,.80-.26*co.r,pu)*step(.02,co.r)*(1.-L);al*=1.-.52*wet*smoothstep(0.,.5,co.r);al*=1.-.22*co.r;
  for(int i=0;i<carN;i++){vec2 q=w.xy-cars[i].xy;vec2 c=vec2(q.x*cars[i].w-q.y*cars[i].z,q.x*cars[i].z+q.y*cars[i].w);ao*=1.-.72*exp(-pow(abs(c.x)/.95,4.)-pow(abs(c.y)/2.15,6.));}
  N=normalize(N+vec3((g-.5)*.10,(u-.5)*.06,0.)*(1.-wet));
 }else if(k==2||k==4){ // leaves: painted cards, lit through from behind
  vec4 q=k==2?texture(forest,v):texture(flora,v);cv=cover(q.a,.4);if(cv<.02)discard;float far=smoothstep(40.,260.,d);
  al=q.rgb*q.rgb*co.rgb*(k==2?1.15:1.);thin=q.r>q.g*1.3&&k==2?0.:1.;N=normalize(mix(N,G,.25));
 }else if(k==3){ // bark. co.a<.995 marks a redwood's bole: v.y = -height/3.4, fibres, a black fire scar at the foot, moss low down
  vec2 p=v;N=relief(0,p,N,d<90.?1.9:0.);float m=texture(road,p*.3).r,fib=vn2(vec2(p.x*15.,p.y*1.2))*.6+vn2(vec2(p.x*37.,p.y*2.9))*.4;
  al*=M(0,p)*4.6*(.55+.8*m)*mix(1.,.55+.75*fib,smoothstep(60.,8.,d));
  if(co.a<.995){float hg=-p.y*3.4,sc=step(.5,vn2(vec2(p.x*1.3+w.x*.7,w.y*.7)));al*=vec3(.96,.80,.70);
   float ch=smoothstep(4.5+3.*vn2(vec2(p.x*2.1,1.)),1.,hg)*sc;al=mix(al,vec3(.020,.017,.015)*(.6+.8*fib),ch*.92);
   al=mix(al,vec3(.075,.10,.03)*(.5+fib),smoothstep(2.4,-.5,hg)*(1.-ch)*.55);ao*=.5+.5*smoothstep(-.5,7.,hg);}}
 else if(k==5){al*=.75+.5*texture(road,v).r;}
 else if(k==6){al=texture(signs,v).rgb;al*=al*co.rgb;shine=.1;}
 else if(k==7){al*=.5;shine=1.;rough=500.;} // glass
 else if(k==8){N=relief(1,v,N,d<90.?1.25:0.);float m=texture(road,v*.37).r,s=texture(road,w.xy*.05+w.z*.07).r;al*=M(1,v)*3.3*(.55+.8*m);
  float ms=smoothstep(.60,.86,s*.6+m*.4+.22*N.z)*.55;al=mix(al,vec3(.085,.115,.032)*(.5+m),ms);}
 else if(k==10){ // ground. co: r dry grass, g moss and green, b brightness; litter under the trees
  ao=1.;float n=1.-smoothstep(50.,160.,d),u=texture(road,w.xy*.021).r,g=texture(road,w.xy*.31).r;
  vec3 du0=M(3,w.xy*.17),du=mix(du0*vec3(1.2,.86,.60),mix(vec3(dot(du0,vec3(.4)))*vec3(1.10,.56,.30)*(.62+.6*vn2(w.xy*.9)),du0*vec3(.42,.78,.22)*(.8+.5*vn2(w.xy*.37)),smoothstep(.60,.76,vn2(w.xy*.085)*.75+vn2(w.xy*.31)*.25)*.75),smoothstep(.97,.88,co.b)),gr=M(4,w.xy*.15)*vec3(.42,.60,.22),dr=mix(M(4,w.xy*.13),vec3(dot(M(4,w.xy*.13),vec3(.5))),.6)*vec3(.86,.60,.24)*(.42+.5*texture(road,w.xy*.006).r+.7*g*u);float q1=vn2(w.xy*.055),q2=vn2(w.xy*.17+4.),q3=vn2(w.xy*.60);dr=mix(dr,gr*vec3(1.05,.86,.80),smoothstep(.42,.72,q1*.7+q2*.35)*.8);dr*=.66+.55*q3*(.5+q2);dr=mix(dr,M(3,w.xy*.19)*vec3(.62,.46,.32),smoothstep(.66,.80,q2*.7+q3*.3)*.75);{float nr=1.-smoothstep(30.,110.,d),ts=vn2(w.xy*1.9)*.55+vn2(w.xy*4.3)*.45,tr=sin(w.z*3.1+q2*7.+q1*9.);dr*=mix(.92,.50+.95*smoothstep(.28,.72,ts),nr);dr*=1.-.30*smoothstep(.70,.96,tr)*smoothstep(.985,.93,N.z)*smoothstep(.3,.6,q1+q2*.3);}gr=mix(gr,dr,smoothstep(.45,.8,q1)*.35);gr*=.75+.45*q3;
  al=mix(du,gr,clamp(co.g*1.6-.35+(u-.5)*1.7,0.,1.));al=mix(al,dr,clamp(co.r*1.5-.2+(u-.5)*.9,0.,1.));
  vec4 lv=texture(mats,vec3(w.xy*.56,8.));float lc=smoothstep(1.-co.a,1.22-co.a,q2*.45+q3*.55+.12);al=mix(al,lv.rgb*lv.rgb,lv.a*n*lc*.9);al=mix(al,vec3(.17,.10,.045),lc*(1.-n)*.45);
  al=mix(al,M(4,w.xy*.21)*vec3(.34,.66,.17)*(.8+.4*q3),smoothstep(1.03,1.08,co.g)*.85); // the village's watered lawns
  float st=smoothstep(.80,.62,N.z);vec3 rk=mix(vec3(.13,.105,.07),vec3(.20,.18,.14),texture(road,vec2(w.x+w.y,w.z*3.)*.09).r)*(.35+.9*texture(road,(w.xy+w.zz)*.21).r);al=mix(al,rk,st);
  al*=co.b*(.72+.5*g);N=normalize(N+vec3(g-.5,texture(road,w.yx*.27).r-.5,0.)*.55);
 }else if(k==11){vec3 pk=M(5,v);al*=mix(vec3(dot(pk,vec3(.4))),pk,.38)*5.2*(.7+.6*texture(road,v*.2).r);}
 else if(k==12){al*=M(6,v)*2.2;}
 else if(k==13){ // painted boards: v in metres
  float b=fract(v.y/.16);al*=(.84+.16*smoothstep(0.,.16,b))*(.82+.3*texture(road,v*.23).r);N=normalize(N+vec3(0.,0.,.35*smoothstep(.2,0.,b)));}
 else if(k==14){ // the bay
  vec2 p=w.xy;float t=time;vec3 n=vec3(0.);for(int i=0;i<4;i++){float f=float(i),s=.022*pow(2.3,f);vec2 q=p*s*mat2(.8,.6,-.6,.8)+t*vec2(.10,.06)*(1.+f*.5);n.xy+=(vec2(vn2(q),vn2(q+31.))-.5)*(1.-smoothstep(260.*(4.-f),900.*(4.-f),d));}
  // wind lanes and cat's paws: rougher water is darker and shows less sky
  float lane=vn2(p*vec2(.0016,.006)),paw=smoothstep(.45,.8,vn2(p*.011+vec2(t*.01,0.))*.7+vn2(p*.037)*.3),rgh=.25+.75*max(lane,paw);
  N=normalize(vec3(n.xy*(.26+.22*rgh),1.));float F=.02+.98*pow(1.-max(dot(E,N),0.),5.);vec3 R=reflect(-E,N);R.z=abs(R.z)+.008+.03*rgh;
  vec3 deep=mix(vec3(.010,.048,.070),vec3(.045,.125,.105),co.r)*(.85+.4*lane);   // w3-coast: the bay grey-green and murky in the shallows (was .04,.19,.20)
  // w4-boatyards: co.g < 2 is the boat basin's murk (silt, diesel, weed: green-grey, little sky in it, fine ripples from the wakes and the wind off the yard);
  // co.b < 2 the dark of the bank's sheds, boats and trees mirrored in the water beside them (more of the reflection comes from them, less from the sky)
  float mk=clamp(1.-co.g*.5,0.,1.),rb=clamp(1.-co.b*.5,0.,1.);
  if(mk>0.){vec2 q=p*.9+t*vec2(.21,.13);N=normalize(vec3(N.xy*(1.-.45*mk)+(vec2(vn2(q),vn2(q*1.3+17.))-.5)*.10*mk,1.));F=.02+.98*pow(1.-max(dot(E,N),0.),5.);R=reflect(-E,N);R.z=abs(R.z)+.008+.03*rgh;
   deep=mix(deep,vec3(.034,.046,.036)*(.85+.35*lane)*(.9+.2*vn2(p*.05)),mk);}
  vec3 hills=mix(vec3(.13,.19,.24),vec3(.30,.40,.50),smoothstep(-.2,.6,dot(R.xy,dySunD.xy)));hills=mix(hills,vec3(.055,.062,.05),max(rb,mk*.55));
  vec3 c=deep+mix(hills,dySkyCol(R)*mix(1.,.62,mk),smoothstep(.012+.16*rb+.04*mk,.045+.30*rb+.10*mk,R.z))*F*(.82-.22*rgh)*(1.-.28*mk);float sg=max(dot(R,dySunD),0.);c+=vec3(3.4,2.6,1.7)*(pow(sg,160.)*(.5+1.8*step(.55,vn2(p*.23+t*1.3)))+pow(sg,14.)*.10*rgh)*(1.-.88*mk);   // w4-boatyards: the basin's murk takes little glitter
  float fo=smoothstep(.82,.99,co.r)*smoothstep(.50,.70,vn2(p*.16+vec2(t*.2,0.))*.6+vn2(p*.55)*.4);c=mix(c,vec3(.85,.9,.9)*1.3,fo*.6);
  c=dyHaze(c,eye+(w-eye)*.62,eye);
  // leaving the Cove: the water of the next page's open sea (../cancer/day.js, k 14, without the kelp), its colour and its sun (dySea.yzw), for the picture the two pages share
  if(dySea.x>0.){vec3 m=vec3(0.);for(int i=0;i<6;i++){float f=float(i),s=.03*pow(2.15,f);vec2 q=p*s*mat2(.8,.6,-.6,.8)+t*vec2(.13,.08)*(1.+f*.45);m.xy+=(vec2(vn2(q),vn2(q+31.))-.5)*(f<1.5?.45:1.)*(1.-smoothstep(120.*(6.5-f),420.*(6.5-f),d));}
   float sw1=sin(dot(p,vec2(.55,.83))*.085-t*.95+vn2(p*.004)*3.),sw2=sin(dot(p,vec2(.72,.69))*.14-t*1.3);m.xy+=vec2(.55,.83)*sw1*.16*(1.-smoothstep(300.,1500.,d))+vec2(.72,.69)*sw2*.07*(1.-smoothstep(150.,700.,d));
   vec3 Ns=normalize(vec3(m.xy*.34,1.));float Fs=.03+.97*pow(1.-max(dot(E,Ns),0.),5.);vec3 Rs=reflect(-E,Ns);Rs.z=abs(Rs.z)+.02;
   vec3 o=vec3(.010,.050,.082)*1.1*(1.+.35*lane)+dySkyCol(Rs)*Fs*.9;o+=vec3(3.4,2.6,1.7)*pow(max(dot(Rs,dySea.yzw),0.),180.)*(.35+1.3*smoothstep(.70,.86,vn2(p*2.1+t*1.3)));
   c=mix(c,dyHaze(o,w,eye),dySea.x);}
  vec3 tc=dyTone(c);float tl=dot(tc,vec3(.3,.59,.11));frag=vec4(mix(tc,clamp(mix(vec3(tl),tc,.86),0.,1.),dySea.x),1.);return;}   // .86: that page's tone is less saturated
 else if(k==15){ // the hills beyond the detailed ground. co.r: open grass country. Trees keep to the slopes turned from the sun and to the gullies, grass to the rest, oaks dot the grass
  vec2 p=w.xy;float c1=vn2(p*.085),c2=vn2(p*.21+3.),c3=texture(road,p*.029).r,big=vn2(p*.0045+7.),mid=vn2(p*.013);
  float sl=length(N.xy),asp=sl>.001?dot(N.xy/sl,normalize(dySunD.xy))*min(1.,sl*2.6):0.;
  float fz=.62+(1.-co.r)*.55-co.r*.30-asp*.95+(big-.5)*.9+(mid-.5)*.45-smoothstep(.15,.0,sl)*.15*co.r;
  float fo=smoothstep(.48,.56,fz+(c1-.5)*.22);
  float crown=smoothstep(.30,.78,c1*.45+c2*.35+c3*.35);
  vec3 tr=mix(vec3(.012,.022,.012),vec3(.060,.082,.034),crown)*(.8+.4*big);tr=mix(tr,vec3(.16,.10,.03),smoothstep(.80,.93,vn2(p*.11+3.))*.25);
  float oak=smoothstep(.70,.80,vn2(p*.14)*.7+vn2(p*.47)*.3)*(1.-fo);
  vec3 gr=vec3(.235,.150,.055)*(.62+.38*c3+.25*mid)*mix(vec3(1.),vec3(.78,.82,.6),smoothstep(.55,.9,vn2(p*.03+1.))*.6);gr=mix(gr,vec3(.03,.04,.016),oak);
  al=mix(gr,tr,fo);N=normalize(N+vec3(c1-.5,c2-.5,0.)*(.9*fo+.25));ao*=mix(1.,.45+.55*crown,fo)*(1.-.35*oak);
 }else if(k==16){shine=.25;rough=80.;} // painted metal
 else if(k==17){ // creek water: v.x across, v.y along
  float f=texture(road,vec2(v.x*.7,v.y*.16-time*.22)).r,f2=texture(road,vec2(v.x*2.1,v.y*.45-time*.5)).r,fo=smoothstep(.62,.95,f*.6+f2*.5+co.r*.35);
  al=mix(vec3(.035,.055,.04),vec3(.8,.84,.82),fo);shine=.9*(1.-fo);rough=220.;N=normalize(N+vec3(f-.5,f2-.5,0.)*.4);}
 else if(k==18){vec2 p=w.xy;float st=step(.5,fract(v.x/5.2));vec3 t=M(4,p*.16);float l=dot(t,vec3(.45));al=mix(t,vec3(.6,1.,.32)*l,.75)*vec3(.92,1.05,.8)*co.rgb*(.84+.22*st)*(.8+.4*texture(road,p*.05).r);
  vec4 lv=texture(mats,vec3(p*.28,8.));al=mix(al,lv.rgb*lv.rgb,lv.a*smoothstep(.52,.30,texture(road,p*.013).r)*smoothstep(80.,30.,d));thin=.25;}
 else if(k==19){frag=vec4(dyTone(mix(al,dyHaze(al,w,eye),smoothstep(.0004,.0018,dyAir.x))),1.);return;} // far things with their own light
 else if(k==20){al*=M(7,v)*2.4;}
 else if(k==21){al*=.4+.9*texture(road,v).r;vec3 l=M(3,v*.6);al*=(.5+l*2.4)*.78;} // earth and gravel
 // Naomi's garage (garage.js). 22 painted block and board indoors, 23 the polished floor, 24 / 25 the shop's pictures in and out of doors, 26 corrugated sheet outside, 27 steel indoors
 else if(k==22){al*=.82+.36*texture(road,v*.5).r;}
 else if(k==23){float m=texture(road,w.xy*.09).r,n2=texture(road,w.yx*.021+.3).r,sp=texture(road,w.xy*1.7).r;al*=(.84+.24*m)*(.88+.24*n2)*(.93+.14*sp);}   // garage-interior: sealed concrete, fine aggregate
 else if(k==24||k==25){al=texture(shop,v).rgb;al*=al*co.rgb;}
 else if(k==26){vec3 a=dFdx(w),b=dFdy(w);vec2 px=dFdx(v),py=dFdy(v);float dd=px.x*py.y-px.y*py.x;vec3 T=abs(dd)<1e-12?vec3(0.):normalize((a*py.y-b*px.y)/dd);
  float r=sin(v.x*82.67);N=normalize(N+T*r*.45*smoothstep(90.,12.,d));
  float st=texture(road,vec2(v.x*.23,v.y*.017)).r,lo=smoothstep(1.2,0.,v.y)*(.4+.9*texture(road,v*.41).r);
  al*=(.84+.28*st)*(.94+.06*r);al=mix(al,vec3(.34,.19,.09)*(.5+al.g),clamp(lo*.6,0.,.75));al*=1.-.25*smoothstep(.6,.85,st);shine=.05;rough=30.;}
 else if(k==28){ // the oaks' own picture (land.js oakArt, from ../taurus): clumps of leaves, whole oaks far off. N from the crown's middle; co.a how much sky a clump sees
  vec4 q=texture(oak,v);if(q.a<.5)discard;al=q.rgb*q.rgb*co.rgb;N=normalize(nn);ao=co.a;}
 float nl=max(dot(N,dySunD),0.),vis=k==15?1.:dySun(w,k==2||k==4||k==28?dySunD:G,nl);
 vec3 c;
 if(thin>.5){float bk=max(-dot(N,dySunD),0.),look=pow(max(dot(-E,dySunD),0.),3.);
  c=al*(dySunC*vis*(.26+.42*nl+.36*bk)+dyAmb(vec3(N.xy*.6,.55))*ao*.9)+al*vec3(1.15,1.1,.45)*dySunC*vis*look*(k==2?.22:.62);}
 else if(k==22||k==23||k==24||k==27){float u_=N.z*.5+.5;c=al*(vec3(1.,.95,.88)*(.36+.56*u_)*ao+dySunC*nl*vis*.85+dyAmb(N)*.08);   // under the shop lights: warm, the sun only where it comes in
  vec3 R=reflect(-E,N);float F=.04+.96*pow(1.-max(dot(E,N),0.),5.);
  if(k==23){float m=texture(road,w.xy*.05).r,m2=texture(road,w.yx*.31).r;c+=(F*.55+.025)*vec3(.96,.97,1.)*ao*ao*(.2+1.4*smoothstep(.35,.97,R.z)*(.35+.9*m))*(.7+.6*m2);}   // garage-interior: the sheen gives back the light where there is light (ao = the shop's light here), not a white glare everywhere
  if(k==27)c+=F*vec3(1.,.84,.62)*.55+vec3(1.,.88,.7)*pow(max(R.z,0.),24.)*.35*co.a;}
 else if(k==28){float wr=max((dot(N,dySunD)+.55)/1.55,0.),lk=max(dot(-E,dySunD),0.),rim=pow(1.-abs(dot(N,E)),2.),sa=co.a*smoothstep(.04,.2,co.a);vis=.30+.70*vis;ao=.42+.58*ao;c=al*(dySunC*wr*vis*(.55+.45*ao)+dyAmb(N)*ao*1.2)+al*dySunC*vis*vec3(1.2,1.,.68)*(pow(lk,3.)*(.25+.45*sa)+pow(lk,1.5)*rim*.5*sa);}   // w3-coast: against a low sun the leaves let it through, warm, brightest round the crown's edge; undersides lit by the sky, never black
 else c=al*(dySunC*nl*vis+dyAmb(N)*ao);
 if(wet>0.||shine>0.){vec3 R=reflect(-E,N);float F=.04+.96*pow(1.-max(dot(E,N),0.),5.);vec3 ev=dyEnv(R);float H=max(dot(R,dySunD),0.);
  c+=wet*(ev*F*.85+dySunC*vis*(pow(H,90.)*1.1));c+=shine*(ev*(F+.05)+dySunC*vis*pow(H,rough)*1.4);}
 frag=vec4(dyTone(dyHaze(c+add_,w,eye)),cv);}`);   // cv: the leaves' coverage (alpha to coverage, render polish)
// light in the air: shafts, mist, spray. Drawn last, added to or laid over the picture
const airPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=4) in float e;uniform mat4 vp;out vec2 v;out vec3 w;out vec4 co;flat out int k;
void main(){w=a;v=b;co=c;k=int(e+.5);gl_Position=vp*vec4(a,1.);}`,`in vec2 v;in vec3 w;in vec4 co;flat in int k;uniform sampler2D road;uniform vec3 eye;uniform float time;out vec4 frag;
void main(){float d=length(w-eye),n=texture(road,vec2(w.x+w.y,w.z*1.4)*.013+vec2(time*.003,-time*.002)).r,m=texture(road,vec2(w.x-w.y,w.z*2.)*.031-vec2(time*.006,0.)).r,a;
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
 const list=visible();let u=use(envPr,TEX);DAYLIGHT.bind(u);bindArrays(u);gl.uniform1f(u.time,t);gl.uniformMatrix4fv(u.mdl,false,I);
 const C=[[me[12],me[13],sin(heading(s)+yaw),cos(heading(s)+yaw)],...fleetList.filter(e=>e.d<80).map(e=>[e.M[12],e.M[13],e.M[4],e.M[5]])].slice(0,8);gl.uniform4fv(u['cars[0]'],new Float32Array(C.flat()));gl.uniform1i(u.carN,C.length);
 A2C(1);for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n);drawnQuads+=c.n/6}A2C(0);
 pieces(null,u);gl.uniformMatrix4fv(u.mdl,false,I);
 if(typeof FARWORLD==='object')FARWORLD.page('aquarius',{});   // w3-farworld: the one far world (routes/shared/farworld.js)
 drawPeople(t);wake(t,me,s,x);
 const la=leavesAt(s);if(la>0){u=use(leafPr);bindArrays(u);gl.uniform3fv(u.ru,right);gl.uniform3fv(u.rt,topV);gl.uniform1f(u.time,t);gl.uniform1f(u.amount,la);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,6*150)}
 if(typeof drawGulls==='function')drawGulls(t,s);
 u=use(airPr,['road']);gl.uniform1f(u.time,t);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);
 for(const c of list.reverse())if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
}
