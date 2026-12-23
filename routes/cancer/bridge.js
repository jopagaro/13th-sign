// ---------- CANCER: Ascension Bridge overhead, the Strait, and Port Aurelia across the water ----------
// Polish round, 23 Dec 2026 (docs/polish/WORLD-ATLAS.md row 3 and §3). The coast road from Ellery Cove to the Solarium is the north shore of the Strait:
// it passes under the bridge's north approach (as the road to Fort Baker passes under the Golden Gate's), the bridge strides off over the water to the
// left, and across the Strait lies the city, Port Aurelia: the wooded Presidio bluffs on the shore, Harbour Heights' white houses on the hill behind,
// downtown's towers further east, the Ferry Building's clock tower at the water. West of the Solarium the city's shore ends at Land's End and the
// open Pacific begins, so the race to the lighthouse runs out along an open coast.
// The bridge is Keep Up's (routes/keep-up/bridge.js): International Orange towers of tiers with ivory Gothic portals and a gable between the crowns,
// about 130 m over the deck, the deck 64 m over the sea, 760 m between the towers. Here it is built by day, plainly enough to be seen from below and afar.
// Everything is laid in one frame across the road at s = BR.s: u to the right of the way out (inland), v along it, z over the sea.
const BR={s:A.bri,deck:64,top:130,n:-170,sp:760,side:290,w:13.4};BR.sT=BR.n-BR.sp;BR.sEnd=BR.sT-BR.side;BR.nEnd=BR.n+BR.side;
const BRSTEEL=[.80,.25,.13],BRIVORY=[.96,.93,.86],BRCONC=[.70,.68,.64];
// (polish v2) the north approach runs on into a cutting in Ascension Head and into Keep Up's Mountain Tunnel No. 2 at BR.portal; the deck over the land ends at BR.land
BR.land=BR.nEnd+30;BR.portal=BR.nEnd+175;BR.o=at(BR.s);BR.h=heading(BR.s);
const brUV=(x,y)=>{const dx=x-BR.o[0],dy=y-BR.o[1],c=cos(BR.h),s=sin(BR.h);return [dx*c-dy*s,dx*s+dy*c]},brDeck=u=>u>BR.nEnd?BR.deck+(u-BR.nEnd)*.035:BR.deck;
// Ascension Head: the steep headland on the land side at the bridge, the approach's cutting in it (ground() in land.js calls this)
const headH=(u,v)=>{const r2=((u-340)/220)**2+((v+40)/260)**2;return 172*exp(-.5*r2**1.7)},brXY=(u,v)=>{const c=cos(BR.h),s=sin(BR.h);return [BR.o[0]+u*c+v*s,BR.o[1]-u*s+v*c]};
function headCut(x,y,h,dn){const [u,v]=brUV(x,y);if(u<20||u>900||abs(v)>900)return h;
 // (polish) a flat-topped crown with steep sides: rock faces to the Strait and to the Cove road (k15 turns steep ground to rock)
 const H0=headH(u,v),H=H0*(.88+.24*vn(x*.012+4,y*.012+1))+sm(25,90,H0)*((vn(x*.035,y*.035)-.5)*46+(abs(vn(x*.09+3,y*.09)-.5)-.25)*22),f=sm(30,95,u)*sm(14,60,dn);h=max(h,mix(h,H,f));
 if(abs(v)<16&&u>BR.nEnd-40&&u<BR.portal+2){const z=brDeck(u)-.5,w=sm(16,11,abs(v));h=min(h,mix(h,z,w*sm(BR.nEnd-40,BR.nEnd,u)))}
 return h}
function strait(){
 const {q,post,box,group}=K,o=at(BR.s),h=heading(BR.s),F0=K.frameAt([o[0],o[1],0],h),F=(u,v,z)=>F0(u,v,z),D=BR.deck,W=BR.w;
 // the cable's height at u: parabolas over the main span and the side spans (as briCable in keep-up/bridge.js)
 const top=D+BR.top-2,mid=D+4,cab=u=>{if(u<=BR.n&&u>=BR.sT){const t=(u-(BR.n+BR.sT)/2)/(BR.sp/2);return mid+(top-mid)*t*t}
  const n=u>BR.n,a=n?BR.nEnd:BR.sEnd,T=n?BR.n:BR.sT,z0=D+2,t=(u-a)/(T-a);return mix(z0,top,t)-30*t*(1-t)};
 const steel=(f=1)=>mul(BRSTEEL,f);
 for(const u of [BR.n,BR.sT,BR.nEnd,BR.sEnd])for(const e of [-1,1]){const p=F(u,e*W,0);CLEAR.push([p[0],p[1],14])}
 group({far:9000},()=>{
  // ----- the two towers -----
  for(const [u0,isN] of [[BR.n,1],[BR.sT,0]]){
   // the pier in the sea: a fendered concrete block
   box((a,b,z)=>F(u0+a,b,z),-16,-30,-6,16,30,9,BRCONC,8,4);box((a,b,z)=>F(u0+a,b,z),-14,-27,9,14,27,10.5,mul(BRCONC,1.05),8,4);
   const T=[[0,D-8,3.4,4.6],[D-8,D+36,3.0,4.1],[D+36,D+68,2.6,3.5],[D+68,D+100,2.2,3.0],[D+100,D+130,1.85,2.5]];
   for(const e of [-1,1]){const c=e*(W-1.2);
    for(const [z0,z1,a,b] of T){const B=(x,y,z)=>F(u0+x,c+y,z);box(B,-b,-a,z0+10.5*(z0===0),b,a,z1,steel(.95+.08*hsh(z0,e)),16,0,steel(.8),16);
     // the fluting: two shallow recesses on each long face, a darker strip
     for(const sx of [-1,1])for(const f of [-.45,.45])q(B(sx*(b+.02),f*a-.25,z1-1),B(sx*(b+.02),f*a+.25,z1-1),B(sx*(b+.02),f*a+.25,z0+1+10.5*(z0===0)),B(sx*(b+.02),f*a-.25,z0+1+10.5*(z0===0)),steel(.62),16);
     // the ivory moulding round each set-back
     box(B,-b-.35,-a-.35,z1-1.1,b+.35,a+.35,z1,BRIVORY,8,1.5)}
    // the crown: a saddle house and a short spire
    box((x,y,z)=>F(u0+x,c+y,z),-1.6,-1.3,D+130,1.6,1.3,D+135,BRIVORY,8,1.5);post(F(u0,c,D+135),F(u0,c,D+142),.5,BRIVORY,6,.05,8)}
   // the portals between the legs: a strut at the deck and at every set-back, an ivory pointed arch under each, the gable at the top
   for(const z of [D-8,D+36,D+68,D+100]){const B=(x,y,zz)=>F(u0+x,y,zz);box(B,-2.4,-(W-3.4),z-2.6,2.4,W-3.4,z+1.2,steel(.9),16,0,steel(.75),16);
    const w0=W-3.6,hA=z>D?9:6,N=8;for(let i=0;i<N;i++)for(const e of [-1,1]){const t0=i/N,t1=(i+1)/N,ya=e*w0*(1-sin(t0*PI/2)),yb=e*w0*(1-sin(t1*PI/2)),za=z-2.6-hA+hA*(1-cos(t0*PI/2)),zb=z-2.6-hA+hA*(1-cos(t1*PI/2));
     for(const x of [-2.45,2.45])q(B(x,ya,za),B(x,yb,zb),B(x,yb,z-2.6),B(x,ya,z-2.6),BRIVORY,8)}}
   {const B=(x,y,zz)=>F(u0+x,y,zz),z=D+130;q(B(-1.6,-(W-2.6),z),B(-1.6,W-2.6,z),B(-1.6,W-2.6,z+3),B(-1.6,-(W-2.6),z+3),BRIVORY,8);q(B(1.6,W-2.6,z),B(1.6,-(W-2.6),z),B(1.6,-(W-2.6),z+3),B(1.6,W-2.6,z+3),BRIVORY,8);
    for(const x of [-1.6,1.6])K.tri(B(x,-6,z+3),B(x,6,z+3),B(x,0,z+11),[0,0],[1,0],[.5,1],BRIVORY,8);box(B,-1.6,-(W-2.6),z+2.6,1.6,W-2.6,z+3.4,mul(BRIVORY,.9),8,1)}
   K.put()}
  // ----- the deck: a stiffening truss under a roadway, from the city's shore to the hill behind the road -----
  const U0=BR.sEnd-140,U1=BR.land,dz=brDeck;
  for(let u=U0;u<U1;u+=20){const a=u,b=min(u+20,U1),za=dz(a),zb=dz(b);
   for(const e of [-1,1]){const y=e*W;
    // the truss's face: chords top and bottom, verticals and diagonals as thin strips (the gaps show the sky through it)
    q(F(a,y,za+.4),F(b,y,zb+.4),F(b,y,zb-1.2),F(a,y,za-1.2),steel(.9),16,[0,0,1,1],[0,e,0]);
    q(F(a,y,za-6.6),F(b,y,zb-6.6),F(b,y,zb-7.8),F(a,y,za-7.8),steel(.8),16,[0,0,1,1],[0,e,0]);
    for(let k=0;k<20;k+=10){const u1=a+k,u2=a+k+10;if(u2>b+.1)break;const z1=mix(za,zb,k/20),z2=mix(za,zb,(k+10)/20);
     q(F(u1-.35,y,z1-1.2),F(u1+.35,y,z1-1.2),F(u1+.35,y,z1-6.6),F(u1-.35,y,z1-6.6),steel(.85),16,[0,0,1,1],[0,e,0]);
     q(F(u1,y,z1-1.2),F(u1+.7,y,z1-1.2),F(u2+.35,y,z2-6.6),F(u2-.35,y,z2-6.6),steel(.78),16,[0,0,1,1],[0,e,0])}}
   // the roadway's underside and its floor beams, the deck's edge and the rail
   q(F(a,-W,za-1.2),F(b,-W,zb-1.2),F(b,W,zb-1.2),F(a,W,za-1.2),steel(.55),16,[0,0,1,1],[0,0,-1]);
   for(let k=0;k<20;k+=6.6){const u1=a+k;if(u1>b)break;const z1=mix(za,zb,k/20);box((x,y,z)=>F(u1+x,y,z),-.4,-W,z1-7.8,.4,W,z1-1.2,steel(.7),16,0)}
   q(F(a,-W-.4,za+.45),F(b,-W-.4,zb+.45),F(b,W+.4,zb+.45),F(a,W+.4,za+.45),[.42,.42,.44],5,[0,0,1,1],[0,0,1]);
   for(const e of [-1,1])q(F(a,e*(W+.4),za+1.6),F(b,e*(W+.4),zb+1.6),F(b,e*(W+.4),zb+.45),F(a,e*(W+.4),za+.45),steel(1.05),16,[0,0,1,1],[0,e,0]);
   if(((u-U0)/20)%8===7)K.put()}
  K.put();
  // ----- piers under the approaches: tapering steel bents on the land, concrete in the shallows -----
  for(const u of [BR.sEnd-70,BR.sEnd-130]){const p=F(u,0,0),g=max(-6,ground(p[0],p[1]));const zt=dz(u)-7.8;if(zt-g<4)continue;
   for(const e of [-1,1]){const c=e*(W-2);box((x,y,z)=>F(u+x,c+y,z),-1.6,-1.2,g-2,1.6,1.2,zt,steel(.92),16,0,steel(.8),16)}
   box((x,y,z)=>F(u+x,y,z),-1,-(W-2),zt-3,1,W-2,zt,steel(.85),16,0);for(let z=g+12;z<zt-8;z+=14)box((x,y,zz)=>F(u+x,y,zz),-.6,-(W-2),z,.6,W-2,z+1,steel(.8),16,0)}
  // the end of the north approach: an abutment from the hillside up to the deck
  {const p=F(U1,0,0),g=ground(p[0],p[1]);if(g<dz(U1))box((x,y,z)=>F(U1+x,y,z),-8,-W-2,g-3,4,W+2,dz(U1)+.4,BRCONC,8,4)}
  // ----- the anchorages: great stepped concrete blocks where the cables go into the ground -----
  for(const [u,e] of [[BR.nEnd,1],[BR.sEnd,-1]]){const p=F(u,0,0),g=ground(p[0],p[1]),gz=e<0?-6:min(g,D-4);
   box((x,y,z)=>F(u+e*x,y,z),-6,-W-5,gz-3,30,W+5,D+3,BRCONC,8,4);box((x,y,z)=>F(u+e*x,y,z),2,-W-3,D+3,22,W+3,D+7,mul(BRCONC,1.06),8,4);
   // the two white pylons at the north end (ASCENSION / BRIDGE on Keep Up's road above)
   if(e>0)for(const s of [-1,1])box((x,y,z)=>F(u+8+x,s*(W+3.5)+y,z),-2.2,-2.2,D+.4,2.2,2.2,D+19,BRIVORY,8,1.5)}
  // ----- the main cables and the hangers -----
  for(const e of [-1,1]){const y=e*(W-1.2);let p=null;
   for(let u=BR.sEnd;u<=BR.nEnd+.1;u+=10){const c=F(u,y,cab(u));if(p)post(p,c,.55,steel(1),6,.55,16);p=c}
   for(let u=BR.sT+12;u<BR.n-6;u+=15)q(F(u-.12,y,cab(u)),F(u+.12,y,cab(u)),F(u+.12,y,D+.6),F(u-.12,y,D+.6),steel(.9),16,[0,0,1,1],[0,e,0]);
   for(const [a,b] of [[BR.n+12,BR.nEnd-4],[BR.sEnd+4,BR.sT-12]])for(let u=a;u<b;u+=15)q(F(u-.12,y,cab(u)),F(u+.12,y,cab(u)),F(u+.12,y,D+.6),F(u-.12,y,D+.6),steel(.9),16,[0,0,1,1],[0,e,0]);
   K.put()}
 });
 // ----- (polish v2) the approach on the land: the roadway in its cutting, lamps along the whole deck, the tunnel's portal in the head -----
 group({far:5000},()=>{
  for(let u=BR.land-2;u<BR.portal;u+=10){const b=min(u+10,BR.portal),za=brDeck(u),zb=brDeck(b);
   q(F(u,-W,za+.45),F(b,-W,zb+.45),F(b,W,zb+.45),F(u,W,za+.45),[.42,.42,.44],5,[0,0,1,1],[0,0,1]);
   for(const e of [-1,1])box((x,y,z)=>F(u+x,e*(W+.6)+y,z),0,-.3,za-.6,b-u,.3,za+1.0,BRCONC,8,1.5)}
  // the portal: a wall of dressed concrete across the cutting's end, stepped like the towers, an ivory band, the dark mouth, the tunnel's name
  {const u=BR.portal,z=brDeck(u),B=(x,y,zz)=>F(u+x,y,zz);box(B,0,-W-14,z-2,6,W+14,z+17,BRCONC,8,4);box(B,-.6,-W-15,z+15,6.6,W+15,z+18.5,mul(BRCONC,1.08),8,4);
   box(B,-.7,-W-12,z+12.6,-.1,W+12,z+13.4,BRIVORY,8,1.5);for(const e of [-1,1])box(B,-1.4,e*(W+3)-1.6,z-2,0,e*(W+3)+1.6,z+15,mul(BRCONC,1.1),8,4);
   const R=W-.4,hA=8.2;for(let i=0;i<12;i++){const a0=PI*i/12,a1=PI*(i+1)/12;q(B(-.75,-R*cos(a0),z+hA+R*.45*sin(a0)),B(-.75,-R*cos(a1),z+hA+R*.45*sin(a1)),B(-.75,-R*cos(a1),z),B(-.75,-R*cos(a0),z),[.02,.02,.025],5,[0,0,1,1],[-1,0,0])}
   q(B(-.75,-R,z+hA),B(-.75,R,z+hA),B(-.75,R,z),B(-.75,-R,z),[.02,.02,.025],5,[0,0,1,1],[-1,0,0])}
  // lamp standards along both edges of the deck and the approach, every 50 m (Keep Up's bridge lamps, unlit by day)
  for(let u=BR.sEnd-120;u<BR.portal-6;u+=50)for(const e of [-1,1]){const z=brDeck(u),b=F(u,e*(W+.2),z+1.6);post(b,add(b,[0,0,8.4]),.13,mul(BRSTEEL,.95),6,.09,16);const t=F(u,e*(W-1.3),z+10);post(add(b,[0,0,8.3]),t,.07,mul(BRSTEEL,.95),4,.07,16);post(add(t,[0,0,-.7]),add(t,[0,0,.1]),.32,BRIVORY,6,.26,8)}
  K.put()});
 if(typeof FARWORLD!=='object')portAurelia(F);   // w3-farworld: with the shared far world the city across the Strait is the map's own (routes/shared/farworld.js)
 bigSur();ascHead();
}
// the city across the Strait (polish v2): the Strait keeps about 1.2 km wide along the coast road, west to Land's End where the city's shore turns south and
// the Pacific opens. On the shore: the Presidio's woods west of the bridge's south end; Harbour Heights, a steep hill of painted row houses in terraces just
// east of it; downtown's towers beyond; Twin Peaks behind everything. Material 33 (day.js): lit by the sun, its haze reckoned over a share of the distance (co.a)
// so the near shore, the Heights and the far hills stay apart as layers instead of one pale sheet
function portAurelia(F){
 const S=-1260;
 // the road's offset across the Strait, by v: the far shore follows the road's line so the water stays the same width
 const RU=new Map();for(let s=roadStart;s<=A.j;s+=10){const [u,v]=brUV(...at(s).slice(0,2));const k=round(v/100);RU.set(k,max(RU.get(k)??-1e9,u))}
 const ru=v=>{const k=v/100,a=floor(k),f=k-a,g=i=>RU.get(i)??RU.get(i<0?min(...RU.keys()):max(...RU.keys()));return mix(g(a),g(a+1),f)};
 const shore=v=>min(S,ru(v)-1180)-50*vn(v*.004,3.1)-30*vn(v*.011,7.7)-(v>3000?(v-3000)*1.7:0);
 const HH=[-1820,-820],DT=[-2700,-2400];
 const hill=(u,v)=>{const d=shore(v)-u;if(d<0)return -1.2+d*.04;   /* (polish) under the water in a gentle shelf: a drop to -8 made a pale wall at the waterline */const bl=40+55*vn(v*.003,1.3);let z=d<10?d*.2:2+bl*(1-exp(-(d-10)/(170+120*vn(v*.006,2.2))))+10*vn(u*.01,v*.01)*min(1,d/80);
  z+=130*exp(-((u-HH[0])**2+(v-HH[1])**2)/(2*360*360))+90*exp(-((u+2300)**2+(v-900)**2)/(2*700*700))+290*exp(-((u+3900)**2+(v+1500)**2)/(2*900*900))-30*exp(-((u-DT[0])**2+(v-DT[1])**2)/(2*700*700));return z};
 const share=(u,v)=>{const d=shore(v)-u;return .40-.18*sm(0,2600,d)};   // nearer layers keep more of their colour
 K.group({far:16000,flat:1},()=>{
  const du=50,dv=60;
  for(let v=-3600;v<5200;v+=dv){for(let u=-5200;u<-700;u+=du){const P=(a,b)=>F(a,b,hill(a,b));const z=[hill(u,v),hill(u+du,v),hill(u+du,v+dv),hill(u,v+dv)];
    if(max(...z)<-6)continue;const cu=u+du/2,cv=v+dv/2,dd=shore(cv)-cu,pres=cv>-250&&cv<3000&&dd<650,wild=cv>=3000,n=vn(cu*.02,cv*.02),hs=share(cu,cv);
    // the Presidio's woods (dark green, cypress and eucalyptus), the city's streets and roofs (grey-buff, mottled), gold grass beyond Land's End, a sand strip at the water
    let c=dd<60?[.30+.06*n,.30+.05*n,.24]:pres?[.20+.06*n,.27+.06*n,.17]:wild?[.66+.08*n,.56+.06*n,.34]:[.54+.14*n,.52+.12*n,.48+.10*n];
    K.q4(P(u,v+dv),P(u+du,v+dv),P(u+du,v),P(u,v),[0,0],[0,0],[0,0],[0,0],[...c,hs],33,[0,0,1])}
   if(((v+3600)/dv)%5===4)K.put()}
  K.put();
  let sd=seed;seed=4242;
  const blk=(u,v,w,l,ht,c,roof,ang=0)=>{const z=hill(u,v),ca=cos(ang),sa=sin(ang),hs=share(u,v);K.box((a,b,zz)=>F(u+a*ca-b*sa,v+a*sa+b*ca,zz),-w/2,-l/2,z-3,w/2,l/2,z+ht,[...c,hs],33,0,[...roof,hs],33)};
  const PAINT=[[.98,.95,.88],[.94,.86,.72],[.86,.90,.94],[.96,.84,.80],[.88,.92,.84],[.98,.92,.80],[.90,.88,.86]],ROOF=[[.50,.48,.46],[.62,.40,.32],[.44,.46,.50]];
  // Harbour Heights: terraces of narrow row houses on streets that climb the hill straight, as in the city's grid; bay windows read as the paint changes
  for(let sv=-1500;sv<-150;sv+=46)for(let su=-2400;su<-1300;su+=7.5){const v=sv+(hsh(su,sv)-.5)*3,d=shore(v)-su;if(d<70||hsh(su*.3,sv*.7)<.08)continue;
   const z=hill(su,v);if(z<8)continue;const i=floor(hsh(su,sv+1)*PAINT.length);blk(su,v,6.6,13,8+4*hsh(sv,su),PAINT[i],ROOF[floor(hsh(sv,su+3)*3)]);blk(su,v+23,6.6,13,8+4*hsh(sv+1,su),PAINT[(i+3)%PAINT.length],ROOF[floor(hsh(sv+2,su)*3)])}
  K.put();
  // the rest of the city: blocks of three to six storeys in the grid, larger and greyer towards downtown, towers there
  for(let i=0;i<2400;i++){const v=-3500+rnd()*6400,u=-5000+rnd()*3800,d=shore(v)-u;if(d<60||(v>-250&&d<650)||v>3000)continue;
   const dt=exp(-((u-DT[0])**2+(v-DT[1])**2)/(2*520*520)),w=14+rnd()*18,l=14+rnd()*18,ht=dt>.3?24+rnd()*150*dt:9+rnd()*12,g=rnd();
   const c=dt>.3?(g<.45?[.58,.66,.74]:[.84,.82,.78]):PAINT[floor(g*PAINT.length)];blk(u,v,w,l,ht,c,dt>.3?[.40,.42,.46]:ROOF[floor(rnd()*3)]);
   if(dt>.6&&rnd()<.3){const z=hill(u,v)+ht;K.post(F(u,v,z),F(u,v,z+ht*.25),w*.32,[...c,share(u,v)],4,.4,33)}if(i%60===59)K.put()}
  // the Ferry Building's clock tower at the water east of the Heights, and Coit-like tower on the Heights' top
  {const v=-1900,u=shore(v)-22,hs=share(u,v);K.box((a,b,z)=>F(u+a,v+b,z),-26,-80,0,26,80,14,[.92,.88,.80,hs],33);K.box((a,b,z)=>F(u+a,v+b,z),-6,-6,14,6,6,62,[.95,.92,.84,hs],33);K.box((a,b,z)=>F(u+a,v+b,z),-3.5,-3.5,62,3.5,3.5,72,[.86,.82,.74,hs],33)}
  {const [u,v]=HH,z=hill(u,v);K.post(F(u,v,z-2),F(u,v,z+62),5.2,[.95,.93,.88,share(u,v)],10,4.6,33)}
  seed=sd;K.put()});
}

// ----- (polish v2) the Big Sur stretch, A.bs0 to A.bs1: the road on its ledge high over the surf (the cliffs, the rock walls, the stone guard wall and the
// stacks come from land.js's tables). Here: Monterey cypress leaning off the cliff tops, wind-cut, in clumps; scrub and rocks on the ledges of the walls
function bigSur(){K.group({far:1400},()=>{let n=0;
 for(let s=A.bs0+30;s<A.bs1-30;s+=26){
  // sea side: between the guard wall and the cliff's edge
  if(hsh(s,1)<.62){const x=-(9+hsh(s,2)*9),p=at(s+hsh(s,3)*12,x);if(!keepOff(p[0],p[1])){const z=ground(p[0],p[1]);if(gCo&&-gE<gCo[0]-gCo[1]-2){const m=1+floor(hsh(s,4)*3);
   for(let j=0;j<m;j++){const u=p[0]+(hsh(s,j+5)-.5)*7,v=p[1]+(hsh(j,s)-.5)*7,zz=ground(u,v),h=7+hsh(s+j,9)*8;if(typeof TREES!=='undefined')TREES.cypress(u,v,zz,h,[cos(heading(s)),-sin(heading(s))]);else oak(u,v,zz,h*.6)}}}}
  // land side: shrubs and boulders on the cut's ledges
  for(let i=0;i<3;i++){const x=9+hsh(s,i+11)*30,p=at(s+hsh(i,s)*20,x);if(keepOff(p[0],p[1]))continue;const z=ground(p[0],p[1]);if(gNear<7.5)continue;
   if(hsh(s,i+20)<.6)shrub(p[0],p[1],z-.1,.6+hsh(s,i+21)*1.2,[.36+.1*hsh(i,s),.44,.28]);else boulder(p[0],p[1],z-.3,.4+hsh(s,i+22)*1.2,floor(hsh(s,i)*9999),[.5,0,1,1],26)}
  if(++n%8===0)K.put()}
 K.put()})}
// (polish) Ascension Head's skyline, seen from the Cove road a kilometre off: crags breaking the crest and the steep faces, wind-shaped cypress along the top
function ascHead(){K.group({far:3200},()=>{let n=0;
 for(let i=0;i<420;i++){const a=hsh(i,1)*TAU,rr=.15+hsh(i,2)*1.25,u=340+cos(a)*rr*220,v=-40+sin(a)*rr*260;if(u<70||abs(v)<40&&u<BR.portal+30)continue;
  const [x,y]=brXY(u,v),z=ground(x,y);if(z<20)continue;
  if(rr>.7&&hsh(i,3)<.55){const r=7+hsh(i,4)*13;boulder(x,y,z-r*.35,r,i*31+7,[.25+.05*hsh(i,5),.23+.04*hsh(i,5),.20],8)}
  else if(rr<1.05&&typeof TREES!=='undefined'){const m=1+floor(hsh(i,6)*3);for(let j=0;j<m;j++){const xx=x+(hsh(i,j+7)-.5)*14,yy=y+(hsh(j,i+7)-.5)*14;TREES.cypress(xx,yy,ground(xx,yy)-.3,11+hsh(i,j+9)*10,[cos(BR.h+.6),-sin(BR.h+.6)])}}
  if(++n%20===0)K.put()}
 K.put()})}
