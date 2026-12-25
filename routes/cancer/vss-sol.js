// ---------- CANCER: the Solarium's car park (visual-sat-sun, 24 Dec 2026) ----------
// The deck was dressed on 23 Dec and road-props did its steps and wall; the car park in front of it was still eighty metres of bare asphalt with
// eight lines in the middle. A members' beach club's car park, October 2006: now
//   - the bays go the length of the seaward side, each with a timber wheel stop, and a second row of bays faces them along the road side
//   - between the road and the car park a granite kerb and a clipped box hedge, olive trees in it, the way in left open where the cars come in
//   - iron coach-lantern lamp posts along the hedge
//   - by the steps, the valet's podium under a striped umbrella, a key cabinet on a post, a little stand of club umbrellas
//   - a white flagpole with the club's burgee at the way in
//   - a raised bed of hydrangeas and an olive between the two rows of bays past the steps
// Nothing stands where the cars drive in (ARRIVE in story.js: in from the road at s -62 to -45, down the aisle at x -12 to -17 to the bays).
const VSSS={hedge:[-36,22],in:[-46,-36],way:[-17.4,-11.4],lamps:[-30,-14,2,18],valet:[4.6,-18.4],flag:[-38.5,-7.6],
 bays:[],stops:[],box:[]};
function vssSol(){
 if(typeof location==='object'&&/novss/.test(location.hash))return;   // #novss: the page as it was, for before-and-now pictures

 const {q,post,box,group}=K,P0=(s,x,z=0)=>at(s,x,z),GF=(s,x,a=0)=>K.frameAt(at(s,x,.01),heading(s)+a),WH=[.98,.97,.92],IRON2=[.06,.065,.07];
 group({far:600},()=>{
  // bay lines: the seaward row on past the old eight both ways (3.2 m), and a row facing it on the road side (x -8.6 to -13.4)
  for(let b=-37.8;b<21;b+=3.2){const old=b>-28.3&&b<-6.5;if(!old)q(P0(b,-20.3,.025),P0(b+.12,-20.3,.025),P0(b+.12,-25.4,.025),P0(b,-25.4,.025),WH,5,[0,0,1,1],[0,0,1]);
   if(b>-6.5||b<-28.3){const F=GF(b+1.66,-24.7,0);box(F,-.09,-.85,0,.09,.85,.13,[.66,.56,.44],11,.6);VSSS.box.push([b+1.66,-24.7,.95,.15])}}
  for(let b=-6.6;b<21;b+=3.2)q(P0(b,-8.9,.025),P0(b+.12,-8.9,.025),P0(b+.12,-13.6,.025),P0(b,-13.6,.025),WH,5,[0,0,1,1],[0,0,1]);
  for(let b=-6.6;b<17.9;b+=3.2){const F=GF(b+1.66,-9.4,0);box(F,-.09,-.85,0,.09,.85,.13,[.66,.56,.44],11,.6)}
  // the kerb and the hedge along the road side of the car park, open at the way in
  const [h0,h1]=VSSS.hedge,K0=[.70,.69,.66],BOXC=[.12,.19,.09];
  for(let s=h0;s<h1-.01;s+=2){const t=min(s+2,h1),F=GF(s,-6.9);box(F,-.35,0,0,.35,t-s,.16,K0,8,1);
   // the hedge: a clipped block, its faces broken up a little, a darker foot
   const hz=.85+.06*sin(s*1.3);box(F,-.3,.02,.16,.3,t-s-.02,.16+hz,mul(BOXC,.9+.15*hsh(s,4)),5,.4);
   for(let i=0;i<3;i++){const v=.3+i*.65,p=F(0,v,.16+hz*.55);shrub(p[0],p[1],p[2],.62,[.36,.50,.28],2,9)}}
  for(let s=h0+4;s<h1-2;s+=12){const p=P0(s,-6.9,.2);olive(p,2.4+.5*hsh(s,2));VSSS.box.push([s,-6.9,.35,.35])}
  for(const s of VSSS.lamps){const F=GF(s,-7.75);post(F(0,0,0),F(0,0,.35),.16,IRON2,8,.11,16);post(F(0,0,.35),F(0,0,3.0),.06,IRON2,8,.045,16);
   box(F,-.17,-.17,3.0,.17,.17,3.06,IRON2,16);for(const [u,v] of [[-.14,-.14],[.14,-.14],[.14,.14],[-.14,.14]])post(F(u,v,3.06),F(u*1.25,v*1.25,3.5),.012,IRON2,4,.012,16);
   box(F,-.12,-.12,3.08,.12,.12,3.45,[.92,.88,.74],7);post(F(0,0,3.5),F(0,0,3.72),.2,IRON2,8,.02,16);VSSS.box.push([s,-7.75,.25,.25])}
  // where no car drives (past the steps), a raised bed between the two rows of bays: a granite kerb, box at its ends, hydrangeas gone papery
  // for October, an olive in the middle
  {const s0=8,s1=20,x0=-14.6,x1=-19.0,F=GF(s0,x1);box(F,0,0,0,x0-x1,s1-s0,.32,[.72,.71,.68],8,1);box(F,.15,.15,.32,x0-x1-.15,s1-s0-.15,.36,[.24,.18,.12],21,1);
   for(const t of [.9,s1-s0-.9]){box(F,.3,t-.5,.36,x0-x1-.3,t+.5,1.0,[.12,.19,.09],5,.4);for(const u of [1.2,3.2]){const p=F(u,t,.75);shrub(p[0],p[1],p[2],.75,[.36,.50,.28],2,10)}}
   for(let i=0;i<5;i++){const t=2.3+i*1.85,p=P0(s0+t,(x0+x1)/2+(i%2?.9:-.9),.36);shrub(p[0],p[1],p[2],.75,[.40,.52,.34],2,12);for(let k=0;k<3;k++)hydrangea(add(p,[(hsh(i,k)-.5)*.7,(hsh(k,i)-.5)*.7,.55]),[[1.5,1.25,1.3],[1.05,1.25,1.5],[1.5,1.4,1.2]][(i+k)%3])}
   olive(P0((s0+s1)/2,(x0+x1)/2,.36),2.8);VSSS.box.push([(s0+s1)/2,(x0+x1)/2,(s1-s0)/2+.1,(x0-x1)/2+.1])}
  // the valet: a teak podium, a key cabinet on a post, a striped umbrella, a stand of club umbrellas
  {const [s,x]=VSSS.valet,F=GF(s,x,PI/2),T=[.62,.42,.26],BR=[1.05,.80,.36];
   box(F,-.4,-.28,0,.4,.28,1.05,T,11,.5);box(F,-.46,-.34,1.05,.46,.34,1.12,mul(T,1.1),11,.5);box(F,-.3,-.29,.55,.3,-.28,.75,BR,16);
   post(F(.9,0,0),F(.9,0,1.5),.04,IRON2,6,.04,16);box(F,.72,-.1,1.25,1.08,.08,1.75,mul(T,.9),11,.4);box(F,.75,-.11,1.28,1.05,-.1,1.72,[.10,.12,.18],5);
   const u=F(-.9,.4,0);post(u,add(u,[0,0,2.45]),.025,WH,6);for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,r=1.2;K.tri(add(u,[0,0,2.5]),add(u,[cos(a)*r,sin(a)*r,2.05]),add(u,[cos(b)*r,sin(b)*r,2.05]),[0,0],[1,0],[0,1],i%2?WH:[.16,.22,.42],5)}
   post(F(.2,.75,0),F(.2,.75,.55),.13,[.15,.2,.32],8,.13,16);for(let i=0;i<4;i++){const a=i*1.57,o=F(.2+cos(a)*.06,.75+sin(a)*.06,.1);post(o,add(o,[cos(a)*.03,sin(a)*.03,.85]),.03,i%2?WH:[.16,.22,.42],5,.012,5)}
   VSSS.box.push([s,x,.75,1.3])}
  // the flagpole and the club's burgee: navy, a white cross, a red star
  {const [s,x]=VSSS.flag,F=GF(s,x);post(F(0,0,0),F(0,0,.4),.3,[.86,.84,.80],8,.3,8);post(F(0,0,.4),F(0,0,8.6),.07,WH,8,.04,16);post(F(0,0,8.6),F(0,0,8.72),.08,[1.1,.85,.4],8,.02,16);
   const fl=(a,b,c,col)=>{K.tri(a,b,c,[0,0],[1,0],[0,1],col,5);K.tri(c,b,a,[0,0],[1,0],[0,1],col,5)},A_=F(0,.05,8.45),B_=F(0,.05,7.55),C_=F(0,1.9,8.0);
   fl(A_,B_,C_,[.10,.14,.34]);const m=(p,r,t)=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t,p[2]+(r[2]-p[2])*t];
   fl(m(A_,B_,.42),m(A_,B_,.58),m(m(A_,B_,.5),C_,.85),[1.2,1.18,1.12]);fl(F(0,.35,8.07),F(0,.35,7.93),F(0,.6,8.0),[1.1,.2,.16]);
   VSSS.box.push([s,x,.35,.35])}
 })}
