// ---------- TAURUS: daylight. Geometry kit, sun and shadows, materials, sky, and the light on the cars ----------
// Taken over from ../cancer/day.js (itself the Regents' kit): a late October afternoon inland, the sun low in the south-west and gold, long shadows.
// New surfaces: packed dirt for the estate road, the vineyard's ground between the rows, the rows themselves (one strip of leaves, repeated),
// and dust behind the cars. A group may say hide:()=>true; things that move (the case, the glass, the wrench) are drawn with a matrix of their own (piece()).
const TAURUS_LAND=1;   // w4-vineyard: Taurus's own land (land.js reads it; Sagittarius, which borrows land.js, does not declare it)
let seed=1014;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// where the sun stands: compass heading in radians (0 = +y, clockwise) and height. Three in the afternoon in mid October, south-south-west: the Cancer page's sun (-2.45, .74 at ten to three) a little lower after the drive inland
const SUNH=-2.45,SUNE=.54,SUND=[sin(SUNH)*cos(SUNE),cos(SUNH)*cos(SUNE),sin(SUNE)];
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
// the light, the sky's colours and the grade are shared by the four day roads: ../shared/day.js. This page says only its hour
// w3-valley: clearer valley air (the hills keep their gold and their oaks instead of going to a pale dust), a deeper sky, a touch more colour
// w4-vineyard: clearer still, and the distance goes blue-violet instead of white: the haze builds slowly (dyAir.x), the aerial blueing does more of the work,
// and towards the sun the air is a warm grey, not a glare, so a backlit mountain keeps its shape
const GLSL_LIGHT=dayLight({sunC:[3.20,2.46,1.56],sky:[.32,.44,.86],gnd:[.46,.32,.17],zen:[.034,.105,.40],hor:[.40,.50,.80],zk:3.0,glow:[1.,.68,.38],
 hazeA:[.50,.52,.74],hazeS:[.80,.68,.58],sat:1.10,cool:.20,warm:.13,aerial:.50,mid:.12});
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
const CUT=`void main(){if(k==4&&texture(flora,v).a<.4||k==27&&vineLeaf(v,w).a<.45||k==28&&texture(oak,v).a<.5||k==31)discard;}`;
// the rows of vines: one strip of leaves, repeated. v.x metres along the row, v.y height over the ground (0 at the foot of the leaves, 1 at their top); the leaves are the flora picture's autumn cells
const VINE=`float vh(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
// w4-vineyard: a block's rows (land.js VBLK): x across the row in metres from the nearest row's middle, its own row number, and how far inside the block (headland)
vec4 vblk(vec2 p){vec2 pc=floor(vec2((p.x-1.3)/62.4,p.y/90.));float bh=fract(pc.x*.7548776+pc.y*.5698403+.31),t=fract(bh*13.73),a=t<.38?0.:t<.62?1.5707963:t<.75?.38:t<.88?-.30:.79;
 vec2 c=vec2(1.3+62.4*(pc.x+.5),90.*(pc.y+.5)),n=vec2(cos(a),-sin(a)),q=p-c;float ac=dot(q,n)/2.6;vec2 e=vec2(31.2,45.)-abs(q);return vec4(fract(ac+.5)-.5,a,min(e.x,e.y),floor(ac+.5));}
vec4 vineLeaf(vec2 v,vec3 w){float i=floor(v.x/.9),j=floor(v.y*2.2+vh(vec2(i,3.))*.7);vec2 f=vec2(fract(v.x/.9),fract(v.y*2.2+vh(vec2(i,3.))*.7));vec2 pb=floor(vec2((w.x-1.3)/62.4,w.y/90.));float bh=fract(pb.x*.7548776+pb.y*.5698403+.31),r0=vh(vec2(i,j));float c=bh<.3?(r0<.72?0.:1.):bh>.75?(r0<.30?1.:2.):(r0<.24?0.:r0<.86?1.:2.);   /* w4-vineyard: each block its own leaves: red grapes turning rust, the gold, the late green-gold */
 vec2 cell=vec2(c*.25+.004,.504),uv=cell+vec2(.242,.488)*(f*.86+.07);vec2 S=vec2(.208,.42);vec4 q=textureGrad(flora,uv,vec2(dFdx(v.x/.9),dFdx(v.y*2.2))*S,vec2(dFdy(v.x/.9),dFdy(v.y*2.2))*S);
 q.a*=smoothstep(1.02,.80,v.y+.12*vh(vec2(i,7.)))*smoothstep(-.05,.10,v.y);return q;}
// bunches of grapes hanging in the fruiting zone, in the blocks not yet picked: dark for the red grapes, green-gold for the white
vec4 grape(vec2 v,vec3 w){vec2 pc=floor(vec2((w.x-1.3)/62.4,w.y/90.));float bh=fract(pc.x*.7548776+pc.y*.5698403+.31);if(fract(bh*7.31)<.35)return vec4(0.);
 float i=floor(v.x/.62);if(vh(vec2(i,17.))>.72)return vec4(0.);vec2 c=vec2((i+.25+.5*vh(vec2(i,11.)))*.62,.30+.08*vh(vec2(i,13.)));vec2 q=v-c;float t=clamp(-q.y/.2,0.,1.),wd=.075*(1.-t*.8)*(1.+.25*sin(q.y*90.));
 if(abs(q.x)>wd||q.y<-.2||q.y>.015)return vec4(0.);vec2 b=fract(v/.026)-.5;float r=length(b);
 vec3 col=(bh<.3||bh>.75?vec3(.20,.08,.20):vec3(.62,.58,.24))*(.40+.8*smoothstep(.5,.12,r))+vec3(.32)*smoothstep(.16,.04,length(b-vec2(-.12,.14)));return vec4(col,1.);}`;
const depPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=4) in float e;uniform mat4 p,mdl;out vec2 v;out vec3 w;flat out int k;void main(){v=b;k=int(e+.5);vec4 P=mdl*vec4(a,1.);w=P.xyz;gl_Position=p*P;}`,`in vec2 v;in vec3 w;flat in int k;uniform sampler2D flora,oak;`+VINE+CUT);
const depCar=program(`layout(location=0) in vec3 a;uniform mat4 p,m;void main(){gl_Position=p*(m*vec4(a/9000.,1.));}`,`void main(){}`);
function shadowPass(S,cars,t){
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.fb);gl.viewport(0,0,S.size,S.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,5);
 let u=use(depPr,['flora','oak']);gl.uniformMatrix4fv(u.p,false,S.p);gl.uniformMatrix4fv(u.mdl,false,I);
 for(const c of chunks){if(c.blend||c.flat||curS<c.from||curS>c.to||c.hide&&c.hide())continue;const r=c.rad,z=dot(c.c,LF)-S.d;if(abs(dot(c.c,LR)-S.a)>S.half+r||abs(dot(c.c,LT)-S.b)>S.half+r||z<-S.back-r||z>S.ahead+r)continue;gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 if(cars){u=use(depCar);gl.uniformMatrix4fv(u.p,false,S.p);
  const solid=(M,o)=>{gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,o.t,gl.UNSIGNED_SHORT,0)};
  const rig=(M,st)=>{const X=[];for(const i of RIGS[0]){const o=pts[i];let a=o.rest;if(i===0)a=M;const m=X[i]=o.p<0?a:mm(X[o.p],a);if(o.s)solid(m,o.s);if(o.g)solid(m,o.g)}};
  if(cars.me)rig(cars.me);
  for(const e of fleetList.concat(parkedInView())){if(e.d>90||e.me)continue;if(e.m.parts){const X=[];e.m.parts.forEach((o,i)=>{const m=X[i]=o.p<0?mm(e.M,o.m):mm(X[o.p],o.m);if(o.s)solid(m,o.s);if(o.g)solid(m,o.g)})}else if(e.m.rig===0)rig(e.M);else if(e.m.stat){gl.uniformMatrix4fv(u.m,false,e.M);gl.bindVertexArray(e.m.stat.vao);gl.drawElements(gl.TRIANGLES,e.m.stat.n,gl.UNSIGNED_INT,0)}}}
 pieces(S);u=use(depPr,['flora','oak']);gl.uniformMatrix4fv(u.p,false,S.p);gl.uniformMatrix4fv(u.mdl,false,I);
 drawPeople(t,S);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

// ===== materials =====
const TEX=['road','flora','signs','oak'];
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=3) in vec3 n;layout(location=4) in float e;
uniform mat4 vp,mdl;uniform float time;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;
void main(){vec4 P=mdl*vec4(a,1.);w=P.xyz;v=b;co=vec4(c.rgb*2.,c.a);nn=mat3(mdl)*n;k=int(e+.5);vec3 p=P.xyz;if(k==2||k==4||k==28){float t=k==4?fract(b.x*4.):k==2?1.-fract(b.y):.6,f=dot(p.xy,vec2(.071,.093)),g=.55+.45*sin(time*.21+p.x*.004+p.y*.003);p.xy+=vec2(sin(time*1.27+f)+.4*sin(time*2.9+f*1.7),cos(time*1.05+f*.8))*.16*t*g;p.xy+=vec2(sin(time*6.3+dot(p,vec3(1.3,1.7,2.1))),cos(time*5.7+dot(p,vec3(2.3,.7,1.1))))*.025*t;}gl_Position=vp*vec4(p,1.);}`,`
in vec2 v;in vec3 w,nn;in vec4 co;flat in int k;
uniform sampler2D road,flora,signs,oak;uniform highp sampler2DArray mats,norms;
uniform vec3 eye;uniform float time;uniform vec4 cars[8];uniform int carN;out vec4 frag;
${GLSL_LIGHT}${COVER}float cv=1.;${DAYCUT}${VINE}${typeof HILLS==="object"?HILLS.glsl:""}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec3 M(int l,vec2 p){vec3 c=texture(mats,vec3(p,float(l))).rgb;return c*c*(.6+.4*c);}
// relief from a normal map, with the tangent frame taken from the picture itself
vec3 relief(int l,vec2 p,vec3 N,float s){vec3 t=texture(norms,vec3(p,float(l))).xyz*2.-1.;vec3 a=dFdx(w),b=dFdy(w);vec2 x=dFdx(p),y=dFdy(p);float d=x.x*y.y-x.y*y.x;if(abs(d)<1e-12)return N;
 vec3 T=normalize((a*y.y-b*x.y)/d),B=normalize((b*x.x-a*y.x)/d);return normalize(N*t.z+(T*t.x+B*t.y)*s);}
void main(){
 vec3 E=eye-w;float d=length(E);E/=d;dyCut(d);
 vec3 G=normalize(cross(dFdx(w),dFdy(w)));if(dot(G,E)<0.)G=-G;vec3 N=normalize(nn+vec3(1e-5));if(dot(N,G)<0.&&k!=28)N=-N;
 vec3 al=co.rgb*co.rgb,add_=vec3(0.);float ao=co.a,wet=0.,thin=0.,shine=0.,rough=40.,hz=1.;
 if(k==1){ // the road. v = metres across and along, co.r damp, co.g leaves, co.b width of the marked lanes / 4
  float x=v.x,y=v.y,pw=max(.01,fwidth(x)),u=texture(road,v*.061).r,g=texture(road,v*.79).r,hw=co.b*4.;
  vec3 t=M(2,v*.145);float l=dot(t,vec3(.4));al=mix(vec3(l),t,.6)*vec3(1.04,1.,.94)*1.95*(.72+.5*u);
  al=mix(al,vec3(.125,.122,.118)*(.7+.5*g),.45);
  float tr=exp(-pow((abs(abs(x)-hw*.46)-.78)/.36,2.));al*=1.-.20*tr;al*=1.-.10*step(.62,vn2(vec2(floor(x/2.4)*7.3,y*.031)))*step(abs(x),hw);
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
  vec4 q=texture(flora,v);cv=cover(q.a,.4);if(cv<.02)discard;float far=smoothstep(40.,260.,d);
  al=q.rgb*q.rgb*co.rgb*(k==2?1.15:1.);thin=q.r>q.g*1.3&&k==2?0.:1.;N=normalize(mix(N,G,.25));
 }else if(k==3){vec2 p=v;N=relief(0,p,N,d<90.?1.5:0.);float m=texture(road,p*.3).r;al*=M(0,p)*5.2*(.6+.8*m);al=mix(al,vec3(.10,.125,.035)*(.4+m),smoothstep(2.2,0.,co.a<.995?co.a*3.:9.)*.0);}
 else if(k==5){al*=.75+.5*texture(road,v).r;}
 else if(k==6){al=texture(signs,v).rgb;al*=al*co.rgb;shine=.1;}
 else if(k==7){al*=.5;shine=1.;rough=500.;} // glass
 else if(k==8){N=relief(1,v,N,d<90.?1.25:0.);float m=texture(road,v*.37).r,s=texture(road,w.xy*.05+w.z*.07).r;al*=M(1,v)*3.3*(.55+.8*m);
  float ms=smoothstep(.60,.86,s*.6+m*.4+.22*N.z)*.55;al=mix(al,vec3(.085,.115,.032)*(.5+m),ms);}
 else if(k==10){ // ground. co: r dry grass, g moss and green, b brightness; litter under the trees
  ao=1.;float n=1.-smoothstep(50.,160.,d),u=texture(road,w.xy*.021).r,g=texture(road,w.xy*.31).r;
  vec3 du=M(3,w.xy*.17)*vec3(1.2,.86,.60)*1.0,gr=M(4,w.xy*.15)*vec3(.42,.60,.22),dr=mix(M(4,w.xy*.13),vec3(dot(M(4,w.xy*.13),vec3(.5))),.6)*vec3(.86,.60,.24)*(.42+.5*texture(road,w.xy*.006).r+.7*g*u);float q1=vn2(w.xy*.055),q2=vn2(w.xy*.17+4.),q3=vn2(w.xy*.60);dr=mix(dr,gr*vec3(1.05,.86,.80),smoothstep(.42,.72,q1*.7+q2*.35)*.8);dr*=.66+.55*q3*(.5+q2);dr=mix(dr,M(3,w.xy*.19)*vec3(.62,.46,.32),smoothstep(.66,.80,q2*.7+q3*.3)*.75);{float nr=1.-smoothstep(30.,110.,d),ts=vn2(w.xy*1.9)*.55+vn2(w.xy*4.3)*.45,tr=sin(w.z*3.1+q2*7.+q1*9.);dr*=mix(.92,.50+.95*smoothstep(.28,.72,ts),nr);dr*=1.-.30*smoothstep(.70,.96,tr)*smoothstep(.985,.93,N.z)*smoothstep(.3,.6,q1+q2*.3);}gr=mix(gr,dr,smoothstep(.45,.8,q1)*.35);gr*=.75+.45*q3;
  al=mix(du,gr,clamp(co.g*1.6-.35+(u-.5)*1.7,0.,1.));al=mix(al,dr,clamp(co.r*1.5-.2+(u-.5)*.9,0.,1.));
  vec4 lv=texture(mats,vec3(w.xy*.56,8.));float lc=smoothstep(1.-co.a,1.22-co.a,q2*.45+q3*.55+.12);al=mix(al,lv.rgb*lv.rgb,lv.a*n*lc*.9);al=mix(al,vec3(.17,.10,.045),lc*(1.-n)*.45);
  float st=smoothstep(.80,.62,N.z);vec3 rk=mix(vec3(.13,.105,.07),vec3(.20,.18,.14),texture(road,vec2(w.x+w.y,w.z*3.)*.09).r)*(.35+.9*texture(road,(w.xy+w.zz)*.21).r);al=mix(al,rk,st);
  al*=co.b*(.72+.5*g);N=normalize(N+vec3(g-.5,texture(road,w.yx*.27).r-.5,0.)*.55);
 }else if(k==29){N=relief(1,v,N,d<90.?1.2:0.);float m=texture(road,v*.37).r,m2=texture(road,v*.09+.3).r;al*=M(1,v)*1.8*(.62+.7*m)*(.85+.3*m2);}
 else if(k==31){vec4 lv=texture(mats,vec3(w.xy*.45,8.));if(lv.a<.5||h2(floor(w.xy*7.))>co.a)discard;al=lv.rgb*lv.rgb*co.rgb*1.05;N=normalize(N+vec3(lv.r-.5,lv.g-.5,0.)*.4);} // k 29 above: dry sandstone; k 31: fallen oak leaves under the oaks, thinning out to the edge: walls, the winery
 else if(k==11){vec3 pk=M(5,v);al*=mix(vec3(dot(pk,vec3(.4))),pk,.38)*5.2*(.7+.6*texture(road,v*.2).r);
  if(co.r>.45&&co.r>co.g*2.2){float hz=v.y*2.2,sk=vn2(vec2(v.x*14.,v.y*.55))*.6+vn2(vec2(v.x*41.,v.y*1.9))*.4; // the barn's red: faded by the sun in patches, streaked, dirty at the foot
   al=mix(al,al*vec3(1.22,1.06,1.02)+vec3(.035,.03,.028),smoothstep(.42,.82,vn2(v*vec2(1.6,.6)+3.))*.6);al*=.80+.34*sk;al=mix(al,vec3(.085,.07,.05),smoothstep(.75,0.,hz)*.5);}}
 else if(k==12){al*=M(6,v)*2.2;}
 else if(k==13){ // painted boards: v in metres
  float b=fract(v.y/.16);al*=(.84+.16*smoothstep(0.,.16,b))*(.82+.3*texture(road,v*.23).r);N=normalize(N+vec3(0.,0.,.35*smoothstep(.2,0.,b)));}
 else if(k==15){ // the hills beyond the detailed ground (w4-vineyard): routes/shared/hills.js. co = [oak wood, chaparral, rock, tone] from the land's shape (land.js terrain())
  al=hlSurf(w,N,co,d,dySunD);ao=1.;
 }else if(k==16){shine=.25;rough=80.;} // painted metal
 else if(k==18){vec2 p=w.xy;float st=step(.5,fract(v.x/5.2));vec3 t=M(4,p*.16);float l=dot(t,vec3(.45));al=mix(t,vec3(.6,1.,.32)*l,.75)*vec3(.92,1.05,.8)*co.rgb*(.84+.22*st)*(.8+.4*texture(road,p*.05).r);
  vec4 lv=texture(mats,vec3(p*.28,8.));al=mix(al,lv.rgb*lv.rgb,lv.a*smoothstep(.52,.30,texture(road,p*.013).r)*smoothstep(80.,30.,d));thin=.25;}
 else if(k==19){frag=vec4(dyTone(dyHaze(al,eye+(w-eye)*.55,eye)),1.);return;} // the ranges beyond: hazed as if a little nearer than they are, so the layers still read // far things with their own light
 else if(k==20){al*=M(7,v)*2.4;}
 else if(k==21){al*=.4+.9*texture(road,v).r;vec3 l=M(3,v*.6);al*=.5+l*2.4;} // earth and gravel
 else if(k==23){al*=.82+.18*texture(road,v*2.).r;thin=1.;} // cloth in the sun: umbrellas, linen, the sheet; the light comes through it
 else if(k==25){ // the vineyard's ground: rows north to south every 2.6 m (x = 2.6 k + 1.3 under the vines). co.r: how much of it is vineyard, co.b brightness
  ao=1.;vec2 p=w.xy;float u=texture(road,p*.021).r,g=texture(road,p*.31).r,q1=vn2(p*.055),q3=vn2(p*.6),r,fw;vec4 VB4=vblk(p);r=VB4.x;fw=length(fwidth(p))/2.6*.75;vec2 rn=vec2(cos(VB4.y),-sin(VB4.y));
  vec3 earth=M(3,p*.19)*vec3(1.16,.88,.64)*(.75+.5*q3),grass=mix(M(4,p*.15)*vec3(.42,.60,.22),mix(M(4,p*.13),vec3(dot(M(4,p*.13),vec3(.5))),.6)*vec3(.92,.66,.30),.55+.3*q1)*(.7+.5*q3);
  float lane=smoothstep(.10,.30,abs(r)),strip=smoothstep(.40,.22,abs(r));vec3 row=mix(earth*.62,grass,lane*.85*(.4+.6*smoothstep(.3,.7,u)));
  // far off the rows are a pattern: the leaves of the row over its strip, its shadow on the side away from the sun
  vec3 leaf=mix(vec3(.31,.215,.07),vec3(.26,.20,.075),q1)*(.8+.5*g),avg=mix(row,leaf,.62)*.9;
  // seen from further off it is blocks: each a little different (older vines, another grape, turning earlier), with dirt lanes between them every 90 m and every 24 rows
  {vec2 pc=floor(vec2((p.x-1.3)/62.4,p.y/90.));float ph=vn2(pc*1.37+.5),bh=fract(pc.x*.7548776+pc.y*.5698403+.31);vec3 bt=bh<.3?vec3(1.06,.80,.80):bh>.75?vec3(.90,1.02,.94):vec3(1.02,.97,.90);bt=mix(vec3(1.),bt,smoothstep(.9,.2,fw)*.6+.25);   /* w3-valley: the blocks differ, but not as a quilt */
   // w4-vineyard: from further off a block is its canopy, its grape's colour, and the shade between its rows: darker and richer than the straw round it, not a pale tile
   vec3 lb=bh<.3?vec3(.30,.125,.07):bh>.75?vec3(.205,.21,.075):vec3(.33,.235,.065);float fd=smoothstep(.3,1.4,fw);lb=mix(vec3(.29,.20,.07),lb,.38-.2*fd);leaf=mix(leaf,lb*(.8+.5*g),fd*.75);   /* far off the blocks differ a little in hue, not a quilt */
   avg=mix(mix(row,leaf,.62)*.9,mix(earth*.45,leaf,.72)*.86,fd);
   avg*=mix(vec3(.90,.91,.92),vec3(1.06,1.03,.95),ph)*(.88+.24*vn2(p*.004))*mix(bt,vec3(1.),fd*.85);leaf*=mix(bt,vec3(1.),fd*.7);
   float ln=(1.-smoothstep(2.4,3.4,VB4.z))*(1.-.65*fd);avg=mix(avg,mix(earth*.62,grass*.8,.5),ln*.9);}float fr=smoothstep(.12,.32,fw),m=co.r*(1.-smoothstep(.0,.08,abs(r)+.0))*(1.-fr);
  al=mix(mix(row,leaf,(1.-smoothstep(.16,.24,abs(r)))*smoothstep(.04,.10,fw)*(1.-fr)*.9),avg,fr);{float hd=1.-smoothstep(2.6,3.3,VB4.z);al=mix(al,mix(earth*.7,grass,.55+.3*q1),hd*(1.-fr*.1));}al=mix(grass*mix(1.,.9,q1),al,co.r);
  float sh=smoothstep(-.06,.30,r*sign(dot(dySunD.xy,rn)+1e-4))*(1.-smoothstep(.30,.45,abs(r)));al*=1.-.35*co.r*sh*smoothstep(.02,.08,fw)*(1.-fr);
  al*=co.b*(.72+.5*g);N=normalize(N+vec3(g-.5,texture(road,p.yx*.27).r-.5,0.)*.45);
 }else if(k==26&&co.r>.3){ // the yard and the winery's gravel (co.r flags it; Sagittarius' copy of this shader ignores the flag and draws them as the drive). World metres: x east, y = s north.
  // Crushed stone over packed earth, darker and greyer than the drive; the cars' ruts worn into it from the drive to the barn door and to the Jaguar's place; dry weeds at the edges (co.g) and between the tracks
  vec2 p=w.xy;float u=texture(road,p*.061).r,g=texture(road,p*.79).r,g2=texture(road,p*2.3).r,g3=texture(road,p*5.3).r;ao=1.;
  vec3 earth=M(3,p*.23)*vec3(1.10,.86,.62)*.62*(.80+.40*u)*(.88+.24*g);   // the drive's packed dirt, darker: trodden, oil in it
  float sp=step(.70,texture(road,p*3.1).r),sp2=step(.78,texture(road,p*1.3+.4).r);vec3 grav=mix(vec3(.21,.185,.15),vec3(.34,.30,.24),g2)*(.8+.4*g);
  float st=clamp(smoothstep(.35,.75,vn2(p*.11)*.6+u*.5)*.8+sp*.35+sp2*.25,0.,1.);   // drifts of crushed stone over the dirt, thick in places, thin where it has been driven off
  vec3 base=mix(earth,grav,st*.75)*(.84+.28*vn2(p*.045))*mix(1.,.72,smoothstep(.62,.82,vn2(p*.07+9.))*.6);
  float rut=0.;vec2 A1[3]=vec2[3](vec2(-5.8,-4.),vec2(-5.8,-1.),vec2(-12.,-40.)),B1[3]=vec2[3](vec2(-28.5,52.),vec2(-24.,48.),vec2(-12.,-4.));
  for(int i=0;i<3;i++){vec2 a=A1[i],ab=B1[i]-a;float t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);vec2 q=p-a-ab*t;float dd=length(q)+.5*sin(t*6.3+float(i));
   rut=max(rut,exp(-pow((abs(dd)-.80)/.28,2.))*smoothstep(1.,.92,t)*smoothstep(0.,.05,t));}
  rut*=.55+.45*smoothstep(.2,.6,vn2(p*.6));
  base=mix(base,earth*vec3(.80,.78,.76),rut*.75);
  float wd=smoothstep(.62,.90,vn2(p*.33)*.55+vn2(p*1.4)*.35+co.g*.75-rut*.9);vec3 weed=vec3(.20,.150,.065)*(.62+.55*g)*mix(vec3(1.),vec3(.62,.80,.55),smoothstep(.6,.9,vn2(p*.8+5.))*.5);
  base=mix(base,weed,wd*.9);
  float oil=smoothstep(.80,.92,vn2(p*.45+11.))*co.b*.35;base*=1.-.5*oil;
  al=base;N=normalize(N+vec3((g-.5)*.30+(g3-.5)*.25*st,(u-.5)*.15+(g2-.5)*.2*st,0.));
 }else if(k==26){ // the estate road (w4-vineyard): a farm road, not a strip. Two pairs of wheel ruts worn smooth and dark into packed earth, a crown of dry grass and weeds
  // between the middle pair, loose gravel and stones towards the sides, then the verge: dry grass, weeds and wild fennel growing in over the edge. v = metres across and along
  float x=v.x,y=v.y,u=texture(road,v*.061).r,g=texture(road,v*.79).r,g2=texture(road,v*2.3).r,g3=texture(road,v*5.1).r;ao=1.;
  float wob=(vn2(vec2(y*.031,1.7))-.5)*.9+(vn2(vec2(y*.11,4.2))-.5)*.25,xr=x-wob,ar=abs(xr),drv=1.-smoothstep(-115.,-75.,y);   // drv: road-props, the drive from the gate to the yard (crushed stone all across)
  vec3 dirt=M(3,v*.23)*vec3(1.10,.86,.62)*(.80+.40*u)*(.88+.24*g2)*.56;
  float pack=exp(-pow((ar-.86)/.40,2.))+.32*exp(-pow((ar-2.75)/.45,2.));           // where the wheels go: two tracks each way, bare and dusty
  vec3 rut=dirt*vec3(1.12,1.06,.98)*(.92+.16*g);al=mix(dirt*vec3(.86,.84,.80),rut,clamp(pack,0.,1.)*.8);
  al*=1.+.10*exp(-pow((ar-.86)/.12,2.))*(g2-.3);                                  // polished bottoms of the ruts catch the light a little
  float crown=smoothstep(.52,.30,ar)*smoothstep(.25,.62,vn2(v*vec2(1.6,.38))*.6+g*.45+.1);
  vec3 weed=mix(vec3(.20,.145,.06),vec3(.12,.12,.05),smoothstep(.45,.8,vn2(v*.9+3.)))*(.62+.55*g2);
  crown*=1.-.9*drv;al=mix(al,weed,crown*.9);
  float gv=smoothstep(2.9,3.6,ar+(u-.5)*.8);vec3 grav=mix(vec3(.25,.22,.18),vec3(.40,.36,.30),g3)*(.75+.4*g);
  al=mix(al,mix(dirt*.92,grav*.85,step(.55,g3*.7+g*.4)),gv*.75);
  if(drv>0.){vec3 gD=mix(vec3(.17,.155,.13),vec3(.26,.235,.195),g3)*(.80+.35*g)*(.9+.2*u);al=mix(al,gD,drv*(.84-.40*clamp(pack,0.,1.))*smoothstep(4.9,4.2,ar));}   // road-props: the drive reads as gravel to its edges, the wheel tracks darker through it
  float stn=step(.78,texture(road,v*1.7+.3).r)*smoothstep(2.4,3.4,ar);al=mix(al,vec3(.42,.39,.34)*(.7+.5*g3),stn*.6);
  float vg=smoothstep(mix(3.7,4.4,drv),mix(4.9,5.2,drv),ar+(u-.5)*1.1*(1.-.6*drv)+(g2-.5)*.5*(1.-.6*drv));
  vec3 grass=mix(vec3(.24,.16,.058),vec3(.17,.14,.06),smoothstep(.4,.75,vn2(v*vec2(.4,.15))))*(.55+.6*g3)*(.85+.3*u);
  grass=mix(grass,vec3(.13,.15,.06)*(.7+.6*g3),smoothstep(.62,.85,vn2(v*vec2(.7,.25)+9.))*.55);   // green fennel and weeds in the dry grass
  al=mix(al,grass,vg);
  {float ly=min(abs(y),abs(y-${finish}.)),lm=(1.-smoothstep(.16,.24,ly))*smoothstep(4.6,3.9,ar)*(.55+.45*smoothstep(.25,.6,g*.7+u*.5));al=mix(al,vec3(.80,.78,.72),lm*.85);}   // the start and finish: a line of lime raked across the dirt
  for(int i=0;i<carN;i++){vec2 q=w.xy-cars[i].xy;vec2 c=vec2(q.x*cars[i].w-q.y*cars[i].z,q.x*cars[i].z+q.y*cars[i].w);ao*=1.-.72*exp(-pow(abs(c.x)/.95,4.)-pow(abs(c.y)/2.15,6.));}
  N=normalize(N+vec3((g-.5)*.22,(u-.5)*.12,0.)+vec3((g3-.5)*.25,(g2-.5)*.25,0.)*gv);
 }else if(k==27){ // a row of vines: the strip of leaves; co tints it (gold, rust, a little green)
  vec4 q=vineLeaf(v,w),gp=grape(v,w);cv=max(cover(q.a,.45),cover(gp.a,.5));if(cv<.02)discard;
  if(gp.a>.5&&(q.a<.45||v.y<.27)){al=gp.rgb*gp.rgb;N=normalize(G+vec3(0.,0.,.4));ao=.65;}
  else{al=q.rgb*q.rgb*co.rgb*1.15;thin=1.;N=normalize(mix(N,G,.35)+vec3(0.,0.,.25));ao=mix(.55,1.,clamp(v.y*1.3,0.,1.));}
 }else if(k==28){ // the trees' own picture: clumps of oak leaves, whole oaks and cypresses far off. N: from the crown's middle; co.a: how much sky a clump sees
  vec4 q=texture(oak,v);cv=cover(q.a,.5);if(cv<.02)discard;al=q.rgb*q.rgb*co.rgb;N=normalize(nn);ao=co.a;
 }
 float nl=max(dot(N,dySunD),0.),vis=k==15?1.:dySun(w,k==2||k==4||k==27||k==28?dySunD:G,nl);
 vec3 c;
 if(thin>.5){float bk=max(-dot(N,dySunD),0.),look=pow(max(dot(-E,dySunD),0.),3.);
  c=al*(dySunC*vis*(.22+.55*nl+.30*bk)+dyAmb(vec3(N.xy*.6,.55))*ao)+al*al*dySunC*vis*(look*1.1+bk*.35);}
 else if(k==28){float wr=max((dot(N,dySunD)+.55)/1.55,0.),lk=max(dot(-E,dySunD),0.),rim=pow(1.-abs(dot(N,E)),2.),sa=co.a*smoothstep(.04,.2,co.a);vis=.30+.70*vis;ao=.42+.58*ao;c=al*(dySunC*wr*vis*(.55+.45*ao)+dyAmb(N)*ao*1.2)+al*dySunC*vis*vec3(1.2,1.,.68)*(pow(lk,3.)*(.25+.45*sa)+pow(lk,1.5)*rim*.5*sa)*(1.-.85*smoothstep(160.,700.,d));}   // w3-coast: against a low sun the leaves let it through, warm, brightest round the crown's edge; undersides lit by the sky, never black
 else c=al*(dySunC*nl*vis+dyAmb(N)*ao);
 if(k==15)c=hlLight(c,al,N,nl);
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
const skyPr=daySkyPr(GLSL_LIGHT,{band:8.});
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
 curS=s;envT=t;drawnQuads=0;if(!smNear){smNear=shadowMap(2048,21,230,60);smFar=shadowMap(2048,105,330,330)}
 dayAir=airOf(s);dayWood=woodOf(s);
 const f=unit([fwd[0],fwd[1],0]),me=surface(s,x,yaw),g=add(eye,mul(f,15));g[2]=me[14]+.5;aim(smNear,g);const g2=add(eye,mul(f,84));g2[2]=height(s+78);aim(smFar,g2);
 shadowPass(smNear,{me},t);shadowPass(smFar,null,t);
 gl.viewport(0,0,scene.width,scene.height);daySky();
 const list=visible();let u=use(envPr,TEX);DAYLIGHT.bind(u);bindArrays(u);gl.uniform1f(u.time,t);gl.uniformMatrix4fv(u.mdl,false,I);
 const C=[[me[12],me[13],sin(heading(s)+yaw),cos(heading(s)+yaw)],...fleetList.filter(e=>e.d<80).map(e=>[e.M[12],e.M[13],e.M[4],e.M[5]])].slice(0,8);gl.uniform4fv(u['cars[0]'],new Float32Array(C.flat()));gl.uniform1i(u.carN,C.length);
 A2C(1);for(const c of list)if(!c.blend){dayFade(u,c);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n);drawnQuads+=c.n/6}if(u.dyFade)gl.uniform2f(u.dyFade,1e9,1e9);A2C(0);
 pieces(null,u);gl.uniformMatrix4fv(u.mdl,false,I);
 if(typeof FARWORLD==='object')FARWORLD.page('taurus',{s});   // w3-farworld: the one far world (routes/shared/farworld.js); its frame follows s
 drawPeople(t);wake(t,me,s,x);
 const la=leavesAt(s);if(la>0){u=use(leafPr);bindArrays(u);gl.uniform3fv(u.ru,right);gl.uniform3fv(u.rt,topV);gl.uniform1f(u.time,t);gl.uniform1f(u.amount,la);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,6*150)}
 u=use(airPr,['road']);gl.uniform1f(u.time,t);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);
 for(const c of list.reverse())if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);dust(t)
}

// ===== dust: puffs left behind the wheels of whatever drives on the dirt. Each lives a few seconds where it was left, rising, spreading and thinning =====
const DUST={n:0,max:900,P:new Float32Array(900*6),at:0,buf:null,vao:null,last:new Map()};
const dustPr=program(`layout(location=0) in vec4 a;layout(location=1) in vec2 b;uniform mat4 vp;uniform vec3 ru,rt;uniform float time;out vec2 v;out float age,lit;out vec3 w;
void main(){int j=gl_VertexID%6;vec2 c=j==0||j==3?vec2(-1.,-1.):j==1?vec2(1.,-1.):j==2||j==4?vec2(1.):vec2(-1.,1.);age=time-a.w;float s=b.x*(.6+1.9*sqrt(max(age,0.)));
 vec3 p=a.xyz+vec3(b.y*age*.25,-.18*age,.38*age);w=p;v=c;lit=b.y;gl_Position=age<0.||age>4.?vec4(2.,2.,2.,1.):vp*vec4(p+(ru*c.x+rt*c.y)*s,1.);}`,`in vec2 v;in float age,lit;in vec3 w;uniform vec3 eye;out vec4 frag;
${GLSL_LIGHT}
void main(){float r=dot(v,v);if(r>1.)discard;float a=(1.-r)*(1.-r)*smoothstep(4.,.6,age)*smoothstep(0.,.15,age)*.30;vec3 c=vec3(.64,.53,.39)*(dySunC*.30+dyAmb(vec3(0.,0.,1.))*.75);
 frag=vec4(dyTone(dyHaze(c,w,eye))*a,a);}`);
// a car on the dirt at this place, speed v, heading a: a puff behind each rear wheel now and then
function dustFrom(key,p,a,v,t){if(v<4)return;const L=DUST.last.get(key)||0,every=.045/clamp(v/24,.3,1.4);if(t-L<every&&t>L)return;DUST.last.set(key,t);
 for(const e of [-1,1]){const i=DUST.at;DUST.at=(DUST.at+1)%DUST.max;DUST.n=min(DUST.max,DUST.n+1);const x=p[0]-sin(a)*2.0+cos(a)*e*.75,y=p[1]-cos(a)*2.0-sin(a)*e*.75;
  DUST.P.set([x+(rnd()-.5)*.4,y+(rnd()-.5)*.4,p[2]+.25,t,.35+.25*rnd()*clamp(v/20,.4,1.2),(rnd()-.5)*1.2],i*6)}}
function dust(t){if(!DUST.n)return;if(!DUST.buf){DUST.vao=gl.createVertexArray();gl.bindVertexArray(DUST.vao);DUST.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,DUST.buf);gl.bufferData(gl.ARRAY_BUFFER,DUST.P.byteLength*6,gl.DYNAMIC_DRAW);attr(0,4,gl.FLOAT,24,0);attr(1,2,gl.FLOAT,24,16);gl.vertexAttribDivisor(0,1);gl.vertexAttribDivisor(1,1);gl.bindVertexArray(null)}
 gl.bindBuffer(gl.ARRAY_BUFFER,DUST.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,DUST.P.subarray(0,DUST.n*6));
 const u=use(dustPr);gl.uniform3fv(u.ru,right);gl.uniform3fv(u.rt,topV);gl.uniform1f(u.time,t);DAYLIGHT.bind(u);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
 gl.bindVertexArray(DUST.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,DUST.n);gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND)}
