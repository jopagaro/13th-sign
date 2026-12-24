// ---------- the Athletic Building (fix-school-2) ----------
// ../../docs/CAMPUS.md: x -70..-40, y -66..-40, two storeys, 1964, brick under big steel windows, at the end of the gravel path from the car park's west door.
// Built in the wing's scene, as the chapel is (chapel.js): the same frame (campus metres, x east, y north, z up), painted sheet, furniture pack and measured daylight.
// Its outside is the yard's (../athletic/patch.py); the two meet at the front door (-40, -45) in the east wall, joined by ../athletic/join.js with no cut.
// Inside: the entrance hall, double height, with the trophy case, the notices, the honours board and an open stair to the viewing balcony; the gymnasium south of it
// (sprung maple with the court's lines, two baskets, climbing ropes, wall bars, the balcony along its north side); the boys' changing room (lockers with names, pegs and
// benches, the showers and their steam, a lost sock) and the boat store (sculls on racks, oars, lacrosse sticks, nets, a rowing machine), both off the gym.
// wing.js walks it (athFloors, ATH_AREAS, athCam), draws its glows (athGlows) and fits the sun to it (athSun); athletic-bake.mjs measures its light (light-athletic.bin);
// athGLSL, ATH_MAT, ATH_FIX, ATH_GLASS are its shaders' parts (light.glsl.js). Nothing here uses rnd(): the wing's own random numbers stay as they were.
let atSeed=1964;const atR=()=>(atSeed=atSeed*16807%2147483647)/2147483647;
const ATX0=-69.65,ATX1=-40.35,ATYS=-65.65,ATYN=-40.35,ATYG=-50.1,ATYQ=-49.9,ATXL=-47,ATXS=-58,                // inner faces; the wall between the gym and the north range; partitions
 ATZG=7.4,ATZR=9.4,ATYR=-57.875,ATZL=6.6,ATZC=3.0,ATZS=3.2,ATZB=3.4,ATYB=-51.9,ATBX0=-56,ATBX1=-41.5,            // gym eaves and ridge, ceilings, the balcony
 ATDY=-45,ATDW=1.8,ATDH=2.4,ATSX0=-46.9,ATSX1=-45.7,ATSY0=-42.4,ATSG=.28,ATSR=.17,ATSN=20,ATSYT=-42.4-19*.28,ATLX1=-45.4,   // front door; the stair and its landing
 ATGD=-43.5,ATCD=-52,ATBD=-59.4,ATCC=[-55,-58.3],ATGLOWS=[],ATSTEAM=[];                                            // doors off the gym: to the hall, the changing room, the store
const atIn=(x,y)=>x>-70.3&&x<-39.7&&y>-66.3&&y<-39.7;
const atTop=y=>ATZG+(ATZR-ATZG)*max(0,1-abs(y-ATYR)/(ATYR-ATYS));                                                  // the gym's ceiling over y
Object.assign(A,{atPenA:[1890,330,156,40],atPenB:[1890,372,156,40],atPenC:[1890,414,156,40],atHouseN:[1890,457,50,58],atHouseC:[1943,457,50,58],atHouseW:[1996,457,50,58],atChalk:[1890,782,156,44],atLost:[1890,828,156,14],atCrew:[1890,516,156,100],atScore:[1890,618,156,60],atChart:[1890,680,156,100],atBoard:[1744,1580,302,200],atHonour:[1744,1782,302,150],atSign:[1744,1934,302,40],...Object.fromEntries([...Array(10)].map((_,i)=>['atN'+i,[1744+(i%5)*60,1976+(i/5|0)*35,60,35]]))});
// a wall's face, one-sided, with holes [from, to, top, bottom]
function atFace(ax,pos,dir,a0,a1,z0,z1,m,holes=[],uv){const T=[...new Set([a0,a1,...holes.flatMap(h=>[h[0],h[1]])])].filter(t=>t>=a0&&t<=a1).sort((p,q)=>p-q),P=(a,b,p,q)=>{if(q>p+.001&&b>a+.001)panel(ax,pos,dir,0,a,b,p,q,m,uv)};
 for(let i=0;i+1<T.length;i++){const a=T[i],b=T[i+1],c=(a+b)/2;let z=z0;for(const [lo,hi] of holes.filter(h=>h[0]<c&&h[1]>c).map(h=>[h[3],h[2]]).sort((p,q)=>p[0]-q[0])){P(a,b,z,lo);z=max(z,hi)}P(a,b,z,z1)}}
// the sides, head and sill of an opening th deep (outwards from the face)
function atReveal(ax,pos,dir,a,b,bot,top,th,m,ms=m){const P=P3(ax,pos,dir);quad(P(a,0,bot),P(a,-th,bot),P(a,-th,top),P(a,0,top),m);quad(P(b,0,bot),P(b,-th,bot),P(b,-th,top),P(b,0,top),m);
 quad(P(a,0,top),P(a,-th,top),P(b,-th,top),P(b,0,top),m);if(bot>.01)quad(P(a,0,bot),P(a,-th,bot),P(b,-th,bot),P(b,0,bot),ms)}
// a window in an outside wall: painted reveal, a tiled sill, the glass near the outer face (its steel bars are drawn by the glass's shader)
function atWin(ax,pos,dir,a,b,bot,top){atReveal(ax,pos,dir,a,b,bot,top,.3,94,57);panel(ax,pos,dir,-.3,a,b,bot,top,37);onWall(ax,pos,dir,0)(-.02,.06,a-.04,b+.04,bot-.04,bot,57);
 const B=onWall(ax,pos,dir,0);B(-.3,-.26,a,b,bot,bot+.05,36,C(3));B(-.3,-.26,a,b,top-.05,top,36,C(3));B(-.3,-.26,a,a+.05,bot,top,36,C(3));B(-.3,-.26,b-.05,b,bot,top,36,C(3))}
// a bar of square section from a to b (not upright)
function atBar(a,b,w,h,m,uv){const d=sub(b,a),s=norm(cross(d,[0,0,1])),c=(p,i,j)=>[p[0]+s[0]*w*i,p[1]+s[1]*w*i,p[2]+h*j],q=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
 for(let k=0;k<4;k++){const [i0,j0]=q[k],[i1,j1]=q[(k+1)%4];quad(c(a,i0,j0),c(a,i1,j1),c(b,i1,j1),c(b,i0,j0),m,uv)}}
const atBox=(x0,y0,x1,y1,z=0)=>BOXES.push([x0,y0,x1,y1,z]);

// ---------- floors and ceilings ----------
pz(0,ATSX0,ATYQ,ATX1,ATYN,90);pz(0,ATX0,ATYS,ATX1,ATYG,93);pz(0,ATXS+.1,ATYQ,ATXL-.1,ATYN,91);pz(0,ATX0,ATYQ,ATXS-.1,ATYN,99);
for(const [c,w] of [[ATGD,1.8],[ATCD,1.2],[ATBD,1.6]])pz(0,c-w/2,ATYG,c+w/2,ATYQ,90);pz(0,ATX1,ATDY-ATDW/2,-40,ATDY+ATDW/2,57);
down(ATZL,ATSX0,ATYQ,ATX1,ATYN,95);down(ATZC,ATXS+.1,ATYQ,ATXL-.1,ATYN,16);down(ATZS,ATX0,ATYQ,ATXS-.1,ATYN,16);
quad([ATX0,ATYS,ATZG],[ATX1,ATYS,ATZG],[ATX1,ATYR,ATZR],[ATX0,ATYR,ATZR],95);quad([ATX0,ATYR,ATZR],[ATX1,ATYR,ATZR],[ATX1,ATYG,ATZG],[ATX0,ATYG,ATZG],95);
for(const x of [ATX0,ATX1])quad([x,ATYS,ATZG],[x,ATYG,ATZG],[x,ATYR,ATZR],[x,ATYR,ATZR],94);

// ---------- the gymnasium's walls: five bays of steel windows to the south, two east and two high in the west wall, the doors and the balcony's opening to the north ----------
{const e=i=>ATX0+i*(ATX1-ATX0)/5,S=[0,1,2,3,4].map(i=>[e(i)+.5,e(i+1)-.5,7.0,2.2]);atFace('y',ATYS,1,ATX0,ATX1,0,ATZG,94,S);for(const [a,b,t,u] of S)atWin('y',ATYS,1,a,b,u,t);
 for(let i=1;i<5;i++)onWall('y',ATYS,1,0)(0,.18,e(i)-.32,e(i)+.32,0,ATZG,94);                                    // the piers between the bays
 const W=[[-64.6,-58.6,7.0,4.2],[-57.2,-51.2,7.0,4.2]],E=W.map(([a,b,t])=>[a,b,t,2.2]);atFace('x',ATX0,1,ATYS,ATYG,0,ATZG,94,W);for(const [a,b,t,u] of W)atWin('x',ATX0,1,a,b,u,t);
 atFace('x',ATX1,-1,ATYS,ATYG,0,ATZG,94,E);for(const [a,b,t,u] of E)atWin('x',ATX1,-1,a,b,u,t);
 const N=[[ATGD-.9,ATGD+.9,ATDH,0],[ATCD-.6,ATCD+.6,2.2,0],[ATBD-.8,ATBD+.8,ATDH,0],[-46.8,-45.5,5.6,ATZB]];atFace('y',ATYG,-1,ATX0,ATX1,0,ATZG,94,N);
 // the same openings from the north range's side, and through the wall between
 atFace('y',ATYQ,1,ATSX0,ATX1,0,ATZL,92,[N[0],N[3]]);atFace('y',ATYQ,1,ATXS+.1,ATXL-.1,0,ATZC,92,[N[1]]);atFace('y',ATYQ,1,ATX0,ATXS-.1,0,ATZS,94,[N[2]]);
 for(const [a,b,t,u] of N){atReveal('y',ATYQ,1,a,b,u,t,.2,u>0?16:13);const B=onWall('y',ATYQ,1,0),G=onWall('y',ATYG,-1,0);if(u>0)continue;
  for(const F of [B,G]){F(0,.04,a-.09,a,0,t+.09,13);F(0,.04,b,b+.09,0,t+.09,13);F(0,.04,a,b,t,t+.09,13)}}}

// ---------- the north range's outside walls and its partitions ----------
{const lobbyE=[[-49.55,-46.4,2.6,.9],[ATDY-ATDW/2,ATDY+ATDW/2,ATDH,0],[-43.6,-40.7,2.6,.9],[-49.55,-40.7,6.2,4.4]];
 atFace('x',ATX1,-1,ATYQ,ATYN,0,ATZL,92,lobbyE);for(const q of [lobbyE[0],lobbyE[2],lobbyE[3]])atWin('x',ATX1,-1,q[0],q[1],q[3],q[2]);
 atReveal('x',ATX1,-1,ATDY-ATDW/2,ATDY+ATDW/2,0,ATDH,.35,13);onWall('x',ATX1,-1,0)(-.02,.05,-49.6,-40.65,2.6,2.68,57);
 atFace('y',ATYN,-1,ATSX0,ATX1,0,ATZL,92);atFace('y',ATYN,-1,ATXS+.1,ATXL-.1,0,ATZC,92,[[-56.4,-48.4,2.8,2.1]]);atWin('y',ATYN,-1,-56.4,-48.4,2.1,2.8);
 atFace('y',ATYN,-1,ATX0,ATXS-.1,0,ATZS,94,[[-60.3,-58.6,2.8,1.2]]);atWin('y',ATYN,-1,-60.3,-58.6,1.2,2.8);
 // the store's big doors to the boat path, shut: oak boards and iron straps, in the west wall
 atFace('x',ATX0,1,ATYQ,ATYN,0,ATZS,94,[[-47.4,-42.8,2.8,0],[-49.5,-47.9,2.95,2.05],[-42.4,-41.4,2.95,2.05]]);atWin('x',ATX0,1,-49.5,-47.9,2.05,2.95);atWin('x',ATX0,1,-42.4,-41.4,2.05,2.95);atReveal('x',ATX0,1,-47.4,-42.8,0,2.8,.12,94);panel('x',ATX0,1,-.12,-47.4,-45.1,0,2.8,60,[0,2.8,2.3,0]);panel('x',ATX0,1,-.12,-45.1,-42.8,0,2.8,60,[0,2.8,2.3,0]);
 onWall('x',ATX0,1,0)(-.12,-.06,-45.13,-45.07,0,2.8,13);
 // partitions: the hall | the changing room | the store
 atFace('x',ATXL+.1,1,ATYQ,ATYN,0,ATZL,92);atFace('x',ATXL-.1,-1,ATYQ,ATYN,0,ATZC,92,[]);atFace('x',ATXS+.1,1,-44.6,ATYN,0,ATZC,92);atFace('x',ATXS+.1,1,ATYQ,-44.6,0,ATZC,92,[],[2,0,2,0]);
 atFace('x',ATXS-.1,-1,ATYQ,ATYN,0,ATZS,94)}

// ---------- the hall: the trophy case, the stair to the balcony, pictures, notices ----------
{const B=onWall('y',ATYN,-1,-43.6);B(0,.5,-2,2,0,.85,13);B(0,.53,-2.03,2.03,.85,.9,13);B(0,.02,-1.98,1.98,.9,2.15,58);for(const z of [1.36,1.76])B(0,.42,-1.98,1.98,z,z+.018,13);
 B(0,.47,-2.03,-1.98,.9,2.15,13);B(0,.47,1.98,2.03,.9,2.15,13);B(0,.49,-2.05,2.05,2.15,2.22,13);for(const t of [-.67,.67])B(.45,.47,t-.012,t+.012,.9,2.15,13);
 panel('y',ATYN,-1,.505,-44.65,-42.55,.52,.7,8,T(A.case_));atBox(-45.7,-40.95,-41.5,ATYN);
 const cup=(x,y,z,s,m,ears)=>{lathe(x,y,[[z,0],[z,.065*s],[z+.02*s,.065*s],[z+.035*s,.025*s],[z+.13*s,.018*s],[z+.15*s,.05*s],[z+.31*s,.105*s],[z+.34*s,.11*s],[z+.34*s,0]],m,null,12);
  if(ears)for(const k of [-1,1]){const p=a=>[x+k*(.1*s+.06*s*sin(a)),y,z+.2*s+.07*s*cos(a)];for(let i=0;i<6;i++)rod(p(i/6*PI),p((i+1)/6*PI),.007*s,m,null,4)}};
 cup(-43.6,-40.62,1.78,1.25,59,1);lathe(-43.6,-40.62,[[1.778,.09],[1.778,.0]],13,null,8);                         // the Regents Cup, on the top shelf
 for(const [x,z,s,m,e] of [[-45.0,1.78,.7,5,1],[-42.2,1.78,.75,59,0],[-41.7,1.78,.55,5,1],[-45.4,1.38,.6,59,1],[-44.4,1.38,.5,5,0],[-42.9,1.38,.65,59,1],[-41.9,1.38,.5,59,0],[-44.9,.92,.8,5,1],[-42.4,.92,.7,59,1]])cup(x,-40.6,z,s,m,e);
 for(const x of [-44.6,-42.6]){const S=onWall('y',ATYN,-1,x);S(.02,.04,-.1,.1,.96,1.2,13);S(.04,.05,-.06,.06,1.02,1.14,5)}                       // two shields on the back of the case
 pic('y',ATYN,-1,-43.6,3.75,2.1,1.39,T(A.sculls),5,.07);
 // the stair: open oak treads on a steel string, a teak rail on steel posts; the landing, and the way through to the balcony
 for(let i=1;i<ATSN;i++){const y1=ATSY0-(i-1)*ATSG,z=i*ATSR;box(ATSX0+.03,y1-ATSG-.02,z-.05,ATSX1,y1,z,13)}
 box(ATSX0,ATYQ,ATZB-.22,ATLX1,ATSYT,ATZB,90);atBar([ATSX1-.03,ATSY0+.15,-.18],[ATSX1-.03,ATSYT+.05,ATZB-.2],.06,.3,36,C(3));atBar([ATSX0+.03,ATSY0+.15,-.18],[ATSX0+.03,ATSYT+.05,ATZB-.2],.06,.3,36,C(3));
 atBar([ATSX1-.03,ATSY0+.05,.95],[ATSX1-.03,ATSYT,ATZB+.95],.07,.05,13);atBar([ATLX1-.03,ATSYT,ATZB+.95],[ATLX1-.03,ATYQ+.04,ATZB+.95],.07,.05,13);
 for(let i=0;i<ATSN;i+=2){const y=ATSY0-i*ATSG-.14,z=i*ATSR;rod([ATSX1-.03,y,z],[ATSX1-.03,y,z+.95],.011,36,C(3),5)}for(let y=ATSYT-.25;y>ATYQ;y-=.3)rod([ATLX1-.03,y,ATZB],[ATLX1-.03,y,ATZB+.95],.011,36,C(3),5);
 // pictures and boards: the honours board over the stair, Eakins's John Biglin by the gym's doors, the notices
 framed('x',ATSX0,1,-45.2,4.75,2.6,1.29,T(A.atHonour),13,.06);pic('y',ATYQ,1,-41.55,4.3,1.3,1.02,T(A.scull2),5,.06);
 framed('y',ATYQ,1,-41.55,1.66,1.56,1.03,T(A.atBoard),13,.045);framed('x',ATSX0,1,-41.35,1.6,1.3,.88,T(A.cork),13,.045);
 panel('y',ATYQ,1,.03,ATGD-.75,ATGD+.75,2.52,2.72,8,T(A.atSign));
 box(-41.7,ATDY-1.0,0,-40.4,ATDY+1.0,.012,10);                                                                       // a mat inside the door
 for(const y of [-42.8,-47.3]){rod([-43.6,y,ATZL],[-43.6,y,5.25],.01,36,C(3),4);ball([-43.6,y,5.05],.21,64,null,0,6,10);lamp([-43.6,y,4.95],.45);ATGLOWS.push([[-43.6,y,5.05],.7,.16,.12,.07])}}

// ---------- the leaves of the front door: teak frames round tall glass, a push bar each side. ../athletic/join.js hangs them; they swing in ----------
const ATHLETIC={door:{x:-40,y:ATDY,half:ATDW/2-.05,top:ATDH},open:1.45,leafN:[],leafS:[],hingeN:[-40.18,ATDY+ATDW/2],hingeS:[-40.18,ATDY-ATDW/2]};
for(const [L,s] of [[ATHLETIC.leafN,1],[ATHLETIC.leafS,-1]]){const keep=G.length,y0=ATDY+s*ATDW/2,y1=ATDY+s*.004,ya=min(y0,y1),yb=max(y0,y1),x0=-40.21,x1=-40.15;
 box(x0,ya,.01,x1,ya+.11,ATDH-.01,13);box(x0,yb-.11,.01,x1,yb,ATDH-.01,13);box(x0,ya,.01,x1,yb,.3,13);box(x0,ya,ATDH-.13,x1,yb,ATDH-.01,13);box(x0,ya,1.0,x1,yb,1.07,13);
 px(x0+.012,-1,ya+.11,yb-.11,.3,ATDH-.13,37);px(x1-.012,1,ya+.11,yb-.11,.3,ATDH-.13,37);
 for(const x of [-40.31,-40.05]){rod([x,ya+.14,1.04],[x,yb-.14,1.04],.017,59,null,6);for(const y of [ya+.16,yb-.16])rod([x,y,1.04],[x<-40.18?x0:x1,y,1.04],.01,59,null,4)}
 L.push(...G.splice(keep))}

// ---------- the gymnasium: the balcony, the baskets, the ropes, the wall bars, the trusses and lamps, benches, the vaulting box, mats, a ball cage ----------
{box(ATBX0,ATYB,3.18,ATBX1,ATYG,ATZB-.01,95);pz(ATZB,ATBX0,ATYB,ATBX1,ATYG,93);box(ATBX0,ATYB-.05,ATZB-.01,ATBX1,ATYB,4.3,35,C(12));box(ATBX0,ATYB-.08,4.3,ATBX1,ATYB+.05,4.36,13);
 for(const x of [ATBX0,ATBX1-.05])box(x,ATYB,ATZB-.01,x+.05,ATYG,4.3,35,C(12));
 for(const x of [-55.7,-50.0,-45.2,-41.8]){box(x-.07,ATYB+.03,0,x+.07,ATYB+.17,3.18,36,C(3));atBox(x-.3,ATYB-.15,x+.3,ATYB+.4)}
 for(const [a,b] of [[-55.6,-47.2],[-44.9,-41.9]]){box(a,ATYG-.42,ATZB+.4,b,ATYG-.08,ATZB+.45,13);for(const x of [a+.1,(a+b)/2,b-.15])box(x,ATYG-.4,ATZB,x+.05,ATYG-.1,ATZB+.4,36,C(3));atBox(a-.1,ATYG-.5,b+.1,ATYG,ATZB)}
 // the baskets: white boards in black frames on steel trusses cantilevered from the end walls (a Warren truss each side, cross-tied, bolted to the pier between the windows),
 // orange rims, cord nets knotted in diamonds
 for(const s of [-1,1]){const xb=ATCC[0]+s*10.6,y=ATCC[1],rc=xb-s*.38,W=s<0?ATX0:ATX1,xa=xb+s*.04,yw=-57.9;box(xb-.03,y-.9,2.75,xb+.03,y+.9,3.8,36,C(6));
  for(const [a,b,z0,z1] of [[-.93,.93,3.76,3.83],[-.93,.93,2.72,2.79],[-.93,-.86,2.72,3.83],[.86,.93,2.72,3.83]])box(xb-.045,y+a,z0,xb+.045,y+b,z1,36,C(3));
  box(xb-.035*s,y-.3,2.95,xb+.0,y+.3,3.4,36,C(7));box(xb-.04*s,y-.26,2.99,xb-.005*s,y+.26,3.36,36,C(14));
  const X=t=>xa+(W-xa)*t,Y=(t,d)=>y+(yw-y)*t+d*.5,N=5,zt=3.7,zb=2.98,B=(a,b)=>atBar(a,b,.07,.07,36,C(3));
  for(const d of [-1,1]){B([X(0),Y(0,d),zt],[X(1),Y(1,d),zt]);B([X(0),Y(0,d),zb],[X(1),Y(1,d),zb]);
   for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;i%2?B([X(a),Y(a,d),zb],[X(b),Y(b,d),zt]):B([X(a),Y(a,d),zt],[X(b),Y(b,d),zb])}
   for(const t of [0,1]){const x=X(t),yy=Y(t,d);box(x-.035,yy-.035,zb-.035,x+.035,yy+.035,zt+.035,36,C(3))}}
  for(const t of [0,.4,.8])for(const z of [zt,zb])B([X(t),Y(t,-1),z],[X(t),Y(t,1),z]);B([X(0),Y(0,-1),zt],[X(.4),Y(.4,1),zt]);B([X(.4),Y(.4,-1),zt],[X(.8),Y(.8,1),zt]);
  box(W-s*.025,yw-.66,zb-.12,W,yw+.66,zt+.12,36,C(3));for(const yy of [yw-.55,yw+.55])for(const z of [zb-.06,zt+.06])ball([W-s*.03,yy,z],.022,59,null,0,3,6);
  for(let i=0;i<14;i++){const a=i/14*2*PI,b=(i+1)/14*2*PI,e=PI/14,p=(t,r,z)=>[rc+r*cos(t),y+r*sin(t),z];rod(p(a,.23,3.05),p(b,.23,3.05),.01,36,C(7),4);
   for(const f of [-e,e]){rod(p(a,.225,3.04),p(a+f,.19,2.85),.006,35,C(14),3);rod(p(a+f,.19,2.85),p(a,.155,2.67),.006,35,C(14),3)}rod(p(a,.155,2.67),p(b,.155,2.67),.006,35,C(14),3)}
  rod([xb,y,3.02],[rc+s*.23,y,3.04],.012,36,C(7),4);for(const d of [-.12,.12])rod([xb-s*.04,y+d,2.98],[rc+s*.2,y+d*.6,3.04],.01,36,C(7),4)}
 // ropes from a beam between two trusses; the last one hooked back to the wall
 box(-57.6,ATYS+.6,7.12,-52.4,ATYS+.8,7.3,36,C(3));for(const [i,x] of [-56.5,-55.5,-54.5,-53.5].entries()){const y=ATYS+.7;if(i<3){rod([x,y,7.12],[x,y,.42],.019,97,null,6);lathe(x,y,[[.4,0],[.4,.032],[.48,.032],[.5,0]],97,null,6)}
  else{rod([x,y,7.12],[x,ATYS+.12,1.65],.019,97,null,6);rod([x,ATYS+.12,1.65],[x+.05,ATYS+.35,.7],.019,97,null,6);box(x-.05,ATYS,1.6,x+.05,ATYS+.12,1.72,36,C(3))}}
 // wall bars along the west wall, under its windows
 for(let i=0;i<=13;i++){const y=-64.4+i*.96;box(ATX0,y-.04,0,ATX0+.16,y+.04,2.72,13);if(i<13)for(let z=.18;z<2.65;z+=.17)rod([ATX0+.1,y+.04,z],[ATX0+.1,y+.92,z],.016,13,null,6)}atBox(ATX0,-64.5,ATX0+.2,-51.8);
 // the roof's steel trusses and the lamps hung from them
 for(const x of [-63.8,-57.9,-52.0,-46.1]){atBar([x,ATYS,7.32],[x,ATYG,7.32],.1,.14,36,C(3));atBar([x,ATYS,ATZG+.05],[x,ATYR,ATZR-.12],.1,.14,36,C(3));atBar([x,ATYR,ATZR-.12],[x,ATYG,ATZG+.05],.1,.14,36,C(3));
  for(let k=1;k<6;k++){const y=ATYS+k*(ATYG-ATYS)/6;box(x-.03,y-.03,7.32,x+.03,y+.03,atTop(y)-.15,36,C(3));if(k<5){const y2=ATYS+(k+1)*(ATYG-ATYS)/6;atBar([x,k<3?y:y2,7.36],[x,k<3?y2:y,atTop(k<3?y2:y)-.15],.05,.05,36,C(3))}}
  for(const y of [-61.6,-54.2]){rod([x,y,7.3],[x,y,6.4],.008,36,C(3),4);lathe(x,y,[[6.08,.38],[6.12,.38],[6.32,.12],[6.42,.05],[6.44,0]],36,C(2),14);lathe(x,y,[[6.09,0],[6.09,.36],[6.11,.37]],36,C(14),14);ball([x,y,6.15],.07,64,null,0,4,8);
   lamp([x,y,5.95],.42);ATGLOWS.push([[x,y,6.08],.85,.13,.10,.06])}}
 // benches
 for(const [a,b,y,d] of [[-50.6,-46.8,ATYS+.12,1],[-62.4,-58.6,ATYS+.12,1],[-51.2,-47.6,ATYG-.12,-1]]){const y0=y,y1=y+d*.3,lo=min(y0,y1),hi=max(y0,y1);box(a,lo,.38,b,hi,.43,13);box(a,lo+.11,.12,b,hi-.11,.17,13);for(const x of [a+.25,b-.3])box(x,lo+.02,0,x+.05,hi-.02,.38,36,C(12));atBox(a-.15,lo-.15,b+.15,hi+.15)}
 // the vaulting box and its springboard, a stack of mats, the ball cage
 {const x=-66.5,y=-63.6;box(x-.66,y-.38,0,x+.66,y+.38,1.08,29);for(let k=0;k<5;k++){const z0=k*.22,w=1.0-k*.05,L=1.5-k*.04;frust(x,y,z0+.006,z0+.205,L,w,L-.01,w-.05,13);
   if(k>0&&k<4)for(const sd of [-1,1])panel('y',y+sd*(w-.025)/2,sd,.008,x-.17,x+.17,z0+.075,z0+.14,29)}
  frust(x,y,1.09,1.19,1.38,.82,1.35,.79,36,C(4));frust(x,y,1.19,1.235,1.35,.79,1.2,.64,36,C(4));for(const sd of [-1,1])box(x-.68,y+sd*.405-.004,1.155,x+.68,y+sd*.405+.004,1.165,36,C(10));
  quad([x+1.3,y-.3,.02],[x+1.3,y+.3,.02],[x+.9,y+.3,.2],[x+.9,y-.3,.2],13);box(x+.9,y-.3,0,x+.95,y+.3,.2,13);atBox(x-.85,y-.6,x+1.35,y+.6)}
 for(let k=0;k<4;k++)box(-68.9+.02*k,-53.4+.03*k,k*.07,-67.1+.02*k,-51.4+.03*k,k*.07+.065,35,C(12));atBox(-69.1,-53.6,-66.9,-51.2);
 {const x=-41.4,y=-64.6;for(const [p,q] of [[[x-.5,y-.45],[x+.5,y-.45]],[[x+.5,y-.45],[x+.5,y+.45]],[[x+.5,y+.45],[x-.5,y+.45]],[[x-.5,y+.45],[x-.5,y-.45]]])for(const z of [.1,.9])rod([p[0],p[1],z],[q[0],q[1],z],.012,36,C(3),4);
  for(const [a,b] of [[-.5,-.45],[.5,-.45],[.5,.45],[-.5,.45]])rod([x+a,y+b,0],[x+a,y+b,.9],.012,36,C(3),4);for(let i=0;i<9;i++){const a=i%3,b=i/3|0;ball([x-.32+a*.32,y-.28+b*.28,.22+(i%2)*.08],.12,35,C(10),0,6,10)}atBox(x-.65,y-.6,x+.65,y+.6)}
 // the clock over the balcony, half past three as everywhere in the school
 dial(-48.3,ATYG-.03,5.95,.32,8,T(A.clock));dial(-48.3,ATYG-.015,5.95,.37,36,C(3))}

// ---------- the changing room: lockers with names, pegs and benches, the showers ----------
{const Lb=onWall('y',ATYN,-1,0);Lb(0,.45,-56.6,-47.6,.12,1.95,98);Lb(0,.43,-56.6,-47.6,0,.12,36,C(3));
 for(let i=0;i<20;i++){const a=-56.6+i*.45,b=a+.45;panel('y',ATYN,-1,.452,a+.012,b-.012,.15,1.92,98,[0,1,1,0]);if(i%2===0)panel('y',ATYN,-1,.456,a+.08,b-.08,1.66,1.74,8,T(A['atN'+(i/2)]))}
 atBox(-56.7,-40.85,-47.5,ATYN);box(-56.4,-41.6,.42,-48.0,-41.15,.46,13);for(const x of [-56.2,-52.2,-48.3])box(x,-41.55,0,x+.06,-41.2,.42,36,C(3));atBox(-56.55,-41.75,-47.85,-41.0);
 // pegs on the east and south walls, a bench under each run, kit hung up and a bag or two
 const run=(ax,pos,dir,a,b)=>{const B=onWall(ax,pos,dir,0);B(0,.04,a,b,1.62,1.74,13);for(let t=a+.15;t<b-.1;t+=.3){const p=P3(ax,pos,dir);rod(p(t,.04,1.7),p(t,.16,1.74),.008,5,null,4)}
  B(0,.4,a,b,.42,.46,13);for(const t of [a+.1,b-.16])B(.05,.38,t,t+.06,0,.42,36,C(3));B(.3,.34,a,b,.1,.13,36,C(3));
  const P=P3(ax,pos,dir);if(ax==='x')atBox(min(pos,pos+dir*.55),a-.1,max(pos,pos+dir*.55),b+.1);else atBox(a-.1,min(pos,pos+dir*.55),b+.1,max(pos,pos+dir*.55));return P};
 const pe=run('x',ATXL-.1,-1,-49.4,-45.0),ps=run('y',ATYQ,1,-54.3,ATCD-.75),ps2=run('y',ATYQ,1,ATCD+.75,-47.4);
 const hang=(P,t,w,h,ci,m=34)=>quad(P(t-w/2,.05,1.7-h),P(t+w/2,.05,1.7-h),P(t+w/2,.08,1.7),P(t-w/2,.08,1.7),m,C(ci));
 hang(pe,-48.6,.5,.62,14);hang(pe,-46.2,.36,.7,12);hang(ps,-53.6,.48,.62,0);hang(ps2,-49.2,.36,.7,14);hang(ps2,-48.0,.5,.6,1);
 box(-47.62,-46.9,.46,-47.2,-46.3,.68,34,C(0));box(-53.2,-49.62,.46,-52.7,-49.3,.66,34,C(13));
 hang(pe,-47.4,.44,.66,7);hang(pe,-45.4,.3,.9,6);hang(ps,-51.4,.46,.64,7);hang(ps2,-50.4,.3,.85,6);                        // more shirts, towels
 box(-50.2,-49.6,.46,-49.4,-49.3,.5,35,C(6));               // a folded towel, a kit bag, another towel
 for(const [x,y] of [[-47.95,-45.6],[-48.05,-45.3],[-51.3,-49.25],[-51.0,-49.35]])box(x-.06,y-.14,0,x+.06,y+.14,.1,29);                                  // boots under the benches
 framed('x',ATXL-.1,-1,-45.2,2.42,1.1,.72,T(A.atBoard),13,.035);                                                                                         // the team sheets again, over the pegs

 // the showers: a tiled bay in the south-west corner behind a low wall, four roses on the west wall, a drain; the steam is wing.js's (athGlows)
 box(-54.56,ATYQ,0,-54.44,-44.6,2.0,92,[2,0,2,0]);atBox(-54.7,ATYQ,-54.3,-44.45);
 for(const y of [-49.1,-47.7,-46.3,-45.1]){rod([ATXS+.1,y,2.05],[ATXS+.4,y,2.05],.016,59,null,6);lathe(ATXS+.42,y,[[1.93,.0],[1.93,.075],[2.0,.03],[2.06,.02]],59,null,10);rod([ATXS+.1,y,1.15],[ATXS+.1,y,2.05],.014,59,null,6);
  for(const d of [-.12,.12])ball([ATXS+.15,y+d,1.15],.03,59,null,0,4,6);ATSTEAM.push([ATXS+.5,y])}
 {const q=[-56.2,-47.4];pz(.003,q[0]-.12,q[1]-.12,q[0]+.12,q[1]+.12,36,C(3))}
 // the lost sock
 at(-50.65,-42.75,.55,()=>{box(0,-.04,0,.17,.04,.05,35,C(14));box(.15,-.045,0,.25,.045,.045,35,C(14));box(.04,-.041,.004,.07,.041,.051,35,C(7));box(-.06,-.038,0,.01,.038,.05,35,C(7))},.002);
 // (its lamps: enamel pendants, the third round's)
}

// ---------- the boat store: sculls on racks, one on trestles, oars, lacrosse sticks, nets, a rowing machine ----------
// a racing shell lying upside down: varnished cedar, its canvas deck underneath
function atShell(x0,x1,y,z,w=.3,dp=.24){const n=20,k=6,P=(i,j)=>{const t=i/n,f=sqrt(sin(PI*min(max(t,.01),.99))),a=j/k*PI;return [x0+(x1-x0)*t,y+cos(a)*w/2*f,z+sin(a)*dp*f]};
 for(let i=0;i<n;i++){for(let j=0;j<k;j++)quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),96);quad(P(i,0),P(i+1,0),P(i+1,k),P(i,k),35,C(5))}box(x0+(x1-x0)*.48,y-.05,z-.18,x0+(x1-x0)*.52,y+.05,z,36,C(3))}
{const arms=(pos,dir,zs)=>{for(const x of [-68.9,-64.8,-61.1]){onWall('y',pos,dir,x)(0,.06,-.05,.05,0,ATZS,36,C(3));for(const z of zs)onWall('y',pos,dir,x)(0,.86,-.03,.03,z-.05,z,36,C(3))}};
 arms(ATYN,-1,[.75,1.55,2.35]);for(const z of [.75,1.55,2.35])atShell(-69.3,-61.1,ATYN-.45,z);atBox(ATX0,-41.3,-60.7,ATYN);
 arms(ATYQ,1,[.9,1.9]);for(const z of [.9,1.9])atShell(-69.3,-61.1,ATYQ+.45,z,.34,.26);atBox(ATX0,ATYQ,-60.7,-48.95);
 for(const x of [-67.2,-62.8]){for(const s of [-1,1]){rod([x-.25,-45.1+s*.35,0],[x,-45.1+s*.1,.9],.025,13,null,5);rod([x+.25,-45.1+s*.35,0],[x,-45.1+s*.1,.9],.025,13,null,5)}box(x-.06,-45.4,.86,x+.06,-44.8,.92,13)}
 atShell(-69.0,-60.8,-45.1,.92,.32,.25);atBox(-69.1,-45.65,-60.7,-44.55);
 // oars on the east wall, blades up: Redwood's navy with a gold band
 for(let i=0;i<6;i++){const y=-49.3+i*.46,x=ATXS-.12-.25,top=[ATXS-.14,y,2.98],bot=[x,y,.03];rod(bot,top,.022,96,null,6);
  const bz=2.46,P=(d,z)=>[ATXS-.14-.01,y+d,z];quad(P(-.1,bz),P(.1,bz),P(.11,2.96),P(-.09,2.96),35,C(0));quad(P(-.1,2.6),P(.1,2.6),P(.1,2.66),P(-.1,2.66),35,C(8));rod([x+.005,y,.03],[x+.02,y,.4],.028,35,C(11),6)}
 atBox(ATXS-.7,-49.6,ATXS-.1,-46.8);
 // lacrosse sticks in a rack, a heap of nets, the kit trunk (the hall's pack), the crew's photograph
 for(let i=0;i<5;i++){const y=-46.2+i*.3,x=ATXS-.42;rod([x,y,.02],[ATXS-.16,y,1.0],.014,13,null,5);const h=[ATXS-.15,y,1.0];for(const [a,b] of [[[0,-.09,0],[0,0,.28]],[[0,.09,0],[0,0,.28]],[[0,-.09,0],[0,.09,0]]])rod([h[0]+a[0],h[1]+a[1],h[2]+a[2]],[h[0]+b[0],h[1]+b[1],h[2]+b[2]],.008,13,null,4);
  quad([h[0]-.01,h[1]-.08,h[2]+.01],[h[0]-.01,h[1]+.08,h[2]+.01],[h[0]-.01,h[1],h[2]+.26],[h[0]-.01,h[1],h[2]+.26],34,C(14))}
 onWall('x',ATXS-.1,-1,0)(0,.12,-46.35,-44.85,.9,.95,13);atBox(ATXS-.6,-46.4,ATXS-.1,-44.7);
 for(let i=0;i<7;i++){const x=-62.3+atR()*.5,y=-49.45+atR()*.3;ball([x,y,.12],[.3,.22,.13],34,C(14),0,4,8)}atBox(-62.75,-49.9,-61.65,-48.95);
 pic('x',ATXS-.1,-1,-43.5,1.95,.84,.6,T(A.team),13,.04);
 // the rowing machine: an oak rail, a sliding seat, a stretcher, a fan wheel and a handle on its chain
 {const y=-47.6;box(-63.3,y-.15,.14,-61.0,y+.15,.2,13);for(const x of [-63.2,-61.15])box(x-.04,y-.25,0,x+.04,y+.25,.14,36,C(3));box(-62.6,y-.17,.2,-62.25,y+.17,.27,35,C(10));
  quad([-61.55,y-.2,.2],[-61.55,y+.2,.2],[-61.35,y+.2,.55],[-61.35,y-.2,.55],13);ball([-60.95,y,.5],[.05,.28,.28],36,C(3),0,6,12);rod([-61.0,y-.33,.15],[-61.0,y-.08,.5],.02,36,C(3),4);
  rod([-61.6,y-.25,.62],[-61.6,y+.25,.62],.018,13,null,6);rod([-61.6,y,.62],[-61.0,y,.5],.004,36,C(3),3);atBox(-63.45,y-.4,-60.6,y+.4)}
 for(const x of [-67.6,-64.6,-61.6]){const y=-45.1;rod([x,y,ATZS],[x,y,2.78],.008,36,C(3),4);lathe(x,y,[[2.5,.3],[2.53,.3],[2.7,.1],[2.78,.04],[2.8,0]],36,C(2),14);lathe(x,y,[[2.51,0],[2.51,.28],[2.53,.29]],36,C(14),14);ball([x,y,2.56],.06,64,null,0,4,8);
  lamp([x,y,2.4],.5);ATGLOWS.push([[x,y,2.5],.9,.16,.11,.06])}}

// ---------- the second round (fix-school-2): more of the life of the place ----------
// a pennant on a wall: felt, its hoist at t0 (to the left as one faces the wall), flying len to the right
function atPen(ax,pos,dir,t0,len,zt,zb,uv,d=.03){const P=P3(ax,pos,dir),s=ax==='y'?(dir<0?1:-1):(dir>0?1:-1),zm=(zt+zb)/2;quad(P(t0,d,zb),P(t0+s*len,d,zm-.06),P(t0+s*len,d,zm+.06),P(t0,d,zt),8,uv);
 onWall(ax,pos,dir,t0)(0,d+.01,-.012,.012,zb-.02,zt+.02,5)}
const ATMOTES=[];
// ---- the boat store ----
{// the coach's office in the north-east corner: a timber partition glazed above a panelled dado, a door ajar; a desk under the window, its lamp lit, the training chart, cups on a shelf
 const OX=-60.7,OY=-42.9,frame=(a,b,ax)=>{const B=ax==='x'?(p,q,z0,z1)=>box(OX-.05,p,z0,OX+.05,q,z1,13):(p,q,z0,z1)=>box(p,OY-.05,z0,q,OY+.05,z1,13);
   B(a,b,0,1.0);B(a,b,2.3,ATZS);B(a,b,1.0,1.06);B(a,b,2.24,2.3);const n=max(1,round((b-a)/.55));for(let i=0;i<=n;i++){const t=a+(b-a)*i/n,w=i%n?.025:.05;B(t-w,t+w,1.06,2.24)}};
 frame(OY,ATYN,'x');frame(OX,-59.25,'y');frame(-58.45,ATXS,'y');box(-59.25,OY-.05,2.3,-58.45,OY+.05,ATZS,13);box(-59.3,OY-.06,0,-59.22,OY+.06,2.3,13);box(-58.48,OY-.06,0,-58.4,OY+.06,2.3,13);
 {const h=[-58.45,OY],a=1.15,c=cos(a),s=sin(a),q=(u,z)=>[h[0]-u*c,h[1]+u*s,z];quad(q(0,0),q(.78,0),q(.78,2.26),q(0,2.26),13);ball([...q(.68,1.0).slice(0,2),1.0],.03,5)}
 atBox(OX-.1,OY-.1,ATXS,ATYN);{const x=-59.5,y=-41.7;rod([x,y,ATZS],[x,y,2.55],.008,36,C(3),4);lathe(x,y,[[2.32,.22],[2.35,.22],[2.5,.07],[2.56,0]],36,C(2),12);ball([x,y,2.36],.05,64,null,0,4,8);lamp([x,y,2.25],.35);ATGLOWS.push([[x,y,2.33],.7,.2,.14,.06])}
 box(-60.4,-41.05,.72,-58.75,-40.42,.77,13);for(const [x,y] of [[-60.35,-41.0],[-58.85,-41.0],[-60.35,-40.47],[-58.85,-40.47]])box(x-.03,y-.03,0,x+.03,y+.03,.72,13);box(-59.2,-41.02,.1,-58.78,-40.45,.72,13);
 for(const [x,y,a] of [[-59.85,-40.78,.2],[-59.55,-40.7,-.1],[-60.05,-40.62,.4]])at(x,y,a,()=>quad([-.1,-.14,0],[.1,-.14,0],[.1,.14,0],[-.1,.14,0],35,C(14)),.775);
 {const x=-60.15,y=-40.62;lathe(x,y,[[.77,.07],[.79,.07],[.79,.02],[1.12,.015],[1.12,0]],5,null,10);lathe(x,y,[[1.04,.13],[1.08,.13],[1.18,.05],[1.2,0]],36,C(2),12);lamp([x,y-.05,1.0],.35);ATGLOWS.push([[x,y-.05,1.02],.5,.22,.16,.07])}
 lathe(-59.0,-40.65,[[.77,.06],[.92,.05],[.94,.06],[.95,0]],59,null,10);                                                           // a mug
 rod([-59.5,-41.4,.0],[-59.5,-41.4,.45],.02,13,null,5);box(-59.75,-41.65,.45,-59.25,-41.15,.5,13);box(-59.75,-41.2,.5,-59.25,-41.15,.95,13);   // the chair
 pic('x',ATXS-.02,-1,-41.75,1.55,.78,.5,T(A.atChart),13,.025);box(ATXS-.28,-42.75,1.9,ATXS-.02,-41.0,1.93,13);
 for(const [y,s] of [[-42.5,.8],[-42.05,1],[-41.55,.7],[-41.2,.9]])lathe(ATXS-.15,y,[[1.93,.05*s],[1.97,.05*s],[2.0,.025*s],[2.1+.1*s,.03*s],[2.18+.14*s,.07*s],[2.2+.14*s,0]],59,null,10);
 // the workbench under the south high window: oak top, a vice, a pegboard of tools, varnish tins, spare seats and a rigger on the shelf
 const WX=ATX0,y0=-49.0,y1=-47.6,B=onWall('x',WX,1,0);B(0,.7,y0,y1,.86,.92,13);B(.05,.65,y0+.05,y1-.05,.2,.24,13);for(const y of [y0+.05,y1-.1])for(const d of [.05,.6])B(d,d+.05,y,y+.05,0,.86,13);
 B(.02,.04,y0,y1,1.0,1.9,35,C(10));B(0,.3,y0,y1,1.93,1.97,13);
 {const x=WX+.55,y=y1-.18;box(x-.08,y-.08,.92,x+.08,y+.08,1.02,36,C(3));box(x-.1,y-.05,1.02,x+.1,y+.05,1.12,36,C(3));box(x-.1,y-.12,1.02,x+.1,y-.05,1.12,36,C(12));rod([x+.12,y-.25,1.07],[x+.12,y+.12,1.07],.01,59,null,4)}
 for(const [y,z,L] of [[-48.85,1.6,.32],[-48.6,1.55,.25],[-48.35,1.62,.36],[-48.1,1.58,.22],[-47.85,1.6,.3]])rod([WX+.06,y,z-L/2],[WX+.06,y,z+L/2],.012,y<-48.5?13:36,y<-48.5?null:C(3),4);
 quad([WX+.05,-48.95,1.2],[WX+.05,-48.6,1.2],[WX+.05,-48.6,1.32],[WX+.05,-48.95,1.42],36,C(9));box(WX+.04,-48.6,1.18,WX+.07,-48.5,1.34,13);         // a saw
 rod([WX+.06,-48.0,1.15],[WX+.06,-48.0,1.42],.012,13,null,4);box(WX+.03,-48.06,1.4,WX+.09,-47.94,1.46,36,C(3));                              // a hammer
 for(const [y,s,c] of [[-48.8,1,1],[-48.55,.8,8],[-48.3,1,0]])lathe(WX+.18,y,[[1.97,.07*s],[2.13,.07*s],[2.14,.05*s],[2.16,0]],36,C(c),10);
 for(const [y,c] of [[-48.75,1],[-48.45,8]])lathe(WX+.5,y,[[.92,.06],[1.04,.06],[1.05,.04],[1.06,0]],36,C(c),10);
 box(WX+.08,-47.95,1.97,WX+.28,-47.65,2.04,35,C(11));
 for(const [a,b] of [[[0,0],[.3,.1]],[[.3,.1],[.3,-.1]],[[.3,-.1],[0,0]]])rod([WX+.25+a[0],-47.75+a[1]*2,.92+.02],[WX+.25+b[0],-47.75+b[1]*2,.94],.008,59,null,4);
 rod([WX+.08,-49.55,.0],[WX+.05,-49.2,1.4],.012,59,null,4);rod([WX+.08,-49.55,0],[WX+.45,-49.55,.9],.012,59,null,4);                            // a rigger leant in the corner
 atBox(WX,y0-.05,WX+.75,y1+.05);
 // lockers along the west wall under the north window, kit bags, the coxes' megaphones on top
 for(let i=0;i<3;i++){const a=-42.75+i*.47;panel('x',WX,1,.452,a+.012,a+.458,.15,1.9,98,[0,1,1,0]);box(WX,a,1.9,WX+.45,a+.47,1.93,36,C(12));box(WX,a,0,WX+.45,a+.47,.15,36,C(3))}
 box(WX+.45,-42.75,0,WX+.452,-41.34,1.93,36,C(12));
 for(const [y,a,c] of [[-42.4,.3,1],[-41.85,-.4,0]]){const x=WX+.22,P=(u,r,z)=>[x+cos(a)*u,y+sin(a)*u,z];lathe(x,y,[[1.93,0],[1.93,.05],[2.3,.11],[2.32,.13],[2.33,0]],36,C(c),12);ATGLOWS.length=ATGLOWS.length}
 box(WX+.5,-42.6,0,WX+1.0,-42.25,.3,34,C(0));box(WX+.55,-41.95,0,WX+1.1,-41.6,.28,34,C(13));box(WX+.55,-41.95,.28,WX+.9,-41.7,.36,34,C(14));
 atBox(WX,-42.8,WX+1.15,-41.3);
 // pennants over the south racks, the 1964 crew's board and a photograph on the east wall
 for(const [x,u] of [[-68.6,A.atPenA],[-65.6,A.atPenB],[-62.6,A.atPenC]])atPen('y',ATYQ,1,x,1.3,2.98,2.42,T(u));
 pic('x',ATXS-.1,-1,-45.5,2.25,.9,.58,T(A.atCrew),13,.035);pic('x',ATXS-.1,-1,-46.55,1.75,.42,.3,T(A.photo),13,.025);
 // dust in the sun from the west windows (wing.js)
 ATMOTES.push([ATX0+.1,-49.5,-47.9,2.1,2.9],[ATX0+.1,-42.4,-41.4,2.1,2.9])}
// ---- the changing room: basins and a mirror on the west wall ----
{const X=ATXS+.1;for(const y of [-43.4,-41.95]){lathe(X+.25,y,[[.68,0],[.7,.18],[.82,.25],[.86,.27],[.87,0]],36,C(14),12);rod([X,y,.75],[X+.1,y,.62],.03,36,C(14),5);rod([X,y+.08,.95],[X+.2,y+.08,.95],.01,59,null,5);rod([X,y-.08,.95],[X+.2,y-.08,.95],.01,59,null,5)}
 panel('x',X,1,.02,-44.0,-41.35,1.15,1.78,36,C(12));for(const [a,b,z0,z1] of [[-44.05,-41.3,1.1,1.15],[-44.05,-41.3,1.78,1.83],[-44.05,-44.0,1.1,1.83],[-41.35,-41.3,1.1,1.83]])box(X,a,z0,X+.035,b,z1,13);
 box(X,-44.0,1.05,X+.12,-41.35,1.08,36,C(14));atBox(X,-44.1,X+.55,-41.3);
 for(const [y,c] of [[-49.3,14],[-48.0,6],[-46.6,14],[-45.4,1]])quad([-54.42,y-.25,2.03],[-54.42,y+.25,2.03],[-54.42,y+.25,1.5],[-54.42,y-.25,1.5],34,C(c));   // towels over the shower wall
 {const x=-48.2,y=-48.9;box(x-.3,y-.25,0,x+.3,y+.25,.62,97);box(x-.32,y-.27,.62,x+.32,y+.27,.66,13);box(x-.2,y-.15,.66,x+.15,y+.12,.74,34,C(14));atBox(x-.4,y-.35,x+.4,y+.35)}   // the laundry hamper
 for(const [x,c] of [[-55.9,0],[-53.2,1],[-50.0,7],[-48.1,14]]){const y=ATYN-.48;quad([x-.17,y,1.05],[x+.17,y,1.05],[x+.17,y,1.62],[x-.17,y,1.62],34,C(c));rod([x-.12,y,1.62],[x+.12,y,1.62],.008,59,null,4)}   // shirts hung on locker doors
 for(const x of [-54.6,-54.3])box(x-.06,ATYN-.4,1.92,x+.06,ATYN-.12,2.02,29);
 box(-52.4,-41.15,.46,-51.7,-40.85,.72,34,C(1));box(-50.3,-41.5,0,-49.6,-41.1,.32,34,C(12));box(-55.2,-41.55,0,-54.5,-41.15,.3,34,C(0));          // kit bags
 for(const [x,y] of [[-53.4,-41.35],[-53.15,-41.3]])ball([x,y,.58],[.15,.1,.1],36,C(10),0,6,10)}                                                    // two rugby balls on the bench

// ---- the gym: banners on the south piers, pennants over the wall bars, the scoreboard, bleachers, a vaulting horse, two balls ----
{for(let i=1;i<5;i++){const x=ATX0+i*(ATX1-ATX0)/5;rod([x-.42,ATYS+.22,6.22],[x+.42,ATYS+.22,6.22],.012,5,null,5);panel('y',ATYS,1,.2,x-.36,x+.36,4.7,6.2,8,T([0,A.atHouseN,A.atHouseC,A.banner,A.atHouseW][i]))}
 [A.atPenA,A.atPenB,A.atPenC,A.atPenA,A.atPenB,A.atPenC].forEach((u,i)=>atPen('x',ATX0,1,-62.9+i*2.0,1.4,3.55,2.92,T(u)));
 {const c=-62.2,z=4.5;box(c-1.32,ATYG-.18,z-.55,c+1.32,ATYG,z+.55,29);panel('y',ATYG,-1,.185,c-1.25,c+1.25,z-.48,z+.48,8,T(A.atScore));
  for(const [u,v] of [[-.62,.12],[-.48,.12],[.48,.12],[.62,.12],[0,-.27]])ATGLOWS.push([[c+u*1.0*1,ATYG-.22,z+v],.3,.09,.045,.01]);rod([c-1.0,ATYG-.05,z+.55],[c-1.0,ATYG-.05,ATZG-.1],.01,36,C(3),4);rod([c+1.0,ATYG-.05,z+.55],[c+1.0,ATYG-.05,ATZG-.1],.01,36,C(3),4)}
 {const y0=-63.8,y1=-52.6;for(let i=0;i<3;i++){const x0=-42.75+i*.8,x1=x0+.8,z=.42+.4*i;box(x0,y0,z-.05,x0+.36,y1,z,13);box(x0+.36,y0,z-.03,x0+.42,y1,z+.38*(i<2),36,C(12));panel('x',x0,-1,0,y0,y1,0,z-.05,13)}
  for(let y=y0+.2;y<y1;y+=1.85){box(-42.75,y,0,-40.35,y+.06,.05,36,C(3));for(let i=0;i<3;i++)box(-42.7+i*.8,y,0,-42.64+i*.8,y+.06,.42+.4*i,36,C(3))}atBox(-42.95,y0-.1,ATX1,y1+.1)}
 // the vaulting horse: a leather body with rounded ends and a darker saddle, two pommels, four splayed steel legs on telescoping stems with rubber feet, a stretcher
 {const x0=-63.4,x1=-61.4,y=-63.2,z=1.2,cx=(x0+x1)/2;rod([x0+.2,y,z],[x1-.2,y,z],.18,36,C(10),14);for(const x of [x0+.2,x1-.2])ball([x,y,z],[.2,.18,.18],36,C(10),0,6,14);rod([cx-.45,y,z+.012],[cx+.45,y,z+.012],.175,36,C(15),14);
  for(const d of [-.22,.22]){const P=(u,h)=>[cx+d+u,y,z+.17+h];rod(P(-.1,0),P(-.1,.12),.018,36,C(4),5);rod(P(-.1,.12),P(.1,.12),.018,36,C(4),5);rod(P(.1,.12),P(.1,0),.018,36,C(4),5)}
  for(const [x,s] of [[x0+.32,-1],[x1-.32,1]]){box(x-.09,y-.09,z-.24,x+.09,y+.09,z-.14,36,C(3));for(const d of [-1,1]){const top=[x,y+d*.06,z-.2],mid=[x+s*.1,y+d*.22,.55],bot=[x+s*.17,y+d*.36,.04];
   rod(top,mid,.032,36,C(12),6);rod(mid,bot,.022,59,null,6);lathe(bot[0],bot[1],[[0,.05],[.045,.05],[.05,0]],29,null,8)}rod([x+s*.08,y-.2,.62],[x+s*.08,y+.2,.62],.016,36,C(12),5)}
  rod([x0+.24,y,.62],[x1-.24,y,.62],.02,36,C(12),5);atBox(x0-.3,y-.55,x1+.3,y+.55)}
 for(const [x,y] of [[-50.6,-60.4],[-46.0,-56.8]])ball([x,y,.12],.12,36,C(7),0,8,12)}

// ---------- the third round (fix-school-2): the changing room filled and cooled, the gym's fittings made to read, age and use ----------
// ---- the changing room ----
{// more lockers on the east wall, north of the pegs; one stands open, a shirt and a towel inside
 const X=ATXL-.1,L=onWall('x',X,-1,0);L(0,.45,-44.7,-41.55,.12,1.95,98);L(0,.43,-44.7,-41.55,0,.12,36,C(3));L(0,.47,-44.72,-41.53,1.95,1.99,36,C(12));
 for(let i=0;i<7;i++){const a=-44.7+i*.45,b=a+.45;if(i===3){panel('x',X,-1,.451,a+.02,b-.02,.16,1.91,35,C(3));panel('x',X,-1,.453,a+.08,b-.08,.9,1.6,34,C(7));panel('x',X,-1,.454,a+.1,b-.22,.5,.95,34,C(14));
   const H=[X-.452,b-.012],th=1.9,v=[-sin(th),-cos(th)],Q=(u,z)=>[H[0]+v[0]*u,H[1]+v[1]*u,z];quad(Q(.426,.15),Q(0,.15),Q(0,1.92),Q(.426,1.92),98,[0,1,1,0]);quad(Q(0,.15),Q(.426,.15),Q(.426,1.92),Q(0,1.92),35,C(12));continue}
  panel('x',X,-1,.452,a+.012,b-.012,.15,1.92,98,[0,1,1,0]);if(i%2)panel('x',X,-1,.456,a+.08,b-.08,1.66,1.74,8,T(A['atN'+((i+5)%10)]))}
 atBox(X-.5,-44.8,X,-41.45);
 for(const [y,s,c] of [[-44.4,1,0],[-43.0,.8,1]])box(X-.42,y-.16*s,1.99,X-.08,y+.16*s,1.99+.22*s,34,C(c));                                               // bags on the lockers
 // the island: a bench down the middle under a hook rail and a slatted shelf, kit hung both sides, bags on top and under
 {const x0=-53.0,x1=-49.4,y=-46.0;box(x0,y-.32,.42,x1,y+.32,.46,13);box(x0+.05,y-.28,.1,x1-.05,y+.28,.13,36,C(3));for(const x of [x0+.15,(x0+x1)/2,x1-.2])box(x,y-.28,0,x+.05,y+.28,.42,36,C(3));
  for(const x of [x0+.04,x1-.09])box(x,y-.035,.46,x+.05,y+.035,2.0,13);box(x0,y-.05,1.72,x1,y+.05,1.8,13);for(let i=0;i<6;i++)box(x0,y-.22+i*.088,1.96,x1,y-.17+i*.088,1.99,13);
  for(let u=x0+.2;u<x1-.1;u+=.3)for(const s of [-1,1])rod([u,y+s*.05,1.76],[u,y+s*.16,1.8],.008,5,null,4);
  const hg=(u,s,w,h,c,m=34)=>panel('y',y,s,.12,u-w/2,u+w/2,1.8-h,1.8,m,C(c));
  hg(-52.6,1,.46,.62,0);hg(-51.7,1,.34,.92,14);hg(-50.8,1,.48,.6,7);hg(-49.9,1,.36,.8,6);hg(-52.3,-1,.36,.86,14);hg(-51.4,-1,.48,.62,1);hg(-50.2,-1,.46,.64,12);hg(-49.75,-1,.3,.95,5);
  box(-52.8,y-.18,1.99,-52.1,y+.15,2.24,34,C(0));box(-51.2,y-.16,1.99,-50.6,y+.18,2.2,34,C(13));box(-50.3,y-.2,1.99,-49.7,y+.1,2.12,34,C(1));
  box(-52.4,y-.3,.13,-51.8,y+.05,.38,34,C(12));for(const [u,v] of [[-50.9,-.2],[-50.7,-.1],[-49.95,.22]])box(u-.06,y+v-.14,0,u+.06,y+v+.14,.1,29);
  box(-51.0,y-.33,.46,-50.55,y+.3,.49,35,C(6));box(-51.0,y-.35,.3,-50.55,y-.32,.49,35,C(6));                                                                   // a towel over the bench
  atBox(x0-.15,y-.47,x1+.15,y+.47)}
 // a towel over the lockers' bench, a bag spilled on the floor, a towel left on the shower floor
 box(-55.2,-41.62,.46,-54.75,-41.13,.49,35,C(14));box(-55.2,-41.65,.2,-54.75,-41.62,.49,35,C(14));
 box(-49.0,-43.9,0,-48.35,-43.5,.28,34,C(0));box(-48.45,-43.75,0,-48.0,-43.35,.03,34,C(7));ball([-48.75,-43.25,.1],.1,35,C(14),0,5,8);atBox(-49.1,-44.0,-48.25,-43.4);
 ball([-55.9,-46.6,.03],[.32,.22,.05],34,C(14),0,4,10);
 // the showers' tiled arch: a return wall from the west wall, a pier at the end of the low wall, an elliptical arch between, green tiles round it
 {const y0=-44.7,y1=-44.5,a=-56.95,b=-54.62,c=(a+b)/2,hw=(b-a)/2,Z=ATZC,U=[3,0,3,0],zA=x=>2.0+.55*sqrt(max(0,1-((x-c)/hw)**2));
  box(ATXS+.1,y0,0,a,y1,Z,92,U);box(b,y0,0,-54.38,y1,Z,92,U);atBox(ATXS+.1,y0-.05,a,y1+.05);atBox(b,y0-.05,-54.3,y1+.05);
  const n=16;for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,p=zA(u),q=zA(v);quad([u,y0,p],[v,y0,q],[v,y0,Z],[u,y0,Z],92,U);quad([v,y1,q],[u,y1,p],[u,y1,Z],[v,y1,Z],92,U);
   quad([u,y1,p],[v,y1,q],[v,y0,q],[u,y0,p],92,U);for(const [yy,s] of [[y0-.004,-1],[y1+.004,1]]){const e=.11;s<0?quad([u,yy,p],[v,yy,q],[v,yy,q+e],[u,yy,p+e],36,C(2)):quad([v,yy,q],[u,yy,p],[u,yy,p+e],[v,yy,q+e],36,C(2))}}
  for(const [yy,s] of [[y0,-1],[y1,1]]){panel('y',yy,s,.004,a-.11,a,0,2.0,36,C(2));panel('y',yy,s,.004,b,b+.11,0,2.0,36,C(2))}}
 // the chalkboard with the team for Saturday, its ledge, chalk and dust
 framed('y',ATYQ,1,-49.35,2.42,1.75,.5,T(A.atChalk),13,.04);onWall('y',ATYQ,1,0)(0,.07,-50.2,-48.5,2.08,2.12,13);for(const [x,l] of [[-49.9,.08],[-49.7,.05],[-48.95,.07]])box(x,ATYQ+.03,2.12,x+l,ATYQ+.045,2.135,35,C(14));
 // team photographs over the new lockers and over the mirror
 pic('x',ATXL-.1,-1,-43.25,2.45,.62,.44,T(A.team),13,.03);pic('x',ATXL-.1,-1,-42.2,2.42,.46,.36,T(A.photo),13,.03);pic('x',ATXS+.1,1,-42.7,2.42,.66,.47,T(A.team),13,.03);
 // enamel pendants: pools of light over the island, the lockers, the basins, the pegs and in the showers (cooler bulbs than the gym's)
 for(const [x,y] of [[-51.2,-46.0],[-52.6,-42.2],[-56.7,-42.7],[-48.4,-47.9],[-56.2,-47.3]]){rod([x,y,ATZC],[x,y,2.66],.007,36,C(3),4);lathe(x,y,[[2.44,.25],[2.47,.25],[2.6,.08],[2.65,.03],[2.67,0]],36,C(6),12);
  lathe(x,y,[[2.445,0],[2.445,.24],[2.47,.245]],36,C(3),12);ball([x,y,2.5],.05,92,[4,0,4,0],0,4,8);lamp([x,y,2.36],.42,[1,.9,.75]);ATGLOWS.push([[x,y,2.48],.6,.12,.115,.10])}}
// ---- the gym, the hall: a mop and bucket, the gymnasts' chalk, a lost-property box ----
{const x=-61.0,y=-50.55;lathe(x,y,[[0,.13],[.3,.16],[.31,.165],[.31,0]],59,null,12);lathe(x,y,[[.25,0],[.25,.15]],35,C(12),12);box(x+.1,y-.08,.28,x+.22,y+.08,.4,36,C(7));
 rod([x-.04,y,.2],[x-.22,ATYG-.04,1.45],.014,13,null,5);for(let i=0;i<9;i++){const a=i/9*2*PI;rod([x-.04,y,.24],[x-.04+.09*cos(a),y+.09*sin(a),.12],.012,35,C(5),3)}atBox(x-.3,y-.25,x+.3,ATYG)}
{const x=-58.3,y=-64.95;lathe(x,y,[[0,.18],[.03,.18],[.04,.03],[.8,.025],[.82,.2],[.95,.24],[.96,0]],36,C(3),12);lathe(x,y,[[.9,0],[.9,.21]],35,C(14),12);atBox(x-.3,y-.3,x+.3,y+.3)}
{const x0=-46.86,x1=-46.3,y0=-41.75,y1=-40.95;box(x0,y0,0,x1,y1,.06,13);for(const [a,b] of [[x0,x0+.03],[x1-.03,x1]])box(a,y0,0,b,y1,.45,13);box(x0,y0,0,x1,y0+.03,.45,13);box(x0,y1-.03,0,x1,y1,.45,13);
 panel('x',x1,1,.002,y0+.06,y1-.06,.3,.39,8,T(A.atLost));box(x0+.05,y0+.05,.06,x1-.05,y1-.05,.32,34,C(0));box(x0+.08,y0+.15,.32,x1-.1,y0+.5,.4,34,C(1));ball([x0+.3,y1-.2,.44],.1,35,C(14),0,5,8);
 box(x0+.1,y1-.3,.4,x0+.38,y1-.2,.47,29);atBox(x0-.04,y0-.1,x1+.1,y1)}

// ---------- walking in it (wing.js): the floors at x, y; where he may stand; where the camera may be ----------
function athFloors(x,y){if(!atIn(x,y))return null;
 if(x>ATSX0-.05&&x<ATSX1+.05&&y<ATSY0+.02&&y>ATSYT)return [clamp(floor((ATSY0-y)/ATSG)+1,0,ATSN-1)*ATSR];
 if(x>ATSX0-.05&&x<ATLX1+.05&&y<=ATSYT&&y>ATYQ-.05)return [ATZB];
 if(y>ATYG-.02&&y<ATYQ+.02&&x>-46.85&&x<-45.45)return [ATZB];
 if(y<ATYG+.02&&y>ATYB-.02&&x>ATBX0-.02&&x<ATBX1+.02)return [0,ATZB];
 return [0]}
const ATH_AREAS=[
 // the hall, east of the stair; north of its foot; the stair; the landing; through to the balcony; the balcony
 [-45.1,ATYQ+.3,ATX1-.3,ATYN-.3,0,0],[ATSX0+.3,ATSY0+.25,-45.0,ATYN-.3,0,0],[ATSX0+.3,ATSYT-.1,ATSX1-.28,ATSY0+.15,0,ATZB],[ATSX0+.3,ATYQ+.3,ATLX1-.3,ATSYT+.1,ATZB,ATZB],
 [-46.5,ATYG-.35,-45.8,ATYQ+.4,ATZB,ATZB],[ATBX0+.3,ATYB+.3,ATBX1-.3,ATYG-.3,ATZB,ATZB],
 // the doors off the gym, the gym, the changing room, the store
 [ATGD-.65,ATYG-.4,ATGD+.65,ATYQ+.4,0,0],[ATCD-.3,ATYG-.4,ATCD+.3,ATYQ+.4,0,0],[ATBD-.5,ATYG-.4,ATBD+.5,ATYQ+.4,0,0],
 [ATX0+.3,ATYS+.3,ATX1-.3,ATYG-.3,0,0],[ATXS+.4,ATYQ+.3,ATXL-.4,ATYN-.3,0,0],[ATX0+.3,ATYQ+.3,ATXS-.4,ATYN-.3,0,0]];
function athCam(x,y,z){if(!atIn(x,y))return null;
 if(x>ATX1-.12)return abs(y-ATDY)<ATDW/2-.12&&z>.3&&z<ATDH-.1;
 if(x<ATX0+.25||y<ATYS+.25||y>ATYN-.25||z<.3)return false;
 if(y<ATYG-.12){if(z>atTop(y)-.3)return false;if(y>ATYB-.15&&x>ATBX0-.15&&x<ATBX1+.15&&z>3.05&&z<3.65)return false;if(y>ATYB-.15&&y<ATYB+.12&&x>ATBX0-.1&&x<ATBX1+.1&&z<4.5&&z>3.3)return false;return true}
 if(y<ATYQ+.12)return abs(x-ATGD)<.75&&z<ATDH-.15||abs(x-ATCD)<.45&&z<2.05||abs(x-ATBD)<.65&&z<ATDH-.15||x>-46.7&&x<-45.6&&z>3.65&&z<5.45;
 if(x>ATXL+.12){if(z>ATZL-.25)return false;if(x<ATSX1+.12&&y<ATSY0+.12&&y>ATSYT&&z<ATSR*((ATSY0-y)/ATSG+1)+.45)return false;if(x<ATLX1+.12&&y<ATSYT+.12&&z>2.95&&z<3.75)return false;
  if(y>-40.98&&x>-45.75&&x<-41.45&&z<2.35)return false;return true}
 if(x>ATXL-.12)return false;if(x>ATXS+.12)return z<ATZC-.2;if(x>ATXS-.12)return false;return z<ATZS-.2}
// furniture from the hall's pack: a tree in the hall, a bust on the trophy case, the kit trunk in the store, a chair by the door (called by wing.js)
function athProps(props){const P=(n,...a)=>props.index[n]?props.put(n,...a):null,solid=(n,x,y,z,h,o={})=>{if(!props.index[n])return null;const k=props.boxes.length,it=props.put(n,x,y,z,h,{...o,solid:true});for(const b of props.boxes.slice(k))BOXES.push([...b,z]);return it};
 solid('plant_tree',-41.0,-49.35,0,.6,{s:.85});P('bust',-43.6,-40.62,2.22,PI,{shadow:false,s:.8});solid('trunk',-58.75,-44.05,0,-PI/2,{s:.85});solid('hall_chair',-41.05,-42.2,0,-PI/2);
 // the third round: Eakins's Max Schmitt by his John Biglin over the gym's doors; Lords and Angelo's on the balcony; Angelo's again over the stair's foot
 P('pic_C-01',-43.85,ATYQ+.004,4.3,0,{s:1.1});P('pic_C-11',-53.5,ATYG-.004,4.72,PI,{s:1.4});P('pic_C-14',-50.6,ATYG-.004,4.72,PI,{s:1.4});P('pic_C-14',ATSX0+.004,-41.4,2.78,PI/2,{s:1.15})}
// glows: the lamps, and steam drifting up over the showers. f(p, size, r, g, b) draws one
function athGlows(eye,t,f){for(const [p,s,r,g,b] of ATGLOWS)if(hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2])<26)f(p,s,r,g,b);
 if(eye[0]>-60&&eye[0]<-45&&eye[1]>-52)for(let i=0;i<28;i++){const q=ATSTEAM[i%4],ph=(t*.07+i*.618)%1,w=sin(PI*ph);f([q[0]+.5*sin(i*2.1+t*.3)+ph*1.1,q[1]+.35*sin(i*1.3+t*.2),1.0+ph*1.8],.5+.8*ph,.065*w,.063*w,.058*w)}}
// the light the bake knows about is lamp() above; its sun: wing.js fits the shadow map to this box while he is in here or looks in at the door
const ATBOX=[[-70.2,-39.8],[-66.2,-39.8],[-.1,11]];

// ---------- the shaders' part (light.glsl.js): athGLSL(0) before grid(), athGLSL(1) after the chapel's; ATH_GLASS for its windows; ATH_MAT in the materials, ATH_FIX after ----------
// grid: its measured light sits in the same 3D texture as the wing's and the chapel's, above them (parts.py stacks light-athletic.bin): DATA.light.athletic
function athGLSL(part){const L=DATA.light,c=L.athletic,f=v=>(+v).toFixed(5),v3=a=>'vec3('+a.map(f).join(',')+')';
 if(part===0)return `
bool inAth(vec3 w){return w.x>-70.3&&w.x<-39.7&&w.y>-66.3&&w.y<-39.7;}
vec3 athTint(vec3 w){return w.x<-47.&&w.x>-58.&&w.y>-50.?vec3(.93,.99,1.07):vec3(1.06,1.,.9);}
float athFz(vec3 w){if(w.z<3.3)return 0.;return w.y>-51.95&&w.y<-49.95&&w.x>-56.05&&w.x<-41.45||w.x<-45.35&&w.x>-46.95&&w.y<-47.7&&w.y>-50.?3.4:0.;}
vec3 athGrid(vec3 q,vec3 p,inout float k){`+(c?`if(!inAth(q))return p;vec3 i=clamp((q-${v3(c.o)})/${v3(c.step)},vec3(.5),${v3(c.n.map(v=>v-.5))});k=${f(c.max/L.max)};return (i+vec3(0.,0.,${f(c.k)}))/${v3(L.n)};`:`return p;`)+`}`;
 return `
vec3 athAir(vec3 e,vec3 w){if(!inAth(e))return vec3(0.);float d=length(w-e);bool cr=e.x<-47.&&e.x>-58.&&e.y>-50.;vec3 c=(cr?vec3(.40,.42,.42):vec3(.52,.40,.25))*(1.-exp(-d*.022))*.34;if(e.y<-50.1||w.y<-50.1)c+=airIn(e,w,vec3(-69.65,-65.65,.05),vec3(-40.35,-50.1,9.4))*.7;
 c+=chMarch(e,w,vec3(-69.65,-65.65,.05),vec3(-40.35,-50.1,9.4),.0055);if(e.x<-47.&&e.x>-58.&&e.y>-50.)c+=airIn(e,w,vec3(-57.9,-49.9,0.),vec3(-54.5,-44.6,3.))*vec3(.86,.9,.94)*1.4;if(e.x<-58.&&e.y>-50.)c+=chMarch(e,w,vec3(-69.65,-49.9,.05),vec3(-58.1,-40.35,3.2),.006);return c;}`}
// its windows: the redwoods outside (a rank of them some way off, hazy), sky over them; reeded glass low in the gym and all through the changing room; steel glazing bars
const ATH_GLASS=`if(k==37&&inAth(w)){vec3 r=-V,o=-N;float t=34./max(dot(r,o),.06);vec3 q=w+r*t;vec2 s=vec2(dot(q.xy,vec2(-o.y,o.x)),q.z);
  vec3 sk=mix(vec3(1.02,.96,.84),vec3(.58,.70,.88),smoothstep(.05,.8,r.z));float tr=trees(vec2(s.x,s.y),6.5,26.,24.,floor(o.x*3.+o.y*7.)+3.);
  vec3 c=mix(sk,mix(vec3(.30,.27,.19),sk,.42)*(.8+.4*vn(s*.25)),tr*.9);if(r.z<0.)c=mix(c,vec3(.36,.37,.22)*(.8+.3*vn(q.xy*.2)),smoothstep(0.,-.12,r.z));
  vec2 g=vec2(dot(w.xy,vec2(-N.y,N.x)),w.z);if(w.y<-50.&&w.z<3.05||w.x>-58.&&w.x<-47.&&w.y>-50.){float rd=.5+.5*sin(g.x*170.);c=w.y>-50.?mix(vec3(.80,.84,.86),vec3(.97,1.,1.02),rd)*(.88+.14*vn(g*2.5)):mix(vec3(.84,.81,.70),vec3(1.,.97,.86),rd)*(.86+.14*vn(g*2.5));}
  vec2 b=abs(fract(g/vec2(.62,.8))-.5);c=mix(c,vec3(.05,.055,.06),smoothstep(.465,.48,max(b.x,b.y)));frag=vec4(grade(c*1.05,w,eye),1.);return;}`;
const ATH_MAT=`
 else if(k==90){vec2 q=w.xy;float g=vn(q*24.)*.5+vn(q*61.)*.5,ch=step(.8,vn(q*90.))+step(.86,vn(q*143.+3.));base=vec3(.66,.61,.52)*(.85+.25*g)*(1.-.18*ch)+vec3(.10,.05,.02)*step(.9,vn(q*77.));vec2 s=abs(fract(q/1.2)-.5);
  base=mix(base,vec3(.55,.42,.20),smoothstep(.494,.498,max(s.x,s.y))*.8);vec2 pa=vec2(-40.4,-45.),pd=vec2(-43.5,-49.9)-pa;float pt=clamp(dot(q-pa,pd)/dot(pd,pd),0.,1.),wp=smoothstep(1.1,.2,length(q-pa-pd*pt))*(.7+.3*fbm(q*2.));
  base*=1.-.1*wp;gloss=.6*(1.-.55*wp);sh=80.;rf=.35*(1.-.6*wp);rr=.03;}
 else if(k==91){vec2 c=floor(w.xy/.15),f=fract(w.xy/.15);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*.15,hc=h(c);base=(hc<.8?vec3(.74,.73,.68)*(.88+.14*hc):hc<.93?vec3(.50,.55,.56):vec3(.22,.33,.30))*(.86+.16*fbm(w.xy*5.));vec2 bd=min(w.xy-vec2(-57.9,-49.9),vec2(-47.1,-40.35)-w.xy);if(min(bd.x,bd.y)<.3&&min(bd.x,bd.y)>.15)base=vec3(.22,.33,.30)*(.9+.15*hc);base*=1.-.16*smoothstep(.55,.8,fbm(w.xy*.8+4.));base=mix(vec3(.30,.30,.28),base,smoothstep(.003,.007,e));
  bool wt=w.x<-54.5&&w.y<-44.6;gloss=wt?.9:.25;sh=wt?90.:40.;rf=wt?.5:.1;rr=.03;}
 else if(k==92&&uv.x>3.5){base=vec3(.9);emit=vec3(1.,.95,.84)*1.4;}
 else if(k==92){bool al2=uv.x>1.5;float az=w.z-athFz(w),tl=uv.x>2.5?9.:al2?2.1:1.6;vec2 c=floor(vec2(al,w.z)/.15),f=fract(vec2(al,w.z)/.15);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*.15;
  if(az<tl){base=al2?vec3(.86,.86,.82):vec3(.80,.76,.62);if(!al2&&az>1.2&&az<1.35)base=vec3(.10,.27,.21);base*=.92+.1*h(c);base=mix(vec3(.55,.53,.48),base,smoothstep(.002,.006,e));base*=1.-.28*smoothstep(.45,0.,az)*(.6+.4*fbm(vec2(al,w.z)*3.))-.14*smoothstep(.55,.8,fbm(vec2(al*.7,w.z*1.3)+9.));gloss=.8;sh=90.;rf=.2;rr=.03;}
  else base=vec3(.78,.78,.66)*(.93+.08*fbm(vec2(al,w.z)*2.));}
 else if(k==93){vec2 q=w.xy;float r=floor(q.y/.075);q.x+=1.9*h(vec2(r,5.));float i=floor(q.x/1.9),t=h(vec2(i,r)),e=min(min(fract(q.y/.075),1.-fract(q.y/.075))*.075,min(fract(q.x/1.9),1.-fract(q.x/1.9))*1.9);
  base=wood(vec2(q.x*.7+t*5.,q.y*2.),vec3(.62,.44,.24))*(.85+.25*t)*(.65+.35*smoothstep(.0005,.002,e));
  if(w.z<.1){vec2 c=w.xy-vec2(-55.,-58.3),a=abs(c);float L=abs(max(a.x-11.8,a.y-6.));L=min(L,max(abs(c.x),a.y-6.));L=min(L,abs(length(c)-1.8));
   vec2 k2=vec2(11.8-a.x,c.y);float key=max(abs(k2.x-2.9)-2.9,abs(k2.y)-1.8);L=min(L,abs(key));L=min(L,abs(length(vec2(k2.x-5.8,k2.y))-1.8)+(k2.x<5.8?.0:0.));
   if(key<0.)base*=vec3(1.08,.70,.52);if(length(c)<1.8)base*=vec3(.55,.62,.95);base=mix(base,vec3(.93,.92,.86),smoothstep(.042,.032,L));}
  float sm=smoothstep(.78,.86,vn(vec2(w.x*1.3,w.y*7.)+vec2(3.,1.)))*smoothstep(.4,.7,vn(w.xy*.7));base*=1.-.32*sm;float wr=0.;for(int i=0;i<3;i++){float dx=w.x-(i==0?-43.5:i==1?-52.:-59.4);wr=max(wr,smoothstep(2.2,.3,length(vec2(dx*.8,(w.y+50.1)*1.1))));}
  base=mix(base,vec3(.50,.42,.30),wr*.35);float ch=smoothstep(1.4,.2,length((w.xy-vec2(-58.3,-64.95))*vec2(1.,1.4)))*smoothstep(.35,.65,vn(w.xy*9.))+smoothstep(.5,.1,abs(w.y+64.95))*smoothstep(1.6,1.2,abs(w.x+55.))*smoothstep(.55,.8,vn(w.xy*11.))*.6;
  base=mix(base,vec3(.86,.85,.80),ch*.55);gloss=.75*(1.-.5*wr-.4*sm)*(1.-ch);sh=90.;rf=.5*(1.-.6*wr)*(1.-ch);rr=.025;}
 else if(k==94){float az=w.z-athFz(w);vec2 g=vec2(al/.225,w.z/.075);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);float e=min(min(f.x,1.-f.x)*.225,min(f.y,1.-f.y)*.075);
  base=az<1.5?vec3(.22,.33,.27):vec3(.84,.81,.70);base*=(.92+.08*h(floor(g)))*(.74+.26*smoothstep(.002,.008,e));base*=1.-.35*smoothstep(.35,.0,az)*smoothstep(.45,.75,fbm(vec2(al*2.,w.z*6.)))-.18*smoothstep(.8,.9,vn(vec2(al*3.,w.z*1.5)))*step(az,1.5);if(abs(az-1.5)<.035)base=vec3(.07,.09,.08);gloss=az<1.5?.5:.1;sh=40.;}
 else if(k==95){float b=fract(w.x/.1);float e=min(b,1.-b)*.1;base=wood(vec2(w.x*3.,w.y*.4),vec3(.54,.38,.21))*(.62+.38*smoothstep(0.,.008,e));gloss=.2;}
 else if(k==96){base=wood(vec2(w.z*4.+w.y*3.,w.x*.15),vec3(.62,.36,.15));gloss=1.1;sh=70.;}
 else if(k==97){float tw=fract(w.z*14.+atan(N.y,N.x)*.32);base=vec3(.58,.48,.30)*(.65+.35*smoothstep(.1,.5,tw)*smoothstep(.9,.5,tw))*(.85+.2*vn(w.xy*40.+w.z*5.));}
 else if(k==98){float u=uv.x,v=uv.y;base=vec3(.30,.42,.35)*(.92+.08*fbm(w.xy*4.+w.z));float lv=(v<.16||v>.84)&&u>.18&&u<.82?.6+.4*smoothstep(.3,.5,abs(fract(v*55.)-.5)*2.):1.;base*=lv;
  base*=.72+.28*smoothstep(0.,.04,min(min(u,1.-u),min(v,1.-v)));if(abs(u-.84)<.035&&abs(v-.55)<.05)base=vec3(.55,.55,.56);gloss=.7;sh=60.;}
 else if(k==99){base=vec3(.47,.46,.43)*(.8+.3*fbm(w.xy*1.7))*(.9+.1*vn(w.xy*50.));gloss=.15;
  if(w.x<-58.&&w.y>-49.95){float wt=smoothstep(.66,.72,fbm(w.xy*.9+vec2(3.1,7.))+.2*smoothstep(-65.,-69.,w.x)-.06);
   vec2 a=vec2(-69.2,-45.1),d=vec2(-59.4,-49.6)-a;float L=length(d);vec2 u=d/L,nn=vec2(-u.y,u.x),r=w.xy-a;float s=dot(r,u),o=dot(r,nn),st=floor(s/.36),sd=mod(st,2.)*2.-1.;
   vec2 f=vec2(s-(st+.5)*.36,o-sd*.11);float fp=step(0.,s)*step(s,L)*smoothstep(1.,.75,length(f/vec2(.13,.05)))*(1.-.6*s/L);
   wt=max(wt,fp*.8);base*=1.-.45*wt;gloss=mix(.15,1.3,wt);sh=mix(9.,90.,wt);rf=.4*wt;rr=.02;}}`;
const ATH_FIX=`if(inAth(w)){fz=athFz(w);hz=w.z-fz;room=8;}`;
