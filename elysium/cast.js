// ---------- who is here ----------
// The new cast (../castkit/cast.py, place elysium): women f, men m, Eli e, all in their own evening clothes. add(id, set, look, x, y, heading, clip, options):
// heading 0 looks along +y, PI/2 along +x. say: the name the script gives them. seat: a place ({x,y,z,h}). extras: what is in a hand.
// Nobody here who is driving has alcohol: ginger ale (tumbler), Vera water (she rides at seven); the guests who are not driving have champagne.
const CAST=[],who={},SAY={};
const add=(id,m,l,x,y,h,clip='idle',o={})=>{const p={...makeChar(x,y,h,{...dress(m,l),...(o.tint||{})}),id,h0:h,clip,...o};delete p.tint;if(o.seat!==undefined)sitAt(p,o.seat);if(o.say)SAY[o.say]=p;p.z=p.z||floorZ(p.x,p.y);CAST.push(p);who[id]=p;return p};
function sitAt(p,q,clip){Object.assign(p,{x:q.x,y:q.y,z:q.z||0,h:q.h,h0:q.h,ghost:1,seated:q});if(clip)p.clip=clip}
const TUMBLER=['tumbler'],FLUTE=['flute'];
const P=(r,deg)=>pol(r,deg*D2R);
const face=(x,y,tx,ty)=>atan2(tx-x,ty-y);
// one who stands at (r, degrees) round the room, facing a point (or the middle)
const at=(id,m,l,r,deg,clip,o={},to)=>{const p=P(r,deg),t=to||RC;return add(id,m,l,p[0],p[1],face(p[0],p[1],t[0],t[1]),clip,o)};
// a pair standing to talk: the first at (r, deg), the second a little round from them, facing each other
function pair(a,b,r,deg,ca='idle',cb='idle',oa={},ob={},gap=.85){const p=P(r,deg),q=P(r+.15,deg+gap/r/D2R*1),A=add(a[0],a[1],a[2],p[0],p[1],face(p[0],p[1],q[0],q[1]),ca,oa),B=add(b[0],b[1],b[2],q[0],q[1],face(q[0],q[1],p[0],p[1]),cb,ob);return [A,B]}

// ----- outside: the valet at his stand; Imogen with her list in front of the curtain; the Regents in front of her, and have been for a while -----
add('valet','m','valet',3.35,-4.05,-1.9,'idle',{say:'VALET'});
add('imogen','f','imogen',-.55,-.72,PI-.15,'stand',{say:'IMOGEN'});
add('hollis','m','hollis',-.35,-1.55,.05,'talk',{say:'HOLLIS'});add('tripp','m','tripp',.45,-1.7,-.25,'idle',{say:'TRIPP'});
add('brooks','m','brooks',-1.15,-1.95,.35,'idle',{say:'BROOKS'});add('fitz','m','fitz',1.05,-2.25,-.5,'stand',{say:'FITZ'});
// ----- inside -----
// Sebastian and Grant on the best sofa (south-west): Sebastian asleep on him since seven
add('sebastian','m','sebastian',0,0,0,'sitx',{seat:SOFA_SG[0],say:'SEBASTIAN',extras:[]});add('grant','m','grant',0,0,0,'sittalk',{seat:SOFA_SG[1],say:'GRANT',extras:TUMBLER});
// Charlie and Gemma by the bar: he stands in profile, the good side to her
{const [g,c]=pair(['gemma','f','gemma'],['charlie','m','charlie'],6.4,300,'glass','idle',{say:'GEMMA',extras:TUMBLER},{say:'CHARLIE',halfRed:1},.9);c.h+=1.45;c.h0=c.h}
// Darius at Leo's cuffs (west, near the tank)
pair(['leonardo','m','leonardo'],['darius','m','darius'],5.7,184,'talk','idle',{say:'LEONARDO',extras:TUMBLER},{say:'DARIUS'},.7);
// Theo and Naomi at the edge of the channel, where it starts by the stairs; Theo is wet to the shins
pair(['theo','m','theo'],['naomi','f','naomi'],7.35,352,'idle','idle',{say:'THEO'},{say:'NAOMI',extras:TUMBLER},.8);
// Julian very straight, and Nell holding his arm (north-west)
pair(['julian','m','julian'],['nell','f','nell'],5.9,118,'stand','talk',{say:'JULIAN'},{say:'NELL',extras:TUMBLER},.62);
// the twelve, here and there: Aria near the way in, Scarlett, Coralie by the bar, Alexander, Vera across the water, Bianca with her guests
at('aria','f','aria',5.1,284,'glass',{say:'ARIA',extras:TUMBLER});
at('scarlett','f','scarlett',5.3,148,'glass',{say:'SCARLETT',extras:TUMBLER});
at('coralie','f','coralie',6.2,322,'talk',{say:'CORALIE',extras:TUMBLER});
at('alexander','m','alexander',5.0,252,'idle',{say:'ALEXANDER',extras:TUMBLER});
const [VERA,VGUEST]=pair(['vera','f','vera'],['g1','f','g_slate'],4.6,78,'glass','talk',{say:'VERA',extras:['water']},{extras:FLUTE},.8);
pair(['bianca','f','bianca'],['g2','f','g_ivory'],5.0,48,'stand','glass',{say:'BIANCA',extras:TUMBLER},{extras:FLUTE},.8);
at('g3','m','m_charcoal',5.6,40,'glass',{extras:FLUTE},P(5,48));
// Conrad in his chair, with a pen; Marina in hers, with a plate on her knee. Nobody has noticed her
add('conrad','m','conrad',0,0,0,'sit',{seat:seatOf.conrad,say:'CONRAD'});
add('marina','f','marina',0,0,0,'sit',{seat:seatOf.marina,say:'MARINA',extras:['knee']});
// guests on the other sofas and at the high tables
add('g4','f','g_teal',0,0,0,'sittalk',{seat:SOFA_N[0],extras:FLUTE});add('g5','m','m_navy',0,0,0,'sitglass',{seat:SOFA_N[1],extras:FLUTE});
add('g6','f','g_rose',0,0,0,'sitglass',{seat:SOFA_NW[2],extras:FLUTE});add('g7','f','g_black',0,0,0,'sittalk',{seat:SOFA_NW[1]});
{const t=HT[0];add('g8','m','m_white',t[0]+.5,t[1]+.2,face(t[0]+.5,t[1]+.2,t[0],t[1]),'glass',{extras:FLUTE})}
// the staff: a waiter going round with a tray, the barman behind the bar
add('w1','m','waiter1',...P(6.8,270).slice(0,2),0,'tray',{extras:['tray'],path:[[...P(6.6,275).slice(0,2),3],[...P(6.8,215).slice(0,2),0],[...P(6.9,170).slice(0,2),4],[...P(6.7,120).slice(0,2),0],[...P(6.6,80).slice(0,2),3],[...P(6.8,120).slice(0,2),0],[...P(6.9,170).slice(0,2),0],[...P(6.8,215).slice(0,2),0]],say:'WAITER'});
at('w2','m','waiter2',8.95,307,'idle',{say:'BARMAN'});
// Elliot Marsh: in Darius's back seat until the friends go
add('elliot','m','elliot',...P(7.5,262).slice(0,2),0,'idle',{say:'ELLIOT',off:1});
// Eli: his own walk (../opening/people/actor.js)
const player=makeChar(START[0],START[1],0,dress('e','eli')),npcs=CAST;
const ELI=EliActor(Motion.load(DATA.motion.info,b64(DATA.motion.bin).buffer),Motion.body(DATA.motion.body),CROWD.e.info,(x,y)=>floorZ(x,y));player.actor=ELI.actor;SAY.ELI=player;
// ---------- what people do ----------
function party(dt){for(const n of npcs){if(n.off)continue;n.v=0;if(n.route)router(n,dt);else if(n.path)walker(n,dt);else if(n.back!==undefined){if(abs(NPC.turn(n,n.back,dt,{cap:1.8}))<.01)n.back=undefined}}}   // motion-player: capped, stepped turn (npcstep.js)
// someone walking a round: steady pace, turning as they go, waiting for whoever stands in the way
// motion-player (as Beaumont): the tray walk is their walk clip (n.walkClip), so its steps follow the distance they cover; they brake into each stop and for Eli
function walker(n,dt){n.pi??=0;n.wait??=2+random()*3;n.sp??=0;n.walkClip='traywalk';const q=n.path[n.pi],ox=n.x,oy=n.y;
 if(n.wait>0){n.wait-=dt;if(n.wait<=0)n.pi=(n.pi+1)%n.path.length}
 else{const near=hypot(player.x-n.x,player.y-n.y),ah=abs(angd(atan2(player.x-n.x,player.y-n.y),n.h))<1,held=near<1&&ah,stop=!!q[2];
  const left=NPC.walkTo(n,q[0],q[1],dt,{pace:held?1e-4:n.tp??=NPC.pace(n,.9),last:stop||held});
  if(left<(stop?.03:.12)){if(q[2])n.wait=q[2];else n.pi=(n.pi+1)%n.path.length}else{n.blk=held?(n.blk||0)+dt:0;if(n.blk>2.5){n.blk=0;n.pi=(n.pi+n.path.length-1)%n.path.length}}}   // somebody in his way for a while: he goes back the way he came
 n.z=floorZ(n.x,n.y);n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4);if(n.wait>0){n.sp=0;n.v=0}play(n,'tray')}
// someone going somewhere once: n.route, points one after the other, then n.then(n). Walks at n.pace (m/s), up and down stairs
function go(n,pts,then,o={}){if(n.seated){n.seated=null}n.route=pts.map(p=>p.slice());n.then=then;n.pace=o.pace||NPC.pace(n);n.ghost=1;n.wait=o.wait||0;n.face=o.face;n.endClip=o.clip;if(n.clip!=='walk'&&!/tray/.test(n.clip))n.keep=n.clip}
// motion-player (as Beaumont): along the heading at their own pace (NPC.pace), braking into the last point, turning at a capped rate; the points are the same
function router(n,dt){if(n.wait>0){n.wait-=dt;return}const q=n.route[0],last=n.route.length===1,ox=n.x,oy=n.y,left=NPC.walkTo(n,q[0],q[1],dt,{pace:n.pace,last});
 n.z+=(floorZ(n.x,n.y)-n.z)*ease(16,dt);n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4);if(n.clip!=='idle'&&n.clip!=='stand')play(n,'idle');
 if(left<(last?.015:.12)){n.route.shift();if(!n.route.length){n.route=null;n.v=0;n.sp=0;if(n.face!==undefined)n.back=n.face;play(n,n.endClip||(n.keep&&!/sit/.test(n.keep)?n.keep:'idle'));const f=n.then;n.then=null;f&&f(n)}}}
