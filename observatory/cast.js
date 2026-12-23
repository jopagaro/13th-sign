// ---------- who is here ----------
// The new cast (../castkit/cast.py, place observatory): Marina (f) in her own evening clothes, as at Elysium, and Eli (e) in his. Both have their coats on
// when they get out of the cars ("Do you have a coat?" "In the car." "Bring it."): a dark wool coat over each, made from their own clothes (makeCoat).
// add(id, set, look, x, y, heading, clip, options): heading 0 looks along +y, PI/2 along +x. say: the name the script gives them.
const CAST=[],who={},SAY={};
const add=(id,m,l,x,y,h,clip='idle',o={})=>{const p={...makeChar(x,y,h,{...dress(m,l),...(o.tint||{})}),id,h0:h,clip,...o};delete p.tint;if(o.seat!==undefined)sitAt(p,o.seat);if(o.say)SAY[o.say]=p;p.z=p.z||floorZ(p.x,p.y);CAST.push(p);who[id]=p;return p};
function sitAt(p,q,clip){Object.assign(p,{x:q.x,y:q.y,z:q.z||0,h:q.h,h0:q.h,ghost:1,seated:q});if(clip)p.clip=clip}
const face=(x,y,tx,ty)=>atan2(tx-x,ty-y);
// Marina: out of her car, at its door, between the two cars
const MSTART=CARS.pt(CARS.by.marina,-1.3,-.2);
add('marina','f','marina',MSTART[0],MSTART[1],face(MSTART[0],MSTART[1],START[0],START[1]),'idle',{say:'MARINA'});
// Eli: his own walk (../opening/people/actor.js)
const player=makeChar(START[0],START[1],-.6,dress('e','eli')),npcs=CAST;
const ELI=EliActor(Motion.load(DATA.motion.info,b64(DATA.motion.bin).buffer),Motion.body(DATA.motion.body),CROWD.e.info,(x,y)=>floorZ(x,y));player.actor=ELI.actor;SAY.ELI=player;
player.z=floorZ(player.x,player.y);
// ---------- what people do ----------
// tscale: how fast the world goes for everyone but him (while he types, she goes about the room too fast to see)
let TSCALE=1;
function party(dt){for(const n of npcs){if(n.off)continue;const d=dt*(n.fast?TSCALE:1);n.v=0;if(n.route)router(n,d);else if(n.back!==undefined){if(abs(NPC.turn(n,n.back,d,{cap:1.8}))<.01)n.back=undefined}}}   // motion-player: capped, stepped turn (npcstep.js)
// someone going somewhere once: n.route, points one after the other, then n.then(n). Walks at n.pace (m/s), up and down the steps
function go(n,pts,then,o={}){if(n.seated){n.seated=null}n.route=pts.map(p=>p.slice());n.then=then;n.pace=o.pace||NPC.pace(n);n.ghost=1;n.wait=o.wait||0;n.face=o.face;n.endClip=o.clip;if(n.clip!=='walk')n.keep=n.clip}
// motion-player (as Beaumont): along the heading at their own pace (NPC.pace), braking into the last point, turning at a capped rate; the points are the same.
// n.v is the speed in real time (dt here is sped up by TSCALE while he types), so her steps keep up with her
function router(n,dt){if(n.wait>0){n.wait-=dt;return}const q=n.route[0],last=n.route.length===1,ox=n.x,oy=n.y,left=NPC.walkTo(n,q[0],q[1],dt,{pace:n.pace,last});
 n.z+=(floorZ(n.x,n.y)-n.z)*ease(16,dt);n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4)*(n.fast?TSCALE:1);if(n.clip!=='idle'&&n.clip!=='stand')play(n,'idle');
 if(left<(last?.015:.12)){n.route.shift();if(!n.route.length){n.route=null;n.v=0;n.sp=0;if(n.face!==undefined)n.back=n.face;play(n,n.endClip||(n.keep&&!/sit/.test(n.keep)?n.keep:'idle'));const f=n.then;n.then=null;f&&f(n)}}}
