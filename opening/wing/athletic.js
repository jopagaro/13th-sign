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
Object.assign(A,{atBoard:[1744,1580,302,200],atHonour:[1744,1782,302,150],atSign:[1744,1934,302,40],...Object.fromEntries([...Array(10)].map((_,i)=>['atN'+i,[1744+(i%5)*60,1976+(i/5|0)*35,60,35]]))});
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
 atFace('x',ATX0,1,ATYQ,ATYN,0,ATZS,94,[[-47.4,-42.8,2.8,0]]);atReveal('x',ATX0,1,-47.4,-42.8,0,2.8,.12,94);panel('x',ATX0,1,-.12,-47.4,-45.1,0,2.8,60,[0,2.8,2.3,0]);panel('x',ATX0,1,-.12,-45.1,-42.8,0,2.8,60,[0,2.8,2.3,0]);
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
 // the baskets: white boards hung from the trusses, orange rims, cord nets
 for(const s of [-1,1]){const xb=ATCC[0]+s*10.6,y=ATCC[1],rc=xb-s*.38;box(xb-.03,y-.9,2.75,xb+.03,y+.9,3.8,36,C(14));box(xb-.035*s,y-.3,2.95,xb+.0,y+.3,3.4,36,C(7));box(xb-.04*s,y-.26,2.99,xb-.005*s,y+.26,3.36,36,C(14));
  for(let i=0;i<14;i++){const a=i/14*2*PI,b=(i+1)/14*2*PI,p=(t,r,z)=>[rc+r*cos(t),y+r*sin(t),z];rod(p(a,.23,3.05),p(b,.23,3.05),.01,36,C(7),4);rod(p(a,.23,3.04),p(a+.4,.15,2.66),.004,35,C(14),3)}
  rod([xb,y,3.02],[rc+s*.23,y,3.04],.012,36,C(7),4);for(const d of [-.6,.6]){rod([xb,y+d,3.75],[xb,y+d,atTop(y+d)-.1],.02,36,C(3),5);rod([xb,y+d,2.8],[xb+s*2.2,y+d,ATZG-.05],.02,36,C(3),5)}}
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
 {const x=-66.5,y=-63.6;for(let k=0;k<5;k++){const z0=k*.22,w=1.0-k*.05;frust(x,y,z0,z0+.21,1.5-k*.04,w,1.5-k*.05,w-.05,13)}box(x-.72,y-.38,1.1,x+.72,y+.38,1.2,35,C(10));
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
 const pe=run('x',ATXL-.1,-1,-49.4,-41.3),ps=run('y',ATYQ,1,-54.3,ATCD-.75),ps2=run('y',ATYQ,1,ATCD+.75,-47.4);
 const hang=(P,t,w,h,ci,m=34)=>quad(P(t-w/2,.05,1.7-h),P(t+w/2,.05,1.7-h),P(t+w/2,.08,1.7),P(t-w/2,.08,1.7),m,C(ci));
 hang(pe,-48.6,.5,.62,14);hang(pe,-46.2,.36,.7,12);hang(pe,-44.4,.48,.6,1);hang(pe,-42.0,.34,.72,14);hang(ps,-53.6,.48,.62,0);hang(ps2,-49.2,.36,.7,14);hang(ps2,-48.0,.5,.6,1);
 box(-47.62,-46.9,.46,-47.2,-46.3,.68,34,C(0));box(-53.2,-49.62,.46,-52.7,-49.3,.66,34,C(13));
 // the showers: a tiled bay in the south-west corner behind a low wall, four roses on the west wall, a drain; the steam is wing.js's (athGlows)
 box(-54.56,ATYQ,0,-54.44,-44.6,2.0,92,[2,0,2,0]);atBox(-54.7,ATYQ,-54.3,-44.45);
 for(const y of [-49.1,-47.7,-46.3,-45.1]){rod([ATXS+.1,y,2.05],[ATXS+.4,y,2.05],.016,59,null,6);lathe(ATXS+.42,y,[[1.93,.0],[1.93,.075],[2.0,.03],[2.06,.02]],59,null,10);rod([ATXS+.1,y,1.15],[ATXS+.1,y,2.05],.014,59,null,6);
  for(const d of [-.12,.12])ball([ATXS+.15,y+d,1.15],.03,59,null,0,4,6);ATSTEAM.push([ATXS+.5,y])}
 {const q=[-56.2,-47.4];pz(.003,q[0]-.12,q[1]-.12,q[0]+.12,q[1]+.12,36,C(3))}
 // the lost sock
 at(-50.65,-42.75,.55,()=>{box(0,-.04,0,.17,.04,.05,35,C(14));box(.15,-.045,0,.25,.045,.045,35,C(14));box(.04,-.041,.004,.07,.041,.051,35,C(7));box(-.06,-.038,0,.01,.038,.05,35,C(7))},.002);
 for(const x of [-55.0,-51.6,-48.4]){box(x-.25,-45.3,ATZC-.09,x+.25,-44.9,ATZC,64);lamp([x,-45.1,ATZC-.25],.3);ATGLOWS.push([[x,-45.1,ATZC-.12],.55,.10,.08,.05])}}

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
 for(let i=0;i<7;i++){const x=-59.3+atR()*.5,y=-41.9+atR()*.5;ball([x,y,.12],[.3,.22,.13],34,C(14),0,4,8)}atBox(-59.75,-42.35,ATXS-.1,ATYN);
 pic('x',ATXS-.1,-1,-43.5,1.95,.84,.6,T(A.team),13,.04);
 // the rowing machine: an oak rail, a sliding seat, a stretcher, a fan wheel and a handle on its chain
 {const y=-47.6;box(-63.3,y-.15,.14,-61.0,y+.15,.2,13);for(const x of [-63.2,-61.15])box(x-.04,y-.25,0,x+.04,y+.25,.14,36,C(3));box(-62.6,y-.17,.2,-62.25,y+.17,.27,35,C(10));
  quad([-61.55,y-.2,.2],[-61.55,y+.2,.2],[-61.35,y+.2,.55],[-61.35,y-.2,.55],13);ball([-60.95,y,.5],[.05,.28,.28],36,C(3),0,6,12);rod([-61.0,y-.33,.15],[-61.0,y-.08,.5],.02,36,C(3),4);
  rod([-61.6,y-.25,.62],[-61.6,y+.25,.62],.018,13,null,6);rod([-61.6,y,.62],[-61.0,y,.5],.004,36,C(3),3);atBox(-63.45,y-.4,-60.6,y+.4)}
 for(const x of [-66.6,-62.0]){box(x-.25,-45.3,ATZS-.09,x+.25,-44.9,ATZS,64);lamp([x,-45.1,ATZS-.25],.3);ATGLOWS.push([[x,-45.1,ATZS-.12],.55,.10,.08,.05])}}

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
 solid('plant_tree',-41.0,-49.35,0,.6,{s:.85});P('bust',-43.6,-40.62,2.22,PI,{shadow:false,s:.8});solid('trunk',-58.75,-43.5,0,-PI/2,{s:.9});solid('hall_chair',-41.05,-42.2,0,-PI/2)}
// glows: the lamps, and steam drifting up over the showers. f(p, size, r, g, b) draws one
function athGlows(eye,t,f){for(const [p,s,r,g,b] of ATGLOWS)if(hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2])<26)f(p,s,r,g,b);
 if(eye[0]>-60&&eye[0]<-45&&eye[1]>-52)for(let i=0;i<28;i++){const q=ATSTEAM[i%4],ph=(t*.07+i*.618)%1,w=sin(PI*ph);f([q[0]+.5*sin(i*2.1+t*.3)+ph*1.1,q[1]+.35*sin(i*1.3+t*.2),1.2+ph*1.7],.45+.7*ph,.030*w,.030*w,.028*w)}}
// the light the bake knows about is lamp() above; its sun: wing.js fits the shadow map to this box while he is in here or looks in at the door
const ATBOX=[[-70.2,-39.8],[-66.2,-39.8],[-.1,11]];

// ---------- the shaders' part (light.glsl.js): athGLSL(0) before grid(), athGLSL(1) after the chapel's; ATH_GLASS for its windows; ATH_MAT in the materials, ATH_FIX after ----------
// grid: its measured light sits in the same 3D texture as the wing's and the chapel's, above them (parts.py stacks light-athletic.bin): DATA.light.athletic
function athGLSL(part){const L=DATA.light,c=L.athletic,f=v=>(+v).toFixed(5),v3=a=>'vec3('+a.map(f).join(',')+')';
 if(part===0)return `
bool inAth(vec3 w){return w.x>-70.3&&w.x<-39.7&&w.y>-66.3&&w.y<-39.7;}
float athFz(vec3 w){if(w.z<3.3)return 0.;return w.y>-51.95&&w.y<-49.95&&w.x>-56.05&&w.x<-41.45||w.x<-45.35&&w.x>-46.95&&w.y<-47.7&&w.y>-50.?3.4:0.;}
vec3 athGrid(vec3 q,vec3 p,inout float k){`+(c?`if(!inAth(q))return p;vec3 i=clamp((q-${v3(c.o)})/${v3(c.step)},vec3(.5),${v3(c.n.map(v=>v-.5))});k=${f(c.max/L.max)};return (i+vec3(0.,0.,${f(c.k)}))/${v3(L.n)};`:`return p;`)+`}`;
 return `
vec3 athAir(vec3 e,vec3 w){if(!inAth(e))return vec3(0.);float d=length(w-e);vec3 c=vec3(.52,.40,.25)*(1.-exp(-d*.022))*.34;if(e.y<-50.1||w.y<-50.1)c+=airIn(e,w,vec3(-69.65,-65.65,.05),vec3(-40.35,-50.1,9.4))*.7;return c;}`}
// its windows: the redwoods outside (a rank of them some way off, hazy), sky over them; reeded glass low in the gym and all through the changing room; steel glazing bars
const ATH_GLASS=`if(k==37&&inAth(w)){vec3 r=-V,o=-N;float t=34./max(dot(r,o),.06);vec3 q=w+r*t;vec2 s=vec2(dot(q.xy,vec2(-o.y,o.x)),q.z);
  vec3 sk=mix(vec3(1.02,.96,.84),vec3(.58,.70,.88),smoothstep(.05,.8,r.z));float tr=trees(vec2(s.x,s.y),6.5,26.,24.,floor(o.x*3.+o.y*7.)+3.);
  vec3 c=mix(sk,mix(vec3(.30,.27,.19),sk,.42)*(.8+.4*vn(s*.25)),tr*.9);if(r.z<0.)c=mix(c,vec3(.36,.37,.22)*(.8+.3*vn(q.xy*.2)),smoothstep(0.,-.12,r.z));
  vec2 g=vec2(dot(w.xy,vec2(-N.y,N.x)),w.z);if(w.y<-50.&&w.z<3.05||w.x>-58.&&w.x<-47.&&w.y>-50.){float rd=.5+.5*sin(g.x*170.);c=mix(vec3(.84,.81,.70),vec3(1.,.97,.86),rd)*(.86+.14*vn(g*2.5));}
  vec2 b=abs(fract(g/vec2(.62,.8))-.5);c=mix(c,vec3(.05,.055,.06),smoothstep(.465,.48,max(b.x,b.y)));frag=vec4(grade(c*1.05,w,eye),1.);return;}`;
const ATH_MAT=`
 else if(k==90){vec2 q=w.xy;float g=vn(q*24.)*.5+vn(q*61.)*.5,ch=step(.8,vn(q*90.))+step(.86,vn(q*143.+3.));base=vec3(.66,.61,.52)*(.85+.25*g)*(1.-.18*ch)+vec3(.10,.05,.02)*step(.9,vn(q*77.));vec2 s=abs(fract(q/1.2)-.5);
  base=mix(base,vec3(.55,.42,.20),smoothstep(.494,.498,max(s.x,s.y))*.8);gloss=.6;sh=80.;rf=.35;rr=.03;}
 else if(k==91){vec2 c=floor(w.xy/.15),f=fract(w.xy/.15);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*.15;base=vec3(.44,.14,.08)*(.8+.3*h(c))*(.85+.2*fbm(w.xy*5.));base=mix(vec3(.26,.24,.21),base,smoothstep(.003,.007,e));
  bool wt=w.x<-54.5&&w.y<-44.6;gloss=wt?.9:.25;sh=wt?90.:40.;rf=wt?.5:.1;rr=.03;}
 else if(k==92){bool al2=uv.x>1.5;float az=w.z-athFz(w),tl=al2?2.1:1.6;vec2 c=floor(vec2(al,w.z)/.15),f=fract(vec2(al,w.z)/.15);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*.15;
  if(az<tl){base=al2?vec3(.86,.86,.82):vec3(.80,.76,.62);if(!al2&&az>1.2&&az<1.35)base=vec3(.10,.27,.21);base*=.92+.1*h(c);base=mix(vec3(.55,.53,.48),base,smoothstep(.002,.006,e));gloss=.8;sh=90.;rf=.2;rr=.03;}
  else base=vec3(.78,.78,.66)*(.93+.08*fbm(vec2(al,w.z)*2.));}
 else if(k==93){vec2 q=w.xy;float r=floor(q.y/.075);q.x+=1.9*h(vec2(r,5.));float i=floor(q.x/1.9),t=h(vec2(i,r)),e=min(min(fract(q.y/.075),1.-fract(q.y/.075))*.075,min(fract(q.x/1.9),1.-fract(q.x/1.9))*1.9);
  base=wood(vec2(q.x*.7+t*5.,q.y*2.),vec3(.62,.44,.24))*(.85+.25*t)*(.65+.35*smoothstep(.0005,.002,e));
  if(w.z<.1){vec2 c=w.xy-vec2(-55.,-58.3),a=abs(c);float L=abs(max(a.x-11.8,a.y-6.));L=min(L,max(abs(c.x),a.y-6.));L=min(L,abs(length(c)-1.8));
   vec2 k2=vec2(11.8-a.x,c.y);float key=max(abs(k2.x-2.9)-2.9,abs(k2.y)-1.8);L=min(L,abs(key));L=min(L,abs(length(vec2(k2.x-5.8,k2.y))-1.8)+(k2.x<5.8?.0:0.));
   if(key<0.)base*=vec3(1.08,.70,.52);base=mix(base,vec3(.80,.78,.70),smoothstep(.03,.022,L));}
  gloss=.75;sh=90.;rf=.5;rr=.025;}
 else if(k==94){float az=w.z-athFz(w);vec2 g=vec2(al/.225,w.z/.075);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);float e=min(min(f.x,1.-f.x)*.225,min(f.y,1.-f.y)*.075);
  base=az<1.5?vec3(.22,.33,.27):vec3(.84,.81,.70);base*=(.92+.08*h(floor(g)))*(.74+.26*smoothstep(.002,.008,e));if(abs(az-1.5)<.035)base=vec3(.07,.09,.08);gloss=az<1.5?.5:.1;sh=40.;}
 else if(k==95){float b=fract(w.x/.1);float e=min(b,1.-b)*.1;base=wood(vec2(w.x*3.,w.y*.4),vec3(.54,.38,.21))*(.62+.38*smoothstep(0.,.008,e));gloss=.2;}
 else if(k==96){base=wood(vec2(w.z*4.+w.y*3.,w.x*.15),vec3(.62,.36,.15));gloss=1.1;sh=70.;}
 else if(k==97){float tw=fract(w.z*14.+atan(N.y,N.x)*.32);base=vec3(.58,.48,.30)*(.65+.35*smoothstep(.1,.5,tw)*smoothstep(.9,.5,tw))*(.85+.2*vn(w.xy*40.+w.z*5.));}
 else if(k==98){float u=uv.x,v=uv.y;base=vec3(.30,.42,.35)*(.92+.08*fbm(w.xy*4.+w.z));float lv=(v<.16||v>.84)&&u>.18&&u<.82?.6+.4*smoothstep(.3,.5,abs(fract(v*55.)-.5)*2.):1.;base*=lv;
  base*=.72+.28*smoothstep(0.,.04,min(min(u,1.-u),min(v,1.-v)));if(abs(u-.84)<.035&&abs(v-.55)<.05)base=vec3(.55,.55,.56);gloss=.7;sh=60.;}
 else if(k==99){base=vec3(.47,.46,.43)*(.8+.3*fbm(w.xy*1.7))*(.9+.1*vn(w.xy*50.));gloss=.15;}`;
const ATH_FIX=`if(inAth(w)){fz=athFz(w);hz=w.z-fz;room=8;}`;
