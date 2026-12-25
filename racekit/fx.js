// ---------- cars-fx (polish 23 Dec 2026): the vehicles alive in motion ----------
// Everything here is drawn, never driven: FX reads the race state (r, fleetList) and writes nothing back into it, so raceStep, the pilots and
// every result are exactly what they were. One module, one particle pass, one skid-mark pass, all instanced.
//  - Body: every car's sprung body on springs and dampers, from its own acceleration (squat, dive, roll, crests and dips), a little road
//    noise, a knock on contact. The 911 is rear-heavy (its body pitches about a point behind the middle). Front wheels steer and countersteer
//    in a slide; wheels roll at the true speed until the spokes would strobe, then smear (FX.copies: the wheel drawn again round its axle).
//  - Tyres and road: smoke on wheelspin, slides and the handbrake; skid marks that stay a minute; spray and mist on wet night roads; splashes
//    in the road's own puddles (the road picture's water, as the road shaders read it); dust and grit off the edge by day.
//  - Contact: sparks along a rail, a burst and debris on a hard knock, sparks when the floor bottoms out in a dip.
//  - Exhaust: vapour on a cold night start and at idle, a pop of flame on a lift or a downshift (sports cars and bikes, not traffic), the boost's flame.
//  - Brake discs glow a little after a hard stop, at night.
//  - Camera: a little shake and lens push at speed, a lag under braking and power (FX.cam; race.js take()).
// Hooks: take() calls FX.pre (before the camera), FX.frame (after fleet()), FX.ground (after the road), FX.draw (after the vehicles); pose() and
// fleetDraw() (engine.js) read FX.me / e.fxB / e.fxRoll and call FX.copy / FX.copies. Without this file every hook falls back to the old drawing.
const FX=(()=>{
 const OFF=/[#&]fx=off\b/.test(location.hash);
 let seed=7;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,R=(a,b)=>a+(b-a)*rnd();
 const P5=TAU/5;   // spoke period of a five-spoke wheel
 const cnt=n=>floor(n)+(rnd()<n-floor(n)?1:0);   // a whole number of particles for a rate times a frame
 // ---- per-car springs: squat/dive per m/s² (rad), roll per m/s², limits, natural frequency (rad/s) and damping of pitch, roll, heave; pivot (y,z)
 const SPR={
  e911:{squat:.0026,dive:.0036,roll:.0042,maxP:.046,maxR:.055,wp:8.2,zp:.48,wr:7.6,zr:.52,wh:12.5,zh:.42,py:-.42,pz:.32,bump:1},   // rear engine: pitches about a point well aft
  sport:{squat:.0022,dive:.0030,roll:.0034,maxP:.038,maxR:.045,wp:9.5,zp:.52,wr:8.8,zr:.55,wh:13.5,zh:.45,py:-.1,pz:.3,bump:.8},
  street:{squat:.0030,dive:.0042,roll:.0050,maxP:.05,maxR:.06,wp:7.2,zp:.38,wr:6.4,zr:.42,wh:10.5,zh:.35,py:0,pz:.35,bump:1.3}};
 const springOf=m=>m===CARMESH.e911?SPR.e911:m&&(m.stat||/saloon|offroad|taxi|sedan|suv|towncar/.test(m.name||''))?SPR.street:SPR.sport;
 // a little texture in the tarmac: wavelengths of 2.3 to 11 m, so it reads as road and never as flicker
 const noise=s=>.55*sin(s*.57+1.3)+.3*sin(s*1.13+.2)*sin(s*.071)+.25*sin(s*2.71+4.1)*(.5+.5*sin(s*.13));
 function body(B,M,dt,Pm,ext){
  const p=[M[12],M[13],M[14]],f=[M[4],M[5],M[6]],rt=[M[0],M[1],M[2]],up=[M[8],M[9],M[10]];
  if(!B.p||dt<=0||dt>.2){if(!B.p){B.p=p;B.v=[0,0,0];B.a=[0,0,0];B.q=[0,0,0];B.qv=[0,0,0];B.spd=0;B.f=f;B.yr=0}if(dt>.2){B.p=p;B.v=[0,0,0];B.f=f}return B}
  let v=mul(sub(p,B.p),1/dt);if(hypot(...v)>140){B.p=p;B.v=[0,0,0];B.a=[0,0,0];return B}
  const a=mul(sub(v,B.v),1/dt);B.v=v;B.p=p;B.spd=hypot(...v);
  // the body's own turn: in a slide the tyres push sideways hard even where the path hardly bends, so the roll follows the yaw rate too
  const yr=clamp((B.f[0]*f[1]-B.f[1]*f[0])/dt,-3,3);B.f=f;B.yr=mix(B.yr,yr,1-exp(-dt*10));
  B.a=lerp(B.a,a.map(x=>clamp(x,-60,60)),1-exp(-dt*16));
  const aF=dot(B.a,f),aR=dot(B.a,rt)-.6*B.spd*B.yr,aU=dot(B.a,up),sp=sm(2,30,B.spd);
  const s=ext.s,bp=Pm.bump*sp*(ext.rough||1);
  const T=[clamp(aF*(aF<0?Pm.dive:Pm.squat),-Pm.maxP,Pm.maxP)+.0045*bp*(noise(s+1.1)-noise(s-1.2)),
   clamp(-aR*Pm.roll,-Pm.maxR,Pm.maxR)+.0022*bp*noise(s*1.7+40),
   clamp(-aU*.0022,-.045,.03)+.0035*bp*noise(s+17)];
  const W=[Pm.wp,Pm.wr,Pm.wh],Z=[Pm.zp,Pm.zr,Pm.zh],n=Math.ceil(dt/.004),h=dt/n;
  if(ext.kick)for(let i=0;i<3;i++)B.qv[i]+=ext.kick[i];
  for(let j=0;j<n;j++)for(let i=0;i<3;i++){B.qv[i]+=h*(W[i]*W[i]*(T[i]-B.q[i])-2*Z[i]*W[i]*B.qv[i]);B.q[i]+=h*B.qv[i]}
  B.q[0]=clamp(B.q[0],-.07,.07);B.q[1]=clamp(B.q[1],-.08,.08);B.q[2]=clamp(B.q[2],-.06,.05);
  return B}
 const bodyM=(B,Pm)=>B&&B.q?mm(tr([0,Pm.py,Pm.pz+B.q[2]]),mm(rx(B.q[0]),mm(ry(B.q[1]),tr([0,-Pm.py,-Pm.pz])))):null;
 // ---- wheels: the distance a wheel shows as rolled. Up to the speed where a five-spoke wheel would strobe it is the true distance; past it the
 // spokes crawl forward slowly and the copies (span) smear them into a disc.
 function roll(W,ds,dt,R){
  const dth=abs(ds)/R,lim=.45*P5;W.d=(W.d||0)+sign(ds)*min(dth,lim)*R;
  if(dt>0)W.span=clamp(dth*.55,0,P5)*sm(.1,.3,dth);else W.span=W.span||0;return W}
 // ---- particles ----
 const N=1600,PA=new Float32Array(N*16),pd=[];   // per particle: x y z size | r g b a | vx vy vz kind | ground rot age01 seed
 let np=0;
 const parts=[];   // {x,y,z,vx,vy,vz,age,life,s0,s1,k,c:[r,g,b],a,rot,rv,gz,drag,g,bounce,lit,track}
 function emit(o){if(parts.length>=N)return;o.age=0;o.rot=o.rot??R(0,TAU);o.rv=o.rv??R(-1,1);o.seed=rnd();parts.push(o)}
 const PK={puff:0,spark:1,chip:2,flame:3,glow:4};
 const pPr=OFF?null:program(`layout(location=0) in vec2 cn;layout(location=1) in vec4 iP;layout(location=2) in vec4 iC;layout(location=3) in vec4 iV;layout(location=4) in vec4 iX;
uniform mat4 vp;uniform vec3 eye,camR,camU;uniform vec4 amb,haze;uniform vec4 L[16];uniform int nl;
out vec2 uv;out vec4 col;out vec3 w;out float kind,gz,sd,age;
void main(){
 kind=iV.w;gz=iX.x;age=iX.z;sd=iX.w;uv=cn;vec3 p=iP.xyz;float sz=iP.w;
 if(kind==1.||kind==3.||kind==5.){
  // a streak along its own velocity: a spark is a short hot line, a flame a soft tongue out of the pipe, a drop of spray a wet thread
  vec3 b=p-iV.xyz*(kind==3.?.055:kind==5.?.03:.034),d=b-p;if(dot(d,d)<1e-6)d=camU*.01;
  vec3 s=normalize(cross(d,p-eye))*sz;w=mix(p,b,cn.y*.5+.5)+s*cn.x;
 }else{float c=cos(iX.y),n=sin(iX.y);vec2 q=vec2(c*cn.x-n*cn.y,n*cn.x+c*cn.y);w=p+(camR*q.x+camU*q.y)*sz;}
 vec3 c=iC.rgb;
 if(kind==0.||kind==2.||kind==5.){
  // lit by the street, the moon and the lamps of the cars round it
  vec3 l=amb.rgb;for(int i=0;i<16;i++){if(i>=nl)break;vec3 D=L[i*2].xyz-p;float r=L[i*2].w;l+=L[i*2+1].rgb/(1.+dot(D,D)/(r*r));}
  // a drop of water takes the lamp's light as a glint, not its colour: near a tail lamp it should read wet and pale, not pink
  if(kind==5.){l=min(l,vec3(1.1));l=mix(vec3(dot(l,vec3(.3,.55,.15))),l,.35);}
  c*=l;
 }
 float fog=smoothstep(26.,haze.w,length(eye-p));
 float dE=length(eye-p);   // nothing smeared over the lens: what drifts right up to the camera fades out first
 col=vec4(kind==1.||kind==3.||kind==4.?c*(1.-fog):mix(c,haze.rgb,fog*.85),iC.a*(kind==0.||kind==5.?smoothstep(1.3,5.,dE):1.));
 gl_Position=vp*vec4(w,1.);}`,`
in vec2 uv;in vec4 col;in vec3 w;in float kind,gz,sd,age;out vec4 frag;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 float r=length(uv),a;
 if(kind==0.){   // a puff: soft, ragged at the edge, faded into the ground where it meets it
  float n=vn(uv*2.3+sd*17.+age*1.3)*.6+vn(uv*5.1-sd*9.)*.4;a=smoothstep(1.,.15,r+(n-.5)*.55)*(.55+.6*n);
  a*=smoothstep(gz-.02,gz+.32,w.z);frag=vec4(col.rgb*col.a*a,col.a*a);return;}
 if(kind==2.){if(max(abs(uv.x),abs(uv.y)*1.6)>1.)discard;frag=vec4(col.rgb,1.)*col.a;return;}
 if(kind==1.){a=(1.-abs(uv.x))*smoothstep(-1.,-.6,uv.y);frag=vec4(col.rgb*col.a*a,0.);return;}
 if(kind==5.){a=(1.-abs(uv.x))*smoothstep(-1.,-.3,uv.y)*smoothstep(1.,.5,uv.y);frag=vec4(col.rgb*col.a*a,col.a*a);return;}
 if(kind==3.){float y=uv.y*.5+.5,x=abs(uv.x);a=smoothstep(1.,.2,x+y*.6)*smoothstep(1.,.55,y)*(.75+.5*vn(vec2(uv.x*3.,y*6.-age*30.+sd*9.)));
  vec3 c=mix(vec3(.55,.7,1.)*1.6,col.rgb,smoothstep(.0,.45,y));frag=vec4(c*col.a*a,0.);return;}
 a=exp(-r*r*4.)*(1.-smoothstep(.8,1.,r));frag=vec4(col.rgb*col.a*a,0.);}`);
 const quad=OFF?null:gl.createBuffer(),pBuf=OFF?null:gl.createBuffer(),pVao=OFF?null:gl.createVertexArray();
 if(!OFF){gl.bindVertexArray(pVao);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);attr(0,2,gl.FLOAT,8,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferData(gl.ARRAY_BUFFER,PA.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<4;i++){attr(1+i,4,gl.FLOAT,64,16*i);gl.vertexAttribDivisor(1+i,1)}gl.bindVertexArray(null)}
 // ---- skid marks: a ring of road-hugging strips, one per wheel per stretch of rubber laid ----
 const SN=4000,SA=new Float32Array(SN*12);let sHead=0,sCount=0,sDirty=true;   // p0 xyz, w | p1 xyz, alpha | born, wet, 0, 0
 const sPr=OFF?null:program(`layout(location=0) in vec2 cn;layout(location=1) in vec4 A;layout(location=2) in vec4 B;layout(location=3) in vec4 C;
uniform mat4 vp;uniform vec3 eye;uniform float time;out vec2 uv;out float al;
void main(){vec3 d=B.xyz-A.xyz;vec3 s=normalize(cross(d+vec3(0,1e-5,0),vec3(0,0,1)))*A.w*.5;vec3 w=mix(A.xyz,B.xyz,cn.y*.5+.5)+s*cn.x;
 uv=vec2(cn.x,dot(w,normalize(d+vec3(1e-5))));al=B.w*(1.-smoothstep(45.,75.,time-C.x))*(1.-smoothstep(90.,240.,length(w-eye)));gl_Position=vp*vec4(w,1.);}`,`
in vec2 uv;in float al;out vec4 frag;
void main(){float e=smoothstep(1.,.55,abs(uv.x)),t=.78+.22*sin(uv.y*31.)*sin(uv.x*9.);float a=al*e*t;frag=vec4(vec3(.012,.012,.014)*a,a);}`);
 const sBuf=OFF?null:gl.createBuffer(),sVao=OFF?null:gl.createVertexArray();
 if(!OFF){gl.bindVertexArray(sVao);gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(0,2,gl.FLOAT,8,0);gl.bindBuffer(gl.ARRAY_BUFFER,sBuf);gl.bufferData(gl.ARRAY_BUFFER,SA.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){attr(1+i,4,gl.FLOAT,48,16*i);gl.vertexAttribDivisor(1+i,1)}gl.bindVertexArray(null)}
 function skid(W,p,w,a,t,wet){
  // W: one wheel's last mark; a new strip each time it has moved on 0.3 m
  if(a<.03){W.last=null;return}
  if(W.last){const d=hypot(p[0]-W.last[0],p[1]-W.last[1]);if(d<.3)return;if(d<4){SA.set([...W.last,w,...p,a*(wet?.55:1),t,wet,0,0],sHead*12);sHead=(sHead+1)%SN;sCount=min(SN,sCount+1);sDirty=true}}
  W.last=p}
 // ---- puddles: the road pictures' own water (u = road(v*.134), as the night road shaders read it), sampled once at load ----
 let pud=null;
 if(!OFF&&data.images&&data.images.road){const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.drawImage(im,0,0,256,256);const d=g.getImageData(0,0,256,256).data;pud=new Uint8Array(65536);for(let i=0;i<65536;i++)pud[i]=d[i*4]}catch(e){pud=null}};im.src=data.images.road}
 const puddle=(x,s)=>{if(!pud)return 0;const u=((x*.134)%1+1)%1,v=((s*.134)%1+1)%1;return pud[(v*256|0)*256+(u*256|0)]/255};
 // ---- state of the run ----
 const me={B:{},W:[{},{},{},{}],S:{},roll:0,span:0,steer:0,B4:null,M:null,temp:[0,0],dmg:0,gear:1,pop:0,popT:0,vap:0,cool:0,lift:0,spin:0};
 const them=new Map();   // per opponent or traffic car: body, wheels, brake and pop memory
 let camV=[0,0,0],camP=null,lastT=null,lastS=null,dtF=0,lights=[],copyList=[],wetRoad=false,camK={lag:0,lagv:0,sh:0};
 const reset=()=>{parts.length=0;camP=null;them.clear();Object.assign(me,{B:{},W:[{},{},{},{}],S:{},roll:0,span:0,steer:0,temp:[0,0],dmg:0,pop:0,popT:0,vap:0,lift:0,bk:null,Bm:null,M:null});sCount=0;sHead=0;sDirty=true;camK={lag:0,lagv:0,sh:0}};
 const EXH={e911:[[-.53,-2.24,.19]],'996':[[.1,-.98,.74],[-.1,-.98,.74]]};
 const exhaustOf=(m,name)=>{if(name&&EXH[name])return EXH[name];const d=name&&data.models&&data.models[name];if(d&&d.exhaust&&d.exhaust.length)return d.exhaust;
  const y=-(4.3+(m&&m.len||0))/2-.02;return [[-.55,y,.3],[-.45,y,.3],[.45,y,.3],[.55,y,.3]]};
 const nameOf=m=>{for(const k in CARMESH)if(CARMESH[k]===m)return k;return ''};
 // a world point from a car's own coordinates
 const pt=(M,q)=>mv(M,q).slice(0,3);
 function ambient(s){
  const air=RT.airAt(s)||[178,.105,.137,.21];
  return DAY?[.8,.78,.74]:[air[1]*2.6+.05,air[2]*2.6+.055,air[3]*2.3+.06]}
 // ---- the player's car before the camera: springs, wheels, steering ----
 function pre(t,S,cam){
  if(OFF)return null;
  if(S!==lastS||lastT===null||t<lastT-.001||t-lastT>1){reset();lastS=S;lastT=t;dtF=0}
  dtF=t-lastT;lastT=t;
  const racing=t>=21,car=ME==='car';
  wetRoad=!DAY&&RT.wet!==false;
  if(!car||!racing){me.M=null;me.Bm=null;me.steer=S.turn||0;
   // r-feel: on the grid the engine is blipped and the body rocks on its mounts with it (FEEL.rev), squatting a little as the revs are held;
   // a blip let go pops the exhaust
   if(car&&typeof FEEL==='object'&&FEEL.on&&!RT.intro&&t>=RT.fly&&t<21){const rv=FEEL.rev(t),dv=(rv-(me.rv||0))/max(dtF,1e-3);me.rv=rv;
    if(dv<-2.2&&rv>.25&&me.popT<=0&&rnd()<.7){me.pop=R(.12,.26);me.popT=.45}
    me.M=surface(0,RT.startX,0);me.Bm=bodyM({q:[.006*rv+.0012*sin(t*47)*(.3+rv),.011*rv+.0015*sin(t*61)*(.3+rv),-.003*rv]},SPR.e911)}
   return {steer:S.turn||0,fov:0,lag:0,shake:[0,0,0],roll:0}}
  const M=surface(S.s,S.x,S.yaw),half=RT.halfAt?RT.halfAt(S.s):4.61;
  const dmgUp=S.damage>me.dmg+.25;let kick=null;
  if(dmgUp){const side=abs(S.x)>half-.15?sign(S.x):rnd()<.5?-1:1;kick=[-.25*S.damage,side*.9*S.damage,.35*S.damage];camK.sh=max(camK.sh,S.damage)}
  me.dmg=S.damage;
  body(me.B,M,dtF,SPR.e911,{s:S.s,kick,rough:1+.6*sm(half-.6,half,abs(S.x))});
  me.M=M;me.Bm=bodyM(me.B,SPR.e911);
  // wheels
  const ds=me.S.s===undefined||dtF<=0?0:S.s-me.S.s;me.S.s=S.s;
  roll(me.W[0],ds,dtF,.318);me.roll=me.W[0].d;me.span=me.W[0].span;
  // steering: the driver's lock, less of it at speed, and the wheels pointed down the slide when the tail is out
  const v=S.v||0,gam=atan2(S.vel||0,max(2,v)),slip=gam-(S.yaw||0),dr=sm(.07,.2,abs(slip))*sm(4,12,v);
  const A=mix((S.turn||0)*.23*(1-.3*sm(25,55,v)),clamp(slip*.85,-.42,.42)+(S.turn||0)*.04,dr);
  me.steer=clamp(A/.23,-1.8,1.8);
  // camera: shake at speed and on a knock, the lens a touch wider flat out, a lag under braking and power
  camK.sh=max(0,camK.sh-dtF*2.2);
  const aF=dot(me.B.a||[0,0,0],[M[4],M[5],M[6]]);
  if(dtF>0){const n=ceil(dtF/.004),h=dtF/n;for(let i=0;i<n;i++){camK.lagv+=h*(26*(clamp(aF*.028,-.48,.3)-camK.lag)-2*.7*5.1*camK.lagv);camK.lag+=h*camK.lagv}}
  const sp=sm(36,62,v),q=t*TAU;
  const shake=[(.006*sin(q*7.3)+.004*sin(q*12.9+1))*sp+.02*camK.sh*sin(q*23),(.005*sin(q*9.1+2)+.003*sin(q*15.7))*sp+.012*camK.sh*sin(q*19+1),
   .0012*sin(q*11.3)*sp+.004*camK.sh*sin(q*17)];
  return {steer:me.steer,fov:2.6*sm(42,64,v),lag:camK.lag,shake:shake.slice(0,2),roll:shake[2],pitch:me.B.q?me.B.q[0]:0,M}
 }
 const ceil=Math.ceil;
 // ---- after fleet(): every other vehicle's springs and wheels, and what everyone throws off ----
 function frame(t,S,F){
  if(OFF)return;
  const dt=dtF,live=dt>0&&dt<.2&&t>=(RT.intro?19.56:min(19.56,RT.fly));   // r-feel: from the grid shots onlights=[];
  if(dt>0){camV=camP&&dt<.2?lerp(camV,mul(sub(eye,camP),1/dt),.5):[0,0,0];camP=eye.slice()}
  const amb=ambient(F.s);
  // the player's own lamps light what is round the car
  const mc=me.M||F.mc,night=!DAY;
  if(night&&ME==='car'&&t>=19.56){for(const sx of [-1,1])lights.push([pt(mc,[sx*.59,-2.3,.5]),1.5,[.75*(.3+.9*S.brake),.07,.025]]);lights.push([pt(mc,[0,5,.7]),3.2,[.55,.5,.4]])}
  if(night&&F.me){const B=mm(F.me.M,F.me.fig.M[21]);lights.push([pt(B,[0,-1.1,.85]),1.1,[.9*(.4+.8*S.brake),.05,.015]])}
  if(night){const L=lampNear(F.s+10);if(L[3]>.05)lights.push([L.slice(0,3),9,[.9*L[3],.62*L[3],.34*L[3]]])}
  // others: springs, wheels, lamps, spray
  const seen=new Set();
  for(const e of fleetList){
   if(e.me){if(S.p){const o=me.bk||(me.bk={W:{},odo:S.p.odo}),ds=dt>0?S.p.odo-o.odo:0;o.odo=S.p.odo;roll(o.W,ds,dt,.304);e.fxRoll=o.W.d;e.fxOdo=S.p.odo;e.fxSpan=o.W.span}continue}
   const key=e.k+':'+(e.rider||'')+':'+(e.ph??'')+':'+(e.dir||1);seen.add(key);
   let o=them.get(key);if(!o){o={B:{},W:{},key,br:e.brake||0,s:e.s};them.set(key,o)}
   const ds=dt>0?e.s-o.s:0;o.s=e.s;o.v=dt>0?ds/dt:o.v||0;
   if(abs(ds)>30){o.B={};o.W={}}
   if(e.k!=='bike'&&e.m&&(e.m.rig===0||e.m.parts||e.m.stat)){const Pm=e.m.stat?SPR.street:springOf(e.m);body(o.B,e.M,dt,Pm,{s:e.s});e.fxB=bodyM(o.B,Pm);
    if(t<21&&typeof FEEL==='object'&&FEEL.on&&Number.isInteger(e.ph)&&!e.dim){const rv=FEEL.rev(t,e.ph+1);e.fxB=mm(e.fxB||I,ry(.01*rv+.0012*sin(t*53+e.ph)*(.3+rv)))}}   // r-feel: the rivals rev on the grid too
   roll(o.W,ds,dt,e.k==='bike'?.304:e.m&&e.m.wheelR||.318);e.fxRoll=o.W.d;e.fxOdo=e.s;e.fxSpan=e.d<70?o.W.span:0;
   const v=abs(o.v||0);
   if(night&&e.d<60&&e.dir>0){const y=-(4.3+(e.m&&e.m.len||0))/2-.15;lights.push([pt(e.M,[0,e.k==='bike'?-1.1:y,.6]),1.6,[.8*(.3+.9*(e.brake||0)),.045,.012]])}
   if(!live||e.d>110)continue;
   const rate=dt*(e.d<45?1:e.d<80?.5:.25);
   // spray off the wet road
   if(wetRoad&&v>7){const len=(e.m&&e.m.len||0)*.5,ws=e.k==='bike'?[[0,-.72],[0,.72]]:[[-.78,-1.2-len*.6],[.78,-1.2-len*.6],[-.76,1.2+len*.4],[.76,1.2+len*.4]];
    for(const [x,y] of ws)spray(e.M,[x,y,0],o.v*e.dir,v,rate*(y<0?1:.45)*(e.k==='bike'?.7:1),amb)}
   // a pop of flame as a sports car or a bike comes off the power
   const br=e.brake||0;if(e.k!=='car'||!e.dim){if(br>.5&&o.br<=.5&&v>22&&rnd()<.75)o.pop=.4+R(0,.25);}
   o.br=br;
   // nitrous: a rival's shot (race.js N2O.rival), the same blue flame
   const ro=!e.dim&&e.dir>0&&Number.isInteger(e.ph)&&S.o&&S.o[e.ph];if(ro&&ro.n2e>.04){const X=exhaustOf(e.m,nameOf(e.m));for(const q of X)for(let i=0,c=cnt(dt*75*ro.n2e);i<c;i++)flame(e.M,q,e.dir*o.v,.65+.6*ro.n2e,1)}
   if(o.pop>0){o.pop-=dt;if(rnd()<dt*22){const nm=e.k==='bike'?'996':nameOf(e.m),X=exhaustOf(e.m,nm);const M2=e.k==='bike'&&e.P&&e.P[21]?mm(e.M,e.P[21]):e.M;for(const q of X)flame(M2,q,e.dir*o.v,.7+R(0,.6))}}
  }
  for(const k of them.keys())if(!seen.has(k))them.delete(k);
  // the player's own wheels and exhaust
  if(live)mine(t,S,F,amb);
  // age, move, bounce
  if(dt>0){
   for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt/p.life;if(p.age>=1){parts[i]=parts[parts.length-1];parts.pop();continue}
    const d=exp(-p.drag*dt);p.vx*=d;p.vy*=d;p.vz=p.vz*d-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.rv*dt;
    if(p.bounce){if(p.track){p.s+=(p.vx*p.fx+p.vy*p.fy)*dt;p.gz=at(p.s,0)[2]}if(p.z<p.gz+.01){p.z=p.gz+.01;p.vz=-p.vz*p.bounce;p.vx*=.6;p.vy*=.6;p.rv*=.5}}}
  }
 }
 // spray: droplets and a mist that hangs behind a wheel on the wet road, lit by whatever lamps are near
 function spray(M,q,vs,v,k,amb){
  // droplets thrown up off the tread keep most of the car's speed for a moment, so they fan out just behind the wheel; the mist they leave
  // hangs over the road and drifts back past whoever follows
  const f=[M[4],M[5],M[6]],r=[M[0],M[1],M[2]],p=pt(M,q),side=sign(q[0]||1e-9),n=k*v*1.5;
  for(let i=0,c=cnt(n);i<c;i++){
   const big=rnd()<.16,u=big?R(.55,.8):R(.78,.94),out=R(.3,1.5)*(big?.6:1);
   emit(big?{x:p[0]+R(-.1,.1),y:p[1]+R(-.1,.1),z:p[2]+.15,vx:f[0]*vs*u+r[0]*side*out,vy:f[1]*vs*u+r[1]*side*out,vz:R(.4,1.2),
    life:R(1.2,2),s0:.3,s1:R(1.6,2.6),k:0,c:[.7,.74,.8],a:.1,drag:1.1,g:-.15,gz:p[2]}
    :{x:p[0]-f[0]*.3+R(-.1,.1),y:p[1]-f[1]*.3+R(-.1,.1),z:p[2]+R(.05,.2),vx:f[0]*vs*u+r[0]*side*out*.7,vy:f[1]*vs*u+r[1]*side*out*.7,vz:R(.4,1.9),
    life:R(.25,.45),s0:R(.012,.022),s1:.03,k:5,c:[1.1,1.15,1.25],a:.38,drag:.5,g:7,gz:p[2]-.2,rot:0,rv:0})}
 }
 function smoke(p,vel,k,amb,heavy,light){
  const L=light?.6:1;
  for(let i=0,c=cnt(k);i<c;i++)emit({x:p[0]+R(-.15,.15),y:p[1]+R(-.15,.15),z:p[2]+.18,vx:vel[0]*R(.15,.4)+R(-.6,.6),vy:vel[1]*R(.15,.4)+R(-.6,.6),vz:R(.3,1)*L,
   life:R(1.6,2.8)*(heavy?1.3:1)*(light?.8:1),s0:.35,s1:R(2.2,3.6)*(heavy?1.3:1)*L,k:0,c:wetRoad?[.75,.77,.8]:[.88,.88,.88],a:(wetRoad?.2:.36)*(heavy?1.25:1)*(light?.7:1),drag:1.5,g:-.35,gz:p[2]})}
 function sparks(p,vel,n,hot=1){
  const f=unit(vel.some(x=>x)?vel:[0,1,0]);
  for(let i=0,c=cnt(n);i<c;i++){const u=R(.3,.95);emit({x:p[0],y:p[1],z:p[2],vx:vel[0]*u+R(-3,3),vy:vel[1]*u+R(-3,3),vz:R(.5,4.2),life:R(.18,.55),s0:.011,s1:.006,k:1,c:[1.8*hot,.62*hot,.16*hot],a:1,drag:1.2,g:9.8,gz:p[2]-.3,bounce:.35,rot:0,rv:0})}}
 function chips(p,vel,n,c,track){
  for(let i=0,c=cnt(n);i<c;i++){const u=R(.2,.8);const o={x:p[0],y:p[1],z:p[2]+.1,vx:vel[0]*u+R(-2.5,2.5),vy:vel[1]*u+R(-2.5,2.5),vz:R(1,4.5),life:R(.6,1.3),s0:R(.018,.05),s1:.03,k:2,c,a:1,drag:.6,g:9.8,gz:p[2],bounce:.3,rv:R(-14,14)};
   if(track){o.track=1;o.s=track.s;o.fx=track.f[0];o.fy=track.f[1]}emit(o)}}
 function flame(M,q,vs,k,blue){
  const f=[M[4],M[5],M[6]],p=pt(M,q),back=mul(f,-1),L=blue?1.15:1;   // nitrous (blue): a short, hard blue cone at the pipe, a wider blue glow
  emit({x:p[0]+back[0]*.04,y:p[1]+back[1]*.04,z:p[2],vx:f[0]*vs-f[0]*R(6,11)*k*L,vy:f[1]*vs-f[1]*R(6,11)*k*L,vz:R(-.2,.4),life:R(.05,.11)*L,s0:(.07*k+.03)*(blue?1.3:1),s1:(.11*k+.04)*(blue?1.1:1),k:3,c:blue?(rnd()<.35?[1,1.35,2.3]:[.25,.6,2.3]):[1.6,.55,.12],a:1,drag:6,g:0,gz:p[2]-1,rot:0,rv:0});
  emit({x:p[0],y:p[1],z:p[2],vx:f[0]*vs,vy:f[1]*vs,vz:0,life:.08,s0:.22*k+.1,s1:.3*k*(blue?1.3:1),k:4,c:blue?[.2,.45,1.7]:[1.2,.45,.12],a:.9,drag:0,g:0,gz:p[2]-1})}
 function vapour(M,q,vs,k){
  const f=[M[4],M[5],M[6]],p=pt(M,q);
  for(let i=0,c=cnt(k);i<c;i++)emit({x:p[0],y:p[1],z:p[2],vx:f[0]*vs-f[0]*R(.8,1.8)+R(-.2,.2),vy:f[1]*vs-f[1]*R(.8,1.8)+R(-.2,.2),vz:R(.15,.5),life:R(1.4,2.4),s0:.06,s1:R(.6,1.1),k:0,c:[.9,.92,.96],a:.13,drag:1.8,g:-.25,gz:p[2]-.25})}
 function mine(t,S,F,amb){
  const dt=dtF;
  if(ME==='bike'){const p=S.p;if(!p||!F.me)return;const M=F.me.M,v=S.v||0;
   if(wetRoad&&v>7)for(const y of [-.72,.72])spray(mm(M,F.me.fig.M[21]),[0,y,-.3],v,v,dt*.8*(y<0?1:.5),amb);
   if(p.crash>0&&v>3){const f=[M[4],M[5],M[6]];sparks(pt(M,[0,0,.05]),mul(f,v*.8),dt*140*sm(3,20,v))}
   if(S.skid>.4&&v>6&&!wetRoad)smoke(pt(M,[0,-.72,0]),mul([M[4],M[5],M[6]],v),dt*24*S.skid,amb);
   const X=EXH['996'],B=mm(M,F.me.fig.M[21]);
   if(S.fire>.3)for(const q of X)if(rnd()<dt*30)flame(B,q,v,.6*S.fire);
   return}
  const M=me.M;if(!M)return;
  const v=S.v||0,f=[M[4],M[5],M[6]],rt=[M[0],M[1],M[2]],half=RT.halfAt?RT.halfAt(S.s):4.61,vel=add(mul(f,v),mul(rt,S.vel||0));
  const aF=dot(me.B.a||[0,0,0],f);
  // wheelspin off the line, the slide, the handbrake, a locked front under a stamp on the brakes
  const spin=sm(3.5,7,aF)*(1-sm(5,12,v))*sm(.5,2,v+1)*(wetRoad?.3:.42);me.spin=spin;
  const slide=S.skid*sm(.3,.75,S.skid)*sm(7,18,v),lock=sm(.85,1,S.brake)*sm(22,40,v)*(1-sm(.2,.5,S.skid));
  const WH=[[-.71,-1.165],[.71,-1.165],[-.687,1.106],[.687,1.106]];
  WH.forEach(([x,y],i)=>{
   const rear=y<0,p=pt(M,[x,y,0]),k=rear?max(spin,slide):max(slide*.35,lock*.6);
   if(k>.05)smoke(p,vel,dt*(wetRoad?26:44)*k,amb,rear&&slide>.5,slide<spin);
   skid(me.W[i],[p[0],p[1],p[2]+.02],.2,k>.12?min(1,k)*(wetRoad?.4:.62):0,t,+wetRoad);
   // spray and splashes on the wet road
   if(wetRoad&&v>6){spray(M,[x,y,0],v,v,dt*(rear?1:.5),amb);
    const pd=puddle(S.x+x,S.s+y);if(pd>.86&&(me.W[i].pud===undefined||abs(S.s-me.W[i].pud)>7)&&v>12){me.W[i].pud=S.s;for(let j=0;j<3;j++)spray(M,[x+R(-.1,.1),y,0],v,v,.04+v*.002,amb)}}
   // off the edge: dust and grit by day, mud and grit by night
   const wx=S.x+x;if(abs(wx)>half+.25&&v>3){const fly=sm(3,25,v);
    if(DAY)for(let j=0,c=cnt(dt*30*fly);j<c;j++)emit({x:p[0]+R(-.2,.2),y:p[1]+R(-.2,.2),z:p[2]+.1,vx:vel[0]*R(.1,.35)+R(-1,1),vy:vel[1]*R(.1,.35)+R(-1,1),vz:R(.4,1.6),life:R(1.4,2.6),s0:.3,s1:R(2,3.4),k:0,c:[.72,.62,.48],a:.2,drag:1.6,g:-.15,gz:p[2]});
    chips(p,mul(vel,.4),dt*18*fly,DAY?[.33,.29,.24]:[.05,.045,.04],{s:S.s+y,f})}
  });
  // against the rail: a fan of sparks off the corner rubbing it; a knock: a burst, bits of trim
  const side=sign(S.x),bounce=S.damage>.6&&(me.hit||0)<S.damage-.3&&abs(S.x)>half-.3;if(bounce)me.rub=.45;me.rub=max(0,(me.rub||0)-dt);
  const onRail=(abs(S.x)>=half-.08||me.rub>0)&&v>4;
  // r-feel: rubbing a rival (raceStep's touch flag): sparks where the two meet
  for(const o of S.o)if(o.tw&&v>4){const ds=clamp(o.s-S.s,-1.9,1.9),sd=sign(o.x-S.x)||1;sparks(pt(M,[sd*.88,ds*.8,.36]),mul(vel,.8),dt*(o.k==='bike'?40:70)*(1+abs(S.vel||0)*.3))}
  // r-feel: after the flag, a little smoke off the hot rear tyres and brakes as it rolls to a stop
  if(S.end>0&&v>.8&&v<22)for(const [x,y] of [[-.71,-1.165],[.71,-1.165]])smoke(pt(M,[x,y,0]),vel,dt*7*sm(22,8,v),amb,false,true);
  if(onRail){for(const y of [1.75,-1.7])sparks(pt(M,[side*.86,y,.32]),mul(vel,.75),dt*110*sm(4,30,v)*(me.rub>0?1:.6))}
  if(S.damage>.6&&(me.hit||0)<S.damage-.3){const y=onRail?1.6:2.1,q=pt(M,[onRail?side*.86:R(-.5,.5),y,.4]);sparks(q,mul(vel,.6),40+30*S.damage);if(v>12)chips(q,mul(vel,.5),10,[.04,.04,.045],{s:S.s,f}),chips(q,mul(vel,.5),4,[.5,.08,.1],{s:S.s,f})}
  me.hit=S.damage;
  // bottoming out in a dip at speed
  const h2=(height(S.s+2.5)-2*height(S.s)+height(S.s-2.5))/6.25,aV=v*v*h2;
  if(aV>13&&(me.B.q?me.B.q[2]<-.012:1))sparks(pt(M,[R(-.4,.4),1.2,.06]),mul(vel,.8),dt*160*sm(13,22,aV),.8);
  // exhaust: vapour from a cold engine on a night start and at idle; flame on a lift at high revs or a downshift, and under the boost
  const X=EXH.e911;
  if(!DAY){const cold=1-sm(26,34,t),idle=1-sm(1,6,v);const k=dt*(5*idle+9*cold*(1-sm(10,24,v)));if(k>0)for(const q of X)vapour(M,q,v,k)}
  const lifted=me.lift>.6&&aF<-1.4&&v>18&&(S.rpm||0)>4200,down=S.gear<me.gear&&v>16;
  if((lifted||down)&&me.popT<=0&&rnd()<(down?.85:.6)){me.pop=R(.25,.55);me.popT=1.2}
  me.popT-=dt;me.lift=aF>1.5?min(1.5,me.lift+dt*4):max(0,me.lift-dt*.8);me.gear=S.gear;
  if(me.pop>0){me.pop-=dt;if(rnd()<dt*18)for(const q of X)flame(M,q,v,R(.6,1.2))}
  if(S.fire>.3)for(const q of X)if(rnd()<dt*40)flame(M,q,v,.9*S.fire);
  if(S.n2e>.04)for(const q of X)for(let i=0,c=cnt(dt*75*S.n2e);i<c;i++)flame(M,q,v,.65+.6*S.n2e,1);   // nitrous: the blue flame
  // brake discs: hot after a hard stop, a faint glow through the spokes at night
  for(let a=0;a<2;a++){me.temp[a]=me.temp[a]*exp(-dt/6)+S.brake*v*dt*(a?.0075:.011)*(S.brake>.5?1:.3);me.temp[a]=min(me.temp[a],1.4)}
  if(!DAY)WH.forEach(([x,y],i)=>{const T=sm(.35,1.2,me.temp[y>0?0:1]);if(T>.02)emit({x:0,y:0,z:0,...xyz(pt(M,[x-sign(x)*.16,y,.318])),vx:0,vy:0,vz:0,life:dt*1.01||.02,s0:.17,s1:.17,k:4,c:[1.3,.32,.07],a:.42*T,drag:0,g:0,gz:-1e4})});
 }
 const xyz=p=>({x:p[0],y:p[1],z:p[2]});
 // ---- drawing ----
 function ground(t){
  if(OFF||!sCount)return;
  const u=use(sPr);gl.uniform1f(u.time,t);
  gl.bindVertexArray(sVao);gl.bindBuffer(gl.ARRAY_BUFFER,sBuf);if(sDirty){gl.bufferSubData(gl.ARRAY_BUFFER,0,SA,0,sCount*12);sDirty=false}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);
  gl.drawArraysInstanced(gl.TRIANGLES,0,6,sCount);
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
 const order=new Uint16Array(N),dist=new Float32Array(N);
 function draw(F){
  if(OFF||!parts.length)return;
  const n=parts.length;
  for(let i=0;i<n;i++){const p=parts[i];order[i]=i;dist[i]=(p.x-eye[0])*fwd[0]+(p.y-eye[1])*fwd[1]+(p.z-eye[2])*fwd[2]}
  const idx=Array.from(order.subarray(0,n)).sort((a,b)=>dist[b]-dist[a]);
  let m=0;
  for(const i of idx){const p=parts[i];if(dist[i]<.15)continue;const a=p.age,o=m*16;
   const sz=mix(p.s0,p.s1,1-(1-a)*(1-a));
   const fade=p.k===0?sm(0,.08,a)*(1-sm(.35,1,a)):p.k===2?1-sm(.75,1,a):p.k===4?1:(1-a);
   PA[o]=p.x;PA[o+1]=p.y;PA[o+2]=p.z;PA[o+3]=sz;PA[o+4]=p.c[0];PA[o+5]=p.c[1];PA[o+6]=p.c[2];PA[o+7]=p.a*fade;
   // streaks are drawn as the following camera sees them: their speed less the camera's
   PA[o+8]=p.vx-camV[0];PA[o+9]=p.vy-camV[1];PA[o+10]=p.vz-camV[2];PA[o+11]=p.k;PA[o+12]=p.gz;PA[o+13]=p.rot;PA[o+14]=a;PA[o+15]=p.seed;m++}
  if(!m)return;
  const u=use(pPr),air=RT.airAt(F.s)||[178,.105,.137,.21],amb=ambient(F.s);
  gl.uniform3fv(u.camR,right);gl.uniform3fv(u.camU,topV);gl.uniform4f(u.amb,...amb,0);gl.uniform4f(u.haze,air[1],air[2],air[3],max(120,air[0]));
  const L=new Float32Array(64);const nl=min(8,lights.length);for(let i=0;i<nl;i++){const [p,r,c]=lights[i];L.set([...p,r,...c,0],i*8)}
  gl.uniform4fv(u['L[0]'],L);gl.uniform1i(u.nl,nl);
  gl.bindVertexArray(pVao);gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,PA,0,m*16);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.drawArraysInstanced(gl.TRIANGLES,0,6,m);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
 // ---- smeared wheels: each fast wheel is drawn again a few times round its own axle over the shutter's sweep, each copy over what is
 // there by a constant alpha (1/2, 1/3, ...), so the gaps between the spokes fill with spoke and the wheel reads as a spinning disc ----
 function copy(M,q,span,rim){if(!OFF&&span>.1&&!MIRRORING)copyList.push([M,q,span,rim])}
 function copies(u){
  if(!copyList.length)return;
  gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);
  for(const [M,q,span,rim] of copyList){const n=span>.6*P5?5:span>.3*P5?4:3;if(rim)gl.uniform4fv(u.rim,rim);
   for(let k=1;k<n;k++){gl.blendColor(0,0,0,1/(k+1));gl.uniformMatrix4fv(u.m,false,mm(M,rx(-span*k/n)));gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.t,gl.UNSIGNED_SHORT,0)}
   if(rim)gl.uniform4fv(u.rim,[0,0,0,0])}
  copyList.length=0;gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
 // the cockpit camera rides in the body: a point carried by the body's own pitch, roll and heave
 function attach(p){const M=me.M,B=me.Bm;if(!M||!B)return p;const d=sub(p,[M[12],M[13],M[14]]),l=[dot(d,[M[0],M[1],M[2]]),dot(d,[M[4],M[5],M[6]]),dot(d,[M[8],M[9],M[10]])];return mv(M,mv(B,l).slice(0,3)).slice(0,3)}
  return {pre,frame,ground,draw,copy,copies,attach,me,get on(){return !OFF},cam:()=>camK,stats:()=>({parts:parts.length,skids:sCount,kinds:parts.reduce((a,p)=>(a[p.k]=(a[p.k]||0)+1,a),{}),one:parts[0],me:{q:me.B.q,a:me.B.a,steer:me.steer,span:me.span},lights:lights.length})}
})();
