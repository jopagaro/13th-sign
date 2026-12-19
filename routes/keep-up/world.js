// ---------- KEEP UP: geometry kit, materials, light baking, mirror passes, sky ----------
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
 const lamp=(p,c,I=1,R=16)=>lamps.push({p,c:mul(c,I),R});
 const glow=(p,c,r=1,range=0)=>glows.push({p,c,r,range,from:opt.from??-1e9,to:opt.to??1e9});
 function pack(a,n){
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i+=9)for(let j=0;j<3;j++){lo[j]=min(lo[j],a[i+j]);hi[j]=max(hi[j],a[i+j])}
  return {a:a.slice(0,n),c:mul(add(lo,hi),.5),rad:hypot(...sub(hi,lo))*.5}}
 function put(){if(n)raw.push({...opt,...pack(buf,n)});if(m)raw.push({...opt,blend:1,...pack(addb,m)});n=m=0}
 // everything written inside fn shares these options: from/to = the stretch of road (player s) in which it can be drawn,
 // far = draw distance in metres (default: the fog), bay = also mirrored in the bay water, flat = not mirrored in the wet road
 function group(o,fn){put();const was=opt;opt={...was,...o};fn();put();opt=was}
 function done(){
  put();
  const cell=32,H=new Map();
  for(const l of lamps)for(let i=floor((l.p[0]-l.R)/cell);i<=floor((l.p[0]+l.R)/cell);i++)for(let j=floor((l.p[1]-l.R)/cell);j<=floor((l.p[1]+l.R)/cell);j++){const k=i*65536+j;H.has(k)||H.set(k,[]);H.get(k).push(l)}
  const out=[];let quads=0;
  for(const ch of raw){
   const a=ch.a,N=a.length/9;quads+=N/6;
   const f=new Float32Array(N*9),b=new Uint8Array(f.buffer);
   for(let t=0;t<N;t+=3){
    const o=t*9;let nx=(a[o+10]-a[o+1])*(a[o+20]-a[o+2])-(a[o+11]-a[o+2])*(a[o+19]-a[o+1]),ny=(a[o+11]-a[o+2])*(a[o+18]-a[o])-(a[o+9]-a[o])*(a[o+20]-a[o+2]),nz=(a[o+9]-a[o])*(a[o+19]-a[o+1])-(a[o+10]-a[o+1])*(a[o+18]-a[o]);
    const nl=hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    for(let i=o;i<o+27;i+=9){
     for(let j=0;j<8;j++)f[i+j]=a[i+j];
     let r=0,g=0,bl=0;
     if(!ch.blend){const L=H.get(floor(a[i]/cell)*65536+floor(a[i+1]/cell));
      if(L)for(const l of L){const dx=l.p[0]-a[i],dy=l.p[1]-a[i+1],dz=l.p[2]-a[i+2],d2=dx*dx+dy*dy+dz*dz,R2=l.R*l.R;if(d2<R2){let w=1-d2/R2;w*=w*(.3+.7*abs(nx*dx+ny*dy+nz*dz)/(sqrt(d2)+.01));r+=l.c[0]*w;g+=l.c[1]*w;bl+=l.c[2]*w}}}
     const z=i*4+32;b[z]=min(255,sqrt(r/3)*255);b[z+1]=min(255,sqrt(g/3)*255);b[z+2]=min(255,sqrt(bl/3)*255);b[z+3]=a[i+8]}
   }
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(f);attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,3,gl.FLOAT,36,20);attr(3,4,gl.UNSIGNED_BYTE,36,32,true);gl.bindVertexArray(null);
   out.push({vao,n:N,c:ch.c,rad:ch.rad,blend:ch.blend,from:ch.from??-1e9,to:ch.to??1e9,far:ch.far,bay:ch.bay,flat:ch.flat});ch.a=null
  }
  return {chunks:out,quads,lamps:lamps.length,glows}}
 return {q,q4,tri,post,frame,frameAt,box,lamp,glow,group,put,done}
})();
const ORANGE=[1,.62,.25],WARM=[1,.8,.52],ICE=[.68,.83,1],STEEL=[.43,.47,.515],ASH=[.135,.14,.16];

// ===== materials =====
// Each branch sets col (what it shows by itself: moon ambience, emission) and alb (what lamps and head lamps light up).
// Own ranges: 40-49 tunnels.js, 50-59 bridge.js, 60-89 city.js; blended (added light): 100-109 here, 110-119 tunnels, 120-129 bridge, 130-149 city.
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec3 c;layout(location=3) in vec4 e;
uniform mat4 vp;out vec2 v;out vec3 w,co,lt;flat out int k;
void main(){w=a;v=b;co=c;lt=e.rgb*e.rgb*3.;k=int(e.a*255.+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,co,lt;flat in int k;
uniform sampler2D road,forest,bark,academy,signs,hall,city,refl,wref;
uniform vec3 eye,hp,hd;uniform vec4 car,bike,air,mir;uniform float brake,time,pass;uniform vec2 res;
out vec4 frag;
const float CITYZ=${cityZ.toFixed(2)},SEAZ=${seaZ.toFixed(2)};
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float h1(float n){return fract(sin(n*91.17)*4375.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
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
 vec2 D=vec2(x-car.x,y-car.y),E=vec2(x-bike.x,y-bike.y);
 vec3 a=mix(mix(vec3(.132,.158,.204),vec3(.18,.183,.19),under),vec3(.125,.135,.165),city);
 float hw=mix(4.76,6.75,wd),pw=max(.012,fwidth(x)),on=smoothstep(9.,16.,y)*(1.-co.b);
 a*=1.-.49*smoothstep(hw-.16,hw+1.7,abs(x))*(1.-city*.7);
 float paint=1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123)),line=1.-smoothstep(.06-pw*.4,.071+pw,abs(abs(x)-hw));
 float broken=wd*step(mod(y,12.),4.)*(1.-smoothstep(.055,.085+pw,abs(abs(x)-3.37)));
 a=mix(a,vec3(.9,.60,.161),paint*on*.83);a=mix(a,vec3(.61,.66,.68),on*max(line*(1.-city*.6),broken));
 // zebra and stop line
 float zeb=co.g*step(.5,fract(x*.8333))*step(abs(x),6.9);a=mix(a,vec3(.64,.67,.68),zeb*(.55+.45*grain));
 // tram rails on Meridian Street
 float rail=step(${A.city+40}.,y)*step(y,${A.c2a}.)*(1.-smoothstep(.035,.05+pw,abs(abs(abs(x)-1.72)-.72)));a=mix(a,vec3(.3,.33,.38),rail);
 float seam=br*smoothstep(17.82,17.97,mod(y,18.));a*=1.-.5*seam;
 // patched asphalt, tar snakes and manholes downtown
 if(city>.5){vec2 c=vec2(floor(x/3.37),floor(y/23.));float r=h2(c);a*=.86+.22*step(.5,r)*step(fract(y/23.),.3+.6*r)*(1.-paint);vec2 m=vec2(fract(x/3.37+.5)-.5,(fract(y/57.+floor(x/3.37)*.37)-.5)*16.9);a*=1.-.45*smoothstep(.15,.14,length(m))*(.6+.4*step(.5,fract(m.x*22.)));}
 float lanes=exp(-sq((abs(abs(x)-mix(2.34,1.72,wd))-.87)/.34))*.1;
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
}else if(k==2){vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.009,.015);alb=q.rgb*1.5;}
else if(k==3){float t=texture(bark,v).r;col=co*t;alb=co*t*2.;}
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
 vec3 duff=mix(vec3(.04,.07,.065),vec3(.075,.095,.07),a)*(.55+.8*t3);
 vec3 al=mix(rock,duff,k==10?0.:smoothstep(.56,.74,nn.z+(a-.5)*.34))*co;
 float moon=max(0.,dot(nn,vec3(-.33,-.6,.73)));
 col=al*(vec3(.3,.36,.5)+moon*vec3(.62,.72,.95))+vec3(.006,.01,.018);alb=al*1.9;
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
 float t=texture(road,w.xy*.31).r,u=texture(road,w.xy*.043).r,st=step(.5,fract(v.x*.5))*.12;vec3 a=co*(.5+.7*t)*(.7+.6*u)*(1.-st);col=a*.75;alb=a*1.8;
}else if(k==20){col=co;soft=.35;} // flat colour with its own haze: distant hills, vista
else if(k>=40&&k<50){${typeof GLSL_TUNNEL==='string'?'matTunnel(col,alb,soft);':''}}
else if(k>=50&&k<60){${typeof GLSL_BRIDGE==='string'?'matBridge(col,alb,soft);':''}}
else if(k>=60&&k<90){${typeof GLSL_CITY==='string'?'matCity(col,alb,soft);':''}}
else if(k==100){vec2 p=v-.5;col=co*smoothstep(.25,0.,dot(p,p));} // soft round haze
else if(k==101){ // lying mist: v.x along, v.y up; drifts
 float n=texture(road,vec2(w.x+w.y,w.z*2.)*.011+vec2(time*.004,0.)).r,m=texture(road,vec2(w.x-w.y,w.z*3.)*.027-vec2(time*.009,0.)).r;
 col=co*smoothstep(0.,.4,v.x)*smoothstep(1.,.6,v.x)*smoothstep(0.,.35,v.y)*smoothstep(1.,.3,v.y)*smoothstep(.55,1.25,n+m)*smoothstep(3.,22.,d);
}else if(k==102){ // light shaft below a lamp: v.x across -1..1, v.y 0 at the lamp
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
  vec3 n=k==2||k==15?vec3(0.):facet();float nd=k==2||k==15?.62:.2+.8*abs(dot(n,H/hl));
  col+=alb*vec3(1.,.93,.76)*car.w*nd*smoothstep(.84,.985,ca)*1.5/(1.+hl*hl*.0022)*smoothstep(1.5,4.,hl);}
}
float far=air.a,near=smoothstep(7.,far,d),deep=1.-exp(-d/(far*1.25));
float fog=mix(deep*.35,max(near,0.),soft);
if(k==1)fog=near;if(k==20)fog=0.;
if(k==14||k==15||k==10)fog=mix(near,deep,.55);
if(k==7||k==17)fog*=.55;
if(k>=40&&k<100)fog=mix(deep*.3,deep,soft);
if(k==4||k==9)fog=.043;
if(k==2&&d>far-12.){if(d>far+8.)discard;fog=mix(fog,1.,smoothstep(far-12.,far+8.,d));}
if(k>=100){frag=vec4(col*(1.-fog*.9),1.);return;}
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
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float x=fract(.71+atan(d.x,d.y)/3.14159);if(x<.5)x=1.-x;
 vec3 c=textureLod(bay,vec2(min(x,.997),clamp(.285-d.z*.6,.0,.285)),0.).rgb*.88;
 float z=max(d.z,0.);vec3 haze=air.rgb*.96;
 float to=pow(clamp(dot(normalize(d.xy+1e-5),cg.xy),0.,1.),5.);haze+=vec3(.36,.19,.1)*cg.z*to*exp(-z*8.);
 c=mix(c,haze,clamp(exp(-z*8.5)*1.02,0.,1.));frag=vec4(c,1.);}`);
function nightSky(air,m){
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);const u=use(skyPr,['bay']),R=v=>m?sub(v,mul(m,2*dot(v,m))):v;
 gl.uniform3fv(u.f,mul(R(fwd),focus));gl.uniform3fv(u.r,mul(R(right),16/9));gl.uniform3fv(u.t,R(topV));gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);
 const c=at(8000),g=unit([c[0]-eye[0],c[1]-eye[1]]);gl.uniform3f(u.cg,g[0],g[1],curS<3600?.8:curS<4720?.5:1.15);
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
let mRoad,mBay;
const visibleChunks=(air,list,mirror)=>{
 const out=[];
 for(const c of list){
  if(curS<c.from||curS>c.to||mirror&&c.flat)continue;
  const e=sub(c.c,eye),z=dot(e,fwd),r=c.rad,far=(c.far||air[1]+25)*(mirror===1&&!c.far?.8:1);
  if(hypot(...e)-r>far||z<-r)continue;
  // side planes of the view
  const x=abs(dot(e,right)),y=abs(dot(e,topV)),tx=16/9/focus,ty=1/focus;
  if(x-z*tx>r*sqrt(1+tx*tx)||!mirror&&y-z*ty>r*sqrt(1+ty*ty))continue;
  out.push(c)}
 return out};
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
 gl.uniform4f(u.car,x,s,yaw,sm(10.6,11.04,t));gl.uniform4f(u.bike,bx,b,by,sm(12,13,t));gl.uniform1f(u.brake,brake);gl.uniform1f(u.time,envT);gl.uniform1f(u.pass,pass);
 gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);gl.uniform4fv(u.mir,plane);gl.uniform2f(u.res,pass===1?mRoad.w:pass===2?mBay.w:scene.width,pass===1?mRoad.h:pass===2?mBay.h:scene.height);
 const H=at(s+1.9,x,.7),h=heading(s)+yaw,sl=(height(s+14)-height(s))/14;gl.uniform3fv(u.hp,H);gl.uniform3fv(u.hd,unit([sin(h),cos(h),sl]));
 for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n);drawnQuads+=c.n/6}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 const v=use(haloPr);gl.uniform4fv(v.mir,plane);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,curS);gl.uniform1f(v.far,air[1]);gl.uniform1f(v.pass,pass);gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);VP=VP0;eye=eye0
}
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 curS=s;envT=t;drawnQuads=0;if(!mRoad){mRoad=mirrorTarget('refl',640,360);mBay=mirrorTarget('wref',640,360)}
 const air=airAt(s),S={s,x,yaw,b,bx,by,t,brake};
 const into=(M,pass,plane)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,M.fb);gl.viewport(0,0,M.w,M.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);nightSky(air,plane.slice(0,3));envPass(air,S,pass,plane);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,M.t);gl.generateMipmap(gl.TEXTURE_2D)};
 // the road plane a little ahead of the car
 const p=at(s+10),g=(height(s+18)-height(s+2))/16,hh=heading(s+10),n=unit([-sin(hh)*g,-cos(hh)*g,1]);
 gl.activeTexture(gl.TEXTURE0);into(mRoad,1,[...n,dot(n,p)]);
 if(s>A.t2b-60&&s<A.ramp+260){gl.activeTexture(gl.TEXTURE0);into(mBay,2,[0,0,1,seaZ])}
 gl.viewport(0,0,scene.width,scene.height);nightSky(air);envPass(air,S,0,[0,0,1,-1e9])
}
// Parked cars: lists {mesh,paint,s,x,turn} or {mesh,paint,p:[x,y,z],h} in PARKED; drawn with the street-car meshes when near
const PARKED=[];
function parkedInView(){
 const out=[],R=min(airAt(curS)[1],260);
 for(const c of PARKED){
  if(!c.M){const p=c.p||at(c.s,c.x),h=c.p?c.h:heading(c.s)+(c.turn||0);c.M=mm(tr(p),rz(-h));c.q=p}
  const e=sub(c.q,eye),z=dot(e,fwd);if(hypot(...e)>R||z<-4||abs(dot(e,right))>z*1.8/focus+6)continue;
  out.push({m:CARMESH[c.mesh],k:'car',s:c.s||0,M:c.M,d:z,vis:1,paint:paintOf(c.paint||'black'),brake:0,steer:0,lean:0})}
 return out}
