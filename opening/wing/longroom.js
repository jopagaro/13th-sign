// ---------- the Long Room (fix-school-2) ----------
// The north range's upper floor (../../docs/CAMPUS.md: x -22..8.8, y 20..30.5, over the cloister and the Dean's row): the old dining hall, now the room for exams, prep
// and prize-giving. Its floor is level with the chapel's organ loft (z 4.9), and a door in the loft's west wall (x 8.8, y 27.2) opens on its dais. Seven mullioned
// windows to the quad on the south side (the quad's own, courtyard/scene.js: x -19.8 .. 6.6 every 4.4, z 6.3..8.7, four lights and a transom), two to the Kitchen
// Court on the north, an oriel over the dais, a pointed window in the west gable that lets the afternoon sun down the room. An open roof of arch-braced collar
// trusses. At the west end the screens passage under the minstrels' gallery, and the stair down to the cloister's west door (-20.6, 23.6), joined to the quad
// as the chapel's door is (../chapel/join.js, ../chapel/patch.py). Inside: refectory tables laid for an exam, the high table, the prize-giving lectern, a great
// stone fireplace, honours boards, oars, cups in glass cases, the school's portraits. Its light is measured by longroom-bake.mjs (light-longroom.bin, stacked by
// parts.py); the shaders (chapel.js chapelGLSL) give it its glass, its air and its sun. Built into the wing's scene like the chapel; walked by chFloors/chCam.
const LRX0=-21.6,LRX1=8.8,LRY0=20.55,LRY1=30.1,LRYM=(LRY0+LRY1)/2,LRZ=4.9,LRZP=11.0,LRZR=15.4,LRSX=-17.2,LRGZ=8.25,LRGU=8.0,LRDX=5.15,LRDZ=5.2,
 LRWX=[-19.8,-15.4,-11,-6.6,-2.2,2.2,6.6],LRNWX=[-15.4,-2.2],LRWS=6.3,LRWH=8.7,LRWW=2.1,LRSPL=1.5,LRTRX=[-17.6,-13.2,-8.8,-4.4,0,4.4],
 LRSR=.175,LRSG=.27,LRSY0=24.75,LRSY1=28.26,LRSF1=[-21.45,-20.35],LRSF2=[-20.15,-19.05],LRSZ1=2.45,LRHX=-20.6,LRHW=1.4,LRHZS=1.7,LRHY=23.6,LRHYI=24.0,
 LRFX=-8.8,LROX=6.4,LROW=2.6,LROY=31.9,LROZS=7.9,LRDOOR=[26.7,27.7],LRDZT=7.35,LRFLAMES=[];
const lrRoof=y=>LRZP+(LRZR-LRZP)*clamp(1-abs(y-LRYM)/(LRYM-LRY0),0,1);
const lrIn=(x,y)=>x>LRX0-.5&&x<LRX1+.05&&y>LRY0-.6&&y<LROY+.5;
// a timber of section 2a x 2b between two points: a along n1, b along n2 (both at right angles to it); its four long faces
function lrBar(p,q,n1,n2,m){const C=(s,t,o)=>[o[0]+s*n1[0]+t*n2[0],o[1]+s*n1[1]+t*n2[1],o[2]+s*n1[2]+t*n2[2]];for(const [a,b] of [[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]],[[-1,1],[1,1]]])quad(C(...a,p),C(...b,p),C(...b,q),C(...a,q),m)}
// in the plane x = const: a timber from (y0, z0) to (y1, z1), w across (x), h deep
function lrBarX(x,y0,z0,y1,z1,w,h,m){const l=hypot(y1-y0,z1-z0)||1;lrBar([x,y0,z0],[x,y1,z1],[w/2,0,0],[0,-(z1-z0)/l*h/2,(y1-y0)/l*h/2],m)}

// ---------- the walls ----------
// a window in the long walls: glass at the outer face, the stone splayed inwards so the low sun gets in, mullions and a transom as the quad sees them
const lrHole=(c,zs=LRWS,zh=LRWH,H=LRSPL,zp=.22)=>[c-H,c+H,[[zs-zp,zh+zp*1.27]]];
function lrWin(y,dir,c,zs=LRWS,zh=LRWH,w=LRWW,n=4,th=.47,H=LRSPL,zp=.22){const h=w/2,P=(t,d,z)=>[t,y+dir*d,z],zi0=zs-zp,zi1=zh+zp*1.27,g=th-.06;
 quad(P(c-H,0,zi0),P(c-h,g,zs),P(c-h,g,zh),P(c-H,0,zi1),57);quad(P(c+h,g,zs),P(c+H,0,zi0),P(c+H,0,zi1),P(c+h,g,zh),57);
 quad(P(c-H,0,zi0),P(c+H,0,zi0),P(c+h,g,zs),P(c-h,g,zs),57);quad(P(c-h,g,zh),P(c+h,g,zh),P(c+H,0,zi1),P(c-H,0,zi1),57);
 const p=y+dir*g;panel('y',p,-dir,.01,c-h,c+h,zs,zh,37,[0,zh-zs,w,0]);const B=onWall('y',p,-dir,c);
 for(let i=1;i<n;i++){const t=-h+w*i/n;B(0,.16,t-.045,t+.045,zs,zh,57)}const zt=zs+(zh-zs)*.62;B(0,.16,-h,h,zt-.045,zt+.045,57);
 // a moulded label round the splay, and the sill as a ledge
 const L=onWall('y',y,dir,c);L(0,.06,-H-.12,-H,zi0-.05,zi1+.12,57);L(0,.06,H,H+.12,zi0-.05,zi1+.12,57);L(0,.06,-H-.12,H+.12,zi1,zi1+.12,57);L(0,.12,-H-.15,H+.15,zi0-.1,zi0,57)}
// the long walls: ashlar to the wall plate with holes for the splays; oak panelling below
{const hole=c=>lrHole(c);
 wallH('y',LRY0,1,LRX0,LRX1,LRZ,LRZP,LRWX.map(hole),50);for(const c of LRWX)lrWin(LRY0,-1,c);
 // the north wall: its two windows, the oriel's arch over the dais; under the passage the stair hall's wall goes down to the ground, with the landing's window
 wallH('y',LRY1,-1,LRX0,LRX1,LRZ,LRZP,[[-20.25-.7,-20.25+.7,[[LRZ,5.9+.22*1.27]]],...LRNWX.map(hole),[LROX-LROW/2,LROX+LROW/2,[[LRDZ,LRZP]]]],50);for(const c of LRNWX)lrWin(LRY1,1,c);
 archWall('y',LRY1,-1,LROX,LROW,LROZS,LRZP,.4,50,57);archRing('y',LRY1,-1,LROX,LROW,LRDZ,LROZS,.18,.07,57);
 wallH('y',LRY1,-1,LRX0,LRSX,0,LRZ,[lrHole(-20.25,3.3,5.9,.7)],50);lrWin(LRY1,1,-20.25,3.3,5.9,1.1,2,.47,.7);
 // the west gable: over the gallery a pointed window to the afternoon; the east wall, which is the chapel's: the loft's door
 const gw=1.7,gz=12.6;wallH('x',LRX0,1,LRY0,LRY1,0,LRZP,[],50);wallH('x',LRX1,-1,LRY0,LRY1,LRZ,LRZP,[[LRDOOR[0],LRDOOR[1],[[LRZ,LRDZT]]]],50);
 for(const [x,d] of [[LRX0,1],[LRX1,-1]]){const n=24;for(let i=0;i<n;i++){const a=LRY0+(LRY1-LRY0)*i/n,b=LRY0+(LRY1-LRY0)*(i+1)/n;
   if(x<0&&a<LRYM+gw/2&&b>LRYM-gw/2){const lo=LRYM-gw/2,hi=LRYM+gw/2;if(a<lo)quad([x,a,LRZP],[x,lo,LRZP],[x,lo,lrRoof(lo)],[x,a,lrRoof(a)],50);if(b>hi)quad([x,hi,LRZP],[x,b,LRZP],[x,b,lrRoof(b)],[x,hi,lrRoof(hi)],50);quad([x,max(a,lo),LRZP],[x,min(b,hi),LRZP],[x,min(b,hi),11.4],[x,max(a,lo),11.4],50);continue}
   quad([x,a,LRZP],[x,b,LRZP],[x,b,lrRoof(b)],[x,a,lrRoof(a)],50)}}
 {const P=P3('x',LRX0,1),zs=gz,top=zs+rise(gw),zt=lrRoof(LRYM-gw/2)-.01;archWall('x',LRX0,1,LRYM,gw,zs,zt,.4,50,57);for(const [a,b] of [[LRYM-gw/2,LRYM],[LRYM,LRYM+gw/2]])quad([LRX0,a,zt],[LRX0,b,zt],[LRX0,b,lrRoof(b)],[LRX0,a,lrRoof(a)],50);for(const s of [-1,1])quad(P(LRYM+s*gw/2,0,11.4),P(LRYM+s*gw/2,-.4,11.4),P(LRYM+s*gw/2,-.4,zs),P(LRYM+s*gw/2,0,zs),57);
  quad(P(LRYM-gw/2,0,11.4),P(LRYM+gw/2,0,11.4),P(LRYM+gw/2,-.4,11.4),P(LRYM-gw/2,-.4,11.4),57);panel('x',LRX0-.36,1,0,LRYM-gw/2,LRYM+gw/2,11.4,top,37,[0,top-11.4,gw,0]);
  archRing('x',LRX0,1,LRYM,gw,11.3,zs,.16,.08,57);onWall('x',LRX0,1,LRYM)(0,.14,-gw/2-.15,gw/2+.15,11.2,11.32,57);const B=onWall('x',LRX0-.36,1,LRYM);B(0,.12,-.04,.04,11.4,zs+rise(gw)*.7,57);B(0,.12,-gw/2,gw/2,12.15,12.23,57)}
 // the door from the chapel's loft: a moulded stone architrave, a sill a step up from both floors, its leaf a thing of its own (CHAPEL.lr.inner, ../chapel/join.js)
 {const c=(LRDOOR[0]+LRDOOR[1])/2,w=LRDOOR[1]-LRDOOR[0];
  for(const [y,d] of [[LRDOOR[0],1],[LRDOOR[1],-1]])py(y,d,LRX1,9.2,LRZ,LRDZT,57);pz(LRDZT,LRX1,LRDOOR[0],9.2,LRDOOR[1],57);box(LRX1-.02,LRDOOR[0],LRZ,9.26,LRDOOR[1],5.05,57);
  for(const [x,d] of [[LRX1,-1],[9.2,1]]){const B=onWall('x',x,d,c);B(0,.08,-w/2-.18,-w/2,LRZ,LRDZT+.18,57);B(0,.08,w/2,w/2+.18,LRZ,LRDZT+.18,57);B(0,.08,-w/2-.18,w/2+.18,LRDZT,LRDZT+.18,57);B(0,.12,-w/2-.26,w/2+.26,LRDZT+.18,LRDZT+.26,57)}}
 // the wall plate: moulded oak with gilt cresting, and the string under the windows
 for(const [y,d] of [[LRY0,1],[LRY1,-1]]){const B=onWall('y',y,d,0);B(0,.3,LRX0,LRX1,LRZP-.32,LRZP-.02,13);B(0,.22,LRX0,LRX1,LRZP-.46,LRZP-.32,13);B(0,.36,LRX0,LRX1,LRZP-.02,LRZP+.06,13);for(let t=LRX0+.1;t<LRX1-.1;t+=.3)B(.26,.34,t,t+.12,LRZP+.06,LRZP+.2,83)}}

// ---------- the panelling: oak to the sills all round the hall, linenfold on the dais; a rail with a gilt fillet ----------
{const zt=LRZ+2.25,run=(y,d,a0,a1,top)=>{chPanel('y',y,d,.03,a0,a1,LRZ+.12,top);const B=onWall('y',y,d,0);B(0,.06,a0,a1,LRZ,LRZ+.14,13);B(0,.07,a0,a1,top,top+.06,13);B(.07,.075,a0,a1,top+.02,top+.04,83)};
 const W=c=>[c-LRSPL-.12,c+LRSPL+.12,1];
 for(const [y,d,O] of [[LRY0,1,LRWX.filter(c=>c>LRSX).map(W)],[LRY1,-1,[W(-15.4),[LRFX-1.9,LRFX+1.9,0],W(-2.2),[LROX-LROW/2-.18,LROX+LROW/2+.18,0]]]]){let t=LRSX+.13;
  for(const [a,b,u] of O){if(a>t+.05)run(y,d,t,a,zt);if(u)run(y,d,a+.12,b-.12,LRWS-.34);t=b}if(LRX1>t+.05)run(y,d,t,LRX1,zt)}
 for(const [x,d,a0,a1] of [[LRX1,-1,LRY0,LRDOOR[0]-.2],[LRX1,-1,LRDOOR[1]+.2,LRY1]]){chPanel('x',x,d,.03,a0,a1,LRDZ+.12,zt);const B=onWall('x',x,d,0);B(0,.06,a0,a1,LRDZ,LRDZ+.14,13);B(0,.07,a0,a1,zt,zt+.06,13)}}

// ---------- the floors: oak boards in the hall, stone in the passage, the dais up a step, the oriel ----------
{const s=(x0,y0,x1,y1,z,m)=>{pz(z,x0,y0,x1,y1,m);box(x0,y0,z-.3,x1,y1,z-.02,57)};
 s(LRSX,LRY0,LRDX-.3,LRY1,LRZ,61);s(LRDX-.3,LRY0,LRDX,LRY1,5.05,61);s(LRDX,LRY0,LRX1,LRY1,LRDZ,61);px(LRDX-.3,-1,LRY0,LRY1,LRZ,5.05,13);px(LRDX,-1,LRY0,LRY1,5.05,LRDZ,13);
 s(LROX-LROW/2,LRY1,LROX+LROW/2,LROY,LRDZ,61);
 // the passage over the stair hall: flags round the stairwell
 s(LRX0,LRY0,LRSX,LRSY0,LRZ,55);s(LRSF2[1],LRSY0,LRSX,LRY1,LRZ,55);
 // a red runner down the middle to the dais
 pz(LRZ+.014,LRSX+.6,LRYM-.7,LRDX-.5,LRYM+.7,79,[0,0,(LRDX-.5-LRSX-.6),1]);for(const [y,d] of [[LRYM-.7,-1],[LRYM+.7,1]])py(y,d,LRSX+.6,LRDX-.5,LRZ,LRZ+.014,79,[0,0,1,.02])}          // the runner: the museum's Five Medallion Carpet (k 79, wing rooms, fix-school-2)

// ---------- the roof: arch-braced collar trusses on stone corbels, purlins, wind braces, boarded panels ----------
{const t=.24,Hr=.34,col=13.75,yc=y=>[y,lrRoof(y)],ya=LRY0+(col-LRZP)/(LRZR-LRZP)*(LRYM-LRY0),yb=LRY1-(ya-LRY0);
 const L=hypot(LRYM-LRY0,LRZR-LRZP);for(const [y0,y1] of [[LRY0,LRYM],[LRY1,LRYM]])quad([LRX0,y0,LRZP],[LRX1,y0,LRZP],[LRX1,y1,LRZR],[LRX0,y1,LRZR],108,[LRX0,L,LRX1,0]);
 for(const x of LRTRX){
  for(const [y0,s] of [[LRY0,1],[LRY1,-1]]){lrBarX(x,y0+s*.05,LRZP-.1,LRYM,LRZR-.17,t,Hr,13);
   // the wall post from its corbel to the plate, the arch brace from the post's foot up to the collar's middle
   box(x-t/2,y0,8.85,x+t/2,y0+s*.24,LRZP-.1,13);onWall('y',y0,s,x)(0,.36,-.2,.2,8.55,8.85,57);onWall('y',y0,s,x)(0,.28,-.15,.15,8.35,8.55,57);
   const R=4.25,cy=y0+s*.25+s*R,n=10;let p=null;for(let i=0;i<=n;i++){const a=i/n*1.02,q=[cy-s*R*cos(a),9.0+R*sin(a)];if(q[1]>col-.12){q[1]=col-.12}if(p)lrBarX(x,p[0],p[1],q[0],q[1],t*.9,.26,13);p=q}
   // the spandrel between the brace and the rafter: a pierced oak board
   quad([x,y0+s*.25,9.6],[x,y0+s*.25,LRZP-.1],[x,y0+s*1.7,12.4],[x,y0+s*1.7,11.9],13)}
  lrBarX(x,ya-.15,col,yb+.15,col,t,.3,13);ball([x,LRYM,col-.22],.13,83,null,0,5,8);
  // the collar's king post to the ridge, with a gilt boss
  box(x-t/2,LRYM-.09,col,x+t/2,LRYM+.09,LRZR-.2,13);ball([x,LRYM,LRZR-.25],.11,83,null,0,5,8)}
 // purlins and the ridge, a wind brace in every bay under each purlin
 for(const z of [12.35,14.0]){const d=(z-LRZP)/(LRZR-LRZP)*(LRYM-LRY0);for(const [y,s] of [[LRY0+d,1],[LRY1-d,-1]]){box(LRX0,y-.12,z-.3,LRX1,y+.12,z+.02,13);
   for(let i=0;i<LRTRX.length-1;i++){const a=LRTRX[i]+.15,b=LRTRX[i+1]-.15,m=(a+b)/2,zz=z-.31;for(const k of [0,1]){const e=k?b:a,f=k?-1:1;let p=null;for(let j=0;j<=6;j++){const u=j/6,q=[e+f*u*(m-e)*.92,y-s*.06,zz-.75*(1-sin(u*PI/2))];if(p)lrBar(p,q,[0,.06,0],[0,0,.07],13);p=q}}}}}
 box(LRX0,LRYM-.12,LRZR-.36,LRX1,LRYM+.12,LRZR-.06,13)}

// ---------- the screens passage, the screen, the minstrels' gallery over it ----------
{const zt=LRGU,O=[[21.8,23.4],[27.25,28.85]],ys=[LRY0,...O.flat(),LRY1];
 // the screen: two oak faces with the two openings, pointed heads, posts with pinnacles; panelled between
 for(const [x,d] of [[LRSX+.12,1],[LRSX-.12,-1]]){for(let i=0;i<ys.length-1;i+=2){const a=ys[i],b=ys[i+1];chPanel('x',x,d,0,a,b,LRZ,LRZ+2.1);panel('x',x,d,0,a,b,LRZ+2.1,zt,13)}
  for(const [a,b] of O){const W=b-a,zs=zt-rise(W,.05)-.18;archWall('x',x,d,(a+b)/2,W,zs,zt,0.001,13,13,.05);archRing('x',x,d,(a+b)/2,W,LRZ,zs,.1,.05,13,.05)}}
 for(const [a,b] of O){const W=b-a,zs=zt-rise(W,.05)-.18;archWall('x',LRSX+.12,1,(a+b)/2,W,zs,zt,.24,13,13,.05);for(const y of [a,b])py(y,y===a?1:-1,LRSX-.12,LRSX+.12,LRZ,zs,13)}
 for(const y of [LRY0+.08,21.8,23.4,25.3,27.25,28.85,LRY1-.08]){box(LRSX+.12,y-.08,LRZ,LRSX+.2,y+.08,9.25,13);lathe(LRSX+.16,y,[[9.25,.07],[9.5,.05],[9.75,0]],13,null,6)}
 // the gallery: its floor, a coffered underside, a panelled parapet with an open arcade and cresting
 box(LRX0,LRY0,zt,LRSX+.12,LRY1,LRGZ-.03,13);pz(LRGZ,LRX0,LRY0,LRSX+.12,LRY1,61);
 for(let y=LRY0+.6;y<LRY1-.3;y+=1.15)box(LRX0,y-.06,zt-.16,LRSX+.1,y+.06,zt,13);for(const x of [-20.4,-18.9])box(x-.06,LRY0,zt-.16,x+.06,LRY1,zt,13);
 chPanel('x',LRSX+.2,1,0,LRY0,LRY1,LRGZ-.25,LRGZ+.25);const B=onWall('x',LRSX+.2,1,0);B(0,.08,LRY0,LRY1,LRGZ+1.05,LRGZ+1.15,13);B(0,.1,LRY0,LRY1,LRGZ+.25,LRGZ+.32,13);
 for(let y=LRY0+.3;y<LRY1-.25;y+=.36)rod([LRSX+.22,y,LRGZ+.32],[LRSX+.22,y,LRGZ+1.05],.025,13,null,5);
 for(let y=LRY0+.05;y<LRY1-.1;y+=.3)B(.02,.08,y,y+.11,LRGZ+1.15,LRGZ+1.27,83);
 // the passage's west wall: the door to the buttery and the kitchens' stair
 shutDoor('x',LRX0,1,22.2,LRZ,null,.95,2.25)}

// ---------- the stair: from the cloister's west door up to the passage, in two flights round a stone spine, a landing under the north window ----------
{const zt=i=>i*LRSR;
 // the stair hall's floor and its walls below the passage: flags; the south wall with the door, the east wall
 pz(0,LRX0,LRHYI,LRSX,LRY1,55);pz(0,LRHX-LRHW/2,LRHY,LRHX+LRHW/2,LRHYI,55);wallH('y',LRHYI,1,LRX0,LRSX,0,LRZ-.3,[[LRHX-LRHW/2,LRHX+LRHW/2,[[0,LRHZS+rise(LRHW)]]]],50);archWall('y',LRHYI,1,LRHX,LRHW,LRHZS,LRHZS+rise(LRHW)+.01,LRHYI-LRHY,50,57);
 for(const s of [-1,1])px(LRHX+s*LRHW/2,-s,LRHY,LRHYI,0,LRHZS,57);archRing('y',LRHYI,1,LRHX,LRHW,0,LRHZS,.16,.06,57);wallH('x',LRSX,-1,LRHYI,LRY1,0,LRZ-.3,[],50);
 for(let y=LRHYI+.5;y<LRY1;y+=1.1)box(LRSF2[1],y-.07,LRZ-.45,LRSX,y+.07,LRZ-.3,13);
 // flight one, north along the west wall; the landing; flight two back south to the passage
 for(let i=1;i<=13;i++){const y=LRSY0+(i-1)*LRSG;box(LRSF1[0],y-.03,zt(i)-.05,LRSF1[1],y+LRSG,zt(i),57);py(y,-1,LRSF1[0],LRSF1[1],zt(i-1),zt(i)-.05,57)}
 box(LRSF1[0],LRSY1,LRSZ1-.25,LRSF2[1],LRY1,LRSZ1,57);py(LRSY1,-1,LRSF1[0],LRSF1[1],LRSZ1-LRSR,LRSZ1,57);
 for(let i=1;i<=13;i++){const y=LRSY1-i*LRSG,z=LRSZ1+zt(i);box(LRSF2[0],y,z-.05,LRSF2[1],y+LRSG+.03,z,57);py(y+LRSG,1,LRSF2[0],LRSF2[1],z-LRSR,z-.05,57)}py(LRSY0,1,LRSF2[0],LRSF2[1],LRZ-LRSR,LRZ,57);
 // under flight two its soffit; the spine between the flights, capped with a moulding at the handrail's height
 quad([LRSF2[0],LRSY1,LRSZ1-.3],[LRSF2[1],LRSY1,LRSZ1-.3],[LRSF2[1],LRSY0,LRZ-.3],[LRSF2[0],LRSY0,LRZ-.3],57);px(LRSF2[1],1,LRSY0,LRSY1,0,LRSZ1-.25,50);
 for(let k=0;k<12;k++){const y0=LRSY0+k*(LRSY1-LRSY0)/12,y1=LRSY0+(k+1)*(LRSY1-LRSY0)/12,z=y=>max(zt(min(13,(y-LRSY0)/LRSG+1)),LRSZ1+zt(min(13,(LRSY1-y)/LRSG+1)))+.95;box(LRSF1[1],y0,0,LRSF2[0],y1,z((y0+y1)/2),50);box(LRSF1[1]-.03,y0,z((y0+y1)/2),LRSF2[0]+.03,y1,z((y0+y1)/2)+.07,57)}
 // the balustrade round the stairwell at the passage's level, and down flight two's open side
 railing(LRSF1[0]+.05,LRSY0-.04,LRZ,LRSF2[0]-.04,LRSY0-.04,LRZ,12);railing(LRSF2[1]+.04,LRSY0+.05,LRZ,LRSF2[1]+.04,LRY1-.05,LRZ,24);newel(LRSF2[1]+.04,LRSY0-.04,LRZ);newel(LRSF1[0]+.05,LRSY0-.04,LRZ);
 railing(LRSF2[1]+.04,LRSY1-.05,LRSZ1+LRSR*.5,LRSF2[1]+.04,LRSY0+.1,LRZ-LRSR*.5,22);
 // a handrail on the wall all the way up
 rod([LRX0+.07,LRSY0,.95],[LRX0+.07,LRSY1,LRSZ1+.9],.024,13,null,8);rod([LRX0+.07,LRSY1,LRSZ1+.9],[LRX0+.07,LRY1-.07,LRSZ1+.9],.024,13,null,8)}

// ---------- the high table on the dais, the prize-giving lectern, the oriel's window seat ----------
const lrTable=(x0,y0,x1,y1,z,top=.76,m=67)=>{const U=m===67?OAK:undefined,ml=m===67?13:m;          // (figured oak: wing rooms, fix-school-2)
 box(x0,y0,z+top-.07,x1,y1,z+top,m,U);box(x0+.12,y0+.1,z+top-.2,x1-.12,y1-.1,z+top-.07,m,U);const lx=x1-x0>y1-y0;
 const legs=lx?[x0+.25,...Array.from({length:max(0,Math.round((x1-x0)/2.1)-1)},(_,i)=>x0+(x1-x0)*(i+1)/Math.round((x1-x0)/2.1)),x1-.25]:[y0+.25,y1-.25];
 for(const t of legs)for(const s of [0,1]){const [x,y]=lx?[t,s?y1-.17:y0+.17]:[s?x1-.17:x0+.17,t];lathe(x,y,[[z,.06],[z+.08,.06],[z+.1,.045],[z+.25,.06],[z+.4,.08],[z+.52,.05],[z+top-.2,.045]],ml,null,8)}
 if(lx)box(x0+.25,(y0+y1)/2-.04,z+.1,x1-.25,(y0+y1)/2+.04,z+.18,m,U);else box((x0+x1)/2-.04,y0+.25,z+.1,(x0+x1)/2+.04,y1-.25,z+.18,m)};
const lrBench=(x0,y0,x1,y1,z)=>{box(x0,y0,z+.4,x1,y1,z+.46,67,OAK);for(const x of [x0+.18,(x0+x1)/2,x1-.18])box(x-.04,y0+.04,z,x+.04,y1-.04,z+.4,67,OAK)};
{lrTable(6.55,21.0,7.45,24.7,LRDZ);ghDecanter(6.85,22.55,LRDZ+.76);ghClaret(6.9,23.05,LRDZ+.76);          // (a decanter and a claret jug: wing rooms, fix-school-2)
 box(6.53,20.98,LRDZ+.6,6.56,24.72,LRDZ+.73,84);BOXES.push([6.2,20.8,8.6,24.9,LRDZ]);
 // the lectern: an oak desk on a stem, its brass book rest
 {const x=5.75,y=25.65,z=LRDZ;box(x-.32,y-.32,z,x+.32,y+.32,z+.12,13);box(x-.12,y-.12,z+.12,x+.12,y+.12,z+1.02,13);quad([x+.05,y-.36,z+1.02],[x+.05,y+.36,z+1.02],[x-.33,y+.36,z+1.22],[x-.33,y-.36,z+1.22],13);
  quad([x+.05,y-.36,z+1.0],[x+.05,y+.36,z+1.0],[x-.33,y+.36,z+1.2],[x-.33,y-.36,z+1.2],13);for(const s of [-1,1])quad([x+.05,y+s*.36,z+1.0],[x+.05,y+s*.36,z+1.02],[x-.33,y+s*.36,z+1.22],[x-.33,y+s*.36,z+1.2],13);
  rod([x+.07,y-.34,z+1.05],[x+.07,y+.34,z+1.05],.012,5,null,5);quad([x+.0,y-.2,z+1.06],[x+.0,y+.2,z+1.06],[x-.25,y+.2,z+1.2],[x-.25,y-.2,z+1.2],103,[3,0,4,1]);BOXES.push([x-.4,y-.4,x+.4,y+.4,LRDZ])}
 // the oriel: three walls of glass round a cushioned seat, a panelled ceiling with bosses
 {const x0=LROX-LROW/2,x1=LROX+LROW/2,z=LRDZ;for(const [x,d] of [[x0,1],[x1,-1]]){wallH('x',x,d,LRY1,LROY,z,9.75,[[LRY1+.35,LROY-.25,[[5.95,9.15]]]],50);const P=P3('x',x,d);panel('x',x-d*.3,d,0,LRY1+.35,LROY-.25,5.95,9.15,37,[0,3.2,1.2,0]);
   for(const [a,b,p,q] of [[LRY1+.35,LRY1+.35,5.95,9.15],[LROY-.25,LROY-.25,5.95,9.15]])quad(P(a,0,p),P(a,-.3,p),P(a,-.3,q),P(a,0,q),57);quad(P(LRY1+.35,0,5.95),P(LROY-.25,0,5.95),P(LROY-.25,-.3,5.95),P(LRY1+.35,-.3,5.95),57);quad(P(LRY1+.35,0,9.15),P(LROY-.25,0,9.15),P(LROY-.25,-.3,9.15),P(LRY1+.35,-.3,9.15),57);
   onWall('x',x-d*.3,d,(LRY1+LROY)/2)(0,.12,-.04,.04,5.95,9.15,57);onWall('x',x-d*.3,d,(LRY1+LROY)/2)(0,.12,-.55,.55,7.95,8.03,57)}
  wallH('y',LROY,-1,x0,x1,z,9.75,[lrHole(LROX,5.95,9.15,1.05,0)],50);lrWin(LROY,1,LROX,5.95,9.15,2.1,3,.3,1.05,0);
  down(9.75,x0,LRY1,x1,LROY,108,[0,0,1,1]);for(const y of [30.7,31.3])box(x0,y-.06,9.6,x1,y+.06,9.75,13);for(const x of [5.75,7.05])box(x-.06,LRY1,9.6,x+.06,LROY,9.75,13);for(const x of [5.75,7.05])for(const y of [30.7,31.3])ball([x,y,9.58],.06,83,null,0,4,6);
  box(x0,LROY-.45,z,x1,LROY,z+.42,13);for(const s of [0,1])box(s?x1-.45:x0,LRY1+.05,z,s?x1:x0+.45,LROY-.45,z+.42,13);box(x0+.03,LROY-.43,z+.42,x1-.03,LROY-.03,z+.5,105);for(const s of [0,1])box(s?x1-.43:x0+.03,LRY1+.08,z+.42,s?x1-.03:x0+.43,LROY-.43,z+.5,105);
  BOXES.push([x0,LROY-.45,x1,LROY,z],[x0,LRY1,x0+.45,LROY,z],[x1-.45,LRY1,x1,LROY,z])}}

// ---------- the long tables, laid for the exam: a paper, an inkwell and a pen at each place, a green reading lamp at every other ----------
const LRTAB=[[-16.4,-12.1,22.0],[-11.1,-6.8,22.0],[-5.8,-1.5,22.0],[-0.5,3.8,22.0],[-16.4,-12.1,27.75],[-5.8,-1.5,27.75],[-0.5,3.8,27.75]],LRLAMPS=[];
for(const [x0,x1,y0] of LRTAB){const y1=y0+.9;lrTable(x0,y0,x1,y1,LRZ);lrBench(x0+.1,y0-.62,x1-.1,y0-.28,LRZ);lrBench(x0+.1,y1+.28,x1-.1,y1+.62,LRZ);BOXES.push([x0-.08,y0-.68,x1+.08,y1+.68,LRZ]);
 const n=Math.round((x1-x0)/1.05),zt=LRZ+.761;for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n;for(const [y,d] of [[y0+.2,1],[y1-.2,-1]]){const k=(i*7+(d>0?3:0)+Math.round(x0))%5;
  quad([x-.15,y-d*.12,zt],[x+.15,y-d*.12,zt],[x+.15,y+d*.2,zt],[x-.15,y+d*.2,zt],103,[k,0,k+1,1]);lathe(x+.24,y+d*.15,[[zt,.03],[zt+.05,.03],[zt+.06,.012],[zt+.07,0]],29,null,6);rod([x+.05,y-d*.02,zt+.006],[x+.19,y+d*.06,zt+.012],.004,29,null,3)}
  if(i%2===1){const y=(y0+y1)/2;lathe(x,y,[[zt,.08],[zt+.02,.08],[zt+.03,.02],[zt+.36,.012]],5,null,8);rod([x,y,zt+.36],[x,y+.05,zt+.4],.01,5,null,4);
   const sz=zt+.42,yc=y+.05,S=(a,dx)=>[x+dx,yc+.1*cos(a),sz-.05+.08*sin(a)];for(let j=0;j<8;j++){const a=PI*j/8,b=PI*(j+1)/8;quad(S(a,-.18),S(b,-.18),S(b,.18),S(a,.18),104);for(const dx of [-.18,.18])quad(S(a,dx),S(b,dx),[x+dx,yc,sz-.05],[x+dx,yc,sz-.05],104)}
   LRLAMPS.push([x,y+.05,sz-.07])}}}
for(const p of LRLAMPS){LRFLAMES.push([p[0],p[1],p[2],2.2]);lamp(p,.07,[1,.8,.5])}

// ---------- the fireplace: a stone chimneypiece in the north wall, the school's arms over it, a fire laid and lit ----------
{const c=LRFX,y=LRY1,X0=c-1.9,X1=c+1.9,Y=y-.6,o0=c-1.1,o1=c+1.1,zo=LRZ+1.55;
 for(const [a,b] of [[X0,o0],[o1,X1]])py(Y,-1,a,b,LRZ,LRZP,50);py(Y,-1,o0,o1,zo,LRZP,50);for(const [x,d] of [[X0,-1],[X1,1]])px(x,d,Y,y,LRZ,LRZP,50);
 // the firebox: sooty stone, iron fireback, the hearth
 py(y-.08,-1,o0,o1,LRZ,zo,29);for(const [x,d] of [[o0,1],[o1,-1]])px(x,d,Y,y-.08,LRZ,zo,29);down(zo,o0,Y,o1,y-.08,29);pz(LRZ+.005,o0,Y,o1,y-.08,29);
 const B=onWall('y',Y,-1,c);B(0,.12,-1.35,-1.1,LRZ,zo+.3,57);B(0,.12,1.1,1.35,LRZ,zo+.3,57);B(0,.14,-1.35,1.35,zo,zo+.3,57);B(0,.04,-1.25,1.25,zo+.3,zo+.38,57);
 B(0,.34,-1.65,1.65,zo+.44,zo+.56,57);B(0,.2,-1.5,1.5,zo+.38,zo+.44,57);
 // the overmantel: the arms (painted, from the school banner's crest) in a stone frame between pilasters, a cornice
 B(0,.1,-.78,.78,zo+.75,zo+2.85,57);panel('y',Y-.1,-1,.006,c-.62,c+.62,zo+.88,zo+2.7,8,T([975,30,170,240]));for(const s of [-1,1]){B(0,.16,s*.82,s*1.05,zo+.6,zo+3.1,57);B(0,.2,s*.78,s*1.09,zo+3.1,zo+3.22,57)}B(0,.26,-1.25,1.25,zo+3.22,zo+3.36,57);B(0,.18,-1.15,1.15,zo+3.36,zo+3.44,57);
 box(c-1.75,Y-.5,LRZ,c+1.75,Y,LRZ+.04,57);box(c-1.55,Y-.48,LRZ+.04,c+1.55,Y-.44,LRZ+.13,5);
 for(const s of [-1,1]){const x=c+s*.6;rod([x,Y+.35,LRZ],[x,Y+.35,LRZ+.32],.02,29,null,4);rod([x,Y+.35,LRZ+.15],[x,Y+.05,LRZ+.15],.018,29,null,4);ball([x,Y+.05,LRZ+.4],.05,5,null,0,4,6);rod([x,Y+.05,LRZ],[x,Y+.05,LRZ+.36],.02,29,null,4)}
 for(const [a,b,z] of [[-.7,.65,LRZ+.2],[-.55,.75,LRZ+.3],[-.6,.5,LRZ+.38]])rod([c+a,Y+.25,z],[c+b,Y+.32,z+.02],.06,29,null,6);
 for(let i=0;i<3;i++){const a=i*PI/3+.3,dx=.55*cos(a),dy=.55*sin(a)*.4;quad([c-dx,Y+.3-dy,LRZ+.28],[c+dx,Y+.3+dy,LRZ+.28],[c+dx,Y+.3+dy,LRZ+1.05],[c-dx,Y+.3-dy,LRZ+1.05],102,[0,1,1,0])}
 for(const [x,z,k] of [[c,LRZ+.55,6],[c-.3,LRZ+.45,4],[c+.32,LRZ+.42,4]])LRFLAMES.push([x,Y+.3,z,k,0,1]);lamp([c,Y+.1,LRZ+.6],.55,[1,.5,.2]);
 // the fire irons and a coal scuttle
 for(const [x,h] of [[c-1.55,.8],[c-1.47,.75]])rod([x,Y-.3,LRZ+.04],[x,Y-.3,LRZ+h],.012,5,null,4);lathe(c+1.5,Y-.3,[[LRZ,.14],[LRZ+.3,.18],[LRZ+.34,.15]],5,null,10);
 BOXES.push([X0-.1,Y-.55,X1+.1,y,LRZ])}

// ---------- on the walls: honours boards, oars, the cases of cups, banners ----------
// boards (k 100): gilt names on dark grounds, painted by the shader; uv.x says which: 0 scholarships, 1 Oxford, 2 Cambridge, 3 captains of school, 4 the Boat Race
function lrBoard(ax,pos,dir,c,z0,w,h,id){const B=onWall(ax,pos,dir,c);B(0,.05,-w/2-.12,w/2+.12,z0-.12,z0+h+.12,13);panel(ax,pos,dir,.052,c-w/2,c+w/2,z0,z0+h,100,[id,0,id+1,1]);
 for(const s of [-1,1])B(.05,.1,s*w/2,s*(w/2+.1),z0-.1,z0+h+.1,13);B(.05,.1,-w/2-.1,w/2+.1,z0+h,z0+h+.1,13);B(.05,.1,-w/2-.1,w/2+.1,z0-.1,z0,13);B(.1,.115,-w/2-.02,w/2+.02,z0+h+.02,z0+h+.04,83);
 B(0,.16,-w/2-.2,w/2+.2,z0+h+.12,z0+h+.22,13);const P=P3(ax,pos,dir);for(const s of [-1,1])quad(P(c+s*(w/2+.2),.16,z0+h+.22),P(c,.16,z0+h+.5),P(c,.02,z0+h+.5),P(c+s*(w/2+.2),.02,z0+h+.22),13);ball(P(c,.1,z0+h+.53),.05,83,null,0,4,6)}
lrBoard('y',LRY1,-1,-12.3,7.45,1.5,1.85,0);lrBoard('y',LRY1,-1,-5.3,7.45,1.5,1.85,3);lrBoard('y',LRY1,-1,1.25,7.45,1.4,1.85,1);lrBoard('y',LRY1,-1,3.15,7.45,1.4,1.85,2);lrBoard('x',LRX1,-1,27.2,7.75,1.5,1.75,4);
// oars (k 101 blades: a crew's colours, their names and year), hung along the north wall above the boards
function lrOar(x0,x1,y,z,id){const s=x1>x0?1:-1,L=abs(x1-x0),xb=x1-s*.82;rod([x0,y,z],[xb,y,z],.032,13,null,6);rod([x0,y,z],[x0+s*.45,y,z],.03,29,null,6);
 const P=(u,v)=>[xb+s*u*.82,y+.0,z+(v-.5)*(.2+.1*sin(u*PI*.9))];chQ(P(0,0),P(1,0),P(1,1),P(0,1),101,[id,1],[id+1,1],[id+1,0],[id,0]);
 for(const t of [.3,.75])box(x0+s*L*t-.03,y,z-.06,x0+s*L*t+.03,y+.12,z+.03,5)}
lrOar(-16.7,-13.4,LRY1-.13,10.15,0);lrOar(-13.1,-16.4,LRY1-.13,9.75,1);lrOar(-12.6,-9.2,LRY1-.68,10.2,2);lrOar(-8.4,-5.0,LRY1-.68,10.2,3);lrOar(-4.6,-1.3,LRY1-.13,10.15,1);lrOar(-1.0,-4.3,LRY1-.13,9.75,0);lrOar(-.4,3.0,LRY1-.13,10.2,2);lrOar(4.6,1.2,LRY1-.13,9.8,3);
// a glazed case of cups against the north wall: a panelled cupboard, shelves on velvet, brass glazing bars
function lrCase(c){const y=LRY1,x0=c-.85,x1=c+.85,Y=y-.5,z=LRZ;box(x0,Y,z,x1,y,z+.85,13);chPanel('y',Y,-1,.01,x0+.06,x1-.06,z+.1,z+.78);box(x0-.03,Y-.03,z+.85,x1+.03,y,z+.9,13);
 py(y-.03,-1,x0,x1,z+.9,z+2.25,105);for(const x of [x0,x1])box(x-.04,Y,z+.9,x+.04,y,z+2.25,13);box(x0-.06,Y-.06,z+2.25,x1+.06,y,z+2.4,13);for(const zz of [z+1.35,z+1.8])box(x0,Y+.05,zz-.02,x1,y-.03,zz,13);
 for(const x of [c-.28,c+.28])box(x-.012,Y-.01,z+.9,x+.012,Y+.01,z+2.25,5);for(const zz of [z+1.35,z+1.8])box(x0,Y-.01,zz-.01,x1,Y+.01,zz+.01,5);
 const cup=(x,zz,s,m)=>{lathe(x,Y+.25,[[zz,.07*s],[zz+.03*s,.07*s],[zz+.05*s,.025*s],[zz+.14*s,.02*s],[zz+.17*s,.06*s],[zz+.3*s,.1*s],[zz+.33*s,.11*s],[zz+.33*s,.0]],m,null,10);
  for(const d of [-1,1]){let p=null;for(let i=0;i<=6;i++){const a=-PI/2+i/6*PI,q=[x+d*(.1*s+.06*s*cos(a)),Y+.25,zz+.22*s+.07*s*sin(a)];if(p)rod(p,q,.008*s,m,null,3);p=q}}};
 cup(c-.45,z+.9,1.3,85);cup(c,z+.9,1.7,83);cup(c+.45,z+.9,1.2,85);cup(c-.5,z+1.35,.9,83);cup(c-.15,z+1.35,1.1,85);cup(c+.25,z+1.35,.8,85);cup(c+.55,z+1.35,1.0,83);
 for(const s of [-1,1])rod([c-s*.6,Y+.42,z+1.85],[c+s*.6,Y+.42,z+2.2],.012,13,null,4);for(let i=0;i<5;i++)lathe(c-.6+i*.3,Y+.25,[[z+1.8,.05],[z+1.83,.05],[z+1.83,0]],83,null,8);
 BOXES.push([x0-.1,Y-.15,x1+.1,y,z])}
lrCase(-12.3);lrCase(-5.3);
// banners of the school and the houses (chapel.js chBanner): on the east wall either side of the dais, on the west over the gallery
chBanner(LRX1,-1,21.45,T(A.banner),8);chBanner(LRX1,-1,29.25,chU(1));chBanner(LRX0,1,22.6,chU(0),81,12.4,9.0);chBanner(LRX0,1,28.05,chU(2),81,12.4,9.0);

// ---------- its lights for the measurement and the glows: chandeliers from the collars, a lantern in the stair hall, the reading lamps, the fire ----------
const LRCH=[[-11,LRYM],[-2.2,LRYM],[6.6,LRYM]];for(const [x,y] of LRCH){lamp([x,y,9.3],.45,[1,.74,.45]);rod([x,y,9.85],[x,y,LRZR-.3],.012,44,null,4)}
lamp([-18.3,26.5,4.15],.3,[1,.74,.45]);lamp([-19.6,22.6,7.3],.12,[1,.74,.45]);

// ---------- its doors: the leaves of the cloister's west door (as the chapel's), and the leaf between the loft and the dais; ../chapel/join.js hangs them ----------
const LR_DOOR_AREA=[8.3,26.9,9.75,27.5,-99,-99];
CHAPEL.lr={door:{x:LRHX,y:LRHY,w:LRHW,zs:LRHZS,top:LRHZS+rise(LRHW),half:LRHW/2-.05},open:1.5,leafW:[],leafE:[],hingeW:[LRHX-LRHW/2,LRHY+.15],hingeE:[LRHX+LRHW/2,LRHY+.15],
 inner:{leaf:[],hinge:[9.15,LRDOOR[0]+.02],open:-1.5,area:LR_DOOR_AREA,at:[9.0,(LRDOOR[0]+LRDOOR[1])/2,LRZ]}};
for(const [L,s] of [[CHAPEL.lr.leafW,-1],[CHAPEL.lr.leafE,1]]){const keep=G.length,W=LRHW,zs=LRHZS,n=8,X=LRHX,Y=LRHY,hh=t=>{const cc=.25*W,R=W/2+cc;return zs+sqrt(max(0,R*R-(t+cc)**2))};
 for(const [y,d] of [[Y+.12,-1],[Y+.18,1]])for(let i=0;i<n;i++){const a=W/2*i/n,b=W/2*(i+1)/n,q=(t,z)=>[[X+s*t,y,z],[0,d,0],t,z],P=[q(a,.01),q(b,.01),q(b,hh(b)-.01),q(a,hh(a)-.01)];for(const k of [0,1,2,0,2,3])vtx(...P[k],60)}
 px(X+s*.002,-s,Y+.12,Y+.18,.01,hh(0)-.01,13);for(const y of [Y+.1,Y+.2]){box(X+s*.06,y-.01,.95,X+s*.1,y+.01,1.2,44);ball([X+s*.085,y+(y<Y+.15?-.04:.04),1.08],.035,44,null,0,4,6)}
 L.push(...G.splice(keep))}
{const keep=G.length,y0=LRDOOR[0]+.03,y1=LRDOOR[1]-.03,z0=5.06,z1=LRDZT-.02;box(9.12,y0,z0,9.18,y1,z1,13);for(const x of [9.115,9.185])panel('x',x,x<9.15?-1:1,.001,y0+.06,y1-.06,z0+.1,z1-.1,44,[0,0,1.95,1]);
 for(const x of [9.08,9.22]){ball([x,y1-.12,6.1],.035,5,null,0,4,6);box(x-.005,y1-.2,6.0,x+.005,y1-.06,6.2,5)}CHAPEL.lr.inner.leaf.push(...G.splice(keep))}

// ---------- walking in it: the floors at x, y; where he may stand; where the camera may be ----------
function lrFloors(x,y){if(x>LRX1-.25&&x<9.3&&y>LRDOOR[0]-.05&&y<LRDOOR[1]+.05)return [5.05];if(!lrIn(x,y))return null;if(x>LRX1-.25)return null;
 if(y>LRY1)return [LRDZ];if(x>LRDX)return [LRDZ];if(x>LRDX-.3)return [5.05];if(x>LRSX)return [LRZ];
 if(y<LRHYI)return y>LRHY-.6&&x>LRHX-LRHW/2-.1&&x<LRHX+LRHW/2+.1?[0,LRZ]:[LRZ];if(y<LRSY0)return [0,LRZ];
 if(x>LRSF2[1])return [0,LRZ];if(y>=LRSY1)return [LRSZ1];
 if(x<LRSF1[1]+.1)return [clamp(floor((y-LRSY0)/LRSG)+1,0,13)*LRSR];return [LRSZ1+clamp(floor((LRSY1-y)/LRSG)+1,0,13)*LRSR]}
CH_AREAS.push(
 // the stair hall: in at the door, along the foot of the stair and east of it; the two flights and the landing
 [LRHX-.45,LRHY-.6,LRHX+.45,24.5,0,0],[LRX0+.3,LRHYI+.25,LRSX-.3,24.55,0,0],[LRSF2[1]+.25,LRHYI+.25,LRSX-.3,LRY1-.3,0,0],
 [LRSF1[0]+.25,24.4,LRSF1[1]-.25,LRSY1+.15,0,LRSZ1],[LRSF1[0]+.25,LRSY1+.1,LRSF2[1]-.25,LRY1-.3,LRSZ1,LRSZ1],[LRSF2[0]+.25,LRSY0-.3,LRSF2[1]-.25,LRSY1+.15,LRSZ1,LRZ],
 // the passage: south of the stairwell and down its east side; through the screen's openings
 [LRX0+.3,LRY0+.3,LRSX-.3,LRSY0-.15,LRZ,LRZ],[LRSF2[1]+.25,LRSY0-.3,LRSX-.3,LRY1-.3,LRZ,LRZ],[LRSX-.35,21.95,LRSX+.4,23.25,LRZ,LRZ],[LRSX-.35,27.4,LRSX+.4,28.7,LRZ,LRZ],
 // the hall, the step and the dais, the oriel, the door to the loft
 [LRSX+.3,LRY0+.3,LRDX-.3,LRY1-.3,LRZ,LRZ],[LRDX-.55,LRY0+.3,LRX1-.3,LRY1-.3,LRZ,LRDZ],[LROX-LROW/2+.3,LRY1-.4,LROX+LROW/2-.3,LROY-.3,LRDZ,LRDZ],LR_DOOR_AREA);
BOXES.push([LRSF1[1]-.02,LRSY0,LRSF2[0]+.02,LRSY1,0],[LRSF1[1]-.02,LRSY0,LRSF2[0]+.02,LRSY1,LRSZ1],[LRSF1[1]-.02,LRSY0,LRSF2[0]+.02,LRSY1,LRZ-1.2],[8.1,29.2,8.8,29.95,LRDZ]);
// the camera: in the hall's air, not in the walls, the tables, the gallery's floor, the screen, the stair. null: not in the Long Room
function lrCam(x,y,z){if(x>LRX1-.22&&x<9.25&&y>LRDOOR[0]-.3&&y<LRDOOR[1]+.3)return y>LRDOOR[0]+.12&&y<LRDOOR[1]-.12&&z>5.3&&z<LRDZT-.15;if(!lrIn(x,y))return null;
 if(x>LRX1-.22)return false;
 if(y<LRHYI&&z<LRZ-.4)return x>LRHX-LRHW/2+.12&&x<LRHX+LRHW/2-.12&&z>.3&&z<LRHZS+.4;
 if(y>LRY1-.22)return x>LROX-LROW/2+.25&&x<LROX+LROW/2-.25&&y<LROY-.3&&z>LRDZ+.3&&z<9.5;
 if(x<LRX0+.25||y<LRY0+.25||z>lrRoof(y)-.4)return false;
 if(x<LRSX+.35){if(x>LRSX-.35&&z<9.4&&z>LRZ-.3&&!((y>21.85&&y<23.35||y>27.3&&y<28.8)&&z<LRGU-.7))return false;
  if(x<LRSX+.2&&z>LRGU-.25&&z<LRGZ+.3)return false;
  if(z<LRZ+.35&&z>LRZ-.45&&!(x<LRSF2[1]+.05&&y>LRSY0-.05))return false;
  if(z<LRZ-.4){if(z<.3||y<LRHYI+.2||x>LRSX-.25)return false;if(x<LRSF2[1]+.1&&x>LRSF1[0]-.1&&y>LRSY0-.1){const f=lrFloors(x,y)[0];if(z<f+.45)return false;if(x>LRSF2[0]-.1&&z<f-.25)return false}}
  return true}
 if(z<LRZ+.3||x>LRDX-.3&&z<LRDZ+.3)return false;
 for(const [x0,x1,y0] of LRTAB)if(x>x0-.15&&x<x1+.15&&y>y0-.75&&y<y0+1.65&&z<LRZ+1.05)return false;
 if(x>LRFX-2.1&&x<LRFX+2.1&&y>LRY1-.8)return false;if(abs(x-(-12.3))<1||abs(x-(-5.3))<1){if(y>LRY1-.75&&z<LRZ+2.6)return false}
 if(x>6.2&&x<8.6&&y<24.95&&z<LRDZ+1.25)return false;return true}
// its furniture from the hall's pack: chairs at the high table and by the fire, the chandeliers, a clock on the dais, a lantern in the stair hall; the portraits
function lrProps(props){const P=(n,...a)=>props.index&&!props.index[n]?null:props.put(n,...a);
 for(const y of [21.45,22.35,23.25,24.15])P('hall_chair',7.95,y,LRDZ,-PI/2);
 P('armchair',-10.05,28.55,LRZ,.35);P('armchair',-7.55,28.55,LRZ,-.35);BOXES.push([-10.65,28.0,-9.45,29.1,LRZ],[-8.15,28.0,-6.95,29.1,LRZ]);
 for(const [x,y] of LRCH)P('chandelier',x,y,9.85,0,{s:1.5,shadow:false});P('lantern',-18.3,26.5,LRZ-.32,0,{s:.85,shadow:false});
 P('longcase_clock',8.5,29.55,LRDZ,-PI/2);P('hall_chair',-19.6,23.0,LRGZ,PI/2);P('hall_chair',-19.6,27.6,LRGZ,PI/2);P('bust',-19.0,25.3,LRGZ,PI/2);
 // the portraits on the piers between the south windows; the founder's picture over the high table; prints of Oxford and Cambridge
 hangPics(props,LRHANG);          // (wing rooms, fix-school-2)
 P('obj_G-07',6.95,24.25,LRDZ+.76,-.5,{s:.85});P('obj_G-12',6.95,21.55,LRDZ+.76,0,{s:.6})}

CHFLAMES.push(...LRFLAMES);

// ---- wing rooms (fix-school-2): pictures on the piers between the south windows, Rowlandson's Oxford and Cambridge at the ends, between them Bierstadt's Merced River,
// Church's Twilight in the Wilderness and Homer's Moonlight, Wood Island Light, under brass picture lights; Eakins's sculler over the high table; a cricket print by the stair
const LRHANG=[['D-15','y',LRY0,1,-13.2,7.6,1.3,0],['B-01','y',LRY0,1,-8.8,7.55,.68,.12],['B-06','y',LRY0,1,-4.4,7.55,.68,.12],['B-10','y',LRY0,1,0,7.55,.72,.12],['D-14','y',LRY0,1,4.4,7.6,1.3,0],
 ['C-01','x',LRX1,-1,24.0,8.35,1.25,.15],['C-11','x',LRSX+.12,1,25.3,6.4,1.2,0]];
hangLights(LRHANG);
// ---------- its materials (k 90..98), appended to the chapel's in the hall's shader; and its floors for the shading ----------
const LR_MAT=`
 else if(k==100){float id=floor(uv.x+.001),u=fract(uv.x),v=uv.y;u=N.y>0.||N.x<0.?1.-u:u;vec3 bg=id<.5||id>3.5?vec3(.035,.06,.045):id<1.5?vec3(.03,.04,.10):id<2.5?vec3(.03,.06,.09):vec3(.09,.025,.02),gd=vec3(.86,.63,.24);
  float e=min(min(u,1.-u),min(v,1.-v)),f=step(e,.025)+step(abs(e-.045),.005),tx=chTxt(vec2(u,v),vec4(.16,.86,.84,.94),12.,id+40.);
  float r=floor((.82-v)/.052),rv=fract((.82-v)/.052),row=step(0.,r)*step(r,14.);int yr=(id<3.5?1889:1871)+int(r)*(id<.5?5:id<2.5?6:id<3.5?7:9)+int(id)*2;
  float yrs=row*chNum(vec2(u,1.-rv),vec4(.07,.2,.25,.8),ivec4(yr/1000,(yr/100)%10,(yr/10)%10,yr%10),4)+row*chTxt(vec2(u,1.-rv),vec4(.32,.2,.93-.2*h3(vec2(r,id)),.8),14.,r*3.+id*17.);
  base=mix(bg,gd,clamp(f+tx+yrs*.85+step(abs(v-.83),.004)*step(.1,u)*step(u,.9),0.,1.));base*=.85+.2*vn(vec2(u*40.,v*30.));gloss=.5;sh=40.;}
 else if(k==101){float id=floor(uv.x+.001),u=fract(uv.x),v=uv.y;vec3 c=id<.5?vec3(.03,.06,.22):id<1.5?vec3(.40,.66,.80):id<2.5?vec3(.42,.04,.05):vec3(.04,.24,.10);
  base=mix(c,vec3(.88,.86,.80),step(.9,u));base=mix(base,vec3(.86,.62,.22),(chTxt(vec2(u,v),vec4(.08,.36,.62,.64),9.,id*5.+1.)+chNum(vec2(u,v),vec4(.66,.36,.86,.64),ivec4(1,9,id<1.5?2:3,int(id)*2+1),4))*.9);gloss=1.;sh=60.;}
 else if(k==102){float u=uv.x,v=uv.y,n=fbm(vec2(u*5.,v*2.5-tm*2.6)),tg=.5+.5*sin(u*21.+n*5.+tm*3.),ht=(.25+.6*tg)*(.55+.7*n)*smoothstep(0.,.3,min(u,1.-u));float fl=smoothstep(0.,.18,ht-v);if(fl<.02)discard;
  base=vec3(0.);emit=mix(vec3(1.3,.32,.05),vec3(2.2,1.5,.6),fl*(1.-v))*fl*(.75+.25*sin(tm*13.+u*9.));}
 else if(k==103){float id=floor(uv.x+.001);vec2 q=vec2(fract(uv.x),uv.y);base=vec3(.86,.83,.74)*(.92+.08*vn(q*30.));float l=step(.06,q.x)*step(q.x,.94)*step(.1,q.y)*step(q.y,.82)*step(.55,fract(q.y*24.))*step(.25,h3(vec2(floor(q.y*24.),id)));
  base*=1.-.35*l*step(fract(q.x*7.+h3(vec2(floor(q.y*24.),id+3.))),.86);base=mix(base,vec3(.15,.12,.1),step(.86,q.y)*step(q.y,.9)*step(.25,q.x)*step(q.x,.75));gloss=.1;}
 else if(k==104){base=vec3(.02,.20,.09)*(.85+.2*vn(w.xy*20.));gloss=1.8;sh=70.;emit=N.z<-.15?vec3(1.,.82,.5)*1.2:vec3(.0,.06,.02);}
 else if(k==105){base=vec3(.24,.035,.05)*(.75+.3*vn(w.xy*40.+w.z*30.));gloss=.15;sh=8.;}
 else if(k==106){vec2 q=uv;float v=q.y,b=min(v,1.-v);base=vec3(.40,.04,.05)*(.78+.3*vn(vec2(q.x*30.,v*20.))*vn(vec2(q.x*3.,v*4.)));
  base=mix(base,vec3(.70,.50,.18),step(abs(b-.1),.025));base=mix(base,vec3(.06,.03,.04),step(b,.04));float m=abs(fract(q.x*.8)-.5)+abs(v-.5)*.8;base=mix(base,vec3(.65,.48,.2),step(abs(m-.22),.02)*step(.16,b));gloss=.05;}
 else if(k==108){float s=uv.y,b=fract(s/.17),r=floor(s/.17);base=wood(vec2(w.x+r*3.7,s*.3),vec3(.40,.22,.11))*(.88+.12*h3(vec2(r,floor(w.x/2.4))));base*=.7+.3*smoothstep(0.,.06,min(b,1.-b));gloss=.15;sh=20.;}`;
CHAPEL_MAT+=LR_MAT;
CHAPEL_FIX+=`if(inLR(w)){fz=w.x<-17.2&&w.z<4.6?0.:w.x<-17.1&&w.z>8.1?8.25:w.x>5.0?5.2:4.9;hz=w.z-fz;room=8;}`;
