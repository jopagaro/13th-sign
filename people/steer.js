// ---------- motion-player: how Eli turns and sets off on the Motion pages (one copy for all of them) ----------
// The pages whose Eli is a Motion actor (altair, altair-street and so altair-one, siberia, beaumont, beaumont-street, elysium, observatory) each had the same two
// copied lines: the velocity eased toward the stick, and the heading chased the velocity at 11/s with no limit. A reversal from standing therefore spun him 180 degrees
// in 4 frames (20 rad/s) with his shoes turning under him (docs/motion/audit-player.md finding 3). A page build puts this file in at its steer.js marker
// (slash-star-hash steer.js star-slash). In update():
//   STEER.move(p,{m,top,want,k,dt,to,ground})   in place of  p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;
//   STEER.face(p,h,dt,k)                         in place of  p.h+=angd(h,p.h)*ease(k,dt)  (a scene turning him to somebody)
//   STEER.turn(p,dt)                             in place of  if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
//                                                (after collide and after the page has taken h0, so its lean still sees the turn)
// What it does (motion-people, w3): the school's own steering (see move() below; wave 2's turn-first pivots and heading caps are gone, the user preferred the school),
// plus a stairs cap: two risers within 0.6 m make a flight; walking he climbs at 0.75 m/s and comes down at 0.7, running at most Motion.STAIRS; a lone kerb does not slow him.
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
  const M=typeof Motion!=='undefined'&&Motion.STAIRS,cap=up?(M?M.up:T.up):(M?M.down:T.down);return sqrt(cap*cap+2*T.brake*max(0,d-.3))}   // motion-people: walking or running, the school's caps (Motion.STAIRS); the walking caps (0.75 up, 0.7 down) slowed him on every flight at night only
 // o.m: how hard the stick is pushed (0..1), o.top: the speed it asks for, o.want: the way it points (the game's heading: 0 = +y), o.k: the page's velocity ease for this
 // frame, o.to: a scripted point he is walking to, o.ground(x,y): the floor height, for stairs
 // motion-people (w3, 23 Dec): the user found Eli on these pages glitchy and "mellow" and the school "pretty much perfect". The school moves him with the two
 // plain lines below (velocity eased straight toward the stick, heading chasing the velocity at 11/s), and wave 2's version here (turn first and step off
 // within 90 degrees, a 3-5 rad/s heading cap, braking into reversals) took 0.7-1.0 s to get going after every change of direction against 0.33 s at the
 // school (docs/motion/done-w3-people.md). So free roam and scripted walks are the school's own again, here as there; only the stairs cap stays (the school's
 // North Hall has its own, People.stairCap), so a foot still lands on each tread. move/turn/face/reset keep their names and arguments.
 function move(p,o){const s=st(p),m=o.m||0,top=m?(o.top||0):0;let vx=p.vx+((m?sin(o.want)*top:0)-p.vx)*o.k,vy=p.vy+((m?cos(o.want)*top:0)-p.vy)*o.k;
  s.want=m?o.want:null;s.script=!!o.to;
  if(o.ground&&!o.to){const t=stairTop(p,o.ground,vx,vy,s,(o.top||0)>2),v=hypot(vx,vy);if(v>t){const k=t/v;vx*=k;vy*=k}}else s.stair=0;
  p.vx=vx;p.vy=vy;s.vx=vx;s.vy=vy}
 // after the step and collide (the school's line): moving, he faces the way he goes; standing, he turns to the stick
 function turn(p,dt){const s=st(p),v=hypot(p.vx,p.vy),h0=p.h;if(v>.25)p.h+=wrap(atan2(p.vx,p.vy)-p.h)*(1-Math.exp(-11*dt));else if(s.want!==null)p.h+=wrap(s.want-p.h)*(1-Math.exp(-8*dt));s.om=(p.h-h0)/max(dt,1e-4);return p.h-h0}
 // a scene turning him to someone (a talk, a meeting), as the school does it: p.h+=angd(h,p.h)*ease(k,dt)
 function face(p,h,dt,k=5){const e=wrap(h-p.h),d=e*(1-Math.exp(-k*max(dt,0)));p.h+=d;return e-d}
 // a page that places him (a cut, a seat, a door) clears what was carried over
 function reset(p){const s=st(p);s.om=0;s.want=null;s.vx=p.vx||0;s.vy=p.vy||0;s.stair=0}
 return {move,turn,face,reset,T}})();
if(typeof module!=='undefined')module.exports=STEER;
