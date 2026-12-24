// ---------- w3-head (23 Dec): ASCENSION HEAD on the Pisces road, the one piece every page has (../../routes/going-home/kroad.js) ----------
// Keep Up builds the real head and bridge; this road used to cross a bridge of its own and go straight on over a plain headland. Now, from the
// city's end of the deck (Keep Up 6170) it drives Keep Up's own bridge and head backwards: off the deck at 4880, round Leo's island on its west
// side, out of the roundabout up the old state road's cutting and into the 1911 portal beside the harbour tunnel's. The bore goes on (this page's
// own, past the piece's land) and comes out on the hillside below the woods, where the old climb begins. world.js lays its line through here
// (PLAN item 'k'), takes its heights (prhZ) and builds and draws the piece (prhBuild, prhDraw).
const PRH=(()=>{const H=KROAD.HEAD;H.armOpen=true;H.island=true;H.bore=0;H.cap=true;
 const W=KROAD.headWay();return {P:W.P,h:W.h,z:W.z,len:W.len,k0:W.k0,DZ:0,frame:null,out:null,built:false}})();   // the way through (kroad glue headWay)
// this page's metre of the bridge's deck and of the way through, after world.js knows where the deck's end is (s0: Keep Up 4872 there)
function prhPlace(s0){const k=PRH.k0,p=at(s0),DZp=PRH_SEA-KROAD.seaZ;PRH.DZ=DZp;PRH.s0=s0;PRH.end=s0+PRH.len;
 KROAD.placePart([...KROAD.kAt(k,0).slice(0,2),KROAD.kHeight(k)],KROAD.kHeading(k)+PI,[p[0],p[1],KROAD.kHeight(k)+DZp],heading(s0));
 // where the old bore comes out of the piece's land on to this page's hillside
 let sx=PRH.end;for(;sx<PRH.end+600;sx+=2){const q=KROAD.toK(at(sx)),kk=KROAD.kProj(q,4700);if(kk.s<4562||kk.x<-188||kk.x>118)break}PRH.out=sx;
 const o=KROAD.toK([0,0,0]),ux=KROAD.toK([1,0,0]),uy=KROAD.toK([0,1,0]);
 PRH.frame=[-(ux[0]-o[0]),-(uy[0]-o[0]),-(ux[1]-o[1]),-(uy[1]-o[1]),-1-o[0],-65-o[1],-KROAD.DZ-KROAD.seaZ]}
// the line's heights: the deck (Keep Up's, from its city end at s0 - 1302), the way through the head and up the old road (Keep Up's), and the ramp
// up from the Marina to the deck's city end (this page's: r0 at the street's height, 0)
function prhZ(s,s0){const DZp=PRH_SEA-KROAD.seaZ,kz=k=>KROAD.kHeight(k)+DZp,d1=s0-(6170-PRH.k0);
 if(s>=s0)return PRH.z[clamp(round(s-s0),0,PRH.len)]+DZp;if(s>=d1)return kz(PRH.k0+(s0-s));
 return kz(6170)*sm(BR.r0,d1,s)**1.15}
// is this point on the piece's land (where this page draws no ground, trees or houses of its own)?
const prhLand=(x,y)=>PRH.built&&KROAD.headLandZ([x,y,0])!==null;
// this page's ground under the piece: under its land, down to the water round it; up to it at its edges
function prhGround(x,y,z){if(!PRH.built)return z;const L=KROAD.headLand([x,y,0]);if(!L)return z;
 if(L.d<=0)return L.z<SEAZ+.5?min(z,SEAZ-.5):min(z,L.z-3.5);return mix(L.z<SEAZ+.5?min(z,SEAZ-.5):min(z,L.z-1),z,sm(0,90,L.d))}
// builds the piece, and this page's part of the old bore: from the piece's end to its north portal on the hillside, a lamp every 15 m
function prhBuild(){const info=KROAD.buildHead();PRH.built=true;
 const W=4.15,AZ=4.3,CON=[.62,.6,.56],STONE=[.6,.57,.52];
 for(let s=PRH.end-1;s<PRH.out+1;s+=3){const b=s+3,N=10;for(let i=0;i<N;i++){const t0=PI*i/N,t1=PI*(i+1)/N,pa=t=>[-cos(t)*W,sin(t)*W*.62+AZ];
   const [u0,w0]=pa(t0),[u1,w1]=pa(t1),A_=at(s,u0,w0),B_=at(s,u1,w1),C_=at(b,u1,w1),D_=at(b,u0,w0);q(A_,B_,C_,D_,CON,16);q(D_,C_,B_,A_,CON,16)}
  for(const e of [-1,1])q(at(s,e*W,AZ),at(b,e*W,AZ),at(b,e*W,-.1),at(s,e*W,-.1),mul(CON,.94),16);
  if((s-PRH.end)%15<3&&s>PRH.end+6){const lp=at(s,0,AZ+W*.62-.4);glowAt(lp,[1,.72,.42],.12);lampAt(add(lp,[0,0,-.3]),[1,.7,.4],14)}}
 // the portal: dressed stone in the hillside, a round-headed arch, a keystone, the old road's name stone over it
 {const s=PRH.out,[o,A,X]=frame(s),top=prhWallTop(s);const F=(u,v,z)=>[o[0]+X[0]*u+A[0]*v,o[1]+X[1]*u+A[1]*v,o[2]+z];
  for(const e of [-1,1]){const b0=min(e*W,e*(W+16)),b1=max(e*W,e*(W+16));box(o,A,X,-.6,1.4,b0,b1,-.4,top,STONE,16);box(o,A,X,-.8,1.6,b0-.2,b1+.2,top-1.2,top-.4,mul(STONE,1.1),16)}
  const N=12;for(let i=0;i<N;i++){const a0=PI*i/N,a1=PI*(i+1)/N,pt=(a,r)=>[-cos(a)*r,sin(a)*r*.62+AZ];const [x0,z0]=pt(a0,W),[x1,z1]=pt(a1,W);
   q(F(x0,1.4,z0),F(x1,1.4,z1),F(x1,1.4,top),F(x0,1.4,top),STONE,16)}
  box(o,A,X,1.3,1.8,-.55,.55,AZ+W*.62-.3,AZ+W*.62+1.1,mul(STONE,1.15),16);
  // a lamp each side of the arch, as the old portal at the head has
  for(const e of [-1,1]){const lp=F(e*(W+1.4),1.9,3.4);glowAt(lp,[1,.75,.45],.13);lampAt(add(lp,[0,1.2,0]),[1,.72,.42],12);beacons.push({s,p:lp,c:[1,.74,.4],r:.9})}}
 if(testing)console.log('w3-head',JSON.stringify(info),'way',PRH.s0,PRH.end,'portal',PRH.out)}
function prhWallTop(s){let z=9;for(const x of [-8,0,8]){const p=at(s-4,x),L=KROAD.headLand([p[0],p[1],0]);if(L)z=max(z,L.z-p[2]+1.5)}return min(z,40)}
// drawn after this page's own scene, in its air (the fog on the bridge), the 911's lamps on the piece's road and walls
function prhDraw(s,x,yaw,t,a){if(!PRH.built)return;
 KROAD.drawHead(VP,eye,[0,a[0],a[1],a[2],a[3]],t,0,[scene.width,scene.height],{car:{p:at(s,x),h:heading(s)+yaw,on:1},light:{day:0,nite:1,sun:[0,0,1],sunc:[0,0,0],amb:[.16,.19,.26]}})}   // the page's night: the head's rock no brighter than its own hills (page shader's amb)
// the ramp up from the Marina to the deck's city end, as bridge() built it before (its walkways, railing and piers, its lamps); the deck, towers and
// cables from there are the piece's
function prhRamp(){const OR=[.70,.22,.10],CON=[.36,.35,.33],WALK=[.30,.30,.30],P=(s,x,z)=>at(s,x,z);
 for(let s=BR.r0+40;s<BR.d0;s+=4){const b=s+4;for(const e of [-1,1]){
  q(P(s,e*3.5,.0),P(b,e*3.5,.0),P(b,e*6.0,.12),P(s,e*6.0,.12),WALK,5);q(P(s,e*3.5,.14),P(b,e*3.5,.14),P(b,e*3.5,-.02),P(s,e*3.5,-.02),[.5,.5,.48],16);
  q(P(s,e*6.0,1.2),P(b,e*6.0,1.2),P(b,e*6.0,1.12),P(s,e*6.0,1.12),OR,19);post(P(s,e*6.0,.1),P(s,e*6.0,1.2),.035,OR,4,.035,19);
  q(P(s,e*6.1,.15),P(b,e*6.1,.15),P(b,e*6.1,-1.6),P(s,e*6.1,-1.6),CON,16)}}
 for(let s=BR.r0+60;s<BR.d0;s+=48){const z=height(s),g=terZ(...at(s).slice(0,2));if(z-g<3)continue;for(const e of [-1,1])box(at(s,e*4.2,-z+g-1),...frame(s).slice(1),-1.1,1.1,-1.1,1.1,0,z-g-1.6+1,CON,16)}
 for(let s=BR.d0-380;s<BR.d0-20;s+=50)for(const e of [-1,1]){const ss=s+(e>0?25:0),p=at(ss,e*5.6),hp=at(ss,e*4.6,7.2);post(p,add(p,[0,0,7.2]),.07,OR,6,.05,19);post(add(p,[0,0,7.2]),hp,.05,OR,4,.05,19);
  const lp=add(hp,[0,0,-.15]);glowAt(lp,[1,.72,.42],.14);lampAt(add(lp,[0,0,-.3]),mul(SODIUM,1.3),22);beacons.push({s:ss,p:lp,c:SODIUM,r:1.8})}}
