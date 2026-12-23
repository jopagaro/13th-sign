// ---------- CANCER: the coast road dressed as a built road (w3-coast, polish wave 3, 23 Dec 2026) ----------
// Keep Up's road always has something at the driver's shoulder: lamps, chevrons, rails, the trunks of the redwoods, a rhythm every few metres. The coast
// road had gold grass and sky. Here, with the coast kit (coastkit.js): delineators along the land side, post-mile paddles, call boxes, mailboxes at the
// houses' drives, culverts, a ranch fence along the grazing land and its cattle on the hills; on the sea side driftwood on the sand and kelp beds off the
// cliffs (beyond the bridge, where the coast faces the open sea); the Big Sur cut's face broken up with outcrops and brush on its ledges.
const CR={at,heading,ground};
const inSol=s=>s>-70&&s<60;
function coastDress(){
 boatyardsGlimpse();
 // the land side: a delineator every 50 m (none at the Solarium or round the light), a post-mile paddle every 400 m, a culvert now and then
 K.group({far:420},()=>{let n=0;for(let s=roadStart+60;s<A.j-40;s+=50){if(inSol(s))continue;const p=at(s,7.6);if(keepOff(p[0],p[1]))continue;CK.delineator(CR,s,7.6);if(++n%12===0)K.put()}K.put();
  for(let s=-3200;s<A.j-60;s+=402)if(!inSol(s))CK.postmile(CR,s+17,8.3);K.put();
  for(const s of [-2470,-1010,-640,470,1560])CK.culvert(CR,s,9.6);K.put()});
 // the sea side where there is neither the rail nor the wall: delineators
 K.group({far:420},()=>{for(let s=roadStart+60;s<A.j-40;s+=50){if(inSol(s))continue;const walled=WALLS.some(([a,b])=>s+4>a&&s<b),open=OPEN.some(([a,b,x])=>s+4>a&&s<b&&x<0);if(walled||!open)continue;CK.delineator(CR,s,-7.6)}});
 // the call boxes of the state highway: one by the shore, one at the foot of the Big Sur cut, one on the gold hills
 K.group({far:600},()=>{for(const s of [-2620,-1530,620])CK.callbox(CR,s,8.4)});
 // mailboxes at the drives of the houses along the coast and the dentist's
 K.group({far:500},()=>{for(const [s,x,n] of [[-550,8.7,2],[-292,8.7,1],[338,8.7,2],[A.dent+8,8.7,1],[-3300,9.2,4]])CK.mailboxes(CR,s,x,n)});
 // the ranch fence along the grazing land inland, and the cattle on the hills above it
 K.group({far:700},()=>{const ok=(s,p)=>!keepOff(p[0],p[1])&&!inSol(s)&&!(s>-575&&s<-535)&&!(s>-310&&s<-280)&&!(s>320&&s<350)&&!(s>A.dent-45&&s<A.dent+20)&&abs(ground(p[0],p[1])-height(s))<9;
  for(const [a,b] of [[-3240,-2380],[-1020,-90],[95,A.j-60]])CK.ranchFence(CR,a,b,15.5,ok);K.put()});
 K.group({far:1600},()=>{for(const [s,x,n] of [[-2950,34,7],[-2600,40,5],[-820,32,6],[-420,36,9],[260,34,5],[700,30,7],[1250,38,6],[1650,32,4]]){const p=at(s,x);if(!keepOff(p[0],p[1])&&ground(p[0],p[1])>3)CK.herd(CR,p[0],p[1],n,16);K.put()}});
 // driftwood on the sand of the coves, thrown up above the wet; tide-pool rocks are the cliff's fallen boulders already (slopes() in land.js)
 K.group({far:700},()=>{let n=0;for(let s=roadStart+20;s<A.k;s+=7){if(s>-150&&s<40)continue;const p0=at(s,-20);ground(p0[0],p0[1]);if(!gCo)continue;const [C,,bw,,,b]=gCo;if(b<.55||bw<6||CK.h1(s,7)>.45)continue;
  const e=C+bw*(.25+.4*CK.h1(s,8)),p=at(s,-e),z=ground(p[0],p[1]);if(z<.15||z>2.2)continue;const len=1.4+CK.h1(s,9)**2*7;CK.driftwood(p[0],p[1],z,len,heading(s)+(CK.h1(s,10)-.5)*1.6,.10+len*.025);if(++n%25===0)K.put()}});
 // kelp beds off the cliffs, on the open sea's side of the bridge
 K.group({far:2400,flat:1},()=>{for(let s=A.bri+60;s<A.j;s+=70){if(CK.h1(s,11)>.6)continue;let w=8;while(w<400&&ground(...at(s,-w).slice(0,2))>-1)w+=4;if(w>=400)continue;
  const p=at(s+CK.h1(s,12)*40,-(w+25+CK.h1(s,13)*110));CK.kelp(p[0],p[1],10+CK.h1(s,14)*20,heading(s));K.put()}});
 // the Big Sur cut: outcrops of the cliffs' stone standing out of the face, brush and grass on its ledges
 K.group({far:900},()=>{let n=0;for(let s=A.bs0;s<A.bs1;s+=5){for(let i=0;i<4;i++){const x=10+CK.h1(s,i+30)**1.3*34,p=at(s+CK.h1(i,s)*6,x);if(keepOff(p[0],p[1]))continue;const z=ground(p[0],p[1]);if(gNear<9.5||z<height(s)+1.2)continue;const q=CK.h1(s,i+40);
   if(q<.3){const rr=.6+CK.h1(s,i+41)**2*1.8;boulder(p[0],p[1],z-rr*.55,rr,(s*7+i)|0,[.5,0,1,1],26)}else if(q<.8)shrub(p[0],p[1],z-.15,.6+CK.h1(s,i+42)*1.3,[.32+.1*CK.h1(i,s),.42,.26]);else{for(let j=0;j<4;j++){const u=p[0]+(CK.h1(s,j+50)-.5)*2.5,v=p[1]+(CK.h1(j+50,s)-.5)*2.5;tuft(u,v,ground(u,v),.5+.5*CK.h1(s,j+60),mul(GOLD[j%4],.8))}}}
  if(++n%15===0)K.put()}});
}
// the Boatyards from the coast road (atlas §0 row 7: the Cove, round the East Head, past the boatyards' inlet, then the bridge): on the bay side a
// barn-red boat shed on the bluff, hulls on stands, a timber pier down to the water with boats on their moorings; the board at the drive (Aquarius has
// the yard itself, at the foot of the pass: this is the same old yard's waterfront end, kept rural). The state route's shields and a FALLING ROCKS
// diamond before the Big Sur cut.
function boatyardsGlimpse(){const Y=-2715,BARN=[.80,.38,.30];
 K.group({far:1500},()=>{
  // the drive in off the road, gravel, and the yard's ground
  CK.turnout(CR,Y-40,Y+30,-6.2,9);
  const shed=(s,x,w,d,c,rot=0)=>{const p=at(s,x);p[2]=max(ground(p[0],p[1]),height(s)-1.2);CLEAR.push([p[0],p[1],max(w,d)*.7]);house(K.frameAt(p,heading(s)-PI/2+rot),w,d,{col:c,roof:[.46,.40,.36],rise:3.6,frame:[.95,.93,.86]})};
  shed(Y+6,-24,16,11,BARN);shed(Y-26,-20,8,7,[.92,.88,.78],.1);
  // hulls on stands on the hard
  for(const [ds,x,L,c] of [[-14,-14,9,[.95,.94,.90]],[-3,-13.5,7,[.20,.30,.48]],[30,-15,10,[.96,.95,.92]]]){const p=at(Y+ds,x),z=ground(p[0],p[1]),h=heading(Y+ds)+.15,G=K.frameAt([p[0],p[1],z],h);
   K.post(G(0,-L/2,1.7),G(0,L*.32,1.75),1.05,c,10,.95,16);K.post(G(0,L*.32,1.75),G(0,L/2,2.2),.95,c,10,.18,16);K.post(G(0,-L*.4,1.05),G(0,L*.35,1.1),.25,[.12,.12,.12],6,.2,5);
   for(const v of [-L*.3,0,L*.28])for(const u of [-1,1])K.post(G(u*.9,v,0),G(u*.75,v,1.35),.06,[.45,.43,.40],5,.05,16)}
  // the pier: from the bluff's foot out over the water, posts and a deck; boats on moorings beyond it
  {const p0=at(Y+18,-18);ground(p0[0],p0[1]);const C=gCo?gCo[0]:32,L=46,h=heading(Y+18)-PI/2,o=at(Y+18,-(C-2)),G=K.frameAt([o[0],o[1],1.6],h);
   K.box(G,-1.3,0,-.15,1.3,L,0,[.74,.64,.54],11,1);for(let v=0;v<=L;v+=4)for(const u of [-1.2,1.2])K.post(G(u,v,-3),G(u,v,1.05),.13,[.50,.42,.36],6,.12,5);
   for(const u of [-1.25,1.25])K.box(G,u-.05,0,.95,u+.05,L,1.05,[.74,.64,.54],11,1);
   const boat=(u,v,a,L2,c)=>{const B=K.frameAt(G(u,v,-1.3),h+a);K.post(B(0,-L2/2,.35),B(0,L2*.3,.4),.85,c,9,.8,16);K.post(B(0,L2*.3,.4),B(0,L2/2,.65),.8,c,9,.12,16);K.box(B,-.6,-L2*.25,.9,.6,L2*.1,1.8,[1.05,1.04,1.0],5);K.post(B(0,-L2*.1,1.8),B(0,-L2*.1,8+L2*.4),.06,[.8,.8,.8],4,.04,16)};
   boat(-5,L-8,.2,8,[.96,.95,.92]);boat(5,L-14,-.3,7,[.18,.38,.30]);boat(-14,L+6,.6,9,[.95,.94,.90]);boat(10,L+12,-.1,6.5,[.70,.20,.16])}
  board(Y-70,8.6,9,2.2,.8,1.6)});
 K.group({far:500},()=>{const sq=(s,x,j,dia=false)=>{const F=K.frame(s,x),z=2.05,r=.45;if(dia){K.q(F(0,-.04,z+r*1.41),F(r*1.41,-.04,z),F(0,-.04,z-r*1.41),F(-r*1.41,-.04,z),[1,1,1],6,tileUV(6,j))}else K.q(F(-r,-.04,z+r),F(r,-.04,z+r),F(r,-.04,z-r),F(-r,-.04,z-r),[1,1,1],6,tileUV(6,j));
   K.q(F(r*1.4,.03,z),F(0,.03,z+r*1.4),F(-r*1.4,.03,z),F(0,.03,z-r*1.4),[.55,.56,.57],16);K.post(F(0,.07,-.5),F(0,.07,z),.04,[.55,.56,.57],5)};
  for(const s of [-3150,-2100,-880])sq(s,8.2,3);sq(A.bs0+40,7.9,4,true)});
}
