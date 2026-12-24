// ---------- AQUARIUS: inside Naomi's garage, dressed (garage-interior, polish wave 4, 23 Dec 2026) ----------
// A lived-in rural shop where a gifted mechanic works and races. The floor is the one she has just done (sun-garage-door: "Naomi did the floor"), so it stays
// clean: everything here is on the walls, the benches, the shelves, the fridge and up in the roof. garage.js builds the shell and the big pieces (the lift, the
// bench and its pegboard, the chests, the machines, the tyre rack, the sofa). shopLife() at the end of this file is w4-boatyards' first pass (her desk, the
// rafters' load, the bench's cans; handed over with this file, restored here word for word from the 17:36 pack), called from boatyard.js boatyardLife().
// gdDress() is this specialist's second pass, called from build.js buildRoad() after garage(). Added there:
//  - the light: fluorescent fittings hung from the tie beams (two tubes each, one a little dimmer), and the day standing in the roll-up door's mouth
//  - her racing: the lap board by the door (Harbor Grade to the top, her best a minute twenty-six, road: aquarius), a shelf of trophies over the hooks,
//    race photos, the hill climb banner over the machines, her leathers on the back wall, helmets and gloves on pegs, spare wheels hung up
//  - the work: shop manuals and a cork board of job sheets over the desk, a parts washer, a louvred panel of parts bins, rags, a unit heater, the
//    outlets and their conduit, a paper-towel roll at the bench, a socket tray and spanners on the bench
//  - the waiting: the coffee maker and the mugs on top of the fridge
// Pictures: painted at load into the four unused corners of the shop's 1024 atlas (SHOP in garage.js, painted by shopArt in build.js), with texSubImage2D,
// so no other file's pictures move. Trophies and manuals: Poly Haven brass goblets and books (CC0) via garage-props.py -> garage-props.js (GPROPS).
// Walls (inner faces): front x -14.12 (the roll-up door at s -62, the small door at -57), back x -26.88, bench end s -73.88, sofa end s -54.12.
const GDRESS={on:1,
 // free corners of the shop atlas (pixels): A 512x64 the banner, B 128x176 two race photos, C 384x128 the lap board, D 128x86 the summit photo
 art:{A:[0,384,512,448],B:[0,528,128,704],C:[128,576,512,704],D:[512,618,640,704]}};
// what stands on the floor: the parts washer against the back wall (people.js blocks())
GA.props.push([-57.35,-56.15,-26.15,-26.9]);
// the fluorescent fittings light the shop too: shopLight() (garage.js) reads SHOPLAMPS when the inside is built, so the six fittings join the three
// enamel lamps there, softer and wider: [s, x, z, power, radius, tube] (garage.js draws no enamel shade for a tube)
if(typeof SHOPLAMPS==='object')for(const s of [-69,-64,-59])for(const x of [-16.6,-23.3])SHOPLAMPS.push([s,x,3.9,.6,2.7,1]);
const gdUV=(r,y0=0,y1=1)=>{const h=r[3]-r[1];return [(r[0]+1.5)/1024,(r[1]+h*y0+1.5)/1024,(r[2]-1.5)/1024,(r[1]+h*y1-1.5)/1024]};
// ---- the pictures: painted into the shop's atlas after shopArt() has uploaded it
function gdArt(){if(typeof textures!=='object'||!textures.shop)return;
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]},R=GDRESS.art;
 const put=(r,c)=>{gl.bindTexture(gl.TEXTURE_2D,textures.shop);gl.texSubImage2D(gl.TEXTURE_2D,0,r[0],r[1],gl.RGBA,gl.UNSIGNED_BYTE,c)};
 const grain=(g,w,h,n,a,col)=>{g.save();g.globalAlpha=a;g.fillStyle=col;for(let i=0;i<n;i++)g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2);g.restore()};
 // C: the lap board. Harbor Grade to the top, in marker: her own times coming down to the minute twenty-six (circled), the V-Rods' for scale
 {const [c,g]=cv(384,128);g.fillStyle='#f4f4f0';g.fillRect(0,0,384,128);
  const gr=g.createLinearGradient(0,0,384,128);gr.addColorStop(0,'rgba(120,130,140,.10)');gr.addColorStop(.6,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(90,100,110,.12)');g.fillStyle=gr;g.fillRect(0,0,384,128);
  g.save();g.globalAlpha=.10;g.fillStyle='#5a6a8a';for(let i=0;i<6;i++){g.beginPath();g.ellipse(40+Math.random()*300,20+Math.random()*90,30+Math.random()*40,6+Math.random()*8,-.1,0,TAU);g.fill()}g.restore();   // old wiping
  const hand=(t,x,y,col,s,rot=-.02)=>{g.save();g.translate(x,y);g.rotate(rot);g.font='italic bold '+s+'px Georgia';g.fillStyle=col;g.textAlign='left';g.textBaseline='middle';g.fillText(t,0,0);g.restore()};
  hand('HARBOR GRADE \u2192 top',12,16,'#1d3f8a',19);g.strokeStyle='#1d3f8a';g.lineWidth=2;g.beginPath();g.moveTo(12,28);g.lineTo(196,26);g.stroke();
  hand('9/3',14,48,'#222',16);hand('1:28.1',70,48,'#222',17);hand('9/24',14,72,'#222',16);hand('1:27.0',70,72,'#222',17);hand('10/8',14,98,'#222',16);hand('1:26.4',70,98,'#b02a1c',19);
  g.strokeStyle='#b02a1c';g.lineWidth=2.2;g.beginPath();g.ellipse(102,98,40,15,-.05,0,TAU);g.stroke();hand('best',150,104,'#b02a1c',14,-.12);
  g.strokeStyle='#888';g.lineWidth=1.5;g.beginPath();g.moveTo(205,40);g.lineTo(203,118);g.stroke();
  hand('ODELL',216,48,'#1a5a3a',15);hand('1:38',300,48,'#1a5a3a',16);hand('PRU',216,72,'#1a5a3a',15);hand('1:41',300,72,'#1a5a3a',16);hand('(V-Rods)',216,92,'#1a5a3a',12);
  hand('lean later!',248,112,'#b02a1c',13,-.06);hand('N.',338,16,'#b02a1c',17);
  put(R.C,c)}
 // A: the hill climb banner, printed vinyl gone soft at the eyelets
 {const [c,g]=cv(512,64);g.fillStyle='#173327';g.fillRect(0,0,512,64);for(let i=0;i<8;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f1ece0':'#111';g.fillRect(i*8,j*16,8,16);g.fillRect(448+i*8,j*16,8,16)}
  g.textAlign='center';g.textBaseline='middle';g.font='bold 27px Arial';g.fillStyle='#f3ecd8';g.fillText('BLACKWOOD  HILL  CLIMB',256,22,370);g.font='bold 15px Arial';g.fillStyle='#e8a040';g.fillText('600 CLASS  \u00b7  1ST  \u00b7  2005',256,48,370);
  g.fillStyle='#d8d0b8';for(const x of [70,442])for(const y of [6,58]){g.beginPath();g.arc(x,y,3,0,TAU);g.fill()}grain(g,512,64,900,.16,'#000');put(R.A,c)}
 // B: two race photos, prints gone warm: her (white helmet, the red line) with a knee down on the Grade; the podium, a cup in the middle
 {const [c,g]=cv(128,176);const photo=(y,f)=>{g.save();g.translate(0,y);g.fillStyle='#efe9da';g.fillRect(0,0,128,88);g.beginPath();g.rect(5,5,118,78);g.clip();f();g.restore();g.save();g.globalAlpha=.16;g.fillStyle='#c08a3a';g.fillRect(0,y,128,88);g.restore()};
  photo(0,()=>{const s=g.createLinearGradient(0,5,0,60);s.addColorStop(0,'#8eb4cc');s.addColorStop(1,'#d8cdb0');g.fillStyle=s;g.fillRect(0,0,128,88);g.fillStyle='#5b6b3a';g.beginPath();g.moveTo(0,40);g.quadraticCurveTo(50,28,128,36);g.lineTo(128,88);g.lineTo(0,88);g.fill();
   g.fillStyle='#4a4a4a';g.beginPath();g.moveTo(0,88);g.quadraticCurveTo(40,50,128,58);g.lineTo(128,72);g.quadraticCurveTo(60,66,30,88);g.fill();g.strokeStyle='#ddd';g.lineWidth=1;g.setLineDash([5,5]);g.beginPath();g.moveTo(14,88);g.quadraticCurveTo(52,58,128,65);g.stroke();g.setLineDash([]);
   g.save();g.translate(68,62);g.rotate(-.55);g.fillStyle='#1a1a1c';g.fillRect(-20,-4,40,9);g.beginPath();g.arc(-16,6,8,0,TAU);g.arc(16,6,8,0,TAU);g.fill();g.fillStyle='#e8e6e0';g.fillRect(-12,-11,22,8);g.fillStyle='#202024';g.fillRect(-4,-20,10,12);
   g.fillStyle='#f2f0ea';g.beginPath();g.arc(2,-24,6,0,TAU);g.fill();g.fillStyle='#c0281c';g.fillRect(-4,-26,12,2);g.restore()});
  photo(88,()=>{g.fillStyle='#6e7f88';g.fillRect(0,0,128,88);g.fillStyle='#2b4a6a';g.fillRect(0,8,128,18);g.fillStyle='#e9e2cc';g.font='bold 10px Arial';g.textAlign='center';g.fillText('BLACKWOOD',64,18);
   g.fillStyle='#d9d2c2';g.fillRect(14,58,30,30);g.fillRect(49,48,30,40);g.fillRect(84,64,30,24);g.fillStyle='#1d1e22';for(const [x,y] of [[29,58],[64,48],[99,64]]){g.fillRect(x-6,y-22,12,22);g.beginPath();g.arc(x,y-27,6,0,TAU);g.fill()}
   g.fillStyle='#e0b040';g.beginPath();g.moveTo(58,20);g.lineTo(70,20);g.lineTo(67,30);g.lineTo(61,30);g.fill();g.fillRect(63,30,3,6)});
  put(R.B,c)}
 // D: the six of them at the summit lay-by under the mast, bikes behind
 {const [c,g]=cv(128,86);g.fillStyle='#efe9da';g.fillRect(0,0,128,86);g.save();g.beginPath();g.rect(5,5,118,70);g.clip();const s=g.createLinearGradient(0,5,0,50);s.addColorStop(0,'#9cbcd4');s.addColorStop(1,'#e6dcc0');g.fillStyle=s;g.fillRect(0,0,128,86);
  g.fillStyle='#b49a5a';g.beginPath();g.moveTo(0,46);g.quadraticCurveTo(64,36,128,44);g.lineTo(128,86);g.lineTo(0,86);g.fill();g.strokeStyle='#555';g.lineWidth=1;g.beginPath();g.moveTo(100,10);g.lineTo(100,42);g.moveTo(96,42);g.lineTo(100,10);g.lineTo(104,42);g.stroke();
  for(let i=0;i<5;i++){const x=16+i*22;g.fillStyle=['#1d2a44','#e8e6e0','#b8241c','#2a2b2e','#3c5a3e'][i];g.fillRect(x-9,52,20,9);g.fillStyle='#151515';g.beginPath();g.arc(x-6,62,4,0,TAU);g.arc(x+8,62,4,0,TAU);g.fill()}
  for(let i=0;i<6;i++){const x=14+i*20;g.fillStyle=['#2a2a2e','#3a3530','#1d1e22','#4a3a30','#262628','#30302c'][i];g.fillRect(x-4,48,8,16);g.fillStyle='#d8b898';g.beginPath();g.arc(x,45,3.4,0,TAU);g.fill()}
  g.restore();g.fillStyle='#555';g.font='italic 8px Georgia';g.textAlign='left';g.fillText('summit, Aug 05',8,82);g.save();g.globalAlpha=.14;g.fillStyle='#c08a3a';g.fillRect(0,0,128,86);g.restore();put(R.D,c)}
 gl.bindTexture(gl.TEXTURE_2D,textures.shop);gl.generateMipmap(gl.TEXTURE_2D)}
// a prop from garage-props.js (Poly Haven, CC0): its foot on the floor at (s, x, z), facing a, scale k; material k (22 matte, 27 metal)
const GPB={};
function gdProp(n,s,x,a,k=1,tint=[1,1,1],z=0,mat=22){if(typeof GPROPS!=='object'||!GPROPS[n])return;const e=GPROPS[n];let P=GPB[n];if(!P){const raw=atob(e.v),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);P=GPB[n]={b,dv:new DataView(b.buffer)}}
 const {b,dv}=P,lo=e.min,ex=[0,1,2].map(i=>e.max[i]-e.min[i]),G=Fr(s,x,a,z),R=12,cx=lo[0]+ex[0]/2,cy=lo[1]+ex[1]/2;
 const pt=i=>{const X=lo[0]+dv.getUint16(i*R,true)/65535*ex[0],Y=lo[1]+dv.getUint16(i*R+2,true)/65535*ex[1],Z=lo[2]+dv.getUint16(i*R+4,true)/65535*ex[2];return G((X-cx)*k,(Y-cy)*k,(Z-lo[2])*k)};
 const nr=i=>{const X=dv.getInt8(i*R+6)/127,Y=dv.getInt8(i*R+7)/127,Z=dv.getInt8(i*R+8)/127,o=G(0,0,0),u=sub(G(1,0,0),o),v=sub(G(0,1,0),o);return unit([u[0]*X+v[0]*Y,u[1]*X+v[1]*Y,Z])};
 for(let i=0;i<e.n;i+=3){const c=[0,0,0];for(let j=0;j<3;j++)for(let m=0;m<3;m++)c[m]+=b[(i+j)*R+9+m]/255/3*tint[m];K.tri(pt(i),pt(i+1),pt(i+2),[0,0],[0,0],[0,0],c,mat,nr(i))}}
// small shapes: a ball (helmets, the coffee pot), a disc (wheels, the clock), a picture on a wall seen from +v
function gdBall(F,u,v,z,ru,rv,rz,c,k=22,n=8,cut=-1){const P=(i,j)=>{const a=TAU*i/n,b=PI*(j/n-.5);return [cos(b)*cos(a),cos(b)*sin(a),sin(b)]};
 for(let j=0;j<n;j++){const b0=PI*(j/n-.5),b1=PI*((j+1)/n-.5);if(sin(b1)<cut)continue;for(let i=0;i<n;i++){const p=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];K.q4(...p.map(d=>F(u+d[0]*ru,v+d[1]*rv,z+d[2]*rz)),[0,0],[0,0],[0,0],[0,0],c,k,p.map(d=>unit(sub(F(d[0],d[1],d[2]),F(0,0,0)))))}}}
function gdDisc(C,ax,r,c,k=22,n=16,r0=0){const t=unit(ax),u=unit(cross(t,abs(t[2])>.9?[1,0,0]:[0,0,1])),v=cross(u,t),o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));
 for(let i=0;i<n;i++){const a=o(i),b=o(i+1);if(r0>0)K.q(add(C,mul(a,r0)),add(C,mul(b,r0)),add(C,mul(b,r)),add(C,mul(a,r)),c,k,[0,0,1,1],t);else K.tri(C,add(C,mul(b,r)),add(C,mul(a,r)),[0,0],[0,0],[0,0],c,k,t)}}
function gdPic(F,u,z,w,h,uv,v=.004,k=24){K.q(F(u+w/2,v,z+h/2),F(u-w/2,v,z+h/2),F(u-w/2,v,z-h/2),F(u+w/2,v,z-h/2),[1,1,1],k,uv,unit(sub(F(0,1,0),F(0,0,0))))}
// the walls' frames: u along the wall, v into the shop, z up
const gdFront=s=>Fr(s,-14.12,-PI/2),gdBack=s=>Fr(s,-26.88,PI/2),gdBenchEnd=x=>Fr(-73.88,x,0),gdSofaEnd=x=>Fr(-54.12,x,PI);
// ---- the big pieces garage.js hands over (its guards call these in its own place, under its own LIT): a roll cab, the bike lift, the engine on its stand
// a roll cab and its top box: deep red enamel, drawers with dark reveals and full-width aluminium pulls, a black mat on top, casters, a side handle,
// the maker's plate, scuffs at the kick. (s, x): its middle; rot as Fr (rot 0: the drawers face +s)
function gdChest(s,x,rot){const {box,post}=K,T=Fr(s,x,rot),RD=[.56,.075,.055],RD2=[.62,.09,.065],GAP=[.05,.045,.045],AL=[.80,.81,.82];
 for(const u of [-.47,.47])for(const v of [-.22,.22]){post(T(u,v,.12),T(u,v,.09),.03,[.3,.3,.32],6,.03,27);const c=T(u,v+.02,.055),ax=sub(T(1,0,0),T(0,0,0));post(add(c,mul(ax,-.02)),add(c,mul(ax,.02)),.05,[.12,.12,.13],10,.05,22)}
 box(T,-.55,-.3,.12,.55,.29,1.02,RD,27);box(T,-.54,.29,.13,.54,.298,1.01,GAP,22);box(T,-.555,-.305,.12,.555,.3,.16,[.20,.20,.22],27);   // body, the reveal behind the fronts, the kick plate
 let z=.17;for(const h of [.2,.15,.12,.1,.1,.08,.08]){box(T,-.53,.298,z,.53,.316,z+h-.012,RD2,27);box(T,-.46,.316,z+h-.05,.46,.336,z+h-.03,AL,27);box(T,-.46,.316,z+h-.03,.46,.32,z+h-.022,AL,27);z+=h}
 box(T,-.565,-.31,1.02,.565,.315,1.05,[.07,.07,.075],22);                                            // the mat
 box(T,-.5,-.27,1.05,.5,.22,1.42,RD,27);box(T,-.49,.22,1.06,.49,.226,1.41,GAP,22);z=1.065;for(const h of [.07,.07,.09,.1]){box(T,-.48,.226,z,.48,.24,z+h-.01,RD2,27);box(T,-.42,.24,z+h-.035,.42,.256,z+h-.02,AL,27);z+=h}
 box(T,-.51,-.28,1.42,.51,.235,1.47,RD,27);box(T,-.515,.2,1.42,.515,.24,1.435,AL,27);box(T,-.1,.241,1.38,.1,.245,1.405,[.85,.85,.86],27);   // the lid, its trim, the plate
 for(const e of [-1,1])box(T,e*.5-.02,-.25,1.475,e*.5+.02,.2,1.49,AL,27);
 post(T(-.6,-.2,.95),T(-.6,.2,.95),.013,AL,6,.013,27);for(const v of [-.2,.2])post(T(-.55,v,.95),T(-.6,v,.95),.012,AL,5,.012,27);
 box(T,-.53,.317,.18,-.4,.318,.24,[.42,.40,.38],22);box(T,.3,.317,.2,.38,.318,.23,[.40,.38,.36],22);                        // scuffs
 box(T,-.4,-.305,.7,.4,-.32,.75,[.62,.63,.65],27);for(let i=0;i<6;i++)box(T,-.34+i*.12,-.321,.715,-.29+i*.12,-.323,.735,[.1,.1,.1],22);post(T(.42,-.31,.72),T(.5,-.33,.12),.008,[.1,.1,.1],4);box(T,-.45,-.305,.86,-.1,-.33,.97,[.5,.52,.54],27);box(T,.05,-.301,.3,.45,-.302,.62,[.40,.06,.045],27);box(T,.25,.317,.55,.37,.318,.61,[.92,.78,.2],22);box(T,-.35,.241,1.25,-.22,.242,1.31,[.18,.32,.55],22)}                     // two stickers
// the bike lift under the eleventh machine: a scissor table, deck at .76 as before (the machine stands on it), ramp stowed, the foot pump
function gdTable(){const {box,post}=K,T=Fr(-69.2,-21.5,PI/2),ST=[.30,.31,.33],BL=[.16,.20,.28];
 for(const u of [-.38,.38])box(T,u-.05,-1.15,0,u+.05,1.15,.08,BL,27);for(const v of [-1.1,1.1])box(T,-.4,v-.04,0,.4,v+.04,.06,BL,27);
 for(const u of [-.34,.34]){post(T(u,-.95,.08),T(u,.95,.64),.03,BL,6,.03,27);post(T(u,.95,.08),T(u,-.95,.64),.03,BL,6,.03,27);post(T(u,0,.36),T(u+(u>0?.04:-.04),0,.36),.04,ST,8,.04,27)}
 post(T(0,-.5,.1),T(0,.2,.6),.05,[.55,.56,.58],8,.05,27);post(T(0,-.5,.1),T(0,-.1,.4),.065,[.22,.22,.24],8,.065,27);
 box(T,-.48,-1.28,.64,.48,1.28,.7,BL,27);box(T,-.5,-1.3,.7,.5,1.3,.76,[.50,.52,.54],27);for(const e of [-1,1])box(T,e*.5-.02,-1.3,.76,e*.5+.02,1.3,.79,[.46,.48,.5],27);
 for(let i=0;i<14;i++)box(T,-.46,-1.25+i*.18,.761,.46,-1.25+i*.18+.02,.764,[.42,.44,.46],27);   // the deck's tread bars
 for(const v of [-1.0,1.0])for(const e of [-1,1])post(T(e*.47,v,.8),T(e*.47,v,.83),.02,[.7,.7,.72],6,.02,27);   // tie-down rings
 {const p=T(.58,.9,.04);box(T,.5,.8,.02,.75,1.0,.06,[.12,.12,.13],22);post(p,T(.62,.9,.2),.015,[.12,.12,.13],4)}}
// the engine on its stand by the bench: an inline four out of one of her machines. A tripod on casters, the head of the stand, the crankcase with its
// side covers, the barrels in black with bright fin edges, the head, the cam cover polished, four exhaust stubs, the clutch cover
function gdEngine(){const {box,post}=K,T=Fr(-69.2,-16.85,0),SB=[.20,.33,.56],AL=[.40,.41,.42],BK=[.07,.07,.08],PO=[.58,.58,.60];
 for(const a of [.3,2.4,4.5]){const e=[cos(a)*.5,sin(a)*.5];post(T(0,0,.08),T(e[0],e[1],.06),.028,SB,6,.028,27);post(T(e[0],e[1],.06),T(e[0],e[1],.02),.03,[.2,.2,.2],8,.03,22)}
 post(T(0,0,.06),T(0,0,.62),.035,SB,8,.035,27);post(T(0,0,.62),T(0,-.18,.72),.032,SB,8,.032,27);post(T(0,-.18,.72),T(0,-.18,.78),.07,SB,10,.07,27);
 const E=Fr(-69.2-.02,-16.85,0,.78),cs=(a,b,c,d,e,f,col,k=27)=>box(E,a,b,c,d,e,f,col,k);
 cs(-.26,-.14,0,.26,.18,.22,AL);for(const e of [-1,1]){const C=E(e*.265,.02,.1),ax=sub(E(e,0,0),E(0,0,0));gdDisc(C,ax,.11,AL,27,14);post(C,add(C,mul(ax,.012)),.11,AL,14,.1,27)}   // the crankcase and its covers
 cs(-.2,-.08,.22,.2,.12,.26,AL);for(let i=0;i<7;i++){const z=.26+i*.035;cs(-.21,-.09,z,.21,.13,z+.022,BK);cs(-.212,.13,z,.212,.135,z+.022,[.34,.35,.36])}   // the barrels: fins, their edges catching the light
 cs(-.2,-.08,.5,.2,.12,.58,AL);cs(-.21,-.09,.58,.21,.13,.64,PO);for(let i=0;i<4;i++){const u=-.15+i*.1;post(E(u,.13,.55),E(u,.19,.52),.02,[.26,.22,.24],6,.02,27);post(E(u,.19,.52),E(u,.21,.46),.02,[.22,.19,.21],6,.02,27);gdDisc(E(u,.21,.46),sub(E(u,.21,.4),E(u,.21,.46)),.02,[.03,.03,.03],22,6)}   // head, cam cover, exhaust stubs
 for(let i=0;i<4;i++)post(E(-.15+i*.1,-.08,.55),E(-.15+i*.1,-.15,.58),.025,BK,6,.03,22);   // inlet stubs
 cs(-.12,-.16,-.05,.12,.14,0,[.30,.30,.31]);post(E(-.26,-.1,.02),E(-.26,-.1,-.12),.012,[.1,.1,.1],4)}   // the sump, a hose
// ---- the shop's light (garage.js shopLight() hands over to this when it is loaded): the colour and, in alpha, the light of each corner of an indoor surface.
// Warm pools under the three enamel lamps, cooler and tighter ones under the six fluorescent fittings, the day in the roll-up door's mouth and at the six-pane
// windows, darker corners and roof. Contrast, not one flat level: a little light everywhere (.13), the rest from somewhere
const GDWIN=[[-73.9,-17.5],[-73.9,-23.5],[-54.1,-17.5],[-54.1,-23.5]];
function gdLight(w,c){const o=wp(A.door,0,0),h=heading(A.door),dx=w[0]-o[0],dy=w[1]-o[1],s=A.door+dx*sin(h)+dy*cos(h),x=dx*cos(h)-dy*sin(h),z=w[2]-YZ;
 let Wm=0,Cl=0;for(const [ls,lx,lz,pw,r,tube] of SHOPLAMPS){const d2=(s-ls)**2+(x-lx)**2+((z-lz)*1.6)**2,e=pw*exp(-d2/(r*r));if(tube)Cl+=e;else Wm+=e}
 let D=DOORL(s,x,z)*1.7+.55*sm(GA.doorW/2+2.6,GA.doorW/2-.2,abs(s-GA.door))*sm(-9,-.2,x-GA.x[0])*(1-sm(.5,3.5,z))*.35;
 const sq=v=>v*v;for(const [ws,wx] of GDWIN)D+=.30*exp(-sq((s-ws)/2.6)-sq((x-wx)/1.5)-sq((z-1.7)/2.4));D+=.26*exp(-sq((s+72.8)/1.4)-sq((x-GA.x[0])/2.4)-sq((z-1.6)/2.2));
 const [s0,s1]=GA.s,[x0,x1]=GA.x,wall=min(s-s0,s1-s,x0-x,x-x1),corner=sm(0,2.4,wall);
 let L=(.13+Wm*.8+Cl+D)*(.52+.48*corner)*(1-.42*sm(GA.H-.6,GA.H+GA.rise,z));
 const all=Wm*.8+Cl+D+.13,q=Cl/all,d=D/all,t=[mix(1.05,.91,q)*mix(1,.98,d),mix(.98,.99,q),mix(.90,1.08,q)*mix(1,1.04,d)];
 const ka=clamp(L),kc=sqrt(max(1,L));return [c[0]*t[0]*kc,c[1]*t[1]*kc,c[2]*t[2]*kc,ka]}
// a real two-post lift in place of garage.js's (same posts at u = ±1.6, the same beam height, the oil drain and the creeper kept): posts of dark blue-grey
// painted steel on grey base plates and anchor bolts, each with its hydraulic cylinder, chrome ram and chain over the sheave, the lock ladder down the slot;
// the overhead bar with its foam safety bumper and limit switch, the equaliser cables; the power unit with its motor, reservoir and control box (green up
// button, lowering lever), the hose up and over. u across the car (-s), v along it (toward the street)
function gdLift(){const {box,post}=K,L_=K.frameAt(wp(...GA.lift,0),heading(GA.lift[0])+PI/2),PC=[.15,.19,.25],PCd=[.11,.13,.17],GR=[.30,.31,.32],CH=[.82,.83,.85],BK=[.06,.06,.07];
 for(const e of [-1,1]){const u=e*1.6;
  box(L_,u-.26,-.34,0,u+.26,.34,.025,GR,27);for(const a of [-.2,.2])for(const b of [-.27,.27])post(L_(u+a,b,.025),L_(u+a,b,.05),.018,[.5,.5,.52],6,.018,27);
  box(L_,u-.17,-.19,.025,u+.17,-.15,3.9,PC,27);box(L_,u-.17,.15,.025,u+.17,.19,3.9,PC,27);box(L_,u+e*.13,-.19,.025,u+e*.17,.19,3.9,PC,27);   // the column: a channel open to the car
  box(L_,u+e*.1,-.15,.03,u+e*.13,.15,3.9,PCd,27);for(let z=.45;z<3.6;z+=.09)box(L_,u+e*.095,-.04,z,u+e*.1,.04,z+.05,[.04,.04,.05],27);   // the lock ladder in the slot
  const cu=u+e*.27;post(L_(cu,0,.03),L_(cu,0,2.3),.055,BK,10,.055,27);post(L_(cu,0,2.3),L_(cu,0,3.05),.028,CH,8,.028,27);gdDisc(L_(cu,0,3.06),[0,0,1],.07,GR,27,10);   // cylinder, ram, sheave
  post(L_(cu-e*.03,.06,3.06),L_(u-e*.02,.06,1.1),.012,[.25,.25,.26],4,.012,27);post(L_(cu-e*.03,-.06,3.06),L_(u-e*.02,-.06,1.1),.012,[.25,.25,.26],4,.012,27);   // the chains
  box(L_,u-.17,-.2,3.6,u+.17,.2,3.9,PC,27);
  box(L_,u-.06,.19,1.3,u+.06,.192,1.42,[.80,.66,.16],22);box(L_,u-.05,.192,1.32,u+.05,.193,1.4,[.08,.08,.08],22)}   // one warning label each
 box(L_,-1.78,-.13,3.92,1.78,.13,4.1,PC,27);box(L_,-1.7,-.11,3.72,1.7,.11,3.84,[.08,.08,.09],22);box(L_,-1.7,-.112,3.75,1.7,-.111,3.77,[.62,.54,.18],22);   // the bar, the bumper, a thin stripe
 box(L_,.2,-.16,3.82,.36,-.08,3.92,GR,27);post(L_(-1.6,-.15,3.98),L_(1.6,-.15,3.98),.008,[.55,.56,.58],4,.008,27);post(L_(-1.6,.15,3.98),L_(1.6,.15,3.98),.008,[.55,.56,.58],4,.008,27);   // limit switch, equaliser cables
 // the power unit on the street side of the right-hand post: motor, reservoir, the control box with its button and lever, the hose up and over
 box(L_,1.82,-.32,.55,2.16,.02,.62,GR,27);box(L_,1.84,-.3,.62,2.14,0,1.05,[.55,.56,.55],27);post(L_(1.99,-.15,1.05),L_(1.99,-.15,1.42),.11,BK,12,.11,27);gdDisc(L_(1.99,-.15,1.42),[0,0,1],.11,BK,27,12);
 box(L_,1.8,.2,1.35,1.98,.3,1.62,[.70,.72,.72],27);post(L_(1.89,.3,1.55),L_(1.89,.33,1.55),.025,[.1,.7,.2],8,.025,22);post(L_(1.89,.3,1.43),L_(1.89,.38,1.38),.01,BK,4);
 post(L_(1.86,-.2,1.0),L_(1.86,-.2,3.92),.016,BK,5,.016,22);post(L_(1.86,-.2,3.92),L_(-1.86,-.2,3.92),.016,BK,5,.016,22);post(L_(-1.86,-.2,3.92),L_(-1.86,-.2,2.3),.016,BK,5,.016,22);
 // the oil drain under it (a dark steel tank on casters, the funnel), the creeper
 {const o=L_(-.4,-1.6,0);for(let i=0;i<3;i++){const a=i*TAU/3;post(add(o,[cos(a)*.22,sin(a)*.22,0]),add(o,[cos(a)*.22,sin(a)*.22,.07]),.035,[.15,.15,.15],8,.035,22)}
  post(add(o,[0,0,.07]),add(o,[0,0,.5]),.25,[.14,.15,.16],12,.25,27);post(add(o,[0,0,.5]),add(o,[0,0,.85]),.035,[.55,.56,.58],6,.035,27);post(add(o,[0,0,.85]),add(o,[0,0,1.02]),.07,[.16,.17,.18],12,.3,27)}
 {const T=Fr(GA.lift[0]+2.6,-16.4,.5);box(T,-.25,-.55,.1,.25,.55,.16,[.22,.23,.25],27);for(const u of [-.2,.2])for(const v of [-.45,.45])post(T(u,v,.03),T(u,v,.1),.04,RUBBER,6);box(T,-.22,.2,.16,.22,.5,.2,[.14,.14,.15],22)}}
// the lift's carriages and swing arms (the piece that rises with the car; garage.js piecesBuild): dark steel carriages in the posts' slots, two-stage
// telescopic arms from a pivot on each, round rubber pads on screw stands where the car's jacking points are (u ±.6, v ±1.25), as before
function gdArms(F){const {box,post}=K,ST=[.34,.36,.40],ST2=[.48,.50,.53];
 for(const e of [-1,1]){box(F,e*1.6-.12,-.3,-.1,e*1.6+.12,.3,.46,[.13,.15,.19],16);
  for(const v of [-1.25,1.25]){const sv=v>0?1:-1,P=F(e*1.48,sv*.22,.05),M=F(e*1.0,sv*.75,.05),Q=F(e*.6,v,.05);post(P,F(e*1.48,sv*.22,.12),.06,[.2,.2,.22],8,.06,16);
   post(P,M,.055,ST,4,.055,16);post(M,Q,.04,ST2,4,.04,16);post(Q,F(e*.6,v,.13),.03,[.6,.6,.62],8,.03,16);post(F(e*.6,v,.13),F(e*.6,v,.18),.08,RUBBER,12,.08,16);gdDisc(F(e*.6,v,.18),[0,0,1],.08,[.14,.14,.14],16,12)}}}
// the fridge by the sofa (garage.js hands over): an old two-door, cream enamel gone yellow, rounded top edge, the freezer door over the main one with
// their chrome handles, the kick grille, magnets and a few things held by them: a takeaway menu, a photo, a race entry, her nephew's drawing of a bike
function gdFridge(){const {box,post}=K,T=Fr(-54.75,-18.9,PI),CR=[.86,.83,.74],CRd=[.74,.71,.63],CH=[.80,.81,.83];
 box(T,-.33,-.31,.06,.33,.31,1.38,CR,27);for(let i=0;i<5;i++){const a=i/4*PI/2;box(T,-.33,-.31,1.38,.33,.31-.06*(1-cos(a))-.0,1.38+.06*sin(a),CR,27)}box(T,-.31,-.3,0,.31,.29,.06,[.12,.12,.13],22);
 for(let i=0;i<8;i++)box(T,-.28+i*.07,.29,.015,-.25+i*.07,.3,.05,[.05,.05,.05],22);
 box(T,-.325,.31,.08,.325,.335,.96,CR,27);box(T,-.325,.31,.99,.325,.335,1.36,CR,27);box(T,-.33,.312,.96,.33,.315,.99,CRd,27);   // the doors, the gap between
 for(const [z0,z1] of [[.62,.92],[1.03,1.22]]){post(T(.27,.37,z0),T(.27,.37,z1),.014,CH,6,.014,27);for(const z of [z0,z1])post(T(.27,.335,z),T(.27,.37,z),.012,CH,5,.012,27)}
 const mag=(u,z,c)=>{box(T,u-.018,.335,z-.018,u+.018,.347,z+.018,c,22)},paper=(u,z,w,h,c,a=0)=>{box(T,u-w,.336,z-h,u+w,.338,z+h,c,22)};
 paper(-.12,.75,.1,.14,[.95,.93,.86]);mag(-.12,.86,[.75,.12,.1]);paper(.05,.55,.08,.06,[.55,.62,.7]);mag(.05,.6,[.15,.3,.6]);paper(-.15,.4,.09,.07,[.97,.96,.9]);mag(-.15,.46,[.9,.75,.15]);
 box(T,-.13,.339,.37,-.17,.34,.43,[.1,.1,.1],22);paper(.08,1.17,.07,.09,[.92,.88,.7]);mag(.08,1.25,[.2,.55,.25]);mag(-.2,1.1,[.85,.85,.85]);mag(.18,.3,[.7,.15,.4])}
// the floor she did: saw-cut joints in a 3.3 m grid, the drive-in's tyre marks faint from the door to the lift, one stain where the car stands, one by the bench
function gdFloor(){const J=[.34,.34,.33];for(const s of [-70.67,-67.33,-64.0,-60.67,-57.33])bx(s-.004,s+.004,-14.15,-26.85,.02,.0214,J,22);for(const x of [-18.33,-22.67])bx(-73.85,-54.15,x-.004,x+.004,.02,.0214,J,22);
 for(const e of [-.72,.72])for(let i=0;i<8;i++){const x0=-14.3-i*.85,x1=x0-.85,g=.58+.01*i;bx(GA.door+e-.1+.01*sin(i),GA.door+e+.1+.01*sin(i+1),x0,x1,.02,.0212,[g,g,g*.97],23)}
 stain(GA.lift[0]+.1,-18.4,.32,[.46,.46,.44],23,.0213);stain(GA.lift[0]-.3,-18.0,.14,[.38,.38,.36],23,.0215);stain(-72.6,-19.2,.22,[.48,.48,.46],23,.0213)}
function gdDress(){
 if(!GDRESS.on)return;gdArt();
 const {box,post,q}=K,BRASS=[1.05,.78,.34],STEEL=[.62,.64,.66],BLK=[.08,.08,.09],RAG=[.62,.16,.12],CREAM=[.90,.87,.80];
 K.group({to:200,far:240},()=>{LIT=shopLight;
  // ---- fluorescent fittings under the tie beams: a white steel tray, two tubes, chains up to the beam (clear of the lift's beam at x -19.8)
  for(const s of [-69,-64,-59])for(const x of [-16.6,-23.3]){const F=Fr(s,x,0,3.95),dim=hsh(s,x)<.25;
   box(F,-.75,-.11,0,.75,.11,.07,[.80,.80,.78],27);box(F,-.76,-.13,.05,.76,.13,.075,[.86,.86,.84],27);
   for(const e of [-.045,.045])post(F(-.72,e,-.012),F(.72,e,-.012),.016,dim?[1.55,1.6,1.5]:[2.3,2.4,2.25],6,.016,19);
   for(const e of [-.6,.6]){let p=F(e,0,.075);for(let i=1;i<=6;i++){const n=F(e,0,.075+i*(4.68-3.95-.075)/6);post(p,n,.006,[.35,.35,.36],3,.006,27);p=n}}
   post(F(.6,.08,.075),F(.6,.08,.7),.007,[.15,.15,.15],3,.007,22)}
  K.put();
  // ---- the lap board, left of the roll-up door: aluminium frame, the tray with three markers and the eraser
  {const F=gdFront(-65.35),w=1.5,h=.5,z=1.85;box(F,-w/2-.03,0,z-h/2-.03,w/2+.03,.02,z+h/2+.03,[.70,.72,.74],27);gdPic(F,0,z,w,h,gdUV(GDRESS.art.C),.022);
   box(F,-w/2,.0,z-h/2-.07,w/2,.06,z-h/2-.05,[.66,.68,.70],27);for(let i=0;i<3;i++)post(F(-.5+i*.13,.035,z-h/2-.035),F(-.38+i*.13,.035,z-h/2-.035),.008,[[.15,.25,.6],[.7,.12,.1],[.1,.4,.2]][i],5,.008,22);
   box(F,.3,.01,z-h/2-.05,.42,.055,z-h/2-.01,[.18,.18,.2],22);box(F,.3,.01,z-h/2-.01,.42,.055,z-h/2+.005,CREAM,22)}
  // ---- over the hooks and the desk: one long shelf on steel brackets. Her trophies over the hooks (brass cups on black plinths, two riders' cups),
  // the shop manuals over the desk; above it the race photos in frames
  {const F=gdFront(-69.1),zs=2.16;box(F,-2.55,0,zs,2.45,.26,zs+.035,[.46,.34,.22],22);for(const u of [-2.3,-.6,1.1,2.25]){box(F,u-.015,0,zs-.13,u+.015,.24,zs,[.25,.26,.28],27)}
   const cups=[['cup_a',-2.25,1.25],['cup_c',-1.75,1.55],['cup_b',-1.2,1.15],['cup_a',-.35,1.0]];
   for(const [n,u,k] of cups){const p=F(u,.13,zs+.035),[s,x]=[-69.1+u,-14.12-.13];box(F,u-.085*k,.05,zs+.035,u+.085*k,.21,zs+.035+.07*k,[.06,.055,.05],22);box(F,u-.04,.205,zs+.06,u+.04,.212,zs+.075+.03*k,BRASS,27);
    gdProp(n,s,x,0,k*.95,[1.05,.95,.8],zs+.035+.07*k-.002,27)}
   // the two riders' cups: a column on a marble foot, a small gold rider leaning on the top
   for(const [u,h] of [[-2.0+1.3,.42],[.25,.34]]){box(F,u-.07,.06,zs+.035,u+.07,.2,zs+.09,[.86,.84,.80],27);post(F(u,.13,zs+.09),F(u,.13,zs+.09+h),.018,BRASS,6,.018,27);
    const T=F(u,.13,zs+.09+h);box(F,u-.06,.1,zs+.09+h,u+.06,.16,zs+.1+h,BRASS,27);post(add(T,[0,0,.01]),add(T,[0,0,.07]),.028,BRASS,6,.012,27);gdBall(F,u+.01,.13,zs+.18+h,.022,.022,.022,BRASS,27,6)}
   // the manuals and a box file over the desk
   gdProp('books',-69.1+1.55,-14.12-.13,-PI/2,.95,[.9,.85,.8],zs+.035,22);box(F,2.0,.04,zs+.035,2.1,.25,zs+.33,[.20,.30,.48],22);box(F,2.12,.04,zs+.035,2.22,.25,zs+.31,[.12,.12,.13],22);
   // photos: two prints on the left, the summit on the right, in thin black frames
   const UVB=gdUV(GDRESS.art.B),half=(r,a,b)=>[r[0],mix(r[1],r[3],a),r[2],mix(r[1],r[3],b)];
   for(const [u,z,uv] of [[-2.05,2.72,half(UVB,0,.5)],[-1.4,2.82,half(UVB,.5,1)],[-.55,2.7,gdUV(GDRESS.art.D)]]){box(F,u-.25,0,z-.18,u+.25,.025,z+.18,[.07,.07,.08],22);box(F,u-.22,.025,z-.155,u+.22,.027,z+.155,[.94,.93,.9],22);gdPic(F,u,z,.36,.25,uv,.029)}}
  // ---- a cork board of job sheets and receipts over the desk's far end, under the clock: pins in them
  {const F=gdFront(-66.75),z0=1.3,z1=1.95;box(F,-.42,0,z0,.42,.025,z1,[.56,.40,.24],22);box(F,-.45,0,z0-.03,.45,.03,z0,[.40,.28,.18],22);box(F,-.45,0,z1,.45,.03,z1+.03,[.40,.28,.18],22);
   for(let i=0;i<7;i++){const u=-.33+(i%4)*.21+.04*hsh(i,1),z=z0+.13+floor(i/4)*.3+.05*hsh(i,2),w=.07+.03*hsh(i,3),h=.1+.04*hsh(i,4);box(F,u-w,.025,z-h,u+w,.029,z+h,[[.95,.94,.9],[.98,.92,.6],[.9,.9,.86],[.95,.85,.82]][i%4],22);gdBall(F,u,.03,z+h-.02,.008,.008,.008,[[.9,.1,.1],[.1,.3,.9],[.9,.8,.1]][i%3],22,4)}}
  K.put();
  // ---- helmets on pegs and a pair of gloves, on the bench end wall over the front tool chest
  {for(const [x,c,str] of [[-15.6,[.88,.88,.86],[.7,.1,.08]],[-14.75,[.12,.12,.14],[.85,.7,.15]]]){const F=gdBenchEnd(x);post(F(0,0,2.25),F(0,.16,2.25),.012,STEEL,5,.012,27);
    gdBall(F,0,.2,2.12,.135,.15,.15,c,27,9);gdBall(F,0,.255,2.09,.11,.08,.045,[.10,.12,.16],27,7);box(F,-.02,.04,2.2,.02,.36,2.28,str,22);   // the visor, a stripe
    box(F,-.1,.15,1.93,.1,.27,1.97,mulc(c,.8),22)}
   const F=gdBenchEnd(-15.15);post(F(0,0,1.8),F(0,.06,1.8),.01,STEEL,4,.01,27);for(const e of [-.06,.06])box(F,e-.045,.04,1.6,e+.045,.07,1.78,[.15,.14,.13],22)}
  // ---- the back wall behind the machines: her leathers on a hanger, two spare wheels on hooks, the louvred panel of parts bins, the hill climb banner over the shelf
  {const F=gdBack(-64.45);post(F(0,0,2.98),F(0,.12,2.98),.012,STEEL,4,.012,27);post(F(-.22,.1,2.9),F(.22,.1,2.9),.012,[.45,.32,.2],5,.012,22);post(F(-.22,.1,2.9),F(0,.1,2.98),.008,STEEL,3);post(F(.22,.1,2.9),F(0,.1,2.98),.008,STEEL,3);
   const W_=[.93,.92,.90],Rd=[.66,.12,.09],Bk=[.10,.10,.11];box(F,-.24,.05,2.25,.24,.15,2.9,W_,22);box(F,-.24,.151,2.45,.24,.153,2.6,Rd,22);box(F,-.05,.151,2.25,.05,.153,2.9,Bk,22);   // the body, a red band, the zip panel
   for(const e of [-1,1]){box(F,e*.24,.06,2.3,e*.24+e*.09,.14,2.88,W_,22);box(F,e*.33-.04,.07,2.0,e*.33+.04,.14,2.3,W_,22);box(F,e*.33-.04,.07,2.0,e*.33+.04,.141,2.08,Rd,22)}   // arms
   for(const e of [-1,1]){box(F,e*.12-.085,.05,1.4,e*.12+.085,.15,2.25,W_,22);box(F,e*.12-.086,.151,1.7,e*.12+.086,.152,1.82,Rd,22);box(F,e*.12-.085,.05,1.4,e*.12+.085,.15,1.5,Bk,22)}   // legs, knee pucks
   box(F,-.08,.151,2.62,.08,.153,2.72,[.15,.25,.55],22)}
  for(const s of [-63.0,-60.35]){const F=gdBack(s),C=F(0,.16,2.0),ax=unit(sub(F(0,1,0),F(0,0,0)));post(F(0,0,2.32),F(0,.16,2.32),.012,STEEL,4,.012,27);
   post(add(C,mul(ax,-.06)),add(C,mul(ax,.06)),.3,[.09,.09,.10],18,.3,22);gdDisc(add(C,mul(ax,.061)),ax,.3,[.13,.13,.14],22,18,.22);gdDisc(add(C,mul(ax,-.061)),mul(ax,-1),.3,[.13,.13,.14],22,18,.22);   // the tyre
   gdDisc(add(C,mul(ax,.03)),ax,.22,[.70,.71,.72],27,18,.18);gdDisc(add(C,mul(ax,.035)),ax,.05,[.55,.56,.58],27,8);
   for(let i=0;i<5;i++){const a=i*TAU/5+.3,d=F(cos(a)*.2,0,sin(a)*.2),o=F(0,0,0);post(add(C,mul(ax,.03)),add(add(C,mul(ax,.03)),sub(d,o)),.018,[.70,.71,.72],4,.024,27)}}
  {const F=gdBack(-68.3);box(F,-.7,0,1.42,.7,.03,2.3,[.36,.40,.44],27);for(let r=0;r<4;r++)for(let i=0;i<5;i++){const u=-.6+i*.25,z=1.5+r*.21,c=[[.24,.38,.56],[.82,.62,.16],[.24,.38,.56],[.30,.32,.34]][(r+(i>2?1:0))%4];
    box(F,u-.1,.03,z,u+.1,.17,z+.13,c,22);box(F,u-.1,.17,z+.07,u+.1,.19,z+.13,mulc(c,.85),22);box(F,u-.05,.192,z+.085,u+.05,.193,z+.115,CREAM,22)}}
  {const F=gdBack(-64.0),w=2.3,z=4.22;gdPic(F,0,z,2*w,w/4,gdUV(GDRESS.art.A),.012,24);for(const e of [-1,1])post(F(e*w,.012,z+w/8),F(e*(w+.1),0,z+w/8+.15),.006,[.3,.3,.3],3)}
  K.put();
  // ---- the parts washer against the back wall, past the last machine: a drum, the tub on it with the lid up, the brush on its hose, the tap
  {const F=gdBack(-56.75);post(F(0,.35,0),F(0,.35,.62),.28,[.62,.16,.12],12,.28,27);post(F(0,.35,.62),F(0,.35,.64),.29,[.30,.30,.32],12,.29,27);
   box(F,-.55,.02,.64,.55,.7,.66,[.40,.42,.44],27);for(const [a,b,c,d] of [[-.55,.02,.55,.06],[-.55,.66,.55,.7],[-.55,.02,-.51,.7],[.51,.02,.55,.7]])box(F,a,b,.66,c,d,.9,[.40,.42,.44],27);
   q(F(-.51,.06,.84),F(.51,.06,.84),F(.51,.66,.84),F(-.51,.66,.84),[.18,.20,.16],27,[0,0,1,1],[0,0,1]);box(F,-.55,0,.9,.55,.05,1.5,[.44,.46,.48],27);   // the solvent, the lid up against the wall
   post(F(.35,.1,.9),F(.35,.1,1.25),.012,[.70,.70,.72],4,.012,27);post(F(.35,.1,1.25),F(.35,.3,1.2),.012,[.70,.70,.72],4,.012,27);post(F(-.3,.4,.86),F(-.05,.55,.86),.02,[.80,.62,.30],4,.02,22)}
  // ---- the coffee on the fridge: a drip machine with its pot half full, three mugs, the tin of sugar; a roll of paper towel at the bench end
  {const F=Fr(-54.75,-18.9,PI,1.45);box(F,-.12,-.28,0,.12,-.1,.36,BLK,22);box(F,-.12,-.28,.3,.12,.05,.36,BLK,22);box(F,-.11,-.1,0,.11,.08,.02,BLK,22);
   post(F(0,-.02,.02),F(0,-.02,.17),.075,[.30,.22,.16],10,.08,27);post(F(0,-.02,.08),F(0,-.02,.17),.077,[.75,.80,.82],10,.06,27);post(F(.08,-.02,.12),F(.12,-.02,.12),.012,BLK,4);
   for(const [u,v,c] of [[.2,.12,[.85,.84,.80]],[-.22,.15,[.18,.30,.50]],[-.24,-.08,[.70,.20,.12]]]){post(F(u,v,0),F(u,v,.1),.04,c,10,.04,22);post(F(u+.035,v,.03),F(u+.055,v,.07),.012,c,4)}
   post(F(.22,-.18,0),F(.22,-.18,.14),.05,[.62,.58,.50],10,.05,27)}
  {const F=gdBenchEnd(-16.3);for(const e of [-.17,.17])box(F,e-.01,0,1.17,e+.01,.12,1.21,STEEL,27);post(F(-.16,.08,1.12),F(.16,.08,1.12),.06,[.94,.93,.90],10,.06,22);gdDisc(F(-.161,.08,1.12),sub(F(-1,0,0),F(0,0,0)),.06,[.86,.85,.82],22,10,.025);gdDisc(F(.161,.08,1.12),sub(F(1,0,0),F(0,0,0)),.06,[.86,.85,.82],22,10,.025);q(F(-.14,.14,1.12),F(.14,.14,1.12),F(.14,.145,.98),F(-.14,.145,.985),[.92,.91,.88],22,[0,0,1,1])}
  // ---- on the bench: a socket tray, spanners laid out, a torque wrench; rags over the front edge and on the chest's handle
  {const B=Fr(-73.45,-20.0);box(B,.95,-.32,.96,1.35,-.08,.985,[.55,.12,.09],27);for(let r=0;r<3;r++)for(let i=0;i<7;i++)post(B(1.0+i*.05,-.28+r*.07,.985),B(1.0+i*.05,-.28+r*.07,1.0+.012*(r+1)),.012+.003*r,STEEL,6,.012+.003*r,27);
   for(let i=0;i<5;i++){const u=-2.95+i*.07;box(B,u-.01,.12,.96,u+.01,.12+.12+.03*i,.968,STEEL,27);post(B(u,.12+.13+.03*i,.965),B(u,.12+.13+.03*i,.968),.022,STEEL,6,.022,27)}
   post(B(-.35,.2,.995),B(.1,.12,.995),.012,[.2,.2,.22],6,.016,27);post(B(.1,.12,.995),B(.18,.1,.995),.02,STEEL,6,.02,27);
   {const RG=[.48,.20,.16];q(B(.58,.453,.962),B(.78,.455,.962),B(.76,.47,.82),B(.61,.468,.8),RG,22,[0,0,1,1]);q(B(.56,.3,.963),B(.8,.33,.963),B(.78,.453,.963),B(.58,.452,.963),RG,22,[0,0,1,1],[0,0,1]);q(B(.6,.33,.966),B(.72,.31,.966),B(.74,.4,.966),B(.63,.42,.966),mulc(RG,.8),22,[0,0,1,1],[0,0,1])}}
  {const T=Fr(-72.8,-15.45,0);q(T(-.613,-.12,.965),T(-.613,.1,.965),T(-.64,.08,.74),T(-.635,-.1,.72),[.34,.40,.50],22,[0,0,1,1]);q(T(-.587,-.1,.965),T(-.587,.12,.965),T(-.6,.1,.82),T(-.6,-.1,.8),[.30,.36,.46],22,[0,0,1,1])}
  // ---- outlets on the bench wall either side of the pegboard, a short run of grey conduit up from each
  for(const u of [-3.0,3.0]){const F=gdBenchEnd(-20+u);post(F(0,.03,1.45),F(0,.03,1.2),.014,[.55,.56,.57],6,.014,27);box(F,-.05,0,1.08,.05,.05,1.2,[.58,.59,.60],27);box(F,-.03,.05,1.1,.03,.052,1.18,[.92,.9,.86],22)}
  K.put();
  // ---- a unit heater hung in the bench-end corner, its louvres turned down
  {const F=Fr(-72.4,-25.2,.35,4.05);box(F,-.35,-.25,0,.35,.25,.5,[.56,.30,.20],27);for(let i=0;i<5;i++)box(F,-.33,-.27,.06+i*.08,.33,-.25,.1+i*.08,[.25,.25,.26],27);for(const e of [-.25,.25])post(F(e,0,.5),F(e,0,.95),.012,[.3,.3,.3],4,.012,27)}
  gdFloor();
  // ---- the floor she did: painted lines round the lift bay, the cove of the epoxy turned up the walls a hand's width
  {const Y=[1.02,.78,.16],ln=(a,b,c,e)=>bx(a,b,c,e,.02,.0245,Y,23);ln(-65.2,-65.12,-15.4,-24.1);ln(-59.33,-59.25,-15.4,-24.1);ln(-65.2,-59.25,-15.4,-15.48);ln(-65.2,-59.25,-24.02,-24.1);
   const cove=[.66,.66,.64];for(const [a,b,c,e] of [[-73.88,-73.84,-14.12,-26.88],[-54.16,-54.12,-14.12,-26.88],[-73.88,-54.12,-26.84,-26.88]])bx(a,b,c,e,0,.11,cove,23);
   for(const [a,b] of [[-73.88,-64.4],[-59.6,-57.7],[-56.3,-54.12]])bx(a,b,-14.16,-14.12,0,.11,cove,23)}
  K.put();LIT=null});
 // ---- the day standing in the roll-up door's mouth: a few sheets of light from the opening to the floor, only while the door is up and the sun comes in by it
 {const d=GA.door,h=heading(d),inw=[-cos(h),sin(h)],sd=[-SUND[0],-SUND[1]],k=inw[0]*sd[0]+inw[1]*sd[1];
  if(k>.15)K.group({blend:1,far:120,hide:()=>DOOR.up<.6},()=>{const L=SUND[2],dz=3.6;for(let i=0;i<5;i++){const s=d-1.9+i*.95,o=wp(s,-14.1,dz),T=add(o,[-SUND[0]*dz/L,-SUND[1]*dz/L,-dz]),side=unit(cross(SUND,[0,0,1])),w=.42;
   K.q4(add(o,mul(side,-w)),add(o,mul(side,w)),add(T,mul(side,w)),add(T,mul(side,-w)),[-1,1],[1,1],[1,0],[-1,0],[.62,.52,.36,.07+.03*hsh(i,2)],1)}})}
}
// ===== Naomi's shop, lived in (w4-boatyards): the floor stays as she did it; the clutter is on the bench, the shelves, the walls and up on the tie beams =====
// Under the shop's own light (LIT = shopLight, materials 22 matte and 27 metal). The script's things, all to be seen: the steel door, twelve machines, one on
// the lift, the bench (brakes, tyres, springs), the hooks and the broom, SOCKS ONLY, the shoes on the mat, the tape: garage.js. Added here: the computer on her
// desk with the spreadsheet open (sun after: "Do you want to see my spreadsheet?"), a hanging work lamp on its cord over the bike table and one on the lift,
// rafters full (a sea kayak, timber, spare tyres, boxes), oil cans and parts on the bench and shelves, a floor jack and stands by the lift, a clock,
// licence plates, enamel signs, a fire extinguisher, a jacket on a hook, panes and bars in the windows
GA.props.push([-68.3,-65.9,-14.0,-14.95],[-66.4,-64.8,-22.2,-23.8]);
function shopLife(){
 const {q,post,box}=K,Fs=(s,x,z=0)=>wp(s,x,z),[s0,s1]=GA.s,[x0,x1]=GA.x,H=GA.H,BEIGE=[.80,.76,.66],CAN=[[.86,.68,.16],[.62,.14,.11],[.16,.30,.52],[.20,.40,.26],[.84,.84,.80]];
 K.group({to:200,far:220},()=>{LIT=shopLight;
  // ---- the tie beams carry what there is no floor for: a yellow sea kayak, a bundle of timber, spare tyres, boxes, an old fairing
  {const z=H-.08,x=-24.6,a=Fs(-71.9,x,z+.22),b=Fs(-66.1,x,z+.22),m=Fs(-69,x,z+.24);post(a,m,.05,[1.25,.82,.12],10,.27,27);post(m,b,.27,[1.25,.82,.12],10,.05,27);box(Fr(-69,x,0,z+.4),-.2,-.6,0,.2,.6,.06,[.12,.12,.13],22)}
  for(let k=0;k<6;k++){const x=-15.2-k*.16;bx(-71.8,-61.2,x-.07,x+.07,H-.08+(k%2)*.1,H+.02+(k%2)*.1,mulc([.70,.58,.40],.85+.25*BYH(k,2)),22)}
  for(let k=0;k<3;k++){const c=Fs(-64.0,-22.4-k*.9,H-.08);post(add(c,[0,0,0]),add(c,[0,0,.22]),.32,[.09,.09,.10],12,.32,22)}
  for(const [s,x,w] of [[-59.0,-24.8,.7],[-56.5,-25.3,.5],[-59.0,-16.2,.6]])bx(s-w/2,s+w/2,x+.35,x-.35,H-.08,H-.08+w*.7,[.66,.54,.38],22);
  // ---- hanging work lamps: a steel cage round a bulb, the orange cord looping from a hook on the rafters
  const cage=(s,x,z,sx,sxx)=>{const c=Fs(s,x,z);for(let k=0;k<6;k++){const a=k*TAU/6;post(add(c,[cos(a)*.07,sin(a)*.07,-.14]),add(c,[cos(a)*.07,sin(a)*.07,.08]),.006,[.20,.20,.22],3,.006,27)}
   post(add(c,[0,0,.08]),add(c,[0,0,.2]),.035,[.12,.12,.12],8,.03,27);post(add(c,[0,0,-.1]),add(c,[0,0,.06]),.045,[2.6,2.4,1.9],8,.035,19);
   let p=add(c,[0,0,.2]);const top=Fs(sx,sxx,H+.4);for(let k=1;k<=8;k++){const t=k/8,n=[mix(p[0],top[0],t),mix(p[1],top[1],t),mix(c[2]+.2,top[2],t)-.6*sin(PI*t)];post(k===1?add(c,[0,0,.2]):p,n,.009,[1.3,.55,.1],3,.009,22);p=n}};
  cage(-69.0,-20.6,2.25,-69.0,-21.8);cage(-61.0,-16.6,3.2,-61.5,-15.6);
  // ---- her desk against the front wall, by the hooks: a beige computer with the spreadsheet up, the keyboard, papers, a mug; a swivel chair; a filing cabinet
  {const T=Fr(-67.3,-14.55,-PI/2);   // u along the wall (-s), v out from it (-x is +v here)
   box(T,-.82,-.34,.72,.82,.34,.76,[.46,.36,.26],22);for(const u of [-.76,.76])box(T,u-.03,-.3,0,u+.03,.3,.72,[.30,.31,.33],27);
   box(T,-.45,-.28,.76,.0,.12,1.12,BEIGE,22);box(T,-.42,.12,.78,-.03,.16,1.1,[.10,.11,.12],22);
   // the screen: a grid of cells, a header row, one column of figures, faintly green-white (the spreadsheet of her friends' birthdays)
   {const zs=.8,ze=1.07,us=-.40,ue=-.05,v=.161;q(T(ue,v,ze),T(us,v,ze),T(us,v,zs),T(ue,v,zs),[.62,.72,.70],19);for(let r=1;r<9;r++){const z=mix(zs,ze,r/9);box(T,us,v,z-.002,ue,v+.002,z+.002,[.30,.40,.40],19)}
    for(let c=1;c<5;c++){const u=mix(us,ue,c/5);box(T,u-.002,v,zs,u+.002,v+.002,ze,[.30,.40,.40],19)}box(T,us,v,ze-.03,ue,v+.003,ze,[.30,.42,.66],19)}
   box(T,.05,-.3,.76,.3,.2,.84,BEIGE,22);box(T,-.48,.18,.76,.02,.34,.785,[.78,.76,.70],22);box(T,.12,.22,.76,.2,.3,.78,[.86,.86,.84],22);
   for(let k=0;k<4;k++)box(T,.35+.02*k,-.2+.03*k,.76+k*.004,.6+.02*k,.12+.03*k,.764+k*.004,[.94,.93,.88],22);post(T(.68,.2,.76),T(.68,.2,.87),.04,[.70,.14,.10],8,.04,22);
   {post(T(.7,-.2,.76),T(.62,-.18,1.12),.012,[.2,.2,.22],4);box(T,.5,-.24,1.08,.66,-.12,1.16,[.16,.36,.26],27)}
   // the chair, turned out a little; a filing cabinet at the desk's end
   {const C=K.frameAt(T(0,.85,0),heading(-67.3)+1.9);for(let k=0;k<5;k++){const a=k*TAU/5;post(C(0,0,.08),C(cos(a)*.3,sin(a)*.3,.06),.02,[.15,.15,.16],4,.02,27)}post(C(0,0,.06),C(0,0,.45),.03,[.4,.4,.42],6,.03,27);box(C,-.23,-.23,.45,.23,.23,.53,[.16,.17,.2],22);box(C,-.22,.2,.5,.22,.26,.95,[.16,.17,.2],22)}
   box(T,.86,-.3,0,1.3,.3,1.05,[.42,.46,.44],27);for(let k=0;k<3;k++){box(T,.88,.3,.08+k*.33,1.28,.31,.38+k*.33,[.46,.50,.48],27);post(T(1.0,.32,.3+k*.33),T(1.16,.32,.3+k*.33),.01,CHROME,4)}}
  // ---- over the desk on the front wall: a clock, a row of old plates, the fire extinguisher by the door, her jacket on a hook
  {const T=Fr(-67.3,x0-.13,PI/2);post(T(0,0,3.05),T(0,-.06,3.05),.24,[.12,.12,.13],16,.24,27);post(T(0,-.061,3.05),T(0,-.065,3.05),.21,[1.2,1.18,1.12],16,.21,19);post(T(0,-.07,3.05),T(.12,-.07,3.1),.008,[.1,.1,.1],3);post(T(0,-.07,3.05),T(-.03,-.07,3.2),.01,[.1,.1,.1],3);
   for(let k=0;k<5;k++){const u=-.9+k*.45,c=[[.12,.22,.50],[1.0,.82,.16],[.12,.12,.14],[.92,.92,.88],[.12,.22,.50]][k];box(T,u-.15,-.03,3.55,u+.15,0,3.7,c,27);box(T,u-.12,-.031,3.6,u+.12,-.03,3.64,k===1?[.1,.1,.1]:[1.0,.85,.2],22)}}
  {const T=Fr(-64.9,x0-.24,PI/2);post(T(0,0,.45),T(0,0,1.0),.08,[.9,.08,.06],10,.08,27);post(T(0,0,1.0),T(0,0,1.1),.03,[.15,.15,.15],6,.03,27);post(T(.02,-.04,1.08),T(.08,-.1,.75),.012,[.1,.1,.1],3)}
  {const T=Fr(-58.3,x0-.16,PI/2);post(T(0,0,1.9),T(0,-.08,1.9),.02,[.3,.3,.3],4);for(let k=0;k<6;k++){const z=1.9-k*.13,w=.2+.04*k;box(T,-w,-.09,z-.13,w,-.02,z,[.14,.11,.10],22)}for(const e of [-1,1])box(T,e*.22,-.08,1.25,e*.3,-.02,1.75,[.12,.10,.09],22)}
  // ---- enamel signs over the tyre rack on the s1 wall, and a dartboard: no makers' names, only their colours
  {const T=Fr(s1-.13,-21.6,PI);post(T(0,0,4.35),T(0,-.03,4.35),.42,[1.05,1.02,.96],16,.42,27);post(T(0,-.031,4.35),T(0,-.033,4.35),.34,[.72,.1,.08],16,.34,27);post(T(0,-.034,4.35),T(0,-.036,4.35),.16,[1.05,1.02,.96],16,.16,27);
   box(T,-2.6,-.03,4.05,-1.4,0,4.65,[.12,.30,.18],27);box(T,-2.5,-.031,4.27,-1.5,-.03,4.43,[1.0,.85,.3],27);box(T,1.3,-.03,4.1,2.5,0,4.6,[1.05,.86,.12],27);box(T,1.4,-.031,4.25,2.4,-.03,4.45,[.1,.1,.1],27)}
  // ---- on the bench: oil cans, a carburettor in pieces on a rag, a coffee can of brushes, spray cans, a chain, a drip tray under the vice; a parts washer at its end
  {const B=Fr(-73.45,-20.0);for(let k=0;k<5;k++){const u=-3.9+k*.17;post(B(u,.18,.96),B(u,.18,1.16),.055,CAN[k%5],8,.055,27);post(B(u,.18,1.16),B(u+.02,.18,1.21),.012,[.7,.7,.7],4)}
   box(B,-1.1,.05,.96,-.7,.4,.965,[.86,.24,.18],22);for(let k=0;k<6;k++){const c=B(-.95+.06*k,.15+.04*(k%3),.97);post(c,add(c,[0,0,.04+.03*BYH(k,1)]),.025+.012*(k%2),[.72,.72,.70],6,.02,27)}
   post(B(1.2,.25,.96),B(1.2,.25,1.1),.07,[.62,.50,.20],8,.07,27);for(let k=0;k<4;k++)post(B(1.2+(k-1.5)*.03,.25,1.1),B(1.2+(k-1.5)*.05,.27,1.3),.008,[.75,.62,.42],3);
   for(let k=0;k<3;k++)post(B(2.75+k*.09,.2,.96),B(2.75+k*.09,.2,1.15),.03,CAN[(k+2)%5],8,.03,27);
   let p=B(-.3,.38,.99);for(let k=1;k<12;k++){const n=B(-.3+.05*k,.38+.05*sin(k*1.3),.99);post(p,n,.012,[.32,.32,.34],4,.012,27);p=n}}
  // ---- the corner shelving: a jerry can and a drum of oil beside it; quart bottles along one shelf
  {const T=Fr(-73.45,-25.6,0);for(let k=0;k<9;k++)post(T(-1.1+k*.26,.33,2.58),T(-1.1+k*.26,.33,2.78),.04,CAN[k%4],6,.03,27)}
  // ---- by the lift: the floor jack and a pair of stands, a rolling stool by the bike table
  {const T=Fr(-65.6,-23.0,.9);box(T,-.18,-.4,.05,.18,.4,.2,[.72,.12,.09],27);for(const u of [-.15,.15])for(const v of [-.35,.35])post(T(u,v,.0),T(u,v,.06),.05,RUBBER,8);post(T(0,-.4,.18),T(0,-1.5,.85),.025,[.72,.12,.09],6,.025,27);post(T(0,.35,.2),T(0,.38,.3),.08,[.3,.3,.3],8,.08,27)}
  for(const [s,x] of [[-60.2,-23.2],[-60.9,-23.4]]){const T=Fr(s,x,.3);for(let k=0;k<3;k++){const a=k*TAU/3;post(T(cos(a)*.16,sin(a)*.16,0),T(0,0,.45),.02,[.80,.40,.08],4,.02,27)}post(T(0,0,.35),T(0,0,.6),.03,[.6,.6,.62],6,.03,27)}
  {const T=Fr(-67.3,-20.5,0);for(let k=0;k<5;k++){const a=k*TAU/5;post(T(0,0,.08),T(cos(a)*.22,sin(a)*.22,.06),.015,[.2,.2,.2],4,.015,27)}post(T(0,0,.06),T(0,0,.42),.025,[.5,.5,.52],6,.025,27);post(T(0,0,.42),T(0,0,.5),.19,[.14,.14,.16],12,.19,22)}
  // ---- the windows from inside: white bars, a sill with bottles and a plant on the front one
  const bars=(F,w,z0,z1,nu,nz)=>{for(let k=0;k<=nu;k++){const u=-w/2+w*k/nu;box(F,u-.025,-.03,z0,u+.025,.02,z1,[.9,.88,.82],22)}for(let k=0;k<=nz;k++){const z=z0+(z1-z0)*k/nz;box(F,-w/2,-.03,z-.025,w/2,.02,z+.025,[.9,.88,.82],22)}box(F,-w/2-.06,-.2,z0-.06,w/2+.06,.02,z0,[.62,.52,.40],22)};
  bars(Fr(-72.8,x0-.15,PI/2),1.6,1.1,2.6,3,2);for(const s of [s0+.15,s1-.15])for(const x of [-17.5,-23.5])bars(Fr(s,x,s<-60?PI:0),2.2,1.5,3.1,3,2);
  {const T=Fr(-72.8,x0-.15,PI/2);for(let k=0;k<4;k++)post(T(-.6+k*.3,-.12,1.1),T(-.6+k*.3,-.12,1.32+.06*k),.04,[[.30,.5,.36],[.62,.48,.24],[.24,.34,.5],[.80,.76,.70]][k],6,.02,22);
   post(T(.55,-.12,1.1),T(.55,-.12,1.25),.08,[.6,.32,.2],8,.1,22);for(let k=0;k<7;k++){const o=T(.55,-.12,1.27);bough(o,k*.9,.22,.9,BYH(k,4),FL(k%2,1),[.5,.8,.42])}}
  K.put();LIT=null})}
