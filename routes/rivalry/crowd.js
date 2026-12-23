// ---------- THE RIVALRY: the strangers of the day and the parked cars (from ../regents/crowd.js, in Saturday's metres) ----------
// The oyster fair is on Sunday too: the same people along the ropes and on the pavements (d_*, racekit/media/cast), drawn by RIDER.stand(). Places are
// written in Saturday's metres (at0, heading0, see route.js); our own people are in people.js.
// five of Saturday's ten strangers (the page has to stay under 45 MB), each twice
const FOLK=['d_m2','d_w2','d_m3','d_w5','d_m5','d_w2','d_m2','d_w5','d_m3','d_m5'];
const ONLOOKERS=[];                                 // {p:[x,y,z], h: compass heading they face, who, ph}
// somebody at s, x (Saturday's metres), facing the compass heading of the road plus `turn`; z is the height above the road
let who=0;function person(s,x,turn,look=who%10,z=0){const i=who++;ONLOOKERS.push({p:at0(s,x,z),h:heading0(s)+turn,who:FOLK[look],ph:hsh(i,7),clip:hsh(i,9)<.4?'talk':'stand',s:OLD(s)})}
const NOAIR=[0,0,0,0];
// S: a shadow map, or nothing for the picture itself
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of ONLOOKERS){const d=see(p.p,S?min(60,S.half+12):150);if(!d||S&&S.half>60&&d<18)continue;const I=RIDER.who[p.who].I,c=p.clip||'talk';p.M=p.M||mm(tr(p.p),rz(-p.h));
  RIDER.stand(p.who,p.M,NOAIR,{d:S?99:max(d,13),shade:S&&S.p,moves:[[c,t/I.clips[c][2]*.85+p.ph,1]]})}
 if(typeof ourPeople==='function')ourPeople(t,S,see);
 gl.bindVertexArray(null)}
// parked cars: [mesh, s, x, turn, paint] in Saturday's metres. Drawn with the street's own shader when near; ours (people.js) after them
const PARKED=[];
function parkedInView(){const out=[];for(const p of PARKED){let c=p;if(!c.M){c.q=c.q||at0(c[1],c[2],c[5]||0);c.M=c.M||mm(tr(c.q),rz(-heading0(c[1])-c[3]))}
 const e=sub(c.q,eye),z=dot(e,fwd),d=hypot(...e);if(d>260||z<-5||abs(dot(e,right))>z*1.9/focus+6)continue;out.push({m:CARMESH[c.mesh||c[0]],k:'car',s:c.s??OLD(c[1]),M:c.M,d:max(z,1),vis:1,paint:c.mesh?c.paint:PAINTS[c[4]],brake:0,steer:0,lean:0})}
 if(typeof ourCars==='function')ourCars(out);return out}
