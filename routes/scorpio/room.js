// ---------- ORPHEUS INSIDE: the supper room on the ground floor, what is in it, its lamps, its doors ----------
// Built along Orpheus's street with the rest of this road (scorpio.js orpheus() leaves the door and the window by the piano open, ORPH).
// Room metres: u along the street from the door's middle (race metre ORPH.s; u > 0 is the way the race goes), w in from the front of the building
// (the street's x is E + w), z up from the street. Red velvet, candles, a grand piano nobody is playing, booths, a bar, warm low light: the furniture is
// the game's own sourced set (../../props, Poly Haven, CC0) and the pictures the game's museum set (../../art, The Met, CC0), baked by furnish.py into
// furniture.js. world.js lights the room with its own lamps (ROOM) and nothing else.
const ORPH={s:8,u0:-12,u1:12,v0:.6,v1:13,top:4.6,ceil:4.5,floor:.16,window:-5.6,sill:.9,head:4.0,door:1.5,lintel:3.32,
 // the big booth (Leo's), the piano (its keyboard's middle and the way the keyboard faces), the bar's front
 booth:[0,10.8],piano:{u:-5.6,w:3.75,a:PI/2},bar:9.4};
const ORPHE=()=>kerbAt(ORPH.s)+3.5;                   // where the building's front is (the street's x)
let RF=null;                                         // the room's frame: RF(u,w,z)
const ROOM={u:null,lamps:[],t:0,door:{q:0,to:0},key:null,helmet:null,gloves:null,flick:[]};
// the room as world.js reads it: O its origin, A the street's way and the depth, B the length and the height
function roomUniforms(){
 const F=fr(ORPH.s),E=ORPHE(),o=F(0,0,0);
 ROOM.u={O:new Float32Array([o[0],o[1],o[2],0]),A:new Float32Array([F.f[0],F.f[1],E+ORPH.v0-.08,E+ORPH.v1+.05]),B:new Float32Array([ORPH.u0-.05,ORPH.u1+.05,ORPH.top-.02,1]),L:new Float32Array(192)};
 lampsTick(0)}
// lamps: [u,w,z, colour, power, range, how much it lights down only, flicker]
function lampsTick(t){
 const L=ROOM.u.L;L.fill(0);ROOM.lamps.slice(0,24).forEach(([u,w,z,c,pw,rg,dn,fl],i)=>{const p=RF(u,w,z),k=fl?1+.07*sin(t*13.1+i*2.3)+.05*sin(t*7.3+i)+.04*sin(t*23.7+i*5):1;
  L.set([p[0],p[1],p[2],rg,c[0]*pw*GAIN*k,c[1]*pw*GAIN*k,c[2]*pw*GAIN*k,dn],i*8)})}
const roomLamp=(u,w,z,c,pw,rg,dn=0,fl=0)=>ROOM.lamps.push([u,w,z,c,pw,rg,dn,fl]);
const FLAME=[1,.62,.3],LAMPC=[1,.7,.42],GOLD=[.62,.42,.14],MAHOG=[.065,.028,.016],VEL=[.24,.018,.024],VELD=[.13,.01,.014],CLOTH=[.62,.58,.5],LAC=[.01,.009,.011];

// ----- the furniture from furniture.js: each triangle a quad of the room's chunk (the fourth corner on the third), coloured by its corners -----
const FURNB={};
function furn(n){if(FURNB[n])return FURNB[n];const e=FURN[n],raw=atob(e.v),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);return FURNB[n]={e,b,dv:new DataView(b.buffer)}}
// put a piece: room metres u, w, its floor z, the way it faces (0 along the street, PI/2 in from the street), scale s; o.tint multiplies its colour
function prop(name,u,w,z=ORPH.floor,a=0,s=1,o={}){
 const P=furn(name),{e,b,dv}=P,G=inner(RF,u,w,z,a),lo=e.min,ex=[0,1,2].map(i=>e.max[i]-e.min[i]),n=e.n,tint=o.tint||[1,1,1];
 const at3=i=>{const x=lo[0]+dv.getUint16(i*13,true)/65535*ex[0],y=lo[1]+dv.getUint16(i*13+2,true)/65535*ex[1],zz=lo[2]+dv.getUint16(i*13+4,true)/65535*ex[2];return G(y*s,x*s,zz*s)};
 const nr=i=>{const x=dv.getInt8(i*13+6)/127,y=dv.getInt8(i*13+7)/127,zz=dv.getInt8(i*13+8)/127;return [G.f[0]*y+G.r[0]*x,G.f[1]*y+G.r[1]*x,zz]};
 for(let i=0;i<n;i+=3){const c=[0,0,0];for(let j=0;j<3;j++)for(let m=0;m<3;m++)c[m]+=(b[(i+j)*13+9+m]/255)**2/3*tint[m];
  const A=at3(i),B=at3(i+1),C=at3(i+2),k=b[i*13+12];bag.quad([A,B,C,C],[[0,0],[1,0],[1,1],[0,1]],[nr(i),nr(i+1),nr(i+2),nr(i+2)],k===22?mul(c,o.glow||1.4):c,k)}
 return G}

// ----- the pictures: preloaded before the signs sheet is drawn (setupRoute waits for them) -----
const ARTIMG={};
const artReady=Promise.all(Object.entries(typeof ART==='object'?ART:{}).map(([k,a])=>{const im=new Image();im.src=a.src;ARTIMG[k]=im;return im.decode().catch(()=>{})}));
function orpheusArt(put){
 for(const k in ARTIMG){const im=ARTIMG[k];if(!im.naturalWidth)continue;const w=min(512,im.naturalWidth),h=round(w*im.naturalHeight/im.naturalWidth);put('art_'+k,w,h,(g,W,H)=>g.drawImage(im,0,0,W,H))}}
const hasArt=k=>!!ATL2['art_'+k];

// ----- the room -----
function orpheusInside(){
 const F=fr(ORPH.s),E=ORPHE();RF=inner(F,0,E,0,0);roomUniforms();
 sel('orpheusIn',170);const R=RF,fl=ORPH.floor,U0=ORPH.u0,U1=ORPH.u1,W0=ORPH.v0,W1=ORPH.v1,C=ORPH.ceil,OW=ORPH.window,D=ORPH.door;
 const Q=(a,b,c,d,col,k,uv)=>q(a,b,c,d,col,k,uv);
 // a vertical panel on one of the four walls, seen from inside: wall 'l' (u=U0), 'r' (u=U1), 'b' (w=W1), 'f' (w=W0); a0..a1 along it, z0..z1
 const wallP=(wl,a0,a1,z0,z1,col,k,uv)=>{const P=(a,z)=>wl==='l'?R(U0,a,z):wl==='r'?R(U1,a,z):wl==='b'?R(a,W1,z):R(a,W0,z);Q(P(a0,z1),P(a1,z1),P(a1,z0),P(a0,z0),col,k,uv||[a0,z1,a1,z0])};
 // ---- the floor: walnut parquet, the ceiling: oxblood between dark beams, a gilt cornice
 Q(R(U0,W0,fl),R(U1,W0,fl),R(U1,W1,fl),R(U0,W1,fl),[.2,.105,.055],28,[U0,W0,U1,W1]);
 Q(R(U0,W0,C),R(U1,W0,C),R(U1,W1,C),R(U0,W1,C),[.075,.012,.012],25);
 for(let u=U0+3;u<U1;u+=3)box(R,u-.13,u+.13,W0,W1,C-.28,C,MAHOG,26,'t');for(const w of [4.6,8.8])box(R,U0,U1,w-.13,w+.13,C-.28,C,MAHOG,26,'t');
 // the walls: mahogany wainscot to the chair rail, red damask (the museum's, recoloured) to the frieze, a gilt cornice
 const walls=[['l',W0,W1],['r',W0,W1],['b',U0,U1]];
 const dam=(wl,a0,a1,z0,z1)=>{if(!hasArt('damask')){wallP(wl,a0,a1,z0,z1,VEL,27);return}const T=.62,uv=ATL2.art_damask;
  for(let a=a0;a<a1-1e-3;a+=T)for(let z=z0;z<z1-1e-3;z+=T){const b=min(a1,a+T),y=min(z1,z+T),fu=(b-a)/T,fz=(y-z)/T;wallP(wl,a,b,z,y,[1,.92,.9],24,[uv[0],uv[1]+(uv[3]-uv[1])*(1-fz),uv[0]+(uv[2]-uv[0])*fu,uv[3]])}};
 const dress=(wl,a0,a1)=>{wallP(wl,a0,a1,fl,1.15,MAHOG,26);dam(wl,a0,a1,1.24,3.78);wallP(wl,a0,a1,3.78,C,[.5,.34,.12],29)};
 for(const [wl,a0,a1] of walls)dress(wl,a0,a1);
 // the front wall from inside: round the door and the window by the piano
 dress('f',U0,OW-1.05);dress('f',OW+1.05,-D);dress('f',D,U1);
 wallP('f',OW-1.05,OW+1.05,fl,ORPH.sill,MAHOG,26);wallP('f',OW-1.05,OW+1.05,ORPH.head,C,[.5,.34,.12],29);wallP('f',-D,D,ORPH.lintel,C,[.5,.34,.12],29);
 // chair rail and skirting all round (the front wall's broken by the door)
 const rail=(z,h,dep,col,k)=>{box(R,U0,U1,W1-dep,W1,z,z+h,col,k);box(R,U0,U0+dep,W0,W1,z,z+h,col,k);box(R,U1-dep,U1,W0,W1,z,z+h,col,k);for(const [a,b] of [[U0,OW-1.05],[OW+1.05,-D],[D,U1]])box(R,a,b,W0,W0+dep,z,z+h,col,k)};
 rail(1.15,.09,.05,[.09,.04,.022],26);rail(fl,.16,.03,[.05,.022,.012],26);rail(3.72,.07,.06,[.6,.42,.15],29);
 // pilasters between the bays: mahogany, a gilt capital
 for(const w of [3.4,6.8,10.2])for(const u of [U0,U1]){const e=u<0?1:-1;box(R,min(u,u+e*.14),max(u,u+e*.14),w-.22,w+.22,fl,3.72,MAHOG,26);box(R,min(u,u+e*.18),max(u,u+e*.18),w-.27,w+.27,3.5,3.72,[.6,.42,.15],29)}
 for(const u of [-8,-4,4,8]){box(R,u-.22,u+.22,W1-.14,W1,fl,3.72,MAHOG,26);box(R,u-.27,u+.27,W1-.18,W1,3.5,3.72,[.6,.42,.15],29)}

 // ---- curtains: the window by the piano parted and tied back; the others drawn, red velvet floor to cornice
 const drape=(u0,u1,w,z0,z1,col=VEL)=>{const n=max(2,Math.ceil((u1-u0)/.25));for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,o=(i%2?.05:0);Q(R(a,w-o,z1),R(b,w-.05+o,z1),R(b,w-.05+o,z0),R(a,w-o,z0),col,27,[a*3,z1,b*3,z0])}};
 for(const u of [-9,5.6,9]){drape(u-1.35,u+1.35,W0-.04+.16,fl+.02,3.7);box(R,u-1.5,u+1.5,W0,W0+.24,3.62,3.74,[.6,.42,.15],29)}
 {const u=OW;drape(u-1.45,u-.95,W0+.2,fl+.02,3.7);drape(u+.95,u+1.45,W0+.2,fl+.02,3.7);box(R,u-1.55,u+1.55,W0,W0+.26,3.62,3.74,[.6,.42,.15],29);
  for(const e of [-1,1])cyl(R(u+e*1.2,W0+.2,1.25),R(u+e*1.2,W0+.3,1.28),.045,.045,8,[.42,.28,.1],29,3);   // the tie-backs
  // the window's own sill inside, and the street lamp's light on it
  box(R,u-1.1,u+1.1,W0-.02,W0+.16,ORPH.sill-.05,ORPH.sill,[.3,.27,.23],26)}
 // over the door inside: a velvet portiere pulled to the sides, a brass rail
 drape(-D-.6,-D,W0+.18,fl+.02,3.55,VELD);drape(D,D+.6,W0+.18,fl+.02,3.55,VELD);cyl(R(-D-.7,W0+.14,3.5),R(D+.7,W0+.14,3.5),.025,.025,6,[.62,.44,.16],29);

 // ---- the carpet: a runner from the door to Leo's booth, the museum's Kashan in the middle of the room
 Q(R(-.85,W0,fl+.008),R(.85,W0,fl+.008),R(.85,8.9,fl+.008),R(-.85,8.9,fl+.008),[.3,.025,.03],25);
 for(const e of [-1,1])Q(R(e*.85-.04,W0,fl+.01),R(e*.85+.04,W0,fl+.01),R(e*.85+.04,8.9,fl+.01),R(e*.85-.04,8.9,fl+.01),[.5,.33,.1],25);
 if(hasArt('rug'))Q(R(-1.6,4.2,fl+.012),R(1.6,4.2,fl+.012),R(1.6,8.6,fl+.012),R(-1.6,8.6,fl+.012),[.95,.85,.8],24,ATL2.art_rug);

 // ---- the booths: a velvet banquette in a horseshoe round a table with a white cloth; open to the room
 const booth=(cu,cw,r,a0,a1,big)=>{
  const n=big?22:14,seatH=.46,backH=big?1.45:1.25,r0=r-.62,r1=r,r2=r+.18;
  const P=(rad,th,z)=>R(cu+rad*sin(th),cw+rad*cos(th),z);
  for(let i=0;i<n;i++){const t0=a0+(a1-a0)*i/n,t1=a0+(a1-a0)*(i+1)/n;
   Q(P(r0,t0,fl+seatH),P(r0,t1,fl+seatH),P(r1,t1,fl+seatH),P(r1,t0,fl+seatH),VEL,27,[t0*r*4,0,t1*r*4,1]);                 // the seat
   Q(P(r0,t0,fl+seatH),P(r0,t1,fl+seatH),P(r0+.05,t1,fl+.1),P(r0+.05,t0,fl+.1),VELD,27,[t0*r*4,0,t1*r*4,1]);              // its front
   Q(P(r0+.05,t0,fl+.1),P(r0+.05,t1,fl+.1),P(r0+.05,t1,fl),P(r0+.05,t0,fl),MAHOG,26);                                      // the plinth
   Q(P(r1,t0,fl+seatH),P(r1,t1,fl+seatH),P(r1+.1,t1,fl+backH),P(r1+.1,t0,fl+backH),VEL,27,[t0*r*3.2,0,t1*r*3.2,1]);             // the tufted back
   Q(P(r1+.1,t0,fl+backH),P(r1+.1,t1,fl+backH),P(r2,t1,fl+backH),P(r2,t0,fl+backH),[.6,.42,.15],29);                        // a gilt edge on top
   Q(P(r2,t0,fl+backH),P(r2,t1,fl+backH),P(r2,t1,fl),P(r2,t0,fl),MAHOG,26);                                                 // the back of it
  }
  for(const t of [a0,a1]){Q(P(r0,t,fl+seatH+.12),P(r2,t,fl+backH+.05),P(r2,t,fl),P(r0,t,fl),MAHOG,26)}   // the ends, carved
  table(cu,cw,big?.82:.58,!big)};
 // a round table, a white cloth to the floor, on it a candle (small tables) or a shaded oil lamp
 function table(u,w,r,lampOn){const n=18,P=(rad,i,z)=>R(u+rad*sin(i/n*TAU),w+rad*cos(i/n*TAU),z);
  for(let i=0;i<n;i++){Q(P(r,i,fl+.74),P(r,i+1,fl+.74),P(r+.06,i+1,fl+.02),P(r+.06,i,fl+.02),CLOTH,25,[i*.3,0,i*.3+.3,1]);Q(R(u,w,fl+.745),P(r,i,fl+.745),P(r,i+1,fl+.745),P(r,i+1,fl+.745),mul(CLOTH,1.08),25)}
  if(lampOn){prop('oil_lamp',u,w,fl+.745,0,.9,{glow:1.8});roomLamp(u,w,1.25,LAMPC,2.6,3.4,0,0);glow(R(u,w,fl+1.17),[1,.62,.3],.32)}
  else{prop('candlestick',u+.12,w-.05,fl+.745,0,1);prop('candlestick',u-.12,w+.07,fl+.745,0,.85)}}
 booth(ORPH.booth[0],ORPH.booth[1],1.95,-2.05,2.05,1);
 // the two corner booths at the back
 booth(-7.6,11.3,1.45,-1.9,1.9,0);booth(7.6,11.3,1.45,-1.9,1.9,0);
 // candles on Leo's table, and the lamp over it
 prop('candelabra_small',ORPH.booth[0],ORPH.booth[1]-.15,fl+.745,PI/2,1.1,{glow:2});roomLamp(ORPH.booth[0],ORPH.booth[1]-.15,1.3,FLAME,2.4,3.2,0,1);glow(R(ORPH.booth[0],ORPH.booth[1]-.15,fl+1.2),[1,.6,.28],.26);
 // ---- tables on the floor, two chairs each, candles
 for(const [u,w,a] of [[-3.2,7.0,.3],[3.4,6.5,-.2],[-8.4,6.3,.1],[6.6,3.3,.5],[-2.0,4.9,0]]){table(u,w,.52,0);roomLamp(u,w,1.15,FLAME,1.3,2.6,0,1);glow(R(u,w,fl+1.12),[1,.6,.28],.2);
  for(const e of [-1,1]){const ca=a+(e>0?0:PI),cu=u-sin(ca)*.78,cw=w-cos(ca)*.78;prop('dining_chair',cu,cw,fl,PI/2-ca,1,{tint:[1.1,.55,.5]})}}

 // ---- the grand piano, black lacquer, its lid shut: the keyboard towards the room, the tail by the window
 piano();
 // ---- the bar along the right-hand wall: mahogany and brass, a marble top, the back bar lit gold, its mirror, stools
 {const u=ORPH.bar,w0=2.4,w1=8.8;
  box(R,u,u+.62,w0,w1,fl,1.02,MAHOG,26);box(R,u-.06,u+.68,w0-.06,w1+.06,1.02,1.08,[.42,.38,.34],26);
  for(let w=w0+.4;w<w1;w+=.8)box(R,u-.02,u,w-.3,w+.3,.3,.9,[.09,.04,.024],26);                                // panels
  cyl(R(u-.22,w0,fl+.18),R(u-.22,w1,fl+.18),.025,.025,8,[.62,.44,.16],29);                                       // the foot rail
  for(let w=w0+.6;w<w1;w+=1.2){const p=R(u-.42,w,fl);cyl(p,R(u-.42,w,fl+.68),.035,.035,8,[.62,.44,.16],29);cyl(R(u-.42,w,fl+.68),R(u-.42,w,fl+.76),.2,.2,12,VEL,27,1)}
  // the back bar: a cabinet, the mirror, shelves of bottles in the light
  const b=U1-.5;box(R,b,U1,w0,w1,fl,.95,MAHOG,26);box(R,b-.04,U1,w0,w1,.95,1.0,[.42,.38,.34],26);
  Q(R(U1-.02,w0+.2,3.3),R(U1-.02,w1-.2,3.3),R(U1-.02,w1-.2,1.05),R(U1-.02,w0+.2,1.05),[.06,.05,.045],26);
  for(const z of [1.55,2.15,2.75]){box(R,U1-.32,U1,w0+.2,w1-.2,z-.03,z,[.5,.36,.12],29);for(let w=w0+.4;w<w1-.3;w+=.17){const h=hh(w*7,z)*.12+.24,c=[[.08,.25,.05],[.35,.15,.02],[.5,.35,.08],[.05,.06,.05],[.4,.05,.04]][floor(hh(w,z*3)*5)];cyl(R(U1-.18,w,z),R(U1-.18,w,z+h),.035,.03,6,c,26,1)}}
  box(R,U1-.36,U1,w0,w1,3.3,3.42,MAHOG,26);
  roomLamp(U1-.6,(w0+w1)/2,2.9,[1,.66,.32],7,5.2,0,0);for(let w=w0+.8;w<w1;w+=1.6)glow(R(U1-.3,w,3.25),[1,.66,.3],.22);
  prop('oil_lamp',u+.3,w0+1.1,1.08,0,.85,{glow:1.8});prop('oil_lamp',u+.3,w1-1.1,1.08,0,.85,{glow:1.8});roomLamp(u+.3,(w0+w1)/2,1.6,LAMPC,2.2,4,0,0)}
 // ---- chandeliers, sconces, the lamp at the door
 for(const [u,w,s] of [[-4.8,6.2,1.7],[4.8,6.2,1.7],[0,10.9,1.25]]){prop('chandelier',u,w,C,0,s,{glow:1.6});cyl(R(u,w,C),R(u,w,C-.02),.18,.18,10,[.6,.42,.15],29,1)}
 roomLamp(-4.8,6.2,C-.9,LAMPC,9,8.5,0,0);roomLamp(4.8,6.2,C-.9,LAMPC,9,8.5,0,0);roomLamp(0,10.9,C-.75,LAMPC,6,5.5,0,0);
 for(const [u,w,a] of [[U0+.02,5.1,0],[U0+.02,11.6,0],[-2.4,W1-.02,-PI/2],[2.4,W1-.02,-PI/2]]){const G=inner(RF,u,w,2.05,a);box(G,0,.14,-.06,.06,-.22,.04,[.6,.42,.15],29);prop('candlestick',u+cos(a)*.1,w+sin(a)*.1,2.09,0,.8,{glow:2});roomLamp(u+cos(a)*.35,w+sin(a)*.35,2.45,FLAME,2.6,4.5,0,1);glow(RF(u+cos(a)*.1,w+sin(a)*.1,2.42),[1,.6,.28],.2)}
 roomLamp(0,1.6,3.6,LAMPC,4,5,0,0);
 // ---- pictures in gilt frames: Homer's moonlight over Leo's booth, Church's red sky on the left wall, Heade's shore and Collier's still life at the back
 const pic=(wl,a,zc,k,sc)=>{if(!hasArt(k))return;const [pw,ph]=ART[k].size.map(v=>v*sc),a0=a-pw/2,a1=a+pw/2,z0=zc-ph/2,z1=zc+ph/2,d=wl==='b'?-1:wl==='l'?1:-1,g=.09;
  const B=(u0,u1,w0,w1,z0_,z1_)=>wl==='b'?box(R,u0,u1,W1-w1,W1-w0,z0_,z1_,[.62,.44,.15],29):box(R,U0+w0,U0+w1,u0,u1,z0_,z1_,[.62,.44,.15],29);
  B(a0-g,a1+g,0,.07,z1,z1+g);B(a0-g,a1+g,0,.07,z0-g,z0);B(a0-g,a0,0,.07,z0,z1);B(a1,a1+g,0,.07,z0,z1);
  if(wl==='b')Q(R(a0,W1-.03,z1),R(a1,W1-.03,z1),R(a1,W1-.03,z0),R(a0,W1-.03,z0),[1,1,1],24,ATL2['art_'+k]);
  else Q(R(U0+.03,a1,z1),R(U0+.03,a0,z1),R(U0+.03,a0,z0),R(U0+.03,a1,z0),[1,1,1],24,ATL2['art_'+k]);
  roomLamp(wl==='b'?a:U0+.7,wl==='b'?W1-.7:a,z1+.25,[1,.8,.55],1.6,2.4,.6,0);box(wl==='b'?R:R,wl==='b'?a-.25:U0,wl==='b'?a+.25:U0+.16,wl==='b'?W1-.16:a-.25,wl==='b'?W1:a+.25,z1+.16,z1+.2,[.62,.44,.15],29)};
 pic('b',0,2.6,'moon',1.15);pic('l',8.5,2.45,'twilight',1.05);pic('b',-6,2.55,'shore',1.1);pic('b',6,2.5,'vanitas',1.05);
 // ---- the rest: a clock, palms in the corners, a bust on a column, the mirror, a screen before the kitchen door
 prop('longcase_clock',U0+.3,2.0,fl,0,1.05);prop('mirror',U1-.02,11.6,1.75,PI,1.4);
 for(const [u,w] of [[U0+.55,W0+.6],[U1-.6,W0+.6],[-2.7,W0+.5],[2.7,W0+.5]])prop(abs(u)>5?'plant_tree':'plant_leafy',u,w,fl,PI/2,abs(u)>5?1.55:1.05,{tint:[.8,.95,.8]});
 box(R,-11.5,-10.9,W1-.9,W1-.3,fl,1.1,[.3,.27,.23],26);prop('bust',-11.2,W1-.6,fl+1.1,-PI/2,1.25);
 prop('screen',10.6,W1-1.4,fl,-PI/2-.4,1.1);
 // the light the open door throws on the pavement
 lamp(R(0,-.9,2.4),[1,.62,.34],.6,4,0)
}
// the piano: a grand's plan (x across, y from the keyboard's front back to the tail), a rim .36 deep, the lid shut on top
const PIANO=[[-.75,0],[.75,0],[.75,-.45],[.7,-.8],[.55,-1.12],[.3,-1.42],[.12,-1.72],[.02,-1.98],[-.08,-2.15],[-.28,-2.27],[-.5,-2.28],[-.68,-2.18],[-.75,-2.0]];
function piano(){
 const P=ORPH.piano,G=inner(RF,P.u,P.w,ORPH.floor,P.a),T=(x,y,z)=>G(y,x,z),z0=.62,z1=1.0,n=PIANO.length,c=[-.42,-1.0];
 for(let i=0;i<n;i++){const [ax,ay]=PIANO[i],[bx,by]=PIANO[(i+1)%n];if(i===0)continue;
  q(T(ax,ay,z1),T(bx,by,z1),T(bx,by,z0),T(ax,ay,z0),LAC,26);q(T(c[0],c[1],z1+.02),T(ax,ay,z1+.02),T(bx,by,z1+.02),T(bx,by,z1+.02),LAC,26);q(T(c[0],c[1],z0),T(ax,ay,z0),T(bx,by,z0),T(bx,by,z0),LAC,26)}
 q(T(-.75,0,z1+.02),T(.75,0,z1+.02),T(.75,-.18,z1+.02),T(-.75,-.18,z1+.02),LAC,26);
 // the keyboard: the key slip, white keys, black keys, the cheeks; the music desk folded down
 const K=inner(G,0,0,0,0),B=(x0,x1,y0,y1,za,zb,col,k=26)=>box(K,y0,y1,x0,x1,za,zb,col,k);
 B(-.75,.75,0,.32,.6,.72,LAC);B(-.69,.69,.02,.3,.72,.76,[.8,.76,.66],25);for(let i=0;i<36;i++){const x=-.66+i*1.32/36;if([1,4,8,11,15,18,22,25,29,32].includes(i%36))continue;B(x-.008,x+.008,.12,.3,.76,.79,LAC)}
 B(-.75,-.69,0,.32,.72,.84,LAC);B(.69,.75,0,.32,.72,.84,LAC);B(-.75,.75,-.02,.06,z1,z1+.05,LAC);
 // three legs with brass castors, the lyre and its pedals
 for(const [x,y] of [[-.62,-.12],[.62,-.12],[-.35,-2.05]]){B(x-.06,x+.06,y-.06,y+.06,.06,z0,LAC);cyl(T(x,y,0),T(x,y,.07),.05,.05,8,[.62,.44,.16],29,1)}
 B(-.12,.12,-.25,-.15,.06,z0,LAC);for(const x of [-.07,0,.07])B(x-.015,x+.015,-.12,.02,.08,.1,[.62,.44,.16],29);
 // the bench, nobody on it
 const BN=inner(G,.78,0,0,0);box(BN,-.2,.2,-.42,.42,.44,.52,LAC,26);box(BN,-.18,.18,-.4,.4,.52,.56,[.04,.03,.03],26);for(const [a,b] of [[-.16,-.38],[-.16,.38],[.16,-.38],[.16,.38]])box(BN,a-.03,a+.03,b-.03,b+.03,0,.44,LAC,26);
 // a candelabra on the lid where it curves, and its light
 prop('candelabra_small',P.u-.55,P.w-.85,ORPH.floor+z1+.02,P.a,1,{glow:2});roomLamp(P.u-.55,P.w-.85,1.65,FLAME,3,3.4,0,1);roomLamp(P.u+1.0,P.w-2.3,2.7,LAMPC,2.6,4.2,.5,0);glow(RF(P.u-.55,P.w-.85,ORPH.floor+1.4),[1,.6,.28],.24)}
// the window by the piano: its frame and glazing bars, the glass itself left out (the night shows through)
function orpheusWindow(F,V,u,BRASS){
 for(const e of [-1,1])box(F,u+e*1.05-(e>0?0:.2),u+e*1.05+(e>0?.2:0),V(-.3),V(-.12),.7,4.2,mul(BRASS,.45),8);
 box(F,u-1.25,u+1.25,V(-.3),V(-.12),.7,ORPH.sill,mul(BRASS,.45),8);box(F,u-1.25,u+1.25,V(-.3),V(-.12),ORPH.head,4.2,mul(BRASS,.45),8);
 for(const w of [-.35,.35])box(F,u+w-.03,u+w+.03,V(-.26),V(-.2),ORPH.sill,ORPH.head,[.05,.035,.02]);box(F,u-1.05,u+1.05,V(-.26),V(-.2),3.06,3.14,[.05,.035,.02])}

// ----- what moves: the doors, a key on the piano, the helmet and the gloves; drawn each frame with the road's own shader (world.js) -----
const DYN=new Bag();let dynVao=null,dynBuf=null;
function dynBuild(){
 const o=bag;bag=DYN;DYN.n=0;
 try{
  // the two leaves: dark wood, a round window in each, brass push plates, swung in about their outer edges
  const th=ROOM.door.q*1.55;
  for(const e of [-1,1]){const G=inner(RF,e*1.48,.04,0,e<0?th:PI-th),W=1.46;box(G,0,W,-.04,.04,ORPH.floor+.01,ORPH.lintel-.02,[.07,.035,.02],26);
   for(const d of [-1,1]){box(G,.18,W-.18,d*.045-.004,d*.045+.004,.25,.42,[.62,.44,.16],29);box(G,W-.3,W-.22,d*.045-.004,d*.045+.004,1.0,1.5,[.62,.44,.16],29);
    const c=[W/2,2.35],n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(r,t)=>G(c[0]+r*cos(t),d*.046,c[1]+r*sin(t));q(P(.26,a),P(.26,b),P(.31,b),P(.31,a),[.62,.44,.16],29);q(P(0,a),P(.26,a),P(.26,b),P(.26,b),[.5,.28,.12],7)}}}
  // the key: a silver tag on a ring, the key itself
  const K=ROOM.key;if(K&&K.on){const G=mkF(K.p,[sin(K.a),cos(K.a),0],[cos(K.a),-sin(K.a),0]),c=[1,1,1];box(G,-.03,.06,-.02,.02,0,.008,c,26);box(G,.06,.13,-.008,.008,0,.006,c,26);box(G,-.13,-.04,-.03,.03,0,.006,c,26)}
  const H=ROOM.helmet;if(H&&H.on)helmet(H);
  const Gl=ROOM.gloves;if(Gl&&Gl.on){const G=mkF(Gl.p,[sin(Gl.a),cos(Gl.a),0],[cos(Gl.a),-sin(Gl.a),0]);for(const x of [-.03,.03])box(G,-.1,.1,x-.028,x+.028,-.02,.02,[.02,.02,.022],26)}
 }finally{bag=o}}
// Eli's helmet: the race rider's own (helmet.js, cut out of elibt by helmet.py), so the one in his hands is the one on his head in the race.
// H.p: the middle of the shell; H.a: the way its visor faces, as a person's heading (x right, y forward, z up in its own frame)
let HELM=null;
function helmet(H){
 if(!HELM){const d=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)),p=new Int16Array(d(HELMESH.p).buffer),n=new Int8Array(d(HELMESH.nr).buffer),c=d(HELMESH.c),k=d(HELMESH.k);
  HELM={p,n,c:Array.from({length:HELMESH.n},(_,i)=>[0,1,2].map(j=>(c[i*3+j]/255)**2)),k}}
 const [X,Y,Z]=H.p,ca=cos(H.a)*(H.s||1),sa=sin(H.a)*(H.s||1),zs=H.s||1,{p,n,c,k}=HELM,W=(x,y,z)=>[X+x*ca+y*sa,Y-x*sa+y*ca,Z+z*zs],UV=[[0,0],[1,0],[1,1],[0,1]];
 for(let i=0;i<HELMESH.n;i++){const o=i*9,A=W(p[o]/1e3,p[o+1]/1e3,p[o+2]/1e3),B=W(p[o+3]/1e3,p[o+4]/1e3,p[o+5]/1e3),C=W(p[o+6]/1e3,p[o+7]/1e3,p[o+8]/1e3);
  const nx=n[i*3]/127,ny=n[i*3+1]/127;bag.quad([A,B,C,C],UV,[(nx*ca+ny*sa)/zs,(-nx*sa+ny*ca)/zs,n[i*3+2]/127],c[i],k[i])}}
function roomDyn(){
 if(!RF)return;if(!dynBuf){dynBuf=gl.createBuffer();dynVao=gl.createVertexArray();gl.bindVertexArray(dynVao);gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferData(gl.ARRAY_BUFFER,112*400,gl.DYNAMIC_DRAW);
  attr(0,3,gl.FLOAT,28,0);attr(1,2,gl.FLOAT,28,12);attr(2,3,gl.BYTE,28,20,true);attr(3,4,gl.UNSIGNED_BYTE,28,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadIx);gl.bindVertexArray(null)}
 if(hypot(eye[0]-RF.o[0],eye[1]-RF.o[1])>90)return;
 if(ROOM.dirty!==ROOM.t){ROOM.dirty=ROOM.t;dynBuild()}if(!DYN.n)return;
 gl.bindVertexArray(dynVao);gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(DYN.b,0,DYN.n*112),gl.DYNAMIC_DRAW);
 gl.drawElements(gl.TRIANGLES,min(DYN.n,maxQuads)*6,gl.UNSIGNED_INT,0);gl.bindVertexArray(null)}

// ----- where one can stand inside (room metres): the walls, and boxes and rounds the furniture keeps for itself -----
// [u0,u1,w0,w1] boxes and [u,w,r] rounds
function roomSolids(){
 const B=[],O=[],bt=ORPH.booth,P=ORPH.piano;
 // the piano and its bench
 B.push([P.u-.8,P.u+.8,P.w-2.35,P.w+.35],[P.u-.45,P.u+.45,P.w+.55,P.w+1.0]);
 // the bar, its stools, the back bar
 B.push([ORPH.bar-.62,ORPH.bar+.7,2.3,8.9],[ORPH.u1-.55,ORPH.u1,2.3,8.9]);
 // the booths: their backs and seats as a ring, the tables
 const ring=(cu,cw,r,a0,a1)=>{for(let t=a0;t<=a1+1e-3;t+=.18)O.push([cu+(r-.25)*sin(t),cw+(r-.25)*cos(t),.42])};
 ring(bt[0],bt[1],1.95,-2.05,2.05);ring(-7.6,11.3,1.45,-1.9,1.9);ring(7.6,11.3,1.45,-1.9,1.9);
 O.push([bt[0],bt[1],.85],[-7.6,11.3,.6],[7.6,11.3,.6]);
 for(const [u,w,a] of [[-3.2,7.0,.3],[3.4,6.5,-.2],[-8.4,6.3,.1],[6.6,3.3,.5],[-2.0,4.9,0]]){O.push([u,w,.58]);for(const e of [-1,1]){const ca=a+(e>0?0:PI);O.push([u-sin(ca)*.78,w-cos(ca)*.78,.28])}}
 // the clock, the palms, the bust, the screen
 O.push([ORPH.u0+.3,2.0,.35],[ORPH.u0+.55,ORPH.v0+.6,.45],[ORPH.u1-.6,ORPH.v0+.6,.45],[-2.7,ORPH.v0+.5,.35],[2.7,ORPH.v0+.5,.35]);B.push([-11.6,-10.8,ORPH.v1-1,ORPH.v1],[9.9,11.4,ORPH.v1-2,ORPH.v1]);
 return {B,O}}
let ROOMSOLID=null;
// can somebody stand at room metres u, w (r: how much room they need)
function roomFree(u,w,r=.26){if(!ROOMSOLID)ROOMSOLID=roomSolids();if(u<ORPH.u0+r||u>ORPH.u1-r||w<ORPH.v0+r-.02||w>ORPH.v1-r)return false;
 for(const [a,b,c,d] of ROOMSOLID.B)if(u>a-r&&u<b+r&&w>c-r&&w<d+r)return false;for(const [a,b,c] of ROOMSOLID.O)if(hypot(u-a,w-b)<c+r)return false;return true}
// the light somebody stands in, from six sides (racekit/rider.js stand()): inside, the room's lamps and its warm fill; outside, the street's lamps
// (world.js lampList) as the road's shader has them
let NEARLAMPS=null;
function sixAt(p,inside){
 const A=[0,0,0,0,0,0].map(()=>[0,0,0]),add6=(L,c)=>{const D=sub(L,p),d2=dot(D,D),n=unit(D);return [D,d2,n]};
 const put=(D,n,col,g)=>{for(let i=0;i<3;i++){const k=n[i]>0?2*i:2*i+1,w=abs(n[i])*g;for(let j=0;j<3;j++)A[k][j]+=col[j]*w}};
 if(inside){const L=ROOM.u.L;for(let i=0;i<24;i++){const r=L[i*8+3];if(r<=0)break;const D=[L[i*8]-p[0],L[i*8+1]-p[1],L[i*8+2]-p[2]],d2=dot(D,D);const f=max(0,1-(d2/(r*r))**2)**2;if(!f)continue;put(D,unit(D),[L[i*8+4],L[i*8+5],L[i*8+6]],.4*f/(d2+2.2))}}
 else{if(!NEARLAMPS){const o=RF.o;NEARLAMPS=lampList.filter(([q,c,pw,r,dn,tn])=>!tn&&hypot(q[0]-o[0],q[1]-o[1])<90)}
  for(const [q,c,pw,r] of NEARLAMPS){const D=sub(q,p),d2=dot(D,D);if(d2>r*r)continue;const f=max(0,1-(d2/(r*r))**2)**2;put(D,unit(D),mul(c,pw*GAIN),f/(d2+5))}}
 const amb=inside?[.075,.04,.03]:[.1,.11,.14],out=[];for(let k=0;k<6;k++)for(let j=0;j<3;j++)out.push(min(inside?1.25:2.4,A[k][j]*.9+amb[j]*(k===4?.5:.32)+.02));return out}
