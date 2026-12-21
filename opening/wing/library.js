// ---------- the library ----------
// Main's ground floor south of the tower (../../docs/CAMPUS.md, "What is behind which windows"): x 22.4..34.1, y -19.6..-4.4, floor z .3, ceiling 7.98. A gallery along the east
// side at z 3.9 over the stacks, a straight oak stair to it along the south wall, three tall pointed windows to the quad in the west wall, sashes to the forecourt in the east.
// Its doors are in the tower's south wall under the corner landing of the stair; their leaves are wing.js's, hung by main.js. The sizes are at the top of plan.js.

// a book on a shelf, in the frame of the wall its case stands against (P: t along the wall, d out from it, z up): its spine at d=f, its back at d=b.
// m 62 is one book (uv.x its colour and style, uv.y up its spine for the bands), 66 a run of books painted on one front
function lbook(P,ta,tb,z0,z1,b,f,u,flat,m=62){quad(P(ta,f,z0),P(tb,f,z0),P(tb,f,z1),P(ta,f,z1),m,flat?[u,-1,u,-1]:[u,1,u,0]);quad(P(ta,b,z1),P(tb,b,z1),P(tb,f,z1),P(ta,f,z1),flat?62:35,flat?[u,-1,u,-1]:C(5));
 for(const t of [ta,tb])quad(P(t,b,z0),P(t,f,z0),P(t,f,z1),P(t,b,z1),62,[u,-1,u,-1])}
// one shelf's books from t0 to t1: single books where they are seen close, runs of them elsewhere; a gap now and then, here and there a few lying flat
function shelfBooks(P,t0,t1,z,b0,f0,hmax,single,nored){let t=t0+.004+.02*rnd();
 while(t<t1-.025){const r=rnd(),ci=rnd()*16|0,u=((nored&&(ci===0||ci===6||ci===8)?ci+1:ci)+.02+rnd()*.96)/16;
  if(r<.03){t+=.04+.18*rnd();continue}
  if(single&&r<.055&&t1-t>.3&&hmax>.12){let zz=z;const w=.16+.07*rnd();for(let i=0,n=2+(rnd()*3|0);i<n;i++){const hh=.022+.03*rnd(),dd=.13+.07*rnd(),f=f0-.012*rnd();if(zz+hh>z+hmax-.02)break;lbook(P,t,t+w*(.92+.08*rnd()),zz,zz+hh,f-dd,f,((rnd()*16|0)+.5)/16,1);zz+=hh}t+=w+.01;continue}
  if(single){const w=.016+.012*rnd()+.035*rnd()*rnd(),h=min(hmax-.015,.17+.12*rnd()+(rnd()<.12?.06:0)),dd=.14+.08*rnd(),f=f0-.003-.014*rnd(),e=min(t1-.002,t+w);lbook(P,t,e,z,z+h,max(b0,f-dd),f,u);t=e+.001+.002*rnd()}
  else{const n=4+(rnd()*11|0),w=n*(.026+.014*rnd()),h=min(hmax-.015,.18+.11*rnd()),f=f0-.004-.01*rnd(),e=min(t1-.003,t+w);lbook(P,t,e,z,z+h,max(b0,f-.17-.04*rnd()),f,u,0,66);t=e+.002+.004*rnd()}}}
// a bookcase against a wall (ax, pos: the wall; dir: the way it faces; a0..a1 along it; z0..z1 its height; o.d its depth); o.hole leaves room on shelf k between t[0] and t[1]
function bookcase(ax,pos,dir,a0,a1,z0,z1,o={}){const d=o.d||.38,B=onWall(ax,pos,dir,0),P=P3(ax,pos,dir),nb=max(1,round((a1-a0)/(o.bay||.92))),bw=(a1-a0)/nb,first=z0+.13,top=z1-.11,n=max(1,round((top-first)/(o.sp||.335))),g=(top-first)/n,lo=o.lo??z0+.4,hi=o.hi??z0+2.05;
 if(!o.noback)B(0,.015,a0,a1,z0,z1-.06,13);
 for(let i=0;i<=nb;i++){const t=a0+i*bw;B(.015,d,i?t-.018:t,i<nb?t+.018:t,z0+.11,z1-.06,13)}
 B(0,d+.012,a0,a1,z0,z0+.11,13);B(0,d+.04,a0-.02,a1+.02,z1-.06,z1-.025,13);B(0,d+.065,a0-.04,a1+.04,z1-.025,z1,13);
 for(let k=0;k<=n;k++){const z=first+k*g;B(.015,d-.006,a0,a1,z-.024,z,13);if(k===n)break;
  for(let i=0;i<nb;i++){const t0=a0+i*bw+.018,t1=a0+(i+1)*bw-.018,h=o.hole,go=(u,v)=>v-u>.03&&shelfBooks(P,u,v,z,.02,d-.012,g-.03,z>=lo&&z<=hi,h&&h.k===k);
   if(h&&h.k===k&&h.t[0]<t1&&h.t[1]>t0){go(t0,h.t[0]);go(h.t[1],t1)}else go(t0,t1)}}}
// a free-standing double case at right angles to the east wall, from xa (its end, with a brass plate) to xb
function stack(y,xa,xb,z0,z1,plate,hole){for(const s of [-1,1])bookcase('y',y,s,xa,xb,z0,z1,{d:.24,bay:1.25,noback:s<0,hole:s>0?hole:null});
 const B=onWall('x',xa,-1,y);B(0,.035,-.265,.265,z0,z1,13);B(0,.05,-.275,.275,z1-.05,z1,13);if(plate){B(.035,.04,-.105,.105,z1-.62,z1-.5,29);panel('x',xa,-1,.041,y-.1,y+.1,z1-.613,z1-.507,8,T(plate))}}
// a wall with rectangular holes: H is [[a,b,[[zlo,zhi],...]],...] in order along the wall
function wallH(ax,pos,dir,a0,a1,z0,z1,H,m){let t=a0;for(const [a,b,zs] of H){if(a>t)panel(ax,pos,dir,0,t,a,z0,z1,m);let z=z0;for(const [p,q] of zs){if(p>z)panel(ax,pos,dir,0,a,b,z,p,m);z=q}if(z<z1)panel(ax,pos,dir,0,a,b,z,z1,m);t=b}if(t<a1)panel(ax,pos,dir,0,t,a1,z0,z1,m)}
const cornice=(ax,pos,dir,a0,a1)=>{const B=onWall(ax,pos,dir,0);B(0,.16,a0,a1,LZC-.08,LZC,16);B(0,.1,a0,a1,LZC-.2,LZC-.08,16);B(0,.05,a0,a1,LZC-.27,LZC-.2,16)};

// ---------- the small hall under the landing, and the doors ----------
{const B=onWall('y',-TY,1,LDX),k=LDW/2;
 // the frame on the tower's side, a brass plate over it
 B(0,.07,-k-.12,-k,Z0,Z0+LDH+.12,13);B(0,.07,k,k+.12,Z0,Z0+LDH+.12,13);B(0,.07,-k-.12,k+.12,Z0+LDH,Z0+LDH+.12,13);B(0,.1,-k-.15,k+.15,Z0+LDH+.12,Z0+LDH+.16,13);
 B(0,.02,-.27,.27,Z0+LDH+.17,Z0+LDH+.31,29);panel('y',-TY,1,.022,LDX-.25,LDX+.25,Z0+LDH+.18,Z0+LDH+.3,8,T(A.libplate));
 // the lining of the opening through the wall, a stone sill, and the frame on the library's side
 px(LDX0,1,LY1,-TY,Z0,Z0+LDH,13);px(LDX1,-1,LY1,-TY,Z0,Z0+LDH,13);down(Z0+LDH,LDX0,LY1,LDX1,-TY,13);pz(Z0+.006,LDX0,LY1,LDX1,-TY,57);
 const L=onWall('y',LY1,-1,LDX);L(0,.07,-k-.14,-k,Z0,Z0+LDH+.14,13);L(0,.07,k,k+.14,Z0,Z0+LDH+.14,13);L(0,.07,-k-.14,k+.14,Z0+LDH,Z0+LDH+.14,13);L(0,.11,-k-.2,k+.2,Z0+LDH+.14,Z0+LDH+.2,13);L(0,.15,-k-.24,k+.24,Z0+LDH+.2,Z0+LDH+.26,13);
 // a skirting round the small hall
 const S=onWall('x',SX1,1,0);S(0,.08,-TY,-WELL-.03,Z0,Z0+.34,57);S(0,.045,-TY,-WELL-.03,Z0+.34,Z0+.4,57)}

// ---------- the room ----------
pz(Z0,LX0,LY0,LX1,LY1,61);down(LZC,LX0,LY0,LX1,LY1,7);
// the west wall: piers, and three windows pointed like the tower's, two lights and a quatrefoil each, small leaded panes (the shader)
{const h=LWW/2,X=LX0-.3;let t=LY0;for(const c of LWIN){px(LX0,1,t,c-h,Z0,LZC,32);t=c+h;
  px(LX0,1,c-h,c+h,Z0,LSILL,32);archWall('x',LX0,1,c,LWW,LSPR,LZC,.4,32,57);for(const s of [-1,1])py(c+s*h,-s,LX0-.4,LX0,LSILL,LSPR,57);
  box(LX0-.4,c-h,LSILL-.05,LX0+.05,c+h,LSILL,57);archRing('x',LX0,1,c,LWW,LSILL,LSPR,.13,.05,57);
  panel('x',X,1,0,c-h,c+h,LSILL,LSPR+rise(LWW)+.02,37);box(X-.04,c-.05,LSILL,X+.1,c+.05,LSPR+.1,57);
  for(const s of [-1,1])archRing('x',X-.04,1,c+s*h/2,h-.1,LSPR,LSPR,.05,.14,57);
  ringFrame('x',X-.04,1,c,LSPR+1.3,.34,.05,.14,57,24);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;ringFrame('x',X-.04,1,c+.15*cos(a),LSPR+1.3+.15*sin(a),.13,.035,.12,57,12)}
  WINDOWS.push({ax:'x',pos:X,dir:1,c,w:LWW,z0:LSILL,z1:LSPR+rise(LWW),zs:LSPR})}
 px(LX0,1,t,LY1,Z0,LZC,32);let u=LY0;for(const c of [...LWIN,LY1+h]){cornice('x',LX0,1,u,c-h);u=c+h}}
// the east wall: two rows of sashes to the forecourt, one under the gallery and one over it
{const H=LEW.map(c=>[c-LEWW/2-.0,c+LEWW/2,[[Z0+1.1,Z0+3.1],[GZ+1.2,GZ+3.4]]]);wallH('x',LX1,-1,LY0,LY1,Z0,LZC,H,32);cornice('x',LX1,-1,LY0,LY1);
 for(const c of LEW){window4('x',LX1,-1,c,LEWW,Z0+1.1,Z0+3.1,.35,2,.5);window4('x',LX1,-1,c,LEWW,GZ+1.2,GZ+3.4,.35,2,.5)}}
// the north wall with the doors, the south wall with the stair against it
wall('y',LY1,-1,LX0,LX1,Z0,LZC,[[LDX0,LDX1,LDH,0]]);
wall('y',LY0,1,LX0,LS0-.05,Z0,LZC);py(LY0,1,LS0-.05,LX1,Z0,LZC,32);cornice('y',LY0,1,LS0-.05,LX1);
// a second skin outside the south wall and over the ceiling: never seen, it keeps the sun's shadow map from leaking a bright line into the corners
py(LY0-.14,-1,LX0-.3,LX1+.4,Z0-.3,LZC+.3,32);pz(LZC+.14,LX0-.4,LY0-.14,LX1+.4,LY1,32);px(LX1+.4,1,LY0-.14,LY0+.75,Z0-.3,LZC+.3,32);
// oak beams across the ceiling, on stone corbels between the windows; two along it, one over the gallery's edge
for(const y of [-14.735,-9.465]){box(LX0,y-.13,LZC-.3,LX1,y+.13,LZC,13);for(const [x,d] of [[LX0,1],[LX1,-1]]){const B=onWall('x',x,d,y);B(0,.22,-.11,.11,LZC-.4,LZC-.3,57);B(0,.14,-.09,.09,LZC-.52,LZC-.4,57);B(0,.07,-.07,.07,LZC-.66,LZC-.52,57)}}
for(const x of [26.85,GX])box(x-.11,LY0,LZC-.24,x+.11,LY1,LZC,13);

// ---------- the gallery: oak boards on a slab, its edge an oak fascia with a railing like the stair's, carried on iron columns over the stacks ----------
{box(GX,LY0,GZ-GT,LX1,LY1,GZ-.012,13);box(LL0,LY0,GZ-GT,GX,LSY,GZ-.012,13);down(GZ-GT-.002,GX,LY0,LX1,LY1,7);down(GZ-GT-.002,LL0,LY0,GX,LSY,7);
 pz(GZ,GX,LY0,LX1,LY1,65);pz(GZ,LL0,LY0,GX,LSY,65);for(const [x0,y0,x1,y1] of PALE)pz(GZ+.0025,x0,y0,x1,y1,63);
 box(GX-.05,LSY,GZ-GT-.12,GX+.04,LY1,GZ-.012,13);box(GX-.075,LSY-.02,GZ-.05,GX+.02,LY1,GZ+.012,13);box(GX-.07,LSY,GZ-GT-.17,GX,LY1,GZ-GT-.1,13);
 box(LL0,LSY-.04,GZ-GT-.12,GX+.04,LSY+.05,GZ-.012,13);box(LL0,LSY-.02,GZ-.05,GX+.02,LSY+.075,GZ+.012,13);box(LL0,LSY,GZ-GT-.17,GX,LSY+.07,GZ-GT-.1,13);
 for(const y of LSTK){box(GX,y-.09,GZ-GT-.16,LX1,y+.09,GZ-GT,13);const x=GX+.11;box(x-.16,y-.16,Z0,x+.16,y+.16,Z0+.06,57);
  lathe(x,y,[[Z0+.06,.12],[Z0+.12,.12],[Z0+.15,.085],[Z0+.3,.07],[GZ-GT-.6,.058],[GZ-GT-.55,.078],[GZ-GT-.47,.06],[GZ-GT-.34,.1],[GZ-GT-.2,.15],[GZ-GT-.16,.15],[GZ-GT-.16,0]],44,null,12)}
 railing(GX+.03,LSY-.04,GZ,GX+.03,LY1-.03,GZ,120);railing(LL0+.06,LSY-.04,GZ,GX+.03,LSY-.04,GZ,9);newel(GX+.03,LSY-.04,GZ);newel(GX+.03,LY1-.06,GZ,1.0)}

// ---------- the stair: oak treads and risers between a string on the wall and an open string with a panelled spandrel under it ----------
{for(let i=1;i<LN;i++){const x0=LS0+(i-1)*LG,z=Z0+i*LR;box(x0-.03,LY0,z-.04,x0+LG,LSY,z,13);px(x0,-1,LY0,LSY,z-LR,z-.04,13)}px(LL0,-1,LY0,LSY,GZ-LR,GZ-.04,13);
 const zn=x=>Z0+LR*((x-LS0)/LG+1),a=LS0-.05,b=LL0;
 for(const y of [LSY,LSY+.045])quad([a,y,Z0],[b,y,zn(b)-.4],[b,y,zn(b)+.07],[a,y,zn(a)+.07],13);quad([a,LSY,zn(a)+.07],[b,LSY,zn(b)+.07],[b,LSY+.045,zn(b)+.07],[a,LSY+.045,zn(a)+.07],13);
 quad([a+.04,LSY+.02,Z0],[b,LSY+.02,Z0],[b,LSY+.02,zn(b)-.4],[a+.04,LSY+.02,Z0+.02],13);
 for(let x=LS0+.35;x<LL0-.1;x+=.56){const top=zn(x)-.42;if(top>Z0+.2)box(x-.03,LSY+.02,Z0,x+.03,LSY+.055,top,13)}box(LS0,LSY+.02,Z0,LL0,LSY+.06,Z0+.14,13);
 // the wall's string and a handrail on brass brackets
 quad([a-.2,LY0+.02,Z0],[b,LY0+.02,zn(b)-.3],[b,LY0+.02,zn(b)+.12],[a-.2,LY0+.02,Z0+.22],13);
 {const p=[LS0,LY0+.075,zn(LS0)+.86],q=[LL0,LY0+.075,GZ+.9];rod(p,q,.024,13,null,8);for(let i=0;i<=4;i++){const r=p.map((v,k)=>mix(v,q[k],(i+.1)/4.2));rod(r,[r[0],LY0,r[2]-.05],.008,5,null,5)}}
 railing(LS0+.1,LSY-.04,zn(LS0+.1)-LR*.5,LL0-.04,LSY-.04,GZ-.02,38);newel(LS0-.04,LSY-.04,Z0,1.1);newel(LL0,LSY-.04,GZ)}

// ---------- the cases: tall ones on the piers and the walls, low ones under the windows, stacks at right angles to the east wall on both floors ----------
{const h=LWW/2;
 // west: low under the windows, tall on the piers; a brass rail for the ladder on the middle south one
 for(const c of LWIN)bookcase('x',LX0,1,c-h+.05,c+h-.05,Z0,1.95,{d:.4});
 bookcase('x',LX0,1,-16.02+.14,-13.45-.14,Z0,6.15,{d:.42});bookcase('x',LX0,1,-10.75+.14,-8.18-.14,Z0,6.15,{d:.42});bookcase('x',LX0,1,-5.48+.14,LY1-.38,Z0,6.15,{d:.42});
 // south and north walls, west of the stair and of the doors
 bookcase('y',LY0,1,LX0,LS0-.6,Z0,6.15,{d:.38});bookcase('y',LY1,-1,LX0+.42,25.2,Z0,6.15,{d:.38});
 // under the gallery and on it: the end walls, the low cases under the sashes, the stacks (their plates: what is shelved in them)
 bookcase('y',LY0,1,LL0+.1,LX1,Z0,GZ-GT-.08,{d:.36});bookcase('y',LY1,-1,GX+.1,LX1,Z0,GZ-GT-.08,{d:.36});
 bookcase('y',LY0,1,GX+.08,LX1,GZ,6.4,{d:.36});bookcase('y',LY1,-1,GX+.08,LX1,GZ,6.4,{d:.36});
 for(const c of LEW){bookcase('x',LX1,-1,c-.62,c+.62,Z0,Z0+.98,{d:.36,lo:Z0,hi:Z0+1});bookcase('x',LX1,-1,c-.62,c+.62,GZ,GZ+1.08,{d:.36,lo:GZ,hi:GZ+1.1})}
 LSTK.forEach((y,i)=>{stack(y,32.45,LX1,Z0,2.62,[A.r400,A.r300,A.r200,A.r100][i]);stack(y,33.0,LX1,GZ,6.15,[A.r830,A.r820,A.r810,A.r800][i],y===LSHELF.y?LSHELF:null)});
 // the rolling ladder's rail
 {const xr=LX0+.42+.07,zr=5.55;rod([xr,-15.85,zr],[xr,-13.62,zr],.016,5,null,8);for(const y of [-15.72,-13.75])rod([LX0+.42,y,zr],[xr,y,zr],.012,5,null,6)}}

// ---------- the rolling ladder, leaning on its rail ----------
{const xr=LX0+.42+.09,zr=5.55,yc=-14.35,xb=23.62,zb=Z0+.06;for(const s of [-1,1]){const y=yc+s*.21;rod([xr,y,zr+.08],[xb,y,zb],.028,63,null,6);rod([xr,y,zr+.08],[xr-.07,y,zr-.02],.012,5,null,5);rod([xb+.02,y,zb+.02],[xb-.02,y,zb-.0],.012,5,null,5);ball([xb,y,zb-.01],[.045,.018,.045],29,null,0,5,8)}
 for(let i=1;i<18;i++){const t=i/18.4;rod([mix(xb,xr,t),yc-.21,mix(zb,zr+.08,t)],[mix(xb,xr,t),yc+.21,mix(zb,zr+.08,t)],.017,63,null,6)}
 BOXES.push([LX0+.4,yc-.55,xb+.32,yc+.55,Z0])}

// ---------- the card catalogue by the doors: oak, forty-two small drawers with brass pulls and label frames ----------
{const x0=25.35,x1=26.65,y=LY1,d=.5,z1=Z0+1.36,w=(x1-x0-.08)/6;box(x0+.02,y-d+.02,Z0,x1-.02,y,Z0+.12,29);box(x0,y-d+.012,Z0+.12,x1,y,z1,13);box(x0-.025,y-d-.03,z1,x1+.025,y,z1+.045,13);
 for(let i=0;i<6;i++)for(let j=0;j<7;j++){const a=x0+.04+i*w,b=a+w-.012,z=Z0+.17+j*.163,m=(a+b)/2;box(a,y-d-.008,z,b,y-d+.012,z+.15,13);box(m-.04,y-d-.014,z+.09,m+.04,y-d-.008,z+.13,5);box(m-.014,y-d-.03,z+.035,m+.014,y-d-.008,z+.06,5)}
 BOXES.push([x0-.3,y-d-.3,x1+.3,y,Z0])}

// ---------- the front desk: a panelled oak counter, pigeon-holes on her side ----------
{const x0=28.6,x1=30.8,y0=-6.25,y1=-5.45,zt=Z0+.98;box(x0+.03,y0+.03,Z0,x1-.03,y1-.03,Z0+.1,29);box(x0,y0+.3,Z0+.1,x1,y1,zt-.04,13);box(x0,y0,Z0+.1,x1,y0+.3,Z0+.52,13);box(x0-.05,y0-.06,zt-.04,x1+.05,y1+.06,zt,13);box(x0-.03,y0-.04,zt-.07,x1+.03,y1+.04,zt-.04,13);
 py(y1+.004,1,x0+.05,x1-.05,Z0+.14,zt-.1,44,[0,.667,2,1]);for(const s of [-1,1])px(s<0?x0-.004:x1+.004,s,y0+.05,y1-.05,Z0+.14,zt-.1,44,[0,.667,.5,1]);
 for(let i=0;i<8;i++){const a=x0+.08+i*.255;box(a,y0-.004,Z0+.52,a+.24,y0+.3,Z0+.53,13);box(a,y0-.004,Z0+.72,a+.24,y0+.3,Z0+.73,13);box(a+.24,y0-.004,Z0+.52,a+.255,y0+.3,Z0+.88,13)}
 py(y0+.3,-1,x0+.08,x1-.08,Z0+.52,Z0+.88,29);py(y0-.002,-1,x0+.05,x1-.05,Z0+.14,Z0+.5,44,[0,.667,2,1]);
 // on it: a brass bell, a date stamp, a card tray and its cards, the ledger open
 lathe(30.4,-5.75,[[zt,.045],[zt+.012,.045],[zt+.02,.04],[zt+.05,.036],[zt+.075,.022],[zt+.085,.006],[zt+.1,.006],[zt+.105,0]],5,null,12);
 box(29.38,-5.9,zt,29.52,-5.78,zt+.025,29);rod([29.45,-5.84,zt+.025],[29.45,-5.84,zt+.11],.012,13,null,6);ball([29.45,-5.84,zt+.12],.022,13,null,0,4,8);
 box(28.82,-5.95,zt,29.12,-5.62,zt+.035,13);for(let i=0;i<14;i++)box(28.84,-5.93+i*.021,zt+.01,29.1,-5.925+i*.021,zt+.09-.02*(i%3),35,C(5));
 at(29.95,-5.88,.05,()=>{box(-.21,-.15,0,.21,.15,.012,34,C(15));box(-.2,-.14,.012,-.005,.14,.03,35,C(5));box(.005,-.14,.012,.2,.14,.03,35,C(5));pz(.0305,-.19,-.13,-.01,.13,35,C(14));pz(.0305,.01,-.13,.19,.13,35,C(14))},zt);
 BOXES.push([x0-.35,y0-.35,x1+.35,y1+.37,Z0])}

// ---------- on the walls: the clock over the doors, a still life over the catalogue, the hunt over the stair, a board asking for silence ----------
{const y=LY1,z=Z0+3.45,r=.34;rod([LDX,y,z],[LDX,y-.07,z],r,13,null,28);dial(LDX,y-.071,z,r-.02,8,T(A.clock))}
pic('y',LY1,-1,26.0,Z0+2.35,.62,.72,T(A.plums),5,.06);pic('y',LY0,1,28.4,5.65,2.4,.91,T(A.hunt),5,.08);pic('y',LY1,-1,29.7,Z0+2.45,1.1,.36,T(A.silence),13,.035);

// ---------- its lamps: what the bake (bake.mjs) lights the room with besides the sun. The two chandeliers, the lamps on the tables and the desk (props: wing.js), a globe on
// the ceiling of the small hall, and frosted globes on brass stems in every bay under the gallery and over it ----------
{const W=[1,.8,.55];lamp([LDX,-2.9,Zse-.42],.13,W);lathe(LDX,-2.9,[[Zse-.34,.03],[Zse-.31,.06],[Zse-.285,.07]],5,null,12);ball([LDX,-2.9,Zse-.42],[.105,.105,.1],64,null,0,7,14);glows.push({p:[LDX,-2.9,Zse-.42],s:.34});for(const x of [25.0,29.4])lamp([x,-12.4,LZC-1.1],1.1,W);
 for(const x of [25.0,29.4])for(const y of [-10.2,-14.6])for(const d of [-.62,.62])lamp([x+d,y,Z0+1.2],.13,W);
 lamp([23.6,-17.8,Z0+1.3],.3,W);lamp([30.62,-6.0,Z0+1.3],.25,W);
 // and one on a brass bracket on the wall under the stair, at the mouth of the small hall: it shows the way in, and whoever stands there
 {const x=26.45,y=-WELL-.03,p=[x,y+.24,2.18];lathe(x,y+.24,[[p[2]-.15,.012],[p[2]-.12,.03],[p[2]-.1,.05],[p[2]-.08,.045]],5,null,10);onWall('y',y,1,x)(0,.018,-.05,.05,p[2]-.26,p[2]-.1,5);rod([x,y,p[2]-.18],[x,y+.24,p[2]-.14],.01,5,null,6);ball(p,[.105,.105,.1],64,null,0,7,14);glows.push({p,s:.36});lamp(p,.3,W)}
 const ys=[-17.6,-14.85,-12.15,-9.45,-6.2];
 for(const y of ys)for(const [x,top,z] of [[32.1,GZ-GT,3.05],[32.25,LZC,6.75]]){rod([x,y,top],[x,y,z+.12],.009,5,null,6);lathe(x,y,[[top-.03,.05],[top,.06]],5,null,10);lathe(x,y,[[z+.1,.03],[z+.14,.05],[z+.17,.015]],5,null,10);
  ball([x,y,z],[.125,.125,.12],64,null,0,7,14);glows.push({p:[x,y,z],s:.42});lamp([x,y,z],.34,W)}}
