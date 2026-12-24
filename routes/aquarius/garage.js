// ---------- AQUARIUS: Naomi's garage. The old machine shop of the Boatyards (mountain.js), on the boatyard lane with the boat basin across it: a timber shop of ----------
// the forties, 20 by 13 m, board walls in faded barn red, a corrugated roof, a roll-up steel door under her painted sign, MOTO in neon in the window, an apron with oil
// on it, the yard with the cones behind a plank fence. Inside, under trusses and three hanging lamps, the white floor Naomi has just done (hence the socks): the
// two-post lift with the 911, the bench and its pegboard, the tool chests, ten machines along the back wall with the fairings and helmets on a shelf over them,
// one stripped on the bike table and one under a sheet, an engine on its stand, the tyre rack and the exhausts, the compressor, the oxblood sofa and the crates by
// the small door (sofa and crates: Poly Haven, CC0, furniture.js), posters, the whiteboard, and by the door the board of thirteen hooks. Things that move are
// pieces with a matrix of their own (piece(), day.js): the roller door, the lift's arms, each cone, the tape.
// (s, x) on the straight: x < 0 is the yard side. The door is at s = GA.door in the front wall x = GA.x[0]. Materials: day.js (22-27 are this place's)
const GA={s:[-74,-54],x:[-14,-27],door:A.door,doorW:4.6,doorH:3.9,pdoor:-57,pdoorOpen:1,H:5.0,rise:2.4,
 lift:[A.door,-19.8],
 // the twelve machines: ten along the back wall, one up on the bike table, one under a dust sheet by the tyre rack
 machines:[[-71.6,-25.6],[-70.1,-25.6],[-68.6,-25.6],[-67.1,-25.6],[-65.6,-25.6],[-64.1,-25.6],[-62.6,-25.6],[-61.1,-25.6],[-59.6,-25.6],[-58.1,-25.6],[-69.2,-21.5],[-56.8,-22.4]],
 bench:[[-73.9,-73.0,-15.7,-24.3]],
 crates:[[-55.0,-14.75],[-55.05,-15.42],[-55.0,-14.75]],
 seat:[-55.75,-17.2,PI],               // the sofa he sits on: [s, x, a]
 hooks:[-70.1,-14.2],                 // the board on the inside of the front wall
 park:[-71,-10.2],                    // where he leaves the car outside, along the front
 cones:{s:[-150,-86],x:[-10,-40]},
 // more that stands in the way (people.js blocks()): [s0, s1, x0, x1], x0 > x1
 props:[[-73.95,-72.9,-24.4,-26.85],[-73.4,-72.2,-14.9,-16.0],[-59.4,-58.2,-22.0,-23.1],[-70.0,-68.4,-16.3,-17.4],[-69.8,-68.6,-20.1,-22.9],[-55.0,-54.1,-19.4,-23.9],[-55.75,-54.1,-25.5,-26.85],[-55.15,-54.1,-18.5,-19.3],[-55.9,-54.1,-16.2,-18.2],[-53.2,-47.6,-18.8,-21.2],[-77.25,-75.2,-14.35,-15.45],[-53.35,-51.95,-12.45,-13.55],[-67.3,-66.3,-12.4,-13.4]],
 van:[-50.4,-20],
 boats:[-41,14,-26.5,-44]};   // the hulls on stands and the container past the van
const BARNRED=[.62,.27,.21],TRIMW=[.92,.90,.84];
// the shop's pictures: pixels in the 1024 square painted by shopArt() (build.js)
const SHOP={sign:[0,0,1024,192],peg:[0,192,512,384],p1:[512,192,682,448],p2:[682,192,852,448],p3:[852,192,1022,448],tape:[0,448,128,528],gauge:[128,448,256,576],
 socks:[256,448,512,576],cal:[512,448,640,618],board:[640,448,1024,704],van:[0,704,512,832],neon:[512,704,768,832],p4:[768,704,1024,832],
 ghost:[0,832,1024,960],chand:[0,960,512,1024],p5:[512,960,1024,1024]};
const shopUV=n=>{const r=SHOP[n];return [(r[0]+1)/1024,(r[1]+1)/1024,(r[2]-1)/1024,(r[3]-1)/1024]};
// the course of cones: a loop round the yard, twice. [s, x] of each cone; the gates go in this order
const CONES=[[-96,-14],[-96,-18],[-118,-22],[-118,-26.5],[-140,-14],[-140,-18],[-131,-34],[-131,-37.5],[-106,-36],[-106,-32],[-92,-30],[-92,-26.5]].map(([s,x],i)=>({s,x,i,hit:0,t:0,dir:0}));
const DOOR={up:0},LIFT={up:0},TAPE={on:0,M:I},KEY={on:0},PAD={on:0};
const SHEET=[.80,.77,.70],ROOF_=[.56,.42,.34],TRIM=[.30,.32,.34],RED_=[.74,.13,.10],GREY_=[.55,.57,.59],DARK_=[.20,.21,.23],CHROME=[.95,.95,.97],
 FLOOR=[.66,.66,.64],BLOCKW=[.26,.36,.32],UPPER=[.70,.58,.44],CEIL=[.56,.46,.36],LAMP=[1.62,1.56,1.42],RUBBER=[.10,.10,.11],WOOD_=[.64,.53,.40],TRUSS=[.52,.40,.30];
// frames on the straight: rot 0 gives u = +x (toward the street), v = +s; boxes square to the straight in (s, x)
const Fr=(s,x,rot=0,z=0)=>K.frameAt(wp(s,x,z),heading(s)+rot);
function bx(s0,s1,x0,x1,z0,z1,c,k=22){const sc=(s0+s1)/2,xc=(x0+x1)/2,F=Fr(sc,xc);K.box(F,min(x0,x1)-xc,min(s0,s1)-sc,z0,max(x0,x1)-xc,max(s0,s1)-sc,z1,c,k)}
// an oil stain: a ragged dark patch just over the floor
function stain(s,x,r,c,k=5,z=.016){const n=14,o=wp(s,x,z),P=i=>{const a=TAU*i/n,q=r*(.6+.55*hsh(s*7+i,x*3));return wp(s+cos(a)*q,x+sin(a)*q*.8,z)};for(let i=0;i<n;i++)K.tri(o,P(i),P(i+1),[0,0],[1,0],[1,1],c,k,[0,0,1])}
// the light indoors, from where a point is: three hanging lamps make pools, the door lets the day in, the corners and the roof are darker. Read by day.js's kit (LIT)
const SHOPLAMPS=[[A.door,-19.8,4.1,1.15,5.2],[-70.6,-20.0,3.2,1.0,4.2],[-56.8,-20.6,4.1,.8,4.6]];
function shopLight(w,c){if(typeof gdLight==='function')return gdLight(w,c);const o=wp(A.door,0,0),h=heading(A.door),dx=w[0]-o[0],dy=w[1]-o[1],s=A.door+dx*sin(h)+dy*cos(h),x=dx*cos(h)-dy*sin(h),z=w[2]-YZ;
 let L=.34;for(const [ls,lx,lz,pw,r] of SHOPLAMPS){const d2=(s-ls)**2+(x-lx)**2+((z-lz)*1.6)**2;L+=pw*exp(-d2/(r*r))}
 const [s0,s1]=GA.s,[x0,x1]=GA.x,door=DOORL(s,x,z);L+=door;
 const wall=min(s-s0,s1-s,x0-x,x-x1),corner=sm(0,1.4,wall);L*=.72+.28*corner;L*=1-.32*sm(GA.H-.6,GA.H+GA.rise,z);
 const ka=clamp(L),kc=max(1,L);return [c[0]*sqrt(kc),c[1]*sqrt(kc),c[2]*sqrt(kc),ka]}
// the day in the door's mouth: bright on the floor just in, fading over a few metres
const DOORL=(s,x,z)=>{const d=GA.door,w=GA.doorW/2;return .55*sm(w+1.6,w-.4,abs(s-d))*sm(-6.5,-.2,x-GA.x[0])*(1-sm(0,4,z))}
function garage(){
 const {q,post,box}=K,Fs=(s,x,z=0)=>wp(s,x,z),[s0,s1]=GA.s,[x0,x1]=GA.x,H=GA.H,R=GA.rise,d=GA.door,dw=GA.doorW/2,dh=GA.doorH,pd=GA.pdoor;
 K.group({to:400,far:900},()=>{
  // the yard: concrete slabs, level with the street, seams between them; each slab sits on the ground under it, so no grass comes up through
  const Y=(s,x,z=.012)=>Fs(s,x,z),gz=(s,x)=>{const p=Fs(s,x);return ground(p[0],p[1])-p[2]};
  const cells=[];for(let s=-160;s<20;s+=6)for(let x=-44;x<-7.2;x+=6){const a=min(s+6,20),b=min(x+6,-7.2),S0=s0-.3,S1=s1+.3,X0=x1-.3,X1=x0+.3;
   if(a<=S0||s>=S1||b<=X0||x>=X1){cells.push([s,a,x,b]);continue}   // round the shop: the cell less the shop's footprint
   if(s<S0)cells.push([s,S0,x,b]);if(a>S1)cells.push([S1,a,x,b]);const m0=max(s,S0),m1=min(a,S1);if(x<X0)cells.push([m0,m1,x,X0]);if(b>X1)cells.push([m0,m1,X1,b])}
  for(const [s,a,x,b] of cells){const z=max(.012,gz(s,x),gz(a,x),gz(s,b),gz(a,b),gz((s+a)/2,(x+b)/2)+.01)+.012;
   // w4-boatyards: not one pale lot. Old blue-black tarmac where the cones are and along the lane, worn paler in the wheel lines; the shop's apron and the
   // boatyard end in concrete, sun-bleached and stained (it read as one grey concrete field from every camera)
   const sc=(s+a)/2,xc=(x+b)/2,apron=sc>-84&&sc<-44&&xc>-31,tarmac=!apron&&(sc<-84||xc>-22),wear=tarmac?sm(3,0,abs(xc+26))*.05+sm(3,0,abs(xc+14))*.04:0,
    g=tarmac?.25+.035*hsh(s,x)+wear:.37+.05*hsh(s,x);q(Y(s,b,z),Y(a,b,z),Y(a,x,z),Y(s,x,z),tarmac?[g*.97,g*.99,g*1.04]:[g*1.02,g*1.0,g*.93],5,[0,0,1,1],[0,0,1]);if(!tarmac)q(Y(s,b,z+.004),Y(s+.08,b,z+.004),Y(s+.08,x,z+.004),Y(s,x,z+.004),[.40,.40,.39],5,[0,0,1,1],[0,0,1]);if(!tarmac)q(Y(s,x+.08,z+.004),Y(a,x+.08,z+.004),Y(a,x,z+.004),Y(s,x,z+.004),[.40,.40,.39],5,[0,0,1,1],[0,0,1]);
   if(z>.05)for(const [p0,p1] of [[[s,x],[a,x]],[[a,b],[s,b]]])q(Y(...p0,z),Y(...p1,z),Y(...p1,-.4),Y(...p0,-.4),[.38,.37,.35],5)}
  // the apron before the doors: smoother, paler concrete, oil where the bikes stand and where cars have dripped
  q(Y(s0-6,-7.4,.016),Y(s1+3,-7.4,.016),Y(s1+3,x0+.05,.016),Y(s0-6,x0+.05,.016),[.50,.49,.46],5,[0,0,1,1],[0,0,1]);
  for(const [s,x,r] of [[d-1.2,-12.0,.9],[d+1.6,-12.6,.6],[GA.park[0]+.8,-10.4,.8],[GA.park[0]-1.4,-10.8,.45],[-53.2,-12.2,.5],[-55.0,-11.8,.35],[-67.4,-11.4,.7],[-78.4,-11.3,.6]]){stain(s,x,r*1.25,[.40,.39,.36],5,.02);stain(s+.1,x-.05,r*.7,[.30,.29,.27],5,.022)}
  K.put();
  // painted lines: the start of the cones; a yellow line across the door mouth where the socks begin
  for(const [s,x0_,x1_] of [[-90,-9,-22]])q(Y(s,x1_,.02),Y(s+.15,x1_,.02),Y(s+.15,x0_,.02),Y(s,x0_,.02),[1.15,1.1,.86],5,[0,0,1,1],[0,0,1]);
  // ---- the shell outside: boards painted barn red, faded, on a concrete plinth; white corner boards and eaves; the doors cut in the front wall
  const wallOut=(a,b,c,e,nrm)=>{const L=hypot(c-a,e-b),n=max(1,round(L/1.25));for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,sa=mix(a,c,u),xa=mix(b,e,u),sb=mix(a,c,v),xb=mix(b,e,v),ua=L*u,ub=L*v;
    const mid=(sa+sb)/2,front=abs(xa-x0)<.01&&abs(xb-x0)<.01,inDoor=front&&abs(mid-d)<dw,inP=front&&abs(mid-pd)<.6,inW=front&&mid>-73.6&&mid<-72,z0=inDoor?dh+.2:inP?2.25:.35;
    const col=mulc(BARNRED,.86+.22*hsh(i,a*3+b));
    if(inW){q(Fs(sa,xa,H),Fs(sb,xb,H),Fs(sb,xb,2.6),Fs(sa,xa,2.6),col,13,[ua,H,ub,2.6],nrm);q(Fs(sa,xa,1.1),Fs(sb,xb,1.1),Fs(sb,xb,.35),Fs(sa,xa,.35),col,13,[ua,1.1,ub,.35],nrm);continue}
    q(Fs(sa,xa,H),Fs(sb,xb,H),Fs(sb,xb,z0),Fs(sa,xa,z0),col,13,[ua,H,ub,z0],nrm)}};
  const oN=(ds,dx)=>{const o=Fs(-60,0,0),p=Fs(-60+ds,dx,0);return unit([p[0]-o[0],p[1]-o[1],0])};
  if(typeof bldNaomi!=='function'){   // boatyard-buildings: buildings.js bldNaomi() draws the shell outside when it is packed
  wallOut(s0,x0,s1,x0,oN(0,1));wallOut(s1,x1,s0,x1,oN(0,-1));wallOut(s0,x1,s0,x0,oN(-1,0));wallOut(s1,x0,s1,x1,oN(1,0));
  // the gable ends (s0 and s1): boards up to the ridge
  for(const [s,e] of [[s0,-1],[s1,1]]){const m=(x0+x1)/2,a=Fs(s,x0,H),b=Fs(s,x1,H),c=Fs(s,m,H+R);e<0?K.tri(b,a,c,[0,H],[13,H],[6.5,H+R],BARNRED,13):K.tri(a,b,c,[0,H],[13,H],[6.5,H+R],BARNRED,13);
   // a loft door high in the gable and a window each side below
   bx(s+e*.06-.02,s+e*.06+.02,m+.8,m-.8,H-.2,H+1.4,[.30,.22,.18],16);bx(s+e*.08-.02,s+e*.08+.02,m+.9,m-.9,H+1.4,H+1.55,TRIMW,16)}
  // white trim: corner boards, eaves boards, the plinth
  for(const x of [x0,x1])for(const s of [s0,s1])bx(s-.1,s+.1,x-.1,x+.1,.2,H+.05,TRIMW,16);
  for(const x of [x0,x1])bx(s0-.12,s1+.12,x-.09,x+.09,H-.22,H+.02,TRIMW,16);
  bx(s0-.06,s1+.06,x0+.06,x0-.1,0,.35,[.56,.55,.52],5);bx(s0-.06,s1+.06,x1+.1,x1-.06,0,.35,[.56,.55,.52],5);bx(s0-.06,s0+.1,x0,x1,0,.35,[.56,.55,.52],5);bx(s1-.1,s1+.06,x0,x1,0,.35,[.56,.55,.52],5);
  // gutters and downpipes
  for(const x of [x0+.22,x1-.22]){post(Fs(s0-.3,x,H+.05),Fs(s1+.3,x,H+.05),.08,GREY_,6,.08,16);for(const s of [s0+.4,s1-.4]){post(Fs(s,x,H+.05),Fs(s,x+(x>x1?.02:-.02),.25),.05,GREY_,6,.05,16);post(Fs(s,x,.25),Fs(s,x+(x>x1?.35:-.35),.08),.05,GREY_,6,.05,16)}}
  // the roof: corrugated sheet, rusty, a ridge cap; the eaves overhang
  const rz_=(x0+x1)/2;for(let s=s0-.5;s<s1+.5;s+=1.5){const t=min(s+1.5,s1+.5);q(Fs(s,x0+.55,H-.25),Fs(t,x0+.55,H-.25),Fs(t,rz_,H+R),Fs(s,rz_,H+R),mulc(ROOF_,.9+.2*hsh(s,1)),26,[s,0,t,10.5]);q(Fs(t,x1-.55,H-.25),Fs(s,x1-.55,H-.25),Fs(s,rz_,H+R),Fs(t,rz_,H+R),mulc(ROOF_,.9+.2*hsh(s,2)),26,[t,0,s,10.5])}
  post(Fs(s0-.5,rz_,H+R+.02),Fs(s1+.5,rz_,H+R+.02),.13,TRIM,4,.13,16);
  // windows: six panes in white frames on the end walls and the front; dark glass outside
  const winOut=(s,x,w,z0,z1,nrm,alongS)=>{const P=(u,z)=>alongS?Fs(s+u,x,z):Fs(s,x+u,z);q(P(-w/2-.1,z1+.1),P(w/2+.1,z1+.1),P(w/2+.1,z0-.1),P(-w/2-.1,z0-.1),TRIMW,16,[0,0,1,1],nrm);
   q(P(-w/2,z1),P(w/2,z1),P(w/2,z0),P(-w/2,z0),[.16,.19,.22],7,[0,0,1,1],nrm);for(let i=1;i<3;i++)post(P(-w/2+w*i/3,z1),P(-w/2+w*i/3,z0),.025,TRIMW,4)};
  winOut(-72.8,x0+.08,1.4,1.1,2.6,oN(0,1),1);
  for(const x of [-17.5,-23.5]){winOut(s0-.08,x,2.2,1.5,3.1,oN(-1,0),0);winOut(s1+.08,x,2.2,1.5,3.1,oN(1,0),0)}}
  K.put();
  // ---- round the roller door: a steel frame with hazard stripes, the drum in its hood, a lamp over it, the sign above
  const D=K.frameAt(Fs(d,x0,0),heading(d)+PI/2);   // u along the wall (+u is +s), v out toward the street
  for(const e of [-1,1]){box(D,e*dw-.14,-.02,0,e*dw+.14,.16,dh+.3,DARK_,16);for(let z=0;z<dh;z+=.3)box(D,e*dw-.15,.16,z,e*dw+.15,.17,z+.15,[1.25,.95,.12],16)}
  box(D,-dw-.14,-.02,dh,dw+.14,.16,dh+.3,DARK_,16);
  box(D,-dw-.3,-.05,dh+.3,dw+.3,.55,dh+.95,[.36,.38,.40],16);
  for(const e of [-1,1]){box(D,e*(dw+.5)-.09,-.02,.2,e*(dw+.5)+.09,.6,1.1,[1.25,.95,.12],16);box(D,e*(dw+.5)-.095,.15,.55,e*(dw+.5)+.095,.605,.65,DARK_,16)}   // bollards: yellow steel, a black band, one dented
  post(D(0,.05,dh+1.0),D(0,.55,dh+1.0),.04,DARK_,4);box(D,-.28,.42,dh+.7,.28,.7,dh+.87,DARK_,16);box(D,-.24,.44,dh+.69,.24,.68,dh+.71,LAMP,19);
  {const [a,b,c,e]=shopUV('sign'),z0=H-.55,z1=H+1.15,w=4.2,v=.3;box(D,-w-.08,v-.1,z0-.08,w+.08,v-.01,z1+.08,[.18,.30,.26],16);q(D(-w,v,z1),D(w,v,z1),D(w,v,z0),D(-w,v,z0),[1,1,1],25,[c,b,a,e]);
   for(const u of [-w*.7,w*.7]){post(D(u,v-.1,z1-.1),D(u,-1.4,H+.55),.045,DARK_,5,.045,16);post(D(u,v-.1,z0+.2),D(u,-.05,z0+.2),.04,DARK_,5,.04,16)}
   for(const u of [-w*.55,0,w*.55]){post(D(u,v+.05,z1+.1),D(u,v+.55,z1+.25),.025,DARK_,4);box(D,u-.16,v+.45,z1+.12,u+.16,v+.68,z1+.28,DARK_,16)}}   // three gooseneck lamps over it
  // the small door: steel, painted red, a kick plate scuffed, a handle; a meter box and conduit, an outside tap, drums, pallets, a stack of spare cones
  const P=K.frameAt(Fs(pd,x0,0),heading(pd)+PI/2);box(P,-.62,-.02,0,-.52,.1,2.3,DARK_,16);box(P,.52,-.02,0,.62,.1,2.3,DARK_,16);box(P,-.62,-.02,2.2,.62,.1,2.3,DARK_,16);
  // the door itself stands open, back against the wall, propped with a brick
  box(P,.64,.1,0,1.68,.15,2.2,RED_,16);box(P,.66,.15,.02,1.66,.16,.3,[.46,.42,.40],16);post(P(1.5,.15,1.0),P(1.5,.23,1.0),.025,CHROME,6);box(P,1.66,.15,0,1.9,.27,.07,[.62,.28,.2],20);
  box(P,-1.65,-.02,1.1,-1.2,.2,1.8,[.66,.68,.66],16);post(P(-1.42,.1,1.8),P(-1.42,.1,H-.3),.03,GREY_,5);post(P(2.1,.1,.5),P(2.1,.26,.5),.03,CHROME,5);
  for(const [s,x,c] of [[-53.0,-13.2,[.16,.30,.52]],[-52.3,-12.8,[.62,.18,.12]]]){post(Fs(s,x,0),Fs(s,x,.88),.29,c,12,.29,16);post(Fs(s,x,.88),Fs(s,x,.9),.27,c,12,.2,16);for(const z of [.3,.6])post(Fs(s,x,z),Fs(s,x,z+.03),.3,c,12,.3,16)}
  for(let j=0;j<4;j++){const T=Fr(-76.6,-14.9,0,j*.14);for(let i=0;i<5;i++)box(T,-.5+i*.24,-.6,0,-.5+i*.24+.1,.6,.025,mulc(WOOD_,.72+.1*hsh(i,j)),11,.6);box(T,-.5,-.6,.025,.5,-.5,.12,mulc(WOOD_,.6),11,.6);box(T,-.5,.5,.025,.5,.6,.12,mulc(WOOD_,.6),11,.6)}
  for(let i=0;i<5;i++){const c=Fs(-75.4,-14.8,i*.09);post(c,add(c,[0,0,.12]),.17,[1.45,.42,.06],10,.1,5)}
  // the neon in the window, glowing through the glass
  {const T=Fr(-72.8,x0+.16,PI/2),[a,b,c,e]=shopUV('neon');q(T(-.68,.02,2.2),T(.68,.02,2.2),T(.68,.02,1.4),T(-.68,.02,1.4),[1,1,1],25,[a,b,c,e],oN(0,1));
   const red=[2.4,.42,.3];for(const [u0,z0,u1,z1] of [[-.5,1.55,-.5,2.05],[-.5,2.05,-.38,1.8],[-.38,1.8,-.26,2.05],[-.26,2.05,-.26,1.55],[-.12,1.55,-.12,2.05],[-.12,2.05,.02,2.05],[.02,2.05,.02,1.55],[.02,1.55,-.12,1.55],[.14,2.05,.32,2.05],[.23,2.05,.23,1.55],[.4,1.55,.4,2.05],[.4,2.05,.54,2.05],[.54,2.05,.54,1.55],[.54,1.55,.4,1.55]])post(T(-u0,.1,z0),T(-u1,.1,z1),.018,red,4,.018,19)}
  K.put();
  // ---- the yard's fence: grey planks on posts, along the back and the far end, with a gate
  const fence=(a,b,c,e)=>{const L=hypot(c-a,e-b),n=round(L/.16);for(let i=0;i<n;i++){const u=i/n,v=(i+.82)/n,sa=mix(a,c,u),xa=mix(b,e,u),sb=mix(a,c,v),xb=mix(b,e,v),h=1.85+.08*hsh(i,a);
    q(Fs(sa,xa,h),Fs(sb,xb,h),Fs(sb,xb,.02),Fs(sa,xa,.02),mulc([.66,.62,.56],.8+.3*hsh(i,b*3)),11,[0,h,.16,0])}
   for(let t=0;t<=L;t+=2.4){const s=mix(a,c,t/L),x=mix(b,e,t/L);post(Fs(s,x,0),Fs(s,x,1.95),.06,[.42,.36,.30],4,.06,11)}
   for(const z of [.35,1.5])post(Fs(a,b,z),Fs(c,e,z),.04,[.42,.36,.30],4,.04,11)};
  fence(-160,-44.6,-84,-44.6);fence(-160,-44.6,-160,-24);fence(-160,-20,-160,-7.6);fence(-46,-44.6,-4,-44.6);
  K.put();
 });
 // ===== inside: everything below is lit by the shop's own light (shopLight), drawn only when near =====
 K.group({to:200,far:260},()=>{LIT=shopLight;
  // the floor: the white epoxy Naomi has just done, in 1 m squares so the lamps' pools show; a drain grate, rubber mats at the bench
  for(let s=s0;s<s1;s+=1)for(let x=x1;x<x0;x+=1){const a=min(s+1,s1),b=min(x+1,x0);q(Fs(s,b,.02),Fs(a,b,.02),Fs(a,x,.02),Fs(s,x,.02),FLOOR,23,[0,0,1,1],[0,0,1])}
  bx(-66.2,-64.6,-17.0,-17.3,.02,.026,[.22,.22,.24],27);for(let i=0;i<10;i++){const s=-66.15+i*.16;bx(s,s+.05,-17.02,-17.28,.026,.03,[.55,.56,.58],27)}
  bx(-72.95,-71.0,-16.0,-24.0,.02,.04,[.14,.14,.15],22);
  // the walls: boards painted bottle green to the dado, old timber above with battens over the joints; the doors and windows cut out
  const inner=(a,b,c,e)=>{const L=hypot(c-a,e-b),n=max(1,round(L/1));for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,sa=mix(a,c,u),xa=mix(b,e,u),sb=mix(a,c,v),xb=mix(b,e,v),mid=(sa+sb)/2;
    const front=abs(xa-(x0-.12))<.01&&abs(xb-(x0-.12))<.01,ends=abs(sa-sb)<.01,inDoor=front&&abs(mid-d)<dw,inP=front&&abs(mid-pd)<.6,inW=front&&mid>-73.6&&mid<-72,inEW=ends&&(abs((xa+xb)/2+17.5)<1.1||abs((xa+xb)/2+23.5)<1.1);
    const seg=(z0,z1,c,k=22)=>q(Fs(sb,xb,z1),Fs(sa,xa,z1),Fs(sa,xa,z0),Fs(sb,xb,z0),c,k,[0,z1,1,z0]);
    if(inDoor){seg(dh+.2,H,UPPER);continue}if(inP){seg(2.3,H,UPPER);continue}
    if(inW){seg(0,1.1,BLOCKW);seg(2.6,H,UPPER);q(Fs(sb,xb,2.6),Fs(sa,xa,2.6),Fs(sa,xa,1.1),Fs(sb,xb,1.1),[.46,.5,.5],19);continue}
    if(inEW){seg(0,1.25,BLOCKW);seg(1.25,1.5,UPPER);seg(3.1,H,UPPER);q(Fs(sb,xb,3.1),Fs(sa,xa,3.1),Fs(sa,xa,1.5),Fs(sb,xb,1.5),[.5,.56,.62],19);continue}
    seg(0,.62,BLOCKW);seg(.62,1.25,BLOCKW);seg(1.25,2.5,mulc(UPPER,.95+.1*hsh(i,a)));seg(2.5,H,mulc(UPPER,.95+.1*hsh(i,b)))}
   // battens every 60 cm above the dado, and the dado rail: on the wall's inner face (walls run along s or along x)
   const alongS=abs(b-e)<.01,ins=alongS?(b>(x0+x1)/2?-1:1):(a>(s0+s1)/2?-1:1);
   for(let t=.3;t<L;t+=.6){const s=mix(a,c,t/L),x=mix(b,e,t/L);const front=alongS&&abs(b-(x0-.12))<.01;if(front&&(abs(s-d)<dw+.1||abs(s-pd)<.75||s>-73.7&&s<-71.9))continue;
    if(!alongS&&(abs(x+17.5)<1.2||abs(x+23.5)<1.2))continue;
    alongS?bx(s-.035,s+.035,x,x+ins*.04,1.3,H,mulc(TRUSS,.9),22):bx(s,s+ins*.04,x-.035,x+.035,1.3,H,mulc(TRUSS,.9),22)}
   alongS?bx(a,c,b,b+ins*.05,1.2,1.3,[.20,.28,.24],22):bx(a,a+ins*.05,b,e,1.2,1.3,[.20,.28,.24],22)};
  inner(s0+.12,x0-.12,s1-.12,x0-.12);inner(s1-.12,x1+.12,s0+.12,x1+.12);inner(s0+.12,x1+.12,s0+.12,x0-.12);inner(s1-.12,x0-.12,s1-.12,x1+.12);
  // the roof inside: boards on the rafters, and king-post trusses every 2.5 m: a tie beam, two rafters, the post, two struts
  const m=(x0+x1)/2;for(let s=s0;s<s1;s+=2){const t=min(s+2,s1);for(const [xa,xb] of [[x0-.12,m],[x1+.12,m]])for(let k=0;k<3;k++){const f0=k/3,f1=(k+1)/3,X=f=>mix(xa,xb,f),Z=f=>mix(H,H+R,f)-.12;q(Fs(s,X(f0),Z(f0)),Fs(t,X(f0),Z(f0)),Fs(t,X(f1),Z(f1)),Fs(s,X(f1),Z(f1)),mulc(CEIL,.92+.16*hsh(s,k)),22,[0,0,1,1],[0,0,-1])}}
  for(let s=s0+2.5;s<s1-1;s+=2.5){bx(s-.09,s+.09,x0-.12,x1+.12,H-.32,H-.08,TRUSS,22);post(Fs(s,m,H-.1),Fs(s,m,H+R-.15),.1,TRUSS,4,.1,22);
   for(const e of [-1,1]){post(Fs(s,m+e*6.4,H-.1),Fs(s,m,H+R-.15),.09,TRUSS,4,.09,22);post(Fs(s,m,H+.4),Fs(s,m+e*3.2,H+R*.5-.12),.06,TRUSS,4,.06,22)}}
  // the hanging lamps: an enamel shade on a flex, a bright bulb under it; a fluorescent tube over the bench
  for(const [ls,lx,lz,,,tube] of SHOPLAMPS){if(tube)continue;const T=Fr(ls,lx,0,lz);   // garage-interior: tube = a fluorescent fitting's light (garage-dress.js draws the fitting)
post(T(0,0,.2),T(0,0,H+R*.6-lz),.01,[.1,.1,.1],3);for(let i=0;i<10;i++){const a0=TAU*i/10,a1=TAU*(i+1)/10;K.q(T(cos(a0)*.08,sin(a0)*.08,.2),T(cos(a1)*.08,sin(a1)*.08,.2),T(cos(a1)*.32,sin(a1)*.32,0),T(cos(a0)*.32,sin(a0)*.32,0),[.18,.32,.26],27)}
   post(T(0,0,.02),T(0,0,-.1),.08,[2.4,2.2,1.9],8,.06,19)}
  {const T=Fr(-72.4,-20,PI/2,2.95);box(T,-1.1,-.1,0,1.1,.1,.08,[.42,.43,.45],27);q(T(-1.05,-.07,-.002),T(1.05,-.07,-.002),T(1.05,.07,-.002),T(-1.05,.07,-.002),LAMP,19,[0,0,1,1],[0,0,-1]);for(const e of [-.9,.9])post(T(e,0,.08),T(e,0,H+.6-2.95),.01,[.3,.3,.3],3)}
  K.put();
  // ---- the lift (w4-boatyards: a used lift's dull blue, not a toy's; LIFTC): two steel posts with red carriages, base plates, the beam over with its stop bar, the power pack and its hose; an oil drain under it, a creeper
  if(typeof gdLift==='function')gdLift();else{   // garage-interior: a real two-post lift, garage-dress.js
  const LIFTC=[.20,.25,.34],L_=K.frameAt(Fs(...GA.lift,0),heading(GA.lift[0])+PI/2);   // the car stands across the shop, nose to the back wall: u across it (-s), v along it (toward the street)
  for(const e of [-1,1]){const u=e*1.6;box(L_,u-.22,-.3,0,u+.22,.3,.04,[.28,.29,.31],27);box(L_,u-.18*e-.03,-.24,0,u-.18*e+.03,.24,3.9,LIFTC,27);for(const v of [-.24,.24])box(L_,u-.18,v-.03,0,u+.18,v+.03,3.9,LIFTC,27);
   box(L_,u-.04,-.06,.3,u+.04,.06,3.7,[.70,.72,.74],27);for(let z=.4;z<3.7;z+=.1)box(L_,u-.05,-.065,z,u+.05,.065,z+.02,[.25,.26,.28],27)}
  box(L_,-1.85,-.16,3.9,1.85,.16,4.12,LIFTC,27);post(L_(-1.3,0,3.82),L_(1.3,0,3.82),.03,[1.2,.2,.1],6);
  box(L_,1.88,-.3,.6,2.24,.05,1.3,[.30,.31,.33],27);post(L_(2.06,-.12,1.3),L_(2.06,-.12,1.75),.12,[.20,.21,.23],10,.12,27);post(L_(2.0,.05,.8),L_(2.3,.05,.8),.06,[.14,.14,.15],8);
  post(L_(1.9,-.2,1.2),L_(1.75,-.2,3.85),.02,RUBBER,4);post(L_(1.75,-.2,3.85),L_(-1.75,-.2,3.9),.02,RUBBER,4);post(L_(-1.75,-.2,3.9),L_(-1.7,-.2,.6),.02,RUBBER,4);
  box(L_,1.86,.30,1.5,2.0,.32,1.8,[1.2,1.0,.18],27);box(L_,1.861,.321,1.62,2.0,.322,1.68,[.1,.1,.1],27);
  {const o=L_(-.4,-1.6,0);post(o,add(o,[0,0,.75]),.05,[.85,.70,.10],6,.05,27);post(add(o,[0,0,.75]),add(o,[0,0,.9]),.32,[.85,.70,.10],12,.12,27);post(add(o,[0,0,.2]),add(o,[0,0,.42]),.26,[.85,.70,.10],12,.26,27)}
  {const T=Fr(GA.lift[0]+2.6,-16.4,.5);box(T,-.25,-.55,.1,.25,.55,.16,[.30,.32,.36],27);for(const u of [-.2,.2])for(const v of [-.45,.45])post(T(u,v,.03),T(u,v,.1),.04,RUBBER,6);box(T,-.22,.2,.16,.22,.5,.2,[.62,.14,.10],22)}}
  // ---- the bench along the s0 wall: steel frame, a thick wood top, a shelf, a vice, a lamp, a grinder, the tape deck; the pegboard over it at eye level
  const B=Fr(-73.45,-20.0);  // u along the bench (+x), v out from the wall (+s)
  box(B,-4.3,-.45,.9,4.3,.45,.96,WOOD_,22);box(B,-4.3,-.45,.25,4.3,.4,.29,[.36,.38,.40],27);
  for(const u of [-4.2,-1.4,1.4,4.2])for(const v of [-.4,.36])box(B,u-.03,v-.03,0,u+.03,v+.03,.9,[.36,.38,.40],27);
  for(let i=0;i<6;i++){const u=-3.9+i*1.35;box(B,u,-.3,.29,u+.6,.15,.29+.18+.12*hsh(i,5),[[.56,.44,.30],[.30,.34,.38],[.24,.24,.26]][i%3],22)}
  {const u=3.5;box(B,u-.12,.3,.96,u+.12,.45,1.08,[.20,.30,.48],27);box(B,u-.1,.45,1.0,u+.1,.6,1.14,[.20,.30,.48],27);post(B(u-.2,.52,1.07),B(u+.2,.52,1.07),.012,CHROME,6)}
  {post(B(-3.6,-.3,.96),B(-3.6,-.3,1.5),.015,DARK_,5);post(B(-3.6,-.3,1.5),B(-3.6,.1,1.62),.015,DARK_,5);box(B,-3.72,.05,1.5,-3.48,.2,1.62,[.70,.12,.08],27)}
  {const u=2.2;box(B,u-.18,-.1,.96,u+.18,.15,1.1,[.20,.34,.24],27);for(const e of [-1,1])post(B(u+e*.18,.02,1.18),B(u+e*.3,.02,1.18),.1,[.55,.56,.58],10,.1,27)}   // the grinder
  for(let i=0;i<5;i++){const c=B(-2.2+i*.22,-.2+.1*hsh(i,2),.96);post(c,add(c,[0,0,.12+.08*hsh(i,3)]),.045,[[.62,.16,.12],[.82,.72,.2],[.16,.30,.52],[.3,.3,.3],[.62,.16,.12]][i],8,.045,27)}
  box(B,-.8,-.1,.96,.1,.3,.98,[.78,.72,.62],22);box(B,.3,-.05,.96,.75,.25,1.05,[.62,.14,.10],27);
  // the radio cassette player she listens to, silver, two speakers
  {const u=-1.4;box(B,u-.3,-.25,.96,u+.3,-.05,1.2,[.62,.63,.66],27);for(const e of [-1,1])post(B(u+e*.18,-.05,1.07),B(u+e*.18,-.04,1.07),.08,[.12,.12,.13],12,.08,27);box(B,u-.07,-.05,1.12,u+.07,-.04,1.17,[.12,.12,.13],27);post(B(u-.25,-.15,1.2),B(u+.25,-.15,1.28),.01,CHROME,4)}
  {const [a,b,c,e]=shopUV('peg');q(B(-2.25,-.43,2.45),B(2.25,-.43,2.45),B(2.25,-.43,1.07),B(-2.25,-.43,1.07),[1,1,1],24,[a,b,c,e])}
  const pu=px=>-2.25+px/512*4.5,pz=py=>2.45-py/192*1.38;
  for(let i=0;i<9;i++){const u=pu(40+i*22),l=(60+i*9)/192*1.38;box(B,u-.012,-.41,pz(40)-l,u+.012,-.39,pz(40),CHROME,27,0);post(B(u,-.4,pz(40)-l-.03),B(u,-.37,pz(40)-l-.03),.03,CHROME,8);post(B(u,-.4,pz(34)),B(u,-.37,pz(34)),.035,CHROME,8)}
  for(let i=0;i<6;i++){const u=pu(263+i*20),l=(90+i*6)/192*1.38;post(B(u,-.38,pz(36)),B(u,-.38,pz(36)-l*.45),.014,[[.82,.12,.1],[.9,.75,.1],[.12,.32,.62]][i%3],6,.014,22);post(B(u,-.38,pz(36)-l*.45),B(u,-.38,pz(36)-l),.004,CHROME,4)}
  box(B,pu(400),-.42,pz(58),pu(470),-.36,pz(40),[.30,.31,.33],27);post(B(pu(436),-.39,pz(58)),B(pu(436),-.39,pz(128)),.014,[.55,.36,.2],6,.014,22);
  post(B(pu(254),-.39,pz(165)),B(pu(346),-.39,pz(165)),.012,[.85,.1,.08],6,.012,22);box(B,pu(60),-.42,pz(164),pu(210),-.4,pz(150),[.70,.72,.74],27);box(B,pu(390),-.42,pz(180),pu(408),-.37,pz(150),[.82,.12,.1],22);
  {const [a,b,c,e]=shopUV('cal');q(B(-3.2,-.43,2.4),B(-2.75,-.43,2.4),B(-2.75,-.43,1.8),B(-3.2,-.43,1.8),[1,1,1],24,[a,b,c,e])}
  // a shelf over the pegboard: jars of bolts, oil, a spare helmet
  box(B,-4.0,-.45,2.75,4.0,-.15,2.8,WOOD_,22);for(let i=0;i<14;i++){const u=-3.8+i*.56+.1*hsh(i,4);post(B(u,-.3,2.8),B(u,-.3,2.8+.14+.1*hsh(i,6)),.06,[[.70,.62,.30],[.25,.42,.55],[.62,.16,.12],[.85,.85,.82]][i%4],8,.06,27)}
  K.put();
  // ---- the tool chests: red, rolling, drawers with steel pulls, a top box with its lid shut
  const chest=(s,x,rot)=>{const T=Fr(s,x,rot);
   box(T,-.55,-.3,.12,.55,.3,1.02,RED_,27);for(let j=0;j<6;j++){const z=.18+j*.14;box(T,-.52,.3,z,.52,.32,z+.12,mulc(RED_,1.06),27);post(T(-.35,.34,z+.09),T(.35,.34,z+.09),.01,CHROME,5)}
   box(T,-.56,-.31,1.02,.56,.31,1.06,[.14,.14,.15],22);box(T,-.5,-.26,1.06,.5,.24,1.42,RED_,27);for(let j=0;j<2;j++){const z=1.1+j*.12;box(T,-.47,.24,z,.47,.26,z+.1,mulc(RED_,1.06),27);post(T(-.3,.28,z+.07),T(.3,.28,z+.07),.008,CHROME,5)}
   box(T,-.51,-.27,1.42,.51,.25,1.48,mulc(RED_,.9),27);for(const u of [-.45,.45])for(const v of [-.22,.22])post(T(u,v,0),T(u,v,.12),.05,RUBBER,8);
   post(T(-.62,-.2,.9),T(-.62,.2,.9),.014,CHROME,5);for(let k=0;k<5;k++)box(T,-.5+k*.2,.321,.2+.17*k,-.38+k*.2,.33,.28+.17*k,[[1.1,.9,.2],[.2,.5,.9],[.95,.95,.9],[.2,.2,.2],[.9,.3,.1]][k],22)};   // stickers
  if(typeof gdChest==='function'){gdChest(-72.8,-15.45,0);gdChest(-58.8,-22.55,PI)}else{chest(-72.8,-15.45,0);chest(-58.8,-22.55,PI)}   // garage-interior: garage-dress.js
  // ---- the steel shelving in the back corner: boxes of parts, oil cans, a fairing
  {const T=Fr(-73.45,-25.6,0);for(const u of [-1.2,1.2])for(const v of [-.42,.42])box(T,u-.02,v-.02,0,u+.02,v+.02,2.6,[.30,.36,.44],27);
   for(const z of [.15,.75,1.35,1.95,2.55]){box(T,-1.2,-.44,z,1.2,.44,z+.03,[.40,.44,.48],27);for(let i=0;i<4;i++){const u=-1.05+i*.62,c=[[.72,.60,.42],[.46,.22,.16],[.32,.38,.42],[.62,.52,.38]][(i+floor(z*3))%4];box(T,u,-.35,z+.03,u+.5,.3,z+.03+.22+.2*hsh(i,z*7),c,22)}}}
  // ---- the high shelf over the machines on the back wall: fairings in their paint, helmets; posters under it
  {for(let s=s0+.6;s<s1-3.2;s+=1.8)bx(s-.04,s+.04,x1+.12,x1+.6,3.4,3.46,[.30,.36,.44],27);bx(s0+.4,s1-3,x1+.12,x1+.62,3.46,3.5,WOOD_,22);
   for(let i=0;i<8;i++){const s=s0+1.2+i*1.9,c=[[.88,.86,.82],[.62,.14,.11],[.16,.26,.42],[.95,.62,.12],[.12,.12,.14],[.30,.44,.38],[.88,.86,.82],[.62,.14,.11]][i];const T=Fr(s,x1+.38,PI/2,3.5);
    for(let k=0;k<5;k++){const a0=k/5*PI,a1=(k+1)/5*PI;K.q(T(-.55,cos(a0)*.18,sin(a0)*.4),T(.55,cos(a0)*.18,sin(a0)*.4),T(.55,cos(a1)*.18,sin(a1)*.4),T(-.55,cos(a1)*.18,sin(a1)*.4),c,27)}
    if(i%2)post(Fr(s+.95,x1+.38,0,3.5)(0,0,.0),Fr(s+.95,x1+.38,0,3.5)(0,0,.28),.17,[[.9,.9,.88],[.12,.12,.14],[.62,.14,.11],[.95,.85,.2]][i%4],10,.15,27)}}
  // ---- the tyre rack on the s1 wall: three tiers of tyres on edge; the exhausts hung on a rail over it
  {const xs=[-19.4,-21.6,-23.8];for(const x of xs)for(const s of [-54.2,-54.95])post(Fs(s,x,0),Fs(s,x,2.7),.025,[.30,.36,.44],4,.025,27);
   for(const z of [.12,1.0,1.88])for(const s of [-54.2,-54.95])post(Fs(s,xs[0],z),Fs(s,xs[2],z),.025,[.30,.36,.44],4,.025,27);
   for(const z of [.12,1.0,1.88])for(let i=0;i<7;i++){const x=-19.7-i*.6-.04*hsh(i,z*9),r=.30+.03*hsh(i,z*3),w_=.10+.03*hsh(i,7),c=-54.57;post(Fs(c-w_,x,z+r),Fs(c+w_,x,z+r),r,RUBBER,16,r,22);
    post(Fs(c-w_-.003,x,z+r),Fs(c-w_-.004,x,z+r),r*.5,[.62,.64,.66],12,r*.12,27)}
   post(Fs(-54.3,-19.0,3.6),Fs(-54.3,-24.4,3.6),.02,[.30,.36,.44],4);for(let i=0;i<6;i++){const x=-19.5-i*.85;post(Fs(-54.4,x,3.6),Fs(-54.4,x-.1,2.95),.045,[1.0,.98,.95],8,.045,27);post(Fs(-54.4,x-.1,2.95),Fs(-54.5,x-.45,2.7),.06,[.95,.93,.9],8,.06,27)}}
  // ---- the compressor in the back corner: a red tank on its feet, the motor, the gauge; its yellow hose to a reel on the wall and across the floor
  {const z=.5,a=Fs(-55.4,-25.9,z),b=Fs(-54.6,-25.9,z);post(a,b,.32,RED_,14,.32,27);
   bx(-55.3,-54.7,-25.6,-26.2,.82,1.2,[.22,.23,.25],27);const T=Fr(-55.5,-25.9,PI/2,.62);{const [u0,v0,u1,v1]=shopUV('gauge');q(T(-.07,-.1,.07),T(.07,-.1,.07),T(.07,-.1,-.07),T(-.07,-.1,-.07),[1,1,1],24,[u0,v0,u1,v1])}
   let p=Fs(-55.4,-25.4,.5);for(const [s,x,zz] of [[-56.0,-25.0,.03],[-57.6,-24.0,.03],[-58.4,-22.0,.03],[-59.0,-21.0,.03]]){const c=Fs(s,x,zz);post(p,c,.013,[1.25,.95,.1],4);p=c}}
  // ---- the fridge with stickers, the sofa and the crates by the small door: where you wait
  if(typeof gdFridge==='function')gdFridge();else{const T=Fr(-54.75,-18.9,PI);box(T,-.33,-.33,0,.33,.33,1.45,[.94,.93,.90],27);box(T,-.31,.33,.9,.31,.34,1.4,[.9,.89,.86],27);post(T(.24,.35,1.0),T(.24,.35,1.3),.012,CHROME,4);for(let k=0;k<7;k++){const u=-.25+.07*k+.04*hsh(k,1),z=.3+hsh(k,2)*1.0;box(T,u,.341,z,u+.08+.05*hsh(k,3),.345,z+.07+.05*hsh(k,4),[[1.1,.2,.1],[.1,.4,.9],[1.1,.9,.1],[.1,.7,.3],[.9,.9,.9],[.2,.2,.2],[.9,.4,.6]][k],22)}}
  furn('sofa',-55.42,-17.2,PI,1,[1,1,1]);
  for(const [i,[s,x]] of GA.crates.entries())furn('trunk',s,x,PI/2+(i-1)*.12,1,[.95,.92,.86],i===2?.465:0);
  // ---- posters on the back wall under the shelf, the whiteboard over the sofa, Odell's sign by the door
  const onWall=(n,s,x,z0,z1,w,rot,flip)=>{const T=Fr(s,x,rot,0),[a,b,c,e]=shopUV(n);q(T(-w,0,z1),T(w,0,z1),T(w,0,z0),T(-w,0,z0),[1,1,1],24,flip?[c,b,a,e]:[a,b,c,e])};
  onWall('p1',-70.2,x1+.14,2.3,3.25,.36,-PI/2);onWall('p2',-66.4,x1+.14,2.3,3.25,.36,-PI/2);onWall('p3',-61.6,x1+.14,2.3,3.25,.36,-PI/2);onWall('p4',-58.6,x1+.16,2.55,3.2,.55,-PI/2);
  onWall('board',-55.3,x0-.2,1.55,2.55,.9,PI/2);
  onWall('socks',d+3.1,x0-.14,1.45,1.95,.5,PI/2);
  K.put();
  // ---- the bike table with a machine stripped on it, the engine on its stand, the dust sheet over the twelfth; the mat by the door with the shoes on it
  if(typeof gdTable==='function'){gdTable();gdEngine()}else{   // garage-interior: the bike lift and the engine on its stand, garage-dress.js
  {const T=Fr(-69.2,-21.5,PI/2);box(T,-.45,-1.25,0,.45,1.25,.7,[.25,.26,.28],27);box(T,-.5,-1.3,.7,.5,1.3,.76,[.55,.57,.59],27)}
  {const T=Fr(-69.2,-16.85,0);post(T(0,0,0),T(0,0,.7),.04,[.22,.38,.62],6,.04,27);for(const a of [0,2.1,4.2])post(T(0,0,.05),T(cos(a)*.45,sin(a)*.45,.03),.03,[.22,.38,.62],5,.03,27);box(T,-.25,-.3,.7,.25,.3,1.15,[.30,.31,.33],27);for(let k=0;k<4;k++)box(T,-.27,-.28+k*.16,.85,.27,-.2+k*.16,1.1,[.42,.43,.45],27);post(T(0,.3,1.0),T(0,.55,1.05),.05,CHROME,8,.04,27)}}
  {const T=Fr(GA.machines[11][0],GA.machines[11][1],PI/2),sh=[.80,.78,.70];const P_=(u,v,z)=>T(u,v,z);
   for(let i=0;i<8;i++){const v0=-1.05+i*.3,v1=v0+.3,hz=v=>.15+.85*sin(PI*clamp((v+1.05)/2.1))**.5+.12*sin(v*7);K.q4(P_(-.42,v0,.05),P_(-.42,v1,.05),P_(-.2,v1,hz(v1)),P_(-.2,v0,hz(v0)),[0,0],[0,0],[0,0],[0,0],mulc(sh,.9),22);
    K.q4(P_(-.2,v0,hz(v0)),P_(-.2,v1,hz(v1)),P_(.2,v1,hz(v1)),P_(.2,v0,hz(v0)),[0,0],[0,0],[0,0],[0,0],sh,22);K.q4(P_(.2,v0,hz(v0)),P_(.2,v1,hz(v1)),P_(.42,v1,.05),P_(.42,v0,.05),[0,0],[0,0],[0,0],[0,0],mulc(sh,.9),22)}}
  {const M=K.frameAt(Fs(d+3.1,x0-.9,0),heading(d));box(M,-.8,-.5,.03,.8,.5,.05,[.12,.12,.13],22);for(let i=0;i<4;i++){const u=-.6+i*.38;box(M,u,-.2,.05,u+.12,.12,.14,i%2?[.15,.12,.1]:[.75,.72,.68],22);box(M,u+.15,-.2,.05,u+.27,.12,.14,i%2?[.15,.12,.1]:[.75,.72,.68],22)}}
  hookBoard();K.put();
  LIT=null});
 K.group({to:400,far:900},()=>{
  // ---- the van, along the s1 end outside: a white panel van in the shop's colours, a ladder on its roof
  van(...GA.van);
  // ---- the parts for the 911 on a trolley by the door, as on the whiteboard: new pads in their boxes, a pair of softer tyres with the stickers on, two springs
  {const T=Fr(-66.8,-12.9,0);box(T,-.42,-.62,.12,.42,.62,.16,[.30,.32,.36],16);box(T,-.42,-.62,.62,.42,.62,.66,[.30,.32,.36],16);for(const u of [-.4,.4])for(const v of [-.6,.6]){post(T(u,v,.12),T(u,v,.66),.02,[.30,.32,.36],4);post(T(u,v,.02),T(u,v,.08),.05,RUBBER,8)}post(T(-.4,-.6,.66),T(-.4,-.6,.95),.018,CHROME,4);post(T(.4,-.6,.66),T(.4,-.6,.95),.018,CHROME,4);post(T(-.4,-.6,.95),T(.4,-.6,.95),.018,CHROME,4);
   for(let i=0;i<2;i++){const z=.66+.2*i+.1;post(T(0,.2,z-.1),T(0,.2,z+.1),.32,RUBBER,16,.32,16);post(T(0,.2,z+.101),T(0,.2,z+.102),.2,[.62,.64,.66],12,.2,16);box(T,-.1,-.05,z+.1,.1,.05,z+.103,[1.2,.9,.15],16)}
   for(let i=0;i<2;i++)box(T,-.3+i*.32,-.55,.66,-.04+i*.32,-.3,.78,[.72,.12,.08],16);box(T,-.28,-.5,.781,-.06,-.35,.782,[.95,.95,.9],16);
   for(let i=0;i<2;i++){const c=T(-.22+.44*i,-.25,.16);for(let k=0;k<7;k++){const a0=k*1.6,a1=(k+1)*1.6;post(add(c,[cos(a0)*.07,sin(a0)*.07,k*.05]),add(c,[cos(a1)*.07,sin(a1)*.07,(k+1)*.05]),.012,[1.25,.95,.1],4,.012,16)}}}
  // ---- the boatyard's end of the yard, past the van: three hulls up on stands for the winter, a shipping container of parts
  onStands(-33,-34,0,10,3.3,1.9,{kind:'sail',mast:1,top:BOATC[0],anti:ANTI[1]});onStands(-16,-35,.06,12,4,2.3,{kind:'work',top:BOATC[4],anti:ANTI[0],cabin:[.9,.88,.8]});onStands(0,-33,-.05,8.5,2.8,1.6,{kind:'launch',top:BOATC[3],anti:ANTI[2]});
  if(0){const F=Fr(10,-40.2,0),c=[.30,.42,.52];K.box(F,-1.22,-3.05,0,1.22,3.05,2.59,c,26,1);   // w3-coast: no container (keep it rural): yard.js's rack of masts and spars stands here
  K.box(F,-1.25,-3.08,2.55,1.25,3.08,2.62,mulc(c,.8),16);for(const u of [-.4,.4])post(F(u,-3.07,.2),F(u,-3.07,2.4),.03,[.5,.3,.2],4,.03,16)}
  // ---- trees: a live oak behind the garage, one by the gate
  for(const [s,x,r] of [[-60,-52,6.6],[-118,-53.5,6.0],[-26,-51,5.4]]){const p=wp(s,x),z=ground(p[0],p[1]);oak(p[0],p[1],z,r)}
 })}
// a piece of furniture from furniture.js (Poly Haven, CC0): at (s, x) facing a (0 along +s), scale k, tint, lifted z. Its triangles go into the kit, matte (22)
const FURNB={};
function furn(n,s,x,a,k=1,tint=[1,1,1],z=0){if(typeof FURN!=='object'||!FURN[n])return;const e=FURN[n];let P=FURNB[n];if(!P){const raw=atob(e.v),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);P=FURNB[n]={b,dv:new DataView(b.buffer)}}
 const {b,dv}=P,lo=e.min,ex=[0,1,2].map(i=>e.max[i]-e.min[i]),G=Fr(s,x,a,z),R=12;
 const pt=i=>{const X=lo[0]+dv.getUint16(i*R,true)/65535*ex[0],Y=lo[1]+dv.getUint16(i*R+2,true)/65535*ex[1],Z=lo[2]+dv.getUint16(i*R+4,true)/65535*ex[2];return G(X*k,Y*k,Z*k)};
 const nr=i=>{const X=dv.getInt8(i*R+6)/127,Y=dv.getInt8(i*R+7)/127,Z=dv.getInt8(i*R+8)/127,o=G(0,0,0),u=sub(G(1,0,0),o),v=sub(G(0,1,0),o);return unit([u[0]*X+v[0]*Y,u[1]*X+v[1]*Y,Z])};
 for(let i=0;i<e.n;i+=3){const c=[0,0,0];for(let j=0;j<3;j++)for(let m=0;m<3;m++)c[m]+=b[(i+j)*R+9+m]/255/3*tint[m];K.tri(pt(i),pt(i+1),pt(i+2),[0,0],[0,0],[0,0],c,22,nr(i))}}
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
const PIECES={door:{on:1,M:I},arms:{on:1,M:I},tape:{on:0,M:I},key:{on:0,M:I},pad:{on:0,M:I}};CONES.forEach(c=>PIECES['cone'+c.i]={on:1,M:I});
function piecesBuild(){const {box,post,q}=K,g=(name,fn)=>K.group({hide:()=>true,piece:name,far:1e9},fn),F=K.frameAt([0,0,0],0);
 // the roller door: ribbed slats of galvanised steel, grimier toward the bottom, a rubber seal along the foot, a handle low down
 g('door',()=>{const dw=GA.doorW/2;for(let z=0,j=0;z<GA.doorH;z+=.18,j++){const dirt=sm(.9,0,z),c=[.74,.76,.77].map((v,i)=>mix(v,[.40,.37,.33][i],dirt*.8));const cc=mulc(c,.95+.08*hsh(j,3));
   box(F,-dw+.02,-.05,z,dw-.02,0,z+.15,cc,16);box(F,-dw+.02,-.065,z+.14,dw-.02,-.04,z+.18,mulc(cc,.75),16);for(let k=0;k<3;k++)if(hsh(j,k+7)<.25*dirt+.04){const u=-dw+.3+4.4*hsh(j,k);box(F,u,-.052,z+.02,u+.2+.3*hsh(k,j),-.051,z+.12,[.30,.27,.22],16)}}
  box(F,-dw+.02,-.07,0,dw-.02,.02,.06,RUBBER,16);box(F,-.3,-.12,.55,.3,-.05,.6,DARK_,16);box(F,-dw+.02,-.07,.06,dw-.02,-.05,.12,[.36,.36,.36],16)});
 // the lift's carriages and four arms with their rubber pads, which rise with the car
 g('arms',()=>{if(typeof gdArms==='function')return gdArms(F);for(const e of [-1,1]){box(F,e*1.6-.24,-.36,-.1,e*1.6+.24,.36,.5,[.74,.13,.10],16);for(const v of [-1.25,1.25]){box(F,e*1.6-.1,v-.08,0,e*.45,v+.08,.1,[.40,.42,.45],16);box(F,e*1.0-.1,(v>0?1:-1)*.2,0,e*1.0+.1,v,.1,[.40,.42,.45],16);post(F(e*.6,v,.1),F(e*.6,v,.18),.09,RUBBER,10)}}});
 // a cone: orange, a white band, a black foot
 for(const c of CONES)g('cone'+c.i,()=>{box(F,-.2,-.2,0,.2,.2,.03,[.15,.15,.15],5);post(F(0,0,.03),F(0,0,.32),.15,[1.45,.42,.05],10,.08,5);post(F(0,0,.32),F(0,0,.42),.08,[1.3,1.3,1.3],10,.06,5);post(F(0,0,.42),F(0,0,.58),.06,[1.45,.42,.05],10,.02,5)});
 // the cassette: a dark shell 10 x 6.4 cm, the label and the window on top
 // the Porsche's key: a black fob, the steel blade, a ring and a brass tag (Odell hands it over at the Cove, story.js)
 g('key',()=>{box(F,-.016,-.03,0,.016,.03,.014,[.08,.08,.09],27);box(F,-.006,.03,.004,.006,.085,.01,[.85,.86,.88],27);post(F(0,-.03,.007),F(0,-.06,.007),.012,[.8,.8,.82],6,.012,27);box(F,-.012,-.1,.003,.012,-.06,.006,[.9,.72,.3],27)});
 // Naomi's notepad: a spiral pad, the top sheet written on, a pencil
 g('pad',()=>{box(F,-.075,-.105,0,.075,.105,.012,[.92,.9,.84],22);for(let i=0;i<8;i++)box(F,-.07,-.08+i*.022,.0121,.04-.03*(i%3===2),-.074+i*.022,.0123,[.25,.3,.5],22);post(F(-.075,.105,.008),F(.075,.105,.008),.006,[.6,.6,.62],6);post(F(.09,-.08,.006),F(.09,.08,.006),.005,[1.2,.9,.2],6,.003,22)});
 g('tape',()=>{box(F,-.05,-.032,0,.05,.032,.012,[.16,.16,.17],5);const [a,b,c,e]=shopUV('tape');q(F(-.05,.032,.0125),F(.05,.032,.0125),F(.05,-.032,.0125),F(-.05,-.032,.0125),[1,1,1],25,[a,b,c,e],[0,0,1])})}
function pieces(S,u){const cs=chunks.filter(c=>c.piece&&PIECES[c.piece]&&PIECES[c.piece].on);if(!cs.length)return;
 if(S){u=use(depPr,['forest','flora']);gl.uniformMatrix4fv(u.p,false,S.p)}
 for(const c of cs){gl.uniformMatrix4fv(u.mdl,false,PIECES[c.piece].M);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.uniformMatrix4fv(u.mdl,false,I)}
// where the pieces are now
function piecesPlace(t){if(typeof floatsPlace==='function')floatsPlace(t);   // w4-boatyards: the moored boats bob, the gulls circle (boatyard.js)
 const d=GA.door,h=heading(d)+PI/2;PIECES.door.M=mm(tr(wp(d,GA.x[0]-.18,DOOR.up*GA.doorH*.97)),rz(-h));
 PIECES.arms.M=mm(tr(wp(...GA.lift,LIFT.up*1.75+.05)),rz(-heading(GA.lift[0])-PI/2));
 for(const c of CONES){const P=PIECES['cone'+c.i];if(!c.hit){P.M=tr(wp(c.s,c.x,0));continue}
  // knocked: it tips over the way it was hit and slides a little
  const q=min(1,(t-c.t)/.35),o=wp(c.s+c.ds*sm(0,1,min(1,(t-c.t)/.8)),c.x+c.dx*sm(0,1,min(1,(t-c.t)/.8)),.0);P.M=mm(mm(tr(o),rz(-c.dir)),rx(-q*PI/2*.92))}}
