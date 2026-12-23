// ---------- who is here ----------
// The new cast (../castkit/cast.py, place beaumont): women f, men m, Eli e. add(id, set, look, x, y, heading, clip, options): heading 0 looks along +y, PI/2 along +x.
// who: the name the script gives them (the speaker on the dialogue box). seat: a place at the table (PLACES) or a seat in the salon (SEATS). extras: what is in a hand.
// Drivers (all of the young, Tripp, Bianca, Eli, the headmaster) hold ginger ale or soda, a tumbler; only the parents' friends have champagne.
const CAST=[],who={},SAY={};
const add=(id,m,l,x,y,h,clip='idle',o={})=>{const p={...makeChar(x,y,h,{...dress(m,l),...(o.tint||{})}),id,h0:h,clip,...o};delete p.tint;if(o.seat!==undefined)sitAt(p,o.seat);if(o.say)SAY[o.say]=p;CAST.push(p);who[id]=p;return p};
function sitAt(p,s,clip){const q=typeof s==='number'?SEATS[s]:s;Object.assign(p,{x:q.x,y:q.y,z:q.z,h:q.h,h0:q.h,ghost:1,seated:q});if(clip)p.clip=clip}
const TUMBLER=['tumbler'],FLUTE=['flute'];
// the hall: Lyle at the scales; Tripp, Brooks and Fitz further in, by the passage
add('lyle','m','lyle',2.2,4.55,-2.5,'idle',{say:'LYLE'});
add('tripp','m','tripp',2.85,6.45,-2.45,'glass',{say:'TRIPP',extras:TUMBLER});add('brooks','m','brooks',3.5,6.05,-1.95,'idle',{say:'BROOKS'});add('fitz','m','fitz',3.6,7.0,-2.35,'stand',{say:'FITZ'});
// the salon before dinner: the families and their friends standing and talking
add('aldrich','f','aldrich',-3.05,10.35,.9,'glass',{say:'MRS. ALDRICH',extras:FLUTE});add('g1','m','dj_1',-2.25,10.95,-2.5,'glass',{extras:FLUTE});add('g2','f','gown_plum',-2.2,10.15,-1.2,'glass',{extras:FLUTE});
add('kingsley','m','kingsley',-1.3,17.55,2.5,'glass',{say:'MR. KINGSLEY',extras:FLUTE});add('moretti','m','moretti',-.65,16.75,-.6,'talk',{say:'MR. MORETTI'});add('g4','f','gown_gold',-1.6,16.7,.5,'glass',{extras:FLUTE});
add('grant','m','grant',5.35,14.7,-2.2,'idle',{say:'GRANT'});add('coralie','f','coralie',4.65,14.2,.9,'talk',{say:'CORALIE'});add('alexander','m','alexander',5.35,13.85,-.9,'glass',{say:'ALEXANDER',extras:TUMBLER});
add('aria','f','aria',3.85,12.15,-1.9,'glass',{say:'ARIA',extras:TUMBLER});add('gemma','f','gemma',3.2,11.55,.7,'stand',{say:'GEMMA'});
add('pembroke','m','pembroke',-3.3,16.55,1.4,'idle',{say:'PEMBROKE'});add('thayer','f','thayer',-2.55,16.35,-1.3,'talk',{say:'MRS. THAYER'});
add('bianca','f','bianca',5.0,12.3,-PI/2-.1,'stand',{say:'BIANCA'});
add('philippe','m','philippe',4.1,15.3,-.4,'talk',{say:'MR. BEAUMONT'});add('helene','f','helene',3.35,15.55,.9,'glass',{say:'MRS. BEAUMONT',extras:FLUTE});
add('marina','f','marina',5.95,17.2,-2.6,'stand',{say:'SOMEBODY'});
add('ellery','m','dj_2',-.2,18.0,PI-.4,'glass',{say:'MR. ELLERY',extras:FLUTE});add('malhotra','m','dj_3',.55,17.95,PI+.5,'talk',{say:'MR. MALHOTRA'});
// sitting: Mr. Walsh on the long sofa with his shoes off; Odette among the cushions by the windows; others
add('walsh','m','walsh',0,0,0,'sitx',{seat:6,say:'MR. WALSH',build:[1.1,1.25,1.2]});add('g5','f','gown_navy',0,0,0,'sitglass',{seat:8,extras:FLUTE});add('g6','f','gown_rose',0,0,0,'sittalk',{seat:9});add('g7','m','dj_4',0,0,0,'sit',{seat:10});
add('odette','f','odette',0,0,0,'sittalk',{seat:11,say:'ODETTE'});add('g8','f','gown_emerald',0,0,0,'sitglass',{seat:13,extras:FLUTE});add('g9','m','dj_5',0,0,0,'sitglass',{seat:15,extras:FLUTE});
add('g10','m','dj_6',0,0,0,'sitglass',{seat:4,extras:FLUTE});add('g11','f','gown_silver',0,0,0,'sitglass',{seat:1,extras:FLUTE});
// the quartet: two violins, a viola, a cello
add('q1','f','quartet_f1',3.75,9.25,-.25,'violin',{extras:['violin','vbow'],ghost:1,say:'VIOLA'});add('q2','m','quartet_m1',4.65,9.05,-.5,'violin',{extras:['violin','vbow'],ghost:1});
add('q3','f','quartet_f2',5.5,9.4,-.85,'violin',{extras:['violin','vbow'],ghost:1});add('q4','m','quartet_m2',5.8,10.2,-1.3,'cello',{extras:['cello','cbow'],ghost:1,say:'CELLO'});
// upstairs, over the long sofa
add('g12','m','dj_7',-4.75,10.4,1.9,'glass',{z:WH,extras:FLUTE});add('g13','f','gown_lace',-4.85,11.3,1.2,'glass',{z:WH,extras:FLUTE});
// staff with trays. path: where they walk, round and round, stopping at each point that has a third number
add('w1','m','waiter1',1.5,10.2,0,'tray',{extras:['tray'],path:[[1.2,9.6,4],[-1.5,9.75,0],[-3.9,9.9,5],[-2.15,12.4,0],[-2.3,15.2,5],[-2.15,12.4,0],[-1.4,9.75,0]],say:'WAITER'});
add('w2','m','waiter2',4.9,16.0,0,'tray',{extras:['tray'],path:[[5.3,15.55,5],[4.95,12.95,0],[4.6,11.1,4],[4.95,12.95,0]]});
add('w3','m','waiter3',7.4,14.3,PI,'idle',{z:.3,off:1});add('w4','f','gown_black',7.6,14.0,PI,'idle',{z:.3,off:1,say:'WAITRESS'});
// three couples dancing slowly in the middle of the floor
const COUPLES=[['dj_8','gown_wine',-.25,12.0,.4,-.16],['dj_1','gown_ivory',1.75,14.05,2.4,.13],['dj_2','gown_rose',1.65,11.35,-1.2,.15]].map(([m,f,x,y,h,w],i)=>{const a=add('d'+i,'m',m,x,y,h,'slow'),b=add('p'+i,'f',f,x,y,h+PI,'slow');a.idle=b.idle=i*.31;a.ghost=b.ghost=1;return {a,b,x,y,h,w}});
const CGAP=.315*SC,CSIDE=-.045*SC;
// her place: in front of him, a little to one side, facing back
function together(a,b){const s=sin(a.h),c=cos(a.h);b.x=a.x-c*CSIDE+s*CGAP;b.y=a.y+s*CSIDE+c*CGAP;b.z=a.z;b.h=a.h+PI;b.idle=a.idle}
// Vera, not yet: the landing, later. Her helmet stands on the console up there (a person's extra drawn alone, at rest)
add('vera','f','vera_dress',-3.35,7.7,0,'idle',{z:UZ,off:1,say:'VERA',extras:[]});
const HELMET={off:1,prop:'helmet_rest',model:'f',x:-2.6,y:6.55,z:UZ+.93,h:-PI/2+.5,tall:.947,roll:0,pit:0,zn:STAIR};
// Eli: his own walk (../opening/people/actor.js); his set has a slow dance and a ginger ale
const player=makeChar(START[0],START[1],0,dress('e','eli')),npcs=CAST;
const ELI=EliActor(Motion.load(DATA.motion.info,b64(DATA.motion.bin).buffer),Motion.body(DATA.motion.body),CROWD.e.info,(x,y)=>floorZ(x,y));player.actor=ELI.actor;SAY.ELI=player;
// ---------- what people do ----------
// motion-npc-clubs: the couples move about their own middle (same middle, a third of the old drift) and turn only while the slow dance is stepping (SLOWSTEP), so they do not glide;
// standing turns (n.back) and walking go through NPC.turn and NPC.walkTo (../people/npcstep.js): a capped, eased turn with steps, along the heading, braking into the point
const SLOWSTEP=(()=>{const S=CROWD.m,I=S.info,[s,N]=I.clips.slow,FS=S.FS,A=S.ANIM,ft=['Foot.L','Foot.R'].map(n=>I.bone_names.indexOf(n)),at=(f,b)=>{const o=(s+f)*FS+b*12,j=I.bind[b];return [0,4,8].map(r=>A[o+r]*j[0]+A[o+r+1]*j[1]+A[o+r+2]*j[2]+A[o+r+3])};
 const g=[];for(let f=0;f<N;f++){const q=(f+1)%N;g.push(max(...ft.map(b=>{const a=at(f,b),c=at(q,b);return hypot(a[0]-c[0],a[1]-c[1])})))}const m=g.reduce((a,b)=>a+b,0)/N||1;return u=>min(2.5,g[floor(((u%1)+1)%1*N)%N]/m)})();
function party(dt){for(const c of COUPLES){if(c.off)continue;const m=c.a,k=SLOWSTEP(m.idle);c.s=(c.s||0)+dt*k;const u=c.s*c.w;c.h+=c.w*dt*k;m.h=c.h+.2*sin(c.s*.5+c.x);m.x=c.x+.12*sin(u*1.7+c.x)-sin(m.h)*CGAP/2;m.y=c.y+.1*cos(u*1.3+c.y)-cos(m.h)*CGAP/2;together(m,c.b)}
 for(const n of npcs){if(n.off)continue;n.v=0;if(n.route)router(n,dt);else if(n.path)walker(n,dt);else if(n.back!==undefined){if(abs(NPC.turn(n,n.back,dt,{cap:1.8}))<.01)n.back=undefined}}}
// someone walking a round: steady pace, turning as they go, waiting for whoever stands in the way
// motion-npc-clubs: the tray walk is their walk clip (n.walkClip), so its steps follow the distance they cover; they brake into each stop and for Eli
function walker(n,dt){n.pi??=0;n.wait??=2+random()*3;n.sp??=0;n.walkClip='traywalk';const q=n.path[n.pi],ox=n.x,oy=n.y;
 if(n.wait>0){n.wait-=dt;if(n.wait<=0)n.pi=(n.pi+1)%n.path.length}
 else{const near=hypot(player.x-n.x,player.y-n.y),ah=abs(angd(atan2(player.x-n.x,player.y-n.y),n.h))<1,held=near<1&&ah,stop=!!q[2];
  const left=NPC.walkTo(n,q[0],q[1],dt,{pace:held?1e-4:n.tp??=NPC.pace(n,.95),last:stop||held});if(left<(stop?.03:.25)){if(q[2])n.wait=q[2];else n.pi=(n.pi+1)%n.path.length}}
 n.z=floorZ(n.x,n.y);n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4);if(n.wait>0){n.sp=0;n.v=0}play(n,'tray')}
// someone going somewhere once: n.route, points one after the other, then n.then(n). Walks at n.pace (m/s), up and down stairs
function go(n,pts,then,o={}){if(n.seated){n.seated=null}n.route=pts.map(p=>p.slice());n.then=then;n.pace=o.pace||NPC.pace(n);n.ghost=1;n.wait=o.wait||0;n.face=o.face;n.endClip=o.clip;if(n.clip!=='walk'&&!/tray/.test(n.clip))n.keep=n.clip}   // motion-npc-clubs: their own pace unless the beat sets one
function router(n,dt){if(n.wait>0){n.wait-=dt;return}const q=n.route[0],last=n.route.length===1,ox=n.x,oy=n.y,left=NPC.walkTo(n,q[0],q[1],dt,{pace:n.pace,last});   // motion-npc-clubs: along the heading, braking into the last point
 n.z+=(floorZ(n.x,n.y)-n.z)*ease(16,dt);n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4);if(n.clip!=='idle'&&n.clip!=='stand')play(n,'idle');
 if(left<(last?.015:.12)){n.route.shift();if(!n.route.length){n.route=null;n.v=0;n.sp=0;if(n.face!==undefined)n.back=n.face;play(n,n.endClip||(n.keep&&!/sit/.test(n.keep)?n.keep:'idle'));const f=n.then;n.then=null;f&&f(n)}}}
