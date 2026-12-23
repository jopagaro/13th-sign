// ---------- VIRGO: Marlowe Street outside Altair, one in the morning. The road home starts at Altair's kerb ----------
// Going Home's road (5.9 km to the Lodge Gate) is laid here from Marlowe Street instead of Kessler Street: the same s, the same bridge, tunnels, pass and
// school; only the first half kilometre is downtown. The Altair front follows ../../altair-street (and Keep Up's last block, ../keep-up/city.js
// ctyAltair): there y runs up the street and the Porsche stood at y 21.5 on Friday; here that place is s 0, so s = y - 21.5. Altair is on the right
// (e +1), its front at x 11.8 like every front on this street; the door's middle at s 4, the black house from s -4 to 12, Oriel & Vane before it,
// the alley, the Marlowe Exchange after it. Aria's red car is where it was on Friday (y 12.3); the Ducati's place is the gap behind the Porsche (y 17.05).
const ALT={door:4,from:-4,to:12,face:11.8,rec:1.6,leaf:1.05,leafH:3.08};
const BLK=[.03,.032,.04],GUN=[.05,.052,.06],AZUR=[.22,.5,2.1],COB=[.3,.5,1];
// a downtown front: stone or brick mass, glazed upper floors (most rooms dark at this hour), shopfronts, a cornice. s: middle, e: side, len along the road
function block(K,s,e,len,fl,o={}){
 const {q,fbox,post,glow}=K,p0=K.on(s,e*ALT.face),p=(u,v,z)=>p0(e*u,v,z),hl=len/2,FH=3.6,base=o.base??4.4,h=base+fl*FH,c=o.c||[.36,.33,.29],d=o.depth||18;
 fbox(p,-.02,d,-hl,hl,-.2,h,mul(c,.8),16,[.09,.09,.1],5,0);q(p(-.4,-hl,.161),p(-.4,hl,.161),p(.05,hl,.161),p(.05,-hl,.161),[.2,.2,.212],5);
 const n=max(2,round((len-1)/2.5)),t=floor(hsh(s,e+3)*80);
 q(p(-.04,-hl+.5,h-.5),p(-.04,hl-.5,h-.5),p(-.04,hl-.5,base+.2),p(-.04,-hl+.5,base+.2),c,11,[t,0,t+n,fl]);
 // piers between the bays, a cornice and a sill course
 for(let i=0;i<=n;i++){const v=-hl+.5+(len-1)*i/n;fbox(p,-.12,.25,v-.22,v+.22,base,h-.4,mul(c,1.05),16)}
 fbox(p,-.45,.25,-hl,hl,h-.5,h,mul(c,1.12),16);fbox(p,-.2,.25,-hl,hl,base-.1,base+.25,mul(c,1.1),16);
 // the ground floor: dark plate glass, a few windows lit low, the name over it
 const shops=o.shops||[[-hl+.6,hl-.6]];
 for(const [a,b] of shops){fbox(p,-.08,.25,a,b,.1,base-.5,[.012,.014,.018],5);
  if(hsh(a,s)<(o.lit??.4)){q(p(-.1,a+.3,base-.9),p(-.1,b-.3,base-.9),p(-.1,b-.3,.6),p(-.1,a+.3,.6),o.glass||[.5,.34,.18],7);glow(s+(a+b)/2,p(-1.2,(a+b)/2,2.2),[1,.72,.42],1.2,10)}}
 for(const [a,b] of shops)if(o.sign){const w=min(b-a-.6,6.2);q(p(-.1,(a+b)/2-w/2,base-.05),p(-.1,(a+b)/2+w/2,base-.05),p(-.1,(a+b)/2+w/2,base-.95),p(-.1,(a+b)/2-w/2,base-.95),o.signLit||[.8,.8,.8],o.signLit?9:6,e<0?SG(o.sign):((r)=>[r[2],r[1],r[0],r[3]])(SG(o.sign)))}
 fbox(p,-.14,.25,-hl,hl,-.2,.1,[.18,.18,.19],16);
 // Friday's downtown has a shop in every bay (../keep-up/city.js); here too (docs/polish/audit-art-saturday.md finding 7): the bays not lit above
 // get a display lit low or a shutter, every other one an awning over its window, and each block a neon blade sign out over the pavement
 if(!o.plain){const AWN=[[.42,.06,.05],[.07,.22,.16],[.1,.12,.3],[.36,.25,.08],[.22,.06,.18]],NEO=[[2.2,.35,.7],[.4,1.6,2.2],[2.1,1.1,.3],[.6,2.2,.8],[2.2,.5,.3]],SHOP=[[.62,.42,.22],[.55,.58,.6],[.7,.3,.35],[.4,.5,.62],[.66,.5,.3]];
  for(const [a,b] of shops){const k=hsh(a*1.7,s+e*9),m=(a+b)/2;
   if(!(hsh(a,s)<(o.lit??.4))&&k<.72){const g=SHOP[floor(k*97)%5];q(p(-.1,a+.4,base-1.1),p(-.1,b-.4,base-1.1),p(-.1,b-.4,.7),p(-.1,a+.4,.7),g,7);glow(s+m,p(-1.1,m,2),[(g[0]+1)/2,(g[1]+.8)/2,(g[2]+.5)/2],1,8)}
   if(k>.35&&b-a>3){const c=AWN[floor(k*53)%5],z=base-.35,L=b-a-.3;for(let i=0;i<max(2,round(L/.7));i++){const n=max(2,round(L/.7)),u0=a+.15+L*i/n,u1=a+.15+L*(i+1)/n;q(p(-.12,u0,z),p(-.12,u1,z),p(-1.7,u1,z-.75),p(-1.7,u0,z-.75),i%2?mul(c,.35):c,5)}
    q(p(-1.7,a+.15,z-.75),p(-1.7,b-.15,z-.75),p(-1.7,b-.15,z-1.05),p(-1.7,a+.15,z-1.05),c,5)}}
  if(len>12){const v=(hsh(s,e)-.5)*(len-6),c=NEO[floor(hsh(s+3,e)*31)%5],z0=base+.6,z1=base+.6+min(5.5,h-base-1.5);
   if(z1>z0+1.5){post(p(-.1,v,z0+.2),p(-1.1,v,z0+.2),.04,GUN,4);post(p(-.1,v,z1-.2),p(-1.1,v,z1-.2),.04,GUN,4);fbox(p,-1.3,-.2,v-.12,v+.12,z0,z1,[.04,.04,.05],5);
    for(const d of [-.13,.13])q(p(-1.25,v+d,z1-.15),p(-.25,v+d,z1-.15),p(-.25,v+d,z0+.15),p(-1.25,v+d,z0+.15),c,7);glow(s+v,p(-.75,v,(z0+z1)/2),mul(c,.45),2.2,9)}}}
 return p}
// Altair: a low black house, one line of cobalt. Fins and dark windows above, the recess with the two heavy black leaves (drawn by altairDoor()
// so they can open), the name over a slim canopy, blue rope posts where the queue was. Nobody is at the door at one.
function altairFront(K){
 const {q,fbox,post,glow,dot}=K,e=1,p0=K.on(ALT.door,ALT.face),p=(u,v,z)=>p0(u,v,z),A=ALT.from-ALT.door,B=ALT.to-ALT.door,r=ALT.rec,W=1.5;
 // the mass, with the recess cut out
 q(p(-.4,A,.161),p(-.4,B,.161),p(.05,B,.161),p(.05,A,.161),[.2,.2,.212],5);fbox(p,0,20,A,-W,-.2,16,BLK,5,[.02,.022,.03],5,0);fbox(p,0,20,W,B,-.2,16,BLK,5,[.02,.022,.03],5,0);fbox(p,0,20,-W,W,3.5,16,BLK,5,[.02,.022,.03],5,0);
 // recess: side walls, ceiling, the cove lines, the floor; behind the doors the vestibule, lit cobalt (it shows when a leaf opens)
 for(const v of [-W,W])q(p(0,v,3.5),p(r,v,3.5),p(r,v,0),p(0,v,0),[.02,.021,.026],5);q(p(0,-W,3.5),p(0,W,3.5),p(r,W,3.5),p(r,-W,3.5),[.01,.01,.013],5);
 q(p(.03,-W+.04,.17),p(.03,W-.04,.17),p(.1,W-.04,.17),p(.1,-W+.04,.17),AZUR,7);for(const v of [-W+.02,W-.02])q(p(.1,v,3.49),p(r-.05,v,3.49),p(r-.05,v,3.44),p(.1,v,3.44),AZUR,7);
 q(p(0,-W,.16),p(0,W,.16),p(r,W,.16),p(r,-W,.16),[.02,.021,.026],5);
 for(const [a,b,y,z] of [[-1.2,-1.08,.15,3.22],[1.08,1.2,.15,3.22],[-1.2,1.2,3.1,3.22]])fbox(p,r-.1,r,a,b,y,z,[.34,.35,.38],5);
 fbox(p,r+.02,r+3.2,-1.15,-1.1,0,3.2,[.03,.035,.06],5);fbox(p,r+.02,r+3.2,1.1,1.15,0,3.2,[.03,.035,.06],5);q(p(r+3.1,-1.1,3.15),p(r+3.1,1.1,3.15),p(r+3.1,1.1,.1),p(r+3.1,-1.1,.1),[.16,.26,.8],7);
 q(p(r+.05,-1.1,3.12),p(r+3.1,-1.1,3.12),p(r+3.1,1.1,3.12),p(r+.05,1.1,3.12),[.1,.15,.42],7);q(p(r+.05,-1.1,.12),p(r+3.1,-1.1,.12),p(r+3.1,1.1,.12),p(r+.05,1.1,.12),[.05,.06,.12],5);
 // the band at the first floor with its line of light; fins and windows above, a few blue
 fbox(p,-.2,0,A,B,5.0,5.22,GUN,5);q(p(-.18,A+.1,5.0),p(-.18,B-.1,5.0),p(-.18,B-.1,4.9),p(-.18,A+.1,4.9),AZUR,7);
 for(let i=0;i<9;i++){const v=A+.12+i*(B-A-.24)/8;fbox(p,-.32,0,v-.12,v+.12,5.22,15.4,BLK,5)}
 for(let i=0;i<8;i++)for(let f=0;f<3;f++){const v=A+1.1+i*(B-A-2.2)/7,z=6.2+f*3.1,on=(i*7+f*5)%11===0;q(p(-.01,v-.3,z+2.3),p(-.01,v+.3,z+2.3),p(-.01,v+.3,z),p(-.01,v-.3,z),on?[.04,.09,.36]:[.003,.005,.014],on?7:5)}
 fbox(p,-.4,.3,A,B,15.4,16.1,[.03,.032,.038],5);
 // two windows, bronze frames, a thin blue line along the head
 for(const [a,b] of [[-6.5,-3.1],[3.1,6.5]]){q(p(-.02,a,3.95),p(-.02,b,3.95),p(-.02,b,.95),p(-.02,a,.95),[.006,.014,.055],5);for(const v of [a+.03,(a+b)/2,b-.03])fbox(p,-.08,0,v-.025,v+.025,.95,3.95,[.12,.085,.055],5);
  for(const z of [.95,3.9])fbox(p,-.08,0,a,b,z,z+.05,[.12,.085,.055],5);q(p(-.1,a+.06,3.88),p(-.1,b-.06,3.88),p(-.1,b-.06,3.8),p(-.1,a+.06,3.8),AZUR,7)}
 fbox(p,-.05,0,A,-W,.1,.62,[.03,.032,.04],5);fbox(p,-.05,0,W,B,.1,.62,[.03,.032,.04],5);
 // the name, the canopy and its three lamps
 fbox(p,-.03,0,-1.95,1.95,4.0,4.6,[.004,.006,.014],5);q(p(-.05,-1.95,4.6),p(-.05,1.95,4.6),p(-.05,1.95,4.0),p(-.05,-1.95,4.0),[2.1,2.1,2.3],9,((r)=>[r[2],r[1],r[0],r[3]])(SG('altair')));
 fbox(p,-1.5,0,-1.85,1.85,3.56,3.68,GUN,5);q(p(-1.52,-1.85,3.61),p(-1.52,1.85,3.61),p(-1.52,1.85,3.57),p(-1.52,-1.85,3.57),AZUR,7);
 for(const v of [-1.2,0,1.2]){q(p(-.98,v-.07,3.55),p(-.98,v+.07,3.55),p(-.84,v+.07,3.55),p(-.84,v-.07,3.55),[2.2,1.8,1.3],7);glow(ALT.door+v,p(-.91,v,3.4),[1,.86,.66],.5,v?0:9)}
 glow(ALT.door,p(-.6,0,4.3),[.14,.32,1],2.6,0);glow(ALT.door,p(-1.2,0,2.6),[.3,.48,1],1,30);glow(ALT.door,p(-2.6,2.5,1.4),[.25,.42,1],.1,16);
 // the blade, seen from down the street
 {const v=A+.6,z0=5.6,z1=12.2,w=.55;fbox(p,-1.4,0,v-.08,v+.08,z0-.2,z1+.2,[.03,.03,.04],5);for(const sd of [-1,1])q(p(-1.38,v+sd*.09,z1),p(-.05,v+sd*.09,z1),p(-.05,v+sd*.09,z0),p(-1.38,v+sd*.09,z0),[1.6,1.6,1.8],9,sd>0?SG('altairv'):((r)=>[r[2],r[1],r[0],r[3]])(SG('altairv')));glow(ALT.door+v,p(-.7,v,9),[.3,.5,1],1.8,0)}
 // the pavement before the door, dark blue; the rope posts with no queue; two cone trees in boxes
 q(p(-2.2,-1,.172),p(-2.2,1,.172),p(0,1,.172),p(0,-1,.172),[.012,.03,.17],5);
 const ps=[[-.45,1.25],[-2,1.25],[-.45,-1.25],[-2,-1.25],[-2,3.4]];for(const [u,v] of ps){post(p(u,v,.15),p(u,v,.2),.17,[.5,.5,.54],8,.16);post(p(u,v,.2),p(u,v,1.1),.026,[.6,.6,.65],5);post(p(u,v,1.1),p(u,v,1.2),.05,[.7,.7,.75],6,.04)}
 for(const [a,b,gp] of [[0,1,.17],[2,3,.17],[1,4,.2]]){const X=p(ps[a][0],ps[a][1],1.06),Y=p(ps[b][0],ps[b][1],1.06),rr=t=>{const o=lerp(X,Y,t);o[2]-=gp*4*t*(1-t);return o};for(let i=0;i<6;i++)post(rr(i/6),rr((i+1)/6),.026,[.02,.05,.34],4)}
 for(const v of [-2.35,2.35]){fbox(p,-.76,-.08,v-.34,v+.34,.15,.88,[.025,.027,.034],5);post(p(-.42,v,.95),p(-.42,v,2.45),.38,[.03,.075,.045],8,.02)}
}
// the black leaves, opened by q (0 shut, 1 the right leaf open about 1.4 rad, out into the street: it is a fire door), and the light that comes out
const DOORS={q:0,to:0};
function altairDoor(){
 const p0=at(ALT.door,ALT.face),h=heading(ALT.door),c=Math.cos(h),sn=Math.sin(h),f=(u,v,z)=>[p0[0]+u*c+v*sn,p0[1]-u*sn+v*c,p0[2]+z];
 const out=[],Q=(A,B,C,D,col,k)=>{for(const w of [A,B,C,A,C,D])out.push(w[0],w[1],w[2],0,0,col[0],col[1],col[2],k)},r=ALT.rec-.05,L=ALT.leaf,H=ALT.leafH,a=1.4*sm(0,1,DOORS.q);
 // left leaf shut; the right one swings on its hinge at v +1.1
 Q(f(r,-1.1,H+.15),f(r,-.02,H+.15),f(r,-.02,.17),f(r,-1.1,.17),[.012,.014,.03],5);Q(f(r-.02,-1.05,2.6),f(r-.02,-.07,2.6),f(r-.02,-.07,3.05),f(r-.02,-1.05,3.05),[.05,.1,.34],7);
 const hv=1.1,P=(d,z)=>f(r-d*Math.sin(a),hv-d*Math.cos(a),z);
 Q(P(0,H+.15),P(L,H+.15),P(L,.17),P(0,.17),[.012,.014,.03],5);Q(P(.05,3.05),P(L-.05,3.05),P(L-.05,2.6),P(.05,2.6),[.05,.1,.34],7);
 if(DOORS.q>.02){const g=sm(0,.4,DOORS.q);Q(f(r+.02,-.02,H),f(r+.02,1.1,H),f(r+.02,1.1,.17),f(r+.02,-.02,.17),[.35*g,.55*g,1.6*g],7);Q(f(r-.02,-.02,.172),f(r-.02,1.1,.172),f(-2.4*g,1.6,.172),f(-2.4*g,-.2,.172),[.06*g,.1*g,.42*g],7)}
 helmetQuads(Q);
 return out}
let doorVao=null,doorBuf=null,doorN=0;
function drawAltairDoor(){
 if(eye&&hypot(eye[0]-at(ALT.door)[0],eye[1]-at(ALT.door)[1])>260)return;
 const d=new Float32Array(altairDoor());doorN=d.length/9;
 if(!doorVao){doorVao=gl.createVertexArray();gl.bindVertexArray(doorVao);doorBuf=buff(d);attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20)}
 else{gl.bindVertexArray(doorVao);gl.bindBuffer(gl.ARRAY_BUFFER,doorBuf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)}
 gl.drawArrays(gl.TRIANGLES,0,doorN);gl.bindVertexArray(null)}
// Marlowe Street: downtown both sides to the bridge approach, the cross streets at 262 and 470 (signals on amber), the old tram rails at 352
function street(K){
 const {q,post,fbox,glow,board,sign,box,dot}=K,on=K.on;
 // behind the start the street meets Harbor Street at a T: a block across the end, the cross street lit both ways. Vera comes round that corner
 {const p=K.on(-154,0);fbox(p,-62,62,-16,-.2,-.2,15,[.3,.27,.23],16,[.1,.1,.1],5,0);q(p(-62,-.2,.02),p(62,-.2,.02),p(62,13,.02),p(-62,13,.02),[.13,.14,.165],28,[0,0,4,1]);
  q(p(-60,-.25,13.5),p(60,-.25,13.5),p(60,-.25,4.6),p(-60,-.25,4.6),[.32,.3,.26],11,[11,0,61,3]);for(let u=-56;u<56;u+=9.5)if(abs(u)>4){q(p(u,-.3,3.9),p(u+7,-.3,3.9),p(u+7,-.3,.6),p(u,-.3,.6),hsh(u,3)<.3?[.5,.34,.18]:[.012,.014,.018],hsh(u,3)<.3?7:5)}
  for(const u of [-40,-20,20,40]){post(p(u,-.6,0),p(u,-.6,7.4),.08,STEELC,5);post(p(u,-.6,7.4),p(u,.8,7.6),.04,STEELC,4);glow(-154,p(u,.8,7.5),SODIUM,1.9,30);dot(p(u,.8,7.5),SODIUM,1)}}
 // the right side, Altair's: Oriel & Vane, the alley, Altair, the Marlowe Exchange, then on up the street
 block(K,-118,1,40,5,{c:[.3,.27,.24],sign:'s-bank',shops:[[-19,-6],[-4,19]]});block(K,-79,1,34,3,{c:[.27,.17,.13],sign:'s-books',lit:.8});block(K,-48,1,26,6,{c:[.34,.31,.27],sign:'s-hotel',signLit:[1.3,1.1,.9],lit:1,glass:[.8,.55,.3]});
 block(K,-28,1,15,4,{c:[.34,.32,.28],sign:'s-cafe'});block(K,-13.25,1,12.5,4,{c:[.36,.335,.29],sign:'s-oriel',lit:1,glass:[.6,.48,.32]});
 {const p0=K.on(-5.5,ALT.face),p=(u,v,z)=>p0(u,v,z);fbox(p,14,16,-1.5,1.5,-.2,16,[.1,.05,.04],5);q(p(0,-1.5,.14),p(15,-1.5,.14),p(15,1.5,.14),p(0,1.5,.14),[.13,.13,.14],5);for(const sd of [-1,1])q(p(0,sd*1.5,16),p(15,sd*1.5,16),p(15,sd*1.5,0),p(0,sd*1.5,0),[.12,.07,.05],5);glow(-5.5,p(7,0,2.8),[1,.3,.12],.9,8)}
 altairFront(K);
 block(K,20.25,1,16.5,8,{c:[.1,.11,.13],base:8.3,sign:'s-exch',lit:1,glass:[.62,.64,.62]});
 for(const [s,len,fl,c] of [[60,40,4,[.33,.3,.26]],[104,44,6,[.27,.2,.16]],[150,44,3,[.35,.32,.28]],[200,52,5,[.3,.29,.27]],[240,24,7,[.24,.25,.28]]])block(K,s,1,len,fl,{c,lit:.35});
 for(const [s,len,fl,c] of [[302,72,4,[.3,.24,.2]],[380,64,5,[.33,.31,.27]],[436,48,3,[.28,.2,.16]],[500,52,2,[.27,.19,.16]]])block(K,s,1,len,fl,{c,lit:.25});
 // the left side, across from Altair
 for(const [s,len,fl,c,o] of [[-120,44,5,[.32,.3,.27]],[-80,32,4,[.28,.2,.16]],[-46,32,7,[.35,.33,.3]],[-12,32,4,[.3,.28,.25],{sign:'s-books',lit:.5}],[22,34,6,[.25,.26,.3]],[64,44,5,[.33,.3,.26]],[110,44,3,[.27,.18,.14]],[156,44,6,[.34,.32,.28]],[206,48,4,[.3,.27,.23]],[240,16,3,[.26,.22,.2]]])block(K,s,-1,len,fl,{c,lit:.3,...(o||{})});
 for(const [s,len,fl,c] of [[302,70,5,[.3,.26,.21]],[378,60,4,[.33,.3,.27]],[434,50,6,[.26,.27,.3]],[506,60,3,[.28,.2,.16]]])block(K,s,-1,len,fl,{c,lit:.25});
 // cross streets, closed by distance: asphalt, kerb lamps, a block of buildings
 for(const s of [262,470])for(const e of [-1,1]){const p0=on(s,e*7.4),p=(u,v,z)=>p0(e*u,v,z);const w=s===262?11:8.5;q(p(0,-w,.015),p(120,-w,.015),p(120,w,.015),p(0,w,.015),[.13,.14,.165],28,[.3,.3,.4,.4]);
  for(let u=24;u<120;u+=32){post(p(u,-w,0),p(u,-w,7.4),.08,STEELC,5);post(p(u,-w,7.4),p(u,-w+1.6,7.6),.04,STEELC,4);glow(s,p(u,-w+1.6,7.5),SODIUM,1.9,u<60?34:0);dot(p(u,-w+1.6,7.5),SODIUM,1)}
  fbox(p,122,140,-26,26,-.2,14+8*hsh(s,e),[.26,.24,.22],16,[.1,.1,.1],5,0);q(p(121.9,-25,13),p(121.9,25,13),p(121.9,25,4.5),p(121.9,-25,4.5),[.3,.28,.25],11,[3,0,23,2])}
 // signals on mast arms, flashing amber at this hour
 for(const e of [-1,1]){const s=262+e*13,p=on(s,e*8.1);post(p(0,0),p(0,0,6.2),.13,STEELC,7,.1);post(p(0,0,6),p(-e*6.2,0,6.6),.08,STEELC,6,.05);for(const u of [-e*5.6,-e*2.6])for(const i of [0,1,2]){fbox(p,u-.2,u+.2,-.18,.18,5.3+i*.42,5.72+i*.42,[.1,.1,.09],5);fbox(p,u-.13,u+.13,-.24,-.18,5.4+i*.42,5.62+i*.42,i===1?[1.1,.7,.12]:[.08,.07,.05],i===1?7:5)}glow(s,p(-e*4,-.4,5.9),[1,.6,.1],1.2,0)}
 for(const s of [249,456]){const p=on(s,8.4);post(p(0,0),p(0,0,3.6),.04,STEELC,5);board(p,.7,0,3.35,1.5,.42,'street')}
 {const p=on(-20,-8.4);post(p(0,0),p(0,0,3.6),.04,STEELC,5);board(p,.7,0,3.35,1.5,.42,'street')}
 // (the tram rails at 352 are painted on the road by the road's shader, world.js)
 // kerb clutter: bins, hydrants, newspaper boxes
 const bin=(s,x,c)=>{const p=on(s,x);fbox(p,-.35,.35,-.35,.35,.16,1.0,c,8);fbox(p,-.38,.38,-.38,.38,1.0,1.06,mul(c,.6),5)};
 for(const [s,x,c] of [[-30,-8.4,[.1,.2,.14]],[66,8.3,[.1,.16,.24]],[152,8.3,[.1,.2,.14]],[190,-8.4,[.22,.12,.08]],[384,-8.4,[.1,.2,.14]],[448,8.3,[.1,.16,.24]]])bin(s,x,c);
 for(const [s,x] of [[-16,8.1],[96,-8.1],[230,8.1],[390,-8.1]]){const p=on(s,x);post(p(0,0,.16),p(0,0,.75),.13,[.6,.12,.06],8);post(p(0,0,.75),p(0,0,.9),.14,[.6,.12,.06],8,.04);post(p(-.2,0,.6),p(.2,0,.6),.06,[.5,.5,.45],6)}
 for(const [s,x,c] of [[-24,8.3,[.1,.25,.5]],[-23.4,8.3,[.6,.5,.1]],[40,-8.3,[.5,.08,.06]]]){const p=on(s,x);fbox(p,-.22,.22,-.25,.25,.16,1.25,c,8)}
 banks.push(...[[60,-3.2],[180,3],[300,-2],[430,-3.4]].map(([s,x])=>{const p=on(s,x);return [[p(-2.2,0,0),p(2.2,0,0),p(2.9,0,5.2),p(-2.9,0,5.2)],[[0,0],[1,0],[1,1],[0,1]],.45,1]}));
 kerbCars()}
// The night's cars at Altair's kerb, everybody's who went in after Leo's race: Aria's red car where it was on Friday, Alexander's silver GT, Grant's
// Vanquish, Leo's Murciélago (the kit's V10 coupe, in Leo's yellow), Coralie's mother's cream Cabriolet, Scarlett's and Gemma's motorcycles. Across the street, strangers' cars.
// [s, x, mesh, paint (0: the model's own), turn]
// Where Leo left them (../leo/places.js SLOT, Keep Up's metres less 8900; its kerb x 8.06 is 5.9 here): the Porsche at 0, Aria's 9.2 behind it, Grant's 10.6,
// Coralie's 17.6 and Alexander's 25 ahead. Leo leaves his double-parked 15.5 behind; here it is at the kerb there, because the
// kit's v10 model draws white and saloon-like on this page (Leo's world.js prepares it itself), which in the lane reads as a stranger's car. The motorcycles stand on the pavement, out of the way of the talk.
const KERB=[[-9.2,5.9,'aria',0],[25,5.9,'fordgt','gt'],[10.6,5.9,'vanquish',[.07,.08,.075]],[17.6,5.9,'e911',[.62,.55,.42]],[-15.6,5.9,'murci','murci'],
 [-12.4,8.45,'996',[.42,.012,.018],-1.1],[-11.5,8.45,'996',[.035,.12,.5],-1.1],[33.5,5.9,'saloon',[.05,.05,.06]],
 [-30,-5.9,'saloon',[.3,.3,.32]],[-4,-5.9,'offroad',[.03,.04,.05]],[8.4,-5.9,'saloon',[.018,.018,.022]],[15,-5.9,'offroad',[.3,.3,.32]],[40.6,-5.9,'saloon',[.16,.02,.03]],[70,-5.9,'taxi',0],
 [96,5.9,'saloon',[.2,.2,.22]],[140,-5.9,'offroad',[.06,.1,.07]],[176,5.9,'saloon',[.25,.25,.27]],[206,-5.9,'saloon',[.3,.3,.32]],[318,5.9,'taxi',0]];
function kerbCars(){
 const GT=typeof paintFinish==='function'?paintFinish([.86,.86,.84],{flake:.25,rims:'silver'}):[.86,.86,.84];   // Alexander's white GT (cars-models)
 const MURCI=typeof paintFinish==='function'?paintFinish([1.0,.74,.04],{flake:.35,rims:'silver'}):[1,.74,.04];   // as ../leo/world.js
 for(const [s,x,m,c,t] of KERB){const bike=m==='996',h=(x<0?PI:0)+(t||0),P=at(s,x,bike?.15:0);
  HOME_CARS.push({mesh:m,paint:c==='gt'?GT:c==='murci'?MURCI:c||null,p:P,M:mm(tr(P),mm(rz(-heading(s)-h),bike?ry(x<0?-.17:.17):I)),s})}}
