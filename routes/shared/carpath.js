// ---------- routes/shared/carpath.js: cars and bikes the story moves (motion-cars, 23 Dec 2026) ----------
// One way to drive a car (or push or ride a bike) along a line of points and park it, for every road page, in that road's own metres
// (its one global is CARPATH: Virgo and Sagittarius have a CP of their own, campus metres):
// s along the road, x across it (+ to the right), a the car's yaw against the road (+ to the right, as the kit's r.yaw and CARS[k].a).
// Built from Sagittarius's drive to the student car park (../sagittarius/story.js cpath/speeds/move), the one copy that was right:
//  - path(): a smooth line (Catmull-Rom, resampled every 0.25 m), its heading taken from either side of the point (no steps), its curvature
//    smoothed; it can start with a lead-in along the car's own heading (no sideways whip when the story takes the car) and end on the bay's
//    own axis (the nose is lined up before the stop, never turned on the spot);
//  - speeds(): how fast at each point: held under a top speed, slower in tight bends (lateral grip), braking comfortably to the stop;
//  - drive(): moves a car along it: its speed eased (never more than `hard` m/s^2 off in a second), its heading only ever from the path it
//    moves along (bicycle geometry: it turns only while it rolls), the front wheels steered from the path's curvature, the wheels rolled by
//    the distance driven (backwards in reverse), brake lamps while it slows, and its accelerations for the body;
//  - manoeuvre()/step(): several legs (forward, stop, reverse, forward), a pause at each change of direction with the brakes on, the wheels
//    turned to the next leg's lock while it stands (as a driver does), and the body settling;
//  - threePoint()/arc(): a real turn round in a street for an NPC: forward on full lock, stop, back on the other lock, forward away;
//  - body(): a small spring and damper per car: the nose dips under braking, squats pulling away, the body leans out in a turn, rocks
//    once when it stops, shakes a little while the engine idles standing, and rocks on a door slam. A few tenths of a degree, never more than ~2;
//  - ground(): height, pitch and roll from the ground under the four wheels;
//  - dress(): puts steer, wheel roll and body motion on an entry a page hands the kit (parkedInView), through the kit's own fields
//    (e.steer, e.fxRoll, e.fxB: racekit/engine.js fleetDraw, as cars-fx added them; fx.js springs only the cars in fleetList);
//  - wheels(): the player's own car, while a page drives it: its wheels rolled by the distance driven (fx.js FX.me.roll; its springs and
//    body are fx.js's own, from the car's motion). Its steer is the page's r.turn.
const CARPATH=(()=>{
const WB=2.35,SU=.23,WR=.318;      // the 911's wheelbase, the kit's steer unit (radians per 1), its wheel radius
const wrapA=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI};
const lerpA=(a,b,t)=>a+wrapA(b-a)*t;
// ----- the line -----
// pts: [[s,x],...]. o.from {s,x,a,v}: the car as it is (its point replaces pts[0]; a lead-in point along its heading, v*0.7 m (o.lead at least)
// ahead; given points nearer than that along its heading are dropped). o.a0: the heading to start on (no lead-in). o.end: the heading to arrive
// at (the line's last tangent is laid along it; o.run metres of straight before the end if asked, none by default). o.back: the car goes backwards along this line (its nose against the way).
function path(pts,o={}){
 let P=pts.map(p=>[p[0],p[1]]);const dirOf=a=>[cos(a),sin(a)];let t0=null,t1=null;
 if(o.from){const f=o.from,fa=o.back?f.a+PI:f.a,v=abs(f.v||0),c=cos(fa),sn=sin(fa);P[0]=[f.s,f.x];t0=dirOf(fa);
  // moving: a straight lead-in along its heading, v*0.7 m, before it turns off it; given points nearer than that along its heading go
  const L=v>1.5?max(o.lead??3,v*.7):0,keep=[P[0]];if(L)keep.push([f.s+c*L,f.x+sn*L]);
  for(let i=1;i<P.length;i++){const ds=P[i][0]-f.s,dx=P[i][1]-f.x,ahead=ds*c+dx*sn;if(i===P.length-1||ahead>max(L*1.35,.5))keep.push(P[i])}P=keep}
 if(!o.from&&o.a0!==undefined)t0=dirOf(o.back?o.a0+PI:o.a0);   // a0: the car's yaw where it stands (no lead-in)
 if(o.end!==undefined){const e=P[P.length-1],ea=o.back?o.end+PI:o.end,run=o.run??0;t1=dirOf(ea);
  if(run>0){const q=[e[0]-cos(ea)*run,e[1]-sin(ea)*run];while(P.length>2&&hypot(P[P.length-2][0]-e[0],P[P.length-2][1]-e[1])<run*1.2)P.splice(P.length-2,1);P.splice(P.length-1,0,q)}}
 // a Hermite spline through the points: Catmull-Rom tangents inside, the car's own heading at the start and the bay's at the end
 const m=P.length,T=P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(m-1,i+1)];return [(b[0]-a[0])/(i&&i<m-1?2:1),(b[1]-a[1])/(i&&i<m-1?2:1)]});
 if(t0&&m>1){const l=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]);T[0]=[t0[0]*l,t0[1]*l]}
 if(t1&&m>1){const l=hypot(P[m-1][0]-P[m-2][0],P[m-1][1]-P[m-2][1]);T[m-1]=[t1[0]*l,t1[1]*l]}
 // interior tangents no longer than the shorter chord beside them (no loops where the points bunch up)
 for(let i=1;i<m-1;i++){const l=min(hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])),q=hypot(...T[i]);if(q>l*1.2)T[i]=T[i].map(v=>v*l*1.2/q)}
 const fine=[];
 for(let i=0;i<m-1;i++){const p0=P[i],p1=P[i+1],m0=T[i],m1=T[i+1],n=max(4,Math.ceil(hypot(p1[0]-p0[0],p1[1]-p0[1])/.04));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2;
   fine.push([h00*p0[0]+h10*m0[0]+h01*p1[0]+h11*m1[0],h00*p0[1]+h10*m0[1]+h01*p1[1]+h11*m1[1]])}}
 fine.push(P[m-1].slice());
 const ST=.25,S=[fine[0][0]],X=[fine[0][1]];let acc=0;
 for(let i=1;i<fine.length;i++){const a=fine[i-1],b=fine[i];let l=hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-9)continue;let u=0;
  while(acc+l-u>=ST){const need=ST-acc;u+=need;const t=u/l;S.push(mix(a[0],b[0],t));X.push(mix(a[1],b[1],t));acc=0}acc+=l-u}
 const e=fine[fine.length-1],r_=hypot(e[0]-S[S.length-1],e[1]-X[X.length-1]);if(r_<ST*.5&&S.length>2){S[S.length-1]=e[0];X[X.length-1]=e[1]}else if(r_>1e-4){S.push(e[0]);X.push(e[1])}   // the end itself, the last step 0.12 to 0.37 m
 const n=S.length,len=(n-2)*ST+hypot(S[n-1]-S[n-2],X[n-1]-X[n-2]),k=2,TH=new Float64Array(n),K=new Float64Array(n);
 // heading from either side (0.5 m each way); curvature from the heading either side, smoothed over a metre
 for(let i=0;i<n;i++){const a=max(0,i-k),b=min(n-1,i+k);TH[i]=atan2(X[b]-X[a],S[b]-S[a])}
 for(let i=1;i<n;i++)TH[i]=TH[i-1]+wrapA(TH[i]-TH[i-1]);
 // at the two ends the heading is the one asked for (the car's own, the bay's), blended into the line's over half a metre
 const kb=min(k,floor((n-1)/2));   // a short leg (a bike shuffled half a metre) still starts and ends on the headings asked for
 const fa=o.from?o.from.a:o.a0;if(fa!==undefined&&kb>0){const f0=TH[kb],w=TH[0]+wrapA((o.back?fa+PI:fa)-TH[0]);for(let i=0;i<kb;i++)TH[i]=mix(w,f0,i/kb)}
 if(o.end!==undefined&&kb>0){const f0=TH[n-1-kb],w=TH[n-1]+wrapA((o.back?o.end+PI:o.end)-TH[n-1]);for(let i=0;i<kb;i++)TH[n-1-i]=mix(w,f0,i/kb)}
 const K0=new Float64Array(n);for(let i=0;i<n;i++){const a=max(0,i-k),b=min(n-1,i+k);K0[i]=b>a?(TH[b]-TH[a])/((b-a)*ST):0}
 for(let i=0;i<n;i++){let s_=0,c=0;for(let j=max(0,i-4);j<=min(n-1,i+4);j++){s_+=K0[j];c++}K[i]=s_/c}
 const last=max(1e-6,len-(n-2)*ST),idx=d=>{if(d>=(n-2)*ST)return [n-2,clamp((d-(n-2)*ST)/last,0,1)];const f=clamp(d/ST,0,n-1),i=min(n-2,floor(f));return [i,f-i]};   // the last step is shorter
 let kmax=0;for(let i=0;i<n;i++)kmax=max(kmax,abs(K[i]));
 return {S,X,TH,K,n,len,kmax,back:!!o.back,
  at(d){const [i,t]=idx(d);return [mix(S[i],S[i+1],t),mix(X[i],X[i+1],t),mix(TH[i],TH[i+1],t)]},
  kappa(d){const [i,t]=idx(d);return mix(K[i],K[i+1],t)},
  // the car's own yaw against the road here (its nose: against the way when going back)
  yaw(d){const th=this.at(d)[2];return wrapA(this.back?th+PI:th)}}}
// how fast at each point: under top (a number, or top(d) for the point d metres along), lat m/s^2 across in the bends, brake m/s^2 to the end
// (vend there), acc m/s^2 up from v0 at the start
function speeds(P,o={}){
 const n=P.n,st=.25,lat=o.lat??2.2,brk=o.brake??2.4,acc=o.acc??2.0,top=typeof o.top==='function'?o.top:()=>o.top??8,V=new Float64Array(n);
 for(let i=0;i<n;i++){const k=abs(P.K[i]);V[i]=min(top(i*st),sqrt(lat/max(k,1e-4)))}
 const last=max(1e-6,P.len-(n-2)*st),gap=i=>i===n-2?last:st;   // the last step is shorter (path())
 V[n-1]=o.vend??0;for(let i=n-2;i>=0;i--)V[i]=min(V[i],sqrt(V[i+1]**2+2*brk*gap(i)));
 const v0=o.v0??0;V[0]=max(min(V[0],v0),0);for(let i=1;i<n;i++)V[i]=min(V[i],sqrt(V[i-1]**2+2*acc*gap(i-1)));
 if(v0>0)V[0]=v0;   // the car's own speed at the hand-over: drive() brings it down to the line at `hard`
 return d=>{if(d>=(n-2)*st)return mix(V[n-2],V[n-1],clamp((d-(n-2)*st)/last,0,1));const f=clamp(d/st,0,n-1),i=min(n-2,floor(f));return mix(V[i],V[i+1],f-i)}}
// ----- moving -----
// c: {d, v (>= 0, along the line), steer, odo, ...}; P a path, vf its speeds. o.hard: the most it may brake (m/s^2), o.acc the most it pulls,
// o.minV: creeping speed so it gets to the very end. Sets c.s, c.x, c.a, c.steer (kit units), c.odo, c.acc (forward in the car's frame),
// c.lat (to its right), c.brake, c.done.
function drive(c,P,vf,h,o={}){
 const hard=o.hard??6,pull=o.acc??2.6,left=P.len-c.d;
 let want=vf(max(c.d,min(.5,P.len*.35)));want=min(want,sqrt(2*hard*max(0,left-.01)));if(o.cap!=null)want=min(want,max(0,o.cap));   // cap: kept behind a car in front   // from half a metre in at the start, so it gets off the mark
 const v0=c.v;c.v=c.v>want?max(want,c.v-hard*h):min(want,c.v+pull*h);
 if(left<.06&&c.v<(o.minV??.12))c.v=min(left/max(h,1e-3),o.minV??.12);   // the last few centimetres at a creep, not stopped short
 const dd=min(left,max(0,c.v*h));c.d+=dd;if(P.len-c.d<.005){c.d=P.len;c.done=1}
 const [s,x]=P.at(c.d),a=P.yaw(c.d),dir=P.back?-1:1,kap=P.kappa(min(P.len,c.d+.4));
 const wb=o.wb??WB,lim=o.maxSteer??1.85,target=clamp(dir*atan(wb*kap)/SU,-lim,lim);c.steer=stepTo(c.steer||0,target,h,o.rate??3.5);
 Object.assign(c,{s,x,a});c.odo=(c.odo||0)+dir*dd;
 const vs=dir*c.v,vs0=dir*v0;c.acc=(vs-vs0)/max(h,1e-4);c.lat=c.v*c.v*tan((c.steer||0)*SU)/wb;
 c.brake=c.v<v0-.15*h||c.done||c.v<.05?1:0;return c}
// the front wheels follow the wanted lock smoothly: eased, and no faster than a driver turns the wheel (about 3.5 units a second)
function stepTo(s,t,h,rate=3.5){const e=ease(s,t,7,h);return s+clamp(e-s,-rate*h,rate*h)}
// several legs one after another. legs: [{pts|P, back, top, lat, brake, acc, end, from:true (from the car as it stands), pause}]
// from: {s,x,a,v,steer,odo} the car at the start. o: {wb (wheelbase, 2.35; a motorcycle 1.43), maxSteer (kit units of 0.23 rad, 1.85; a bike
// walked or paddled 2.8), rate (how fast the wheels or bars turn, units/s; 3.5, a bike's bars 9), holdBrake (s), keepLock}; M.cap (m/s) holds
// the first leg behind a car in front. Returns M; step(M,h) moves it; M.done when the last leg has stopped
function manoeuvre(legs,from,o={}){
 const M={legs:[],i:0,t:0,state:'go',s:from.s,x:from.x,a:from.a,v:abs(from.v||0),steer:from.steer||0,odo:from.odo||0,acc:0,lat:0,brake:0,done:0,o};
 let cur={s:from.s,x:from.x,a:from.a,v:abs(from.v||0)};
 for(const L of legs){const P=L.P||path(L.pts,{from:L.from===false?null:cur,a0:cur.a,back:L.back,end:L.end,lead:L.lead,run:L.run}),
  vf=speeds(P,{top:L.top??(L.back?1.4:6),lat:L.lat,brake:L.brake??(L.back?1.0:2.4),acc:L.acc??(L.back?.9:2),v0:cur.v,vend:L.vend??0});
  M.legs.push({P,vf,pause:L.pause??.8,hard:L.hard,pull:L.pull});const e=P.at(P.len);cur={s:e[0],x:e[1],a:P.yaw(P.len),v:L.vend??0}}
 M.c={d:0,v:M.v,steer:M.steer,odo:M.odo};
 // motion-cars: from a standstill the driver puts the lock on before moving off (o.prelock false: not), as between legs
 if(M.v<.1&&o.prelock!==false){const N=M.legs[0],lim=o.maxSteer??1.85,tgt=clamp((N.P.back?-1:1)*atan((o.wb??WB)*N.P.kappa(.6))/SU,-lim,lim);if(abs(tgt-M.steer)>.4){M.state='pause';M.pause=0;M.brake=1}}
 return M}
function step(M,h){
 if(M.done){M.v=0;M.acc=0;M.lat=0;M.t+=h;M.brake=M.t<(M.o.holdBrake??1.0)?1:0;M.steer=M.o.keepLock?M.steer:stepTo(M.steer,0,h,1.2);return M}
 const L=M.legs[M.i],c=M.c;
 if(M.state==='pause'){M.t+=h;M.v=0;M.acc=0;M.lat=0;M.brake=1;
  // standing on the brakes, the wheels go over to the next leg's lock
  const N=M.legs[M.i],dir=N.P.back?-1:1,lim=M.o.maxSteer??1.85,tgt=clamp(dir*atan((M.o.wb??WB)*N.P.kappa(.6))/SU,-lim,lim);M.steer=c.steer=stepTo(c.steer,tgt,h,M.o.rate?M.o.rate*.7:2.2);
  if(M.t>=M.pause&&(abs(c.steer-tgt)<.12||M.t>M.pause+2))M.state='go';return M}   // motion-cars: and the lock on (it used to move off with the wheels half over)
 drive(c,L.P,L.vf,h,{hard:L.hard,acc:L.pull,cap:M.cap,wb:M.o.wb,maxSteer:M.o.maxSteer,rate:M.o.rate});
 Object.assign(M,{s:c.s,x:c.x,a:c.a,v:c.v,steer:c.steer,odo:c.odo,acc:c.acc,lat:c.lat,brake:c.brake});M.dir=L.P.back?-1:1;
 if(c.done){M.i++;if(M.i>=M.legs.length){M.done=1;M.t=0}else{M.state='pause';M.t=0;M.pause=L.pause;Object.assign(c,{d:0,v:0,done:0})}}
 return M}
// ----- turning round -----
// points along a circle from (s, x) heading a (the way it moves), radius R, through phi radians, turning right (side +1) or left (-1)
function arc(s,x,a,R,phi,side,n){n=n||max(6,Math.ceil(R*abs(phi)/.5));const out=[];
 // the centre is R to that side of the way: (-sin a, cos a) is the right of (cos a, sin a) in (s, x)
 const C=[s-side*R*sin(a),x+side*R*cos(a)];
 for(let i=1;i<=n;i++){const t=a+side*phi*i/n;out.push([C[0]+side*R*sin(t),C[1]-side*R*cos(t)])}return out}
// a three-point turn from where the car stands (s, x, a): forward on full lock to one side, stop; back on the other lock; forward away.
// side: which way it turns first (+1 right, -1 left). R: its turning circle (5.6 m for a 911 on full lock). Returns the legs for manoeuvre().
function threePoint(from,o={}){
 const side=o.side??-1,R=o.R??5.6,p1=o.p1??1.25,p2=o.p2??1.05;
 const l1=arc(from.s,from.x,from.a,R,p1,side),e1=l1[l1.length-1],a1=from.a+side*p1;
 // backwards: the car moves the way it faces + PI; with the wheels to the other side its nose keeps swinging the same way round
 const l2=arc(e1[0],e1[1],a1+PI,R,p2,side),e2=l2[l2.length-1],a2=a1+side*p2;
 const out=o.out??8,l3=arc(e2[0],e2[1],a2,R,max(0,PI-p1-p2),side).concat([]);const e3=l3.length?l3[l3.length-1]:e2,a3=a2+side*max(0,PI-p1-p2);
 l3.push([e3[0]+cos(a3)*out,e3[1]+sin(a3)*out]);
 return [{pts:[[from.s,from.x],...l1],from:false,top:2.2,lat:1.6,pause:.7},{pts:[e1,...l2],back:true,from:false,top:1.4,pause:.7},{pts:[e2,...l3],from:false,top:o.top??5,pause:0}]}
// ----- the body on its springs -----
// st: one per car (keep it on the car). acc: forward acceleration in the car's frame (m/s^2, + speeding up forward), lat: to its right,
// idle: the engine running while it stands (0..1, x rpm/900 if given), slam(st, side): a door shutting on that side (-1 left, +1 right).
function body(st,h,{acc=0,lat=0,idle=0,rpm=900}={}){
 st.t=(st.t||0)+h;st.fa=ease(st.fa||0,acc,14,h);st.fl=ease(st.fl||0,lat,10,h);
 const P=clamp(.0024*st.fa,-.028,.028),Q=clamp(-.0042*st.fl,-.035,.035),W=9,Z=.45;
 // a few small steps, so a long frame does not upset the spring
 const n=max(1,Math.ceil(h/(1/120)));const dt=h/n;
 for(let i=0;i<n;i++){st.pv=(st.pv||0)+(W*W*(P-(st.p||0))-2*Z*W*(st.pv||0))*dt;st.p=(st.p||0)+st.pv*dt;
  st.qv=(st.qv||0)+(W*W*(Q-(st.q||0))-2*Z*W*(st.qv||0))*dt;st.q=(st.q||0)+st.qv*dt}
 const k=idle*rpm/900,t=st.t,sh=k*(.0013*sin(TAU*7.3*t)+.0008*sin(TAU*11.1*t+1.3)),hv=k*(.0006*sin(TAU*11.1*t)+.0004*sin(TAU*7.3*t+.7)),pt=k*.0004*sin(TAU*9.2*t+.4);
 // heave: the body sinks a little as it dives or rolls (springs at both ends do not give the same)
 const z=-.18*abs(st.p)-.08*abs(st.q)+hv;
 st.pitch=st.p+pt;st.roll=st.q+sh;st.z=z;
 const py=st.py??-.3,pz=st.pz??.32;return st.M=mm(tr([0,py,pz+z]),mm(rx(st.pitch),mm(ry(st.roll),tr([0,-py,-pz]))))}
// a door shut on that side (-1 left, +1 right) pushes the body over the other way, and it rocks back
function slam(st,side=-1,k=1){st.qv=(st.qv||0)-side*.11*k;st.pv=(st.pv||0)-.02*k}
// ----- the ground under the wheels -----
// zAt(s, x): the ground's height there (above the road's own, as the page's at(s, x, z) takes it). Returns {z, pitch, roll} for a car at
// (s, x) with yaw a: front and back axles 1.15 m either side, wheels 0.75 m either side of the middle
function ground(s,x,a,zAt,o={}){const f=o.f??1.15,w=o.w??.75,c=cos(a),sn=sin(a),z=(u,v)=>zAt(s+v*c-u*sn,x+v*sn+u*c);
 const zf=(z(-w,f)+z(w,f))/2,zr=(z(-w,-f)+z(w,-f))/2,zl=(z(-w,f)+z(-w,-f))/2,zR=(z(w,f)+z(w,-f))/2;
 return {z:(zf+zr)/2,pitch:atan((zf-zr)/(2*f)),roll:atan((zl-zR)/(2*w))}}
// ----- on the kit's entries -----
// e: an entry for fleetDraw from parkedInView. m: {steer, odo, body (a matrix in the car's frame, or null)}. e.s stays (the kit lights a car by it)
function dress(e,m){e.steer=m.steer||0;if(m.odo!=null)e.fxRoll=m.odo;if(m.body)e.fxB=e.m&&(e.m.rig===0||e.m.parts)?m.body:null;if(m.body&&e.m&&e.m.stat)e.M=mm(e.M,m.body);return e}
// ----- the player's car (the kit's pose()) -----
// wheels(odo): from now on its wheels show odo metres rolled; wheels(null) hands them back to fx.js, which carries on from there
const ME={odo:null};let hooked=0;
function wheels(odo){ME.odo=odo;if(hooked||typeof FX!=='object'||!FX||!FX.pre)return;hooked=1;const p0=FX.pre;
 FX.pre=(...a)=>{const o=p0(...a),M=FX.me;if(ME.odo!=null&&M){M.roll=ME.odo;if(M.W&&M.W[0])M.W[0].d=ME.odo;M.span=0}return o}}
return {WB,SU,WR,wrapA,lerpA,path,speeds,drive,stepTo,manoeuvre,step,arc,threePoint,body,slam,ground,dress,wheels,ME}})();
