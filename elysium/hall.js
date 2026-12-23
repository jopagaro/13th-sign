// ---------- building the place ----------
const pol=(r,a,z=0)=>[RC[0]+r*cos(a),RC[1]+r*sin(a),z];
const angOf=(x,y)=>{let a=atan2(y-RC[1],x-RC[0]);if(a<0)a+=2*PI;return a};
const radOf=(x,y)=>hypot(x-RC[0],y-RC[1]);
// is angle a (0..2PI) inside the arc a0..a1, which may run through 0
const inArc=(a,a0,a1)=>{a=((a%(2*PI))+2*PI)%(2*PI);a0=((a0%(2*PI))+2*PI)%(2*PI);a1=((a1%(2*PI))+2*PI)%(2*PI);return a0<=a1?a>=a0&&a<=a1:a>=a0||a<=a1};
const arcT=(a,a0,a1)=>{const span=((a1-a0)%(2*PI)+2*PI)%(2*PI),d=((a-a0)%(2*PI)+2*PI)%(2*PI);return d/span};
// what a piece of furniture does to the floor: blocks the player (with a margin for his width)
function solid(x0,y0,x1,y1){const c=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>tp([p[0],p[1],0])),X=c.map(p=>p[0]),Y=c.map(p=>p[1]);BOXES.push([min(...X)-.2,min(...Y)-.2,max(...X)+.2,max(...Y)+.2])}
// a polar patch of floor or wall: annulus sector at height z (floor) between radii and angles, in segments
function annul(r0,r1,a0,a1,z,m,seg){const n=seg||max(4,Math.ceil(abs(a1-a0)/(3*D2R)));grid(n,1,(u,v)=>{const a=mix(a0,a1,u),r=mix(r0,r1,v);return [...pol(r,a,z),0,0,1]},m)}
function cyl(r,a0,a1,z0,z1,m,inward=1,seg){const n=seg||max(4,Math.ceil(abs(a1-a0)/(2.5*D2R)));grid(n,1,(u,v)=>{const a=mix(a0,a1,u);return [...pol(r,a,mix(z0,z1,v)),-cos(a)*inward,-sin(a)*inward,0]},m)}

// ================= THE STREET (zone 0) =================
zone(OUT);
const ZR_=-.15,K0=-4.3,K1=-14.0,F1=-17.5;
into(GF[OUT],()=>{
 pz(0,-40,K0,40,0,PAVE);                                   // the pavement on the club's side
 pz(ZR_,-40,K1,40,K0,ASP);                                 // the road
 pz(0,-40,F1,40,K1,PAVE)});                                // the far pavement
quad([-40,K0,ZR_],[40,K0,ZR_],[40,K0,0],[-40,K0,0],KERB);quad([40,K1,ZR_],[-40,K1,ZR_],[-40,K1,0],[40,K1,0],KERB);
bx(-40,K0,-.002,40,K0+.22,.004,KERB,0);bx(-40,K1-.22,-.002,40,K1,.004,KERB,0);
// the club's front: pale stone, a doorway 3 m wide and 3.2 high with the curtain in it, a white canopy out to the kerb on two thin poles
const DW=1.5,DH=3.2;
py(0,-1,-60,-DW,0,11,FAC);py(0,-1,DW,60,0,11,FAC);py(0,-1,-DW,DW,DH,11,FAC);
bx(-60,-.06,0,60,0,.12,FAC,0);
// white fins up the front, close together near the door and further apart away from it
for(let i=1;i<14;i++)for(const s of [-1,1]){const x=s*(2.3+i*1.25+i*i*.04);bx(x-.07,-.22,.12,x+.07,0,9.6,WLQ,0)}                             // a plinth
bx(-2.05,-4.05,3.05,2.05,0,3.18,WLQ,0);                    // the canopy
for(const s of [-1,1]){tube([[s*1.95,-3.92,0],[s*1.95,-3.92,3.05]],.035,SILV,{sides:8});lathe(s*1.95,-3.92,[[0,0],[.08,0],[.08,.02],[0,.02]],SILV,{seg:10})}
// under the canopy: a row of small lights, and a pale runner from the kerb to the curtain
for(const y of [-.8,-2.0,-3.2])for(const s of [-1,1]){const x=s*1.1;lathe(x,y,[[0,3.045],[.05,3.045]],LIT,{seg:8});glow([x,y,3.03],.14,WARM)}
for(const y of [-1.0,-3.0])downs.push([0,y,3.0,2.4,OUT]);
pz(.006,-.7,K0+.05,.7,0,CER,[10,.1,10,.1]);
// a strip of light along the top of the front, and the name's place: a white disc over the canopy (no words)
bx(-60,-.1,10.2,60,0,10.32,COVE,0);
// the valet's stand, at the kerb east of the canopy
bx(3.15,-3.7,0,3.65,-3.35,1.05,WLQ,0);bx(3.1,-3.75,1.05,3.7,-3.3,1.1,SILV,0);solid(3.15,-3.7,3.65,-3.35);
// street lamps on both pavements, sodium-warm, and the city across the road: dark fronts with lit windows, the sky above them
function standard(x,y){C_(x,y,0,4.6,.06,.045,SILV);tube([[x,y,4.6],[x,y+(y<-10?.9:-.9),4.85]],.04,SILV,{sides:6});const hy=y+(y<-10?.9:-.9);bx(x-.18,hy-.12,4.72,x+.18,hy+.12,4.82,SILV,0);bx(x-.15,hy-.09,4.69,x+.15,hy+.09,4.72,LIT,0);
 lamp([x,hy,4.55],4.2,SODIUM,{p:[x,hy,4.62],r:.9},0,20)}
const C_=(x,y,z0,z1,r0,r1,m)=>lathe(x,y,[[r0,z0],[r1,z1]],m,{seg:8});
for(const x of [-13,4.5,11.5,-34])standard(x,K0+.35);for(const x of [-24,2,26])standard(x,K1-.35);
// the fronts across the road: Beaumont Street's houses opposite (../beaumont/street.js), pale stone, tall floors, iron balconies, lit windows,
// slate mansards, in this street's frame. Stone is material FST (u: how light, v: which stone), windows WIN (u: how bright, v: warm or pale; 0 dark glass)
{const STONES=6;let sd_=1313;const rn=()=>(sd_=sd_*16807%2147483647)/2147483647,y=F1;
 const W=(a,b,z0,z1,t,k=1)=>quad([b,y,z0],[a,y,z0],[a,y,z1],[b,y,z1],FST,[k,t,k,t]),Bx=(x0,y0,z0,x1,y1,z1,t,k=1)=>box(x0,y0,z0,x1,y1,z1,FST,[k,t,k,t]);
 const front=(u0,u1,seed,tint)=>{sd_=seed;const n=max(3,Math.round((u1-u0)/3.2)),bw=(u1-u0)/n,g=4.4+rn()*.5,fh=[3.6+rn()*.3,3.3,3.0],zf=[0,g];for(const h of fh)zf.push(zf[zf.length-1]+h);const zc=zf[zf.length-1];
  for(let f=0;f<zf.length-1;f++){const z0=zf[f],z1=zf[f+1],gr=f===0,kk=gr?.86:1;
   for(let i=0;i<n;i++){const m=u0+bw*(i+.5),w=gr?1.4:1.2,door=gr&&i===(seed%n),a=m-w/2,b=m+w/2,wz0=door?z0:z0+(gr?1.0:.55),wz1=z1-(gr?.9:.7),lit=rn()<(gr?.55:.45),warm=rn()<.75,br=.45+.4*rn();
    W(u0+bw*i,a,z0,z1,tint,kk);W(b,u0+bw*(i+1),z0,z1,tint,kk);W(a,b,wz1,z1,tint,kk);if(wz0>z0)W(a,b,z0,wz0,tint,kk);
    quad([b,y-.2,wz0],[a,y-.2,wz0],[a,y-.2,wz1],[b,y-.2,wz1],door?FST:WIN,door?[.12,6,.12,6]:lit?[br,warm?1:.5,br,warm?1:.5]:[0,0,0,0]);
    for(const s_ of [a,b])quad([s_,y,wz0],[s_,y-.2,wz0],[s_,y-.2,wz1],[s_,y,wz1],FST,[.6,tint,.6,tint]);quad([a,y,wz1],[b,y,wz1],[b,y-.2,wz1],[a,y-.2,wz1],FST,[.5,tint,.5,tint]);quad([a,y-.2,wz0],[b,y-.2,wz0],[b,y,wz0],[a,y,wz0],FST,[.8,tint,.8,tint]);
    if(!door){for(let z=wz0+(wz1-wz0)/3;z<wz1-.1;z+=(wz1-wz0)/3)Bx(a,y-.15,z-.02,b,y-.18,z+.02,tint,.35);Bx(m-.02,y-.15,wz0,m+.02,y-.18,wz1,tint,.35)}
    Bx(a-.1,y+.1,wz1,b+.1,y,wz1+.16,tint,1.08);
    if(f===1||f===2&&i%2===0){const bz=z0+.02;Bx(a-.15,y+.6,bz,b+.15,y,bz+.12,tint,.9);Bx(a-.15,y+.6,bz+.95,b+.15,y+.56,bz+1.0,6,1);for(let u=a-.15;u<=b+.16;u+=.13)Bx(u-.01,y+.59,bz+.12,u+.01,y+.57,bz+.95,6,1)}}
   Bx(u0,y+.14,z1-.2,u1,y,z1,tint,1.08)}
  Bx(u0,y+.55,zc-.1,u1,y,zc+.15,tint,1.12);quad([u1,y+.1,zc+.15],[u0,y+.1,zc+.15],[u0,y-1.6,zc+3.2],[u1,y-1.6,zc+3.2],FST,[1,7,1,7]);
  for(let i=0;i<n;i++){const m=u0+bw*(i+.5),lit=rn()<.35;quad([m+.45,y-.55,zc+1.2],[m-.45,y-.55,zc+1.2],[m-.45,y-.55,zc+2.3],[m+.45,y-.55,zc+2.3],WIN,lit?[.8,1,.8,1]:[0,0,0,0])}};
 let u=-62,i=0;for(const w of [22,20,21,24,19,23])front(u,u+w,31+i*7,i++%STONES),u+=w;
 for(const x of [-40,-20,1,25,44])quad([x,F1,0],[x,F1-.12,0],[x,F1-.12,15],[x,F1,15],FST,[.7,2,.7,2]);
 for(const x of [-15,-3,13])lamp([x,F1+1.4,2.6],1.7,[1,.66,.34],null,0,11)}
// a key light that the talking camera puts on whoever is speaking out here (story.js moves it; off otherwise)
const TALKKEY=lamps.length;lamp([2,-3,2.2],10,[1,.93,.84],null,0,3.2,{tk:1});   // (its strength is put on each frame; the 10 keeps it among the street's lamps)
quad([-80,-70,-1],[80,-70,-1],[80,-70,70],[-80,-70,70],SKYN);for(const s of [-1,1])quad([s*42,-70,-1],[s*42,0,-1],[s*42,0,40],[s*42,-70,40],SKYN);
quad([-40,F1,24],[40,F1,24],[40,-70,60],[-40,-70,60],SKYN);
lamp([0,-1.0,2.4],1.3,WARM,null,0,6);lamp([0,-3.3,3.0],2.0,WARM,null,0,10);   // the canopy's front edge, out across the kerb
for(const s of [-1,1])lamp([s*4.2,-1.6,5.4],2.0,[1,.9,.78],null,0,10);   // the front washed with light from the canopy's sides
lamp([0,-.3,1.4],.9,[1,.92,.84],null,0,4.5);   // under the canopy; the light through the curtain

// ================= THE CLUB (zone 1) =================
zone(CLUB);
// ----- the passage: white cloth walls, a low white ceiling, the curtain at its street end -----
into(GF[CLUB],()=>pz(0,-DW,0,DW,2.5,WFL));
for(const s of [-1,1])px(s*DW,-s,0,2.5,0,DH,CLOTH);pz(DH,-DW,2.5,DW,0,WLQ);
// the curtain: two long white halves with a slit between them where people go through; folds in the cloth (the shader), hems on the floor
const CURT={gap:.45};
for(const s of [-1,1]){grid(18,1,(u,v)=>{const x=s*mix(CURT.gap,DW,u),y=.32+.045*sin(u*PI*9)*(1-.3*v),z=mix(0,DH,v);return [x,y,z,0,-1,0]},CLOTH)}
bx(-DW,.25,DH-.06,DW,.4,DH,SILV,0);
// ----- the floor: white stone round the pool, the pool itself (water flush with the floor), the channel under the stairs -----
into(GF[CLUB],()=>{
 annul(0,PR,0,2*PI,0,WAT,72);
 annul(PR,PR+.12,0,2*PI,0,WLQ,72);
 const A0=CH0,A1=CH1+2*PI;   // the channel runs through 0 degrees
 annul(PR+.12,CHR,0,2*PI,0,WFL,96);
 for(const [a,b] of [[CH1,CH0]])annul(CHR,RR,a,b,0,WFL);
 annul(CHR+.1,RR,CH0,A1,0,WAT,40);annul(CHR,CHR+.1,CH0,A1,0,WLQ,40)});
// the bottom of the passage meets the room: a white threshold
// ----- the wall: white cloth all round, with openings for the passage, the aquarium and the landing's door -----
const PASS0=(270-9.2)*D2R,PASS1=(270+9.2)*D2R,AQ0=158*D2R,AQ1=214*D2R,DOOR0=46*D2R,DOOR1=53*D2R;
cyl(RR,PASS1,AQ0+2*PI,0,WALLH,CLOTH);       // from the passage east round by north to the aquarium
cyl(RR,AQ1,PASS0,0,WALLH,CLOTH);
// over the passage's mouth, the wall carries on above the opening
cyl(RR,PASS0,PASS1,DH,WALLH,CLOTH);
// the aquarium: blue water behind glass in a white frame, from knee height to well above the head
cyl(RR-.01,AQ0,AQ1,0,.55,WLQ);cyl(RR-.01,AQ0,AQ1,3.55,WALLH,CLOTH);cyl(RR+.02,AQ0,AQ1,.55,3.55,AQ,1,40);
for(let i=0;i<=8;i++){const a=mix(AQ0,AQ1,i/8);place(...pol(RR-.03,a).slice(0,2),-(a+PI/2)+PI,()=>bx(-.025,-.03,.55,.025,.03,3.55,WLQ,0))}
annul(RR-.25,RR,AQ0,AQ1,.55,WLQ,30);
// a cove of light where the wall meets the dome: a white lip, and the hidden strip under it that lights the dome
annul(RR-.35,RR,0,2*PI,WALLH,WLQ,96);cyl(RR-.35,0,2*PI,WALLH-.12,WALLH,WLQ,-1,96);cyl(RR-.02,0,2*PI,WALLH+.02,WALLH+.12,COVE,1,96);
// ----- the dome, and the stars projected on it -----
grid(96,16,(u,v)=>{const a=u*2*PI,r=RR*(1-v*v*.999),z=domeZ(r),n=norm([-(r)*cos(a),-(r)*sin(a),-(z-DCZ)]);return [...pol(r,a,z),...n]},DOME);
// ----- the stairs: twenty white treads out of the wall with nothing under them but the channel; a landing; a door -----
const stepA=i=>mix(ST0,ST1+2*PI,i/STN),stepZ=i=>STZ*(i+1)/STN;
for(let i=0;i<STN;i++){const a0=stepA(i),a1=stepA(i+1)+.004,z=stepZ(i);
 annul(STR0,STR1,a0,a1,z,WLQ,3);annul(STR0,STR1,a0,a1,z-.075,WLQ,3);
 cyl(STR0,a0,a1,z-.075,z,WLQ,-1,3);grid(1,1,(u,v)=>[...pol(mix(STR0,STR1,u),a0,mix(z-.075,z,v)),-sin(a0),cos(a0),0],WLQ);grid(1,1,(u,v)=>[...pol(mix(STR0,STR1,u),a1,mix(z,z-.075,v)),sin(a1),-cos(a1),0],WLQ)}
annul(STR0,RR,ST1,LND1,STZ,WLQ,8);annul(STR0,RR,ST1,LND1,STZ-.16,WLQ,8);cyl(STR0,ST1,LND1,STZ-.16,STZ,WLQ,-1,8);
// a thin glass rail along the landing's edge
for(let i=0;i<=6;i++)tube([pol(STR0+.04,mix(ST1+.03,LND1-.01,i/6),STZ),pol(STR0+.04,mix(ST1+.03,LND1-.01,i/6),STZ+1.0)],.012,SILV,{sides:6});for(const a of [])tube([pol(STR0+.02,a,STZ),pol(STR0+.02,a,STZ+1.0)],.012,SILV,{sides:6});
grid(8,1,(u,v)=>{const a=mix(ST1+.02,LND1,u);return [...pol(STR0+.02,a,STZ+1.0+.012*v),0,0,1]},SILV);
cyl(RR-.02,DOOR0,DOOR1,STZ,STZ+2.3,DOOR,1,6);
// ----- the bar, south-east: a curved white counter lit from underneath, a back bar of glowing shelves -----
const BAR0=289*D2R,BAR1=326*D2R,BARR=8.0;
cyl(BARR,BAR0,BAR1,.08,1.08,WLQ,1,20);cyl(BARR-.02,BAR0,BAR1,0,.08,COVE,1,20);annul(BARR-.1,BARR+.55,BAR0,BAR1,1.08,WLQ,20);annul(BARR-.1,BARR+.55,BAR0,BAR1,1.12,WLQ,20);cyl(BARR-.1,BAR0,BAR1,1.08,1.12,WLQ,1,20);
for(const z of [1.35,1.8,2.25]){annul(RR-.32,RR-.02,BAR0+.02,BAR1-.02,z,WLQ,20);annul(RR-.32,RR-.02,BAR0+.02,BAR1-.02,z-.03,COVE,20)}
for(let i=0;i<26;i++){const a=mix(BAR0+.04,BAR1-.04,rnd()),z=[1.35,1.8,2.25][i%3],p=pol(RR-.18,a,z);lathe(p[0],p[1],[[0,z],[.035,z],[.035,z+.18],[.012,z+.24],[.012,z+.3],[0,z+.3]],CRY,{seg:8,u:rnd()})}
for(let i=0;i<4;i++){const a=mix(BAR0,BAR1,(i+.5)/4);downs.push([...pol(BARR+.2,a,WALLH-.1),1.5,CLUB])}
// ----- the ring of thirteen white chairs round the pool, facing the water -----
// The order round is the order of the twelve's birthdays from the spring (Aria) to the end of winter (Marina): nobody tells them where to sit.
// The thirteenth chair, between Scarlett and Alexander, has the coats on it. Eli stands in the gap between Marina and Aria, at the south.
const RINGA0=(270+180/13)*D2R,ringA=i=>RINGA0+i*2*PI/13;
const RINGWHO=['aria','grant','gemma','coralie','leonardo','vera','bianca','scarlett',null,'alexander','conrad','naomi','marina'];
const SEATS=[],seatOf={};
function whiteChair(){                    // a white tulip chair: a round foot, a stem, a shell with arms
 lathe(0,0,[[0,0],[.26,0],[.25,.025],[.05,.06],[.035,.1],[.035,.3],[.07,.36],[0,.36]],WLQ,{seg:20,smooth:1});
 blob(0,0,.405,.27,.25,.055,WLQ,{e1:.5,e2:.6,nu:20,nv:8});blob(0,-.02,.43,.24,.22,.03,WLQ,{e1:.4,e2:.6,u:0,nu:18,nv:6});
 grid(16,6,(u,v)=>{const a=PI*(1.12+.76*u),r=.265-.02*v,z=.42+.42*v*(1-.35*abs(u-.5)*2*0),x=cos(a)*r,y=sin(a)*r*.95;return [x,y,z,-cos(a),-sin(a),0]},WLQ);
 grid(16,6,(u,v)=>{const a=PI*(1.12+.76*u),r=.285+.0*v,z=.42+.42*v,x=cos(a)*r,y=sin(a)*r*.95;return [x,y,z,cos(a),sin(a),0]},WLQ);
 grid(16,1,(u,v)=>{const a=PI*(1.12+.76*u),r=mix(.265,.285,v);return [cos(a)*r,sin(a)*r*.95,.84,0,0,1]},WLQ)}
for(let i=0;i<13;i++){const a=ringA(i),p=pol(RING,a),h=atan2(RC[0]-p[0],RC[1]-p[1]);place(p[0],p[1],-h,()=>{whiteChair();solid(-.3,-.3,.3,.3)});
 const q={x:p[0]+sin(h)*.2,y:p[1]+cos(h)*.2,z:0,h,ring:i};SEATS.push(q);if(RINGWHO[i])seatOf[RINGWHO[i]]=q}
// where Eli stands for the cake: in the gap between Marina's chair and Aria's
const ELISPOT=(()=>{const a=(ringA(12)+ringA(13))/2,p=pol(RING+.05,a);return {x:p[0],y:p[1],h:atan2(RC[0]-p[0],RC[1]-p[1])}})();
// the coats on the thirteenth chair: dark wool heaped on the seat and over the back
let COATSOFF=false;const COATS=xr(CLUB,()=>!COATSOFF,()=>{const p=pol(RING,ringA(8)),h=atan2(RC[0]-p[0],RC[1]-p[1]);place(p[0],p[1],-h,()=>{
 blob(-.04,-.03,.52,.25,.2,.09,CER,{e1:.55,e2:.7,u:1,v:.08,rz:.3});blob(.06,.02,.6,.22,.18,.08,CER,{e1:.6,e2:.7,u:9,v:.08,rz:-.4});blob(0,-.18,.72,.24,.06,.2,CER,{e1:.6,e2:.6,u:7,v:.06,rx:.2});
 blob(-.08,.08,.67,.18,.15,.06,CER,{e1:.6,e2:.7,u:2,v:.1,rz:1.1});blob(.18,.12,.4,.06,.1,.25,CER,{e1:.7,e2:.7,u:1,v:.08,rx:-.3,ry:.4})})});
// Bianca's low white table in front of her chair, a vase of white flowers on it; the cake comes to it
const BTAB=(()=>{const p=pol(RING-.6,ringA(6));return {x:p[0],y:p[1]}})();
place(BTAB.x,BTAB.y,0,()=>{lathe(0,0,[[0,0],[.12,0],[.06,.04],[.05,.34],[.2,.36],[.22,.4],[0,.4]],WLQ,{seg:20})});
const CAKEX=xr(CLUB,()=>CAKE>=1,()=>place(BTAB.x,BTAB.y,0,()=>{lathe(0,0,[[0,.4],[.17,.4],[.17,.52],[.11,.52],[.11,.61],[0,.61]],CER,{seg:24,u:3,v:.3});
 for(let i=0;i<9;i++){const a=i/9*2*PI;lathe(cos(a)*.13,sin(a)*.13,[[.004,.52],[.004,.58],[0,.58]],CER,{seg:4,u:0,v:.2});blob(cos(a)*.13,sin(a)*.13,.595,.005,.005,.013,FLAME,{nu:5,nv:3})}}));
const CAKEGLOW=()=>CAKE===1;glow([BTAB.x,BTAB.y,.62],.32,CANDLE,CAKEGLOW);
// candles floating in the pool, lit when the lights go down
const FLOATS=[];for(let i=0;i<22;i++){const a=rnd()*2*PI,r=.4+sqrt(rnd())*(PR-.6);FLOATS.push(pol(r,a,0))}
const CANDLES=xr(CLUB,()=>CAKE>=1,()=>{for(const p of FLOATS){lathe(p[0],p[1],[[0,.005],[.035,.005],[.035,.04],[0,.04]],CER,{seg:8,u:10,v:.2});blob(p[0],p[1],.062,.006,.006,.016,FLAME,{nu:5,nv:3})}});
for(const p of FLOATS){const out=.3+.7*rnd();glows.push({p:[p[0],p[1],.07],get r(){return .12*(1-.5*LIGHT.burn)},c:CANDLE,on:()=>CAKE>=1&&LIGHT.burn<out})}   // they burn down through the hour after the cake, and go out one by one
// ----- the furniture round the wall: Sebastian and Grant's sofa (south-west), two more sofas, low white tables, high tables -----
const SOFAS=[];
function sofaAt(deg,r=8.6,s=1.05){const a=deg*D2R,p=pol(r,a),h=atan2(RC[0]-p[0],RC[1]-p[1]),it=props.put('sofa',p[0],p[1],0,h,{s,tint:[.95,.94,.92,3]});BOXES.push(...[]);const q=[0,1,2].map(i=>props.seat(it,i,3));SOFAS.push({deg,h,q});return q}
const SOFA_SG=sofaAt(236),SOFA_N=sofaAt(100),SOFA_NW=sofaAt(132);
function lowTable(deg,r){const p=pol(r,deg*D2R);place(p[0],p[1],0,()=>{lathe(0,0,[[0,0],[.36,0],[.36,.36],[.3,.38],[0,.38]],WLQ,{seg:24});solid(-.36,-.36,.36,.36)});return p}
lowTable(236,7.35);lowTable(100,7.35);lowTable(132,7.35);
function highTable(x,y){place(x,y,0,()=>{lathe(0,0,[[0,0],[.22,0],[.2,.03],[.03,.06],[.03,1.04],[.3,1.06],[.3,1.1],[0,1.1]],WLQ,{seg:18});solid(-.3,-.3,.3,.3)});
 const p=[x,y];place(x+.08,y-.05,0,()=>{lathe(0,0,[[0,1.1],[.03,1.1],[.004,1.108],[.004,1.18],[.04,1.21],[.045,1.23]],CRY,{seg:8,u:rnd()})});glow([x,y,1.2],.12,CANDLE);lathe(x-.1,y+.08,[[0,1.1],[.03,1.1],[.03,1.16],[0,1.16]],CRY,{seg:8,u:.5});return p}
const HT=[pol(6.2,200*D2R),pol(5.9,300*D2R),pol(6.0,72*D2R),pol(5.6,160*D2R),pol(6.4,30*D2R)].map(p=>highTable(p[0],p[1]));
// ----- the lights of the club -----
// downlights in the cove ring round the wall (soft cones straight down), cool light from the pool and from the aquarium, warm light round the ring
for(let i=0;i<10;i++){const a=i/10*2*PI+.2;downs.push([...pol(RR-.6,a,WALLH-.15),1.7,CLUB])}
const POOLL=[];for(let i=0;i<4;i++){const a=i/4*2*PI+.4;POOLL.push(lamps.length);lamp(pol(1.6,a,.35),1.15,WATERL,null,0,6.5,{pool:1})}
for(let i=0;i<3;i++){const a=mix(AQ0,AQ1,(i+.5)/3);lamp(pol(RR-.9,a,1.8),1.25,[.4,.7,1],null,0,6,{aq:1})}
for(let i=0;i<6;i++){const a=i/6*2*PI+.5;lamp(pol(5.2,a,3.2),1.1,WARM,null,0,8)}
lamp(pol(9.0,(BAR0+BAR1)/2,1.4),1.0,[1,.9,.78],null,0,5);
lamp(pol(8.8,20*D2R,2.6),.9,WARM,null,0,5);lamp(pol(8.8,48*D2R,STZ+1.4),.9,WARM,null,0,5);
lamp([0,1.3,2.6],1.0,WARM,null,0,5);
lamp([RC[0],RC[1]+.4,1.2],.0,CANDLE,null,0,4,{key:1,cake:1});           // the key light that throws people's shadows: the cake's candles (off until then)

// ---------- where the player may go ----------
const inStairA=a=>inArc(a,ST0-.02,LND1-.02);
function onStair(x,y,m=0){const r=radOf(x,y);return r>STR0+.2-m&&r<RR-.25+m&&inStairA(angOf(x,y))}
function stairZ(x,y){const a=angOf(x,y);if(!inArc(a,ST0,LND1))return 0;if(inArc(a,ST1,LND1))return STZ;const t=arcT(a,ST0,ST1+2*PI);return STZ*min(STN,floor(t*STN)+1)/STN}
function inA(x,y){if(y<0)return y>-12.2&&x>-26&&x<26&&!(abs(x)>DW&&y>-.35);if(y<2.6)return abs(x)<(y>.12&&y<.55?.3:DW-.25);const r=radOf(x,y),a=angOf(x,y);
 if(r<PR+.35)return false;if(r>RR-.4&&!(abs(x)<DW-.25&&y<3.4))return false;
 if(r>CHR-.3&&inArc(a,CH0,CH1))return onStair(x,y);
 if(inArc(a,BAR0-.03,BAR1+.03)&&r>BARR-.35)return false;
 return true}
function floorZ(x,y){if(y<0)return y<K0?ZR_:0;const r=radOf(x,y);if(r>STR0-.05)return stairZ(x,y);return 0}
// where the camera may be
function inC(x,y,z){if(z<2.3&&(props.blocks(x,y,z,.12)||z<1.05&&BOXES.some(b=>x>b[0]+.2&&x<b[2]-.2&&y>b[1]+.2&&y<b[3]-.2)))return false;
 if(y<0)return y>-13.5&&abs(x)<28&&z>ZR_+.2&&z<7&&!(y>-.25&&abs(x)>DW-.1);
 if(y<2.5)return abs(x)<(y>.18&&y<.48?.38:DW-.12)&&z>.2&&z<DH-.15;
 const r=radOf(x,y);if(r>RR-.2)return false;if(z<.15||z>domeZ(r)-.35)return false;
 if(r>STR0-.05&&inStairA(angOf(x,y))){const f=stairZ(x,y);if(z<f+.25&&z>f-.15)return false}
 return true}
const zoneOf=(x,y,z=0)=>y<-.02?OUT:CLUB;
