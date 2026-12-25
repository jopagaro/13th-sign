// ---------- THE LONG WAY HOME: the line of metres (approved route, 24 Dec: "Yes, the full route", docs/polish/shots/pisces-map/proposed-route.png) ----------
// One drive on the world's own roads, a metre at a time, in Keep Up's world (x, y as Keep Up has them; heights + PZ, so the sea is at -5 as this page
// has always had it). Nothing of another page's road is copied here: each piece is read from that road's own code (KROAD: Keep Up's road, its
// Ascension Head, Harbour Heights' harbour way; LWH_ROADS: the old state road as the world map has it and Aries' streets, as pku-src/gen.py reads them).
//   1 old     from the observatory's gate down the old state road (the world map's, over Blackwell's Mountain) and its 1911 bore to Ascension Head
//   2 bridge  south over the Ascension Bridge on Keep Up's road (Keep Up 4872 to 6210), in the fog lying on the strait
//   3 town    Keep Up's downtown, Friday's road: Bridge Plaza, Meridian, Union, City Hall, Marlowe Street to the real Altair (6210 to 8900)
//   4 kess    Aries' streets from Altair's kerb: Kessler Street past Siberia's door, Slip Road, the quay to Orpheus (Aries 0 to 1085)
//   5 harb    the harbour front, the one new road: west along the inner harbour under the Presidio woods to the headland tunnel (the approved plan)
//   6 tunnel, coast   this page's own bore through the headland and its strait-shore road, where they were (only its end is new: down off the cliffs)
//   7 emb     Aries' Embarcadero (2345 to 2770) past the piers, then the harbour way backwards (../shared/ways-line.js): up Pier Street, along Front
//             Street, left at Keep Up's 6880 crossroads; the bridge's plaza is 33 m above the Embarcadero, so the way up to it is Keep Up's ramp
//   8, 9 back Keep Up's road backwards from 6880, as the race home and Virgo drive it: the ramp, Bridge Plaza, north over the bridge at dawn, round
//             Ascension Head, the two Blackwood tunnels, the pass, Summit Gas, the Academy gates, the lane, to the turnout short of the Lodge Gate
// Every leg is joined to the next by a smooth bend (fillet below); nothing is cut.
const PZ=-KROAD.seaZ-5;                          // this page's z = Keep Up's z + PZ
KROAD.KX.j=8950;KROAD.KX.cut=4;                  // Keep Up's road and town as far as Altair's block; past it Kessler Street and the docks are this page's
{const H=KROAD.HEAD;H.armOpen=false;H.island=true;H.arm=false;H.bore=0;H.cap=true;H.shore=false;H.coast=false}   // nobody drives the 1911 bore: its far end is shut by the dark (as Capricorn has it)
const KS=(ku,x=0)=>{const p=KROAD.kAt(ku,x);return [p[0],p[1],p[2]+PZ]};
KROAD.place(KS(KROAD.KX.j),KROAD.kHeading(KROAD.KX.j)+PI);   // Keep Up's world is this one: no turn, only the heights moved (PZ)
const CITYZ=KROAD.cityZ+PZ;                       // downtown's street level here
let LINE_BEND=null;
const LINE=(()=>{
 const R=PI/180,P=[],TAG=[];                     // points about a metre apart, and with each {leg, ku, dir, as, c, own}
 const put=(p,t)=>{P.push(p);TAG.push(t)};
 const hdg=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]);
 // ----- assembled, each join a fillet: the last `a` metres of one and the first `b` of the next replaced by a smooth bend -----
 // A piece: points with their tags. join() drops `a` points from the end so far and `b` from the start of the next, and lays a cubic between,
 // its handles along the two headings; heights are eased across it
 const join=(next,a,b,tag)=>{for(let i=0;i<a;i++){P.pop();TAG.pop()}const p0=P[P.length-1],h0=hdg(P[P.length-2],p0),q=next[b][0],h1=hdg(next[b][0],next[b+1][0]);
  const L=hypot(q[0]-p0[0],q[1]-p0[1]),k=L*.42,c1=[p0[0]+sin(h0)*k,p0[1]+cos(h0)*k],c2=[q[0]-sin(h1)*k,q[1]-cos(h1)*k],F=[];
  for(let i=1;i<400;i++){const t=i/400,u=1-t,x=u*u*u*p0[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*q[0],y=u*u*u*p0[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*q[1];F.push([x,y])}
  let acc=0,last=p0;for(const f of F){acc+=hypot(f[0]-last[0],f[1]-last[1]);last=f;if(acc>=1){const t=sm(0,1,F.indexOf(f)/400);put([f[0],f[1],mix(p0[2],q[2],t)],{...tag});acc=0}}
  for(let i=b;i<next.length;i++)put(next[i][0],next[i][1])};
 // ----- 1. the old state road as the world has it (LWH_ROADS.oldState: the approved map's line and the far world's land under it, campus metres),
 // from the last of Conrad's road over the top, past the observatory, down Blackwell's Mountain to Ascension Head; smoothed (Chaikin), a metre apart
 const old=(()=>{const O=LWH_ROADS.oldState;let A=O.P.map(([X,Y,h])=>[-1-X,-65-Y,h-5]);   // campus to this world: x = -1 - X, y = -65 - Y, sea at -5
  const top0=A[O.top];
  for(let it=0;it<3;it++){const B=[A[0]];for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1];B.push(a.map((v,k)=>.75*v+.25*b[k]),a.map((v,k)=>.25*v+.75*b[k]))}B.push(A[A.length-1]);A=B}
  const T=[A[0]];let acc=0;for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],d=hypot(b[0]-a[0],b[1]-a[1]);let u=1-acc;while(u<=d){const t=u/d;T.push(a.map((v,k)=>mix(v,b[k],t)));u+=1}acc=d-(u-1)}
  let top=0,b=1e18;T.forEach((p,i)=>{const d=hypot(p[0]-top0[0],p[1]-top0[1]);if(d<b){b=d;top=i}});
  // heights: the land's (eased over 200 m), only ever down from the top, at most 15 in 100 either way, to the 1911 bore's height at its upper end
  // (the map's line crosses the head's hill: the road goes through it in a cutting and the bore, not over it)
  {const Z=T.map(p=>p[2]),n=T.length,zb=KROAD.headWay().z.slice(-1)[0]+PZ,G=.15,Y=new Float64Array(n);
   for(let i=0;i<n;i++){let s=0,w=0;for(let d=-100;d<=100;d+=4){const k=clamp(i+d,0,n-1);s+=Z[k];w++}Y[i]=s/w}
   for(let i=top+1;i<n;i++)Y[i]=min(Y[i],Y[i-1]);
   const L=n-1-top;for(let i=top;i<n;i++)Y[i]=mix(Y[i],zb+(Y[top]-zb)*(n-1-i)/L,sm(top,n-1,i)*.6);   // leaned toward an even fall
   Y[n-1]=zb;for(let i=n-2;i>=top;i--)Y[i]=min(Y[i],Y[i+1]+G);for(let i=top+1;i<n;i++)Y[i]=max(Y[i],Y[i-1]-G);
   for(let i=0;i<top;i++)Y[i]=max(Y[i],Y[top]-.06*(top-i));
   const Y2=Y.slice();for(let i=0;i<n;i++){let s=0,w=0;for(let d=-30;d<=30;d++){const k=clamp(i+d,0,n-1);s+=Y2[k];w++}Y[i]=s/w}
   for(let i=0;i<n;i++)T[i][2]=Y[i]}
  // the corners, for the story (Conrad's "Nineteen" becomes one of them) and the chevrons: where the heading turns more than 20 degrees in 60 m
  const H=T.map((p,i)=>{const a=T[max(0,i-1)],c=T[min(T.length-1,i+1)];return atan2(c[0]-a[0],c[1]-a[1])});for(let i=1;i<H.length;i++){while(H[i]-H[i-1]>PI)H[i]-=TAU;while(H[i]-H[i-1]<-PI)H[i]+=TAU}
  const corners=[];for(let i=top+30;i<T.length-30;){const d=H[min(T.length-1,i+30)]-H[max(0,i-30)];if(abs(d)>20*R){let j=i;while(j<T.length-31&&abs(H[j+30]-H[j-30])>12*R)j++;corners.push([i-30-top,j+30-top,(H[min(T.length-1,j+30)]-H[i-30])/R]);i=j+30}else i+=5}
  return {T,top,corners}})();
 // the start line: the observatory's gate, 60 m below the top on the road down (the grid and the dome's terrace behind it)
 const GATE=old.top+60;
 // where it meets the head: Keep Up's piece has the 1911 bore's upper end (the head's way, backwards); the old road is let go 150 m short of it and
 // a bend carries it round into the bore (join, below)
 // It ends as the map has it, on Keep Up's road at the mouth of its second tunnel (Keep Up 4720): one right-hand bend (a circle tangent to the road and
 // to Keep Up's line there) turns it onto Keep Up's road, which carries it round Leo's island onto the deck as Keep Up has it
 const cr=(a,b)=>a[0]*b[1]-a[1]*b[0];
 const bend=(()=>{let best=null;for(let kj=4730;kj<=4800;kj+=2){const KP=KS(kj),h2=KROAD.kHeading(kj),u2=[sin(h2),cos(h2)];let b=null;
   for(let i=old.T.length-2;i>old.T.length-600;i--){const p=old.T[i],q=old.T[i+1],l=hypot(q[0]-p[0],q[1]-p[1]),u1=[(q[0]-p[0])/l,(q[1]-p[1])/l];
    let th=h2-atan2(u1[0],u1[1]);while(th<-PI)th+=TAU;while(th>=PI)th-=TAU;if(th<.15)continue;const den=cr(u1,u2);if(abs(den)<1e-6)continue;
    const t=cr([KP[0]-p[0],KP[1]-p[1]],u2)/den,X=[p[0]+u1[0]*t,p[1]+u1[1]*t],t2=(KP[0]-X[0])*u2[0]+(KP[1]-X[1])*u2[1];if(t<=0||t2<=0)continue;
    const e=abs(t-t2);if(!b||e<b.e)b={i,th,u1,t,e,R:t/tan(th/2)}}
   if(b&&b.e<1.5&&b.R<=90&&(!best||b.R>best.R))best={...b,ku:kj}}return best})();
 const cut=bend.i,kj=bend.ku;
 old.T.slice(0,cut+1).forEach((p,i)=>put(p,{leg:i<GATE?'pre':'old',c:i-old.top}));
 {const p=old.T[cut],z0=p[2],{R,th,u1}=bend,c=[p[0]+u1[1]*R,p[1]-u1[0]*R],a0=atan2(p[0]-c[0],p[1]-c[1]),n=Math.ceil(R*th),zj=KS(kj)[2];
  for(let k=1;k<n;k++){const a=a0+th*k/n;put([c[0]+sin(a)*R,c[1]+cos(a)*R,mix(z0,zj,(k/n+sm(0,1,k/n))/2)],{leg:"old",fil:1})}}
 for(let ku=kj;ku<=4872;ku++)put(KS(ku),{leg:'old',ku,dir:1});
 LINE_BEND=bend;
 const cap={corners:old.corners,gate:GATE-old.top};
 // ----- 2, 3. Keep Up's road forward, over the bridge and through downtown to Altair -----
 for(let ku=4873;ku<=LWH_ROADS.ariesKU;ku++)put(KS(ku),{leg:ku<6210?'bridge':'town',ku,dir:1});
 // ----- 4. Aries' streets, as Aries lays them: from Keep Up's metre ariesKU on Keep Up's heading there, bends a metre at a time -----
 const AR=(()=>{const k0=LWH_ROADS.ariesKU,p0=KROAD.kAt(k0),h0=KROAD.kHeading(k0),B=LWH_ROADS.ariesBends,H=s=>{let h=h0;for(const [a,b,y] of B)h+=y*sm(a,b,s);return h};
  const T=[];let x=p0[0],y=p0[1];for(let j=0;j<=3000;j++){T.push([x,y,CITYZ]);const h=H(j+.5);x+=sin(h);y+=cos(h)}return {T,H,at:s=>T[clamp(round(s),0,T.length-1)]}})();
 // ----- 5. the harbour front: the approved plan's anchors (campus km, docs/polish/tools/pisces-map/maps.py NEW), smoothed -----
 const campusKU=([X,Y])=>[-1-X*1000,-65-Y*1000];
 const TUN={p:[3957.746,5442.451],h:253.99*R};    // where this page's headland tunnel has always started, in Keep Up's world (pisces-map place.py)
 const NEW=(()=>{let A=[[2390.7,5898.7],...[[-2.62,-5.76],[-2.95,-5.75],[-3.3,-5.74],[-3.62,-5.70],[-3.86,-5.62]].map(campusKU),TUN.p];
  for(let it=0;it<4;it++){const B=[A[0]];for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1];B.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]])}B.push(A[A.length-1]);A=B}
  return A})();
 // ----- 6. this page's tunnel and coast legs, as planned since they were made: [s, m] straight or [c, m, degrees + right] -----
 const TC=[['c',150,-16],['s',150],                                                       // the bore through the headland
  ['s',140],['c',170,34],['s',210],['c',200,-52],['s',140],['c',150,64],['s',240],['c',240,-34],['s',180]];   // the coast road, to where it leaves the cliffs' line
 const tc=(()=>{const out=[];let h=TUN.h,p=TUN.p.slice();out.push(p.slice());for(const it of TC){if(it[0]==='s'){for(let i=0;i<it[1];i++){p=[p[0]+sin(h),p[1]+cos(h)];out.push(p.slice())}continue}
  const L=it[1],d=it[2]*R;for(let i=0;i<L;i++){const t=(i+.5)/L;h+=d/L*2*sin(PI*t)**2;p=[p[0]+sin(h),p[1]+cos(h)];out.push(p.slice())}}return out})();
 // the coast's heights (as they were: the top of the beach, up onto the cliffs), coming down later to the Embarcadero (heights() below)
 const coastZ=c=>6.5+32*sm(420,1000,c)+12*sin(c*.0042+.4)*sm(900,1300,c)-7*sin(c*.0091)*sm(1000,1400,c);
 // ----- 7. the harbour way (Libra's), from Pier Street's foot to Keep Up's 6880 crossroads, backwards -----
 KROAD.HL.make(KROAD.kAt);const WY=KROAD.WAYS.make(KROAD.kAt),HB=WY.harbor.T,near=(T,q,i0=0,i1=T.length)=>{let b=1e18,k=i0;for(let i=i0;i<i1;i++){const d=(T[i][0]-q[0])**2+(T[i][1]-q[1])**2;if(d<b){b=d;k=i}}return k};
 const iX=near(HB,KROAD.kAt(6880)),iE=near(HB,[1401,4897.5],iX);
 // 4: Aries from metre 1, joined straight on (it starts on Keep Up's line at Altair)
 for(let s=1;s<=1090;s++)put(AR.at(s),{leg:'kess',as:s});
 // 5: the harbour front, from the quay's corner by Orpheus's street, round the head of the inner harbour, to the hairpin at the headland's portal
 {const T=[];let acc=0,last=NEW[0];T.push([[...NEW[0],CITYZ],{leg:'harb'}]);for(const p of NEW){acc+=hypot(p[0]-last[0],p[1]-last[1]);last=p;if(acc>=1){T.push([[p[0],p[1],CITYZ],{leg:'harb'}]);acc=0}}
  join(T,34,74,{leg:'harb'});
  // 6: into the headland's bore, round a hairpin from the harbour front (the bore's line is where it was)
  const C=tc.map((p,i)=>[[p[0],p[1],i<=300?mix(2.5,6.5,sm(0,300,i)):coastZ(i-300)],{leg:i<300?'tunnel':'coast',c:i-300}]);
  while(P.length&&hypot(P[P.length-1][0]-TUN.p[0],P[P.length-1][1]-TUN.p[1])<1)P.pop(),TAG.pop();
  join(C,150,0,{leg:'harb'});
  // 7: off the end of the coast road down to Aries' Embarcadero at its 2345 (where Market Hall's kerbs begin), along it to 2770
  const E=[];for(let s=2345;s<=2770;s++)E.push([AR.at(s),{leg:'emb',as:s}]);join(E,0,0,{leg:'coast',fil:1});
  // on along the harbour way backwards: Pier Street's corner, Pier Street, Front Street; the last 16 m before the crossroads become the turn
  const Hb=[];for(let i=iE;i>=iX+16;i--)Hb.push([[HB[i][0],HB[i][1],HB[i][2]+PZ],{leg:'emb',hw:i}]);join(Hb,24,24,{leg:'emb'});
  // 8, 9: left onto Keep Up's road at 6880 and back along it all the way, into the car park past the Lodge Gate
  const K=[];for(let ku=6880;ku>=-150;ku--)K.push([ku>=-60?KS(ku):add(KS(-60),[0,ku+60,0]),{leg:'back',ku,dir:-1}]);join(K,0,16,{leg:'emb'})}
 return {P,TAG,cap,AR,NEW,TUN,HB,iX,iE,WY}})();
// ---------- the line as the kit wants it: track[] a metre apart from roadStart, heading(s), height(s), at(s, x, z) ----------
const track=[],hd=[],hz=[],TAGS=[];
let roadStart=0;
{const {P,TAG}=LINE;let acc=0;const S=[[...P[0]]];const T=[TAG[0]];   // re-laid exactly a metre apart along the line
 for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-6)continue;let u=1-acc;while(u<=d+1e-9){const t=u/d;S.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]);T.push(t<.5?TAG[i-1]:TAG[i]);u+=1}acc=d-(u-1)}
 for(let i=0;i<S.length;i++){track.push(S[i]);TAGS.push(T[i])}}
// metre 0 is the start line at the observatory's gate (the kit stands the cars on 0 until the lights)
roadStart=-TAGS.findIndex(t=>t.leg==='old');
const trackEnd=roadStart+track.length-1;
// heights: the old state road, the head and Keep Up's roads as their own pages have them; this page's own pieces eased (fillet heights, the coast's
// way down off the cliffs to the Embarcadero)
{const sOf=f=>{const i=TAGS.findIndex(f);return i<0?null:i+roadStart};
 const a=sOf(t=>t.leg==='coast'&&t.c>=1150),b=sOf(t=>t.leg==='emb'&&t.as>=2345);
 for(let s=a;s<=b;s++){const i=s-roadStart;track[i][2]=mix(track[i][2],CITYZ,(1-cos(PI*clamp((s-a)/(b-a))))/2)}
 // the harbour front: level along the quay's height, up to the bore's 2.5 at the portal
 const h0=sOf(t=>t.leg==='harb'),h1=sOf(t=>t.leg==='tunnel');for(let s=h0;s<h1;s++){const i=s-roadStart;track[i][2]=mix(CITYZ,2.5,sm(h1-420,h1,s))}
 // smoothing where pieces meet that have no road of another page's under them
 const own=i=>{const t=TAGS[i];return !(t.ku!=null||t.head||t.leg==='pre'||t.leg==='old'||t.hw!=null||t.leg==='emb'&&t.as!=null)};
 const Z=track.map(p=>p[2]);for(let i=0;i<track.length;i++)if(own(i)){let s=0,w=0;for(let d=-20;d<=20;d+=2){const j=clamp(i+d,0,track.length-1),k=1-abs(d)/22;s+=Z[j]*k;w+=k}track[i][2]=s/w}}
for(let i=0;i<track.length;i++){const a=track[max(0,i-1)],b=track[min(track.length-1,i+1)];hd.push(atan2(b[0]-a[0],b[1]-a[1]));hz.push(track[i][2])}
for(let i=1;i<hd.length;i++){while(hd[i]-hd[i-1]>PI)hd[i]-=TAU;while(hd[i]-hd[i-1]<-PI)hd[i]+=TAU}
const tagAt=s=>TAGS[clamp(round(s)-roadStart,0,TAGS.length-1)];
const tab=(T,s)=>{let u=clamp(s-roadStart,0,T.length-1.001),i=floor(u);return mix(T[i],T[i+1],u-i)};
const heading=s=>tab(hd,s),height=s=>tab(hz,s);
const grade=s=>(height(s+1)-height(s-1))*.5;
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan(grade(s)))));
// where on the line: first and last metre of each leg, a Keep Up metre's place (either way along it), an Aries metre's, a coast metre's
const LEGS=(()=>{const o={};TAGS.forEach((t,i)=>{const s=i+roadStart,L=o[t.leg]||(o[t.leg]={a:s,b:s});L.b=s+1});return o})();
const sOfKu=(ku,dir)=>{for(let i=0;i<TAGS.length;i++){const t=TAGS[i];if(t.ku!=null&&t.dir===dir&&(dir>0?t.ku>=ku:t.ku<=ku))return i+roadStart}return null};
const sOfAs=as=>{for(let i=0;i<TAGS.length;i++){const t=TAGS[i];if(t.as!=null&&t.as>=as)return i+roadStart}return null};
const sOfC=c=>{for(let i=0;i<TAGS.length;i++){const t=TAGS[i];if(t.leg==='coast'&&t.c!=null&&t.c>=c)return i+roadStart}return null};
// Keep Up's metre under a metre of this line ({ku, dir}), or null off Keep Up's road
const kuAt=s=>{const t=tagAt(s);return t.ku!=null?t:null};
