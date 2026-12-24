// ---------- THE RURAL KIT: the farm country along Sunday's hill roads (w4-boatyards, polish wave 4, 23 Dec 2026) ----------
// The things that make a Marin or Sonoma ridge road read as farmed and old rather than as rails and grass: dry-stone walls (the 1870s rock walls that
// still run over these hills, lichened, the coping stones on edge, tumbled in places), hedgerows of coyote brush and bay, galvanised five-bar farm gates
// on heavy posts with their gravel track, rock outcrops breaking through the grass, oak woodland gathered in the folds and lone oaks out on the slopes,
// rows of blue gums planted as windbreaks, a concrete stave silo, and a brown county sign on two posts.
// Used by Aquarius (the race over the Ridge) and the Rivalry (Shore Road, Hale Farm, Gull Point). Same conventions as ../cancer/coastkit.js:
//  - it writes through the page's own day kit (K.q, K.q4, K.tri, K.post, K.box, K.frameAt; materials 5 plain, 8 stone with relief, 16 painted metal,
//    21 earth and gravel, 6 the page's sign picture) and the shared TREES;
//  - it is told the page's road as R = {at(s,x,z), heading(s), ground(x,y)}, so it works in the Rivalry's Saturday metres too (at0, heading0);
//  - it never calls the page's rnd(): every piece takes its numbers from where it stands, so no other random draw on a page moves.
// Every builder takes ok(s,x) (true where it may stand) so a page can keep its views, drives and landmarks clear.
const RURAL=(()=>{
 const h1=(a,b,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};
 let S=1;const seed=(a,b)=>{S=Math.floor(h1(a,b)*2147483646)+1},r=()=>(S=S*16807%2147483647)/2147483647;
 const PI=Math.PI,TAU=PI*2,{cos,sin,abs,min,max,floor,hypot}=Math;
 const STONE=[.54,.53,.50],LICHEN=[.62,.62,.44],DARKST=[.40,.40,.38],GALV=[.74,.76,.76],POST=[.34,.30,.26],GRAVEL=[.80,.74,.64];   // stone dark enough that k 8's courses read (at .86 it read as pale concrete)
 const gp=(R,s,x,dz=0)=>{const p=R.at(s,x);p[2]=R.ground(p[0],p[1])+dz;return p};
 const tone=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
 const okAll=()=>true;
 // ----- a dry-stone wall: a battered body of coursed stone (k 8 reads as stone courses), the coping stones set on edge along its top, odd stones
 // jutting from the face, and where it has tumbled, a gap with the fallen stones in the grass. Follows the ground; x is its middle, w its foot.
 function wall(R,s0,s1,x,o={}){const ok=o.ok||okAll,H=o.h||.95,W=o.w||.66,col=o.col||STONE;seed(s0,x);let run=0;
  for(let s=s0;s<s1;s+=1.6){const t=min(s+1.6,s1);if(!ok(s,x)||!ok(t,x)){run=0;continue}
   const fall=h1(floor(s/9),x,3)<(o.tumble??.07);   // a tumbled stretch, 9 m at a time
   const hA=fall?H*.45:H*(.92+.16*h1(s,x,1)),hB=fall?H*.45:H*(.92+.16*h1(t,x,1)),a=gp(R,s,x),b=gp(R,t,x),e=x<0?-1:1;
   const side=(u,z0,z1,c)=>{const A0=R.at(s,x+u*e),B0=R.at(t,x+u*e);return [[A0[0],A0[1],a[2]+z0],[B0[0],B0[1],b[2]+z0],[B0[0],B0[1],b[2]+z1],[A0[0],A0[1],a[2]+z1]]};
   const ca=tone(h1(s,x,2)<.3?LICHEN:col,.88+.2*h1(s,x,4)),uvS=[s/1.1,0,t/1.1,0];
   // the two faces, battered in to the top; the top between the coping
   {const o_=R.at(s,x+e*W/2),o2=R.at(t,x+e*W/2),i_=R.at(s,x+e*W*.38),i2=R.at(t,x+e*W*.38);
    K.q([i_[0],i_[1],a[2]+hA],[i2[0],i2[1],b[2]+hB],[o2[0],o2[1],b[2]-.25],[o_[0],o_[1],a[2]-.25],ca,8,[s/1.1,-hA/1.1,t/1.1,.25/1.1]);
    const p_=R.at(s,x-e*W/2),p2=R.at(t,x-e*W/2),j_=R.at(s,x-e*W*.38),j2=R.at(t,x-e*W*.38);
    K.q([j2[0],j2[1],b[2]+hB],[j_[0],j_[1],a[2]+hA],[p_[0],p_[1],a[2]-.25],[p2[0],p2[1],b[2]-.25],tone(ca,.94),8,[t/1.1,-hB/1.1,s/1.1,.25/1.1]);
    K.q([j_[0],j_[1],a[2]+hA],[j2[0],j2[1],b[2]+hB],[i2[0],i2[1],b[2]+hB],[i_[0],i_[1],a[2]+hA],tone(ca,.9),8,[s,0,t,.5])}
   // the coping: flat stones on edge, a little uneven, leaning together
   if(!fall)for(let c=s+.05;c<t-.1;c+=.32+.12*r()){const L=.26+.12*r(),p=gp(R,c,x),F=K.frameAt([p[0],p[1],mix(a[2]+hA,b[2]+hB,(c-s)/1.6)-.02],R.heading(c)+(r()-.5)*.25);
    const hh=.18+.14*r(),lean=(r()-.5)*.08;K.q(F(-W*.36,lean,hh),F(W*.36,lean,hh),F(W*.36,0,0),F(-W*.36,0,0),tone(STONE,.62+.4*r()),8,[c,0,c+.5,.3]);
    K.box(F,-W*.36,-L/2+lean,0,W*.36,L/2+lean,hh,tone(h1(c,x)<.25?LICHEN:STONE,.6+.45*r()),8,.5)}
   // throughstones and odd big stones in the face
   if(r()<.45){const c=s+r()*1.4,p=gp(R,c,x),F=K.frameAt(p,R.heading(c)+(r()-.5)*.3),z=.12+r()*.35,L=.35+r()*.3;K.box(F,-W*.6,-L/2,z,W*.6,L/2,z+.16+r()*.12,tone(DARKST,.9+.3*r()),8,.5)}
   if(fall)for(let k=0;k<4;k++){const c=s+r()*1.6,u=x+e*(W*.7+r()*1.4),p=gp(R,c,u,-.05),F=K.frameAt(p,r()*TAU);const L=.25+r()*.3;K.box(F,-L/2,-L*.4,0,L/2,L*.4,.14+r()*.12,tone(STONE,.75+.3*r()),8,.5)}
   run++}}
 const mix=(a,b,t)=>a+(b-a)*t;
 // ----- a hedgerow: coyote brush in a ragged line, bay laurel standing up out of it now and then, blackberry tumbling at its foot
 function hedge(R,s0,s1,x,o={}){const ok=o.ok||okAll,TR=typeof TREES!=='undefined'?TREES:null;if(!TR)return;seed(s0,x+1);
  for(let s=s0;s<s1;s+=1.3+r()*1.2){const u=x+(r()-.5)*1.2;if(!ok(s,u))continue;const p=gp(R,s,u);
   if(r()<(o.trees??.08))TR.bay(p[0],p[1],p[2]-.2,4+r()*4);else TR.shrub(p[0],p[1],p[2]-.15,(o.r||1.1)*(.75+.6*r()),r()<.12?'manzanita':'coyote')}}
 // ----- a farm gate: two heavy posts, a galvanised five-bar tube gate (shut across the opening along the road, or swung open into the field), its
 // gravel track out to the road's edge, a chain and a mailbox on the road side if asked
 function gate(R,s,x,o={}){const e=x<0?-1:1,w=o.w||3.8,p=gp(R,s,x),F=K.frameAt(p,R.heading(s)),k=16;seed(s,x+2);
  for(const v of [-w/2-.16,w/2+.16])K.box(F,-.12,v-.12,-.5,.12,v+.12,1.55,tone(POST,.9+.2*r()),5);
  const open=o.open??(r()<.4),hinge=F(0,-w/2,0),G=K.frameAt([hinge[0],hinge[1],p[2]],R.heading(s)+(open?e*1.25:0));
  for(const z of [.25,.5,.75,1.0,1.25])K.post(G(0,.05,z),G(0,w-.05,z),.022,GALV,5,.022,k);
  for(const v of [.05,w-.05])K.post(G(0,v,.18),G(0,v,1.32),.028,GALV,5,.028,k);K.post(G(0,.12,.25),G(0,w*.5,1.25),.02,GALV,5,.02,k);K.post(G(0,w*.5,.25),G(0,w*.5,1.25),.018,GALV,5,.018,k);
  // the track: two wheel ruts with grass between, from the road's shoulder out through the gate and a little beyond
  const xr=e*(o.edge||7.2),x2=x+e*(o.beyond||6);for(let u=xr;e>0?u<x2:u>x2;u+=e*1.5){const v=u+e*1.5;for(const d of [-.75,.75]){const a=R.at(s+d-.3,u,0),b=R.at(s+d+.3,u,0),c=R.at(s+d+.3,v,0),d_=R.at(s+d-.3,v,0);
    for(const P of [a,b,c,d_])P[2]=R.ground(P[0],P[1])+.035;K.q(a,b,c,d_,tone(GRAVEL,.85+.2*h1(u,d)),21,[0,0,1,1],[0,0,1])}}
  if(o.mail&&typeof CK!=='undefined')CK.mailboxes(R,s-w/2-1.4,e*(abs(xr)+.6),o.mail)}
 // ----- a rock outcrop: grey sandstone and greenstone breaking through the grass, one big block and its smaller fellows, angular, half buried, lichened
 function rock(x,y,z,rad,id,col){const n=7,P=(a,b)=>{const t=a/n*TAU+h1(id,9),f=b/3*PI/2,g=rad*(.7+.5*h1(id+(a%n)*3,b+1));return [x+cos(t)*cos(f)*g*1.2,y+sin(t)*cos(f)*g,z+sin(f)*g*(.5+.4*h1(id,5))]};
  for(let b=0;b<3;b++)for(let a=0;a<n;a++){const A=P(a,b+1),B=P(a+1,b+1),C=P(a+1,b),D=P(a,b),c=b===2&&h1(id,a)<.5?tone(LICHEN,.95):tone(col,.9+.2*h1(id,a+b*9));
   if(b===2)K.tri(A,C,D,[A[0]*.5,A[2]*.5],[C[0]*.5,C[2]*.5],[D[0]*.5,D[2]*.5],c,8);else K.q4(A,B,C,D,[A[0]*.4,A[2]*.4],[B[0]*.4,B[2]*.4],[C[0]*.4,C[2]*.4],[D[0]*.4,D[2]*.4],c,8)}}
 function outcrop(R,x,y,size=3,o={}){seed(x,y);const id=floor(h1(x,y)*9999),col=o.col||(r()<.5?[.78,.76,.70]:[.70,.72,.66]);
  const z=R.ground(x,y);rock(x,y,z-size*.35,size,id,col);const n=3+floor(r()*5);
  for(let i=0;i<n;i++){const a=r()*TAU,d=size*(.9+r()*1.4),u=x+cos(a)*d,v=y+sin(a)*d,rr=size*(.25+r()*.45);rock(u,v,R.ground(u,v)-rr*.4,rr,id+i*17+1,col)}}
 // ----- oaks the way they grow on these hills: crowded into the folds where the water runs, out on the open slopes one at a time
 // Scans (s, x) from x0 to x1 on side e; a fold is ground lower than the ring round it
 function oaks(R,s0,s1,e,x0,x1,o={}){const ok=o.ok||okAll,TR=typeof TREES!=='undefined'?TREES:null;if(!TR)return;seed(s0,e*x0);const st=o.step||9;let n=0;
  for(let s=s0;s<s1;s+=st)for(let xx=x0;xx<x1;xx+=st){const x=e*(xx+r()*st),ss=s+r()*st;if(!ok(ss,x))continue;const p=R.at(ss,x),z=R.ground(p[0],p[1]);
   let m=0;for(let k=0;k<6;k++){const a=k/6*TAU;m+=R.ground(p[0]+cos(a)*18,p[1]+sin(a)*18)}const fold=m/6-z;
   if(o.top!==undefined&&z>o.top)continue;
   if(fold>(o.fold??.9)&&r()<.85){TR.liveOak(p[0],p[1],z-.2,4.5+r()*3.5);n++;if(n%6===0)K.put()}
   else if(r()<(o.lone??.05)){(r()<.6?TR.valleyOak:TR.liveOak)(p[0],p[1],z-.2,4+r()*3);n++;if(n%6===0)K.put()}}}
 // ----- a windbreak along a line in the world, as the ranchers planted them a century ago: blue gums, ragged and tall, or (o.cypress) Monterey cypress, wind-shorn, leaning inland
 function windbreak(R,pts,o={}){const TR=typeof TREES!=='undefined'?TREES:null;if(!TR)return;seed(pts[0][0],pts[0][1]);let n=0;
  for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],L=hypot(bx-ax,by-ay);for(let d=0;d<L;d+=(o.every||6.5)*(.75+.5*r())){const t=d/L,x=mix(ax,bx,t)+(r()-.5)*2,y=mix(ay,by,t)+(r()-.5)*2;
   if(o.ok&&!o.ok(x,y))continue;const z=R.ground(x,y)-.3,hh=(o.h||26)*(.75+.45*r());if(o.cypress){const L=hypot(bx-ax,by-ay)||1;TR.cypress(x,y,z,hh,o.lean||[-(by-ay)/L,(bx-ax)/L])}else TR.eucalyptus(x,y,z,hh);if(++n%5===0)K.put()}}}
 // ----- a silo: concrete staves bound with steel hoops, a galvanised dome, the chute and its ladder up one side, rust and weather down it
 function silo(F,u,v,rad=2.5,h=13){const c=[.88,.86,.80],o=F(u,v,0);K.post([o[0],o[1],o[2]-.5],[o[0],o[1],o[2]+h],rad,c,18,rad,5);
  for(let z=1.2;z<h;z+=.9)K.post([o[0],o[1],o[2]+z],[o[0],o[1],o[2]+z+.05],rad+.025,[.42,.40,.38],18,rad+.025,16);
  K.post([o[0],o[1],o[2]+h],[o[0],o[1],o[2]+h+rad*.75],rad+.06,GALV,18,.15,16);
  const G=K.frameAt(o,0);K.box(G,rad-.1,-.35,0,rad+.42,.35,h+.6,[.84,.82,.76],5);for(let z=.4;z<h;z+=.35)K.box(G,rad+.42,-.28,z,rad+.48,.28,z+.04,[.40,.38,.36],16);
  for(const e of [-.3,.3])K.box(G,rad+.42,e-.025,.3,rad+.5,e+.025,h+.4,[.40,.38,.36],16);
  for(let i=0;i<7;i++){const a=.6+i*.8,l=2+h1(i,a)*5;K.q([o[0]+cos(a)*(rad+.01),o[1]+sin(a)*(rad+.01),o[2]+h],[o[0]+cos(a+.05)*(rad+.01),o[1]+sin(a+.05)*(rad+.01),o[2]+h],[o[0]+cos(a+.04)*(rad+.01),o[1]+sin(a+.04)*(rad+.01),o[2]+h-l],[o[0]+cos(a+.01)*(rad+.01),o[1]+sin(a+.01)*(rad+.01),o[2]+h-l],[.52,.40,.32],5,[0,0,1,1],[cos(a),sin(a),0])}}
 // ----- a brown county sign on two posts, its face from the page's sign picture (uv), w by h metres, its foot z0 over the ground
 function sign(R,s,x,uv,w=2.4,h=.9,z0=1.1,turn=0){const p=gp(R,s,x),F=K.frameAt(p,R.heading(s)+turn);
  for(const u of [-w*.32,w*.32])K.box(F,u-.06,-.06,-.4,u+.06,.06,z0+h-.05,[.40,.30,.22],5);K.box(F,-w/2-.03,.06,z0-.03,w/2+.03,.11,z0+h+.03,[.30,.22,.16],5);
  K.q(F(-w/2,0,z0+h),F(w/2,0,z0+h),F(w/2,0,z0),F(-w/2,0,z0),[1,1,1],6,uv,sub3(F(0,-1,0),F(0,0,0)))}
 const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 return {wall,hedge,gate,outcrop,rock,oaks,windbreak,silo,sign,h1}})();
