// ---------- LIBRA: geometry kit, materials, light baking, mirror passes, sky. Keep Up's (../keep-up/world.js), with these changes: ----------
// a group may have hide() (drawn only while it returns false: the front doors' leaves, one group to each angle); groups that only a car beyond DROP
// metres would see (downtown, which this road never reaches) are not uploaded; the tower clock says twenty-five past seven; Beaumont Street's
// asphalt (co.r 2) has no lines and no bridge seams; three more materials (35 black lacquer, 36 a lit room, 37 painted canvas); a last band of
// blue low in the west; and folkInView() draws this page's own people (people.js) as well.
// For the race to Orpheus at 10 PM (lines.js, steps.js, ../shared/quarters.js): all of downtown is kept (DROP), but not what stands where
// Orpheus's street is (KEEP, lines.js, asked of every triangle, lamp and halo while Keep Up's pieces are built); on the race's line the head
// lamps' pool is put in the road's own metres and the pieces in view go by Keep Up's (drawEnvironment); Orpheus's street (ocity.js) is drawn last.
const DROP=9400;
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
// Fixed lattice noise. Nothing here uses the shared random stream.
const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}

// ===== the kit: K.q and friends write quads into the current chunk =====
const K=(()=>{
 let buf=new Float32Array(9*6*4096),n=0,addb=new Float32Array(9*6*512),m=0,opt={};
 const raw=[],lamps=[],glows=[];
 function vert(w,u,v,c,k){
  if(k>=100){if(m+9>addb.length){const t=new Float32Array(addb.length*2);t.set(addb);addb=t}
   addb[m]=w[0];addb[m+1]=w[1];addb[m+2]=w[2];addb[m+3]=u;addb[m+4]=v;addb[m+5]=c[0];addb[m+6]=c[1];addb[m+7]=c[2];addb[m+8]=k;m+=9;return}
  if(n+9>buf.length){const t=new Float32Array(buf.length*2);t.set(buf);buf=t}
  buf[n]=w[0];buf[n+1]=w[1];buf[n+2]=w[2];buf[n+3]=u;buf[n+4]=v;buf[n+5]=c[0];buf[n+6]=c[1];buf[n+7]=c[2];buf[n+8]=k;n+=9}
 // A,B,C,D go round the quad; uv=[u at A and D, v at A and B, u at B and C, v at C and D]
 function q(A,B,C,D,c,k=0,uv=[0,0,1,1]){const [x,y,r,b]=uv;vert(A,x,y,c,k);vert(B,r,y,c,k);vert(C,r,b,c,k);vert(A,x,y,c,k);vert(C,r,b,c,k);vert(D,x,b,c,k)}
 // the same with a free uv for each corner
 function q4(A,B,C,D,a,b,c,d,col,k=0){vert(A,...a,col,k);vert(B,...b,col,k);vert(C,...c,col,k);vert(A,...a,col,k);vert(C,...c,col,k);vert(D,...d,col,k)}
 function tri(A,B,C,a,b,c,col,k=0){vert(A,...a,col,k);vert(B,...b,col,k);vert(C,...c,col,k)}
 // round bar from A to B
 function post(P,Q,r,c,sides=6,r2=r,k=0){
  const t=unit(sub(Q,P)),u=unit(cross(t,abs(t[2])>.91?[1,0,0]:up)),v=cross(u,t),o=i=>add(mul(u,cos(TAU*i/sides)),mul(v,sin(TAU*i/sides)));let h=o(0);
  for(let i=1;i<=sides;i++){const l=o(i),col=k===7?c:mul(c,.72+.3*h[0]+.17*h[2]);q(add(P,mul(h,r)),add(P,mul(l,r)),add(Q,mul(l,r2)),add(Q,mul(h,r2)),col,k,[(i-1)/sides,1,i/sides,0]);h=l}}
 // frames: u to the right, v forward, z up. At a road point, or at any world point with a compass heading (radians, 0 = +y, clockwise)
 function frameAt(o,h){const U=[cos(h),-sin(h)],V=[sin(h),cos(h)];return (u,v,z)=>[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v,o[2]+z]}
 const frame=(s,x=0)=>frameAt(at(s,x),heading(s));
 // box in a frame, faces shaded a little by side; uv repeats on each side unless given
 function box(F,u0,v0,z0,u1,v1,z1,c,k=5,uv=[0,0,1,1],lid=c,kl=k){
  q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,k,uv);q(F(u1,v1,z1),F(u0,v1,z1),F(u0,v1,z0),F(u1,v1,z0),mul(c,.9),k,uv);
  q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),mul(c,.78),k,uv);q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),mul(c,.84),k,uv);
  q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),lid,kl,uv);q(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0),mul(c,.45),k,uv)}
 // lamp: light baked into every surface within R metres. glow: the visible halo of a light source, hidden by whatever stands in front of it
 const kept=p=>!(KU&&typeof KEEP==='function')||KEEP(p[0],p[1]);
 const lamp=(p,c,I=1,R=16)=>{if(kept(p))lamps.push({p,c:mul(c,I),R})};
 const glow=(p,c,r=1,range=0)=>{if(kept(p))glows.push({p,c,r,range,from:opt.from??-1e9,to:opt.to??1e9})};
 function pack(a,n){
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i+=9)for(let j=0;j<3;j++){lo[j]=min(lo[j],a[i+j]);hi[j]=max(hi[j],a[i+j])}
  return {a:a.slice(0,n),c:mul(add(lo,hi),.5),rad:hypot(...sub(hi,lo))*.5}}
 // KEEP (lines.js): while Keep Up's pieces are built (KU 1), only the triangles whose middle it keeps
 function keep(a,k){if(!(KU&&typeof KEEP==='function'))return k;let o=0;for(let t=0;t<k;t+=27){if(!KEEP((a[t]+a[t+9]+a[t+18])/3,(a[t+1]+a[t+10]+a[t+19])/3))continue;if(o!==t)a.copyWithin(o,t,t+27);o+=27}return o}
 function put(){n=keep(buf,n);m=keep(addb,m);if(n)raw.push({...opt,...pack(buf,n)});if(m)raw.push({...opt,blend:1,...pack(addb,m)});n=m=0}
 // everything written inside fn shares these options: from/to = the stretch of road (player s) in which it can be drawn,
 // far = draw distance in metres (default: the fog), bay = also mirrored in the bay water, flat = not mirrored in the wet road
 function group(o,fn){put();const was=opt;opt={...was,...o};fn();put();opt=was}
 // kroad-speed (24 Dec): the light bake, one chunk at a time, in a small function of its own (WebKit compiles it well; inside done() it ran 4x
 // slower; as ../keep-up/world.js). The same lamps in the same order, from flat arrays: LP = x,y,z,R²,r,g,b per lamp, and the 32 m cells as one grid over the lamps'
 // extent (lamp indices LI[CS[c]..CS[c+1]]). Same sums, same bytes as the Map of lamp objects it replaces
 function bake(a,b,N,lit,G){
  const {cell,i0,GW,GH,CS,LI,LP}=G;
  for(let t=0;t<N;t+=3){
   const o=t*9;let nx=(a[o+10]-a[o+1])*(a[o+20]-a[o+2])-(a[o+11]-a[o+2])*(a[o+19]-a[o+1]),ny=(a[o+11]-a[o+2])*(a[o+18]-a[o])-(a[o+9]-a[o])*(a[o+20]-a[o+2]),nz=(a[o+9]-a[o])*(a[o+19]-a[o+1])-(a[o+10]-a[o+1])*(a[o+18]-a[o]);
   let nl=-1;
   for(let i=o;i<o+27;i+=9){
    let r=0,g=0,bl=0;
    if(lit){const x=a[i],y=a[i+1],ci=floor(x/cell)-i0,cj=floor(y/cell)-G.j0;
     if(ci>=0&&ci<GW&&cj>=0&&cj<GH){const c=ci*GH+cj,qe=CS[c+1];let q=CS[c];
      if(q<qe){if(nl<0){nl=hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl}const z=a[i+2];
       for(;q<qe;q++){const L=LI[q]*7,dx=LP[L]-x,dy=LP[L+1]-y,dz=LP[L+2]-z,d2=dx*dx+dy*dy+dz*dz,R2=LP[L+3];if(d2<R2){let w=1-d2/R2;w*=w*(.3+.7*abs(nx*dx+ny*dy+nz*dz)/(sqrt(d2)+.01));r+=LP[L+4]*w;g+=LP[L+5]*w;bl+=LP[L+6]*w}}}}}
    const z=i*4+32;b[z]=min(255,sqrt(r/3)*255);b[z+1]=min(255,sqrt(g/3)*255);b[z+2]=min(255,sqrt(bl/3)*255);b[z+3]=a[i+8]}
  }}
 function done(){
  put();
  const cell=32,H=new Map();
  for(const l of lamps)for(let i=floor((l.p[0]-l.R)/cell);i<=floor((l.p[0]+l.R)/cell);i++)for(let j=floor((l.p[1]-l.R)/cell);j<=floor((l.p[1]+l.R)/cell);j++){const k=i*65536+j;H.has(k)||H.set(k,[]);H.get(k).push(l)}
  const NL=lamps.length,LP=new Float64Array(NL*7);let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;
  for(let q=0;q<NL;q++){const l=lamps[q],o7=q*7;LP[o7]=l.p[0];LP[o7+1]=l.p[1];LP[o7+2]=l.p[2];LP[o7+3]=l.R*l.R;LP[o7+4]=l.c[0];LP[o7+5]=l.c[1];LP[o7+6]=l.c[2];
   i0=min(i0,floor((l.p[0]-l.R)/cell));i1=max(i1,floor((l.p[0]+l.R)/cell));j0=min(j0,floor((l.p[1]-l.R)/cell));j1=max(j1,floor((l.p[1]+l.R)/cell))}
  const GW=NL?i1-i0+1:0,GH=NL?j1-j0+1:0,CS=new Int32Array(GW*GH+1),cover=(l,fn)=>{for(let i=floor((l.p[0]-l.R)/cell);i<=floor((l.p[0]+l.R)/cell);i++)for(let j=floor((l.p[1]-l.R)/cell);j<=floor((l.p[1]+l.R)/cell);j++)fn((i-i0)*GH+j-j0)};
  for(const l of lamps)cover(l,c=>CS[c+1]++);
  for(let c=0;c<GW*GH;c++)CS[c+1]+=CS[c];
  const LI=new Int32Array(CS[GW*GH]),fill=CS.slice(0,GW*GH);
  for(let q=0;q<NL;q++)cover(lamps[q],c=>LI[fill[c]++]=q);
  const G={cell,i0,j0,GW,GH,CS,LI,LP};
  const out=[];let quads=0;
  for(const ch of raw){
   if((ch.from??-1e9)>DROP){ch.a=null;continue}
   const a=ch.a,N=a.length/9;quads+=N/6;
   const f=new Float32Array(N*9),b=new Uint8Array(f.buffer);f.set(a);bake(a,b,N,!ch.blend&&NL>0,G);
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(f);attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,3,gl.FLOAT,36,20);attr(3,4,gl.UNSIGNED_BYTE,36,32,true);gl.bindVertexArray(null);
   out.push({vao,n:N,c:ch.c,rad:ch.rad,blend:ch.blend,from:ch.from??-1e9,to:ch.to??1e9,far:ch.far,bay:ch.bay,flat:ch.flat,hide:ch.hide});ch.a=null
  }
  // the light at a place from six sides (+x -x +y -y +z -z), for the people who stand there
  const lightAt=p=>{const L=H.get(floor(p[0]/cell)*65536+floor(p[1]/cell))||[],o=[];
   for(let a=0;a<3;a++)for(const e of [1,-1]){const c=mul([.10,.115,.17],a===2&&e<0?.5:1);for(const l of L){const d=sub(l.p,p),d2=dot(d,d),R2=l.R*l.R;if(d2<R2){let w=1-d2/R2;w*=w*(.22+.78*max(0,e*d[a])/(sqrt(d2)+.01));for(let k=0;k<3;k++)c[k]+=l.c[k]*w}}o.push(...c.map(v=>min(2.2,v)))}
   return o};
  return {chunks:out,quads,lamps:lamps.length,glows:glows.filter(g=>g.from<=DROP),lightAt}}
 return {q,q4,tri,post,frame,frameAt,box,lamp,glow,group,put,done}
})();
const ORANGE=[1,.62,.25],WARM=[1,.8,.52],ICE=[.68,.83,1],STEEL=[.43,.47,.515],ASH=[.135,.14,.16];

// ===== materials =====
// Each branch sets col (what it shows by itself: moon ambience, emission) and alb (what lamps and head lamps light up).
// Own ranges: 40-49 tunnels.js, 50-59 bridge.js, 60-89 city.js; blended (added light): 100-109 here, 110-119 tunnels, 120-129 bridge, 130-149 city.
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec3 c;layout(location=3) in vec4 e;
uniform mat4 vp;uniform float time;out vec2 v;out vec3 w,co,lt;flat out int k;
void main(){w=a;v=b;co=c;lt=e.rgb*e.rgb*3.;k=int(e.a*255.+.5);vec3 p=a;if(k==2||k==22){float t=1.-clamp(b.y,0.,1.),f=dot(p.xy,vec2(.071,.093)),g=.55+.45*sin(time*.21+p.x*.004+p.y*.003);p.xy+=vec2(sin(time*1.27+f)+.4*sin(time*2.9+f*1.7),cos(time*1.05+f*.8))*.12*t*g;}gl_Position=vp*vec4(p,1.);}`,`
in vec2 v;in vec3 w,co,lt;flat in int k;
uniform sampler2D road,forest,bark,academy,signs,hall,city,refl,wref;
uniform vec3 eye,hp,hd;uniform vec4 car,bike,air,mir;uniform float brake,time,pass,cdir;uniform vec2 res;
out vec4 frag;
const float CITYZ=${cityZ.toFixed(2)},SEAZ=${seaZ.toFixed(2)};
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float h1(float n){return fract(sin(n*91.17)*4375.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
vec3 facet(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));return dot(n,eye-w)<0.?-n:n;}
// wet mirror: the scene seen in the road plane, stretched downward the way rain does it. rough 0 = puddle, 1 = damp asphalt
vec3 wetMirror(float rough,float jitter){
 vec2 p=gl_FragCoord.xy/res;p.x+=jitter*(.004+.012*rough);vec3 s=vec3(0.);float l=rough*3.2;
 for(int i=0;i<5;i++){float o=float(i)-1.;s+=textureLod(refl,p+vec2(jitter*.004*o,-(o*(.008+.034*rough))+jitter*.012),l).rgb;}
 return s*.2;}
float fresnel(vec3 n){return pow(1.-clamp(dot(normalize(eye-w),n),0.,1.),3.);}
${typeof GLSL_TUNNEL==='string'?GLSL_TUNNEL:''}
${typeof GLSL_BRIDGE==='string'?GLSL_BRIDGE:''}
${typeof GLSL_CITY==='string'?GLSL_CITY:''}
void main(){
if(pass>.5&&dot(mir.xyz,w)<mir.w+(pass>1.5?0.:.04))discard;
float d=length(w-eye);
vec3 col=co,alb=vec3(0.);float soft=1.,mist=1.;
if(k==1){
 float x=v.x,y=v.y,u=texture(road,v*.134).r,grain=texture(road,v*.79).r,b=texture(road,vec2(x*.852,y*.064)).r;
 float wtr=max(0.,(u*.78+grain*.22-.53)*3.),rou=.40+.61*u+.22*grain+.18*b;
 float under=step(${A.t1a}.,y)*step(y,${A.t1b}.)+step(${A.t2a}.,y)*step(y,${A.t2b}.),wd=smoothstep(4745.,4875.,y),br=step(${A.br0}.,y)*step(y,${A.br1}.),city=step(${A.ramp}.,y);
 float bs=step(1.5,co.r);br*=1.-bs;city=max(city,bs);   // co.r 2: Beaumont Street, old asphalt, no lines
 vec2 D=vec2(x-car.x,y-car.y)*cdir,E=vec2(x-bike.x,y-bike.y);   // cdir -1: a car going the other way along the road's metres
 vec3 a=mix(mix(vec3(.132,.158,.204),vec3(.18,.183,.19),under),vec3(.125,.135,.165),city);
 float hw=mix(4.76,6.75,wd),pw=max(.012,fwidth(x)),on=smoothstep(9.,16.,y)*(1.-co.b);
 a*=1.-.49*smoothstep(hw-.16,hw+1.7,abs(x))*(1.-city*.7)*step(-.5,co.r)*(1.-bs); // co.r -1: the Academy car park, no shoulders
 float paint=(1.-bs)*(1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123))),line=(1.-bs)*(1.-smoothstep(.06-pw*.4,.071+pw,abs(abs(x)-hw)));
 float broken=(1.-bs)*wd*step(mod(y,12.),4.)*(1.-smoothstep(.055,.085+pw,abs(abs(x)-3.37)));
 a=mix(a,vec3(.9,.60,.161),paint*on*.83);a=mix(a,vec3(.61,.66,.68),on*max(line*(1.-city*.6),broken));
 // zebra and stop line
 float zeb=co.g*step(.5,fract(x*.8333))*step(abs(x),6.9);a=mix(a,vec3(.64,.67,.68),zeb*(.55+.45*grain));
 // tram rails on Meridian Street
 float rail=(1.-bs)*step(${A.city+40}.,y)*step(y,${A.c2a}.)*(1.-smoothstep(.035,.05+pw,abs(abs(abs(x)-1.72)-.72)));a=mix(a,vec3(.3,.33,.38),rail);
 float seam=br*smoothstep(17.82,17.97,mod(y,18.));a*=1.-.5*seam;
 // patched asphalt, tar snakes and manholes downtown
 if(city>.5&&bs<.5){vec2 c=vec2(floor(x/3.37),floor(y/23.));float r=h2(c);a*=.86+.22*step(.5,r)*step(fract(y/23.),.3+.6*r)*(1.-paint);vec2 m=vec2(fract(x/3.37+.5)-.5,(fract(y/57.+floor(x/3.37)*.37)-.5)*16.9);a*=1.-.45*smoothstep(.15,.14,length(m))*(.6+.4*step(.5,fract(m.x*22.)));}
 float lanes=exp(-sq((abs(abs(x)-mix(2.34,1.72,wd))-.87)/.34))*.1*(1.-bs);
 col=a*(rou-lanes)*(.73+.27*grain);
 alb=a*rou*1.25;
 float wet=(.5+wtr*1.1)*(1.-.62*under);
 vec3 n=vec3(0.,0.,1.);float F=.07+.9*fresnel(n);
 col+=wetMirror(clamp(1.-wtr*1.5-.25*under,0.,1.),(u-.5)*2.+(grain-.5))*F*wet*1.15;
 float reflectance=.31+wtr*.79;
 D.x-=car.z*D.y;E.x-=bike.z*E.y;
 col+=vec3(1.,.929,.736)*cone(D)*car.w*(.13+.31*u+.19*wtr);
 col+=vec3(.82,.9,1.)*cone(E)*bike.w*(.19+.24*u);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*reflectance;
 col+=vec3(1.,.055,.03)*exp(-sq(E.x*3.)-sq((E.y+1.5)/2.3))*bike.w*reflectance;
 float sh=(1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.)))*(1.-.90*exp(-sq(E.x/.49)-sq(E.y/1.43))*bike.w);col*=sh;alb*=sh;
 soft=0.;
}else if(k==2||k==22){vec4 q=texture(forest,v);if(q.a<.33)discard;
 // 22 = crown set on a modelled trunk: the painted trunk inside the card is cut away so the real one shows
 if(k==22&&abs(v.x-.2325)<.034&&q.r>q.g*1.08)discard;
 col=q.rgb*(co*1.25+vec3(.10,.17,.25))+vec3(.005,.011,.018);alb=q.rgb*1.7;}
else if(k==3){float t=texture(bark,v).r;vec3 n=facet();col=co*t*(.62+vec3(.3,.42,.66)*max(0.,dot(n,vec3(-.46,-.7,.45))));alb=co*t*2.2;}
else if(k==4)col=texture(academy,v).rgb*co;
else if(k==5){float t=.47+.6*texture(road,v).r;col=co*t;alb=co*t*1.6;}
else if(k==6){col=texture(signs,v).rgb*co;alb=col*.8;}
else if(k==7){vec2 p=v-.5;col=co*(.45+exp(-dot(p,p)*8.)*.65);}
else if(k==8){float t=(.69+.33*texture(road,v).r)*(.72+.28*abs(cos(w.y*.524)));col=co*t;alb=co*t*1.5;}
else if(k==9){vec3 t=texture(hall,v).rgb;col=t*co+vec3(.022,.025,.054);alb=t*.6;}
else if(k==10||k==14){
 // rock and hillside: faceted rock where it is steep, duff and brush where it lies back. co = tint; wet streaks on faces
 vec3 nn=facet();nn=nn.z<0.?-nn:nn;vec2 p=nn.z>.82?w.xy:abs(nn.x)>abs(nn.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,s2=texture(bark,vec2(p.y,p.x)*.09).r,t3=texture(road,p*.23).r,t4=texture(road,p*.047).r,t5=texture(road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 nn=normalize(nn+(vec3(t3,t5,t4)-.5)*(k==10?.8:.5));
 float moss=smoothstep(.46,.66,vn2(w.xy*.33)*.6+t3*.5),lit=vn2(w.xy*2.3);
 vec3 duff=mix(vec3(.105,.085,.062),vec3(.062,.118,.07),moss)*(.5+.9*t3)*(.72+.5*lit)*(.75+.5*a);
 vec3 al=mix(rock,duff,k==10?0.:smoothstep(.56,.74,nn.z+(a-.5)*.34))*co;
 float moon=dot(nn,vec3(-.33,-.6,.73));moon=k==10?clamp(.42+.24*moon+(t3-.5)*.55+(t4-.5)*.6,.12,1.):max(0.,moon);
 col=al*(vec3(.36,.44,.62)+moon*vec3(.62,.74,1.02))+vec3(.007,.012,.021);alb=al*1.9;
}else if(k==15){vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.008,.014);alb=q.rgb;}
else if(k==16){
 // board-formed concrete with rain streaks
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,st=texture(road,vec2(p.x*.8,p.y*.045)).r;
 float t=(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*st);col=co*t*.62;alb=co*t*1.5;
}else if(k==17){vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));}
else if(k==18){
 // ashlar: coursed stone blocks (gate piers, parapets, the creek bridge). v in metres
 vec2 p=vec2(v.x/.62+.5*floor(v.y/.31),v.y/.31),f=fract(p);float r=h2(floor(p)),t=texture(road,v*.7).r,j=smoothstep(.0,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(.0,.12,f.y)*smoothstep(1.,.88,f.y);
 vec3 a=co*(.62+.5*r)*(.55+.75*t)*(.45+.55*j);col=a*.5;alb=a*1.4;
}else if(k==19){
 // mown lawn and verge
 float t=texture(road,w.xy*.31).r,u=texture(road,w.xy*.043).r,st=step(.5,fract(v.x*.5))*.12;float wr=vn2(w.xy*.12);vec3 a=co*(.5+.7*t)*(.7+.6*u)*(1.-st)*(.75+.5*vn2(w.xy*3.1));a=mix(a,a*vec3(1.5,1.15,.7),smoothstep(.55,.8,wr)*.5);col=a*vec3(.95,1.08,1.3);alb=a*1.9;
}else if(k==21){
 // distant buildings. v = metres along the wall and up; co = wall tint, lights brighter near the street
 vec2 g=v/vec2(7.,6.2),c=floor(g),f=fract(g),fw=fwidth(g);float m=max(fw.x,fw.y),r=h2(c+floor(co.b*977.)),on=step(.52,r)*step(.18,f.x)*step(f.x,.86)*step(.2,f.y)*step(f.y,.8);
 float dk=step(.34,h2(vec2(c.y,floor(co.b*977.))));vec3 tint=mix(vec3(1.,.66,.32),vec3(.66,.82,1.),step(.74,h2(c.yx+3.)));
 float avg=.2*dk;on=mix(on*dk*(.45+.9*h2(c+9.)),avg,smoothstep(.55,1.3,m));
 col=co*(.6+.5*smoothstep(0.,90.,v.y))+tint*on*1.5+vec3(.42,.21,.085)*exp(-v.y/16.);soft=0.;
}else if(k==23){
 // the bay from above. v = metres across the view and away from it; city lights drawn out toward the eye, wind lanes, glints
 vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y),dd=length(e),shore=clamp(1.-(200.-v.y)/1500.,0.,1.);
 float st=vn2(vec2(az*150.,dd*.004))*.7+vn2(vec2(az*390.,dd*.009))*.4;st=pow(st,2.6)*.8;
 float town=exp(-sq((v.x-120.)/620.)),rip=.75+.5*vn2(vec2(az*60.,log(dd)*70.));
 float lane=vn2(w.xy*vec2(.0021,.0052)+time*.004)*.6+vn2(w.xy*vec2(.009,.017))*.4;
 col=mix(vec3(.030,.044,.083),vec3(.062,.085,.150),smoothstep(.3,.75,lane))*(.85+.4*shore);
 col+=mix(vec3(1.,.55,.22),vec3(.6,.75,1.),step(.72,vn2(vec2(az*170.,3.))))*st*rip*shore*shore*(.14+.95*town)*1.35;
 col+=vec3(.20,.24,.34)*smoothstep(.955,1.,h2(floor(vec2(az*700.,log(dd)*420.))))*(.12+.3*shore)*smoothstep(3600.,900.,dd);
 col=mix(col,air.rgb*1.15,.75*(1.-smoothstep(330.,900.,dd)));soft=0.;
}else if(k==24){
 // far wooded slopes: crowns as grain, moonlit on one side, sinking into mist near by and far off
 float dd=length(w-eye);vec3 n=facet();vec2 p=w.xy*.035;float t=vn2(p)*.5+vn2(p*2.7)*.3+vn2(p*6.1)*.2,ml=max(0.,dot(n,normalize(vec3(-.5,-.75,.55))));
 t=mix(t,.5,smoothstep(1200.,3200.,dd));
 col=co*(.45+.85*t)*(.5+1.1*ml);float hz=smoothstep(900.,6800.,dd),ms=(1.-smoothstep(250.,900.,dd))*.92;
 col=mix(col,vec3(.062,.080,.142),smoothstep(500.,2300.,dd)*.62);col=mix(col,vec3(.085,.105,.185),hz*.72);col=mix(col,air.rgb*1.04,ms);
 col=mix(col,vec3(.25,.155,.115),.34*exp(-max(0.,w.z+250.)/110.)*smoothstep(1800.,3000.,dd));soft=0.;
}else if(k==25){
 // wet yard: packed gravel and old asphalt with standing water. v in metres, co tint
 float a=texture(road,w.xy*.11).r,g2=texture(road,w.xy*.9).r,s3=vn2(w.xy*.16)*.65+vn2(w.xy*.5)*.35,pud=smoothstep(.56,.64,s3),dm=smoothstep(.40,.58,s3);
 vec3 al=co*(.45+.75*g2)*(.6+.7*a)*(1.-.45*dm);col=al*.55;alb=al*1.7*(1.-.6*pud);
 col+=wetMirror(1.-pud,(g2-.5)*2.)*(.08+.8*fresnel(vec3(0.,0.,1.)))*(.25+1.1*pud);
}else if(k==26){
 // clipped yew: leaf grain, darker in the hollows
 vec2 p=vec2(w.x+w.y,w.z*1.3);float g=vn2(p*9.)*.5+vn2(p*23.)*.5,o=vn2(p*1.9);vec3 a=co*(.35+1.1*g)*(.6+.7*o);col=a*vec3(.9,1.05,1.25)*(.7+.5*max(0.,facet().z));alb=a*2.1;
}else if(k==30){
 // the Academy's brick, laid and coloured as in the quad (../../courtyard/shaders.js brick()): running bond with a row of headers every fourth
 // course, brown-red, thin pale joints; a touch smaller than there, since these walls are seen from nearer. v = metres along the wall and up; co = moonlight on it
 float fw=max(fwidth(v.x),fwidth(v.y)),row=floor(v.y/.068),hd=mod(row,4.)<1.?1.:0.,bw=mix(.2,.1,hd);vec2 q=vec2(v.x/bw+mod(row,2.)*.5,v.y/.068),f=fract(q),id=floor(q);
 float j=min(min(f.x,1.-f.x)*bw,min(f.y,1.-f.y)*.068),fr=smoothstep(.012,.05,fw),m=mix(smoothstep(.0015-fw*.3,.0065+fw*.5,j),.86,fr),r=mix(h2(id*1.7+9.),.5,fr*.8);
 vec3 b=mix(vec3(.102,.043,.031),vec3(.150,.069,.048),r);b=mix(b,vec3(.058,.034,.031),step(.93,h2(id+3.))*(1.-fr*.7)*.8);b*=.82+.36*(vn2(v*6.)*.6+vn2(v*13.)*.4);b=mix(vec3(.152,.134,.112),b,m);
 b*=.74+.5*(vn2(w.xy*.31+w.z*.43)*.6+vn2(vec2(w.x-w.y,w.z)*1.9)*.4);b*=mix(vec3(1.),vec3(.72,.8,.72),smoothstep(1.3,0.,w.z)*.6);
 vec3 n=facet();col=b*co*(1.05+.35*n.z+.6*max(0.,dot(n,normalize(vec3(-.4,.62,.68)))));alb=b*1.5;
}else if(k==31){
 // slate in rows of 20 cm, a little wet. v = metres along the roof and up the slope
 float fw=max(fwidth(v.x),fwidth(v.y)),row=floor(v.y/.2),far=smoothstep(.03,.12,fw);vec2 q=vec2(v.x/.24+mod(row,2.)*.5,v.y/.2),f=fract(q);
 vec3 b=mix(vec3(.085,.10,.125),vec3(.16,.17,.19),mix(h2(floor(q)),.5,far))*(.75+.4*vn2(v*1.3));b*=mix(.6+.4*smoothstep(0.,.2,f.y),.9,far);
 vec3 n=facet();col=b*co*(.8+1.1*max(0.,n.z))+vec3(.03,.04,.07)*fresnel(n)*1.6;alb=b*1.6;
}else if(k==32){
 // a window: stone-mullioned lights or a white sash; a lit room behind, or the night in the glass. v = metres from its lower left; co = width, height, 1 lit + 2 transom + 4 sash
 float W=co.x,H=co.y,fl=co.z;bool lit=mod(fl,2.)>.5,tr=mod(floor(fl*.5),2.)>.5,sash=fl>3.5;vec2 p=v;float fw=max(fwidth(p.x),fwidth(p.y));
 float n=sash?3.:max(1.,floor(W/.56+.5)),cw=W/n,bw=sash?.022:.04,dx=abs(fract(p.x/cw+.5)-.5)*cw,dy=min(p.y,H-p.y);
 float rh=sash?H/4.:H*.62,ry=sash?abs(fract(p.y/rh+.5)-.5)*rh:tr?abs(p.y-rh):9.;
 float bar=max(smoothstep(bw+fw,bw-fw,min(dx,ry)),smoothstep(bw*1.6+fw,bw*1.6-fw,dy));bar=mix(bar,min(1.,(2.*bw/cw+2.*bw/max(rh,.3))*1.3),smoothstep(bw*.6,bw*2.5,fw));
 float s1=h2(floor(w.xy*.37)+floor(w.z*.4)),lead=sash?0.:(1.-smoothstep(.006,.016+fw,min(abs(fract((p.x+p.y*.62)/.15+.5)-.5),abs(fract((p.x-p.y*.62)/.15+.5)-.5))*.15))*(1.-smoothstep(.004,.02,fw));
 vec3 g;
 if(lit){vec3 c=mix(vec3(1.,.46,.14),vec3(1.,.68,.34),smoothstep(0.,H,p.y)*.8+.2*s1);c*=.62+.5*s1;c*=.8+.35*vn2(p*2.6+w.xy*.3);
  float cur=step(.45,h2(floor(w.xy*.37)+3.)),ct=h2(floor(w.xy*.37)+7.);c*=mix(vec3(1.),mix(ct<.3?vec3(.9,.16,.08):ct<.5?vec3(.2,.5,.16):vec3(.5,.3,.14),vec3(1.),smoothstep(0.,.22*W,min(p.x,W-p.x))),cur);c*=1.-.35*smoothstep(H*.38,0.,p.y);g=c*(1.-.45*lead)*1.25;}
 else g=vec3(.012,.016,.03)+vec3(.05,.065,.11)*fresnel(facet())+vec3(.015,.012,.01)*vn2(p*3.);
 vec3 fc=sash?vec3(.42,.40,.36):vec3(.2,.18,.15);
 col=mix(g,fc*(lit?.12:.25),bar);alb=fc*bar*1.4;
}else if(k==33){
 // the clock: a cream dial lit from behind, the hours as strokes, black hands at twenty-five past seven. v = -1..1 across the dial
 float r=length(v);if(r>1.)discard;float fw=fwidth(r)+.004,a=atan(v.x,v.y),seg=6.28319/12.;
 float hm=abs(fract(a/seg+.5)-.5)*seg*r,tick=smoothstep(.05+fw,.05-fw,hm)*smoothstep(.72,.74,r)*smoothstep(.9,.88,r);
 vec2 hd=vec2(-.676,-.737);float hh=abs(v.x*hd.y-v.y*hd.x),ht=dot(v,hd),hand=smoothstep(.055+fw,.055-fw,hh)*step(-.12,ht)*step(ht,.48);
 vec2 md=vec2(.5,-.866);float mh=abs(v.x*md.y-v.y*md.x),mt=dot(v,md),mn=smoothstep(.035+fw,.035-fw,mh)*step(-.14,mt)*step(mt,.7);
 vec3 c=vec3(1.,.78,.47)*(1.05-.3*r*r);c*=1.-.92*max(tick,max(hand,mn));c*=1.-.6*smoothstep(.92,.98,r);col=c*1.15;
}else if(k==34){
 // gilding: dial rings, the finial, the crest
 vec3 n=facet();vec3 b=vec3(.55,.36,.12);col=b*(.16+.3*max(0.,n.z))+vec3(.5,.38,.2)*fresnel(n);alb=b*2.2;
}else if(k==35){
 // black lacquer: the doors, the planters, the railings' paint. Deep black, the lamps in it as a sheen, the sky in it at a grazing look
 vec3 n=facet();float t=texture(road,v*.9).r;col=co*.05*(.8+.4*t)+vec3(.05,.065,.11)*fresnel(n)*1.3;alb=co*(.25+.1*t);
}else if(k==36){
 // a lit room seen from outside or through a door: the colour is its own light, a little uneven
 float t=texture(road,v*.37).r;col=co*(.86+.28*t);soft=0.;
}else if(k==37){
 // painted canvas, a little slack and wet: v = metres along and across
 float t=texture(road,v*1.3).r,f=.85+.15*sin(v.x*6.283);col=co*(.5+.4*t)*f*.55;alb=co*(.6+.4*t)*f*1.6;
}else if(k==20){col=co;soft=.35;} // flat colour with its own haze: distant hills, vista
else if(k>=40&&k<50){${typeof GLSL_TUNNEL==='string'?'matTunnel(col,alb,soft);':''}}
else if(k>=50&&k<60){${typeof GLSL_BRIDGE==='string'?'matBridge(col,alb,soft);':''}}
else if(k>=60&&k<90){${typeof GLSL_CITY==='string'?'matCity(col,alb,soft);':''}}
else if(k==100||k==108){vec2 p=v-.5;col=co*smoothstep(.25,0.,dot(p,p));} // soft round haze
else if(k==101){ // lying mist: v.x along, v.y up; drifts
 float n=texture(road,vec2(w.x+w.y,w.z*2.)*.011+vec2(time*.004,0.)).r,m=texture(road,vec2(w.x-w.y,w.z*3.)*.027-vec2(time*.009,0.)).r;
 col=co*smoothstep(0.,.4,v.x)*smoothstep(1.,.6,v.x)*smoothstep(0.,.35,v.y)*smoothstep(1.,.3,v.y)*smoothstep(.55,1.25,n+m)*smoothstep(3.,22.,d);
}else if(k==102||k==109){ // light shaft below a lamp: v.x across -1..1, v.y 0 at the lamp
 col=co*exp(-sq(v.x*1.9))*sq(1.-v.y)*smoothstep(2.,14.,d);
}else if(k==103){ // falling water
 float n=texture(road,vec2(v.x*1.7,v.y*.35-time*.35)).r,m=texture(road,vec2(v.x*5.,v.y*.9-time*.6)).r;col=co*smoothstep(.35,.95,n*.7+m*.5)*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);
}
else if(k>=110&&k<120){${typeof GLSL_TUNNEL==='string'?'addTunnel(col);':''}}
else if(k>=120&&k<130){${typeof GLSL_BRIDGE==='string'?'addBridge(col);':''}}
else if(k>=130){${typeof GLSL_CITY==='string'?'addCity(col);':''}}
if(k<100&&k!=7&&k!=17){
 col+=alb*lt;
 if(k!=1){vec3 H=w-hp;float hl=length(H),ca=dot(H,hd)/hl;
  bool lf=k==2||k==15||k==22;vec3 n=lf?vec3(0.):facet();float nd=lf?.62:.2+.8*abs(dot(n,H/hl));
  col+=alb*vec3(1.,.93,.76)*car.w*nd*(smoothstep(.80,.985,ca)+.16*smoothstep(.45,.9,ca))*(lf||k==3?2.3:1.6)/(1.+hl*hl*.0016)*smoothstep(1.5,4.,hl);}
}
float far=air.a,near=smoothstep(7.,far,d),deep=1.-exp(-d/(far*1.25));
float fog=mix(deep*.35,max(near,0.),soft);
if(k==1)fog=near;if(k==20||k==21||k==23||k==24)fog=0.;
if(k==14||k==15||k==10)fog=mix(near,deep,.55);
if(k==7||k==17)fog*=.55;
if(k>=40&&k<100)fog=mix(deep*.3,deep,soft);
if(k==4||k==9)fog=.043;if(k==36)fog=.02;if(k>=30&&k<=34)fog=.025+.42*deep;
if((k==2||k==3||k==22)&&d>far-12.){if(d>far+8.)discard;fog=mix(fog,1.,smoothstep(far-12.,far+8.,d));}
if(k==1){col*=1.-.5*smoothstep(8770.,8885.,v.y);float m=max(col.r,max(col.g,col.b));col*=m>.5?(.5+(m-.5)/(1.+(m-.5)*2.1))/m:1.;}
if(k>=100){frag=vec4(col*(k==108||k==109?1.:1.-fog*.9),1.);return;}
frag=vec4(mix(col,air.rgb,fog*.92),1.);}`);

// ===== halos: depth-tested, so hills, walls and towers hide the lamps behind them =====
const haloPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec3 c;layout(location=3) in vec4 e;
uniform mat4 vp;uniform vec3 eye;uniform vec4 mir;uniform float focus,s,far,pass;out vec2 v;out vec3 co;
void main(){v=b;co=c;float d=length(a-eye);vec3 p=a+(eye-a)/d*min(.5,d*.2);vec4 q=vp*vec4(p,1.);
 float lim=e.y>0.?e.y:far*2.6,r=e.x*focus/q.w,m=.0078,g=max(r,m);co*=clamp(r/m*1.6,.5,1.)*(1.-smoothstep(lim*.55,lim,d));
 if(s<e.z||s>e.w||q.w<.4||d>lim||pass>.5&&dot(mir.xyz,a)<mir.w){gl_Position=vec4(2.,2.,2.,1.);return;}
 g=min(g,.5);gl_Position=q+vec4(b*vec2(g*.5625,g)*q.w,0.,0.);}`,`in vec2 v;in vec3 co;out vec4 frag;void main(){float d=dot(v,v);if(d>1.)discard;float r=sqrt(d);frag=vec4(co*(.62*exp(-d*38.)+.26*exp(-r*7.)+.05*(1.-r))*(1.-d),1.);}`);
let chunks=[],halo,haloN=0,sceneInfo;
const beacons=[]; // racekit's 2D halo list: empty here, every lamp is drawn by haloPr
function buildHalos(gs){
 const f=new Float32Array(gs.length*6*12);let i=0;
 for(const g of gs)for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){f.set([...g.p,x,y,...g.c,g.r,g.range,g.from,g.to],i);i+=12}
 halo=gl.createVertexArray();gl.bindVertexArray(halo);buff(f);attr(0,3,gl.FLOAT,48,0);attr(1,2,gl.FLOAT,48,12);attr(2,3,gl.FLOAT,48,20);attr(3,4,gl.FLOAT,48,32);gl.bindVertexArray(null);haloN=gs.length*6
}

// ===== sky: painted cloud from the bay sheet, haze at the horizon and the glow of the city =====
const skyPr=program(full,`in vec2 uv;uniform sampler2D bay;uniform vec3 f,r,t,cg;uniform vec4 air;out vec4 frag;
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float x=fract(.71+atan(d.x,d.y)/3.14159);float tw=step(x,.5);if(x<.5)x=1.-x;
 vec3 c=textureLod(bay,vec2(min(x,.997),clamp(.285-d.z*.6,.0,.285)),0.).rgb*.88;
 vec2 mq=vec2(x,clamp(.285-d.z*.6,.0,.285));c=mix(c,textureLod(bay,mq-vec2(.2,0.),0.).rgb*.88,tw*smoothstep(.1,.045,length((mq-vec2(.872,.112))*vec2(1.78,1.))));
 float z=max(d.z,0.);vec3 haze=air.rgb*.96+vec3(.0,.012,.05)*pow(max(0.,-d.x),2.)*exp(-z*3.);
 float to=pow(clamp(dot(normalize(d.xy+1e-5),cg.xy),0.,1.),5.);haze+=vec3(.36,.19,.1)*cg.z*to*exp(-z*8.);
 c=mix(c,haze,clamp(exp(-z*8.5)*1.02,0.,1.));frag=vec4(c,1.);}`);
function nightSky(air,m){
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);const u=use(skyPr,['bay']),R=v=>m?sub(v,mul(m,2*dot(v,m))):v;
 gl.uniform3fv(u.f,mul(R(fwd),focus));gl.uniform3fv(u.r,mul(R(right),16/9));gl.uniform3fv(u.t,R(topV));gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);
 const c=atK(8000),g=unit([c[0]-eye[0],c[1]-eye[1]]);gl.uniform3f(u.cg,g[0],g[1],curS<3600?1.05-.75*sm(2560,2760,curS):curS<4720?.5:1.15);
 gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
}

const cityArt=()=>{if(typeof paintCity==='function')return paintCity();const c=document.createElement('canvas');c.width=c.height=4;return c};
// ===== frame =====
let curS=0,envT=0;const mirrors=[];
function mirrorTarget(name,w,h,unitNo){
 const t=gl.createTexture();textures[name]=t;gl.bindTexture(gl.TEXTURE_2D,t);const lv=1+floor(Math.log2(max(w,h)));gl.texStorage2D(gl.TEXTURE_2D,lv,gl.RGBA8,w,h);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 const fb=gl.createFramebuffer(),z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {t,fb,w,h}
}
let mRoad,mBay,bayS=-1e9,bayT=-1e9,bayN=0;
const visibleChunks=(air,list,mirror)=>{
 const out=[];
 for(const c of list){
  if(curS<c.from||curS>c.to||mirror===1&&c.flat||c.hide&&c.hide())continue;
  const e=sub(c.c,eye),z=dot(e,fwd),r=c.rad,far=(c.far||air[1]+25)*(mirror===1&&!c.far?.8:1);
  if(hypot(...e)-r>far||z<-r)continue;
  // side planes of the view
  const x=abs(dot(e,right)),y=abs(dot(e,topV)),tx=16/9/focus,ty=1/focus;
  if(x-z*tx>r*sqrt(1+tx*tx)||!mirror&&y-z*ty>r*sqrt(1+ty*ty))continue;
  c.z=hypot(...e)-r;out.push(c)}
 // nearest first, so hidden surfaces cost nothing
 return out.sort((a,b)=>a.z-b.z)};
let drawnQuads=0;
function envPass(air,S,pass,plane){
 const {s,x,yaw,b,bx,by,t,brake}=S,m=pass?plane.slice(0,3):null,VP0=VP,eye0=eye;
 const list=visibleChunks(air,pass===2?chunks.filter(c=>c.bay):chunks,pass);
 if(pass){
  const [a,bb,c,d]=plane;// reflect about a x+b y+c z=d
  const M=[1-2*a*a,-2*a*bb,-2*a*c,0,-2*a*bb,1-2*bb*bb,-2*bb*c,0,-2*a*c,-2*bb*c,1-2*c*c,0,2*a*d,2*bb*d,2*c*d,1];
  VP=mm(VP0,M);eye=sub(eye0,mul(m,2*(dot(eye0,m)-d)))
 }
 const u=use(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
 if(pass)for(const i of [7,8]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures.road)}
 gl.uniform4f(u.car,S.cx??x,S.cs??s,yaw,sm(10.6,11.04,t));gl.uniform1f(u.cdir,S.cd||1);gl.uniform4f(u.bike,bx,b,by,sm(12,13,t));gl.uniform1f(u.brake,brake);gl.uniform1f(u.time,envT);gl.uniform1f(u.pass,pass);
 gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);gl.uniform4fv(u.mir,plane);gl.uniform2f(u.res,pass===1?mRoad.w:pass===2?mBay.w:scene.width,pass===1?mRoad.h:pass===2?mBay.h:scene.height);
 const H=at(s+1.9,x,.7),h=heading(s)+yaw,sl=(height(s+14)-height(s))/14;gl.uniform3fv(u.hp,H);gl.uniform3fv(u.hd,unit([sin(h),cos(h),sl]));
 for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n);drawnQuads+=c.n/6}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 const v=use(haloPr);gl.uniform4fv(v.mir,plane);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,curS);gl.uniform1f(v.far,air[1]);gl.uniform1f(v.pass,pass);gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);VP=VP0;eye=eye0
}
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 // on a race line (lines.js): Keep Up's metre for what is in view, and the road's own metres for the head lamps' pool
 // on the Heights (past A.turn on this road's line) Keep Up's pieces are drawn as from Bridge Plaza
 let kS=!LINE&&s>A.turn?A.turn+25:s,cs=s,cx=x,cd=1;const V=LINE&&LINE.sv;
 if(V){const i=clamp(round(s)-roadStart,0,V.kind.length-1),kd=V.kind[i],f=s-round(s);kS=V.k[i];
  // libra-build: on the drive to dinner (drive.js) Beaumont Street is driven against its own metres (V.ml): the pool goes the other way
  if(kd===0){if(V.ml){cs=V.ml[i]-f;cx=-x;cd=-1}else cs=RACE.G0+s}else if(kd===1)cs=V.u[i]+f;else cs=-1e5}
 curS=kS;envT=t;drawnQuads=0;if(!mRoad){mRoad=mirrorTarget('refl',640,360);mBay=mirrorTarget('wref',640,360)}
 const air=airAt(curS),S={s,x,yaw,b,bx,by,t,brake,cs,cx,cd};
 const into=(M,pass,plane)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,M.fb);gl.viewport(0,0,M.w,M.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);nightSky(air,plane.slice(0,3));envPass(air,S,pass,plane);if(pass===1&&typeof mirrorFleet==='function')mirrorFleet(plane);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,M.t);gl.generateMipmap(gl.TEXTURE_2D)};
 // the road plane a little ahead of the car
 const p=at(s+10),g=(height(s+18)-height(s+2))/16,hh=heading(s+10),n=unit([-sin(hh)*g,-cos(hh)*g,1]);
 gl.activeTexture(gl.TEXTURE0);into(mRoad,1,[...n,dot(n,p)]);
 // the bay's mirror is blurred by waves: every other frame is enough while the car moves smoothly
 if(curS>A.t2b-60&&curS<A.ramp+260&&(abs(curS-bayS)>2.5||abs(t-bayT)>.2||bayN++%2===0)){bayS=curS;bayT=t;gl.activeTexture(gl.TEXTURE0);into(mBay,2,[0,0,1,seaZ])}
 gl.viewport(0,0,scene.width,scene.height);nightSky(air);if(typeof OCITY==='object')OCITY.sky(t);envPass(air,S,0,[0,0,1,-1e9]);
 // Orpheus's street, Scorpio's own, with Scorpio's materials and its own wet-road mirror (ocity.js)
 if(typeof OCITY==='object'){const h=heading(s)+yaw;OCITY.draw({p:at(s,x,.68),d:[sin(h)*.998,cos(h)*.998,-.045],lit:sm(10.6,11.04,t),brake},t)}
}
// People on the pavements: {who, p, h: compass heading they face, clip, ph} in FOLK; the cast's own people, drawn by RIDER.stand() in rider.js
const FOLK=[];
// motion-player: where a stroller is along its walk at time t, and how far into its stride (no state: the time alone says it). Each leg of the
// walk is L metres, a whole number of half strides, from one stop to the next; a stop of T seconds between legs. Starts at 1.1 m/s², stops at 1.6.
function folkGo(W_,t,str){const key=round(W_.v*1e4),v=.9+.8*(W_.v-1.05),L=13+7*hsh(key,3),T=2.5+4*hsh(key,7),a1=1.1,a2=1.6,da=v*v/2/a1,db=v*v/2/a2,
  ta=v/a1,tb=v/a2,tc=(L-da-db)/v,Tw=ta+tc+tb,C=Tw+T,x=t+hsh(key,9)*C,c=floor(x/C),s=x-c*C,n=max(2,round(2*L/str));
 let u,vv;if(s<ta){u=a1*s*s/2;vv=a1*s}else if(s<ta+tc){u=da+(s-ta)*v;vv=v}else if(s<Tw){const q=Tw-s;u=L-a2*q*q/2;vv=a2*q}else{u=L;vv=0}
 return {u:W_.u0+c*L+u,ph:.3+(c*n+u/L*n)/2,w:sm(.02,.45,vv),v:vv}}   // motion-npc: v, the speed (folkStrollAll)
function folkAt(W_,dd){dd=((dd%W_.len)+W_.len)%W_.len;const C_=W_.cum;let k=W_.k||0;if(C_[k]>dd||C_[k+1]<dd){k=0;while(k<C_.length-2&&C_[k+1]<dd)k++;W_.k=k}
 const A_=W_.pts[k],B_=W_.pts[k+1],q=(dd-C_[k])/max(1e-6,C_[k+1]-C_[k]);return [mix(A_[0],B_[0],q),mix(A_[1],B_[1],q),mix(A_[2],B_[2],q)]}
// motion-player: everybody not walking looks about now and then, each at their own time (rider.js finds the folk's neck joints); a talker keeps to
// the one they talk to, a little; a stroller looks about while stopped. [turn, nod] in radians
function folkLook(f,t){const k=f.ph*37.1,w=f.walk?1-f.ww:1;if(w<.01)return null;const amp=f.clip==='talk'?.14:f.clip==='sit'?.42:.32;
 const y=amp*(.7*sin(t*.19+k)+.3*sin(t*.47+k*1.7))*(.6+.4*sm(.2,.8,abs(sin(t*.07+k*.3)))),x=.05*sin(t*.31+k*2.3)+(f.clip==='sit'?.06:0);return [y*w,x*w]}
// ---------- motion-npc (wave 3): the strollers go round what stands in their way and give way to each other ----------
// Their loops (../shared/quarters.js) ran straight through the east and west planters, clipped the side benches, and two loops cross with
// walkers going opposite ways (docs/motion/done-routes-npc.md). The loops are not moved. Each one gets, once, a sideways line that goes round
// the square's things and the folk who stay put (folkDetour: of all the sideways lines that clear them by FOLKW.clear and change by at most
// one 5 cm step a point, the one least off the loop and least wavy, found by a pass over the loop's points). And as they walk (folkStrollAll,
// once a frame) each keeps their own clock: it runs slower, down to a stop, while somebody is in the way ahead (crossing or overtaking:
// whoever has the other ahead gives way, a tie goes to the lower speed key), they keep right when they meet head on and go round somebody
// standing (holding the veer until they are past), and two held up by each other for 2.5 s: the lower key goes. The legs keep their phase from the distance walked, so slowing never
// skates; the walk fades to standing as they slow, and a stop runs the stride on to a passing step.
const FOLKW={r:.25,clear:.16,slope:.25,ds:.2,veer:.42,lim:1.9};   // (slope: G .05 a point every ds .2)
let FOLKT=null;
function folkThings(){if(FOLKT)return FOLKT;const C=[],Pl=[];FOLKT={C,Pl};if(typeof QTR!=='object'||!QTR.PIAZZA)return FOLKT;
 // the square's things where piazzaLife() and piazza() in ../shared/quarters.js put them (read from there; nothing here places anything):
 // the fountain's basin, café tables and chairs, menu boards, plane trees and their benches, corner lamps, planters and ring benches, the
 // lamp standards, the parked scooters, and the folk who stay where they are
 const {Fp,hu,hv}=QTR.PIAZZA(),P=(u,v)=>Fp(u,v,0),G=(u,v,a)=>K.frameAt(P(u,v),a),bx=(F,x0,y0,x1,y1)=>Pl.push([F(x0,y0,0),F(x1,y0,0),F(x1,y1,0),F(x0,y1,0)].map(p=>[p[0],p[1]])),ci=(p,r)=>C.push([p[0],p[1],r]);
 ci(P(0,0),4.2);
 for(const sv of [-1,1]){const v=sv*(hv-6.5);for(let u=-hu+9;u<hu-8;u+=4.4){const T=G(u,v,0);ci(T(0,0,0),.42);for(let j=0;j<3;j++){const a=j/3*TAU+hsh(u,v)*2;bx(K.frameAt(T(sin(a)*.82,cos(a)*.82,0),a+PI),-.2,-.2,.2,.2)}}
  bx(G(hu-7.5,v-sv*1.6,sv<0?PI:0),-.3,-.04,.3,.04)}
 for(const u of [-hu+4,hu-4])for(let v=-hv+5;v<hv-3;v+=13){ci(P(u,v),.35);if(v<hv-12)bx(K.frameAt(P(u*.85,v+6),0),-1,-.25,1,.25)}
 for(const [u,v] of [[-hu+1,-hv+1],[hu-1,-hv+1],[-hu+1,hv-1],[hu-1,hv-1]])ci(P(u,v),.1);
 for(let i=0;i<8;i++){const a=i/8*TAU,c=[sin(a)*19,cos(a)*19];if(abs(c[0])>hu-6)continue;const p=P(c[0],c[1]);if(i%2===0)ci(p,1.05);else bx(K.frameAt(p,a+PI/2),-1.1,-.25,1.1,.26)}
 for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;ci(P(sin(a)*11,cos(a)*11),.32)}
 for(const q of QTR.vespas||[])bx(K.frameAt(q.p,q.h),-.41,-.93,.41,.93);
 for(const f of FOLK)if(!f.walk&&f.p)ci(f.p,FOLKW.r);
 return FOLKT}
// how far (x, y) is from the nearest of them (negative: inside)
function folkGap(x,y,T){const {C,Pl}=T||folkThings();let g=9;for(const [cx,cy,r] of C){const d=hypot(x-cx,y-cy)-r;if(d<g)g=d}
 for(const q of Pl){if(abs(x-q[0][0])>4||abs(y-q[0][1])>4)continue;let ins=true,dm=9;
  for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4],ex=b[0]-a[0],ey=b[1]-a[1],k=clamp(((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1),0,1);
   dm=min(dm,hypot(x-a[0]-ex*k,y-a[1]-ey*k));if((ex*(y-a[1])-ey*(x-a[0]))*(ex*(c[1]-a[1])-ey*(c[0]-a[0]))<0)ins=false}
  const d=ins?-dm:dm;if(d<g)g=d}
 return g}
// the loop's sideways line round them: o[k] metres to the right of the loop at k/n of its length
function folkDetour(W_){if(W_.off)return W_.off;const n=max(8,Math.ceil(W_.len/FOLKW.ds)),need=FOLKW.r+FOLKW.clear,G=.05,J=round(FOLKW.lim/G),M=2*J+1,A=folkThings();
 // which offsets are clear at each point along the loop (only what is near is tested)
 const ok=new Uint8Array(n*M);let any=0;
 for(let k=0;k<n;k++){const d=k*W_.len/n,p=folkAt(W_,d),[rx,ry]=folkSide(W_,d),T={C:A.C.filter(c=>hypot(c[0]-p[0],c[1]-p[1])<c[2]+FOLKW.lim+.6),Pl:A.Pl.filter(q=>hypot(q[0][0]-p[0],q[0][1]-p[1])<FOLKW.lim+2.8)};
  if(folkGap(p[0],p[1],T)>=need+FOLKW.lim){ok.fill(1,k*M,k*M+M);continue}any=1;
  for(let j=0;j<M;j++){const o=(j-J)*G;ok[k*M+j]=folkGap(p[0]+rx*o,p[1]+ry*o,T)>=need?1:0}}
 const o=new Float32Array(n);if(!any)return W_.off=o;
 // the cheapest line through the clear offsets (three times round the loop, the middle lap kept): as near the loop as it can, one step of G at
 // most per point (FOLKW.slope across per metre), sticking to one side of each thing rather than swapping sides
 const L=3*n,C=new Float32Array(M),C2=new Float32Array(M),B=new Uint8Array(L*M);
 for(let k=0;k<L;k++){const kk=k%n;for(let j=0;j<M;j++){let b=1,c=k?C[j]:0;if(k){if(j>0&&C[j-1]+.004<c){c=C[j-1]+.004;b=0}if(j<M-1&&C[j+1]+.004<c){c=C[j+1]+.004;b=2}}
   C2[j]=c+abs(j-J)*G*FOLKW.ds+(ok[kk*M+j]?0:50);B[k*M+j]=b}C.set(C2)}
 let j=0;for(let q=1;q<M;q++)if(C[q]<C[j])j=q;
 for(let k=L-1;k>=0;k--){if(k>=n&&k<2*n)o[k-n]=(j-J)*G;j+=B[k*M+j]-1}
 return W_.off=o}
// the loop's right at dd: from a 2 m chord, so it turns smoothly past the loop's corners (a 1.5 m offset on the corner's own normal jumped 0.3 m)
function folkSide(W_,dd){const a=folkAt(W_,dd-1),b=folkAt(W_,dd+1),fx=b[0]-a[0],fy=b[1]-a[1],l=hypot(fx,fy)||1;return [fy/l,-fx/l]}
function folkAtO(W_,dd,lat){const o=folkDetour(W_),n=o.length,x=((dd/W_.len*n)%n+n)%n,i=floor(x),f=x-i,off=mix(o[i],o[(i+1)%n],f)+lat,
  p=folkAt(W_,dd),[rx,ry]=folkSide(W_,dd);return [p[0]+rx*off,p[1]+ry*off,p[2]]}
const FOLKG=new Map();let FOLKt=-1;
function folkStrollAll(t){if(t===FOLKt)return;if(t<FOLKt)FOLKG.clear();const h=FOLKt<0||t<FOLKt?0:min(t-FOLKt,.1);FOLKt=t;
 const S=FOLK.filter(f=>f.walk&&RIDER.who['f_'+f.who]);
 for(const f of S){let g=FOLKG.get(f);if(!g){g={tau:t,k:1,lat:0,m:[f],key:f.walk.v+FOLK.indexOf(f)*1e-4};FOLKG.set(f,g)}}   // one clock each (a pair's two loops differ in length, so they drift apart anyway)
 for(const g of FOLKG.values()){let kt=1,lt=0;
  for(const f of g.m){if(f.dx==null)continue;const rgx=f.dy,rgy=-f.dx;
   for(const o of S){if(g.m.includes(o)||o.dx==null)continue;const rx=o.p[0]-f.p[0],ry=o.p[1]-f.p[1],d=hypot(rx,ry);if(d>3.4||d<1e-4)continue;
    const ah=(rx*f.dx+ry*f.dy)/d;if(ah<-.25)continue;const by=ah<.3;                  // behind them: nothing; beside them (passing): keep the veer
    const ls=rx*rgx+ry*rgy,head=f.dx*o.dx+f.dy*o.dy,og=FOLKG.get(o),vm=min(.7,max(FOLKW.veer,.72-abs(ls)));
    if(head<-.5&&o.vv>.1){if(abs(ls)<1.0)lt=FOLKW.veer;if(!by&&d<1.1&&abs(ls)<.55)kt=min(kt,clamp((d-.6)/.5,0,1));continue}   // head on: keep right
    if(o.vv<=.1){if(abs(ls)<.8&&d<2.6)lt=ls>0?-vm:vm;if(!by&&d<1.0&&abs(ls)<.55)kt=min(kt,clamp((d-.6)/.4,0,1));continue}   // stood still in the way: round them
    if(by)continue;
    // crossing or overtaking: where the two will be closest in the next 2.5 s
    const wx=o.dx*o.vv-f.dx*(f.vv||0),wy=o.dy*o.vv-f.dy*(f.vv||0),w2=wx*wx+wy*wy,tc=w2<1e-6?0:clamp(-(rx*wx+ry*wy)/w2,0,2.5),dm=hypot(rx+wx*tc,ry+wy*tc);
    if(dm>.75&&abs(ls)>.6)continue;
    const oh=(-rx*o.dx-ry*o.dy)/d;if(oh>.3&&og&&og.key<g.key)continue;                 // both have the other ahead: the lower key goes first
    kt=min(kt,clamp((d-.8)/1.3,0,1))}}
  // a veer only to where there is room: the way 0.4 and 1.4 m ahead must be clear of the square's things on that side, else the other side, else none
  if(lt){const ok=L=>g.m.every(f=>f.dd==null||[.4,1.4].every(a=>{const P_=folkAtO(f.walk,f.dd+a,L);return folkGap(P_[0],P_[1])>FOLKW.r+.08}));if(!ok(lt))lt=ok(-lt)?-lt:0}
  const q=clamp(g.vv??1,.2,1),dl=clamp(lt-g.lat,-.45*h*q,.45*h*q);g.k+=clamp(kt-g.k,-1.8*h,1.1*h);g.lat+=dl;g.tau+=h*g.k;g.vv=0;   // (sideways only as quick as they walk: nobody crabs on the spot)
  for(const f of g.m){const W_=f.walk,I0=RIDER.who['f_'+f.who],go=folkGo(W_,g.tau,I0.I.stride||1.05),dd=((go.u%W_.len)+W_.len)%W_.len,
    np=folkAtO(W_,dd,g.lat),P0=folkAtO(W_,dd-.45,g.lat),P1=folkAtO(W_,dd+.45,g.lat);
   let fx=P1[0]-P0[0],fy=P1[1]-P0[1],l=hypot(fx,fy)||1;fx/=l;fy/=l;const vv=go.v*g.k,lr=h>0?dl/h:0;
   const hx=fx*max(vv,.3)+fy*lr,hy=fy*max(vv,.3)-fx*lr;                                // the body faces the way it really goes (the veer turns it)
   const th=atan2(-hx,-hy),e=atan2(sin(th-(f.h??th)),cos(th-(f.h??th)));g.vv=max(g.vv,vv);
   if(!f.lp||hypot(np[0]-f.lp[0],np[1]-f.lp[1])>2){f.L=null;f.lp=np}f.p=np;f.h=f.dx==null?th:f.h+clamp(e,-3*h,3*h);f.dx=fx;f.dy=fy;f.vv=vv;f.dd=dd;f.clip='walk';   // (the body turns at 3 rad/s at most)
   let ph=go.ph+(f.phO||0);f.ww=sm(.02,.45,vv);
   if(vv<.12&&f.ww>.03){const r=(((.3-ph)*2)%1+1)%1/2;if(r>.01&&r<.44){const s=min(r,h*1.3);f.phO=(f.phO||0)+s;ph+=s}}   // held up mid-stride: on to a passing step
   f.wph=ph}}}
function folkInView(t){
 const a=airAt(curS),air=[a[1],a[2],a[3],a[4]],R=min(a[1],170);
 for(const f of FOLK){
  // a stroller (the Piazza's, ../shared/quarters.js): along its closed walk, the walk clip's phase from the distance
  // motion-player: at about the clip's own pace (0.9-1.1 m/s, was 1.05-1.3), stopping every so often to stand a few seconds and look about, then
  // setting off again: it speeds up from a standstill and slows into the stop, and the stop lands on a passing step; it turns with the path's
  // curve instead of 13 degrees at a time. A pair keeps step (they share a pace and so the same stops). The paths themselves are as they were.
  // motion-npc (wave 3): where they are, their heading, phase and walk weight now come from folkStrollAll (round things, giving way)
  if(f.walk){if(!RIDER.who['f_'+f.who])continue;folkStrollAll(t)}
  const e=sub(f.p,eye),z=dot(e,fwd),d=hypot(...e);if(d>R||z<-1||abs(dot(e,right))>z*1.8/focus+2)continue;
  const I=RIDER.who['f_'+f.who];if(!I)continue;f.L??=sceneInfo.lightAt(add(f.p,[0,0,1.1]));
  const H=at(r.s+1.9,r.x,.7),q=sub(f.p,H),hh=heading(r.s)+r.yaw,go=q[0]*sin(hh)+q[1]*cos(hh),off=q[0]*cos(hh)-q[1]*sin(hh),cone=go>1?sm(1,5,go)*(1-sm(18,46,go))*exp(-((off/(2.3+.2*go))**2)):0;
  f.model??='f_'+f.who;f.talk=f.clip==='talk';f.sitting=f.clip==='sit';f.v=f.walk?f.ww:0;   // motion-acting: the Piazza's talkers gesture now and then, everyone breathes and shifts (people/acting.js)
  ACT.stand(f,mm(tr(f.p),rz(-f.h)),air,{d,near:7,six:f.L,beam:[...H,.85*cone],moves:f.walk?[['walk',f.wph,f.ww],['stand',t/I.I.clips.stand[2]+f.ph,1-f.ww]]:[[f.clip,t/I.I.clips[f.clip][2]+f.ph,1]],head:folkLook(f,t)})}
 if(typeof drawPeople==='function')drawPeople(t,air);
 gl.bindVertexArray(null)}
// Parked cars: lists {mesh,paint,s,x,turn} or {mesh,paint,p:[x,y,z],h} in PARKED; drawn with the street-car meshes when near
const PARKED=[];
function parkedInView(){
 const out=[],R=min(airAt(curS)[1],260);
 for(const c of PARKED){
  if(!c.M){const p=c.p||at(c.s,c.x),h=c.p?c.h:heading(c.s)+(c.turn||0);c.M=mm(tr(p),rz(-h));c.q=p}
  const e=sub(c.q,eye),z=dot(e,fwd);if(hypot(...e)>R||z<-4||abs(dot(e,right))>z*1.8/focus+6)continue;
  out.push({m:CARMESH[c.mesh],k:'car',s:c.s||0,M:c.M,d:z,vis:1,paint:c.paint===0?null:paintOf(c.paint||'black'),brake:0,steer:0,lean:0})}
 return out}
