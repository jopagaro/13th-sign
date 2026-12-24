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
 // motion-cars (wave 3, the polish lead's bug report): no NaN from a degenerate line. Points on top of the one before (under 1 cm) go;
 // a line with no length left (one point, all its points the same, a car already where it is told to go) is a stub: it stands there, done
 let raw=(pts||[]).filter(p=>p&&Number.isFinite(p[0])&&Number.isFinite(p[1]));if(o.from)raw=[[o.from.s,o.from.x],...raw.slice(raw.length>1?1:0)];   // (from: the car's own place is the line's first point, as below)
 let P=[];for(const p of raw)if(!P.length||hypot(p[0]-P[P.length-1][0],p[1]-P[P.length-1][1])>.01)P.push([p[0],p[1]]);
 if(P.length>=2&&raw.length&&hypot(P[P.length-1][0]-raw[raw.length-1][0],P[P.length-1][1]-raw[raw.length-1][1])>1e-9)P[P.length-1]=raw[raw.length-1].slice(0,2);   // it still ends exactly on the last point
 if(P.length<2){const q=P[0]||(o.from?[o.from.s,o.from.x]:[0,0]),th0=o.end??(o.from?o.from.a:o.a0)??0,th=o.back?th0+PI:th0;
  return {S:[q[0]],X:[q[1]],TH:[th],K:[0],n:1,len:0,kmax:0,back:!!o.back,stub:1,at(){return [q[0],q[1],th]},kappa(){return 0},yaw(){return wrapA(th0)}}}
 const dirOf=a=>[cos(a),sin(a)];let t0=null,t1=null;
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
 let want=vf(max(c.d,min(.5,P.len*.35)));if(want<.15&&left>.005)want=max(want,min(.35,sqrt(.8*left)));want=min(want,sqrt(2*hard*max(0,left-.01)));   // motion-cars (wave 3): a leg too short for its speed line (a 20 cm shuffle) is crept; from half a metre in at the start, so it gets off the mark
 if(o.cap!=null)want=min(want,max(0,o.cap));   // cap: kept behind a car in front (motion-cars, wave 3: this line had been swallowed by the comment above, so the cap did nothing)
 // motion-cars (wave 3): the speed follows the line's through an acceleration that changes at a driver's rate (jerk-limited: no step from
 // pulling to braking, no lurch as it eases off), and always at least the braking that stops it at the end of the leg (or short of what is in its way)
 const v0=c.v,J=o.jerk??9,d1=max(c.d,min(.5,P.len*.35)),vp=vf(d1),vq=vf(min(P.len,d1+.3)),aP=want<vp-.01?0:(vq*vq-vp*vp)/.6;   // aP: the line's own acceleration here
 let aW=clamp(aP+(want-c.v)/.5,-hard,pull),jk=J;
 // the stop at the end of the leg: the line brakes at o.brk; behind that (the acceleration still building), at least what stops it there.
 // Short of something in its way (o.room): at least what stops it there once that asks for more than a gentle 0.8 m/s^2
 if(c.v>.05){const nE=left>.005?c.v*c.v/(2*left):99,nR=o.room!=null&&o.room>.005?c.v*c.v/(2*o.room):o.room!=null?99:0,bk=o.brk??2,need=max(nE>bk*.9?nE:0,nR>.8?nR:0);
  if(need>0){aW=min(aW,-min(need,max(o.hard||0,9.5)));if(need>(-c.ac||0)+.5&&(nR>.8||nE>bk*1.4))jk=J*(need>3?4:2)}}
 if(aW>(c.ac||0)&&(c.ac||0)<-(o.brk??2)-.3)jk=max(jk,J*4);   // motion-cars: off a hard stop as quickly as onto it (it went on braking to a standstill once the way was clear); never harder than tyres brake
 c.ac=(c.ac||0)+clamp(aW-(c.ac||0),-jk*h,jk*h);c.v=c.v+c.ac*h;
 if(c.v<=0){c.v=0;if(c.ac<0)c.ac=0}
 if(left<.06&&c.v<(o.minV??.12))c.v=min(left/max(h,1e-3),o.minV??.12);   // the last few centimetres at a creep, not stopped short
 const dd=min(left,max(0,c.v*h));c.d+=dd;if(P.len-c.d<.005){c.d=P.len;c.done=1}
 const [s,x]=P.at(c.d),a=P.yaw(c.d),dir=P.back?-1:1,kap=P.kappa(min(P.len,c.d+.4));
 const wb=o.wb||WB,lim=o.maxSteer??1.85,target=clamp(dir*atan(wb*kap)/SU,-lim,lim);c.steer=stepTo(c.steer||0,target,h,o.rate??3.5);
 Object.assign(c,{s,x,a});c.odo=(c.odo||0)+dir*dd;
 const vs=dir*c.v,vs0=dir*v0;c.acc=(vs-vs0)/max(h,1e-4);c.lat=c.v*c.v*tan((c.steer||0)*SU)/wb;
 c.brake=c.v<v0-.15*h||c.done||c.v<.05?1:0;return c}
// the front wheels follow the wanted lock smoothly: eased, and no faster than a driver turns the wheel (about 3.5 units a second)
function stepTo(s,t,h,rate=3.5){const e=ease(s,t,7,h);return s+clamp(e-s,-rate*h,rate*h)}
// ----- keeping clear (motion-cars, wave 3) -----
// CARPATH.scene: set by a page to a function returning everything a moving car must not run into, in road metres:
//   [{ref (the car object, or a person), s, x, a, L (length), W (width), M (its manoeuvre, when CARPATH moves it)}]
// A manoeuvre made with o.self (the same ref) and o.size [L, W] looks ahead along its line each step, as far as it needs to stop and a little more,
// and holds back for anything that would be inside its box there (a car in front, one crossing, one parked across its line, someone walking):
// it brakes comfortably to stand short of it and goes on when the way is clear. Its box has a margin ahead of it (0.45 m, 0.07 m at the sides),
// narrowing to nothing at the end of its last leg (a car parking close behind another still reaches its place). Two that hold each other up:
// the one that started first goes, with no margin against the other. Deterministic: it depends only on where everything is.
let SEQ=0;
// each model's own length and width (cars/media/*.json size; the 911 and the kit's Ducati measured from their lamps); others 4.4 x 1.9
const SIZE={e911:[4.25,1.78],red:[4.25,1.78],'996':[2.05,.78],r1:[2,.76],f4:[2,.76],cbr:[2,.76],vespa:[1.86,.82],murci:[4.58,2.05],taxi:[5.18,2.17],v10:[4.87,1.86],fordgt:[4.64,1.95],
 offroad:[4.81,2.19],saloon:[4.86,2.09],coupe:[4.46,1.82],vanquish:[4.67,1.92],aria:[4.25,1.9],carreragt:[4.64,1.95],tourer:[4.76,1.83],slr:[4.66,1.92],gransport:[4.52,1.82]};
const size=m=>SIZE[m]||SIZE[(m||'').replace(/_open$/,'')]||[4.4,1.9];
function corners(s,x,a,L,W,f=0,b=0,w=0){const c=cos(a),n=sin(a),hl=L/2,hw=W/2+w,F=hl+f,B=-hl-b;
 return [[s+c*F-n*hw,x+n*F+c*hw],[s+c*F+n*hw,x+n*F-c*hw],[s+c*B+n*hw,x+n*B-c*hw],[s+c*B-n*hw,x+n*B+c*hw]]}
// overlap of two convex quads by separating axes: > 0 inside each other by that much, <= 0 apart (by at least that much)
function sat(A,B){let best=1e9;for(const Q of [A,B])for(let i=0;i<2;i++){const p=Q[i],q=Q[i+1],l=hypot(q[0]-p[0],q[1]-p[1])||1,ax=(q[1]-p[1])/l,ay=-(q[0]-p[0])/l;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A){const d=v[0]*ax+v[1]*ay;a0=min(a0,d);a1=max(a1,d)}for(const v of B){const d=v[0]*ax+v[1]*ay;b0=min(b0,d);b1=max(b1,d)}
  best=min(best,min(a1,b1)-max(a0,b0))}return best}   // motion-cars (wave 3): every axis (it returned the first gap it found, not the widest, so a box well clear could read as 1 cm away: margins too small)
function boxOf(o){return o.q||(o.q=corners(o.s,o.x,o.a||0,o.L||4.4,o.W||1.9))}
// how far M's car can go along its leg before its box (with the margin) would touch something; and what
function room(M,c,P,look){
 const sc=CARPATH.scene;if(!sc||!M.o.self||!M.o.size)return {d:1e9};const [L,Wd]=M.o.size,all=sc()||[],me=M.o.self,dir=P.back?-1:1,last=M.i>=M.legs.length-1;
 const [s0,x0]=P.at(c.d),a0=P.yaw(c.d),mine=corners(s0,x0,a0,L,Wd),T=[];
 for(const o of all){if(!o||o.ref===me||o.M===M||o.hide)continue;if(hypot(o.s-s0,o.x-x0)>look+(L+(o.L||4.4))/2+1.5)continue;
  const q=boxOf(o);if(!M.seen)M.seen=new Map();let sep0=M.seen.get(o.ref);if(sep0===undefined){sep0=-sat(mine,q);M.seen.set(o.ref,sep0)}
  if(sep0<-.02&&!o.M)continue;   // overlapping something standing when it first saw it (where it starts): no way to keep clear of it by waiting
  if(o.M&&o.M.by===me&&((o.s-s0)*cos(a0)+(o.x-x0)*sin(a0))*dir<-.5)continue;   // motion-cars: two that hold each other up, side by side into one lane: the one in front goes on, the one behind waits
  // its margin: never more than the room there was when it first saw it (it can always move away from what it stood close to)
  let g=clamp(sep0-.03,.02,.45),gw=clamp(sep0-.03,.02,.07);
  // two that wait for each other: the one that started first keeps no margin against the other, and after a while drives on (never a deadlock)
  if(M.ign&&M.ign.has(o.ref))continue;   // motion-cars: once it has given up waiting for something, it keeps going (the wait clock starts again as soon as it moves)
  if(o.M&&o.M.by===me&&M.seq<o.M.seq){g=gw=.02;if((M.wait||0)>6){(M.ign||(M.ign=new Set())).add(o.ref);continue}}
  // someone on foot is given up on only once they have stood still in its way (2 s without moving 0.3 m): one walking slowly along its line ahead of it is followed
  let still=true;if(o.person){const pp=M.pp||(M.pp=new Map()),q0=pp.get(o.ref),w=M.wait||0;if(!q0||hypot(o.s-q0.s,o.x-q0.x)>.3)pp.set(o.ref,{s:o.s,x:o.x,t:w});else still=w-q0.t>2;if(!q0)still=false}
  if(o.person&&still&&(M.wait||0)>8){(M.ign||(M.ign=new Set())).add(o.ref);continue}
  if((M.wait||0)>12&&still){(M.ign||(M.ign=new Set())).add(o.ref);continue}   // held up 12 s by something that never moves out of its line (a place problem the overlap sweep reports): the story must go on
  T.push({o,q,g,gw});
  // motion-cars: one moving that has no manoeuvre (a racer still coming to the line) but gives its pace (vs, vx: m/s along and across): where it will be
  if(!o.M&&!o.person&&(o.vs||o.vx)){const vs=o.vs||0,vx=o.vx||0,oL=o.L||4.4,oW=o.W||1.9;T.push({o,g,gw,pred:(d)=>{const t=min(1.5,max(0,d-c.d)/max(c.v,2));return corners(o.s+vs*t,o.x+vx*t,o.a||0,oL,oW)}})}
  // motion-cars: someone walking: where they will be by the time this car gets there (their pace over the last step, up to 1.5 s ahead), so it does not drive on into one about to walk into its side
  if(o.person){const pv=M.pv||(M.pv=new Map()),p0=pv.get(o.ref),k=M.clk||0;pv.set(o.ref,{s:o.s,x:o.x,T:k});
   if(p0&&k-p0.T>1e-3){let vs=(o.s-p0.s)/(k-p0.T),vx=(o.x-p0.x)/(k-p0.T);const sp=hypot(vs,vx);if(sp>3){vs*=3/sp;vx*=3/sp}
    if(sp>.3){const oL=o.L||.5,oW=o.W||.5;T.push({o,g,gw,pred:(d)=>{const t=min(1.5,max(0,d-c.d)/max(c.v,1));return corners(o.s+vs*t,o.x+vx*t,o.a||0,oL,oW)}})}}}
  // one that is moving: where it will be by the time this car gets there (straight on at its speed, up to 1.5 s ahead): it does not move
  // across in front of one coming up beside it, nor into the place one is about to drive through
  if(o.M&&!o.M.done&&o.M.v>1){const k=(o.M.dir||1)*o.M.v,[oL,oW]=o.M.o.size||[o.L||4.4,o.W||1.9];T.push({o,g,gw,pred:(d)=>{const t=min(1.5,max(0,d-c.d)/max(c.v,2));return corners(o.s+cos(o.a||0)*k*t,o.x+sin(o.a||0)*k*t,o.a||0,oL,oW)}})}
  // and where an older manoeuvre is about to go (its next 10 m, every 0.5 m: a car about to reverse into a place, one crossing ahead): a car that
  // started later keeps out of it, never one standing in it already (that one is waited for instead)
  // motion-cars: o.claimT (s), set by a page (Leo's finish): at speed, the claim is that many seconds of its line
  // and one about to reverse into its place (stopped for it, or within 10 m of stopping) claims the way back whoever started first: one coming up stops short of it, not alongside it
  const rev=o.M&&!o.M.done&&(o.M.state==='pause'?o.M.legs[o.M.i]&&o.M.legs[o.M.i].P.back:o.M.legs[o.M.i+1]&&o.M.legs[o.M.i+1].P.back&&o.M.legs[o.M.i].P.len-o.M.c.d<10);
  // (M.hold: the page holds it back for another: it claims nothing)
  if(o.M&&!o.M.done&&!o.M.hold&&(o.M.seq<M.seq||rev)){let left=max(10,(o.M.o.claimT||0)*o.M.v);for(let i=o.M.i;i<o.M.legs.length&&left>0;i++){const G=o.M.legs[i].P,d0=i===o.M.i?o.M.c.d:0,[oL,oW]=o.M.o.size||[o.L||4.4,o.W||1.9];
   for(let d=d0+.5;d<=G.len&&left>0;d+=.5,left-=.5){const [cs,cx]=G.at(d),cq=corners(cs,cx,G.yaw(d),oL,oW);if(sat(mine,cq)>-.05)continue;T.push({o,q:cq,g:.25,gw:.05,claim:1})}}}}
 if(!T.length)return {d:1e9};
 const end=min(P.len,c.d+look),hit=d=>{const [s,x]=P.at(d),a=P.yaw(d),k=last?clamp((P.len-d)*.45+.03,.03,1):1;
  for(const t of T){const f=t.g*k,w=t.gw*k,B=dir>0?corners(s,x,a,L,Wd,f,0,w):corners(s,x,a,L,Wd,0,f,w);if(sat(B,t.pred?t.pred(d):t.q)>0)return t.o}return null};
 let prev=c.d;for(let d=c.d+.2;;d=min(end,d+.25)){const o=hit(d);if(o){let lo=prev,hi=d;for(let i=0;i<4;i++){const m=(lo+hi)/2;if(hit(m))hi=m;else lo=m}return {d:max(0,lo-c.d),by:o.ref,ob:o}}
  prev=d;if(d>=end)break}
 return {d:1e9}}
// several legs one after another. legs: [{pts|P, back, top, lat, brake, acc, end, from:true (from the car as it stands), pause}]
// from: {s,x,a,v,steer,odo} the car at the start. o: {wb (wheelbase, 2.35; a motorcycle 1.43), maxSteer (kit units of 0.23 rad, 1.85; a bike
// walked or paddled 2.8), rate (how fast the wheels or bars turn, units/s; 3.5, a bike's bars 9), holdBrake (s), keepLock}; M.cap (m/s) holds
// the first leg behind a car in front. Returns M; step(M,h) moves it; M.done when the last leg has stopped
function manoeuvre(legs,from,o={}){
 const M={legs:[],i:0,t:0,state:'go',s:from.s,x:from.x,a:from.a,v:abs(from.v||0),steer:from.steer||0,odo:from.odo||0,acc:0,lat:0,brake:0,done:0,o,seq:++SEQ,wait:0,by:null};   // motion-cars: seq (who started first), wait/by (held up, by what)
 let cur={s:from.s,x:from.x,a:from.a,v:abs(from.v||0)};
 for(const L of legs){const P=L.P||path(L.pts,{from:L.from===false?null:cur,a0:cur.a,back:L.back,end:L.end,lead:L.lead,run:L.run});
  if(!P||P.stub||!(P.len>.02)){continue}   // motion-cars (wave 3): a leg with nowhere to go (already there) is no leg
  const
  vf=speeds(P,{top:L.top??(L.back?1.4:6),lat:L.lat,brake:L.brake??(L.back?1.0:2.4),acc:L.acc??(L.back?.9:2),v0:cur.v,vend:L.vend??0});
  M.legs.push({P,vf,pause:L.pause??.8,hard:L.hard,pull:L.pull,brk:L.brake??(L.back?1.0:2.4)});const e=P.at(P.len);cur={s:e[0],x:e[1],a:P.yaw(P.len),v:L.vend??0}}
 M.c={d:0,v:M.v,steer:M.steer,odo:M.odo};
 if(!M.legs.length){Object.assign(M,{done:1,v:0,dir:1});return M}   // motion-cars (wave 3): nothing to drive: done where it stands, no NaN
 // motion-cars: from a standstill the driver puts the lock on before moving off (o.prelock false: not), as between legs
 if(M.v<.1&&o.prelock!==false){const N=M.legs[0],lim=o.maxSteer??1.85,tgt=clamp((N.P.back?-1:1)*atan((o.wb||WB)*N.P.kappa(.6))/SU,-lim,lim);if(abs(tgt-M.steer)>.4){M.state='pause';M.pause=0;M.brake=1}}
 return M}
function step(M,h){
 if(M.done){M.v=0;M.acc=0;M.lat=0;M.t+=h;M.brake=M.t<(M.o.holdBrake??1.0)?1:0;M.steer=M.o.keepLock?M.steer:stepTo(M.steer,0,h,1.2);return M}
 const L=M.legs[M.i],c=M.c;
 if(M.state==='pause'){M.t+=h;M.v=0;M.acc=0;M.lat=0;M.brake=1;
  // standing on the brakes, the wheels go over to the next leg's lock
  const N=M.legs[M.i],dir=N.P.back?-1:1,lim=M.o.maxSteer??1.85,tgt=clamp(dir*atan((M.o.wb||WB)*N.P.kappa(.6))/SU,-lim,lim);M.steer=c.steer=stepTo(c.steer,tgt,h,M.o.rate?M.o.rate*.7:2.2);
  // motion-cars (wave 3): and only once the way ahead is clear (keeping clear, above)
  M.clk=(M.clk||0)+h;   // motion-cars: its own clock (people's pace)
  let clear=true;if(M.t>=M.pause&&M.o.self&&CARPATH.scene){const R=room(M,c,N.P,1.6);clear=R.d>.6;M.by=clear?null:R.by;M.wait=clear?0:M.wait+h}
  if(M.t>=M.pause&&clear&&(abs(c.steer-tgt)<.12||M.t>M.pause+2))M.state='go';return M}   // motion-cars: and the lock on (it used to move off with the wheels half over)
 // motion-cars (wave 3): keeping clear: the room ahead before anything in its way, as far as it needs to stop (and a margin)
 M.clk=(M.clk||0)+h;   // motion-cars: its own clock (people's pace)
 let rm=1e9;if(M.o.self&&CARPATH.scene){const v=c.v,R=room(M,c,L.P,v*v/5+v*.35+1.6);rm=R.d;M.rm=rm;M.by=R.by||null;M.rob=R.ob||null;const B=R.ob&&R.ob.M,free=B&&!B.done&&!(B.wait>0)&&B.v>.3;M.wait=R.d<1.2&&v<1&&!free?M.wait+h:0}   // motion-cars: held up: standing, or creeping behind one that is itself held up (a chain of them never stood quite still); not following one that drives on freely
 let cap=rm<1e8?min(M.cap??1e9,sqrt(2*2.6*max(0,rm-.05))):M.cap;
 // motion-cars: o.follow (seconds, off by default; Leo's finish sets it): behind one moving the same way, no faster than keeps that headway
 // and can still stop behind it at 6 m/s^2 if it stops at 6 too (it lifts early, so no one has to brake hard because the one ahead did)
 if(M.o.follow&&rm<1e8&&M.rob&&M.rob.M&&!M.rob.M.done&&M.rob.M.v>.5&&cos(wrapA((M.rob.a||0)-c.a))>.7){const vL=M.rob.M.v;cap=min(cap??1e9,sqrt(max(0,vL*vL+12*(rm-M.o.follow*c.v))))}
 drive(c,L.P,L.vf,h,{hard:L.hard,acc:L.pull,brk:L.brk,cap,room:rm<1e8?max(.005,rm-.02):undefined,wb:M.o.wb,maxSteer:M.o.maxSteer,rate:M.o.rate});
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
return {WB,SU,WR,wrapA,lerpA,path,speeds,drive,stepTo,manoeuvre,step,arc,threePoint,body,slam,ground,dress,wheels,ME,corners,sat,room,size,SIZE,scene:null}})();
