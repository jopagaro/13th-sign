// ---------- SAGITTARIUS: what stands along the coast highway, so the long fast stretch from the T to the bay keeps changing: gravel turnouts on the sea side
// where the rail opens (TURNOUTS), the vista point with its wall, benches and a coin telescope, ranch driveways with their mailboxes, two ranch gates
// behind cattle guards with barbed wire along the hill, more cypress windbreaks, a parked car or two, and spray blown up off the rocks and the stacks ----------
// Only the land beside the road changes: the road's shape, widths and the drivable half are as road.js has them. Called from buildRoad() after furniture().
// Placement is by hsh() or by its own stream of rnd() (the page's seed is put back afterwards), so nothing else on the page moves.

// [from, to, side, widest metres beyond the paving]; the last is the vista point. The rail on the sea side stops where they are (railGap)
const TURNOUTS=[[3280,3370,-1,4.2],[6170,6260,-1,4.2],[7560,7640,-1,4.2],[4320,4460,-1,12]],VISTA=TURNOUTS[3];
const railGap=s=>TURNOUTS.some(([a,b])=>s+8>a+3&&s<b-3);
// ranch driveways on the hill side: [s, how far up the hill, mailboxes, gate (1) or none]
const DRIVES=[[3040,34,3,0],[3880,30,1,1],[4760,36,2,0],[5310,28,1,1],[6960,38,4,0]];
const RSTONE=[.60,.56,.50],WIRE=[.10,.10,.10],FENCEP=[.56,.50,.44],GATEW=[.66,.60,.52];

// the height of what is drawn beside the road at s, d metres out on side e: the paving, the verge strip of verges() (to 11.5 m), then the land itself
function sideZ(s,d,e){const w=pavedAt(s),r=at(s,e*min(d,w))[2];
 if(d<=w-.05)return r;
 const r0=at(s,e*(w+1.2))[2]-.07;if(d<=w+1.2)return mix(r-.015,r0,(d-w+.05)/1.25);
 const p=at(s,e*11.5),r1=min(ground(p[0],p[1]),p[2]+1.6)+.02;if(d<=11.5)return mix(r0,r1,(d-w-1.2)/(11.5-w-1.2));
 const q=at(s,e*d);return ground(q[0],q[1])}
const sideP=(s,d,e,dz=0)=>{const p=at(s,e*d);p[2]=sideZ(s,d,e)+dz;return p};
// how far out the land is safe to use before the cliff's edge (sea side), from the ground's coast numbers
function cliffRoom(s){const p=at(s,-14);ground(p[0],p[1]);return gCo?gCo[0]-gCo[1]-3:99}
// keep a driveway off a telephone pole (every 46 m from SG.hwy+80) and a guide post (every 40 m)
function clearSpot(s){for(let i=0;i<6;i++){const m=((s-(SG.hwy+80))%46+46)%46,g=((s%40)+40)%40;if(m<5||m>41||g<3.5||g>36.5)s+=7;else break}return s}

// ----- a turnout: gravel from the paving's edge out to the rail line and beyond, tapered at each end; white posts along its outer edge -----
function turnout([s0,s1,e,W]){const T=15,wid=s=>min(W,max(0,cliffRoom(s)-pavedAt(s)))*sm(s0,s0+T,s)*sm(s1,s1-T,s);
 for(let s=s0;s<s1;s+=2){const b=s+2,wa=pavedAt(s),wb=pavedAt(b),A=wid(s),B=wid(b);if(A<.05&&B<.05)continue;
  for(let j=0;j<2;j++){const f=j/2,g=(j+1)/2,P=(t,w,a,q)=>sideP(t,w-.05+a*q,e,.035);
   K.q4(P(s,wa,A,f),P(b,wb,B,f),P(b,wb,B,g),P(s,wa,A,g),[A*f-2.1,s],[B*f-2.1,b],[B*g-2.1,b],[A*g-2.1,s],[0,0,.55,1],26,[0,0,1])}}
 // white posts with a black band along the outer edge, a boulder or two at the ends
 for(let s=s0+8;s<s1-6;s+=9){const d=pavedAt(s)+wid(s)+.4;if(wid(s)<1.5)continue;const p=sideP(s,d,e);K.post(add(p,[0,0,-.4]),add(p,[0,0,1.0]),.06,POSTW,4);K.post(add(p,[0,0,.72]),add(p,[0,0,.9]),.063,[.06,.06,.07],4)}
 for(const s of [s0+5,s1-5]){const d=pavedAt(s)+1.4,p=sideP(s,d,e);boulder(p[0],p[1],p[2]-.25,.55+.3*hsh(s,e),floor(s),[.74,.70,.62])}}

// ----- where the rail stops for a turnout: a turned-down end, the last post -----
function railEnds(){const ends=[];let was=false;for(let s=SG.hwy;s<SG.fork;s+=8){if(s>5700&&s<5990){was=false;continue}const g=railGap(s);if(g&&!was&&s>SG.hwy)ends.push([s,1]);if(!g&&was)ends.push([s,-1]);was=g}
 for(const [s,dir] of ends){const a=pavedAt(s)+.55,e=-1,P=(t,x,z)=>at(t,e*x,z);K.post(P(s,a+.22,-.5),P(s,a+.22,.78),.09,POSTW,6,.085);
  // the end of the steel strip sloping down into the ground over three metres, flared away from the road
  for(const [z0,z1] of [[.40,.50],[.50,.62],[.62,.72]])K.q(P(s,a,z1),P(s+dir*3,a+.6,z1*.25-.25),P(s+dir*3,a+.6,z0*.25-.25),P(s,a,z0),STEEL,16)}}

// ----- the vista point: a paved lot on the sea side, stalls marked, a low stone wall along its outer edge, benches, a telescope; the board ahead of it -----
function vista(){const [s0,s1,e,W]=VISTA,T=22,wid=s=>min(W,max(0,cliffRoom(s)-pavedAt(s)))*sm(s0,s0+T,s)*sm(s1,s1-T,s);
 const Z=(s,d)=>max(sideZ(s,d,e)+.05,at(s,e*min(d,pavedAt(s)))[2]-.035),P=(s,d,dz=0)=>{const p=at(s,e*d);p[2]=Z(s,d)+dz;return p};
 for(let s=s0;s<s1;s+=3){const b=s+3,wa=pavedAt(s)-.05,wb=pavedAt(b)-.05,A=wid(s),B=wid(b);if(A<.05&&B<.05)continue;const n=4;
  for(let j=0;j<n;j++){const f=j/n,g=(j+1)/n;K.q4(P(s,wa+A*f),P(b,wb+B*f),P(b,wb+B*g),P(s,wa+A*g),[wa+A*f+20,s],[wb+B*f+20,b],[wb+B*g+20,b],[wa+A*g+20,s],[0,0,0,1],1,[0,0,1])}
  // the wall on the outer edge: inner face, top, outer face down to the land (the lot stands up out of the slope where the land falls)
  if(A>2&&B>2){const da=wa+A,db=wb+B,h=.62,t=.45;const ia=P(s,da),ib=P(b,db),oa=P(s,da+t),ob=P(b,db+t),ga=sideZ(s,da+t,e)-.3,gb=sideZ(b,db+t,e)-.3;
   K.q(add(ia,[0,0,h]),add(ib,[0,0,h]),ib,ia,RSTONE,29,[s/1.5,-h/1.5,b/1.5,0]);
   K.q(add(oa,[0,0,h+.06]),add(ob,[0,0,h+.06]),add(ib,[0,0,h+.06]),add(ia,[0,0,h+.06]),mul(RSTONE,1.08),29,[s/1.5,0,b/1.5,t/1.5]);
   K.q(add(ob,[0,0,h]),add(oa,[0,0,h]),[oa[0],oa[1],min(ga,oa[2]-.3)],[ob[0],ob[1],min(gb,ob[2]-.3)],RSTONE,29,[b/1.5,-h/1.5,s/1.5,(oa[2]-min(ga,oa[2]-.3))/1.5])}}
 // stall lines across the inner part of the lot
 for(let s=s0+T+4;s<s1-T-4;s+=3.2){const d0=pavedAt(s)+wid(s)-5.6,d1=d0+5;if(wid(s)<9)continue;const a=P(s,d0,.012),b=P(s,d1,.012),c=P(s+.12,d1,.012),d=P(s+.12,d0,.012);K.q(a,b,c,d,[1.45,1.43,1.36],5,[0,0,1,1],[0,0,1])}
 // benches looking out to sea, and a coin telescope on its post
 const out=s=>pavedAt(s)+wid(s)-1.3;
 for(const s of [s0+52,s0+88]){const F=K.frameAt(P(s,out(s)),heading(s));
  for(const v of [-.8,.8])K.box(F,-.25,v-.04,0,.25,v+.04,.45,[.25,.24,.23],16);K.box(F,-.25,-1,.42,.25,1,.48,TIMB,13,1);K.box(F,.26,-1,.48,.32,1,.9,TIMB,13,1)}
 {const s=s0+70,F=K.frameAt(P(s,out(s)+.4),heading(s));K.post(F(0,0,0),F(0,0,1.15),.05,[.18,.24,.22],6);K.box(F,-.28,-.1,1.15,.12,.1,1.35,[.20,.27,.24],16);K.post(F(-.28,0,1.25),F(-.36,0,1.25),.07,[.10,.10,.11],6)}
 board(s0-260,pavedAt(s0-260)+3.4,8,3.6,.45,2.0)}

// ----- a ranch driveway: dirt from the road up the hill, a cattle guard and a five-bar gate in the fence where there is a gate; the mailboxes by the road -----
function driveway([s0,L,boxes,gated]){const s=clearSpot(s0),e=1,hw=2.1,w=pavedAt(s);
 for(let d=w-.1;d<L;d+=2){const d2=min(L,d+2),fade=d>L-6?.8:1;const P=(u,dd)=>{const p=at(s+u,e*dd);p[2]=sideZ(s+u,dd,e)+.05;return p};
  K.q4(P(-hw,d),P(hw,d),P(hw,d2),P(-hw,d2),[-hw,d],[hw,d],[hw,d2],[-hw,d2],[0,0,.5*fade,1],26,[0,0,1])}
 const H=heading(s),M=[.72,.73,.75],C=[[.74,.75,.77],[.07,.07,.08],[.86,.84,.76],[.44,.20,.12]];
 // the mailboxes: on a plank across two posts, each a box with a round top, its door to the road and its red flag
 {const p=sideP(s+hw+2.2,w+1.7,e),F=K.frameAt(p,H),n=boxes,len=.62*n;for(const v of [-len/2+.1,len/2-.1])K.post(F(0,v,-.4),F(0,v,1.0),.055,FENCEP,5,.05,3);K.box(F,-.28,-len/2,.98,.28,len/2,1.04,TIMB,13,1);
  for(let i=0;i<n;i++){const v=-len/2+.31+i*.62,c=C[floor(hsh(s,i)*4)];K.box(F,-.26,v-.12,1.04,.24,v+.12,1.2,c,16);K.post(F(-.26,v,1.2),F(.24,v,1.2),.12,c,6,.12,16);
   if(hsh(i,s)<.6)K.box(F,.12,v+.12,1.1,.16,v+.14,1.42,[1.1,.12,.08],16)}}
 if(!gated)return;
 // the cattle guard: steel rails across the drive over a dark pit, posts at its ends
 {const d0=w+2.4,P=(u,dd,z=0)=>{const p=at(s+u,e*dd);p[2]=sideZ(s+u,dd,e)+.07+z;return p};K.q(P(-hw,d0-.05,-.02),P(hw,d0-.05,-.02),P(hw,d0+1.45,-.02),P(-hw,d0+1.45,-.02),[.04,.04,.04],5,[0,0,1,1],[0,0,1]);
  for(let i=0;i<8;i++){const dd=d0+i*.2;K.post(P(-hw-.1,dd),P(hw+.1,dd),.035,[.30,.30,.32],4,.035,16)}
  for(const u of [-hw-.25,hw+.25])K.post(P(u,d0+.7,-.3),P(u,d0+.7,.35),.09,[.34,.34,.36],6,.09,16)}
 // the gate in the fence, closed: two square posts, five bars and a brace; the barbed wire both ways along the hill
 const dg=11.2,F=K.frameAt(sideP(s,dg,e),H);for(const v of [-hw-.15,hw+.15])K.box(F,-.11,v-.11,-.4,.11,v+.11,1.75,FENCEP,13,1);
 for(let i=0;i<5;i++){const z=.28+i*.27;K.box(F,-.03,-hw,z,.03,hw,z+.09,GATEW,13,1)}{const a=F(0,-hw+.1,.32),b=F(0,hw-.1,1.36);K.post(a,b,.04,GATEW,4,.04,13)}
 fence(s-90,s-hw-.15,dg);fence(s+hw+.15,s+90,dg)}
function fence(a,b,d){let last=null;for(let s=a;s<=b+.01;s+=3){const p=sideP(s,d,1),t=add(p,[0,0,1.25]);K.post(add(p,[0,0,-.4]),t,.055,FENCEP,5,.045,3);
  if(last)for(const z of [.55,.85,1.15])K.post(add(last,[0,0,z]),add(p,[0,0,z-.04]),.009,WIRE,3,.009,16);last=p}}

// ----- spray blown up off the rocks: soft white plumes (the air's mist, kind 2) on the seaward side of the stacks and at the foot of the bluffs -----
function plume(x,y,z0,H,W,a0,al){for(let i=0;i<3;i++){const a=a0+i*PI/3,U=[cos(a),sin(a),0],b=mul(U,W*.18),t=mul(U,W*.5);
 K.q4([x-t[0],y-t[1],z0+H],[x+t[0],y+t[1],z0+H],[x+b[0],y+b[1],z0],[x-b[0],y-b[1],z0],[0,1],[1,1],[1,0],[0,0],[.88,.90,.90,al],2,[0,0,1])}}
function spray(){K.group({far:2500,flat:1,blend:1},()=>{
 for(const [s,e,r,h] of [[2560,30,5.5,16],[2620,64,3,9],[3060,18,4,12],[3520,44,6,19],[3560,80,3,8],[4120,26,4.6,14],[4720,40,3.6,10],[5080,22,5,15],[6560,50,7,22],[6620,92,3,9],[7120,30,4,13]]){
  let w=8;while(w<400&&ground(...at(s,-w).slice(0,2))>-1.2)w+=2;const p=at(s,-w-e),hd=heading(s),L=[-cos(hd),sin(hd)];
  for(let k=0;k<2;k++){const o=k?r*.9:-r*.7,c=[p[0]+L[0]*r*1.15+L[1]*o*.6,p[1]+L[1]*r*1.15-L[0]*o*.6];plume(c[0],c[1],.3,h*(.35+.25*hsh(s,k))+3,r*2.4,hsh(k,s)*PI,.55)}}
 K.put();
 // the bluffs' foot: where the water meets rock, now and then
 let n=0;for(let s=SG.junc+100;s<SG.fork;s+=55){const o=at(s),hd=heading(s),L=[-cos(hd),sin(hd)],g=q=>ground(o[0]+L[0]*q,o[1]+L[1]*q);let prev=g(6),f=null;
  for(let q=7;q<300;q+=1.5){const z=g(q);if(z<0&&prev>=0){f=q;break}prev=z}if(f===null)continue;g(f+4);const rk=gCo?1-gCo[5]:.4;if(hsh(s,7)>.25+.45*rk)continue;
  const q=f+2+4*hsh(s,3),x=o[0]+L[0]*q,y=o[1]+L[1]*q;plume(x,y,.2,4+5*hsh(s,4),6+5*hsh(s,5),hsh(s,6)*PI,.45);if(++n%8===0)K.put()}})}

// ----- the land beside the highway -----
function roadside(){const keep=seed;seed=20061014;
 try{
  K.group({far:900},()=>{for(const t of TURNOUTS.slice(0,3)){turnout(t);K.put()}railEnds();K.put();vista();K.put();
   // the highway's own boards: slower traffic to use the turnouts, and the cattle guard ahead of each ranch gate
   board(3120,pavedAt(3120)+3.4,10,4.0,.5,1.8);board(6000,pavedAt(6000)+3.4,10,4.0,.5,1.8);
   for(const [s,,,g] of DRIVES)if(g)board(s-150,pavedAt(s-150)+3.2,9,3.2,.4,1.6);K.put()});
  K.group({far:700},()=>{for(const d of DRIVES){driveway(d);K.put()}});
  // more windbreaks along the hill, and a short row by the gate at 5310
  K.group({far:1800},()=>{for(const [a,b,d] of [[3560,3700,48],[5250,5300,24],[6260,6420,62],[7330,7440,40]])for(let s=a;s<b;s+=9){const p=at(s,d+(hsh(s,d)-.5)*4),z=ground(p[0],p[1]);if(gNear<12)continue;windCypress(p[0],p[1],z,9+5*hsh(d,s));if(s%45===0)K.put()}});
  spray();
 }finally{seed=keep}}
// cars left at the side of the road: an old four-by-four in a turnout, a saloon at the vista point, its nose to the sea
function parkedCars(){
 const put=(id,s,d,turn,mesh,paint)=>{const z=max(sideZ(s,d,-1)+.05,at(s,-min(d,pavedAt(s)))[2]-.035),p=at(s,-d);CARS[id]={mesh,paint,world:[p[0],p[1],z],h:heading(s)+turn,show:1}};
 put('park0',6214,pavedAt(6214)+2.3,0,'offroad',PAINTS.green);
 put('park1',VISTA[0]+64,pavedAt(VISTA[0]+64)+8.2,-PI/2,'saloon',PAINTS.silver)}
