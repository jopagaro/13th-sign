// ---------- the teaching wing: third-floor corridor, the stair in the tower's foot, the entrance hall and the west door ----------
// Places are the campus's own (../../docs/CAMPUS.md, "The teaching floor"): x east, y north, z up, metres, the quad's paving at 0. Room 12 is north of the corridor
// (classroom x,y,z = campus x-26.26, y-7, z-8.1). This file only builds shapes into G, so bake.mjs can run it without a browser.
const Z3=8.1,Z0=.3,ZC=12.0,ZT=12.9,CX0=22.45,CX1=33.8,CY0=4.6,CY1=6.8,BX=29.2,BY=.4,TX0=20.9,TX1=28.4,TY=3.8,ARC=[22.7,24.1],DOOR12=29.06,RISE=7.8/45,GOING=.28,WELL=2.3,SX0=24.1,SX1=26.9,FOOT=SX1-16*GOING;
const Zne=Z3-11*RISE,Zse=Zne-17*RISE;
const SUN=[-.845,-.226,.485];
// the library (library.js): its room, its doors under the stair's corner landing, its gallery and the stair to it
const LX0=22.4,LX1=34.1,LY0=-19.6,LY1=-4.4,LZC=7.98,GZ=3.9,GX=31.45,GT=.27,LDX=27.65,LDW=1.24,LDH=2.35,LDX0=LDX-LDW/2,LDX1=LDX+LDW/2,LDY=-4.36,
 LS0=25.0,LG=.28,LN=20,LR=(GZ-Z0)/LN,LSY=-18.4,LL0=LS0+(LN-1)*LG,LWIN=[-17.37,-12.1,-6.83],LWW=2.7,LSILL=2.2,LSPR=6.0,LEW=[-17.5,-14.9,-12.1,-9.5,-6.7],LEWW=1.3,LSTK=[-16.2,-13.5,-10.8,-8.1],
 PALE=[[32.15,-18.0,32.99,-17.2],[31.45,-16.7,32.15,-15.9],[32.15,-15.0,32.99,-14.2],[31.45,-13.9,32.15,-13.1]],LSHELF={y:-13.5,k:3,t:[33.44,33.6]};
// painted sheet (art.js), 2048 x 2560 (lab-room: the band under 2048 is Room 10's, room10.js)
const A={wfRooms:[0,980,300,40],board:[0,0,700,460],cork:[8,470,620,420],clock:[700,0,256,256],banner:[960,0,200,420],team:[1170,0,420,300],list:[1600,0,440,300],honour2:[1170,310,700,460],p12:[700,262,200,90],p11:[700,356,200,90],p10:[640,470,200,90],p9:[640,564,200,90],photo:[640,660,300,230],out:[950,430,200,90],menu:[950,530,200,280],case_:[1170,780,700,60],libplate:[0,900,300,76],silence:[320,900,300,100],r800:[1170,850,160,75],r810:[1340,850,160,75],r820:[1510,850,160,75],r830:[1680,850,160,75],r100:[1170,935,160,75],r200:[1340,935,160,75],r300:[1510,935,160,75],r400:[1680,935,160,75],sculls:[0,1024,920,608],scull2:[930,1024,700,549],weed:[1640,1024,381,471],hawks:[0,1640,570,402],hunt:[580,1640,758,287],plums:[1350,1580,387,453]};
const AW=2048,AH=2560,T=r=>[r[0]/AW,r[1]/AH,(r[0]+r[2])/AW,(r[1]+r[3])/AH],C=i=>[(i+.5)/16,0,(i+.5)/16,0];
const WARM=[1,.72,.42],lamps=[],glows=[],WINDOWS=[],SOLID=[],BOXES=[];let seed=29;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const lamp=(p,i,c=WARM)=>lamps.push({p,i,c});
const HT=ZC,PH=1.5;

/*#helpers*/

const down=(z,x0,y0,x1,y1,m,uv)=>quad([x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z],m,uv);      // a ceiling
const pic=(ax,pos,dir,c,z,w,h,uv,fm=13,fw=.04)=>framed(ax,pos,dir,c,z,w,h,uv,fm,fw);
// a stretch of wall: oak to 1.5 m, plaster above it, a rail, a cornice. A gap is [from, to, top, bottom] measured from the floor z
function wall(ax,pos,dir,a0,a1,z,top,gaps=[],o={}){const B=onWall(ax,pos,dir,0),P=(u,v,p,q,m)=>q>p+.002&&v>u+.002&&panel(ax,pos,dir,0,u,v,p,q,m),ph=o.ph??PH;
 if(!o.plain){B(0,.16,a0,a1,top-.08,top,16);B(0,.1,a0,a1,top-.2,top-.08,16);B(0,.05,a0,a1,top-.27,top-.2,16);B(0,.035,a0,a1,z+2.86,z+2.9,13)}
 let t=a0;const segs=[];for(const g of [...gaps].sort((p,q)=>p[0]-q[0])){if(g[0]>t)segs.push([t,g[0]]);t=g[1];P(g[0],g[1],z+g[2],top,32);if(g[3]>0){const b=min(g[3],ph);P(g[0],g[1],z+ph,z+g[3],32);B(0,.03,g[0],g[1],z,z+b,31);B(0,.055,g[0],g[1],z,z+.16,13)}}
 if(t<a1)segs.push([t,a1]);for(const [u,v] of segs){P(u,v,z+ph,top,32);B(0,.03,u,v,z,z+ph,31);B(0,.055,u,v,z,z+.16,13);B(0,.065,u,v,z+ph,z+ph+.06,13);B(0,.045,u,v,z+ph+.06,z+ph+.08,13)}}
// a square-headed window of w x (z1-z0): stone reveal and mullions, a sill; glass at the outer face
function window4(ax,pos,dir,c,w,z0,z1,depth=.45,lights=2,trans=.62){const h=w/2,B=onWall(ax,pos,dir,c),P=P3(ax,pos,dir),S=(a,b)=>{const q=[P(c+a,0,z0),P(c+a,-depth,z0),P(c+a,-depth,z1),P(c+a,0,z1)];b>0?quad(...q,57):quad(q[1],q[0],q[3],q[2],57)};
 for(const s of [-1,1])S(s*h,ax==='x'?-s*dir:s*dir);quad(P(c-h,0,z1),P(c+h,0,z1),P(c+h,-depth,z1),P(c-h,-depth,z1),57);quad(P(c-h,-depth,z0),P(c+h,-depth,z0),P(c+h,.05,z0),P(c-h,.05,z0),57);
 B(-.02,.06,-h-.16,-h,z0-.02,z1+.16,57);B(-.02,.06,h,h+.16,z0-.02,z1+.16,57);B(-.02,.06,-h,h,z1,z1+.16,57);B(-.04,.1,-h-.2,h+.2,z0-.1,z0,57);
 for(let i=1;i<lights;i++)B(-depth+.02,-depth+.16,-h+w*i/lights-.05,-h+w*i/lights+.05,z0,z1,57);const zt=z0+(z1-z0)*trans;B(-depth+.02,-depth+.16,-h,h,zt-.05,zt+.05,57);
 B(-depth+.03,-depth+.07,-h,-h+.035,z0,z1,44);B(-depth+.03,-depth+.07,h-.035,h,z0,z1,44);B(-depth+.03,-depth+.07,-h,h,z0,z0+.035,44);B(-depth+.03,-depth+.07,-h,h,z1-.035,z1,44);
 panel(ax,pos,dir,-depth+.05,c-h,c+h,z0,z1,37,[0,z1-z0,w,0]);WINDOWS.push({ax,pos:pos-dir*depth,dir,c,w,z0,z1,zs:z1})}
// an ordinary classroom door, shut: panelled oak in a moulded frame, a light over it, a brass plate with the number
function shutDoor(ax,pos,dir,c,z,plate,w=.92,h=2.15,glazed=0){const B=onWall(ax,pos,dir,c),k=w/2;B(0,.07,-k-.12,-k,z,z+h+.5,13);B(0,.07,k,k+.12,z,z+h+.5,13);B(0,.07,-k,k,z+h,z+h+.07,13);B(0,.07,-k-.12,k+.12,z+h+.42,z+h+.54,13);B(0,.1,-k-.15,k+.15,z+h+.54,z+h+.58,13);
 panel(ax,pos,dir,.015,c-k,c+k,z+h+.07,z+h+.42,17,[0,0,1,1]);panel(ax,pos,dir,.02,c-k,c+k,z+.01,z+h,44,[0,0,1,1]);B(.02,.026,-k+.04,k-.04,z+.04,z+.24,5);const q=P3(ax,pos,dir)(c+k-.09,.065,z+1.02);ball(q,.03,5);
 if(glazed){panel(ax,pos,dir,.026,c-.2,c+.2,z+1.28,z+1.86,18,[0,0,.67,1]);for(const [a,b,p,r] of [[-.24,-.2,1.24,1.9],[.2,.24,1.24,1.9],[-.2,.2,1.24,1.28],[-.2,.2,1.86,1.9]])B(.02,.04,a,b,z+p,z+r,13)}
 if(plate)panel(ax,pos,dir,.03,c-.12,c+.12,z+1.02+.42,z+1.02+.528,8,T(plate))}

// ---------- the corridor ----------
pz(Z3,CX0,CY0,CX1,CY1,51);pz(Z3,BX,BY,CX1,CY0,51);pz(Z3,ARC[0],TY,ARC[1],CY0,51);down(ZC,CX0,CY0,CX1,CY1,7);down(ZC,BX,BY,CX1,CY0,7);
wall('x',CX0,1,CY0,CY1,Z3,ZC,[[5.0,6.4,3.3,1.05]]);window4('x',CX0,1,5.7,1.4,Z3+1.05,Z3+3.3);
wall('y',CY1,-1,CX0,CX1,Z3,ZC,[[DOOR12-.46,DOOR12+.46,2.15,0],[31.74,32.66,2.15,0]]);
wall('y',CY0,1,CX0,BX,Z3,ZC,[[ARC[0],ARC[1],1.75+rise(ARC[1]-ARC[0]),0]],{});
wall('x',BX,1,BY,CY0,Z3,ZC);wall('y',BY,1,BX,CX1,Z3,ZC,[[29.84,30.76,2.15,0],[32.24,33.16,2.15,0]]);
wall('x',CX1,-1,BY,CY1,Z3,ZC,[[.95,2.05,3.2,.85],[2.95,4.05,3.2,.85],[4.95,6.45,2.3,0]]);
for(const c of [1.5,3.5])window4('x',CX1,-1,c,1.1,Z3+.85,Z3+3.2,.4);
// oak beams on stone corbels
for(const x of [24.45,26.45,28.45,31.6]){box(x-.12,x>BX?BY:CY0,ZC-.26,x+.12,CY1,ZC,13);for(const [y,d] of [[CY1,-1],[x>BX?BY:CY0,1]]){const B=onWall('y',y,d,x);B(0,.2,-.1,.1,ZC-.36,ZC-.26,57);B(0,.13,-.085,.085,ZC-.48,ZC-.36,57);B(0,.07,-.07,.07,ZC-.62,ZC-.48,57)}}
box(BX-.14,CY0-.13,ZC-.3,CX1,CY0+.13,ZC,13);box(BX-.02,CY0-.16,Z3,BX+.16,CY0+.02,ZC-.3,57);box(BX-.05,CY0-.19,Z3,BX+.19,CY0+.05,Z3+.3,57);box(BX-.05,CY0-.19,ZC-.5,BX+.19,CY0+.05,ZC-.3,57);
// the arch to the stairs: dressed stone, cut through a wall 0.8 m thick. The plaster over it is carried down to the curve
{const c=(ARC[0]+ARC[1])/2,W=ARC[1]-ARC[0],zs=Z3+1.75;archWall('y',CY0,1,c,W,zs,zs+rise(W)+.001,CY0-TY,32,57);
 for(const s of [-1,1])px(c+s*W/2,-s,TY,CY0,Z3,zs,57);archRing('y',CY0,1,c,W,Z3,zs,.2,.07,57);archRing('y',CY0,1,c,W+.4,Z3,zs,.05,.11,57);archRing('y',TY,-1,c,W,Z3,zs,.2,.07,57)}
shutDoor('y',CY1,-1,32.2,Z3,A.p11);shutDoor('y',BY,1,32.7,Z3,A.p9);   // visual-places: Room 10's door (30.3) is open now: room10.js
// the way through to the next wing: a pair of glazed doors, shut
for(const c of [5.325,6.075])shutDoor('x',CX1,-1,c,Z3,null,.75,2.3,1);
// Room 12's frame and number; its leaf is a thing of its own (wing.js)
{const x=DOOR12,B=onWall('y',CY1,-1,x);for(const s of [-1,1]){B(0,.07,s*.46,s*.58,Z3,Z3+2.65,13);B(-.2,0,s*.46,s*.461,Z3,Z3+2.15,13)}B(0,.07,-.46,.46,Z3+2.15,Z3+2.22,13);B(0,.07,-.58,.58,Z3+2.57,Z3+2.69,13);B(0,.1,-.61,.61,Z3+2.69,Z3+2.73,13);panel('y',CY1,-1,.015,x-.46,x+.46,Z3+2.22,Z3+2.57,18,[0,0,1,1]);
 pz(Z3+.003,x-.46,CY1-.01,x+.46,CY1+.2,13);down(Z3+2.15,x-.46,CY1,x+.46,CY1+.2,13);panel('y',CY1,-1,.036,x-.8,x-.6,Z3+1.55,Z3+1.64,8,T(A.p12))}
// lockers built into the north wall: oak doors, brass louvres and number plates
{const y=CY1,n=12,w=.4,x0=23.15,f=.17;for(let i=0;i<n;i++){const x=x0+i*w;box(x,y-f,Z3+.1,x+.012,y,Z3+2.0,13);py(y-f,-1,x+.014,x+w-.004,Z3+.12,Z3+1.96,44,[0,0,.45,.95]);for(let k=0;k<4;k++)box(x+.12,y-f-.006,Z3+1.66+k*.035,x+w-.12,y-f,Z3+1.682+k*.035,5);box(x+.15,y-f-.008,Z3+1.5,x+w-.15,y-f,Z3+1.56,5);ball([x+(i%2?.05:w-.05),y-f-.018,Z3+1.06],.014,5)}
 box(x0+n*w,y-f,Z3+.1,x0+n*w+.03,y,Z3+2.0,13);box(x0-.03,y-f-.02,Z3,x0+n*w+.05,y,Z3+.1,13);box(x0-.05,y-f-.04,Z3+1.98,x0+n*w+.07,y,Z3+2.06,13);py(y-f+.03,-1,x0,x0+n*w,Z3+.1,Z3+2,29);BOXES.push([x0-.3,y-f-.26,x0+n*w+.32,y,Z3]);
 // what stands on top of them
 at(x0+.5,y-.1,.2,()=>{book(.2,.27,.05,1);at(0,0,.3,()=>book(.18,.25,.035,0),.05)},Z3+2.06);at(x0+2.9,y-.1,-.1,()=>book(.22,.3,.05,2),Z3+2.06);
 lathe(x0+3.6,y-.1,[[Z3+2.06,0],[Z3+2.06,.05],[Z3+2.075,.05],[Z3+2.09,.014],[Z3+2.16,.014],[Z3+2.18,.045],[Z3+2.27,.075],[Z3+2.27,.068],[Z3+2.19,.036]],5,null,12)}
// coats and bags on the hooks of the south wall
{const y=CY0;box(24.5,y,Z3+1.6,28.9,y+.035,Z3+1.72,13);const K=[['c',0],['c',0],['s',10],['c',3],[0],['c',0],['l',4],['s',13],['c',0],['f',1],['c',0]];
 K.forEach(([kind,ci],i)=>{const x=24.72+i*.4,U=C(ci||0);at(x,y,0,()=>{box(-.03,.035,1.62,.03,.05,1.7,5);box(-.008,.04,1.65,.008,.11,1.665,5);ball([0,.115,1.67],.013,5);
  if(kind==='c'||kind==='l'){const y=.04,len=kind==='l'?.98:.74,w=kind==='l'?.42:.38,zs=1.53,zb=1.66-len,f=y+.15;ball([0,y+.085,zs-.03],[w*.5,.062,.13],45,U,0,6,12);frust(0,y+.08,zs+.05,1.66,.2,.08,.1,.05,45,U);frust(0,y+.085,zs-.3,zs-.02,w*.9,.125,w*.84,.11,45,U);frust(0,y+.09,zb,zs-.3,w*(.96+.08*rnd()),.15,w*.9,.125,45,U);
   for(const s of [-1,1]){const l=.02+.03*rnd();rod([s*(w*.44),y+.085,zs-.05],[s*(w*.47+l),y+.095,zs-.6],.052,45,U,8,.042);ball([s*(w*.47+l),y+.095,zs-.6],[.042,.042,.02],45,U,0,4,8)}
   quad([-.06,f,zs-.02],[.06,f,zs-.02],[.005,f,zs-.3],[-.005,f,zs-.3],35,C(ci===0?15:ci===4?10:11));if(ci===0)box(-.115,f,1.25,-.07,f+.004,1.3,36,C(8))}
  if(kind==='s'){const y=.04;box(-.012,y+.05,1.22,.012,y+.07,1.66,34,C(15));frust(0,y+.1,.88,1.22,.36,.14,.34,.11,34,U);box(-.185,y+.165,1.04,.185,y+.178,1.22,34,U);for(const s of [-1,1])box(s*.1-.012,y+.178,1.0,s*.1+.012,y+.184,1.1,5)}
  if(kind==='f'){box(-.05,.1,.85,.03,.115,1.66,34,U);box(-.02,.115,1.0,.06,.13,1.66,34,U)}},Z3)});
 const bag=(x,a,ci)=>at(x,y+.2,a,()=>{const U=C(ci);frust(0,0,0,.4,.3,.19,.25,.14,34,U);frust(0,.1,.03,.22,.22,.05,.19,.04,34,U);box(-.13,.068,.3,.13,.075,.4,34,U);box(-.04,-.012,.4,.04,.012,.43,34,C(11))},Z3);bag(25.1,.1,0);bag(26.9,-.2,13);bag(27.3,.3,1);bag(28.5,-.05,3);BOXES.push([24.35,CY0,29.05,CY0+.5,Z3])}
pic('y',CY0,1,25.5,Z3+2.36,1.36,.9,T(A.sculls),5,.07);pic('y',CY0,1,27.85,Z3+2.36,1.4,.92,T(A.board),13,.05);pic('y',CY1,-1,24.3,Z3+2.62,1.16,.44,T(A.hunt),13,.04);pic('y',CY1,-1,26.75,Z3+2.64,.78,.61,T(A.scull2),13,.045);pic('y',CY1,-1,28.27,Z3+1.72,.42,.52,T(A.weed),29,.03);
// the bay: the trophy case, the notice board, the clock, a bench under the windows
{const x=BX,y0=1.0,y1=3.5,d=.4;box(x,y0,Z3,x+d,y1,Z3+.75,13);for(let i=0;i<4;i++)px(x+d+.002,1,y0+.03+i*.61,y0+.58+i*.61,Z3+.12,Z3+.68,44,[0,0,.5,.333]);box(x,y0-.03,Z3+.75,x+d+.03,y1+.03,Z3+.79,13);box(x,y0,Z3+2.28,x+d,y1,Z3+2.4,13);box(x,y0-.04,Z3+2.4,x+d+.04,y1+.04,Z3+2.46,13);
 px(x+.03,1,y0,y1,Z3+.79,Z3+2.28,58);for(const y of [y0,(y0+y1)/2,y1])box(x+d-.04,y-.025,Z3+.79,x+d,y+.025,Z3+2.28,13);for(const y of [y0,y1])box(x,y-.02,Z3+.79,x+d,y+.02,Z3+2.28,13);for(const z of [1.27,1.76])box(x+.03,y0,Z3+z,x+d-.05,y1,Z3+z+.018,58);
 panel('x',x,1,d+.004,y0+.5,y1-.5,Z3+2.3,Z3+2.385,8,T(A.case_));BOXES.push([x,y0-.3,x+d+.3,y1+.3,Z3]);
 // silver cups on ebony plinths
 const cup=(y,z,h,m=59)=>{const cx=x+.2,r=h*.3;box(cx-r*.7,y-r*.7,z,cx+r*.7,y+r*.7,z+h*.16,29);lathe(cx,y,[[.16,.2],[.18,.2],[.21,.09],[.4,.05],[.46,.1],[.56,.24],[.75,.31],[1,.36],[1,.33],[.75,.28]].map(([a,b])=>[z+h*a,h*b*.8]),m,null,14);for(const s of [-1,1])for(let i=0;i<5;i++){const a=-1.2+i*.48,b=a+.48,p=t=>[cx,y+s*h*(.25+.15*cos(t)),z+h*(.77+.17*sin(t))];rod(p(a),p(b),h*.016,m,null,5)}};
 cup(2.2,Z3+.79,.42);cup(1.85,Z3+.79,.3,5);cup(2.62,Z3+.79,.34);cup(2.9,Z3+1.288,.26);cup(1.35,Z3+1.288,.36);cup(1.7,Z3+1.288,.22,5);cup(2.5,Z3+1.778,.34);cup(3.1,Z3+1.778,.28,5);cup(1.95,Z3+1.778,.3);
 for(const [y,z,w,h,r] of [[1.35,1.0,.34,.26,A.photo],[3.1,1.49,.34,.26,A.photo],[2.0,1.49,.3,.22,A.team],[1.5,1.99,.3,.24,A.photo]])at(x+.14,y,0,()=>{box(-.015,-w/2-.02,0,0,w/2+.02,h+.04,13);px(.002,1,-w/2,w/2,.02,h+.02,8,T(r))},Z3+z-(z<1.2?.21:z<1.6?.20:.212))}
pic('x',CX1,-1,2.5,Z3+1.75,.62,1.2,T(A.banner),13,.03);pic('y',BY,1,31.5,Z3+1.72,1.3,.95,T(A.cork),13,.05);pic('y',CY1,-1,30.6,Z3+1.95,.98,.69,T(A.hawks),13,.045);pic('y',CY1,-1,33.25,Z3+1.75,.5,.36,T(A.team),13,.03);
{const y=BY,z=Z3+2.95,x=31.5;rod([x,y,z],[x,y+.07,z],.27,13,null,28);const uv=T(A.clock),n=28,P=k=>{const a=k/n*2*PI;return [[x-.265*cos(a),y+.071,z+.265*sin(a)],[0,1,0],uv[0]+(uv[2]-uv[0])*(.5+.5*cos(a)),uv[1]+(uv[3]-uv[1])*(.5-.5*sin(a))]},o=[[x,y+.071,z],[0,1,0],(uv[0]+uv[2])/2,(uv[1]+uv[3])/2];for(let j=0;j<n;j++)for(const q of [o,P(j),P(j+1)])vtx(...q,8)}
for(const c of [1.5,3.5])radi(c);function radi(c){const x0=CX1-.045,U=C(9);for(let i=0;i<12;i++){const y=c-.44+i*.08;box(x0-.14,y-.027,Z3+.15,x0,y+.027,Z3+.7,36,U);box(x0-.11,y-.034,Z3+.12,x0-.03,y+.034,Z3+.73,36,U)}for(const s of [-1,1])box(x0-.12,c+s*.4-.03,Z3,x0-.02,c+s*.4+.03,Z3+.15,36,U);BOXES.push([CX1-.46,c-.6,CX1,c+.6,Z3])}

// ---------- the stair tower ----------
const ST=50;
/* the ceiling, with the clock stair's hole: clockroom.js (fix-school-2) */for(const y of [-2.4,0,2.4])box(y>2?22.89:TX0,y-.14,ZT-.34,TX1,y+.14,ZT,13);for(const x of [22.8,24.65,26.5])box(x-.09,-TY,ZT-.2,x+.09,TY,ZT,13);
// west wall, with the door below and the great window above it
{const x=TX0,th=.5;px(x,1,-TY,-1.7,Z0,ZT,ST);px(x,1,1.7,TY,Z0,ZT,ST);for(const s of [-1,1]){px(x,1,s*1.2,s*1.7,Z0,2.8,ST);py(s*1.2,-s,x-th,x,Z0,2.8,57);py(s*1.7,-s,x-th,x,6.9,10.2,57)}
 px(x,1,1.2,1.7,2.8,6.9,ST);px(x,1,-1.7,-1.2,2.8,6.9,ST);archWall('x',x,1,0,2.4,2.8,6.9,th,ST,57);archWall('x',x,1,0,3.4,10.2,ZT,th,ST,57);quad([x-th,1.7,6.9],[x-th,-1.7,6.9],[x+.06,-1.7,6.9],[x+.06,1.7,6.9],57);box(x-.02,-1.9,6.72,x+.14,1.9,6.9,57);
 archRing('x',x,1,0,2.4,Z0,2.8,.24,.12,57);archRing('x',x,1,0,2.88,Z0,2.8,.08,.18,57);archRing('x',x,1,0,3.4,6.9,10.2,.22,.1,57);archRing('x',x,1,0,3.84,6.9,10.2,.07,.16,57);
 // tracery in the round: three lights, a great ring with four lobes, two small ones
 const X=x-th+.1,B=(y0,y1,z0,z1)=>box(X-.07,y0,z0,X+.07,y1,z1,57),L=3.4/3;for(const s of [-1,1])B(s*L/2-.055,s*L/2+.055,6.9,9.86);for(const s of [-1,1])B(s*1.7-.045*s-.045,s*1.7-.045*s+.045,6.9,10.2);B(-1.7,1.7,8.42,8.52);B(-1.7,1.7,6.9,6.96);
 for(const c of [-L,0,L])archRing('x',X-.07,1,c,L-.15,9.8,9.8,.075,.14,57,.25);ringFrame('x',X-.07,1,0,11.36,.66,.09,.14,57,28);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;ringFrame('x',X-.07,1,.3*cos(a),11.36+.3*sin(a),.28,.045,.12,57,14)}for(const s of [-1,1])ringFrame('x',X-.07,1,s*.93,10.78,.27,.07,.14,57,16);
 panel('x',X,1,0,-1.72,1.72,6.9,12.62,37,[0,5.72,3.44,0]);WINDOWS.push({ax:'x',pos:x-th,dir:1,c:0,w:3.4,z0:6.9,z1:12.6,zs:10.2})}
// the other walls; north one with the arch to the corridor and the doors of the Great Hall
px(TX1,-1,-TY,-1.2,Z0,ZT,ST);px(TX1,-1,1.2,TY,Z0,ZT,ST);px(TX1,-1,-1.2,1.2,Z0+1.65+rise(2.4)+.02,ZT,ST);py(-TY,1,TX0,LDX0,Z0,ZT,ST);   // (the arch to the entrance hall: greathall.js)
py(-TY,1,LDX1,TX1,Z0,ZT,ST);py(-TY,1,LDX0,LDX1,Z0+LDH,ZT,ST);
{const c=(ARC[0]+ARC[1])/2,W=ARC[1]-ARC[0],zs=Z3+1.75;py(TY,-1,TX0,ARC[0],Z0,ZT,ST);py(TY,-1,ARC[1],TX1,Z0+2.1,ZT,ST);py(TY,-1,25.65,TX1,Z0,Z0+2.1,ST);py(TY,-1,ARC[0],23.75,Z0,Z3,ST);py(TY,-1,23.75,ARC[1],Z0+2.1,Z3,ST);py(TY,-1,ARC[0],ARC[1],zs+rise(W),ZT,ST);}
for(const z of [4.95,Z3-.12])for(const [a,p,d,u,v] of [['x',TX0,1,-TY,TY],['x',TX1,-1,-TY,TY],['y',-TY,1,TX0,TX1],['y',TY,-1,TX0,TX1]])if(z<5||a==='y'||p===TX1){const B=onWall(a,p,d,0);B(0,.09,u,v,z,z+.12,57);B(0,.05,u,v,z-.07,z,57)}
for(const [a,p,d,u,v] of [['x',TX0,1,-TY,-1.45],['x',TX0,1,1.45,TY],['x',TX1,-1,-TY,-1.2],['x',TX1,-1,1.2,TY],['y',TY,-1,TX0,23.6],['y',TY,-1,25.8,TX1],['y',-TY,1,TX0,FOOT]]){const B=onWall(a,p,d,0);B(0,.08,u,v,Z0,Z0+.34,57);B(0,.045,u,v,Z0+.34,Z0+.4,57)}
// wayfinding (24 Dec): a brass plate on the south wall beside the stair's foot, where he comes in from the quad: the classrooms are up these stairs
{const B=onWall('y',-TY,1,21.66),z=Z0+1.6;B(0,.02,-.4,.4,z,z+.13,29);panel('y',-TY,1,.022,21.66-.38,21.66+.38,z+.01,z+.12,8,T(A.wfRooms))}
// the hall's floor: flags with a tiled border, a star of thirteen points let into the middle
pz(Z0,TX0,-TY,TX1,TY,55);pz(Z0,TX0-.5,-1.2,TX0,1.2,51);
// landings and steps: stone, each step let into the wall
function slab(x0,y0,x1,y1,z,t=.28){box(x0,y0,z-t,x1,y1,z-.05,57);box(x0-.02,y0-.02,z-.05,x1+.02,y1+.02,z,56)}
const nose=.03;
slab(TX0,WELL,SX0,TY,Z3);slab(SX1,WELL,TX1,TY,Zne);slab(SX1,-TY,TX1,-WELL+.12,Zse);
const step=(x0,y0,x1,y1,z)=>{box(x0,y0,z-RISE-.1,x1,y1,z-.045,57);box(x0-(x1-x0<.4?nose:.02),y0-(y1-y0<.4?nose:.02),z-.045,x1+(x1-x0<.4?nose:.02),y1+(y1-y0<.4?nose:.02),z,56)};
for(let i=0;i<10;i++)step(SX0+i*GOING,WELL,SX0+(i+1)*GOING,TY,Z3-(i+1)*RISE);
for(let i=0;i<16;i++)step(SX1,WELL-(i+1)*GOING,TX1,WELL-i*GOING,Zne-(i+1)*RISE);
for(let i=0;i<16;i++)step(SX1-(i+1)*GOING,-TY,SX1-i*GOING,-WELL,Zse-(i+1)*RISE);
// under the last flight the wall is closed; under its corner landing it is open, a small hall before the library's doors (library.js)
for(let i=0;i<16;i++)py(-WELL-.03,1,SX1-(i+1)*GOING,SX1-i*GOING,Z0,Zse-(i+2)*RISE-.09,ST);px(SX1,1,-TY,-WELL-.03,Z0,Zse-.28,ST);px(SX1-16*GOING+.3,-1,-TY,-WELL,Z0,Z0+.02,ST);
// the railing: an oak handrail on wrought iron, a newel at each turn
const RAIL=[];function newel(x,y,z,h=1.12){lathe(x,y,[[z-.3,.0],[z-.3,.05],[z,.05],[z+.05,.062],[z+.1,.04],[z+h-.2,.034],[z+h-.14,.055],[z+h-.08,.05],[z+h-.02,.03],[z+h,.052],[z+h+.06,.06],[z+h+.12,.03],[z+h+.14,0]],13,null,12)}
function railing(x0,y0,z0,x1,y1,z1,n){const u=abs(x1-x0)>abs(y1-y0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(x0,x1,t),y=mix(y0,y1,t),z=mix(z0,z1,t);rod([x,y,z-.02],[x,y,z+.9],.0085,44,null,5);if(i%4===2){hoopY(x,y,z+.48)}else lathe(x,y,[[z+.40,.009],[z+.43,.019],[z+.46,.009]],44,null,6)}
 const s=(d,k)=>[mix(x0,x1,k)+(u?0:d),mix(y0,y1,k)+(u?d:0)];for(const [w,a,b,m] of [[.034,.90,.955,13],[.026,.955,.975,13],[.012,.10,.115,44]]){const q=(d,k,h)=>[...s(d,k),mix(z0,z1,k)+h];quad(q(-w,0,b),q(w,0,b),q(w,1,b),q(-w,1,b),m);quad(q(-w,0,a),q(-w,0,b),q(-w,1,b),q(-w,1,a),m);quad(q(w,0,a),q(w,0,b),q(w,1,b),q(w,1,a),m);quad(q(-w,0,a),q(w,0,a),q(w,1,a),q(-w,1,a),m)}
 function hoopY(x,y,z){const n=12,r=.075;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,p=a=>u?[x+r*cos(a),y,z+r*1.5*sin(a)]:[x,y+r*cos(a),z+r*1.5*sin(a)];rod(p(a),p(b),.0065,44,null,4)}}}
{const o=.07,hf=RISE*.5;railing(22.95,WELL+o,Z3,SX0,WELL+o,Z3,8);/* west of 22.95: the clock stair (clockroom.js, fix-school-2) */railing(SX0+.05,WELL+o,Z3-hf,SX1+o,WELL+o,Zne+hf,20);railing(SX1+o,WELL-.02,Zne-hf,SX1+o,-WELL+.14,Zse+hf,32);railing(SX1-.02,-WELL-o,Zse-hf,FOOT+.05,-WELL-o,Z0+hf,32);
 newel(SX0,WELL+o,Z3);newel(SX1+o,WELL+o,Zne);newel(SX1+o,-WELL-o+.12,Zse);newel(FOOT-.02,-WELL-o,Z0,1.1)}
// a handrail on the wall side
for(const [a,b] of [[[SX0,TY-.07,Z3+.9],[SX1,TY-.07,Zne+.9]],[[TX1-.07,WELL,Zne+.9],[TX1-.07,-WELL+.12,Zse+.9]],[[SX1,-TY+.07,Zse+.9],[FOOT,-TY+.07,Z0+.9]]]){rod(a,b,.024,13,null,8);for(let i=0;i<=4;i++){const p=a.map((v,k)=>mix(v,b[k],(i+.15)/4.3)),w=[p[0]>TX1-.1?TX1:p[0],p[1]>TY-.1?TY:p[1]<-TY+.1?-TY:p[1],p[2]-.06];rod(p,w,.008,5,null,5)}}
// the Great Hall's doorway under its arch: the oak over it and the moulding round it (its leaves and the way through: greathall.js)
{const c=24.7;archRing('y',TY,-1,c,1.9,Z0,Z0+2.1,.2,.1,57);const P=P3('y',TY,-1),a=archPts(1.9);for(const s of [-1,1]){for(let i=0;i<a.length-1;i++)quad(P(c+s*a[i][0],.02,Z0+2.1+a[i][1]),P(c+s*a[i+1][0],.02,Z0+2.1+a[i+1][1]),P(c+s*a[i+1][0],.02,Z0+2.1),P(c+s*a[i][0],.02,Z0+2.1),13);
  }onWall('y',TY,-1,c)(0,.05,-.95,.95,Z0+2.06,Z0+2.14,13)}
pic('y',TY,-1,22.2,Z0+1.75,1.5,1.0,T(A.cork),13,.05);pic('y',TY,-1,26.75,Z0+1.75,.5,.7,T(A.menu),5,.03);pic('y',TY,-1,27.55,Z0+1.75,.62,.46,T(A.list),13,.03);pic('x',TX1,-1,2.3,Z0+1.8,1.5,.99,T(A.honour2),13,.05);
// a cloth banner over the Great Hall's doors, on a brass pole
{const y=TY-.1,x=24.7,w=.62,z1=7.3,z0=5.35,n=12;rod([x-w-.12,y,z1+.03],[x+w+.12,y,z1+.03],.018,5,null,8);for(const s of [-1,1]){ball([x+s*(w+.13),y,z1+.03],.032,5);rod([x+s*w,y,z1+.03],[x+s*w,TY,z1+.03],.01,5,null,5)}const uv=T(A.banner),f=i=>y-.02+.022*sin(i/n*9+.6);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;quad([x-w+2*w*b,f(i+1),z0-.0],[x-w+2*w*a,f(i),z0],[x-w+2*w*a,f(i)+.01,z1],[x-w+2*w*b,f(i+1)+.01,z1],8,[uv[2]-(uv[2]-uv[0])*b,uv[1],uv[2]-(uv[2]-uv[0])*a,uv[3]])}}
// a mat inside the door
box(21.0,-.8,Z0,22.1,.8,Z0+.012,10);
// the pictures cut out of ../../art by parts.py, side by side in one image: name, width, height
/*#library.js*/
/*#greathall.js*/
/*#clockroom.js*/
/*#chapel.js*/
/*#longroom.js*/
/*#athletic.js*/
/*#room10.js*/
const PICS=[['sculls',920,608],['scull2',700,549],['weed',381,471],['hawks',570,402],['hunt',758,287],['plums',387,453]];
