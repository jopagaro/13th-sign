// ---------- LIBRA, 7:25 PM: the drive to dinner, the way the user drew it (libra-build, 24 Dec 2026) ----------
// "you get off the bridge then drive through the city up and to the left up to the heights neighborhood and end the drive right next to the
// house yourself" (approved on docs/polish/shots/libra-map/proposed-route.png; "Park facing east"). No new road: every street is built already.
//   0 .. J0        Keep Up's road, metre for metre: the Lodge Gate, the pass, the tunnels, Ascension Bridge, Bridge Plaza (6215), straight on down
//                  Keep Up's ramp into downtown
//   J0 .. JV       left at the Vallejo Street crossroads (Keep Up's 6880, the lights), an 8 m corner (a wider one cut across the corner's pavement)
//   JV .. FOOT     Vallejo Street west (the 10 PM harbor way's own street, driven the other way)
//   FOOT .. TOP    left at Lantern Foot, up Lantern Street: 15 %, the cable car's rails
//   BEL            right at the Belvedere into Beaumont Street (the 10 PM race's first metres, driven the other way)
//   SPOT           No. 13's kerb under the green awning, on the left: he parks there himself, nose east (on the map; against Beaumont Street's
//                  own metres, ML, which run the other way)
// DRV.L is a line of this road's ordinary kind ({T, HD}, a point a metre from roadStart: route.js); story.js drives it as LINE (route.js lineOf)
// from the gate to the kerb. On Beaumont Street a metre of it is a metre of ML backwards: toML()/fromML().
const DRV=(()=>{
 const W=WAYS.make(atK),H=W.harbor,HM=W.M.harbor,KJ=6880,R=8,AJ=headingL(KL,KJ);
 const pts=[];
 for(let s=roadStart;s<=KJ-R;s++)pts.push(atL(KL,s));
 // the corner: left off Keep Up's road onto Vallejo Street
 {const o=atL(KL,KJ-R),a=headingL(KL,KJ-R),c=[o[0]-cos(a)*R,o[1]+sin(a)*R];for(let i=1;i<=48;i++){const f=i/48*PI/2;pts.push([c[0]+R*cos(a-f),c[1]-R*sin(a-f),o[2]])}}
 // Vallejo Street, Lantern Foot, Lantern Street, the Belvedere, Beaumont Street: the harbor way backwards from 15 m short of the crossroads
 const j0=HM.kl6880-R;for(let i=j0;i>=0;i--)pts.push(H.T[i].slice());
 // and on along Beaumont Street past No. 13 to the head of the sweep (HL's own points; the way begins at HL's WAYS.m0)
 for(let m=WAYS.m0-1;m>=HL.m.street+12;m--)pts.push(HL.at(m));
 const L=RACE.line(pts),n=L.T.length;
 const near=(p,from=0,to=n-1)=>{let b=1e18,bi=from;for(let i=from;i<=to;i++){const d=(L.T[i][0]-p[0])**2+(L.T[i][1]-p[1])**2;if(d<b){b=d;bi=i}}return bi+roadStart};
 const J0=KJ-R,JV=near(H.T[j0],J0),FOOT=near(W.A.FOOT,JV),TOP=near([W.A.LX,WAYS.lan.y0],FOOT),BEL=near(W.A.BC,TOP),B0=near(HL.at(850),BEL),END=roadStart+n-1;
 // Beaumont Street: ML's metre at each of its points (ML runs east to west there, the other way)
 const mlAt=s=>{const P=atL(L,s);let b=1e18,bm=0;for(let m=600;m<=930;m++){const q=HL.at(m),d=(q[0]-P[0])**2+(q[1]-P[1])**2;if(d<b){b=d;bm=m}}
  const a=HL.at(bm),c=HL.at(bm+1),dx=c[0]-a[0],dy=c[1]-a[1],l=hypot(dx,dy);return A.turn+bm+((P[0]-a[0])*dx+(P[1]-a[1])*dy)/l};
 const C=B0+20+mlAt(B0+20);                  // s + its ML metre, the same all along Beaumont Street
 const toML=(s,x=0)=>[C-s,-x],fromML=(sm,xm=0)=>[C-sm,-xm];
 const SPOT=C-A.kerb;
 // ---- each metre: what it is for world.js (as lines.js survey: 0 Beaumont Street, 1 Keep Up's road, 3 the ways' streets), how wide for the car
 const QI=QTR.info().harbor,kind=new Uint8Array(n),k=new Float32Array(n),u=new Float32Array(n),hw=new Float32Array(n),ml=new Float32Array(n);
 let j=6300;
 for(let i=0;i<n;i++){const s=i+roadStart,p=L.T[i];
  if(s<=J0){kind[i]=1;k[i]=u[i]=s;hw[i]=s<4740?4.61:s<A.turn?mix(4.61,6.35,sm(4760,4870,s)):mix(mix(6.35,paved(s)-.9,sm(A.turn,A.turn+60,s)),4.6,sm(J0-25,J0,s));continue}
  if(s>=B0){kind[i]=0;k[i]=A.turn+25;ml[i]=C-s;hw[i]=4.05;continue}
  let b=(atL(KL,j)[0]-p[0])**2+(atL(KL,j)[1]-p[1])**2;for(;;){const d=(atL(KL,j+1)[0]-p[0])**2+(atL(KL,j+1)[1]-p[1])**2;if(d<b&&j<9300){b=d;j++}else break}
  for(let g=j-1;g>6100;g--){const d=(atL(KL,g)[0]-p[0])**2+(atL(KL,g)[1]-p[1])**2;if(d<b){b=d;j=g}else break}
  kind[i]=3;k[i]=j;const wi=j0-(s-JV);
  hw[i]=s<JV+6?4.6:s>BEL-30?5.2:wi>=0&&wi<QI.own.length&&QI.own[wi]?QI.hw[wi]-.9:5.1}
 L.sv={kind,k,u,hw,ml,o:1e9};
 const half=s=>{const i=clamp(floor(s)-roadStart,0,n-1);return hw[i]};
 // the drive's turns, for the HUD and the map: [metre, which way, where]
 const TURNS=[[J0+4,'LEFT','VALLEJO ST'],[FOOT,'LEFT','LANTERN ST \u00b7 UP THE HILL'],[BEL,'RIGHT','BEAUMONT ST'],[SPOT,'PARK','NO. 13 \u00b7 THE GREEN AWNING, ON THE LEFT']];
 const SECTIONS=[[0,'The Lodge Gate'],[90,'Redwood Academy'],[A.pass,'Blackwood Pass'],[A.cutA,'Raven Cut'],[A.crkA-40,'Widow Creek'],[2110,'Lantern Point'],[2640,'The Giants'],[3330,'Blackwood Pass'],[A.t1a,'Mountain Tunnel No. 1'],[A.t1b,'Widow Gorge'],[A.t2a,'Mountain Tunnel No. 2'],[A.t2b,'Ascension Head'],[A.br0,'Ascension Bridge'],[A.br1+30,'Bridge Plaza'],[A.turn+60,'Downtown \u00b7 Port Aurelia'],[J0+10,'Vallejo Street'],[FOOT+10,'Lantern Street'],[BEL-12,'The Belvedere'],[B0,'Beaumont Street \u00b7 Harbour Heights']];
 return {L,n,J0,JV,FOOT,TOP,BEL,B0,END,SPOT,C,KJ,AJ,toML,fromML,half,mlAt,TURNS,SECTIONS}})();
