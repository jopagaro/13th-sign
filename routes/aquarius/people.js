// ---------- AQUARIUS: the people on foot, the cars and the motorcycles standing about (from ../taurus/people.js) ----------
// Everybody is from the game's cast (racekit/media/cast, castkit/race.py): on foot v_eli, wa_naomi, wa_odell, wa_pru, wa_theo; Eli at the wheel of the 911 eliday,
// Naomi at it na_naomi (the tape); on the motorcycles elirider (the kit's), naomi and theo (by the opponents' names). At the Cove strangers (d_*) as on Saturday.
// Places on foot are (s, x) on the garage straight, which runs due west: a person's a is the way they face against the road (0 west, -π/2 south, into the garage).
const NOAIR=[0,0,0,0];
const H0=-PI/2;
const YZ=height(A.door);
const wp=(s,x,z=0)=>at(s,x,z);
const inRect=(s,x,[s0,s1],[x0,x1],m=0)=>s>s0-m&&s<s1+m&&x<x0+m&&x>x1-m;
const BLOCK=[];                                        // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 const G=GA,t=.3,[s0,s1]=G.s,[x0,x1]=G.x,d=G.door,dw=G.doorW/2;
 // the shell: the front wall with the roller door (open or not) and the small door, the other three walls
 BLOCK.push([s0-t,d-dw,x0+t,x0-t],[d+dw,G.pdoor-.6,x0+t,x0-t],[G.pdoor+.6,s1+t,x0+t,x0-t],[s0-t,s1+t,x1+t,x1-t],[s0-t,s0+t,x0,x1],[s1-t,s1+t,x0,x1]);
 if(DOOR.up<.75)BLOCK.push([d-dw,d+dw,x0+t,x0-t]);
 if(!G.pdoorOpen)BLOCK.push([G.pdoor-.6,G.pdoor+.6,x0+t,x0-t]);
 for(const m of G.bench)BLOCK.push(m);
 for(const m of G.props||[])BLOCK.push(m);if(G.boats)BLOCK.push(G.boats);
 for(const [s,x] of G.machines)b(s,x,.45,1.05);
 if(typeof VSSY==='object')for(const [s,x,ds,dx] of VSSY.box)b(s,x,ds,dx);   // visual-sat-sun: the quay's gear and the poles (vss-yard.js)
 for(const c of G.crates)b(c[0],c[1],.42,.42);
 b(G.lift[0]+1.6,G.lift[1],.25,.25);b(G.lift[0]-1.6,G.lift[1],.25,.25);   // the lift's posts, either side of the car
 for(const k in CARS){const c=CARS[k];if(c.show&&c.lot&&!c.z)carBlock(b,c.s,c.x,c.a||0,2.3,1.0)}         // fix-clipping: turned with the car (../shared/carblock.js)
 for(const k in BIKES){const c=BIKES[k];if(c.show)carBlock(b,c.s,c.x,c.a||0,1.05,.42)}}
// where one can walk: the yard and the garage, not the street
const YARDR={s:[-160,20],x:[-7.4,-44]};
function free(s,x,who){
 if(!inRect(s,x,YARDR.s,YARDR.x))return false;
 const inB=(s,x,[s0,s1,x0,x1])=>s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3;
 for(const b of BLOCK)if(inB(s,x,b)&&!(who&&inB(who.s,who.x,b)))return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&!p.sitting&&hypot(p.s-s,p.x-x)<(who&&who.player?.42:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
const PEOPLE_ON=[];const SEATED={};
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);   // motion-npc: speed 0 = their own pace (npcPace)
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>wp(p.s,p.x,(p.z0||0)+p.lift);
const headPos=p=>add(posOf(p),[0,0,p.sitting?1.18:1.55]);
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run};}
function clipOf(p,I){
 if(p.once)return p.once.clip;
 if(p.sitting)return p.talk&&I.clips.dtalk?'dtalk':I.clips.dsit?'dsit':'sit';
 if(p.v>.25)return p.go&&p.go.run?'run':'walk';
 if(p.talk&&p.want==='stand')return 'talk';
 return p.want}
// motion-npc: on foot, the legs are npcLegs (../shared/npcwalk.js); a one-off clip (sitting down, standing up) blends in over about 0.15 s
// (its weights were set at once: a pop) and may carry the body with it (o.move: the feet stay where they are while the body goes to the seat)
function clips(p,h,I){
 if(!p.once&&!p.sitting)npcLegs(p,h,I,p.talk&&p.want==='stand'?'talk':p.want,7);
 else{const c=clipOf(p,I);for(const k in I.clips){const on=k===c?1:0;p.w[k]=ease(p.w[k]||0,on,14,h)}}
 if(p.once){const o=p.once,sec=I.clips[o.clip][2],q=(W.t-o.t0)/sec;p.ph[o.clip]=min(.958,q);if(o.move)o.move(min(1,q));if(q>=1){p.once=null;if(o.then)o.then()}}
 for(const k of ['stand','talk','sit','dsit','dtalk','hold'])if(I.clips[k]&&k!==(p.once&&p.once.clip))p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 // motion-npc: a real speed (it speeds up, brakes, stops on the mark), eased and capped turns, a side step when blocked (../shared/npcwalk.js)
 if(p.go&&p.go.pts.length&&!p.sitting&&!p.once)move=npcGo(p,h,I);
 else if(p.aim!=null&&!p.sitting){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}
 else npcCoast(p,h);
 p.v=move;clips(p,h,I);faceStep(p,h,t)}
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look||(W.talking&&W.speaker!==p?W.speaker:null);
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(H0+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
const wrap=a=>atan2(sin(a),cos(a));
// the crate Eli sits on while Naomi works (v_eli has the chair clips: sitdown, dsit, standup)
// motion-npc: no jump onto the crate or off it. In sitdown the feet go forward 0.43 m from the root (frames 4-21 of 24) and the pelvis stays over it,
// so the body is carried from where they stand to the seat over those frames (the feet stay about where they were); standup is the same backwards.
// They end exactly where they did before (on the seat; half a metre in front of it).
function sitDown(p,seat,then){const [s,x,a]=seat,s0=p.s,x0=p.x,a0=p.a;Object.assign(p,{go:null,aim:null,v:0,om:0,sitting:1});
 p.once={clip:'sitdown',t0:W.t,then,move:q=>{const k=sm(.17,.88,q);p.s=mix(s0,s,k);p.x=mix(x0,x,k);p.a=a0+wrap(a-a0)*sm(0,.5,q);p.z0=.06*sm(.3,.9,q);if(q>=1)Object.assign(p,{s,x,a,z0:.06})}}}
function standUp(p,then){const a=p.a,s0=p.s,x0=p.x;
 p.once={clip:'standup',t0:W.t,move:q=>{const k=sm(.2,.85,q);p.s=s0+cos(a)*.5*k;p.x=x0+sin(a)*.5*k;p.z0=.06*(1-sm(.1,.7,q))},then:()=>{p.sitting=0;p.z0=0;p.s=s0+cos(a)*.5;p.x=x0+sin(a)*.5;if(then)then()}}}
// strangers along the bay road and at the Cove, as on Saturday (../regents/crowd.js): FOLK are the d_* the page packs, ten looks over them
const FOLKS=['d_m2','d_w2','d_m3','d_w5','d_m5','d_w4'],FOLK=[0,1,2,3,4,5,0,1,2,3].map(i=>FOLKS[i]);
const ONLOOKERS=[];let who=0;
function rperson(s,x,turn,look=who%10,z=0){const i=who++;ONLOOKERS.push({p:at(s,x,z),h:heading(s)+turn,who:FOLK[look%10],ph:hsh(i,7),clip:hsh(i,9)<.4?'talk':'stand'})}
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),d=see(o,S?min(70,S.half+14):170);if(!d)continue;
  const M=mm(tr(o),rz(-(H0+p.a))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push([p.sitting?'dsit':'stand',0,1]);
  ACT.stand(p,M,NOAIR,{d:S?99:d,shade:S&&S.p,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink});p.M=M}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 for(const p of ONLOOKERS){if(p.yard?curS>400:curS<=A.J-400)continue;const d=see(p.p,S?min(60,S.half+12):150);if(!d||S&&S.half>60&&d<18||!RIDER.who[p.who])continue;const I=RIDER.who[p.who].I,c=p.clip||'talk';p.M=p.M||mm(tr(p.p),rz(-p.h));
  RIDER.stand(p.who,p.M,NOAIR,{d:S?99:max(d,13),shade:S&&S.p,moves:[[c,t/I.clips[c][2]*.85+p.ph,1]]})}
 gl.bindVertexArray(null)}

// ----- the cars and the motorcycles standing about -----
const CARS={
 // Eli's 911: a = its heading against the road, z its height (on the lift), roll the distance its wheels have turned
 red:{mesh:'e911',paint:null,s:-120,x:2,a:0,z:0,show:1,lot:1,who:'eliday',roll:0,steer:0}};
// motorcycles standing about: Naomi's twelve machines, the V-Rods outside, Theo's Honda; parked on the side stand, nobody on them
const BIKES={};
let BIKEP=null;
// motion-cars: ridden away, it leans into its turn, its bars turned and its wheels rolled by the distance it went (c.odo, c.bars: story.js turnBack)
function bikeOf(c){const q=wp(c.s,c.x,c.z||0),M=mm(mm(tr(q),rz(-(heading(c.s)+c.a))),ry(c.ride?0:c.lean??-.11));let P=c.rider?BIKE.rival(W.t,c.odo??c.s,c.v||0,c.ride?c.lean||0:0,c.ride&&!c.stop?0:1):BIKEP||(BIKEP=BIKE.rival(0,0,0,0,0));
 if(c.ride&&c.bars)P[23]=mm(P[23],rz(-c.bars));return {m:CARMESH[c.mesh]||CARMESH['996'],k:'bike',s:c.ride?c.odo??c.s:0,M,vis:1,paint:c.paint,brake:0,steer:c.ride?0:-.3,lean:0,rider:c.rider||'none',P}}
const PARKED=[];   // the Cove's cars, in the Regents' metres (cove.js, fair())
function parkedInView(){const out=[];
 for(const k in CARS){const c=CARS[k];if(!c.show)continue;const m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;
  const q=c.world||at(c.s,c.x,c.z||0),M=mm(tr(q),rz(-(c.world?c.h:heading(c.s)+c.a))),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>320||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
  const o={m,k:'car',s:c.roll??0,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:c.steer||0,lean:0};if(c.who){o.ph=1;o.who=c.who}out.push(o);
  if(c.body&&typeof CARPATH==='object')CARPATH.dress(o,{steer:c.steer||0,odo:c.roll??0,body:c.body})}   // motion-cars: on its springs
 for(const k in BIKES){const c=BIKES[k];if(!c.show)continue;const o=bikeOf(c),e=sub([o.M[12],o.M[13],o.M[14]],eye),z=dot(e,fwd),d=hypot(...e);if(d>140||z<-3||abs(dot(e,right))>z*1.9/focus+4)continue;o.d=max(z,1);out.push(o)}
 if(curS>A.J-300)for(const p of PARKED){let c=p;if(!c.M){c.q=rat(c[1],c[2],c[5]||0);c.M=mm(tr(c.q),rz(-rhd(c[1])-c[3]))}
  const e=sub(c.q,eye),z=dot(e,fwd),d=hypot(...e);if(d>260||z<-5||abs(dot(e,right))>z*1.9/focus+6)continue;out.push({m:CARMESH[c.mesh||c[0]]||streetMesh(c[0]),k:'car',s:c[1],M:c.M,d:max(z,1),vis:1,paint:c.mesh?c.paint:PAINTS[c[4]],brake:0,steer:0,lean:0})}
 for(const o of escorts())out.push(o);
 return out}
