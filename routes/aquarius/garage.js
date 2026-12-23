// ---------- AQUARIUS: Naomi's garage. A working shop in the hills on the garage straight: corrugated sheet weathered by the eaves and rusting low down, ----------
// a roll-up steel door under a painted sign, a concrete apron with oil on it, a plank fence round the yard with the cones, two trees, the van. Inside: a polished
// grey floor, portal frames, hanging shop lights, a proper two-post lift, tool chests, the bench and its pegboard, a tyre rack, the compressor and its hose,
// posters, the whiteboard, twelve machines, crates, and by the door the board of thirteen hooks. Things that move are pieces with a matrix of their own
// (piece(), day.js): the roller door, the lift's arms, each cone, the tape.
// (s, x) on the straight: x < 0 is the yard side. The door is at s = GA.door in the front wall x = GA.x[0]. Materials: day.js (22-27 are this place's)
const GA={s:[-80,-44],x:[-16,-36],door:A.door,doorW:5.2,doorH:4.4,pdoor:-49,pdoorOpen:1,H:8.6,
 lift:[A.door,-25.6],
 // the twelve machines: along the back wall and the s1 end, one up on the bike table by the bench
 machines:[[-77.5,-33.6],[-74.9,-33.6],[-72.3,-33.6],[-69.7,-33.6],[-67.1,-33.6],[-56.9,-33.6],[-54.3,-33.6],[-51.7,-33.6],[-49.1,-33.6],[-46.4,-30.8],[-46.4,-28.2],[-77.2,-21.5]],
 bench:[[-79.8,-78.9,-22.6,-31.6]],
 crates:[[-46.6,-19.8],[-47.4,-21.0],[-46.5,-22.2],[-48.2,-19.6]],
 seat:[-47.6,-20.3,-PI/2+.3],         // the crate he sits on: [s, x, a]
 hooks:[-71.2,-16.35],                // the board on the inside of the front wall
 park:[-70,-11.2],                    // where he leaves the car outside, along the front
 cones:{s:[-150,-86],x:[-10,-40]},
 // more that stands in the way (people.js blocks()): [s0, s1, x0, x1], x0 > x1
 props:[[-47.3,-46.5,-24.6,-25.8],[-79.8,-79.0,-19.6,-20.8],[-65.6,-58.4,-35.1,-35.9],[-46.8,-44.2,-34.3,-35.6],[-43.3,-37.9,-20.3,-22.7]],
 van:[-40.6,-21.5]};
// the shop's pictures: pixels in the 1024 square painted by shopArt() (build.js)
const SHOP={sign:[0,0,1024,192],peg:[0,192,512,384],p1:[512,192,682,448],p2:[682,192,852,448],p3:[852,192,1022,448],tape:[0,448,128,528],gauge:[128,448,256,576],
 socks:[256,448,512,576],cal:[512,448,640,618],board:[640,448,1024,704],van:[0,704,512,832]};
const shopUV=n=>{const r=SHOP[n];return [(r[0]+1)/1024,(r[1]+1)/1024,(r[2]-1)/1024,(r[3]-1)/1024]};
// the course of cones: a loop round the yard, twice. [s, x] of each cone; the gates go in this order
const CONES=[[-96,-14],[-96,-18],[-118,-22],[-118,-26.5],[-140,-14],[-140,-18],[-131,-34],[-131,-37.5],[-106,-36],[-106,-32],[-92,-30],[-92,-26.5]].map(([s,x],i)=>({s,x,i,hit:0,t:0,dir:0}));
const DOOR={up:0},LIFT={up:0},TAPE={on:0,M:I};
const SHEET=[.80,.77,.70],ROOF_=[.56,.57,.58],TRIM=[.30,.32,.34],RED_=[.74,.13,.10],GREY_=[.55,.57,.59],DARK_=[.20,.21,.23],CHROME=[.95,.95,.97],
 FLOOR=[.54,.56,.59],BLOCKW=[.60,.61,.61],UPPER=[.86,.84,.80],CEIL=[.66,.66,.64],LAMP=[1.62,1.56,1.42],RUBBER=[.10,.10,.11],WOOD_=[.64,.53,.40];
// frames on the straight: rot 0 gives u = +x (toward the street), v = +s; boxes square to the straight in (s, x)
const Fr=(s,x,rot=0,z=0)=>K.frameAt(wp(s,x,z),heading(s)+rot);
function bx(s0,s1,x0,x1,z0,z1,c,k=22){const sc=(s0+s1)/2,xc=(x0+x1)/2,F=Fr(sc,xc);K.box(F,min(x0,x1)-xc,min(s0,s1)-sc,z0,max(x0,x1)-xc,max(s0,s1)-sc,z1,c,k)}
// an oil stain: a ragged dark patch just over the floor
function stain(s,x,r,c,k=5,z=.016){const n=14,o=wp(s,x,z),P=i=>{const a=TAU*i/n,q=r*(.6+.55*hsh(s*7+i,x*3));return wp(s+cos(a)*q,x+sin(a)*q*.8,z)};for(let i=0;i<n;i++)K.tri(o,P(i),P(i+1),[0,0],[1,0],[1,1],c,k,[0,0,1])}
function garage(){
 const {q,post,box}=K,Fs=(s,x,z=0)=>wp(s,x,z),[s0,s1]=GA.s,[x0,x1]=GA.x,H=GA.H,d=GA.door,dw=GA.doorW/2,dh=GA.doorH,pd=GA.pdoor;
 K.group({to:400,far:900},()=>{
  // the yard: concrete slabs, level with the street, seams between them
  const Y=(s,x,z=.012)=>Fs(s,x,z);
  for(let s=-160;s<20;s+=6)for(let x=-44;x<-7.2;x+=6){const a=min(s+6,20),b=min(x+6,-7.2);{const g=.42+.05*hsh(s,x);q(Y(s,b),Y(a,b),Y(a,x),Y(s,x),[g*1.13,g*1.04,g*.86],5,[0,0,1,1],[0,0,1]);q(Y(s,b,.016),Y(s+.08,b,.016),Y(s+.08,x,.016),Y(s,x,.016),[.40,.40,.39],5,[0,0,1,1],[0,0,1]);q(Y(s,x+.08,.016),Y(a,x+.08,.016),Y(a,x,.016),Y(s,x,.016),[.40,.40,.39],5,[0,0,1,1],[0,0,1])}}
  // the apron before the doors: smoother, paler concrete, oil where the bikes stand and where cars have dripped
  q(Y(s0-6,-7.4,.014),Y(s1+3,-7.4,.014),Y(s1+3,x0+.05,.014),Y(s0-6,x0+.05,.014),[.50,.49,.46],5,[0,0,1,1],[0,0,1]);
  for(const [s,x,r] of [[d-1.2,-12.5,.9],[d+1.6,-13.6,.6],[GA.park[0]+.8,-11.0,.8],[GA.park[0]-1.4,-11.6,.45],[-53.2,-14.2,.5],[-51.0,-13.8,.35],[-56.4,-12.4,.7],[-88.4,-13.4,.6]]){stain(s,x,r*1.25,[.40,.39,.36],5,.018);stain(s+.1,x-.05,r*.7,[.30,.29,.27],5,.02)}
  K.put();
  // painted lines: the start of the cones; a yellow line across the door mouth where the socks begin
  for(const [s,x0_,x1_] of [[-90,-9,-22]])q(Y(s,x1_,.02),Y(s+.15,x1_,.02),Y(s+.15,x0_,.02),Y(s,x0_,.02),[1.15,1.1,.86],5,[0,0,1,1],[0,0,1]);
  q(Y(d-dw,x0-.35,.024),Y(d+dw,x0-.35,.024),Y(d+dw,x0-.5,.024),Y(d-dw,x0-.5,.024),[1.2,.95,.2],23,[0,0,1,1],[0,0,1]);
  // ---- the shell outside: corrugated sheet (v.x along the wall and v.y up, in metres), doors left open in the front wall
  const wall=(a,b,c,e)=>{const L=hypot(c-a,e-b),n=max(1,round(L/1.5));for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,sa=mix(a,c,u),xa=mix(b,e,u),sb=mix(a,c,v),xb=mix(b,e,v),ua=L*u,ub=L*v;
    const mid=(sa+sb)/2,front=abs(xa-x0)<.01&&abs(xb-x0)<.01,inDoor=front&&abs(mid-d)<dw,inP=front&&abs(mid-pd)<.6,z0=inDoor?dh+.35:inP?2.25:.35;
    q(Fs(sa,xa,H),Fs(sb,xb,H),Fs(sb,xb,z0),Fs(sa,xa,z0),SHEET,26,[ua,H,ub,z0]);
    // a band of windows high up in the long walls: dark glass in steel frames
    if(abs(xa-xb)<.01){const o=xa===x0?.05:-.05;q(Fs(sa,xa+o,H-1.0),Fs(sb,xb+o,H-1.0),Fs(sb,xb+o,H-1.9),Fs(sa,xa+o,H-1.9),[.26,.30,.34],7);
     post(Fs(sa,xa+o*1.6,H-1.9),Fs(sa,xa+o*1.6,H-1.0),.035,TRIM,4)}}};
  wall(s0,x0,s1,x0);wall(s1,x1,s0,x1);wall(s0,x1,s0,x0);wall(s1,x0,s1,x1);
  for(const x of [x0,x1]){const o=x===x0?.07:-.07;bx(s0,s1,x+o-.03,x+o+.03,H-1.98,H-1.9,TRIM,16);bx(s0,s1,x+o-.03,x+o+.03,H-1.0,H-.92,TRIM,16)}
  // a concrete plinth all round, corner flashings, the gutters and the downpipes
  bx(s0-.06,s1+.06,x0+.06,x0-.1,0,.35,[.56,.55,.52],5);bx(s0-.06,s1+.06,x1+.1,x1-.06,0,.35,[.56,.55,.52],5);bx(s0-.06,s0+.1,x0,x1,0,.35,[.56,.55,.52],5);bx(s1-.1,s1+.06,x0,x1,0,.35,[.56,.55,.52],5);
  for(const x of [x0,x1])for(const s of [s0,s1])bx(s-.09,s+.09,x-.09,x+.09,.3,H+.05,TRIM,16);
  for(const x of [x0+.22,x1-.22]){post(Fs(s0-.3,x,H+.05),Fs(s1+.3,x,H+.05),.09,GREY_,6,.09,16);for(const s of [s0+.4,s1-.4]){post(Fs(s,x,H+.05),Fs(s,x+(x>x1?.02:-.02),.25),.055,GREY_,6,.055,16);post(Fs(s,x,.25),Fs(s,x+(x>x1?.35:-.35),.08),.055,GREY_,6,.055,16)}}
  // the roof: corrugated sheet, a ridge cap
  const rz_=(x0+x1)/2;for(let s=s0-.4;s<s1+.4;s+=1.5){const t=min(s+1.5,s1+.4);q(Fs(s,x0+.5,H+.25),Fs(t,x0+.5,H+.25),Fs(t,rz_,H+1.1),Fs(s,rz_,H+1.1),ROOF_,26,[s,0,t,10.5]);q(Fs(t,x1-.5,H+.25),Fs(s,x1-.5,H+.25),Fs(s,rz_,H+1.1),Fs(t,rz_,H+1.1),ROOF_,26,[t,0,s,10.5])}
  post(Fs(s0-.4,rz_,H+1.12),Fs(s1+.4,rz_,H+1.12),.14,TRIM,4,.14,16);
  K.put();
  // ---- round the roller door: a steel frame, the drum it rolls onto in its hood, a lamp over it, the sign above
  const D=K.frameAt(Fs(d,x0,0),heading(d)+PI/2);   // u along the wall (+u is +s), v out toward the street
  for(const e of [-1,1])box(D,e*dw-.14,-.02,0,e*dw+.14,.16,dh+.3,DARK_,16);box(D,-dw-.14,-.02,dh,dw+.14,.16,dh+.45,DARK_,16);
  box(D,-dw-.3,-.05,dh+.45,dw+.3,.62,dh+1.2,[.36,.38,.40],16);box(D,-dw-.3,.6,dh+.45,dw+.3,.64,dh+1.2,[.30,.32,.34],16);
  for(const e of [-1,1])box(D,e*(dw+.5)-.08,-.02,.2,e*(dw+.5)+.08,.6,1.1,[1.25,.95,.12],16);   // bollards: yellow steel by the door
  post(D(0,.05,dh+1.55),D(0,.55,dh+1.55),.04,DARK_,4);post(D(0,.55,dh+1.55),D(0,.55,dh+1.42),.04,DARK_,4);box(D,-.28,.42,dh+1.25,.28,.7,dh+1.42,DARK_,16);box(D,-.24,.44,dh+1.24,.24,.68,dh+1.26,LAMP,19);
  {const [a,b,c,e]=shopUV('sign'),z0=dh+1.75,z1=z0+1.8,w=4.8;box(D,-w-.06,-.02,z0-.06,w+.06,.07,z1+.06,[.18,.30,.26],16);q(D(-w,.08,z1),D(w,.08,z1),D(w,.08,z0),D(-w,.08,z0),[1,1,1],25,[c,b,a,e])}
  // the small door: steel, painted red, a kick plate scuffed, a handle; the socks sign beside it outside too
  const P=K.frameAt(Fs(pd,x0,0),heading(pd)+PI/2);box(P,-.62,-.02,0,.62,.1,2.3,DARK_,16);box(P,-.52,.04,0,.52,.08,2.2,RED_,16);box(P,-.5,.08,.02,.5,.09,.3,[.46,.42,.40],16);post(P(.38,.12,1.0),P(.38,.2,1.0),.025,CHROME,6);
  // a meter box and conduit, an outside tap, a drum, pallets against the wall, a stack of spare cones
  box(P,1.2,-.02,1.1,1.65,.2,1.8,[.66,.68,.66],16);post(P(1.42,.1,1.8),P(1.42,.1,H-.3),.03,GREY_,5);post(P(-1.4,.1,.5),P(-1.4,.26,.5),.03,CHROME,5);
  for(const [s,x,c] of [[-45.8,-15.0,[.16,.30,.52]],[-45.0,-14.6,[.62,.18,.12]]]){post(Fs(s,x,0),Fs(s,x,.88),.29,c,12,.29,16);post(Fs(s,x,.88),Fs(s,x,.9),.27,c,12,.2,16);for(const z of [.3,.6])post(Fs(s,x,z),Fs(s,x,z+.03),.3,c,12,.3,16)}
  for(let j=0;j<4;j++){const T=Fr(-83.2,-16.9,0,j*.14);for(let i=0;i<5;i++)box(T,-.5+i*.24,-.6,0,-.5+i*.24+.1,.6,.025,mulc(WOOD_,.72+.1*hsh(i,j)),11,.6);box(T,-.5,-.6,.025,.5,-.5,.12,mulc(WOOD_,.6),11,.6);box(T,-.5,.5,.025,.5,.6,.12,mulc(WOOD_,.6),11,.6)}
  for(let i=0;i<5;i++){const c=Fs(-81.2,-16.7,i*.09);post(c,add(c,[0,0,.12]),.17,[1.45,.42,.06],10,.1,5)}
  K.put();
  // ---- the yard's fence: grey planks on posts, along the back and the far end, with a gate
  const fence=(a,b,c,e)=>{const L=hypot(c-a,e-b),n=round(L/.16);for(let i=0;i<n;i++){const u=i/n,v=(i+.82)/n,sa=mix(a,c,u),xa=mix(b,e,u),sb=mix(a,c,v),xb=mix(b,e,v),h=1.85+.08*hsh(i,a);
    q(Fs(sa,xa,h),Fs(sb,xb,h),Fs(sb,xb,.02),Fs(sa,xa,.02),mulc([.66,.62,.56],.8+.3*hsh(i,b*3)),11,[0,h,.16,0])}
   for(let t=0;t<=L;t+=2.4){const s=mix(a,c,t/L),x=mix(b,e,t/L);post(Fs(s,x,0),Fs(s,x,1.95),.06,[.42,.36,.30],4,.06,11)}
   for(const z of [.35,1.5])post(Fs(a,b,z),Fs(c,e,z),.04,[.42,.36,.30],4,.04,11)};
  fence(-160,-44.6,-84,-44.6);fence(-160,-44.6,-160,-24);fence(-160,-20,-160,-7.6);fence(-40,-44.6,-4,-44.6);
  K.put();
  // ---- inside: the floor, the walls (block to shoulder height, lined board above), the ceiling, the frames, the lights
  for(let s=s0;s<s1;s+=4)for(let x=x1;x<x0;x+=4){const a=min(s+4,s1),b=min(x+4,x0);q(Fs(s,b,.02),Fs(a,b,.02),Fs(a,x,.02),Fs(s,x,.02),FLOOR,23,[0,0,1,1],[0,0,1]);
   q(Fs(s,b,.024),Fs(s+.025,b,.024),Fs(s+.025,x,.024),Fs(s,x,.024),[.30,.30,.30],23,[0,0,1,1],[0,0,1]);q(Fs(s,x+.025,.024),Fs(a,x+.025,.024),Fs(a,x,.024),Fs(s,x,.024),[.30,.30,.30],23,[0,0,1,1],[0,0,1])}
  for(const [s,x,r] of [[d-.6,-25.0,.9],[d+1.1,-26.3,.55],[-77.4,-33.0,.5],[-55.0,-33.2,.45],[-79.0,-26.0,.4]]){stain(s,x,r*1.2,[.46,.46,.45],23,.026);stain(s,x+.05,r*.6,[.36,.36,.35],23,.028)}
  const inner=(a,b,c,e,doors)=>{const L=hypot(c-a,e-b);let t=0;
   const cut=doors?[[d-dw,d+dw,dh],[pd-.6,pd+.6,2.25]].filter(([p,o])=>abs(b-x0+.12)<.01):[];
   const seg=(sa,sb,zb)=>{const xa=mix(b,e,(sa-a)/((c-a)||1)),xb=mix(b,e,(sb-a)/((c-a)||1));
    if(zb<1.25){q(Fs(sb,xb,1.25),Fs(sa,xa,1.25),Fs(sa,xa,zb),Fs(sb,xb,zb),BLOCKW,22,[0,1.25,abs(sb-sa)+abs(xb-xa),0])}
    q(Fs(sb,xb,H),Fs(sa,xa,H),Fs(sa,xa,max(1.25,zb)),Fs(sb,xb,max(1.25,zb)),UPPER,22,[0,H,abs(sb-sa)+abs(xb-xa),max(1.25,zb)])};
   if(abs(c-a)<.01){seg(a,c,0);return}
   let from=a;for(const [p,o,top] of cut){if(o<from||p>c)continue;seg(from,p,0);seg(p,o,top);from=o}seg(from,c,0)};
  inner(s0+.12,x0-.12,s1-.12,x0-.12,1);inner(s0+.12,x1+.12,s1-.12,x1+.12);
  // the end walls (s0 and s1): across x
  for(const s of [s0+.12,s1-.12]){q(Fs(s,x0-.12,1.25),Fs(s,x1+.12,1.25),Fs(s,x1+.12,0),Fs(s,x0-.12,0),BLOCKW,22,[0,1.25,20,0]);q(Fs(s,x0-.12,H),Fs(s,x1+.12,H),Fs(s,x1+.12,1.25),Fs(s,x0-.12,1.25),UPPER,22,[0,H,20,1.25])}
  // the band of windows high in the long walls, seen from inside: daylight in steel frames
  for(const x of [x0-.13,x1+.13])for(let s=s0+.6;s<s1-.6;s+=1.5){const t=min(s+1.4,s1-.6);if(x===x0-.13&&abs((s+t)/2-d)<dw+.5&&0)continue;q(Fs(s,x,H-1.05),Fs(t,x,H-1.05),Fs(t,x,H-1.85),Fs(s,x,H-1.85),[1.02,1.08,1.16],19,[0,0,1,1]);bx(t-.02,t+.12,x-.02,x+.02,H-1.9,H-1.0,[.30,.32,.34],27)}
  // a dark skirting and the cap of the block
  for(const x of [x0-.14,x1+.14])bx(s0+.12,s1-.12,x-.02,x+.02,0,.12,[.24,.25,.26],22);
  q(Fs(s0,x1,H-.05),Fs(s1,x1,H-.05),Fs(s1,x0,H-.05),Fs(s0,x0,H-.05),CEIL,22,[0,0,36,20],[0,0,-1]);
  for(let s=s0+1.5;s<s1;s+=1.5)bx(s-.05,s+.05,x0-.12,x1+.12,H-.32,H-.06,[.40,.41,.43],27);
  // portal frames: steel columns on the long walls, a rafter across
  for(const s of [-74,-56]){for(const x of [x0-.32,x1+.32])bx(s-.16,s+.16,x-.2,x+.2,0,H-.3,[.30,.36,.44],27);bx(s-.12,s+.12,x0-.12,x1+.12,H-.95,H-.3,[.30,.36,.44],27)}
  // the shop lights: twin tubes in a steel housing, hung on chains
  for(let s=s0+4;s<s1-2;s+=6)for(const x of [-20.5,-26,-31.5]){const T=Fr(s,x,PI/2,H-2.0);box(T,-.75,-.13,0,.75,.13,.1,[.42,.43,.45],27);q(T(-.72,-.1,-.002),T(.72,-.1,-.002),T(.72,.1,-.002),T(-.72,.1,-.002),LAMP,19,[0,0,1,1],[0,0,-1]);
   for(const e of [-.6,.6])post(T(e,0,.1),T(e,0,1.95),.012,[.30,.30,.32],3)}
  K.put();
  // ---- the lift: two steel posts with red carriages, base plates, the beam over with its stop bar, the power pack and its hose
  const L=K.frameAt(Fs(...GA.lift,0),heading(GA.lift[0]));   // u across the car (toward the street is +u), v along it
  for(const e of [-1,1]){const u=e*1.6;box(L,u-.22,-.3,0,u+.22,.3,.04,[.28,.29,.31],27);box(L,u-.18*e-.03,-.24,0,u-.18*e+.03,.24,4.0,[.26,.36,.62],27);for(const v of [-.24,.24])box(L,u-.18,v-.03,0,u+.18,v+.03,4.0,[.26,.36,.62],27);
   box(L,u-.04,-.06,.3,u+.04,.06,3.8,[.70,.72,.74],27);for(let z=.4;z<3.8;z+=.1)box(L,u-.05,-.065,z,u+.05,.065,z+.02,[.25,.26,.28],27)}
  box(L,-1.85,-.16,4.0,1.85,.16,4.24,[.26,.36,.62],27);post(L(-1.3,0,3.9),L(1.3,0,3.9),.03,[1.2,.2,.1],6);
  box(L,1.88,-.3,.6,2.24,.05,1.3,[.30,.31,.33],27);post(L(2.06,-.12,1.3),L(2.06,-.12,1.75),.12,[.20,.21,.23],10,.12,27);post(L(2.0,.05,.8),L(2.3,.05,.8),.06,[.14,.14,.15],8);
  post(L(1.9,-.2,1.2),L(1.75,-.2,3.95),.02,RUBBER,4);post(L(1.75,-.2,3.95),L(-1.75,-.2,4.0),.02,RUBBER,4);post(L(-1.75,-.2,4.0),L(-1.7,-.2,.6),.02,RUBBER,4);
  box(L,1.86,.30,1.5,2.0,.32,1.8,[1.2,1.0,.18],27);box(L,1.861,.321,1.62,2.0,.322,1.68,[.1,.1,.1],27);   // the warning label
  // ---- the bench along the s0 wall: steel frame, a thick wood top, a shelf, a vice, a lamp; the pegboard and the tools over it; the calendar
  const B=Fr(-79.35,-27.1);  // u along the bench (+x), v out from the wall (+s)
  box(B,-4.5,-.45,.9,4.5,.45,.96,WOOD_,22);box(B,-4.5,-.45,.25,4.5,.4,.29,[.36,.38,.40],27);
  for(const u of [-4.4,-1.5,1.5,4.4])for(const v of [-.4,.36])box(B,u-.03,v-.03,0,u+.03,v+.03,.9,[.36,.38,.40],27);
  for(let i=0;i<6;i++){const u=-3.9+i*1.4;box(B,u,-.3,.29,u+.6,.15,.29+.18+.12*hsh(i,5),[[.62,.16,.12],[.16,.30,.52],[.24,.24,.26]][i%3],22)}
  {const u=3.7;box(B,u-.12,.3,.96,u+.12,.45,1.08,[.20,.30,.48],27);box(B,u-.1,.45,1.0,u+.1,.6,1.14,[.20,.30,.48],27);post(B(u-.2,.52,1.07),B(u+.2,.52,1.07),.012,CHROME,6)}
  {post(B(-3.6,-.3,.96),B(-3.6,-.3,1.5),.015,DARK_,5);post(B(-3.6,-.3,1.5),B(-3.6,.1,1.62),.015,DARK_,5);box(B,-3.72,.05,1.5,-3.48,.2,1.62,[.70,.12,.08],27)}
  for(let i=0;i<5;i++){const c=B(-2.2+i*.22,-.2+.1*hsh(i,2),.96);post(c,add(c,[0,0,.12+.08*hsh(i,3)]),.045,[[.62,.16,.12],[.82,.72,.2],[.16,.30,.52],[.3,.3,.3],[.62,.16,.12]][i],8,.045,27)}
  box(B,-.8,-.1,.96,.1,.3,.98,[.78,.72,.62],22);box(B,.3,-.05,.96,.75,.25,1.05,[.62,.14,.10],27);   // a rag, a parts tray
  {const [a,b,c,e]=shopUV('peg');q(B(-2.25,-.43,2.45),B(2.25,-.43,2.45),B(2.25,-.43,1.07),B(-2.25,-.43,1.07),[1,1,1],24,[a,b,c,e])}
  // the tools on the pegboard: spanners in a row, screwdrivers, a hammer, pliers, a saw (u from -2.25 to 2.25 across the board's 512 pixels)
  const pu=px=>-2.25+px/512*4.5,pz=py=>2.45-py/192*1.38;
  for(let i=0;i<9;i++){const u=pu(40+i*22),l=(60+i*9)/192*1.38;box(B,u-.012,-.41,pz(40)-l,u+.012,-.39,pz(40),CHROME,27,0);post(B(u,-.4,pz(40)-l-.03),B(u,-.37,pz(40)-l-.03),.03,CHROME,8);post(B(u,-.4,pz(34)),B(u,-.37,pz(34)),.035,CHROME,8)}
  for(let i=0;i<6;i++){const u=pu(263+i*20),l=(90+i*6)/192*1.38;post(B(u,-.38,pz(36)),B(u,-.38,pz(36)-l*.45),.014,[[.82,.12,.1],[.9,.75,.1],[.12,.32,.62]][i%3],6,.014,22);post(B(u,-.38,pz(36)-l*.45),B(u,-.38,pz(36)-l),.004,CHROME,4)}
  box(B,pu(400),-.42,pz(58),pu(470),-.36,pz(40),[.30,.31,.33],27);post(B(pu(436),-.39,pz(58)),B(pu(436),-.39,pz(128)),.014,[.55,.36,.2],6,.014,22);
  post(B(pu(254),-.39,pz(165)),B(pu(346),-.39,pz(165)),.012,[.85,.1,.08],6,.012,22);box(B,pu(60),-.42,pz(164),pu(210),-.4,pz(150),[.70,.72,.74],27);box(B,pu(390),-.42,pz(180),pu(408),-.37,pz(150),[.82,.12,.1],22);
  {const [a,b,c,e]=shopUV('cal');q(B(-3.0,-.43,2.4),B(-2.55,-.43,2.4),B(-2.55,-.43,1.8),B(-3.0,-.43,1.8),[1,1,1],24,[a,b,c,e])}
  K.put();
  // ---- the tool chests: red, rolling, drawers with steel pulls, a top box with its lid shut
  const chest=(s,x,rot)=>{const T=Fr(s,x,rot);   // v out of the front
   box(T,-.55,-.3,.12,.55,.3,1.02,RED_,27);for(let j=0;j<6;j++){const z=.18+j*.14;box(T,-.52,.3,z,.52,.32,z+.12,mulc(RED_,1.06),27);post(T(-.35,.34,z+.09),T(.35,.34,z+.09),.01,CHROME,5)}
   box(T,-.56,-.31,1.02,.56,.31,1.06,[.14,.14,.15],22);box(T,-.5,-.26,1.06,.5,.24,1.42,RED_,27);for(let j=0;j<2;j++){const z=1.1+j*.12;box(T,-.47,.24,z,.47,.26,z+.1,mulc(RED_,1.06),27);post(T(-.3,.28,z+.07),T(.3,.28,z+.07),.008,CHROME,5)}
   box(T,-.51,-.27,1.42,.51,.25,1.48,mulc(RED_,.9),27);for(const u of [-.45,.45])for(const v of [-.22,.22])post(T(u,v,0),T(u,v,.12),.05,RUBBER,8);
   post(T(-.62,-.2,.9),T(-.62,.2,.9),.014,CHROME,5)};
  chest(-46.9,-25.2,PI);chest(-79.4,-20.2,0);
  // ---- the tyre rack on the back wall: steel uprights, two rails, tyres stood on edge
  {for(const s of [-65.4,-62,-58.6])for(const x of [-35.2,-35.75])post(Fs(s,x,0),Fs(s,x,2.1),.025,[.30,.36,.44],4,.025,27);
   for(const z of [.12,1.05])for(const x of [-35.2,-35.75])post(Fs(-65.4,x,z),Fs(-58.6,x,z),.025,[.30,.36,.44],4,.025,27);
   for(const z of [.12,1.05])for(let i=0;i<10;i++){const s=-65.1+i*.66+.04*hsh(i,z*9),r=.30+.03*hsh(i,z*3),w_=.11+.02*hsh(i,7);post(Fs(s,-35.47-w_,z+r),Fs(s,-35.47+w_,z+r),r,RUBBER,16,r,22);
    post(Fs(s,-35.47+w_,z+r),Fs(s,-35.47+w_+.003,z+r),r*.62,[.16,.16,.17],14,r*.6,22);post(Fs(s,-35.47+w_+.003,z+r),Fs(s,-35.47+w_+.004,z+r),r*.5,[.62,.64,.66],12,r*.12,27)}}
  // ---- the compressor: a red tank on its feet, the motor and its belt guard, the gauge; its yellow hose to a reel on the wall and across the floor
  {const z=.5,a=Fs(-46.6,-34.95,z),b=Fs(-44.6,-34.95,z);post(a,b,.32,RED_,14,.32,27);post(add(a,mul(unit(sub(a,b)),.12)),a,.12,RED_,14,.32,27);post(b,add(b,mul(unit(sub(b,a)),.12)),.32,RED_,14,.12,27);
   for(const s of [-46.2,-45.0])for(const x of [-34.75,-35.15])post(Fs(s,x,0),Fs(s,x,.25),.03,DARK_,4);
   bx(-46.2,-45.6,-34.7,-35.2,.82,1.2,[.22,.23,.25],27);post(Fs(-45.9,-34.95,1.2),Fs(-45.9,-34.95,1.26),.1,[.22,.23,.25],8);bx(-45.5,-44.9,-34.72,-35.18,.82,1.1,[.30,.31,.33],27);
   const T=Fr(-46.82,-34.95,-PI/2,.62);{const [u0,v0,u1,v1]=shopUV('gauge');q(T(-.07,-.1,.07),T(.07,-.1,.07),T(.07,-.1,-.07),T(-.07,-.1,-.07),[1,1,1],24,[u0,v0,u1,v1])}
   const reel=Fs(-44.2,-31.5,1.4);for(let k=0;k<4;k++){let p=null;for(let i=0;i<=16;i++){const a_=TAU*i/16,r=.2+.02*k,c=Fs(-44.2+cos(a_)*.0+.0,-31.5+cos(a_)*r,1.4+sin(a_)*r);const cc=add(c,[0,0,0]);if(p)post(p,cc,.013,[1.25,.95,.1],4);p=cc}}
   bx(-44.2,-44.12,-31.2,-31.8,1.1,1.7,[.30,.31,.33],27);
   let p=Fs(-44.3,-31.5,1.2);for(const [s,x,zz] of [[-44.5,-31.3,.4],[-44.9,-30.8,.03],[-46.2,-29.6,.03],[-48.4,-29.9,.03],[-50.0,-31.0,.03],[-50.6,-32.3,.03]]){const c=Fs(s,x,zz);post(p,c,.013,[1.25,.95,.1],4);p=c}
   post(Fs(-46.8,-34.95,.5),Fs(-47.2,-34.4,.03),.013,[1.25,.95,.1],4);post(Fs(-47.2,-34.4,.03),Fs(-48.4,-31.8,.03),.013,[1.25,.95,.1],4)}
  // ---- posters on the back wall over the machines, the whiteboard by the chest, Odell's sign by the door
  const onWall=(n,s,x,z0,z1,w,rot,flip)=>{const T=Fr(s,x,rot,0),[a,b,c,e]=shopUV(n);q(T(-w,0,z1),T(w,0,z1),T(w,0,z0),T(-w,0,z0),[1,1,1],24,flip?[c,b,a,e]:[a,b,c,e])};
  // back wall (x1): seen from inside, facing +x; rot PI/2 puts +u on screen right... checked in the render (u = -s)
  onWall('p1',-70.5,x1+.14,2.3,3.6,.43,-PI/2);onWall('p2',-68.8,x1+.14,2.3,3.6,.43,-PI/2);onWall('p3',-54.0,x1+.14,2.3,3.6,.43,-PI/2);
  onWall('board',-44.14,-28.4,1.15,2.35,.9,PI,1);
  onWall('socks',d+3.6,x0-.14,1.45,1.95,.5,PI/2);
  K.put();
  // ---- the crates, the bike table, the mat by the door with the shoes on it
  for(const [s,x] of GA.crates){const k=GA.crates.findIndex(c=>c[0]===s),T=K.frameAt(Fs(s,x,k===3?.8:0),heading(s)+.2*hsh(k,1));box(T,-.4,-.4,0,.4,.4,.78,[.68,.58,.45],22);for(const z of [.08,.7])box(T,-.41,-.41,z,.41,.41,z+.06,[.54,.44,.33],22)}
  {const T=Fr(-77.2,-21.5);box(T,-1.3,-.5,0,1.3,.5,.7,[.25,.26,.28],27);box(T,-1.35,-.55,.7,1.35,.55,.76,[.55,.57,.59],27)}
  {const M=K.frameAt(Fs(d+3.6,x0-.9,0),heading(d));box(M,-.8,-.5,.03,.8,.5,.05,[.12,.12,.13],22);for(let i=0;i<4;i++){const u=-.6+i*.38;box(M,u,-.2,.05,u+.12,.12,.14,i%2?[.15,.12,.1]:[.75,.72,.68],22);box(M,u+.15,-.2,.05,u+.27,.12,.14,i%2?[.15,.12,.1]:[.75,.72,.68],22)}}
  K.put();
  hookBoard();
  // ---- the van, along the s1 end wall: a white panel van in the shop's colours, a ladder on its roof
  van(...GA.van);
  // ---- two trees: an oak behind the garage, one by the gate
  for(const [s,x,h,kd] of [[-58,-49.5,12,2],[-118,-50.5,10,1],[-36,-47.5,9,0]]){const p=wp(s,x),z=ground(p[0],p[1]);broadleaf(p[0],p[1],z,h,kd,{wide:.7,n:56})}
  // across the street: a fence, another shed, a stack of pallets
  for(let s=-160;s<20;s+=3){const a=at(s,10.5),b=at(s+3,10.5);post(add(a,[0,0,-.3]),add(a,[0,0,2.2]),.04,GREY_,4);q(add(a,[0,0,2.1]),add(b,[0,0,2.1]),add(b,[0,0,.05]),add(a,[0,0,.05]),[.58,.60,.58],13,[0,2.1,3,0])}
 })}
// the work van: a box body with a sloped nose, dark glass, the sign on its side, wheels in their arches, a ladder on the roof racks. (s, x): its middle; nose toward +s
function van(s,x){const {q,post,box}=K,T=Fr(s,x,0),W=1.0,Lb=2.6,Wh=[.88,.87,.84],G=[.10,.12,.14];
 box(T,-W,-Lb,.38,W,1.5,2.35,Wh,16);box(T,-W,1.5,.38,W,2.45,1.15,Wh,16);
 q(T(-W,1.5,2.35),T(W,1.5,2.35),T(W,2.2,1.2),T(-W,2.2,1.2),G,7);for(const e of [-1,1]){const u=e*W;q4(T(u,1.5,2.35),T(u,2.2,1.2),T(u,2.45,1.15),T(u,1.5,1.15),[0,0],[0,0],[0,0],[0,0],Wh,16);q(T(u+e*.005,1.55,2.15),T(u+e*.005,2.12,1.25),T(u+e*.005,2.12,1.25),T(u+e*.005,1.55,1.3),G,7);q(T(u+e*.005,.7,2.15),T(u+e*.005,1.5,2.15),T(u+e*.005,1.5,1.3),T(u+e*.005,.7,1.3),G,7)}
 function q4(A,B,C,D,a,b,c,d,col,k){K.q4(A,B,C,D,a,b,c,d,col,k)}
 box(T,-W-.02,2.4,.4,W+.02,2.52,.72,[.2,.2,.22],16);for(const e of [-.7,.7])box(T,e-.18,2.44,.85,e+.18,2.46,1.0,[1.6,1.55,1.4],19);box(T,-W-.02,-Lb-.08,.4,W+.02,-Lb+.02,.6,[.2,.2,.22],16);for(const e of [-.85,.85])box(T,e-.08,-Lb-.01,.9,e+.08,-Lb+.01,1.3,[1.0,.12,.08],19);
 // the sign on both sides: on the street side (+u) it reads from the nose... the texture runs from the tail on the -u side
 {const [a,b,c,e]=shopUV('van');q(T(W+.01,-2.2,2.0),T(W+.01,.6,2.0),T(W+.01,.6,1.3),T(W+.01,-2.2,1.3),[1,1,1],25,[a,b,c,e]);q(T(-W-.01,.6,2.0),T(-W-.01,-2.2,2.0),T(-W-.01,-2.2,1.3),T(-W-.01,.6,1.3),[1,1,1],25,[c,b,a,e])}
 post(T(W+.01,-.4,.4),T(W+.01,-.4,2.3),.006,[.5,.5,.5],3);
 for(const v of [-1.7,1.6])for(const e of [-1,1]){post(T(e*(W-.22),v,.36),T(e*(W+.02),v,.36),.36,RUBBER,14,.36,22);post(T(e*(W+.022),v,.36),T(e*(W+.03),v,.36),.2,[.6,.62,.64],10,.2,16)}
 for(const v of [-2.2,-.6,1.0])post(T(-W+.1,v,2.42),T(W-.1,v,2.42),.03,DARK_,4);for(const e of [-.3,.3])post(T(e,-2.4,2.5),T(e,1.3,2.5),.025,[.75,.76,.78],5);for(let v=-2.2;v<1.3;v+=.3)post(T(-.3,v,2.5),T(.3,v,2.5),.015,[.75,.76,.78],4)}
// the board of thirteen hooks: a painted mark over each of the first twelve and a key on its hook (the silver key tags), nothing over the last and a broom on it
// (u grows to the left seen from inside: the marks read from the left, the broom's hook, i = 0, is the last on the right)
function hookBoard(){const {q,post,box}=K,[s,x]=GA.hooks,B=K.frameAt(wp(s,x+.02,0),heading(s)-PI/2);   // u along the wall, v out of it into the garage
 box(B,-1.5,-.04,1.3,1.5,0,2.0,[.72,.56,.38],22);q(B(1.45,.005,1.95),B(-1.45,.005,1.95),B(-1.45,.005,1.72),B(1.45,.005,1.72),[1.1,1.1,1.1],6,rowUV(0));
 for(let i=0;i<13;i++){const u=-1.385+i*2.77/12;post(B(u,.0,1.62),B(u,.09,1.6),.012,[.7,.7,.72],4,.008,27);
  if(i>0){post(B(u,.07,1.6),B(u,.07,1.45),.006,[.8,.8,.8],3);box(B,u-.028,.05,1.36,u+.028,.08,1.46,[1.05,1.05,1.05],27);post(B(u,.065,1.36),B(u,.065,1.27),.008,[.75,.62,.3],4)}
  else{  // the broom: a long handle hung from its hook, the straw head flaring at the floor, stitched in two bands
   post(B(u,.1,1.64),B(u+.02,.12,.5),.017,[.62,.44,.28],6,.017,22);const c=u+.02,S=[.80,.68,.46],Sd=[.66,.55,.36];
   // a flat corn broom: the head a fan, narrow at the handle, wide and ragged at the floor; two red stitched bands
   for(const v of [.085,.155]){K.q4(B(c-.05,v,.52),B(c+.05,v,.52),B(c+.19,v,.01),B(c-.19,v,.01),[0,0],[0,0],[0,0],[0,0],v<.1?Sd:S,22)}
   for(const e of [-1,1])K.q4(B(c+e*.05,.085,.52),B(c+e*.05,.155,.52),B(c+e*.19,.155,.01),B(c+e*.19,.085,.01),[0,0],[0,0],[0,0],[0,0],Sd,22);
   for(const z of [.36,.42]){const w=.05+.14*(.52-z)/.51;box(B,c-w-.006,.08,z,c+w+.006,.16,z+.022,[.62,.16,.12],22)}
   for(let k=0;k<12;k++){const du=-.18+k*.033;post(B(c+du,.12,.04),B(c+du*1.08,.12+.02*(hsh(k,3)-.5),-.015+.03*hsh(k,5)),.004,Sd,3)}}}}
// things that move: drawn with a matrix of their own (day.js). PIECES[name] = {on, M}
const PIECES={door:{on:1,M:I},arms:{on:1,M:I},tape:{on:0,M:I}};CONES.forEach(c=>PIECES['cone'+c.i]={on:1,M:I});
function piecesBuild(){const {box,post,q}=K,g=(name,fn)=>K.group({hide:()=>true,piece:name,far:1e9},fn),F=K.frameAt([0,0,0],0);
 // the roller door: ribbed slats of galvanised steel, grimier toward the bottom, a rubber seal along the foot, a handle low down
 g('door',()=>{const dw=GA.doorW/2;for(let z=0,j=0;z<GA.doorH;z+=.18,j++){const dirt=sm(.9,0,z),c=[.74,.76,.77].map((v,i)=>mix(v,[.40,.37,.33][i],dirt*.8));const cc=mulc(c,.95+.08*hsh(j,3));
   box(F,-dw+.02,-.05,z,dw-.02,0,z+.15,cc,16);box(F,-dw+.02,-.065,z+.14,dw-.02,-.04,z+.18,mulc(cc,.75),16);for(let k=0;k<3;k++)if(hsh(j,k+7)<.25*dirt+.04){const u=-dw+.3+4.4*hsh(j,k);box(F,u,-.052,z+.02,u+.2+.3*hsh(k,j),-.051,z+.12,[.30,.27,.22],16)}}
  box(F,-dw+.02,-.07,0,dw-.02,.02,.06,RUBBER,16);box(F,-.3,-.12,.55,.3,-.05,.6,DARK_,16);box(F,-dw+.02,-.07,.06,dw-.02,-.05,.12,[.36,.36,.36],16)});
 // the lift's carriages and four arms with their rubber pads, which rise with the car
 g('arms',()=>{for(const e of [-1,1]){box(F,e*1.6-.24,-.36,-.1,e*1.6+.24,.36,.5,[.74,.13,.10],16);for(const v of [-1.25,1.25]){box(F,e*1.6-.1,v-.08,0,e*.45,v+.08,.1,[.40,.42,.45],16);box(F,e*1.0-.1,(v>0?1:-1)*.2,0,e*1.0+.1,v,.1,[.40,.42,.45],16);post(F(e*.6,v,.1),F(e*.6,v,.18),.09,RUBBER,10)}}});
 // a cone: orange, a white band, a black foot
 for(const c of CONES)g('cone'+c.i,()=>{box(F,-.2,-.2,0,.2,.2,.03,[.15,.15,.15],5);post(F(0,0,.03),F(0,0,.32),.15,[1.45,.42,.05],10,.08,5);post(F(0,0,.32),F(0,0,.42),.08,[1.3,1.3,1.3],10,.06,5);post(F(0,0,.42),F(0,0,.58),.06,[1.45,.42,.05],10,.02,5)});
 // the cassette: a dark shell 10 x 6.4 cm, the label and the window on top
 g('tape',()=>{box(F,-.05,-.032,0,.05,.032,.012,[.16,.16,.17],5);const [a,b,c,e]=shopUV('tape');q(F(-.05,.032,.0125),F(.05,.032,.0125),F(.05,-.032,.0125),F(-.05,-.032,.0125),[1,1,1],25,[a,b,c,e],[0,0,1])})}
function pieces(S,u){const cs=chunks.filter(c=>c.piece&&PIECES[c.piece]&&PIECES[c.piece].on);if(!cs.length)return;
 if(S){u=use(depPr,['forest','flora']);gl.uniformMatrix4fv(u.p,false,S.p)}
 for(const c of cs){gl.uniformMatrix4fv(u.mdl,false,PIECES[c.piece].M);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.uniformMatrix4fv(u.mdl,false,I)}
// where the pieces are now
function piecesPlace(t){
 const d=GA.door,h=heading(d)+PI/2;PIECES.door.M=mm(tr(wp(d,GA.x[0]-.18,DOOR.up*GA.doorH*.97)),rz(-h));
 PIECES.arms.M=mm(tr(wp(...GA.lift,LIFT.up*1.75+.05)),rz(-heading(GA.lift[0])));
 for(const c of CONES){const P=PIECES['cone'+c.i];if(!c.hit){P.M=tr(wp(c.s,c.x,0));continue}
  // knocked: it tips over the way it was hit and slides a little
  const q=min(1,(t-c.t)/.35),o=wp(c.s+c.ds*sm(0,1,min(1,(t-c.t)/.8)),c.x+c.dx*sm(0,1,min(1,(t-c.t)/.8)),.0);P.M=mm(mm(tr(o),rz(-c.dir)),rx(-q*PI/2*.92))}}
