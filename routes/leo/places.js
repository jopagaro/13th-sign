// ---------- LEO: where things stand. The fan in front of City Hall, the island at the top of Ascension Head, the kerb outside Altair ----------
// Leo's metres: s along the race (0 at the grid, ku 8470 beside the square), x to the right of the way the race goes there.
// On the way out downtown s = 8470 - ku and x = -(Keep Up's x); on the way back s = finish + (ku - 8770) and x = Keep Up's x (line.js).
const sOut=ku=>LN.k0-ku,sBack=ku=>finish+(ku-LN.fin);
// The fan on the street beside the square, everyone facing down Union Street: Leo in front, then two, then three, the motorcycles on the wings.
// The square, City Hall and the column with the star are on the right (x > 0).
const FAN={leo:[16,0,0],aria:[8.2,-2.5,-.05],grant:[8.2,2.5,.05],coralie:[0,-4.3,-.08],eli:[0,-1.45,-.02],alexander:[0,1.6,.03],gemma:[-1.2,-5.6,-.16],scarlett:[-1.2,4.7,.16],
 black:[-9,6.75,.5]};                                  // Scarlett's black F4, the bike Eli rode from Orpheus, on its stand at the kerb: nobody's on it now
// Outside Altair afterwards (Keep Up's metres; right-hand kerb x 8.06). Eli's Porsche at 21.5 m up the street from Altair's middle, as on Friday
// (Vera's Ducati comes into the gap behind it at 1:00 AM, so 17.05 stays empty); Aria's at 12.3, as at Altair. Leo leaves his in the street by the door.
const SLOT={eli:[8900,8.06,0],aria:[8890.8,8.06,0],grant:[8910.6,8.06,0],coralie:[8917.6,8.06,0],alexander:[8925,8.06,0],gemma:[8904.4,7.95,-.62],scarlett:[8906,7.95,-.62],leo:[8884.5,4.3,.06]};
// Keep Up's own cars that stood in those places (city.js, Altair's kerbs): they are not built here
const NOT_PARKED=[[8890.8,1],[8910.1,1],[8917.4,1],[8923.9,1],[8934.1,1]];
function clearKerbs(){for(let i=PARKED.length-1;i>=0;i--){const c=PARKED[i];if(c.s===undefined)continue;
 if(NOT_PARKED.some(([s,e])=>abs(c.s-s)<1&&sign(c.x)===e)||c.mesh==='aria'||abs(c.s-LN.k0)<30&&abs(c.x)<9)PARKED.splice(i,1)}
 // and their places, worked out now along Keep Up's line (parkedInView draws them while Leo's line is the one in use)
 for(const c of PARKED){const p=c.p||kAt(c.s,c.x),h=c.p?c.h:kHeading(c.s)+(c.turn||0);c.M=mm(tr(p),rz(-h));c.q=p}}

// ----- the island at the top: round it, keep it on your left, and back -----
// The loop is line.js's (LN.a to LN.b). Here: the island in its middle (a red and white kerb, grass, a lamp, boards on its nose), the asphalt
// that joins the road to the lay-by under it, white arrows along the way round, big chevrons round the outside, and a board 300 m before it.
const ISL={c:null,r:4};
function islandShape(){
 // the middle of the way round, and how far the island can come out from it with a lane all round
 // the widest circle inside the way round (searched on a grid about the middle of its points); the island is that less a lane
 const P=[];for(let s=LN.a+6;s<=LN.b-6;s+=.5)P.push(at(s));let c=[0,0];for(const p of P){c[0]+=p[0]/P.length;c[1]+=p[1]/P.length}
 const far=q=>{let r=1e9;for(const p of P)r=min(r,hypot(p[0]-q[0],p[1]-q[1]));return r};let best=c,br=far(c);
 for(let i=-28;i<=28;i++)for(let j=-28;j<=28;j++){const q=[c[0]+i*.25,c[1]+j*.25],r=far(q);if(r>br){br=r;best=q}}
 ISL.c=best;ISL.r=max(2.6,br-3.6);ISL.out=max(...P.map(p=>hypot(p[0]-best[0],p[1]-best[1])));ISL.z=kHeight(LN.kt-14);ISL.lane=br}
function buildIsland(){
 const {q,q4,post,box,lamp,glow,group,frameAt}=K;KU=0;islandShape();
 const c=ISL.c,z=ISL.z,R=ISL.r,P=(a,d,h=0)=>[c[0]+sin(a)*d,c[1]+cos(a)*d,z+h];
 const kOf=p=>{const k=kProject(p,LN.kt-12);return [k.x,k.s]};
 group({from:4540,to:5300,far:520},()=>{
  // asphalt over the whole turning place, unmarked (co.b 1: no lines), as high as the lay-by's paving
  const Ro=ISL.out+3.4,N=48;
  for(let i=0;i<N;i++){const a=i*TAU/N,b=(i+1)*TAU/N;for(const [d0,d1] of [[R-.2,R+3],[R+3,Ro]]){const A=P(a,d0,.075),B=P(b,d0,.075),C=P(b,d1,.075),D=P(a,d1,.075);
   const edge=pt=>{const k=kProject(pt,LN.kt-12);return abs(k.x)<paved(k.s)+.3||k.x<0&&k.x>-17.6&&k.s>4783&&k.s<4801};
   if(!edge(C)&&!edge(D))continue;K.q4(A,B,C,D,kOf(A),kOf(B),kOf(C),kOf(D),[1,0,1],1)}}
  // the kerb: red and white blocks; the grass; a low wall of light at the nose
  for(let i=0;i<40;i++){const a=i*TAU/40,b=(i+1)*TAU/40,col=i%2?[.95,.93,.88]:[.75,.08,.06];
   q(P(a,R,.28),P(b,R,.28),P(b,R,.06),P(a,R,.06),col,5,[0,0,1,.3]);q(P(a,R-.35,.3),P(b,R-.35,.3),P(b,R,.28),P(a,R,.28),mul(col,1.1),5,[0,0,1,.3]);
   q(P(a,0,.32),P(b,0,.32),P(b,R-.35,.3),P(a,R-.35,.3),[.07,.13,.06],5,[0,0,R,1])}
  // a lamp in the middle, tall, so the island is seen from the bridge
  const o=P(0,0,0);post(o,add(o,[0,0,8.4]),.13,STEEL,8,.09);post(add(o,[0,0,8.2]),add(o,[0,0,8.9]),.34,[1.5,1.2,.75],8,.3,7);
  glow(add(o,[0,0,8.55]),WARM,4.2,900);lamp(add(o,[0,0,8]),[1,.72,.42],2.4,24);
  // round the outside: the ways in and out keep their kerbs; behind the way round, big chevrons pointing the way (anticlockwise: to the left)
  const inA=atan2(...sub(at(LN.a-2),c).slice(0,2)),outA=atan2(...sub(at(LN.b+2),c).slice(0,2));
  for(let s=LN.a+12;s<LN.b-10;s+=7.5){const p=at(s,2.7+2.4),h=heading(s),F=frameAt([p[0],p[1],z],h+PI/2);   // facing the way in to the bend: towards the car
   post(F(0,.1,0),F(0,.1,1.0),.05,ASH,5);box(F,-.62,0,.95,.62,.06,2.2,[1,1,1],6,tileUV(6,0))}
  // the nose of the island, facing the way up: three chevrons to the right (keep right of it), and ONE WAY to the left round it on its sides
  {const a=atan2(...sub(at(LN.a-30),c).slice(0,2)),p=P(a,R-.6,0),F=frameAt(p,a+PI);post(F(-1,0,0),F(-1,0,1.2),.06,ASH,5);post(F(1,0,0),F(1,0,1.2),.06,ASH,5);
   box(F,-1.25,-.05,1.0,1.25,.05,2.25,[1,1,1],6,[0,13/14,.5,1-1e-3])}
  for(const k of [.33,.66]){const s=mix(LN.a,LN.b,k),p=at(s,-2.7-1.1),h=heading(s),F=frameAt([p[0],p[1],z],h-PI/2);post(F(0,0,0),F(0,0,1.1),.05,ASH,5);box(F,-1.1,-.05,1.05,1.1,.05,1.8,[1,1,1],6,[.5,13/14,1,1-1e-3])}
  // white arrows along the way round and on the way up to it
  const arrow=(s,x=0,L=4.2)=>{const a=at(s,x,0),b=at(s+L,x,0),h=heading(s+L/2),r=[cos(h),-sin(h)],f=[sin(h),cos(h)],m=(p,u,v)=>[p[0]+r[0]*u+f[0]*v,p[1]+r[1]*u+f[1]*v,z+.1];void a;void b;
   const p=at(s,x);q(m(p,-.16,0),m(p,.16,0),m(p,.16,L*.62),m(p,-.16,L*.62),[.86,.86,.82],5);q(m(p,-.62,L*.6),m(p,.62,L*.6),m(p,.02,L),m(p,-.02,L),[.86,.86,.82],5)};
  for(let s=LN.a+4;s<LN.b-4;s+=9)arrow(s);
 });
 // the board before it, on the right of the way out where the bridge reaches land: ROUNDABOUT, back to downtown
 KU=1;group({from:4500,to:5700,far:700},()=>{for(const ku of [4905,4868]){const p=kAt(ku,-8.6),F=frameAt(p,kHeading(ku)+PI);
  post(F(-1.3,0,0),F(-1.3,0,3.3),.08,STEEL,6);post(F(1.3,0,0),F(1.3,0,3.3),.08,STEEL,6);box(F,-1.9,-.06,1.9,1.9,.04,3.6,[1,1,1],6,rowUV(12));lamp(F(0,-1.2,3.9),[.8,.85,.9],.5,6)}});
}
// a world point to Keep Up's metres (s along, x across), from a guess
function kProject(p,s){for(let i=0;i<4;i++){const o=kAt(s),h=kHeading(s);s+=(p[0]-o[0])*sin(h)+(p[1]-o[1])*cos(h)}const o=kAt(s),h=kHeading(s);return {s,x:(p[0]-o[0])*cos(h)-(p[1]-o[1])*sin(h)}}

// ----- the sign sheet: Keep Up's (../keep-up/pass.js signs()), with the two rows only the pass used (12, 13) painted for this road -----
function signs(){
 const img=document.createElement('canvas');img.width=1024;img.height=3192;const g=img.getContext('2d'),H=228;
 const panel=(j,a,b,c='#0e5349')=>{const y=j*H;g.fillStyle=c;g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.fillStyle='#fffceb';g.textAlign='center';g.font='bold 84px Arial';g.fillText(a,512,y+104,950);g.font='bold 52px Arial';g.fillText(b,512,y+188,950)};
 panel(0,'Port Aurelia   9','SOUTH   ↓');panel(1,'Blackwood Pass','SUMMIT TO BAY   ·   STEEP GRADE');panel(2,'Lantern Point','VISTA   ↖');panel(3,'Mountain Tunnels','TURN ON HEADLIGHTS');panel(4,'Ascension Bridge','↓          DOWNTOWN          ↓');panel(5,'Downtown   ·   Meridian St','EXIT ONLY   ↘');
 const tile=(i,j,f)=>{g.save();g.translate(j*H,i*H);f();g.restore()};
 for(const j of [0,1])tile(6,j,()=>{g.fillStyle='#ffad17';g.fillRect(0,0,H,H);g.strokeStyle='#171819';g.lineWidth=43;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(150),14);g.lineTo(m(62),114);g.lineTo(m(150),214);g.stroke()});
 tile(6,2,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.save();g.translate(114,114);g.rotate(-PI/4);g.strokeStyle='#15161a';g.lineWidth=15;g.beginPath();g.moveTo(34,52);g.lineTo(34,-12);g.arc(4,-12,30,0,-PI,true);g.lineTo(-26,26);g.stroke();g.beginPath();g.fillStyle='#15161a';g.moveTo(-50,18);g.lineTo(-2,18);g.lineTo(-26,56);g.fill();g.restore()});
 tile(6,3,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.strokeStyle='#15161a';g.lineWidth=8;g.strokeRect(10,10,H-20,H-20);g.fillStyle='#15161a';g.textAlign='center';g.font='bold 120px Arial';g.fillText('20',114,130);g.font='bold 48px Arial';g.fillText('MPH',114,194)});
 const stone=(i,a,b)=>{const y=i*H;g.fillStyle='#8d867a';g.fillRect(0,y,1024,H);g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#3a3632';g.textAlign='center';g.font='bold 92px Georgia';g.fillText(a,512,y+112,930);g.font='bold 46px Georgia';g.fillText(b,512,y+184)};
 stone(7,'BLACKWOOD  TUNNEL','—   1936   —');stone(10,'HARBOR  TUNNEL','—   1936   —');
 {const y=8*H;g.fillStyle='#131a17';g.fillRect(0,y,1024,H);g.strokeStyle='#c79a52';g.lineWidth=5;g.strokeRect(16,y+16,992,H-32);g.fillStyle='#e7bd74';g.font='bold 92px Georgia';g.fillText('REDWOOD  ACADEMY',512,y+110,940);g.font='44px Georgia';g.fillText('FOUNDED  MDCCCLXXXVII',512,y+178)}
 {const y=9*H;g.fillStyle='#3b2a1c';g.fillRect(0,y,1024,H);g.strokeStyle='#e8dcb9';g.lineWidth=6;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#f3e8c8';g.font='bold 88px Georgia';g.fillText('Lantern Point',512,y+108);g.font='44px Georgia';g.fillText('ELEV  1 940  FT',512,y+178)}
 {const y=11*H;g.fillStyle='#ece9de';g.fillRect(0,y,1024,H);for(let i=0;i<64;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#f4f1e6':'#15161a';g.fillRect(i*16,y+j*16,16,16)}}
 // row 12: the board before the island. A green board: Ascension Head, then the roundabout drawn (a ring, the way in from below, the way back out), BACK TO DOWNTOWN
 {const y=12*H;g.fillStyle='#0e5349';g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.fillStyle='#fffceb';g.textAlign='left';
  g.font='bold 66px Arial';g.fillText('Ascension Head',250,y+94,740);g.font='bold 46px Arial';g.fillText('ROUNDABOUT  ·  BACK TO PORT AURELIA',250,y+170,740);
  g.save();g.translate(124,y+116);g.strokeStyle='#fffceb';g.lineWidth=16;g.beginPath();g.arc(0,-14,40,0,TAU);g.stroke();g.lineWidth=14;g.beginPath();g.moveTo(14,100);g.lineTo(14,24);g.stroke();g.beginPath();g.moveTo(-14,24);g.lineTo(-14,100);g.stroke();
  g.fillStyle='#fffceb';g.beginPath();g.moveTo(-14,104);g.lineTo(-36,74);g.lineTo(8,74);g.closePath();g.fill();
  g.beginPath();g.moveTo(-40,-14);g.lineTo(-60,-38);g.lineTo(-20,-38);g.closePath();g.fill();g.restore()}
 // row 13: left half, on the island's nose: three chevrons, keep right of it. Right half, on its sides: ONE WAY, arrow to the right (the way round, seen from the car)
 {const y=13*H,Y='#ffb21d',B='#15161a';g.fillStyle=Y;g.fillRect(0,y,512,H);g.strokeStyle=B;g.lineWidth=10;g.strokeRect(8,y+8,496,H-16);g.lineWidth=34;g.lineJoin='miter';
  for(const cx of [130,256,382]){g.beginPath();g.moveTo(cx-34,y+30);g.lineTo(cx+34,y+114);g.lineTo(cx-34,y+198);g.stroke()}
  g.fillStyle=B;g.fillRect(512,y,512,H);g.fillStyle='#f4f4ee';g.fillRect(522,y+12,492,H-24);g.fillStyle=B;g.fillRect(534,y+24,468,H-48);
  g.fillStyle='#f4f4ee';g.beginPath();g.moveTo(1002,y+114);g.lineTo(898,y+52);g.lineTo(898,y+86);g.lineTo(568,y+86);g.lineTo(568,y+142);g.lineTo(898,y+142);g.lineTo(898,y+176);g.closePath();g.fill();
  g.fillStyle=B;g.textAlign='center';g.font='bold 46px Arial';g.fillText('ONE  WAY',728,y+130,300)}
 texture('signs',img,false)
}
