// ---------- THE RIVALRY: the people on foot, the cars standing about and how they move, Vera's Ducati ----------
// Everybody is from the game's cast (racekit/media/cast, castkit/race.py): on foot the walkers (w_eli, w_charlie, w_vera; wv_* in their Sunday clothes:
// stand, talk, walk, run, sit), at the wheel in the race the drivers (eliday, rv_*). RIDER.stand() in racekit/rider.js draws them, lit by the day (crowd.js).
// The people code is Libra's and Virgo's (../virgo/people.js) on this road, in the kit's metres (route.js): s up the hill, x to the right going up,
// a: the way somebody faces against the road (0 up the hill, π/2 to the right). In the village the Crab Pot is on the left (x < 0), the harbour wall on the right.
const NONE={I:{neck:[0,0,0]}};
// how high the ground is over the road: the terrace and the pavements in the village, the lawns along the avenue level with it
function zAt(s,x){if(s<80)return abs(x)<7.85?0:x<0?(typeof vssTerrace==='function'?vssTerrace(s,x):.15):.13;return 0}   // visual-sat-sun: on the Crab Pot's shell
const BLOCK=[];                                     // [s0,s1,x0,x1] (x0 > x1): things that stand in the way of somebody walking
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 for(const T of Object.values(TABLES))b(T.s,T.x,T.len/2+.1,1.25);
 // the things on the terrace and the pavement that places.js and scenery.js draw (fix-clipping): the second small table under its umbrella, the four half-barrel
 // planters, the two light poles, the village's power poles at the kerb
 b(OLD(CRABPOT.house[0]+6.8),-12.3,.95,1.25);for(const t of [-8.4,-3.2,3.4,8.6])b(OLD(CRABPOT.house[0]+t),-11.1,.42,.42);
 for(const t of [-8.8,8.8])b(OLD(CRABPOT.house[0]+t),-10.75,.1,.1);for(const [s,x] of POLES_AT)b(OLD(s),-x,.18,.18);
 for(const c of Object.values(CARS))if(c.show&&!c.moving)b(c.s,c.x,2.35,1.0);
 if(VB.parked)b(VB.s,VB.x,1.05,.45);
 if(typeof r!=='undefined'&&r)b(r.s,r.x,2.3,.95)}
// where one can walk: the street in front of the Crab Pot, its terrace and the pavement on the harbour side; at the top, the avenue inside the gates
function free(s,x,who){
 if(s<60){if(s<-53||s>16||x<-15.2||x>10.6)return false;if(s<-44&&x<-10.6)return false}     // the Crab Pot's front; the picket fence of the house south of it
 else if(s<M.gate-32||s>M.gate+110||abs(x)>(s<M.gate+2?7.2:10.5))return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.28&&s<s1+.28&&x<x0+.28&&x>x1-.28&&!(who&&who.s>s0-.28&&who.s<s1+.28&&who.x<x0+.28&&who.x>x1-.28))return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&!p.car&&!(who&&who.ghost)&&hypot(p.s-s,p.x-x)<(who&&who.player?.5:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
const PEOPLE_ON=[];
function walker(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);   // motion-player: speed 0 = their own pace (npcPace, ../shared/npcwalk.js; was 1.3)
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,zAt(p.s,p.x)+p.lift);
const headPos=p=>add(posOf(p),[0,0,p.sitting||p.car?1.2:1.6]);
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run}}
const wrap=a=>atan2(sin(a),cos(a));
// motion-player: the legs are npcLegs (../shared/npcwalk.js: phase by distance, the stop on to the passing pose, stepped standing turns, the
// walk into the run on one phase); p.slow (a slow blend into a pose) is kept
function clips(p,h,I){
 npcLegs(p,h,I,p.talk&&I.clips.talk&&p.want==='stand'?'talk':p.want,p.slow?2.2:7);
 for(const k of ['stand','talk','sit'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
// motion-player: a real speed (it speeds up, brakes, stops on the mark), eased and capped turns, a side step when blocked (../shared/npcwalk.js)
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length)move=npcGo(p,h,I);
 else if(p.aim!=null){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}
 else npcCoast(p,h);
 p.v=move;clips(p,h,I);faceStep(p,h,t)}
// the head: to whoever speaks, else to whoever they talk to, else a little about
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look||(W.talking&&W.speaker!==p?W.speaker:null);
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(heading(p.s)+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
// everybody of ours, for the picture and for a shadow map S (crowd.js drawPeople calls this). In a car: sitting in its seat, carried with it
function ourPeople(t,S,see){
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),d=see(o,S?70:140);if(!d)continue;
  const M=mm(tr(o),rz(-(heading(p.s)+p.a))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  ACT.stand(p,M,NOAIR,{d:S?20:d,shade:S&&S.p,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 // in the race: Brooks beside Tripp (the kit draws only the drivers)
 if(W.ph==='race'&&!S){const e=fleetList.find(e=>e.who==='rv_tripp');if(e&&e.vis&&e.d<60&&RIDER.who.wv_brooks)RIDER.stand("wv_brooks",mm(e.M,tr([.38,-.12,-.2])),NOAIR,{d:e.d,moves:[['sit',0,1]],head:[.15,.05]})}}

// ----- the tables outside the Crab Pot (places.js builds them in Saturday's metres): the long one, the Regents'; the small one, the friends' -----
const TABLES={long:{s:OLD(CRABPOT.table[0]),x:-CRABPOT.table[1],len:3.6},small:{s:OLD(CRABPOT.house[0]-6.6),x:-12.5,len:1.7}};
// a seat: [table, metres along it (up the hill), side (1 the house side, facing the street; -1 the street side, facing the house)]. The bench is level with the terrace
function seatAt(T,ds,e){const t=TABLES[T];return {s:t.s+ds,x:t.x-e*.9,a:e>0?PI/2:-PI/2}}
const SITS={TRIPP:['long',0,1],BROOKS:['long',.95,1],FITZ:['long',-.95,1],HOLLIS:['long',.95,-1],ASHBY:['long',-.95,-1],
 CHARLIE:['small',.42,1],JULIAN:['small',-.42,1],DARIUS:['small',.42,-1],SEBASTIAN:['small',-.42,-1]};

// ----- the cars of the seven, when they are not racing: each its own, drawn here (ourCars) with doors that open (doors.js). In the race the kit draws them -----
// a: heading against the road; k: the kit's opponent it is in the race (r.o[k]); who: the driver's walker; seats: who sits where (L the driver, R beside, B behind)
const PAINT={julian:'white',hollis:'orange',fitz:'silver',darius:'black',sebastian:'green',charlie:'blue'};
const CARS={};
function car(key,mesh,s,x,o={}){return CARS[key]=Object.assign({key,mesh,s,x,a:0,v:0,show:true,moving:false,paint:PAINT[key]?PAINTS[PAINT[key]]:null,doors:doorState(.95),k:-1},o)}
// where a sitting walker is in each car, in its own metres (x right, y ahead, how high): the driver (L) as INOUT in doors.js, the one beside (R) mirrored,
// and behind them (B: Ashby in the back of the DB7)
const SEATS={};for(const k in INOUT)if(k!=='bike'){const q=INOUT[k].seat;SEATS[k]={L:q,R:[-q[0],q[1],q[2]],B:[.3,q[1]-.82,q[2]+.04]}}
function ourCars(out){
 for(const c of Object.values(CARS)){if(!c.show)continue;const M=surface(c.s,c.x,c.a),e=sub([M[12],M[13],M[14]],eye),z=dot(e,fwd),d=hypot(...e);if(d>300||z<-6)continue;
  const open=anyOpen(c.doors),m=CARMESH[c.mesh+(open?'_open':'')]||CARMESH[c.mesh];
  const o={m,k:'car',s:c.s,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:c.steer||0,lean:0};out.push(o);if(open)doorsOf(out,c.mesh,c.doors,M,c.paint,c.s,max(z,1));
  if(typeof CARPATH==='object')CARPATH.dress(o,{steer:c.steer||0,odo:c.odo??c.s,body:c.body})}   // motion-cars: its front wheels steered, its wheels rolled by the distance, its body on its springs
 // the player's own doors (the kit's rig)
 rigDoors();if(anyOpen(RDOOR))doorsOf(out,'red',RDOOR,surface(r.s,r.x,r.yaw),null,r.s,3);
 // Vera's Ducati on its stand, or with her on it
 if(VB.parked){const P=at(VB.s,VB.x,.0),Mb=mm(tr(P),mm(rz(-heading(VB.s)-VB.a),VB.up?I:ry(.17)));out.push({m:CARMESH['996'],k:'car',s:VB.odo??VB.s,M:Mb,d:hypot(...sub(P,eye)),vis:1,paint:null,brake:0,steer:0,lean:0})}}   // motion-cars: VB.odo, its wheels rolled as far as it is ridden
// the people in a car go where it goes
function seatPeople(){for(const p of PEOPLE_ON){if(!p.car)continue;const c=p.car.c,q=SEATS[KIND[c.mesh]||'e911'][p.car.side],[s,x]=carPt({s:c.s,x:c.x,a:c.a},q[0],q[1]);p.s=s;p.x=x;p.a=c.a;p.lift=q[2];p.w={sit:1};p.v=0}}
// along a path of [s, x] points (sampled every 10 cm, with its length): a car's way out of a parking place, to the grid, through the gates
function trail(pts){const out=[];const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20;out.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 out.push(pts[pts.length-1].slice());const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {p:out,L,len:L[L.length-1],at(d){let i=0,j=L.length-1;while(j-i>1){const m=(i+j)>>1;if(L[m]<d)i=m;else j=m}const q=clamp((d-L[i])/max(1e-6,L[j]-L[i])),A=out[i],B=out[j];return [mix(A[0],B[0],q),mix(A[1],B[1],q),atan2(B[1]-A[1],B[0]-A[0])]}}}
// a car along its way at up to vmax (m/s), easing off to stop at the end; back: reversing (the nose stays the other way)
function carStep(c,h,vmax=4,acc=2){const P=c.path;if(!P)return;c.v=min(c.v+acc*h,vmax,sqrt(2*2.2*max(0,P.len-c.d))+.15);c.d=min(P.len,c.d+c.v*h);const [s,x,a]=P.at(c.d);c.s=s;c.x=x;c.a=c.back?wrap(a+PI):a;c.moving=c.d<P.len-.02;if(!c.moving){c.v=0;c.path=null}}

// motion-cars: the cars of the seven driven as cars (routes/shared/carpath.js): out of the kerb to the grid, in at the gates to their places after
// the race, away up the avenue, and the Regents' three turned round on the bay road by a real three-point turn. carGo(c, legs, o) starts a car on its
// legs from where it stands, at its own heading and speed; carMove(c, h) moves it (c.s, c.x, c.a, c.v, c.steer, c.odo, c.brake, c.acc, c.lat);
// it returns the manoeuvre (M.done once it has stopped at the end of its last leg). carsBody(h): every car's springs, each frame
function carGo(c,legs,o={}){c.mv=CARPATH.manoeuvre(legs,{s:c.s,x:c.x,a:c.a||0,v:c.v||0,odo:c.odo??c.s,steer:c.steer||0},Object.assign({self:c,size:CARPATH.size(c.mesh)},o));return c.mv}   // motion-cars (wave 3): self/size, it keeps clear
// motion-cars (wave 3): what the story's cars keep clear of (routes/shared/carpath.js, keeping clear): the seven's cars that are shown, the Porsche
// (its own manoeuvre W.me when the story drives it), Vera's Ducati on its stand, and everyone on foot who is not in a car
CARPATH.scene=()=>{const out=[];for(const c of Object.values(CARS))if(c.show){const [L,Wd]=CARPATH.size(c.mesh);out.push({ref:c,s:c.s,x:c.x,a:c.a||0,L,W:Wd,M:c.mv&&!c.mv.done?c.mv:null})}
 if(W.ph!=='race'){const m=W.me&&W.me.M;out.push({ref:r,s:r.s,x:r.x,a:r.yaw||0,L:4.25,W:1.78,M:m&&!m.done?m:null})}
 if(VB.parked)out.push({ref:VB,s:VB.s,x:VB.x,a:VB.a||0,L:2.05,W:.78,M:W.ride&&W.ride.M&&!W.ride.M.done?W.ride.M:null});
 for(const p of PEOPLE_ON)if(!p.hide&&!p.car&&!p.sitting)out.push({ref:p,s:p.s,x:p.x,a:p.a||0,L:.5,W:.5,person:1});return out};
function carMove(c,h){const M=CARPATH.step(c.mv,h);Object.assign(c,{s:M.s,x:M.x,a:M.a,v:M.v,steer:M.steer,odo:M.odo,brake:M.brake,acc:M.acc,lat:M.lat});c.moving=!M.done;return M}
function carsBody(h){for(const c of Object.values(CARS)){if(!c.show)continue;const B=c.bst||(c.bst={py:-.2,pz:.3}),run=!!(c.mv&&!(c.mv.done&&c.mv.t>2));
 const shut=c.doors&&(c.doors.L<.02&&(c.dl_||0)>=.02||c.doors.R<.02&&(c.dr_||0)>=.02);if(shut)CARPATH.slam(B,c.doors.L<.02&&(c.dl_||0)>=.02?-1:1,.8);if(c.doors){c.dl_=c.doors.L;c.dr_=c.doors.R}
 c.body=CARPATH.body(B,h,{acc:run?c.acc||0:0,lat:run?c.lat||0:0,idle:c.mv&&!c.mv.done&&(c.v||0)<.05?1:0})}}
// ----- Vera's Ducati: on its stand by the kerb, or gone (she rides it up the hill to judge at the top) -----
const VB={parked:1,s:4.6,x:-6.3,a:0,up:0};

// ----- small things carried about: Vera's helmet, Ashby's book (and its pencil on a string), the bags in Hollis's and Fitz's passenger seats -----
// Built each frame as quads in the scenery's own vertex format (day.js K) and drawn with its light (envPr), after the people (day.js drawEnvironment)
const HELMET={to:'tank',p:null,k:0};                 // 'tank' on the Ducati's tank, 'arm' under her left arm, 'head' on; null when she is gone
const BOOK={who:'table',from:null,k:1};              // 'table', or a person's key in W.P ('ASHBY', 'ELI'); from: who held it before, k: 0..1 across a hand-over
const PROPS={a:new Float32Array(7*6*700),n:0,vao:null,buf:null};
const PB=new Uint8Array(PROPS.a.buffer),PQ=new Int8Array(PROPS.a.buffer);
const tp=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const td=(M,d)=>unit([M[0]*d[0]+M[4]*d[1]+M[8]*d[2],M[1]*d[0]+M[5]*d[1]+M[9]*d[2],M[2]*d[0]+M[6]*d[1]+M[10]*d[2]]);
function pv(w,c,N,k){const F=PROPS.a,n=PROPS.n;if(n+7>F.length)return;const c8=v=>v<0?0:v>2?255:v*127.5,b=n*4+20;
 F[n]=w[0];F[n+1]=w[1];F[n+2]=w[2];F[n+3]=.02;F[n+4]=.02;PB[b]=c8(c[0]);PB[b+1]=c8(c[1]);PB[b+2]=c8(c[2]);PB[b+3]=255;PQ[b+4]=N[0]*127;PQ[b+5]=N[1]*127;PQ[b+6]=N[2]*127;PB[b+7]=k;PROPS.n=n+7}
function pq(A,B,C,D,c,N,k=5){for(const w of [A,B,C,A,C,D])pv(w,c,N,k)}
// a box in the frame M, from corner lo to corner hi (metres), one colour, the top another if given
function pbox(M,lo,hi,c,top=c,k=5){const [x0,y0,z0]=lo,[x1,y1,z1]=hi,P=(x,y,z)=>tp(M,[x,y,z]);
 pq(P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1),c,td(M,[1,0,0]),k);pq(P(x0,y1,z0),P(x0,y0,z0),P(x0,y0,z1),P(x0,y1,z1),c,td(M,[-1,0,0]),k);
 pq(P(x1,y1,z0),P(x0,y1,z0),P(x0,y1,z1),P(x1,y1,z1),c,td(M,[0,1,0]),k);pq(P(x0,y0,z0),P(x1,y0,z0),P(x1,y0,z1),P(x0,y0,z1),c,td(M,[0,-1,0]),k);
 pq(P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1),top,td(M,[0,0,1]),k);pq(P(x0,y1,z0),P(x1,y1,z0),P(x1,y0,z0),P(x0,y0,z0),c,td(M,[0,0,-1]),k)}
// her helmet: a rounded shell, red with a white band, the visor dark and glossy; M at its centre, facing +y
function phelmet(M){const R=[.15,.17,.145],n=12,m=7,P=(th,ph)=>{const z=cos(th);return [R[0]*sin(th)*cos(ph),R[1]*sin(th)*sin(ph),R[2]*z*(z<0?.6:1)]};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a0=i/n*TAU,a1=(i+1)/n*TAU,t0=j/m*PI*.8,t1=(j+1)/m*PI*.8,front=cos((a0+a1)/2-PI/2)>.5&&j>=2&&j<=4,band=j===5;
  const A=P(t0,a0),B=P(t0,a1),C=P(t1,a1),D=P(t1,a0),N=td(M,unit(add(add(A,B),add(C,D))));
  pq(tp(M,A),tp(M,D),tp(M,C),tp(M,B),front?[.03,.035,.045]:band?[1.5,1.45,1.4]:[1.15,.08,.06],N,front?7:5)}}
// a frame on somebody: at their feet, facing the way they face
const onP=p=>mm(tr(posOf(p)),rz(-(heading(p.s)+p.a)));
const bikeM=()=>mm(tr(at(VB.s,VB.x,0)),rz(-(heading(VB.s)+VB.a)));
function handM(p){const n=p.car||p.hide;if(n)return null;return mm(onP(p),tr(p.sitting?[.05,.36,.74]:[.25,.17,.84]))}
function bookAt(){if(BOOK.who==='table'){const T=TABLES.long;return mm(tr(at(T.s-.95,T.x+.38,.9)),rz(-heading(T.s)+.3))}const p=W.P[BOOK.who];return p?handM(p):null}
function propQuads(){
 const v=W.P&&W.P.VERA;
 // the helmet
 if(HELMET.to&&v&&(VB.parked||HELMET.to==='head')){let M=null;
  if(HELMET.to==='tank')M=mm(bikeM(),tr([0,.2,1.02]));
  else if(HELMET.to==='arm'&&!v.hide)M=mm(onP(v),tr([-.28,.1,1.0]));
  else if(HELMET.to==='head'&&!v.hide)M=mm(bikeM(),tr([0,-.5,1.5]));   // her head, seated: half a metre behind the bike's middle, 1.5 m up (measured off the picture)
  if(M){const want=tp(M,[0,0,0]);HELMET.p=HELMET.p?lerp(HELMET.p,want,HELMET.k<1?.12:1):want;if(HELMET.k<1)HELMET.k=min(1,HELMET.k+.02);phelmet(mm(tr(HELMET.p),mm(rz(-(heading(VB.s)+VB.a)),tr([0,0,0]))))}}
 // the book: a dark green cloth notebook, cream edges, the pencil on its string
 if(W.book!==false){let M=bookAt();if(BOOK.from&&BOOK.k<1){const A=W.P[BOOK.from]?handM(W.P[BOOK.from]):null;BOOK.k=min(1,BOOK.k+1/50);if(A&&M){const q=sm(0,1,BOOK.k),a=tp(A,[0,0,0]),b=tp(M,[0,0,0]),c=lerp(a,b,q);c[2]+=.12*sin(PI*q);M=mm(tr(c),rz(-heading(W.P.ELI.s)))}}
  if(M){const flat=BOOK.who==='table';const B=flat?M:mm(M,rx(-.2));
   if(flat){pbox(B,[-.09,-.12,0],[.09,.12,.03],[.05,.16,.09],[.06,.19,.11]);pbox(B,[-.085,-.115,.004],[.093,.115,.026],[1.2,1.15,1.0])}
   else{pbox(B,[-.015,-.09,-.12],[.015,.09,.12],[.05,.16,.09]);pbox(B,[-.012,-.087,-.115],[.017,.093,.115],[1.2,1.15,1.0])}
   pbox(B,flat?[.05,-.16,.031]:[.016,.05,-.17],flat?[.058,-.05,.038]:[.022,.057,-.06],[1.4,1.05,.2])}}
 // the bags: a navy holdall and a tan one, on the passenger seats (in the race, the kit's cars; standing about, ours)
 const bag=(M,c)=>{pbox(M,[.19,-.3,.36],[.57,.1,.93],c,mul(c,1.1));pbox(M,[.3,-.16,.93],[.46,-.04,.97],[.05,.05,.05])};   // stood up on the seat, its top above the door's edge
 const BAGC={rv_hollis:[.10,.14,.30],rv_fitz:[.30,.16,.08]},BAGK={hollis:BAGC.rv_hollis,fitz:BAGC.rv_fitz};
 if(typeof fleetList!=='undefined')for(const e of fleetList)if(BAGC[e.who]&&e.vis&&e.d<70)bag(e.M,BAGC[e.who]);
 for(const k in BAGK){const c=CARS[k];if(c&&c.show&&hypot(...sub(at(c.s,c.x),eye))<90)bag(surface(c.s,c.x,c.a),BAGK[k])}}
function drawProps(t){
 if(!W.P||!W.P.ELI)return;PROPS.n=0;propQuads();if(!PROPS.n)return;
 if(!PROPS.vao){PROPS.vao=gl.createVertexArray();gl.bindVertexArray(PROPS.vao);PROPS.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,PROPS.buf);gl.bufferData(gl.ARRAY_BUFFER,PROPS.a.byteLength,gl.DYNAMIC_DRAW);
  attr(0,3,gl.FLOAT,28,0);attr(1,2,gl.FLOAT,28,12);attr(2,4,gl.UNSIGNED_BYTE,28,20,true);attr(3,3,gl.BYTE,28,24,true);attr(4,1,gl.UNSIGNED_BYTE,28,27)}
 else{gl.bindVertexArray(PROPS.vao);gl.bindBuffer(gl.ARRAY_BUFFER,PROPS.buf)}
 gl.bufferSubData(gl.ARRAY_BUFFER,0,PROPS.a,0,PROPS.n);
 const u=use(envPr,TEX);DAYLIGHT.bind(u);bindArrays(u);gl.uniform1f(u.time,t);if(u.carN)gl.uniform1i(u.carN,0);gl.disable(gl.CULL_FACE);
 gl.drawArrays(gl.TRIANGLES,0,PROPS.n/7);gl.bindVertexArray(null)}
