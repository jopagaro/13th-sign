// ---------- CAPRICORN: the light, from the last sun to the lamps. Geometry kit, sun and shadows, materials, sky, and the light on the cars ----------
// Taken over from ../sagittarius/day.js (itself Taurus's and Cancer's): the same sun going down in the west-south-west, now at six on Sunday, a little lower.
// New here: dayNight (x: how far the evening has gone, 0 at six to 1 at half past seven; y: lamps lit; z: the Porsche's head lamps; w: how much sun is left),
// read by every shader through GLSL_LIGHT: the sun fades, the sky goes to a deep evening blue with the afterglow low in the west, lamps (k 32) come on.
// Sea level is z = 0: the roads (route.js) are laid out at their own heights.
let seed=1014;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// where the sun stands: compass heading in radians (0 = +y, clockwise) and height. Six in the evening in the middle of October: west-south-west, under four degrees
const SUNH=-1.83,SUNE=.064,SUND=[sin(SUNH)*cos(SUNE),cos(SUNH)*cos(SUNE),sin(SUNE)];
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
uniform highp sampler2DShadow dyNear,dyFar;uniform highp mat4 dyM1,dyM2;uniform vec4 dyAir,dyWood,dyNight;
const vec3 dySunD=vec3(${SUND.map(v=>v.toFixed(5))});
#define dySunC (vec3(3.6,1.62,.62)*dyNight.w)
#define dySky (mix(vec3(.38,.40,.60),vec3(.075,.10,.24),dyNight.x))   /* w3-mountain: a little less violet in the shade (was .34,.38,.66): the road read purple */
#define dyGnd (mix(vec3(.40,.25,.14),vec3(.035,.035,.05),dyNight.x))

float dyTap(highp sampler2DShadow m,vec3 p,float r){return (texture(m,p+vec3(-r,-.4*r,0.))+texture(m,p+vec3(.4*r,-r,0.))+texture(m,p+vec3(r,.4*r,0.))+texture(m,p+vec3(-.4*r,r,0.))+texture(m,p))*.2;}
// how much sun reaches a point: sharp close to the car, soft further on, an average of the wood beyond the maps
float dySun(vec3 w,vec3 n,float nl){
 vec3 o=w+n*(.035+.05*(1.-nl)),a=(dyM1*vec4(o,1.)).xyz,b=(dyM2*vec4(w+n*(.12+.10*(1.-nl)),1.)).xyz;
 vec2 e=abs(a.xy-.5),f=abs(b.xy-.5);float i=smoothstep(.498,.44,max(e.x,e.y))*step(a.z,.995),j=smoothstep(.498,.42,max(f.x,f.y))*step(b.z,.995),v=dyWood.y;   // a point past a map's far end is not in it
 if(j>0.)v=mix(v,dyTap(dyFar,b,.0007),j);if(i>0.)v=mix(v,dyTap(dyNear,a,.0007),i);return v;}
vec3 dyAmb(vec3 n){float z=n.z*.5+.5;return mix(dyGnd,dySky,z*z*(3.-2.*z))*dyWood.z;}
vec3 dySkyCol(vec3 d){float z=max(d.z,0.),g=max(dot(d,dySunD),0.),a=dot(normalize(d.xy+1e-5),normalize(dySunD.xy)),to=smoothstep(-.4,1.,a);
 // high up a deep evening blue; low down the band of the sunset, gold and orange towards the sun, pink and violet round the rest of the horizon
 vec3 c=mix(vec3(.50,.46,.66),vec3(.030,.072,.235),1.-exp(-z*3.4));
 c=mix(c,mix(vec3(.86,.52,.58),vec3(1.65,.78,.30),to*to),exp(-z*(5.5-2.*to))*(.55+.45*to));
 c=mix(c,vec3(.36,.34,.56),exp(-z*30.)*(1.-to)*.5);
 c=c*1.02+vec3(1.,.48,.16)*(.85*pow(g,4.)+1.4*pow(g,30.)+2.2*pow(g,300.))*(1.-.4*z)*dyNight.w;
 // earlier, at five, still the afternoon's: blue, pale at the horizon, warm round the sun (dyNight.w over 1, the drive out from the Front Gates)
 float dd=clamp((dyNight.w-1.)*4.5,0.,1.);vec3 bl=mix(vec3(.60,.70,.84),vec3(.11,.28,.66),1.-exp(-z*2.6))+vec3(1.,.78,.5)*(.5*pow(g,6.)+.8*pow(g,40.));c=mix(c,bl,dd*.9);
 // later: the deep blue of the evening, the afterglow low in the west, a band of rose round the rest of the horizon going grey
 vec3 n=mix(vec3(.16,.15,.30),vec3(.012,.020,.070),1.-exp(-z*4.2));float nt=smoothstep(.85,1.,dyNight.x);n*=1.-.85*nt;n+=vec3(.95,.38,.14)*exp(-z*(9.-4.*to))*to*to*max(0.,1.-.95*dyNight.x)+vec3(.20,.12,.20)*exp(-z*14.)*(1.-to)*.6*(1.-.8*nt);
 return mix(c,n,smoothstep(0.,1.,dyNight.x*1.15));}
// what a polished surface sees: sky above, the dark edge of the trees at the side, ground below
vec3 dyEnv(vec3 r){float edge=dyWood.x*(.50+.10*sin(atan(r.x,r.y)*23.)+.05*sin(atan(r.x,r.y)*61.));
 vec3 c=dySkyCol(r),t=vec3(.030,.044,.020)+.035*dyWood.y;c=mix(t,c,smoothstep(edge-.03,edge+.07,r.z+.06));return mix(c,vec3(.085,.072,.05),smoothstep(.02,-.05,r.z));}
vec3 dyHaze(vec3 c,vec3 w,vec3 e){vec3 v=w-e;float d=length(v);v/=d;float g=max(dot(v,dySunD),0.);
 vec3 h=mix(mix(vec3(.31,.33,.58),vec3(1.22,.64,.33),.06+.85*pow(g,2.4)*dyNight.w),mix(vec3(.11,.11,.20),vec3(.30,.16,.12),pow(g,2.)),dyNight.x);h=mix(h,vec3(.78,.82,.88)+vec3(.5,.3,.1)*pow(g,2.2),clamp((dyNight.w-1.)*4.5,0.,1.)*.8);h=h*dyAir.y*(1.-.7*smoothstep(.85,1.,dyNight.x));float k=1.-exp(-pow(d*dyAir.x,1.12));return mix(c,h,k*dyAir.z);}
vec3 dyTone(vec3 c){c*=.80*max(dyAir.w,1.)*(1.+.4*clamp((dyNight.w-1.)*4.5,0.,1.))*(1.+.9*dyNight.x*(1.-.85*smoothstep(.8,1.,dyNight.x)));c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,.97),0.,1.);}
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
 if(u.dyAir)gl.uniform4f(u.dyAir,...dayAir);if(u.dyNight)gl.uniform4f(u.dyNight,...dayNight);if(u.dyWood)gl.uniform4f(u.dyWood,...dayWood);gl.activeTexture(gl.TEXTURE0)}};
let dayAir=[.0016,1,.9,1],dayWood=[0,.8,1,0],dayNight=[0,0,0,1],lampAt=[0,0,-1e4];
// the air: clear on the mountain, a little more haze down towards the city
const airHere=s=>[.00030+.00010*sm(M.top,M.city,s),1,.92,1];

// ===== shadow maps: one for the cars and the road close by, one for the trees of the next two hundred metres =====
let smNear,smFar;
function shadowMap(size,half,back,ahead){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {t,fb,size,half,back,ahead,m:I,p:I}}
const LF=mul(SUND,-1),LR=unit(cross(LF,up)),LT=cross(LR,LF);
function aim(S,c){const px=2*S.half/S.size,a=round(dot(c,LR)/px)*px,b=round(dot(c,LT)/px)*px,d=dot(c,LF),h=S.half,L=S.back+S.ahead;S.a=a;S.b=b;S.d=d;
 const row=(v,k,o)=>[v[0]*k,v[1]*k,v[2]*k,o],X=row(LR,1/h,-a/h),Y=row(LT,1/h,-b/h),Z=row(LF,2/L,(-d+S.back)*2/L-1),W=[0,0,0,1],mat=R=>{const m=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)m.push(R[i][j]);return m};
 S.p=mat([X,Y,Z,W]);S.m=mat([X.map((v,i)=>v*.5+W[i]*.5),Y.map((v,i)=>v*.5+W[i]*.5),Z.map((v,i)=>v*.5+W[i]*.5),W])}
const CUT=`void main(){if(k==4&&texture(flora,v).a<.4||k==27&&vineLeaf(v,w).a<.45||k==28&&texture(oak,v).a<.5)discard;}`;
// the rows of vines: one strip of leaves, repeated. v.x metres along the row, v.y height over the ground (0 at the foot of the leaves, 1 at their top); the leaves are the flora picture's autumn cells
const VINE=`float vh(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
vec4 vineLeaf(vec2 v,vec3 w){float i=floor(v.x/.9),j=floor(v.y*2.2+vh(vec2(i,3.))*.7);vec2 f=vec2(fract(v.x/.9),fract(v.y*2.2+vh(vec2(i,3.))*.7));float c=floor(vh(vec2(i,j))*2.99);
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
uniform vec3 eye,lamp;uniform float time;uniform vec4 cars[8];uniform int carN;out vec4 frag;
${GLSL_LIGHT}${COVER}float cv=1.;${VINE}${typeof HILLS==="object"?HILLS.glsl:""}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec3 M(int l,vec2 p){vec3 c=texture(mats,vec3(p,float(l))).rgb;return c*c*(.6+.4*c);}
// w3-mountain (land pass): the hills' one grass, near (k 10) and far (k 15) alike, so where the two meshes meet nothing shows. Gold on the open slopes,
// varied only at the scale of a hillside (no blotches), olive in the hollows and the folds (hol), the faces turned from the low sun olive-grey
vec3 hillGrass(vec2 p,vec3 N,float hol){float a=vn2(p*.0042),b=vn2(p*.017+3.),c=vn2(p*.055+7.);
 vec3 gold=mix(vec3(.285,.175,.052),vec3(.40,.262,.082),a*.55+b*.45)*(.88+.22*c);float ms=smoothstep(.60,.80,vn2(p*.031+11.)*.7+c*.3);gold=mix(gold,gold*vec3(.62,.64,.50),ms*.55);   // the hills' mosaic: darker, olive-brown patches of brush and greener grass in the gold
 vec3 olive=mix(vec3(.15,.15,.062),vec3(.22,.20,.085),b);
 vec3 g=mix(gold,olive,clamp(hol*1.15+smoothstep(.62,.90,b*.6+a*.4)*.25,0.,1.));
 float sh=smoothstep(.28,-.12,dot(N,dySunD));return mix(g,g*vec3(.78,.90,.80),sh*.7);}
// relief from a normal map, with the tangent frame taken from the picture itself
vec3 relief(int l,vec2 p,vec3 N,float s){vec3 t=texture(norms,vec3(p,float(l))).xyz*2.-1.;vec3 a=dFdx(w),b=dFdy(w);vec2 x=dFdx(p),y=dFdy(p);float d=x.x*y.y-x.y*y.x;if(abs(d)<1e-12)return N;
 vec3 T=normalize((a*y.y-b*x.y)/d),B=normalize((b*x.x-a*y.x)/d);return normalize(N*t.z+(T*t.x+B*t.y)*s);}
void main(){
 vec3 E=eye-w;float d=length(E);E/=d;
 vec3 G=normalize(cross(dFdx(w),dFdy(w)));if(dot(G,E)<0.)G=-G;vec3 N=normalize(nn+vec3(1e-5));if(dot(N,G)<0.&&k!=28)N=-N;
 vec3 al=co.rgb*co.rgb,add_=vec3(0.);float ao=co.a,wet=0.,thin=0.,shine=0.,rough=40.,hz=1.;
 if(k==1){ // the road. v = metres across and along, co.r damp, co.g leaves, co.b width of the marked lanes / 4
  float x=v.x,y=v.y,pw=max(.01,fwidth(x)),u=texture(road,v*.061).r,g=texture(road,v*.79).r,hw=co.b*4.;
  vec3 t=M(2,v*.145);float l=dot(t,vec3(.4));al=mix(vec3(l),t,.6)*vec3(1.04,1.,.94)*1.95*(.72+.5*u);
  al=mix(al,vec3(.125,.122,.118)*(.7+.5*g),.45);
  float tr=exp(-pow((abs(abs(x)-hw*.46)-.78)/.36,2.));al*=1.-.20*tr;al*=1.-.10*step(.62,vn2(vec2(floor(x/2.4)*7.3,y*.031)))*step(abs(x),hw);
  float wear=.45+.55*smoothstep(.28,.55,g*.6+u*.5),on=co.b>.2?1.:0.,np=step(.55,co.r);
  float yl=1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123)),wl=1.-smoothstep(.055-pw*.4,.066+pw,abs(abs(x)-hw));
  al=mix(al,vec3(.72,.40,.055),yl*on*wear*.9*(1.-np));al=mix(al,vec3(.62,.60,.55),wl*on*wear*.85*(1.-np));
  float sh4=(co.r-.6*np)*4.;float dirt=smoothstep(hw+sh4+.25,hw+sh4+1.5,abs(x)+(u-.5)*1.6);al=mix(al,M(3,v*.21)*1.1,dirt*.85*on);
  float lane=max(hw,3.),edge=smoothstep(lane-1.3,lane+.7,abs(x)),trk=exp(-pow((abs(abs(x)-lane*.46)-.78)/.62,2.)),cov=co.g*mix(.42*(1.-.88*trk)+.12*smoothstep(.5,0.,abs(x)),1.,edge),lm=smoothstep(1.-cov,1.22-cov,vn2(v*vec2(1.1,.42))*.62+vn2(v*vec2(3.4,2.1))*.38+.10);
  vec4 lv=texture(mats,vec3(v*.62,8.));float L=lv.a*lm*smoothstep(75.,25.,d);al=mix(al,lv.rgb*lv.rgb*1.05,L);al=mix(al,vec3(.17,.10,.045),lm*smoothstep(25.,75.,d)*.40);
  float pu=vn2(v*vec2(.30,.11)+7.)*.62+u*.38;al*=1.-.06*smoothstep(.55,.8,pu)*on;
  // w3-mountain: patched and tar-snaked. Patches: squares of newer, blacker asphalt cut in where it broke up, a sealed seam round each; on the old roads
  // (co.r over .55, and the far side) more of them. Crack sealer: long wandering black lines, glossy, close to
  {float old_=step(.55,co.r)+.5;vec2 cl=vec2(x/2.7+.37,y/7.3),c=floor(cl),f=fract(cl);float a1=fract(sin(dot(c,vec2(12.99,78.23)))*43758.5),a2=fract(a1*91.7),a3=fract(a1*37.3),a4=fract(a1*53.9);
   vec2 lo=vec2(.08+.25*a2,.05+.3*a3),hi=vec2(.92-.25*a3,.95-.3*a4);float dx=min(f.x-lo.x,hi.x-f.x)*2.7,dy=min(f.y-lo.y,hi.y-f.y)*7.3,de=min(dx,dy);
   float pa=step(a1,.028*old_)*smoothstep(-.05,.25,de)*step(abs(x),hw+.6),pc=(1.-smoothstep(0.,.015+pw,abs(vn2(v*vec2(2.1,1.3)+a2*9.)-.5)))*step(.5,a3);   // w3-mountain: patches subtle: a little darker, matte, feathered, cracked
   al=mix(al,al*vec3(.70,.70,.72)*(.9+.2*g),pa);al*=1.-.18*step(a1,.028*old_)*(1.-smoothstep(.0,.05+pw,abs(de)));al*=1.-.4*pc*pa;
   float tn=vn2(v*vec2(1.1,.34)+3.1)*.75+vn2(v*vec2(3.7,1.3))*.25,tz=step(.58,vn2(v*vec2(.05,.017)+9.))*step(abs(x),hw+.4)*smoothstep(45.,8.,d);
   float tw=fwidth(tn),ts=(1.-smoothstep(.0,.006+tw*.8,abs(tn-.5)))*tz*min(old_,1.)*smoothstep(.06,.02,tw);al=mix(al,vec3(.020,.020,.022),ts*.85);shine=max(shine,ts*.12);}
  for(int i=0;i<carN;i++){vec2 q=w.xy-cars[i].xy;vec2 c=vec2(q.x*cars[i].w-q.y*cars[i].z,q.x*cars[i].z+q.y*cars[i].w);ao*=1.-.72*exp(-pow(abs(c.x)/.95,4.)-pow(abs(c.y)/2.15,6.));}
  N=normalize(N+vec3((g-.5)*.10,(u-.5)*.06,0.)*(1.-wet));
 }else if(k==2||k==4){ // leaves: painted cards, lit through from behind
  // far off the sprays' alpha thins out in the small mip levels, so a far crown went to a bare pole: the alpha is raised with the mip level the picture
  // is read at (from the screen-space change of v), and the cut lowered a little with distance
  vec2 ts=vec2(textureSize(flora,0)),ddx=dFdx(v*ts),ddy=dFdy(v*ts);float ml=max(0.,.5*log2(max(dot(ddx,ddx),dot(ddy,ddy))));
  float far=smoothstep(40.,260.,d);vec4 q=texture(flora,v);q.a*=1.+ml*.3;cv=cover(q.a,mix(.4,.25,far));if(cv<.02)discard;
  al=q.rgb*q.rgb*co.rgb*(k==2?1.15:1.);thin=q.r>q.g*1.3&&k==2?0.:1.;N=normalize(mix(N,G,.25));
 }else if(k==3){vec2 p=v;N=relief(0,p,N,d<90.?1.5:0.);float m=texture(road,p*.3).r;al*=M(0,p)*5.2*(.6+.8*m);
  // co.a<.995 marks a redwood's bole (The Regents' bark): v.y = -height/3.4; long fibres, a black fire scar at the foot, moss low down
  if(co.a<.995){float hg=-p.y*3.4,fib=vn2(vec2(p.x*15.,p.y*1.2))*.6+vn2(vec2(p.x*37.,p.y*2.9))*.4,sc=step(.5,vn2(vec2(p.x*1.3+w.x*.7,w.y*.7)));al*=mix(1.,.55+.75*fib,smoothstep(60.,8.,d))*vec3(.96,.80,.70)*.885;
   float ch=smoothstep(4.5+3.*vn2(vec2(p.x*2.1,1.)),1.,hg)*sc;al=mix(al,vec3(.020,.017,.015)*(.6+.8*fib),ch*.92);
   al=mix(al,vec3(.075,.10,.03)*(.5+fib),smoothstep(2.4,-.5,hg)*(1.-ch)*.55);ao*=.5+.5*smoothstep(-.5,7.,hg);}}
 else if(k==5){al*=.75+.5*texture(road,v).r;}
 else if(k==6){al=texture(signs,v).rgb;al*=al*co.rgb;shine=.1;}
 else if(k==7){al*=.5;shine=1.;rough=500.;} // glass
 else if(k==8){N=relief(1,v,N,d<90.?1.25:0.);float m=texture(road,v*.37).r,s=texture(road,w.xy*.05+w.z*.07).r;al*=M(1,v)*3.3*(.55+.8*m);
  float ms=smoothstep(.60,.86,s*.6+m*.4+.22*N.z)*.55;al=mix(al,vec3(.085,.115,.032)*(.5+m),ms);}
 else if(k==10){ // ground. co: r dry grass, g moss and green, b brightness; litter under the trees
  ao=1.;float n=1.-smoothstep(50.,160.,d),u=texture(road,w.xy*.021).r,g=texture(road,w.xy*.31).r;
  vec3 du=M(3,w.xy*.17)*vec3(1.2,.86,.60)*1.0,gr=M(4,w.xy*.15)*vec3(.42,.60,.22),dr;float q1=vn2(w.xy*.055),q2=vn2(w.xy*.17+4.),q3=vn2(w.xy*.60);{vec3 Nh=vec3(0.,0.,1.);dr=hlSurf(w,Nh,vec4(0.,0.,0.,.35+.3*u),d,dySunD)*(.92+.16*g)*(1.-.25*clamp(1.-N.z,0.,1.));}   /* flat N: no cattle trails painted on the near ground (they read as contour lines from above) */   /* w3-mountain (land pass): the shared hills' straw (routes/shared/hills.js), as k 15 */   /* w3-mountain (land pass): one grass with the far hills; was a mottled mix (dr*=.66+.55*q3.., bare patches .75) */dr=mix(dr,M(3,w.xy*.19)*vec3(.62,.46,.32),smoothstep(.80,.90,q2*.7+q3*.3)*.35);{float nr=1.-smoothstep(30.,110.,d),ts=vn2(w.xy*1.9)*.55+vn2(w.xy*4.3)*.45,tr=sin(w.z*3.1+q2*7.+q1*9.);dr*=mix(.96,.72+.50*smoothstep(.28,.72,ts),nr);dr*=1.-.10*smoothstep(.80,.97,tr)*smoothstep(.985,.93,N.z)*smoothstep(.55,.75,q1+q2*.3)*smoothstep(45.,15.,d);   /* w3-mountain: the terracettes faint, broken and close by only (they read as contour stripes) */}gr=mix(gr,dr,smoothstep(.45,.8,q1)*.35);gr*=.75+.45*q3;
  al=mix(du,gr,clamp(co.g*1.6-.35+(u-.5)*1.7,0.,1.));al=mix(al,dr,clamp(co.r*1.5-.2+(u-.5)*.9,0.,1.));
  vec4 lv=texture(mats,vec3(w.xy*.56,8.));float lc=smoothstep(1.-co.a,1.22-co.a,q2*.45+q3*.55+.12);al=mix(al,lv.rgb*lv.rgb,lv.a*n*lc*.9);al=mix(al,vec3(.17,.10,.045),lc*(1.-n)*.45);
  float st=smoothstep(.80,.62,N.z);vec3 rk=mix(vec3(.13,.105,.07),vec3(.20,.18,.14),texture(road,vec2(w.x+w.y,w.z*3.)*.09).r)*(.35+.9*texture(road,(w.xy+w.zz)*.21).r);al=mix(al,rk,st);
  // w3-mountain: what the hills carry: cattle trails along the contours (bare, a little trodden down either side), erosion gullies down the fall
  // line where it steepens (raw red-brown soil, darker), outcrops' scree; all of them fade as they get finer than a pixel
  {float sl=1.-N.z,tz=w.z/3.6+(vn2(w.xy*.011)-.5)*2.6+(vn2(w.xy*.05)-.5)*.35,fw=fwidth(tz)*3.6,dm=abs(fract(tz)-.5)*3.6,on_=smoothstep(.04,.10,sl)*smoothstep(.45,.25,sl)*step(.38,vn2(w.xy*.017+2.));
   float trl=(1.-smoothstep(.16,.30+fw,dm))*on_*smoothstep(1.6,.5,fw)*(1.-co.a);al=mix(al,du*vec3(1.05,.95,.85),trl*.14);al*=1.-.04*(1.-smoothstep(.3,.7+fw,dm))*on_*(1.-trl);
   vec2 gd=normalize(N.xy+vec2(1e-4)),acr=vec2(-gd.y,gd.x);float ga=dot(w.xy,acr),glv=dot(w.xy,gd),gu=vn2(vec2(ga*.075,glv*.006))*.7+vn2(vec2(ga*.21,glv*.02))*.3;
   float gully=smoothstep(.66,.82,gu)*smoothstep(.10,.30,sl)*smoothstep(.0,.25,1.-fwidth(ga*.075)*4.);al=mix(al,vec3(.20,.13,.075)*(.7+.6*g),gully*.55);}
  al*=co.b*(.72+.5*g);N=normalize(N+vec3(g-.5,texture(road,w.yx*.27).r-.5,0.)*.55);
 }else if(k==29){N=relief(1,v,N,d<90.?1.2:0.);float m=texture(road,v*.37).r,m2=texture(road,v*.09+.3).r;al*=M(1,v)*3.1*(.62+.7*m)*(.85+.3*m2);} // dry sandstone: walls, the winery
 else if(k==33){ // w3-mountain: rock cut into the hill (slopes.js). v: metres along the road, metres up the face; co tints it. The mountain's Franciscan
  // sandstone in thick buff-grey beds with dark shale partings that weather back; joints as wandering fractures (no grid), dark varnish run down from the
  // ledges, grey-green and orange lichen on the tops, iron stain, dust at the foot. Dark enough that the low sun rakes it, not washes it out
  vec2 p=v;float n1=texture(road,p*vec2(.045,.11)).r,n2=texture(road,p*vec2(.21,.43)+.37).r,n3=vn2(p*vec2(.23,.9)+n1*3.);
  float zb=p.y*.58+p.x*.045+n1*1.4,bi=floor(zb),bf=fract(zb),hb=fract(sin(bi*12.989+3.1)*437.585),sh=step(hb,.32);
  N=relief(1,p*vec2(.21,.33)+vec2(n1,n2)*.4,N,d<120.?2.4:0.);
  N=normalize(N+vec3(0.,0.,(smoothstep(.0,.12,bf)-smoothstep(.88,1.,bf))*.35*(1.-sh)));   // each sandstone bed's top catches the light, its foot is in shade
  vec3 sand=mix(vec3(.205,.178,.140),vec3(.165,.158,.148),smoothstep(.3,.7,n3))*(.68+.5*n2),shl=vec3(.092,.086,.080)*(.75+.5*vn2(p*vec2(3.,11.)));
  vec3 r=mix(sand,shl,sh);
  float part=smoothstep(.07,0.,bf)+smoothstep(.93,1.,bf),f1=1.-smoothstep(0.,.022,abs(vn2(p*vec2(.33,.11)+n2*.8)-.5)),f2=(1.-smoothstep(0.,.018,abs(vn2(p*vec2(.10,.45)+3.)-.5)))*step(.45,n2);
  r*=1.-.7*clamp(part*.75+f1*step(.35,n1)+f2*.7,0.,1.);
  float st=smoothstep(.55,.9,vn2(vec2(p.x*1.9,p.y*.11)+n1*1.5))*smoothstep(.25,.75,n3);r=mix(r,vec3(.045,.040,.036),st*.6);
  r=mix(r,vec3(.30,.16,.07),smoothstep(.66,.85,n1*.6+n3*.5)*.32*(1.-sh));
  float top=smoothstep(.1,.7,N.z+.2);r=mix(r,vec3(.24,.25,.20)*(.8+.3*n2),smoothstep(.74,.86,vn2(p*1.9+5.))*top*.45);
  r=mix(r,vec3(.34,.19,.05),smoothstep(.82,.89,vn2(p*3.1+11.))*smoothstep(.4,.8,N.z)*.40);
  r=mix(r,vec3(.25,.21,.16),smoothstep(.9,0.,p.y)*.5);
  r*=.58+.42*smoothstep(-.25,.55,N.z+.3*n2);ao*=.72+.28*smoothstep(0.,1.6,p.y);
  al=r*co.rgb;}
 else if(k==34){ // w3-mountain: old lime stucco, warm cream (the observatory): trowel marks, hairline cracks, rain stain run down under the ledges
  vec3 p=w;float n1=texture(road,(p.xy+p.zz)*.31).r,n2=vn2(vec2(p.x+p.y,p.z)*1.7),n3=vn2(vec2((p.x-p.y)*.9,p.z*.18)),cr=1.-smoothstep(0.,.010,abs(vn2(vec2(p.x+p.y,p.z)*.8+n1)-.5));
  al=al*(.84+.18*n1+.08*n2)*(1.-.20*smoothstep(.55,.85,n3))*(1.-.22*cr*step(.45,n2));N=normalize(N+vec3(n1-.5,n2-.5,0.)*.10);shine=.04;}
 else if(k==35){ // w3-mountain: a dome's painted steel, off-white and matte: faint plate seams (uv 0..1 a plate; the joins across fainter than those up it),
  // streaks of weather run down from the seams and the crown, the paint chalky where the sun gets it
  float e1=min(v.x,1.-v.x),e3=min(v.y,1.-v.y),fw=fwidth(v.x)+fwidth(v.y),seam=(1.-smoothstep(.0,.012+fw,e1))*.10+(1.-smoothstep(.0,.008+fw,e3))*.05,n1=texture(road,w.xy*.4+w.z*.3).r;
  float st=vn2(vec2((w.x+w.y)*2.3+w.z*.05,w.z*.22))*.6+vn2(vec2((w.x-w.y)*5.1,w.z*.6))*.4,run=smoothstep(.55,.85,st);
  al=al*(.93+.07*n1)*(1.-seam)*(1.-.10*run)+vec3(.012,.008,.0)*run;N=normalize(N+vec3(n1-.5,0.,0.)*.04);shine=.10;rough=40.;}
 else if(k==37){ // w3-mountain (land pass): weathered granite, the tors on the ridges: grey, speckled, dark streaks down the faces, lichen on the tops
  vec3 p=w;float n1=texture(road,(p.xy+p.zz)*.21).r,n2=texture(road,(p.yx-p.zz)*.9).r,sp=step(.74,texture(road,(p.xy+p.zz)*3.1).r);
  al=co.rgb*.44*(.80+.35*n1)*(.9+.2*n2);al=mix(al,vec3(.04,.04,.04),sp*.35*smoothstep(40.,8.,d));
  al*=1.-.32*smoothstep(.58,.9,vn2(vec2((p.x+p.y)*2.2,p.z*.3)))*smoothstep(.6,.2,N.z);al=mix(al,vec3(.36,.34,.20),smoothstep(.60,.80,vn2(p.xy*.7+p.z))*smoothstep(.3,.8,N.z)*.55);
  N=normalize(N+vec3(n1-.5,n2-.5,0.)*.30);}
 else if(k==38){ // w3-mountain: a lit window of the observatory's hall, and the room behind it: v 0..1 across the sash, 0 at the arch's spring and 1 at the sill
  // (the arch's head above, v.y < 0). A lamplit wall, bookcases with their rows of books below, a framed painting over them (a landscape or a
  // portrait, by the window), a lamp's pool of light; the glass takes a little of the sky. Dark glass by day, lit as the evening comes on (as k 32)
  float x=v.x,y=v.y,sd=h2(floor(w.xy/1.4)+.5),sd2=fract(sd*17.3),fw=fwidth(x)*2.;vec2 lp=vec2(.5+.25*(sd2-.5),.02);
  vec3 wall=mix(vec3(.42,.27,.13),vec3(.30,.20,.12),step(.5,sd2))*(.55+.75*exp(-dot(vec2(x,y)-lp,vec2(x,y)-lp)*5.));
  vec3 rm=wall;float b0=.46+.08*sd;
  if(y>b0){float r=(y-b0)/.145,ri=floor(r),rf=fract(r),bx=x*(22.+6.*sd),bi=floor(bx),bh=h2(vec2(bi,ri+sd*9.)),tall=.55+.4*fract(bh*7.1);
   vec3 bk=bh<.25?vec3(.34,.07,.05):bh<.45?vec3(.09,.17,.10):bh<.62?vec3(.30,.20,.10):bh<.78?vec3(.08,.09,.20):vec3(.38,.30,.16);
   rm=mix(vec3(.05,.03,.02),bk*(.65+.5*fract(bh*13.)),step(1.-tall,rf)*step(.08,fract(bx))*step(.1,rf));rm=mix(rm,vec3(.14,.08,.04),step(rf,.09));
   rm*=.55+.45*exp(-pow(x-lp.x,2.)*3.);}
  if(x<.07||x>.93)rm=mix(rm,vec3(.10,.06,.03),step(b0-.04,y));
  {vec2 c=vec2(.5,.12+.04*sd),hs=vec2(.17+.06*sd2,.15);vec2 q=abs(vec2(x,y)-c);float fr=step(q.x,hs.x)*step(q.y,hs.y),inn=step(q.x,hs.x-.03)*step(q.y,hs.y-.035);
   vec2 u=(vec2(x,y)-c+hs-.035)/(2.*hs-.07);vec3 pic;
   if(sd2<.55){pic=mix(vec3(.55,.48,.38),vec3(.30,.38,.52),smoothstep(.55,.0,u.y));float hl=.55+.1*sin(u.x*9.+sd*6.)+.05*sin(u.x*23.);pic=mix(pic,vec3(.22,.20,.10),step(hl,u.y));pic=mix(pic,vec3(.12,.13,.07),step(hl+.18+.05*sin(u.x*15.),u.y));}
   else{pic=vec3(.16,.10,.06);vec2 f=(u-vec2(.5,.42))*vec2(1.,.8);pic=mix(pic,vec3(.55,.40,.30),smoothstep(.17,.15,length(f)));pic=mix(pic,vec3(.06,.05,.05),step(.62,u.y)*smoothstep(.42,.36,abs(u.x-.5)));}
   rm=mix(rm,mix(vec3(.42,.30,.10),pic,inn),fr);}
  float cs=step(y,.0)*(.6+.6*exp(-pow(x-.5,2.)*8.));rm=mix(rm,vec3(.55,.42,.26)*cs,step(y,-.02)*.5);
  vec3 R=reflect(-E,N);float F=.04+.96*pow(1.-max(dot(E,N),0.),5.);vec3 c=mix(rm*.08+vec3(.010,.012,.018),rm*(3.0+1.6*smoothstep(.7,1.,dyNight.x)),max(dyNight.y,.55))+dySkyCol(R)*(F*.5+.03);   // the lamps are on inside by the time we get there
  frag=vec4(dyTone(dyHaze(c,w,eye)),1.);return;}
 else if(k==36){ // w3-mountain: the summit car park's asphalt. v: metres across (the road's frame) and along from the lot's start. Sun-greyed, worn,
  // oil in the middle of each bay, white bay lines worn where the tyres cross them; two rows of bays, nose to the wall and to the kerb
  vec2 p=w.xy;float a=texture(road,p*.37).r,b=texture(road,p*.071).r,c=texture(road,p*2.3).r,x=v.x,y=v.y;
  al=vec3(.105,.102,.096)*(.80+.30*a)*(.86+.26*b)*(.9+.2*c);
  float o1=step(-25.7,x)*step(x,-20.2),o2=step(-9.9,x)*step(x,-4.4)*step(14.,y)*step(y,40.5),st=max(o1,o2)*step(4.,y)*step(y,48.3),sp=2.75,ly=abs(fract((y-9.625)/sp+.5)-.5)*sp;
  float fw=fwidth(y)+fwidth(x),ln=(1.-smoothstep(.055,.075+fw,ly))*st,hd=(1.-smoothstep(.055,.075+fw,min(abs(x+20.2),abs(x+9.9))))*step(4.,y)*step(y,48.3)*(abs(x+9.9)<.5?step(14.,y)*step(y,40.5):1.);
  float wear=smoothstep(.15,.6,vn2(p*1.9)*.6+vn2(p*7.)*.4);al=mix(al,vec3(.70,.69,.64),max(ln,hd)*wear);
  float oil=smoothstep(.55,.85,vn2(p*.8+3.))*smoothstep(.9,.25,abs(ly-1.375))*st;al*=1.-.35*oil;
  ao=1.;for(int i=0;i<carN;i++){vec2 q=w.xy-cars[i].xy;vec2 cc=vec2(q.x*cars[i].w-q.y*cars[i].z,q.x*cars[i].z+q.y*cars[i].w);ao*=1.-.72*exp(-pow(abs(cc.x)/.95,4.)-pow(abs(cc.y)/2.15,6.));}
  N=normalize(N+vec3(a-.5,b-.5,0.)*.10);shine=.04+.10*oil;rough=30.;}
 else if(k==11){vec3 pk=M(5,v);al*=mix(vec3(dot(pk,vec3(.4))),pk,.38)*5.2*(.7+.6*texture(road,v*.2).r);}
 else if(k==12){al*=M(6,v)*2.2;}
 else if(k==13){ // painted boards: v in metres
  float b=fract(v.y/.16);al*=(.84+.16*smoothstep(0.,.16,b))*(.82+.3*texture(road,v*.23).r);N=normalize(N+vec3(0.,0.,.35*smoothstep(.2,0.,b)));}
 else if(k==15){ // the hills beyond the detailed ground: w4-vineyard's routes/shared/hills.js (as Taurus), so the interior's hills are one look.
  // co = [oak wood, chaparral, rock, tone] from the land's shape (land.js terrain(), HILLS.cover)
  al=hlSurf(w,N,co,d,dySunD);
 }else if(k==16){shine=.25;rough=80.;} // painted metal
 else if(k==18){vec2 p=w.xy;float st=step(.5,fract(v.x/5.2));vec3 t=M(4,p*.16);float l=dot(t,vec3(.45));al=mix(t,vec3(.6,1.,.32)*l,.75)*vec3(.92,1.05,.8)*co.rgb*(.84+.22*st)*(.8+.4*texture(road,p*.05).r);
  vec4 lv=texture(mats,vec3(p*.28,8.));al=mix(al,lv.rgb*lv.rgb,lv.a*smoothstep(.52,.30,texture(road,p*.013).r)*smoothstep(80.,30.,d));thin=.25;}
 else if(k==19){frag=vec4(dyTone(dyHaze(al,w,eye)),1.);return;} // far things with their own light
 else if(k==32){ // a lamp, a lit window: dark glass by day, its own light as the evening comes on (dayNight.y); co.a shortens the haze's distance, as k 31
  vec3 he=eye+(w-eye)*co.a,c=mix(al*.12+vec3(.012,.014,.02),al*(2.6+1.8*smoothstep(.7,1.,dyNight.x)),dyNight.y);frag=vec4(dyTone(dyHaze(c,he,eye)),1.);return;}
 // far land, the city and the bridge, lit by the low sun (horizon() in coast.js): co.a shortens the distance the haze sees, so the ranges one behind the other
 // still part, paler and bluer as they go; v.y runs up a face to its crest (1), whose edge catches the sun where it faces it; v.x < -.5: a light of its own
 else if(k==31){vec3 he=eye+(w-eye)*co.a;if(v.x<-.5){frag=vec4(dyTone(dyHaze(al,he,eye)),1.);return;}
  float t1=vn2(w.xy*.0045),t2=vn2(w.xy*.019+3.),ch=smoothstep(.42,.72,t2*.6+t1*.4+(1.-v.y)*.12);al*=.78+.3*t1;al=mix(al,al*vec3(.40,.44,.34),ch*.75); // dark scrub in patches
  float sl=max(dot(N,dySunD),0.),rim=smoothstep(.80,1.,v.y)*pow(max(dot(normalize(N.xy+vec2(1e-4)),normalize(dySunD.xy)),0.),1.5);
  vec3 lc=al*(dySunC*(sl*1.05+rim*.5)+dyAmb(N)*.62);frag=vec4(dyTone(dyHaze(lc,he,eye)),1.);return;}
 else if(k==20){al*=M(7,v)*2.4;}
 else if(k==21){al*=.4+.9*texture(road,v).r;vec3 l=M(3,v*.6);al*=.5+l*2.4;} // earth and gravel
 else if(k==23){al*=.82+.18*texture(road,v*2.).r;thin=1.;} // cloth in the sun: umbrellas, linen, the sheet; the light comes through it
 else if(k==25){ // the vineyard's ground: rows north to south every 2.6 m (x = 2.6 k + 1.3 under the vines). co.r: how much of it is vineyard, co.b brightness
  ao=1.;vec2 p=w.xy;float u=texture(road,p*.021).r,g=texture(road,p*.31).r,q1=vn2(p*.055),q3=vn2(p*.6),r=fract((p.x-1.3)/2.6+.5)-.5,fw=fwidth(p.x)/2.6;
  vec3 earth=M(3,p*.19)*vec3(1.16,.88,.64)*(.75+.5*q3),grass=mix(M(4,p*.15)*vec3(.42,.60,.22),mix(M(4,p*.13),vec3(dot(M(4,p*.13),vec3(.5))),.6)*vec3(.92,.66,.30),.55+.3*q1)*(.7+.5*q3);
  float lane=smoothstep(.10,.30,abs(r)),strip=smoothstep(.40,.22,abs(r));vec3 row=mix(earth*.62,grass,lane*.85*(.4+.6*smoothstep(.3,.7,u)));
  // far off the rows are a pattern: the leaves of the row over its strip, its shadow on the side away from the sun
  vec3 leaf=mix(vec3(.36,.24,.05),vec3(.30,.22,.06),q1)*(.8+.5*g),avg=mix(row,leaf,.62)*.9;
  // seen from further off it is blocks: each a little different (older vines, another grape, turning earlier), with dirt lanes between them every 90 m and every 24 rows
  {vec2 pc=floor(vec2((p.x-1.3)/62.4,p.y/90.));float ph=vn2(pc*1.37+.5),bh=fract(pc.x*.7548776+pc.y*.5698403+.31);vec3 bt=bh<.3?vec3(1.12,.74,.72):bh>.75?vec3(.85,1.06,1.):vec3(1.);
   avg*=mix(vec3(.84,.86,.88),vec3(1.10,1.04,.92),ph)*(.88+.24*vn2(p*.004))*bt;leaf*=bt;
   float ln=max(1.-smoothstep(1.8,3.,abs(fract(p.y/90.)*90.-45.)),1.-smoothstep(1.2,2.2,abs(fract((p.x-1.3)/62.4)*62.4-31.2)));avg=mix(avg,earth*.78,ln*.9);}float fr=smoothstep(.12,.32,fw),m=co.r*(1.-smoothstep(.0,.08,abs(r)+.0))*(1.-fr);
  al=mix(mix(row,leaf,(1.-smoothstep(.16,.24,abs(r)))*smoothstep(.04,.10,fw)*(1.-fr)*.9),avg,fr);al=mix(grass*mix(1.,.9,q1),al,co.r);
  float sh=smoothstep(-.06,.30,r*sign(dySunD.x))*(1.-smoothstep(.30,.45,abs(r)));al*=1.-.35*co.r*sh*smoothstep(.02,.08,fw)*(1.-fr);
  al*=co.b*(.72+.5*g);N=normalize(N+vec3(g-.5,texture(road,p.yx*.27).r-.5,0.)*.45);
 }else if(k==26){ // the estate road: packed dirt, pale in the middle of each lane where the wheels go, gravel and dust at the sides. v = metres across and along
  float x=v.x,y=v.y,u=texture(road,v*.061).r,g=texture(road,v*.79).r,g2=texture(road,v*2.3).r;
  vec3 dirt=M(3,v*.23)*vec3(1.22,.95,.68),dust=vec3(.29,.225,.155);al=mix(dirt,dust,.40)*(.80+.40*u)*(.9+.2*g2);ao=1.;
  float trk=exp(-pow((abs(abs(x)-1.6)-.82)/.55,2.)),mid=exp(-pow(x/.6,2.));al=mix(al,dust*1.18,trk*.35);al=mix(al,dirt*.75,mid*.25*(.5+.5*u));
  float grv=step(.80,texture(road,v*3.7).r)*(.6+.4*g);al=mix(al,vec3(.34,.31,.27)*(.7+.5*g2),grv*.45);float edge=smoothstep(co.b*4.-1.,co.b*4.+.6,abs(x)+(u-.5)*.9);al=mix(al,M(4,v*.15)*vec3(.80,.62,.30),edge*.6);
  for(int i=0;i<carN;i++){vec2 q=w.xy-cars[i].xy;vec2 c=vec2(q.x*cars[i].w-q.y*cars[i].z,q.x*cars[i].z+q.y*cars[i].w);ao*=1.-.72*exp(-pow(abs(c.x)/.95,4.)-pow(abs(c.y)/2.15,6.));}
  N=normalize(N+vec3((g-.5)*.22,(u-.5)*.12,0.));
 }else if(k==27){ // a row of vines: the strip of leaves; co tints it (gold, rust, a little green)
  vec4 q=vineLeaf(v,w),gp=grape(v,w);cv=max(cover(q.a,.45),cover(gp.a,.5));if(cv<.02)discard;
  if(gp.a>.5&&(q.a<.45||v.y<.27)){al=gp.rgb*gp.rgb;N=normalize(G+vec3(0.,0.,.4));ao=.65;}
  else{al=q.rgb*q.rgb*co.rgb*1.15;thin=1.;N=normalize(mix(N,G,.35)+vec3(0.,0.,.25));ao=mix(.55,1.,clamp(v.y*1.3,0.,1.));}
 }else if(k==28){ // the trees' own picture: clumps of oak leaves, whole oaks and cypresses far off. N: from the crown's middle; co.a: how much sky a clump sees
  vec4 q=texture(oak,v);cv=cover(q.a,.5);if(cv<.02)discard;al=q.rgb*q.rgb*co.rgb;N=normalize(nn);ao=co.a;
 }
 else if(k==14){ // the bay
  vec2 p=w.xy;float t=time;vec3 n=vec3(0.);for(int i=0;i<6;i++){float f=float(i),s=.03*pow(2.15,f);vec2 q=p*s*mat2(.8,.6,-.6,.8)+t*vec2(.13,.08)*(1.+f*.45);n.xy+=(vec2(vn2(q),vn2(q+31.))-.5)*(f<1.5?.45:1.)*(1.-smoothstep(120.*(6.5-f),420.*(6.5-f),d));}
  // the swell of the Pacific, long and from the north-west, under the chop
  float sw1=sin(dot(p,vec2(.55,.83))*.085-t*.95+vn2(p*.004)*3.),sw2=sin(dot(p,vec2(.72,.69))*.14-t*1.3);n.xy+=vec2(.55,.83)*sw1*.16*(1.-smoothstep(300.,1500.,d))+vec2(.72,.69)*sw2*.07*(1.-smoothstep(150.,700.,d));
  N=normalize(vec3(n.xy*.34,1.));float F=.03+.97*pow(1.-max(dot(E,N),0.),5.);vec3 R=reflect(-E,N);R.z=abs(R.z)+.02;
  vec3 deep=vec3(.010,.050,.082)*(1.+.25*smoothstep(.1,.9,co.r));float lane=vn2(p*vec2(.0016,.006));
  vec3 c=deep*(1.+.35*lane)+dySkyCol(R)*F*.9;c+=vec3(3.8,2.0,.75)*pow(max(dot(R,dySunD),0.),140.)*(.5+1.6*step(.5,vn2(p*.21+t)));
  // kelp: dark beds lying on the water a little way out
  float kp=smoothstep(.25,.5,co.r)*(1.-smoothstep(.85,.97,co.r))*smoothstep(.60,.70,vn2(p*.045)*.62+vn2(p*.27)*.38);c=mix(c,vec3(.020,.016,.006)+dySkyCol(R)*F*.25,kp*.8);
  c=dyHaze(c,w,eye);frag=vec4(dyTone(c),1.);return;}
 else if(k==17){ // creek water: v.x across, v.y along
  float f=texture(road,vec2(v.x*.7,v.y*.16-time*.22)).r,f2=texture(road,vec2(v.x*2.1,v.y*.45-time*.5)).r,fo=smoothstep(.62,.95,f*.6+f2*.5+co.r*.35);
  al=mix(vec3(.035,.055,.04),vec3(.8,.84,.82),fo);shine=.9*(1.-fo);rough=220.;N=normalize(N+vec3(f-.5,f2-.5,0.)*.4);}
 else if(k==30){ // the coast's ground (Cancer's k 26). co: r dry grass, g ice plant (on the land) or sand (on the shore), b brightness, a the shore below the cliff
  ao=1.;vec2 p=w.xy;float q1=vn2(p*.055),q2=vn2(p*.17+4.),q3=vn2(p*.6),g=texture(road,p*.31).r,u=texture(road,p*.021).r,nr=1.-smoothstep(30.,120.,d);
  // October grass, gold and straw, greener in the hollows and on the side away from the sun; dark clumps of coyote brush
  vec3 gt=M(4,p*.13);float gl=dot(gt,vec3(.333)),sh=clamp(-dot(N.xy,normalize(dySunD.xy))*2.2,0.,1.);
  vec3 gold=mix(vec3(gl),gt,.35)*vec3(.92,.66,.30)*(.50+.55*g*u+.25*q3)*(.8+.4*co.r);
  vec3 grn=M(4,p*.15)*vec3(.50,.56,.26)*(.8+.4*q2);
  vec3 c1=mix(gold,grn,clamp((1.-co.r)*.9+sh*.35-.15,0.,1.)*.75);
  c1*=mix(.92,.55+.95*smoothstep(.25,.75,vn2(p*1.9)*.55+vn2(p*4.3)*.45),nr);
  float br=smoothstep(.62,.74,vn2(p*.31)*.55+vn2(p*1.07+2.)*.28+sh*.30+(1.-co.r)*.12)*(1.-co.a);
  vec3 bush=vec3(.050,.066,.032)*(.6+.9*vn2(p*2.7))*(.85+.3*q2);c1=mix(c1,bush,br*.92);
  // ice plant: thick mats at the cliff's edge, green going red, now and then a pink flower
  float ip=co.g*(1.-co.a)*smoothstep(.30,.50,vn2(p*.37)*.65+vn2(p*1.6)*.35+co.g*.25);
  vec3 ice=mix(vec3(.030,.062,.016),vec3(.075,.040,.020),smoothstep(.55,.9,vn2(p*2.4+7.)))*(.75+.55*vn2(p*6.3));ice=mix(ice,vec3(.45,.14,.30),smoothstep(.88,.93,vn2(p*8.7))*smoothstep(.6,.75,vn2(p*.9))*.6);
  c1=mix(c1,ice,ip);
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
  float wet=smoothstep(.85,.35,wz)*co.a;al*=1.-.42*wet;al=mix(al,al*vec3(.55,.75,.45),smoothstep(1.3,.6,wz)*smoothstep(.2,.6,wz)*(1.-smoothstep(.35,.65,co.g))*co.a*.8);
  float film=smoothstep(sw+.03,sw-.05,wz)*co.a;shine=film*.8+wet*.18;rough=film>.5?260.:60.;
  float lace=smoothstep(.05,0.,abs(wz-sw))*smoothstep(.35,.65,texture(road,p*.35+time*.02).r);al=mix(al,vec3(.62,.64,.64),lace*co.a);
  al*=co.b*(.80+.36*g);
 }
 else if(k==24){vec2 p=w.xy;float a=texture(road,p*.11).r,b=texture(road,p*.73).r,r2=vn2(p*vec2(.9,2.6)+vn2(p*.2)*3.);al*=vec3(1.08,.98,.82)*(.80+.25*a+.18*b)*(.94+.12*r2);N=normalize(N+vec3(b-.5,a-.5,0.)*.12);} // sand
 float nl=max(dot(N,dySunD),0.),vis=k==15?1.:dySun(w,k==2||k==4||k==27||k==28?dySunD:G,nl);
 vec3 c;
 if(thin>.5){float bk=max(-dot(N,dySunD),0.),look=pow(max(dot(-E,dySunD),0.),3.);
  c=al*(dySunC*vis*(.22+.55*nl+.30*bk)+dyAmb(vec3(N.xy*.6,.55))*ao)+al*al*dySunC*vis*(look*1.1+bk*.35);}
 else if(k==28){float wr=max((dot(N,dySunD)+.55)/1.55,0.),lk=max(dot(-E,dySunD),0.),rim=pow(1.-abs(dot(N,E)),2.),sa=co.a*smoothstep(.04,.2,co.a);vis=.30+.70*vis;ao=.42+.58*ao;c=al*(dySunC*wr*vis*(.55+.45*ao)+dyAmb(N)*ao*1.2)+al*dySunC*vis*vec3(1.2,1.,.68)*(pow(lk,3.)*(.25+.45*sa)+pow(lk,1.5)*rim*.5*sa);}   // w3-coast: against a low sun the leaves let it through, warm, brightest round the crown's edge; undersides lit by the sky, never black
 else c=al*(dySunC*nl*vis+dyAmb(N)*ao);
 if(k==15||k==10)c=hlLight(c,al,N,nl);   // w3-mountain: the shaded side of a hill olive and blue-grey (shared hills)
 if(wet>0.||shine>0.){vec3 R=reflect(-E,N);float F=.04+.96*pow(1.-max(dot(E,N),0.),5.);vec3 ev=dyEnv(R);float H=max(dot(R,dySunD),0.);
  c+=wet*(ev*F*.85+dySunC*vis*(pow(H,90.)*1.1));c+=shine*(ev*(F+.05)+dySunC*vis*pow(H,rough)*1.4);}
 // the Porsche's head lamps on the road ahead (lamp: where the car is; cars[0].zw: the way it points), when they are on
 if(dyNight.z>0.){vec2 q=w.xy-cars[0].xy,f=cars[0].zw;float a=dot(q,f),sd=dot(q,vec2(f.y,-f.x)),dz=w.z-lamp.z;
  float pool=smoothstep(2.5,9.,a)*exp(-a/26.)*exp(-pow(sd/(.8+a*.17),2.))*smoothstep(4.,1.5,abs(dz+a*.0))*(.45+.55*max(N.z,0.));
  c+=al*vec3(2.3,2.1,1.75)*pool*dyNight.z*.75;}
 frag=vec4(dyTone(dyHaze(c+add_,w,eye)),cv);}`);   // cv: the leaves' coverage (alpha to coverage, render polish)
// light in the air: shafts, mist, spray. Drawn last, added to or laid over the picture
const airPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=4) in float e;uniform mat4 vp;out vec2 v;out vec3 w;out vec4 co;flat out int k;
void main(){w=a;v=b;co=c;k=int(e+.5);gl_Position=vp*vec4(a,1.);}`,`in vec2 v;in vec3 w;in vec4 co;flat in int k;uniform sampler2D road;uniform vec3 eye;uniform float time;out vec4 frag;
void main(){float d=length(w-eye),n=texture(road,vec2(w.x+w.y,w.z*1.4)*.013+vec2(time*.003,-time*.002)).r,m=texture(road,vec2(w.x-w.y,w.z*2.)*.031-vec2(time*.006,0.)).r,a;
 if(k==3){ // surf: v.x metres out from the water's edge, v.y along the shore; co.r how rocky. Sets of waves come in, break and run up
  float x=v.x,y=v.y,t=time,f=0.,lace=texture(road,w.xy*.075+vec2(t*.012,0.)).r*.55+texture(road,w.xy*.29-vec2(0.,t*.03)).r*.45,rk=co.r;
  for(int i=0;i<3;i++){float fi=float(i),q=fract(t/11.+fi/3.+.22*sin(y*.011+fi*2.1)+y*.0007),xc=40.*(1.-q)-2.5,brk=smoothstep(22.+10.*rk,9.,xc)*smoothstep(-2.,1.,xc);
   float crest=exp(-pow((x-xc)/(.7+1.2*brk),2.)),trail=step(xc,x)*exp(-(x-xc)/(2.5+7.*q));
   f+=brk*(crest*1.1+trail*.75*smoothstep(.30,.62,lace+.25*(1.-q)))+(1.-brk)*crest*.10*smoothstep(30.,15.,xc);}
  f+=smoothstep(5.+4.*rk,0.,x)*smoothstep(-2.5,.3,x)*smoothstep(.34,.62,lace)*(.55+.4*rk);
  f*=smoothstep(42.,30.,x);
  a=clamp(f,0.,1.)*smoothstep(2600.,250.,d)*(.55+.45*smoothstep(.25,.75,lace));float tq=smoothstep(26.,2.,x)*smoothstep(-1.,2.,x)*.10*smoothstep(1800.,200.,d);frag=vec4((vec3(.80,.84,.85)*a+vec3(.02,.16,.15)*tq*(1.-a))*co.a,a*co.a);return;}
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
 c=mix(c,vec3(1.75,.78,.30),exp(-z*14.)*(.15+.85*pow(g,3.))*max(0.,1.-.95*dyNight.x)*(1.-.8*clamp((dyNight.w-1.)*4.5,0.,1.)));
 if(d.z>.015){vec2 p=d.xy/(z+.14)*.95+vec2(time*.0025,0.);float n=fb(p*vec2(1.15,1.5)),m=fb(p*vec2(1.15,1.5)+dySunD.xy*.22),cl=smoothstep(.555,.74,n+.10*(vn(p*.33+5.)-.5))*smoothstep(.02,.12,d.z),lit=clamp(.62+(n-m)*3.4,0.,1.);
  vec3 cc=mix(vec3(.30,.22,.34),vec3(1.95,.86,.48)*min(dyNight.w,1.)+vec3(.25,.12,.10)*(1.-min(dyNight.w,1.)),lit)*(1.+1.8*pow(g,5.)*min(dyNight.w,1.))*mix(1.,.16,dyNight.x);cc=mix(cc,vec3(.98,.98,1.)*(.72+.38*lit),clamp((dyNight.w-1.)*4.5,0.,1.));c=mix(c,cc,cl*.70);}
 if(d.z>.05&&dyNight.x>.5){vec2 sp=floor(vec2(atan(d.x,d.y)*260.,asin(d.z)*260.));float st=h2(sp);c+=vec3(.9,.92,1.)*step(.9975,st)*smoothstep(.5,1.,dyNight.x)*(.4+.6*h2(sp+7.))*smoothstep(.05,.25,d.z);}
 c+=(vec3(6.,2.6,.8)*smoothstep(.99935,.99968,g)+vec3(1.,.45,.15)*(1.2*pow(g,260.)+.4*pow(g,30.)))*dyNight.w;frag=vec4(dyTone(c/max(dyAir.w,1.)),1.);}`);
// the sky keeps its own sunset colours (no sun term, w 0) and goes dark down the far side, with the evening
function daySky(){
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);const u=use(skyPr,['road']);const sx=typeof W!=='undefined'&&(W.ph==='drive'||W.ph==='view')?dayNight[0]:0;if(u.dyNight)gl.uniform4f(u.dyNight,sx,dayNight[1],dayNight[2],dayNight[3]>1?dayNight[3]:0);if(u.dyAir)gl.uniform4f(u.dyAir,...dayAir);gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform1f(u.time,envT);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)}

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
 dayAir=airHere(s);dayWood=woodOf(s);if(typeof nightNow==='function')dayNight=nightNow(s);
 const f=unit([fwd[0],fwd[1],0]),me=surface(s,x,yaw),g=add(eye,mul(f,15));g[2]=me[14]+.5;aim(smNear,g);const g2=add(eye,mul(f,84));g2[2]=height(s+78);aim(smFar,g2);
 shadowPass(smNear,{me},t);shadowPass(smFar,null,t);
 gl.viewport(0,0,scene.width,scene.height);daySky();
 const list=visible();let u=use(envPr,TEX);DAYLIGHT.bind(u);bindArrays(u);gl.uniform3fv(u.lamp,me.slice(12,15));gl.uniform1f(u.time,t);gl.uniformMatrix4fv(u.mdl,false,I);
 const C=[[me[12],me[13],sin(heading(s)+yaw),cos(heading(s)+yaw)],...fleetList.filter(e=>e.d<80).map(e=>[e.M[12],e.M[13],e.M[4],e.M[5]])].slice(0,8);gl.uniform4fv(u['cars[0]'],new Float32Array(C.flat()));gl.uniform1i(u.carN,C.length);
 A2C(1);for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n);drawnQuads+=c.n/6}A2C(0);
 pieces(null,u);gl.uniformMatrix4fv(u.mdl,false,I);
 headDraw(t);   // w3-head: the shared Ascension Head and bridge (head.js)
 if(typeof FARWORLD==='object')FARWORLD.page('capricorn',{s,skip:{bridge:1},frame:CAPHEAD.frame});   // w3-farworld: the one far world (routes/shared/farworld.js); its frame follows s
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
