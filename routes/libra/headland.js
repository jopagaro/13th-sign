// ---------- LIBRA: Harbour Heights. Keep Up's headland (tunHeadland() in ../keep-up/tunnels.js) with the old quarter on it ----------
// On Friday night the left of the shelf was a narrow headland with an overlook and a path to its point. Here the land to the left (west) of
// the shelf is the old quarter: a level top above the bay, Beaumont Street running due west across it, the hill rising behind the street's
// south side, cliffs to the bay on the north and the west. The seaward cliffs on the right, the hill over the tunnel, the parapets, the lamps
// and the portal are Keep Up's. This file is loaded after ../keep-up/tunnels.js, so its tunHeadland() is the one buildTunnels() calls.
// World coordinates here: x east, y north, z up; Beaumont Street lies on y = QY.
const QY=atL(ML,4900)[1],QZ=heightL(ML,4900);
// where Keep Up's road crosses a line of constant y, between the portal and the bridge
const kuX=y=>{let a=4700,b=4900;for(let i=0;i<30;i++){const m=(a+b)/2;if(atK(m)[1]<y)a=m;else b=m}return atK(a)[0]};
const kuS=y=>{let a=4700,b=4900;for(let i=0;i<30;i++){const m=(a+b)/2;if(atK(m)[1]<y)a=m;else b=m}return a};
// the quarter's ground: level along the street, the cliff edge to the north and west, the hill to the south, the cut by the portal
function QL(x,y){
 const b=seaZ-6,n=(vn(x*.03,y*.03+4)-.5)*10+(vn(x*.11,y*.09)-.5)*4;
 // north and west edges of the land, then the cliff down to the bay
 const north=3604+n+6*sm(380,520,x),west=196+n*.8,cl=max((y-north)/26,(west-x)/26);
 const ky=clamp(y,3437,3600),rx=kuX(ky),d=rx-x;                 // metres west of Keep Up's road
 let z=QZ-.35+(vn(x*.05,y*.05)-.5)*.5*sm(14,40,abs(y-QY));
 // the hill behind the south side of the street, steepening towards the mountain; the rock cut beside the shelf by the portal
 // (by the portal the hill comes down to the road as Keep Up's cut did, and dies away along the shelf)
 const hill=(max(0,3508-y)*.85+max(0,3470-y)*.4+(vn(x*.04,y*.04+9)-.5)*7*sm(3508,3470,y))*sm(6,26,d);
 z+=hill;
 // under and beside Keep Up's road the ground is the road's own level
 if(abs(d)<12&&y>3430&&y<3610){const rz=atK(kuS(ky))[2]-.35;z=mix(rz,z,sm(9,12,abs(d)))}
 z=mix(z,b,sm(0,1,cl));return z}
function quarterLand(){
 const W=(u,v,z)=>[u,v,z],xs=[],ys=[];
 for(let x=150;x<548;x+=x<200||x>520?10:6)xs.push(x);for(let y=3380;y<3660;y+=y<3480||y>3610?8:5)ys.push(y);
 const opt={lit:1,rough:.6,tint:[1.75,1.75,1.75],gain:z=>1.25,chunk:16};
 // east of Keep Up's road it is the seaward cliff's (HR) and the hill's (HT): leave those cells out
 K.group({from:4540,to:5500,far:1300,bay:1},()=>tunLand(W,xs,ys,QL,{...opt,skip:(u,v)=>v>3425&&v<3615&&u>kuX(clamp(v,3437,3600))+4||v<3437&&u>470}));
}
function tunHeadland(){
 const {q,q4,post,frame,frameAt,box,lamp,glow,group,put}=K,s0=A.t2b,P=frameAt(at(s0),heading(s0)+PI),sea=s=>seaZ-height(s);
 // sheets are laid out in road coordinates: u = distance right of the road, v = s
 const R=(u,v,z)=>at(v,u,z),edge=s=>paved(s)+1.5;
 const sh=(T,t)=>tunPoly(T,t);
 // seaward of the road on the right
 const HR=(x,s)=>{const b=sea(s),n=(vn(s*.05,x*.02+3)-.5)*16+(vn(s*.14,x*.05)-.5)*7,w=mix(30,19,sm(4800,4880,s));let t=(x-edge(s)-mix(1.5,5,sm(4735,4790,s))+n*sm(9,20,x))/w;
  let z=sh([[0,-.35],[.12,-3],[.3,-13],[.42,-16],[.62,-28],[.8,-33],[1.05,b-.2],[1.4,b-5],[3,b-14]],t);z=x<12?min(z,-.35):z;
  const up=1-sm(4590,4630,s);z=mix(z,14+x*.2,up*(1-sm(20,90,x)));const end=sm(4876,4903,s+(vn(x*.1,2)-.5)*14*sm(10,20,x));return mix(z,min(z,b-6),end)};
 // the left is the quarter's ground (QL above), read in road coordinates for the trees and the cypresses
 const HL=(x,s)=>{const p=at(s,x);return QL(p[0],p[1])-height(s)};
 // the hill over the tunnel
 const HT=(x,s)=>{const t=s0+3-s+((vn(x*.06,3)-.5)*14*sm(8,24,abs(x))+(vn(x*.17,s*.09)-.5)*9)*sm(s0+1,s0-9,s);if(s>s0+.2)return abs(x)<9.4?13.2:mix(-3,sea(s)-8,sm(50,110,abs(x)));let z=13.2+sh(tunCliff,max(0,t))*(.86-.4*sm(0,120,x)+(vn(x*.02,8)-.5)*.3)+(vn(x*.06,s*.05)-.5)*8*sm(4,20,t);
  const e=sm(4600,4628,s);if(x>0)z=mix(z,min(z,9.4+max(0,8.6-x)*5.5+(1-sm(4700,4722,s))*0),e);return mix(z,sea(s)-6,sm(130,186,-x))};
 const xs=[7.7,9,10.8,13,15.6,18.4,21.4,24.6,28,31.5,35.2,39,43,48,55,66,85,120];
 const opt={lit:1,rough:.9,tint:[1.75,1.75,1.75],gain:z=>1.25};
 group({from:4540,to:5500,far:1300,bay:1},()=>{
  const ss=tunRow(4596,4916,6);
  tunLand(R,xs,ss,HR,{...opt,warp:(u,v)=>u-7.7+edge(v)-.6,chunk:18});
  // over the tunnel only where the quarter's own ground does not reach (it covers the left from the portal on)
  tunLand(R,[-190,-150,-118,-92,-72,-56,-44,-34,-26,-19,-13,-9,-5,0,4,7.2,9.2],[4560,4580,4598,4612,4624,4634,4643,4651,4658,4665,4671,4677,4682,4687,4692,4697,4701,4705,4709,4713,4717,4719.9,4720.4],HT,{...opt,chunk:18});
  // headland top under the road and its nose, below the deck
  for(let s=4716;s<4884;s+=6){const z=-.4,t=s+6;q(R(-edge(s)-.4,s,z),R(-edge(t)-.4,t,z),R(edge(t)+.4,t,z),R(edge(s)+.4,s,z),[.8,.85,.8],14)}
  for(let i=0;i<5;i++){const a=4884+i*3.4,z=i=>mix(-.4,sea(4884)-3,sm(0,5,i)),x=10;for(let j=-2;j<2;j++)q(R(j*x/2,a,z(i)),R(j*x/2+x/2,a,z(i)),R(j*x/2+x/2,a+3.4,z(i+1)),R(j*x/2,a+3.4,z(i+1)),[.9,.9,.9],10)}
 });
 quarterLand();
 // firs on the hill over the tunnel
 group({from:4540,to:5500,far:900,bay:1},()=>{
  for(let i=0;i<170;i++){if(i%110===0)put();const s=4570+tunSeed(i,51)*146,x=-170+tunSeed(i,52)*172,z=HT(x,s),n=hypot(HT(x+2,s)-z,HT(x,s+2)-z)/2;if(n>1.3||z<-6)continue;tunTree(R(x,s,z),7+tunSeed(i,54)*13,heading(4780)+(tunSeed(i,55)-.5)*.6,'fir',.6+.5*tunSeed(i,57))}
 });
 // wind-bent cypress on the edge of the land, on the seaward side and by the cut
 const cypress=(s,x,h,k)=>{const b=R(x,s,(x>0?HR(x,s):HL(x,s))-.4),lean=[.28*h,.10*h,0],t=add(add(b,lean),[0,0,h*.7]);post(b,lerp(b,t,.55),.34,[.2,.17,.15],6,.22,3);post(lerp(b,t,.55),t,.22,[.2,.17,.15],5,.1,3);
  for(let i=0;i<9;i++){const p=add(lerp(b,t,.55+.5*hsh(i,k)),[(hsh(i,k+1)-.25)*h*.55,(hsh(i,k+2)-.4)*h*.5,h*(.08+.2*hsh(i,k+3))]),w=h*(.26+.16*hsh(i,k+4)),y=w*.62,a=heading(s)+(hsh(i,k+5)-.5)*1.5,u=[cos(a)*w,-sin(a)*w,0];q(add(sub(p,u),[0,0,y*.6]),add(add(p,u),[0,0,y*.75]),add(add(p,u),[0,0,-y*.35]),add(sub(p,u),[0,0,-y*.5]),mul([.26,.36,.36],.6+.7*hsh(i,k+6)),41,[.66,.2,.86,.5])}};
 group({from:4540,to:5300,far:700,bay:1},()=>{for(const [s,x,h] of [[4768,-17,7.5],[4772,-27,8.5],[4864,15.5,6],[4836,17,5.5],[4790,14.5,5]])cypress(s,x,h,s)});
 group({from:4480,to:5100},()=>{
  // edge of the shelf: stone parapet both sides, kerb, lamps. On the left it stops where Beaumont Street leaves the shelf, and goes on beyond the corner house
  for(const e of [-1,1])for(let s=e>0?4723:4726;s<4878;s+=3){if(e<0&&s>=4787&&s<4851)continue;const t=s+3,x=s=>paved(s)+.75,Y=(s,d,z)=>at(s,e*(x(s)+d),z),c=[.52,.49,.45];
   q(at(s,e*paved(s),-.02),at(t,e*paved(t),-.02),Y(t,-.55,.16),Y(s,-.55,.16),[.34,.33,.31],5);q(Y(s,-.55,.16),Y(t,-.55,.16),Y(t,0,.16),Y(s,0,.16),[.3,.3,.28],5);
   q(Y(s,0,.95),Y(t,0,.95),Y(t,0,.1),Y(s,0,.1),c,18,[s,.95,t,.1]);q(Y(s,-.07,1.08),Y(t,-.07,1.08),Y(t,.5,1.08),Y(s,.5,1.08),mul(c,1.2),18,[s,0,t,.28]);q(Y(s,-.07,1.08),Y(t,-.07,1.08),Y(t,-.07,.95),Y(s,-.07,.95),mul(c,1.2),18,[s,.3,t,.16]);q(Y(s,.45,1.0),Y(t,.45,1.0),Y(t,.45,-1.2),Y(s,.45,-1.2),mul(c,.8),18,[s,1,t,-1.2]);
   if((s-(e>0?4723:4726))%15===0)box(frame(s,e*(x(s)+.22)),-.36,-.36,-.6,.36,.36,1.4,mul(c,1.1),18,[0,2,.7,0])}
  // the ends of the parapet either side of the turn: a pier with a lantern
  for(const s of [4787,4851]){const F=frame(s,-paved(s)-1);box(F,-.45,-.45,-.5,.45,.45,1.5,[.57,.54,.5],18,[0,2,.9,0]);box(F,-.55,-.55,1.5,.55,.55,1.66,[.66,.62,.56],18,[0,.2,1.1,0]);lantern((u,v,z)=>F(u,v,z+1.6),0,0,.9,.22,8)}
  for(let i=0;i<6;i++){const s=i===2?4777:4738+i*26,e=i%2?1:-1;if(e<0&&s>4780&&s<4850)continue;roadLamp(s,e,paved(s)+.95,7.8,ORANGE,2.2,1.35)}
  // a fingerpost at the corner: the city on over the bridge
  {const F=frameAt(at(4783,-paved(4783)-1.6),heading(4783));post(F(0,0,0),F(0,0,3.1),.06,[.06,.065,.07],6,.05,35);
   {const G=frameAt(F(0,0,0),heading(4783)-.35),z=2.7;box(G,.05,-.03,z-.16,1.15,.03,z+.16,[.92,.92,.88],6);q(G(.08,-.035,z+.13),G(1.12,-.035,z+.13),G(1.12,-.035,z-.13),G(.08,-.035,z-.13),[1,1,1],6,rowUV(4))}}
 });
 group({from:4540,to:5300,bay:1},()=>{tunPortalDeco(P,10);for(const u of [-11,11])lamp(P(u,-8,17),[1,.6,.26],.6,32)});
 group({from:4480,to:4730},()=>tunMouth(P,[.05,.07,.12],-1));
 // surf along the foot of the cliffs: the seaward side as on Friday, and under the quarter's north edge
 group({from:4540,to:5500,far:900,flat:1},()=>{for(let s=4640;s<4900;s+=7){const X=(H,e,s)=>{let x=12;while(x<140&&H(e*x,s)>sea(s)+.2)x+=1.5;return e*x};const a=X(HR,1,s),b=X(HR,1,s+7);if(abs(a)>138||abs(b)>138)continue;q(at(s,a-1.5,sea(s)+.35),at(s+7,b-1.5,sea(s+7)+.35),at(s+7,b+3.5,sea(s+7)+.15),at(s,a+3.5,sea(s)+.15),[.07,.085,.11],114)}
  for(let x=-30;x<500;x+=8){const f=x=>{let y=3590;while(y<3700&&QL(x,y)>seaZ+.2)y+=1.5;return y},a=f(x),b=f(x+8);q([x,a-1.5,seaZ+.35],[x+8,b-1.5,seaZ+.35],[x+8,b+3.5,seaZ+.15],[x,a+3.5,seaZ+.15],[.07,.085,.11],114)}});
}
