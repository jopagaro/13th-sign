// ---------- motion-player: how Eli turns and sets off on the Motion pages (one copy for all of them) ----------
// The pages whose Eli is a Motion actor (altair, altair-street and so altair-one, siberia, beaumont, beaumont-street, elysium, observatory) each had the same two
// copied lines: the velocity eased toward the stick, and the heading chased the velocity at 11/s with no limit. A reversal from standing therefore spun him 180 degrees
// in 4 frames (20 rad/s) with his shoes turning under him (docs/motion/audit-player.md finding 3). A page build puts this file in at its steer.js marker
// (slash-star-hash steer.js star-slash). In update():
//   STEER.move(p,{m,top,want,k,dt,to,ground})   in place of  p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;
//   STEER.face(p,h,dt,k)                         in place of  p.h+=angd(h,p.h)*ease(k,dt)  (a scene turning him to somebody)
//   STEER.turn(p,dt)                             in place of  if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
//                                                (after collide and after the page has taken h0, so its lean still sees the turn)
// What it does:
//  - the heading has its own turn rate, which speeds up and brakes (no snap): from standing at most 3.0 rad/s (4.5 at the peak of the eased pivot), so a reversal
//    from standing is a pivot of about 1.05 s, walking up to 5 rad/s; running, the rate falls with speed so that he never pulls more than about 1 g sideways;
//  - he goes where he faces (within 26 degrees), so his feet never carry him sideways or backwards. From standing he turns first and steps off once he faces
//    within about 90 degrees of the way he wants to go; moving, a sharp change of direction brakes him, he turns over his feet and goes;
//  - a scripted walk (sim.to: the story's walkTo, a scene's mark) keeps the story's own path and time exactly (the scenes cut and place him on it), and only
//    his heading is capped: 7 rad/s, so a point behind him is faced in about half a second as he sets off; within 0.3 m of it he stops turning (no spin on arrival);
//  - stairs (ground(x,y) jumps more than 6 cm twice within 0.6 m, ahead or just behind him): walking he climbs at 0.75 m/s and comes down at 0.7 (about 2.7 steps
//    a second); running, at most what the stair clips can match (Motion.STAIRS, 1.35 up, 1.1 down). He brakes in from up to 1.4 m away, so each foot lands on its
//    tread. A lone kerb does not slow him;
//  - every rate is per second, so it is the same at 30, 60 or 144 Hz.
const STEER=(()=>{const {abs,sin,cos,atan2,hypot,min,max,sqrt,PI}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},
 wrap=a=>a-2*PI*Math.floor((a+PI)/(2*PI)),mix=(a,b,t)=>a+(b-a)*t;
 // still: top turn rate standing (rad/s); walk: top turn rate walking; acc0/acc1: how fast the turn rate builds standing / moving (rad/s^2); g: sideways pull allowed (m/s^2);
 // crab: how far he may move off the way he faces (rad); near/hold: scripted points (m); up/down: running stair speeds if Motion is not there (else Motion.STAIRS);
 // script/sacc: turn rate and its build-up on a scripted walk (o.to), where his path is the story's own
 // wup/wdown: walking stair speeds (m/s along the flight: about 2.7 steps a second, the stair clips at 1.4x; the run is Motion's limit, 5 steps a second); brake: how hard he slows for stairs (m/s^2)
 const T={still:3.0,walk:5,acc0:10,acc1:40,g:10,crab:.45,near:.5,hold:.3,up:1.35,down:1.1,wup:.75,wdown:.7,brake:6.5,script:7,sacc:45};
 const st=p=>p._steer||(p._steer={om:0,want:null,dir:p.h||0,vx:0,vy:0,stair:0});
 // the speed he may have on stairs: none if no stairs are near (returns Infinity)
 function stairTop(p,g,vx,vy,s,run){const v=hypot(vx,vy);if(v<.2){s.stair=0;return Infinity}const x=vx/v,y=vy/v;let z0=g(p.x-x*.6,p.y-y*.6),last=-9,d=9,up=0,n=0;
  // risers from 0.6 m behind him to 1.6 m ahead: two of them no more than 0.6 m apart make a flight (a lone kerb does not)
  for(let q=-.54;q<1.6;q+=.06){const h=g(p.x+x*q,p.y+y*q);if(abs(h-z0)>.06){if(q-last<.6)n=1;if(q>0&&d===9){d=q;up=h>z0}last=q;z0=h;if(n&&d<9)break}}
  s.stair=n;if(!s.stair||d>1.4)return Infinity;
  const M=typeof Motion!=='undefined'&&Motion.STAIRS,cap=run?(up?(M?M.up:T.up):(M?M.down:T.down)):(up?T.wup:T.wdown);return sqrt(cap*cap+2*T.brake*max(0,d-.3))}
 // o.m: how hard the stick is pushed (0..1), o.top: the speed it asks for, o.want: the way it points (the game's heading: 0 = +y), o.k: the page's velocity ease for this
 // frame, o.to: a scripted point he is walking to, o.ground(x,y): the floor height, for stairs
 function move(p,o){const s=st(p),dt=max(o.dt,1e-4),m=o.m||0,v0=hypot(p.vx,p.vy),near=o.to?hypot(o.to[0]-p.x,o.to[1]-p.y):9;
  const d=m?wrap(o.want-p.h):0,ad=abs(d),close=near<T.near;
  s.want=m&&near>T.hold?o.want:null;s.arrive=!!(m&&near<=T.hold);s.script=!!o.to;
  // a scripted walk (the story's walkTo, a scene's mark): the path is the story's own, eased straight at the point as before, so he gets where and when the scene
  // expects him (its waits and cuts are timed on it); only the heading is his, turned at a capped rate (turn), so he steps round as he sets off instead of spinning
  if(o.to){const tv=m?(o.top||0):0;p.vx+=(sin(o.want)*tv-p.vx)*o.k;p.vy+=(cos(o.want)*tv-p.vy)*o.k;s.vx=p.vx;s.vy=p.vy;s.stair=0;return}
  // standing he turns before stepping off (no speed while facing more than ~90 degrees away); moving, a reversal brakes him to a stop over his feet
  const u=sm(.3,1,v0),g=close?1:mix(1-sm(.75,1.6,ad),1-sm(1.2,2.6,ad),u),c=close?PI:T.crab,dir=p.h+cl(d,-c,c);let tv=m?(o.top||0)*g:0;
  s.dir=dir;let vx=p.vx+(sin(dir)*tv-p.vx)*o.k,vy=p.vy+(cos(dir)*tv-p.vy)*o.k;
  if(o.ground){const top=stairTop(p,o.ground,vx,vy,s,(o.top||0)>2),v=hypot(vx,vy);if(v>top){const k=top/v;vx*=k;vy*=k}}
  p.vx=vx;p.vy=vy;s.vx=vx;s.vy=vy}
 // after the step and collide: the heading turns toward where the stick points, at a rate that builds and brakes. With no stick he faces the way he is still moving;
 // pushed sideways by a wall he faces along it
 function turn(p,dt){const s=st(p);dt=max(dt,1e-4);const v=hypot(p.vx,p.vy),vd=atan2(p.vx,p.vy),sv=hypot(s.vx,s.vy);let target=s.want;
  if(target===null&&v>.25&&!s.arrive&&!p.sitting)target=vd;
  else if(target!==null&&v>.4&&sv>.4&&hypot(p.vx-s.vx,p.vy-s.vy)>.25*sv)target=vd;
  const top=s.script?T.script:min(mix(T.still,T.walk,sm(.3,1.4,v)),T.g/max(v,.01)),acc=s.script?T.sacc:mix(T.acc0,T.acc1,sm(0,1,v));
  let wt=0;const e=target===null?0:wrap(target-p.h);if(target!==null)wt=Math.sign(e)*min(top,sqrt(2*acc*abs(e)),abs(e)/dt);
  if(target===null)s.om*=Math.exp(-25*dt);else{const dw=wt-s.om,a=(abs(wt)<abs(s.om)&&wt*s.om>=0?2:1)*acc*dt;s.om+=cl(dw,-a,a)}
  let step=s.om*dt;if(target!==null&&step*e>0&&abs(step)>abs(e)){step=e;s.om=e/dt}p.h+=step;return step}
 // a scene turning him to someone (a talk, a meeting): eased as before (k per second) but never faster than his standing turn rate, so his feet step round
 // under him instead of the whole body spinning on the spot. In place of  p.h+=angd(h,p.h)*ease(k,dt)
 function face(p,h,dt,k=5){const e=wrap(h-p.h),d=cl(e*(1-Math.exp(-k*max(dt,0))),-T.still*dt,T.still*dt);p.h+=d;return e-d}
 // a page that places him (a cut, a seat, a door) clears the turn so he does not carry it on
 function reset(p){const s=st(p);s.om=0;s.want=null;s.vx=p.vx||0;s.vy=p.vy||0;s.stair=0}
 return {move,turn,face,reset,T}})();
if(typeof module!=='undefined')module.exports=STEER;
