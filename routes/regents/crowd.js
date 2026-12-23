// ---------- the people of the day and the parked cars ----------
// Everybody is from the game's cast (racekit/media/cast, made by castkit/race.py) and drawn by RIDER.stand() in racekit/rider.js: strangers along the road
// (d_*, in day clothes), and the six at the table outside the Crab Pot (t_*, ROUTE table), made with more care because the camera sits down with them.
const FOLK=['d_m1','d_w3','d_m2','d_w1','d_m3','d_w2','d_w4','d_m4','d_m5','d_w5'];
const ONLOOKERS=[];                                 // {p:[x,y,z], h: compass heading they face, who, ph}
// somebody at s, x, facing the compass heading of the road plus `turn`; z is the height above the road
let who=0;function person(s,x,turn,look=who%10,z=0){const i=who++;ONLOOKERS.push({p:at(s,x,z),h:heading(s)+turn,who:FOLK[look],ph:hsh(i,7),clip:hsh(i,9)<.4?'talk':'stand'})}
// ----- the table -----
// who sits there and what they are doing. `in`: 1 when they have sat down (Fitz from the start: he drove down in his Aston by the other road; Brooks rides in Tripp's car, as he got in on the quad, and sits down with the others). w: share of each move; face: where the head is turned, [right, down]
const TABLE={};for(const n in CRABPOT.seats)TABLE[n]={name:n,model:'t_'+n.toLowerCase(),seat:CRABPOT.seats[n],in:n==='FITZ'?1:0,w:{sit:1,talk:0,eat:0},ph:{sit:hsh(n.length,3),talk:0,eat:0},face:[0,.1],look:null,blink:0,next:2,meal:3+hsh(n.charCodeAt(0),5)*9,jaw:0};
const seatAt=q=>{const [ds,e]=q.seat,s=CRABPOT.table[0]+ds,x=CRABPOT.table[1]+e*.90;q.p=at(s,x,CRABPOT.terrace);q.h=heading(s)+(e>0?-PI/2:PI/2);q.M=mm(tr(q.p),rz(-q.h));return q};
const headOf=n=>{const q=TABLE[n];return add(q.p,[sin(q.h)*.12,cos(q.h)*.12,1.32])};
// S.speaking: who has the word now, S.mouth: 1 while the words come. Everyone looks at whoever speaks, the speaker at `to`; whoever is not talking eats a little
const TALKING={who:null,to:null,mouth:0,down:{}};
function tableMoves(dt,t){
 for(const n in TABLE){const q=TABLE[n];if(!q.M)seatAt(q);if(!q.in)continue;
  const talk=TALKING.who===n,phone=TALKING.down[n],at0=talk?TALKING.to:TALKING.who||q.look;
  q.meal-=dt;if(!talk&&!phone&&q.meal<0&&!q.bite){q.bite=3.4;q.ph.eat=0}if(talk||phone){q.bite=0;q.meal=max(q.meal,2.5)}
  if(q.bite){q.bite=max(0,q.bite-dt);q.ph.eat=1-q.bite/3.4;if(!q.bite)q.meal=2+hsh(floor(t),n.length)*8}
  const go=(k,v,r)=>q.w[k]=ease(q.w[k],v,r,dt);go('talk',talk?1:0,4.5);go('eat',q.bite?1:0,5);q.w.sit=max(0,1-q.w.talk-q.w.eat);const all=q.w.sit+q.w.talk+q.w.eat;q.share=[q.w.sit/all,q.w.talk/all,q.w.eat/all];
  q.ph.sit+=dt/(3.7+.6*hsh(n.length,8));q.ph.talk+=dt/2.9;if(!talk&&q.w.talk<.02)q.ph.talk=0;
  let f=[.03*sin(t*.7+n.length),.12+.03*sin(t*.5+n.charCodeAt(1))];
  if(phone)f=[phone===2?.05:0,.62];
  else if(at0&&at0!==n){const a=headOf(at0),b=headOf(n),d=sub(a,b);let y=atan2(d[0],d[1])-q.h;y=atan2(sin(y),cos(y));f=[clamp(y,-1.05,1.05)+.04*sin(t*.9+n.length),.03+.03*sin(t*1.3)]}
  else if(q.bite)f=[0,.30];
  q.face=q.face.map((v,i)=>ease(v,f[i],3.6,dt));
  q.next-=dt;if(q.next<0)q.next=2+hsh(floor(t*3),n.length+4)*4.5;q.blink=max(pulse((q.next-.1)/.07),0);
  q.jaw=ease(q.jaw,talk&&TALKING.mouth?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,dt)}
}
// S: a shadow map, or nothing for the picture itself
const NOAIR=[0,0,0,0];
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of ONLOOKERS){const d=see(p.p,S?min(60,S.half+12):150);if(!d||S&&S.half>60&&d<18)continue;const I=RIDER.who[p.who].I,c=p.clip||'talk';p.M=p.M||mm(tr(p.p),rz(-p.h));
  RIDER.stand(p.who,p.M,NOAIR,{d:S?99:max(d,13),shade:S&&S.p,moves:[[c,t/I.clips[c][2]*.85+p.ph,1]]})}
 for(const n in TABLE){const q=TABLE[n];if(!q.M)seatAt(q);if(!q.in)continue;const d=see(q.p,S?70:120);if(!d)continue;const w=q.share||[1,0,0];
  // q.up: getting up from the bench at the end of lunch (story.js, leave()), a step back from the table as they rise
  const u=q.up||0,M=u?mm(q.M,tr([0,-.45*sm(.2,1,u),0])):q.M,I=RIDER.who[q.model].I;
  RIDER.stand(q.model,M,NOAIR,{d:S?20:d,shade:S&&S.p,moves:[['sit',q.ph.sit,w[0]*(1-u)],['talk',q.ph.talk,w[1]*(1-u)],['eat',q.ph.eat,w[2]*(1-u)],['stand',t/I.clips.stand[2],u]],head:q.face,jaw:q.jaw,blink:q.blink})}
 // on their feet, from the table to the cars (story.js, LEAVE)
 if(typeof leavePeople==='function')leavePeople(t,S,see);
 gl.bindVertexArray(null)}
// parked cars: [mesh, s, x, turn, paint] or {mesh, paint, q: place, M, s}. Drawn with the street's own shader when near
const PARKED=[];
function parkedInView(){const out=[];for(const p of PARKED){let c=p;if(!c.M){c.q=at(c[1],c[2],c[5]||0);c.M=mm(tr(c.q),rz(-heading(c[1])-c[3]))}
 const e=sub(c.q,eye),z=dot(e,fwd),d=hypot(...e);if(d>260||z<-5||abs(dot(e,right))>z*1.9/focus+6)continue;out.push({m:CARMESH[c.mesh||c[0]],k:'car',s:c.s??c[1],M:c.M,d:max(z,1),vis:1,paint:c.mesh?c.paint:PAINTS[c[4]],brake:0,steer:0,lean:0})}return out}
