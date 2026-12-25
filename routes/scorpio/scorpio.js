// SCORPIO, the places. Gemini's docks (../gemini/landmarks.js, loaded unchanged before this file) are ridden the other way round here: from the kerb
// outside Orpheus west along Canal Street, Carrier Way and Refinery Road, through the long tunnel (Gemini's Coal Road and Underpass, covered over),
// back east along the North Yard, Container Terminal 5's quay and Slip Road, and south down Kessler Street past Siberia, straight over the crossing
// where this road began, and down Union Street to the square in front of City Hall, the square Leo's race starts from (kcity.js: Keep Up's own).
// What Gemini's pieces do that this road can't have is taken out of them below (scPatch: their own text, changed, so they stay Gemini's otherwise);
// the rest is this road's own: the tunnel, Orpheus and its street, the crossing.

// ---------- Gemini's pieces, changed for this road ----------
// scPatch('name',[from,to],...): the function as Gemini has it, with `from` put to `to`. A pair [[a,b],to] puts everything from a to the end of b.
function scPatch(name,...pairs){
 let src=globalThis[name].toString();
 for(const [a,b] of pairs){
  if(Array.isArray(a)){const i=src.indexOf(a[0]),j=src.indexOf(a[1],i);if(i<0||j<0)throw Error('scorpio.js: '+name+'() no longer has '+a[0].slice(0,50));src=src.slice(0,i)+b+src.slice(j+a[1].length);continue}
  if(!src.includes(a))throw Error('scorpio.js: '+name+'() no longer has '+a.slice(0,50));src=src.split(a).join(b)}
 globalThis[name]=(0,eval)('('+src+')')}
// the start gantry with Gemini's name over Kessler Street
scPatch('foundry',['overhead2(1.5);','']);
// Coal Road is inside the tunnel now: its crossing, the board over it, the barriers into the bend under the freeway and what stood by the road
scPatch('yard',
 ['[[1268,1293],[1307,1855],[1869,1900]]','[[1268,1293],[1307,1728]]'],
 ['armco(1508,1852,-1);armco(1508,1852,1);','armco(1508,1728,-1);armco(1508,1728,1);'],
 ['[1680,1,24],[1735,-1,5],[1800,1,8],[1880,-1,6]','[1680,1,24]'],
 ['for(let s=1316;s<1850;s+=21)','for(let s=1316;s<1722;s+=21)'],
 [["overhead(1770,'rdUnder');","wagon(X2,u,-2.1,'hop',i+33);"],''],
 [['jersey(1872,1990,1,CONC','.04)'],'']);
// the corner into Kessler Street is a crossing here: the barriers round it and the wall of brick across the end of Canal Street go
scPatch('canal',['gantryLine(3566,3798)','gantryLine(3566,3730)'],[['for(const e of [-1,1])verge(3730,3808','fire:[-14]})'],'']);
// nothing in the middle distance stands on Orpheus's street, Union Street or the square, and Gemini's ground makes way for Keep Up's
scPatch('middle',['g=roadGap(X,Y)','g=min(roadGap(X,Y),scGap(X,Y))']);
scPatch('ground',['if(isWet(mx,my))continue;','if(isWet(mx,my)||KCITY.inside(mx,my))continue;']);
// the chevrons point into the bend for somebody coming the other way
scPatch('chevrons',['fr(s,e*(kerbAt(s)+.75),0,-.1*e)','fr(s,e*(kerbAt(s)+.75),0,PI+.1*e)'],['e>0?q(','e<0?q(']);
// metres from Orpheus's street; on Keep Up's ground (Union Street, the square and the houses round them) none at all
const scGap=(x,y)=>{if(KCITY.inside(x,y))return 0;let b=1e9;for(let s=roadStart;s<=200;s+=4){const p=atR(s);b=min(b,hypot(p[0]-x,p[1]-y))}for(let s=4150;s<=KUX.s;s+=4){const p=atR(s);b=min(b,hypot(p[0]-x,p[1]-y))}return b};

function buildDistrict(){ground();skyline();viaduct();foundry();slip();terminal();yard();tunnel();refinery();carrier();canal();middle();brakeBoards();apron();filled()}

// three, two, one before the right angles, facing this road's way round (built on this road's line, though Gemini's pieces are building)
function brakeBoards(){const k=KU;KU=0;
 for(const [c,n] of [[642,3],[1274,2],[2474,3],[2666,3],[3398,3],[3610,3]])for(let i=1;i<=n;i++)for(const e of [-1,1]){const p=c-50*i+6;sel(p);const F=fr(p,e*(kerbAt(p)+.95));
  for(const y of [-.3,.3])cyl(F(.04,y,0),F(.04,y,2.7),.035,.035,6,STEEL);frontSign(F,-.02,-.5,.5,1.25,2.75,'slow'+i,[1.15,1.15,1.1]);q(F(.01,-.5,2.75),F(.01,.5,2.75),F(.01,.5,1.25),F(.01,-.5,1.25),[.2,.21,.22],8)}
 KU=k}

// ---------- this road's own signs: a second sheet (signs2 in world.js), k 23 lit from inside, 24 painted ----------
const ATL2={},S2n=n=>{const a=ATL2[n];if(!a)throw Error('no sign '+n);return a};
const front2=(F,u,v0,v1,z0,z1,n,c=[1,1,1],k=24)=>q(F(u,v0,z1),F(u,v1,z1),F(u,v1,z0),F(u,v0,z0),c,k,S2n(n));
const side2=(F,e,v,u0,u1,z0,z1,n,c=[1,1,1],k=24)=>e<0?q(F(u0,v,z1),F(u1,v,z1),F(u1,v,z0),F(u0,v,z0),c,k,S2n(n)):q(F(u1,v,z1),F(u0,v,z1),F(u0,v,z0),F(u1,v,z0),c,k,S2n(n));
{const gemini=signs;signs=function(){gemini();scSigns()}}
function scSigns(){
 const W=2048,H=2048,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');let X=0,Y=0,R=0;
 const put=(name,w,h,f)=>{if(X+w>W){X=0;Y+=R;R=0}g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();g.textAlign='center';g.textBaseline='middle';f(g,w,h);g.restore();ATL2[name]=[(X+2)/W,(Y+2)/H,(X+w-2)/W,(Y+h-2)/H];X+=w;R=max(R,h);if(Y+R>H)throw Error('sheet full')};
 const bg=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)},t=(g,s,x,y,f,c,m)=>{g.font=f;g.fillStyle=c;g.fillText(s,x,y,m)};
 // neon: a soft bloom under a hot core
 const neon=(g,s,x,y,f,c,core)=>{g.font=f;for(const [b,a] of [[34,.35],[16,.6],[6,.9]]){g.shadowColor=c;g.shadowBlur=b;g.globalAlpha=a;g.fillStyle=c;g.fillText(s,x,y)}g.shadowBlur=0;g.globalAlpha=1;g.fillStyle=core;g.fillText(s,x,y)};
 put('orpheus',1024,256,(g,w,h)=>neon(g,'Orpheus',w/2,h*.56,'italic 400 168px Georgia, serif','#ff3b3b','#ffe0d8'));
 put('orpheusV',256,768,(g,w,h)=>{bg(g,w,h,'#120406');g.strokeStyle='#c59a4a';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);[...'ORPHEUS'].forEach((c,i)=>neon(g,c,w/2,70+i*100,'700 92px Georgia, serif','#ff4436','#fff0e0'))});
 put('supper',512,96,(g,w,h)=>{bg(g,w,h,'#1a1208');g.strokeStyle='#b8893e';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);t(g,'SUPPER  ·  DANCING  ·  SINCE 1931',w/2,h/2+2,'600 30px Georgia, serif','#e6c27a')});
 put('tunnel',1024,160,(g,w,h)=>{bg(g,w,h,'#0d3b2a');g.strokeStyle='#e8efe8';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);t(g,'COAL ROAD TUNNEL',w*.44,h/2+4,'bold 84px Arial','#f2f6f0',w*.7);t(g,'540 m',w*.87,h/2+4,'bold 64px Arial','#f2f6f0')});
 put('height',256,256,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(w/2,h/2,120,0,TAU);g.fill();g.strokeStyle='#c4121a';g.lineWidth=26;g.beginPath();g.arc(w/2,h/2,106,0,TAU);g.stroke();t(g,'4.8 m',w/2,h/2+4,'bold 64px Arial','#111');g.fillStyle='#111';for(const e of [-1,1]){g.beginPath();g.moveTo(w/2-22,h/2+e*76);g.lineTo(w/2+22,h/2+e*76);g.lineTo(w/2,h/2+e*50);g.fill()}});
 put('sos',256,256,(g,w,h)=>{bg(g,w,h,'#e36a10');g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(12,12,w-24,h-24);t(g,'SOS',w/2,h*.36,'bold 90px Arial','#fff');t(g,'☎  ⊕',w/2,h*.72,'bold 64px Arial','#fff')});
 put('exit',512,192,(g,w,h)=>{bg(g,w,h,'#0b8c3e');g.fillStyle='#fff';const p=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};p(116,46,20);g.lineWidth=20;g.strokeStyle='#fff';g.lineCap='round';g.beginPath();g.moveTo(108,70);g.lineTo(96,120);g.lineTo(130,150);g.moveTo(96,120);g.lineTo(66,160);g.moveTo(104,84);g.lineTo(140,104);g.moveTo(104,84);g.lineTo(72,96);g.stroke();t(g,'EXIT',330,h/2+4,'bold 104px Arial','#fff');g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.moveTo(206,40);g.lineTo(206,152);g.stroke()});
 put('lane',128,128,(g,w,h)=>{bg(g,w,h,'#050505');g.strokeStyle='#38ff6a';g.lineWidth=14;g.lineCap='round';g.shadowColor='#38ff6a';g.shadowBlur=12;g.beginPath();g.moveTo(64,22);g.lineTo(64,100);g.moveTo(34,70);g.lineTo(64,102);g.lineTo(94,70);g.stroke()});
 put('kessler',512,96,(g,w,h)=>{bg(g,w,h,'#0f3a26');g.strokeStyle='#e8efe8';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);t(g,'KESSLER ST',w/2,h/2+3,'bold 54px Arial','#f2f6f0')});
 put('canalst',512,96,(g,w,h)=>{bg(g,w,h,'#0f3a26');g.strokeStyle='#e8efe8';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);t(g,'CANAL ST',w/2,h/2+3,'bold 54px Arial','#f2f6f0')});
 put('union',512,96,(g,w,h)=>{bg(g,w,h,'#0f3a26');g.strokeStyle='#e8efe8';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);t(g,'UNION ST',w/2,h/2+3,'bold 54px Arial','#f2f6f0')});
 put('lit',64,64,(g,w,h)=>bg(g,w,h,'#fff'));
 orpheusArt(put);   // Orpheus's pictures, its damask and its carpet (room.js)
 texture('signs2',cv,false);if(testing)window.sheet2=cv
}

// ---------- the long tunnel: Coal Road and the Underpass, covered over, built along Gemini's lap ----------
const TUN={h:5.7,top:6.3,lamp:[1,.64,.3]};
// The dead lamps: race metres where most of the tunnel's lamps have failed, about a quarter of a kilometre from just inside the mouth. Her lamps go
// out in here (LO below), so there is nothing to see her by; the lamps come back where she does.
const DEAD={a:RS.t0+22,b:RS.t0+282};
const deadAt=g=>{const s=SC.y0-g;return s>DEAD.a&&s<DEAD.b};
const tWall=s=>kerbAt(s)+.95;
function tunnel(){
 const A=SC.t0,Z=SC.t1,H=TUN.h,T=TUN.top,LC=TUN.lamp;
 for(let s=A;s<Z;s+=4){const b=min(Z,s+4);sel(s,640);
  for(const e of [-1,1]){
   const k0=e*kerbAt(s),k1=e*kerbAt(b),w0=e*tWall(s),w1=e*tWall(b),o0=e*(tWall(s)+.6),o1=e*(tWall(b)+.6);
   // a raised walkway to the wall, a line of small reflectors along its kerb (what is left to steer by where the lamps are out)
   q(at(s,k0,0),at(b,k1,0),at(b,k1,.3),at(s,k0,.3),[.2,.195,.185],20,[s,0,b,.3]);q(at(s,k0,.3),at(b,k1,.3),at(b,w1,.3),at(s,w0,.3),[.13,.125,.12],20,[s,0,b,1]);
   if(floor(s/4)%2===0){const D=fr(s+1,e*(kerbAt(s+1)-.07),.18);q(D(0,-.05,.05),D(0,.05,.05),D(0,.05,-.05),D(0,-.05,-.05),e>0?[.3,.17,.04]:[.24,.24,.22],22)}
   // the wall: a dark plinth, old glazed tiles to four metres, concrete gone black with soot to the roof
   q(at(s,w0,1.1),at(b,w1,1.1),at(b,w1,.3),at(s,w0,.3),[.05,.052,.055],20,[s,1.1,b,.3]);
   q(at(s,w0,4.1),at(b,w1,4.1),at(b,w1,1.1),at(s,w0,1.1),[.32,.3,.26],21,[s,4.1,b,1.1]);
   q(at(s,w0,H),at(b,w1,H),at(b,w1,4.1),at(s,w0,4.1),[.075,.072,.07],20,[s,H,b,4.1]);
   // outside: a plain concrete box under the yard and the freeway
   q(at(s,o0,T),at(b,o1,T),at(b,o1,-.5),at(s,o0,-.5),CONC,4,[s,T,b,-.5]);
   // the lamps: sodium fittings along the top of each wall, one every eight metres a side, the two sides staggered. Where they have failed
   // (DEAD) one in four still burns.
   if(floor(s/4)%2!==(e>0?0:1))continue;
   const L=fr(s+2,e*(tWall(s+2)-.32),H-.34),i=floor(s/8),dead=deadAt(s+2)&&i%4!==(e>0?1:3);
   box(L,-.75,.75,-.16,.16,0,.12,[.06,.06,.065],8,'t');
   if(dead){q(L(-.7,-.12,-.01),L(.7,-.12,-.01),L(.7,.12,-.01),L(-.7,.12,-.01),[.035,.03,.025],20);continue}
   q(L(-.7,-.12,-.01),L(.7,-.12,-.01),L(.7,.12,-.01),L(-.7,.12,-.01),mul(LC,.55),22);
   glow(L(0,0,-.06),mul(LC,.5),1.05);lamp(L(0,-e*.3,-.25),LC,deadAt(s+2)?13:17,11,.2,1)}
  // the roof: soot-black inside, a slab on top
  q(at(s,-tWall(s),H),at(b,-tWall(b),H),at(b,tWall(b),H),at(s,tWall(s),H),[.04,.04,.042],20,[s,-7,b,7]);
  q(at(s,-tWall(s)-.6,T),at(b,-tWall(b)-.6,T),at(b,tWall(b)+.6,T),at(s,tWall(s)+.6,T),[.3,.3,.29],4,[s,-8,b,8]);
  // lane lamps in the ceiling at the race's way in: brighter for the eyes coming in out of the dark street (lap end of the tunnel)
  if(s>Z-48)for(const x of [-2.2,2.2]){const F=fr(s+2,x,H-.05);box(F,-.6,.6,-.12,.12,-.06,0,mul(LC,.6),22,'t');lamp(F(0,0,-.3),LC,8,10,.5,1)}}
 // jet fans hung from the roof in pairs
 for(const s of [1790,1880,2040,2170]){sel(s,500);for(const x of [-2.6,2.6]){const F=fr(s,x,H-.85);cyl(F(-1.7,0,0),F(1.7,0,0),.52,.52,16,[.36,.37,.39],8,1);cyl(F(-1.75,0,0),F(-1.6,0,0),.58,.58,16,[.2,.2,.21],8,1);cyl(F(1.6,0,0),F(1.75,0,0),.58,.58,16,[.2,.2,.21],8,1);for(const u of [-1,1])beam(F(u,0,.45),F(u,0,.85),.06,.06,DARK)}}
 // emergency points: an SOS cabinet on the race's right, the exit door opposite
 for(const s of [1830,1990,2130]){sel(s,400);const e=-1,F=fr(s,e*(tWall(s)-.02));box(F,-.8,.8,-e*.0,-e*.18,1.2,2.6,[.85,.4,.06],8);side2(F,-e,-e*.19,-.7,.7,1.3,2.5,'sos',[1,1,1],23);glow(F(0,-e*.4,2.7),[1,.5,.1],.7);lamp(F(0,-e*1,2.4),[1,.55,.2],10,6,0,1);
  const G=fr(s+6,-e*(tWall(s+6)-.02));box(G,-.9,.9,-.03*e,0,.3,2.5,[.035,.07,.045],8);side2(G,e,e*.05,-.55,.55,2.62,3.02,'exit',[.8,.8,.8],23);lamp(G(0,e*1,2.8),[.3,1,.5],4,5,0,1)}
 // overhead lane signals, just inside each end
 for(const [s,turn] of [[Z-14,PI],[A+14,0]]){sel(s,500);const F=fr(s,0,0,turn);beam(F(0,-tWall(s),H-.3),F(0,tWall(s),H-.3),.12,.18,DARK);for(const y of [-2.3,2.3]){box(F,-.15,.15,y-.38,y+.38,H-1.25,H-.4,[.04,.04,.04]);front2(F,-.17,y-.3,y+.3,H-1.18,H-.48,'lane',[1,1,1],23);glow(F(-.3,y,H-.83),[.2,1,.4],.6)}}
 // the two portals: a concrete headwall, the name over the mouth, lamps on it
 for(const [s,turn] of [[Z,PI],[A,0]]){sel(s,900);const F=fr(s,0,0,turn),W=tWall(s);
  box(F,-1.4,0,-W-8,-W,-.5,T+2.4,CONC,4);box(F,-1.4,0,W,W+8,-.5,T+2.4,CONC,4);box(F,-1.4,0,-W,W,H,T+2.4,CONC,4);box(F,-1.6,.2,-W-8.2,W+8.2,T+2.4,T+2.75,[.42,.41,.39],4);
  for(const e of [-1,1])box(inner(F,-1.4,e*(W+8),0,0),-12,0,-.35,.35,-.5,T+1.2,CONC,4);
  front2(F,-1.43,-5,5,H+.45,H+1.95,'tunnel',[1,1,1],24);front2(F,-1.43,W-1.6,W-.2,H-1.7,H-.3,'height',[1,1,1],24);
  for(const y of [-3.4,3.4]){box(F,-2.3,-1.4,y-.2,y+.2,T+1.9,T+2.15,DARK);lamp(F(-2.6,y,T+1.8),[1,.9,.75],40,10,0);glow(F(-2.3,y,T+1.95),[1,.9,.75],.8)}}
}

// ---------- this road's own streets ----------
// a warehouse on this road's line where s is below 0 (Gemini's numbers its doors from s)
function whF(s0,s1,e,o){const m=(s0+s1)/2;sel(m);warehouse(0,s1-s0,e,{...o,F:fr(m,e*(kerbAt(m)+(o.set??2.7)))})}
function buildScorpio(){
 KU=0;
 // ---- Orpheus's street: s -80 to the crossing at about 156. Orpheus on the right (north), at the kerb where the two bikes stand
 for(const e of [-1,1]){verge(-80,147,e,3.4,[.2,.195,.19],4);verge(165,202,e,3.4,[.2,.195,.19],4)}
 lightsRow(-66,140,32,{h:8.4,arm:2.1,c:WARM,pw:90});
 orpheus(8);orpheusInside();   // its supper room (room.js)
 whF(-80,-15,1,{fl:4,bays:'WSWDWS',c:BRKY,lit:.5,set:3.5,arch:.4,fire:[6]});
 warehouse(31,96,1,{fl:3,bays:'DWSWDRSW',c:BRK,lit:.32,set:3.5,fire:[-8]});
 warehouse(100,146,1,{fl:3,bays:'WSWDW',c:BRKD,lit:.42,set:3.5});
 whF(-80,-6,-1,{fl:3,bays:'DDWSWD',c:BRK,lit:.22,set:3.5,tank:10});
 warehouse(64,146,-1,{fl:4,bays:'WSWSWSWS',c:BRKY,lit:.55,set:3.5,fire:[12]});
 {sel(30);const F=fr(30),E=kerbAt(30)+3.5;fence(F,-34,32,-(E+.4),2.2);for(const [u,m,p] of [[-22,'towncar','black'],[-9,'sedan','silver'],[6,'suv','navy'],[19,'sedan','grey']])parkCar(F,u,-(E+7),PI/2+.03*hh(u),m,PAINTS0[p]);mast(F,0,-(E+16),12,SOD,140,36,2)}
 // the town car that brought somebody to dinner, waiting by the kerb behind the grid; a cab further up
 {sel(-36);const F=fr(-36,kerbAt(-36)-1.1);parkCar(F,0,0,0,'towncar',PAINTS0.black);sel(70);const G=fr(70,-(kerbAt(70)-1.1));parkCar(G,0,0,PI,'sedan',[.62,.44,.04])}
 // the street ends at the harbour: kerb across, bollards, a rail along the quay, the water and the far shore beyond
 {sel(-80);const F=fr(-80);box(F,-6,0,-kerbAt(-80)-3.5,kerbAt(-80)+3.5,-.3,.15,[.2,.195,.19],4);for(let v=-5;v<=5;v+=2)cyl(F(-1,v,.1),F(-1,v,1),.12,.1,8,[.05,.055,.06]);
  sel('quay',900);const Q=world(297,-272);for(let y=-80;y<=80;y+=3){cyl(Q(y,0,0),Q(y,0,1.05),.04,.04,6,STEEL)}for(const z of [.55,1.05])beam(Q(-80,0,z),Q(80,0,z),.05,.05,STEEL);
  for(const y of [-60,-20,20,60]){cyl(Q(y,-1.2,0),Q(y,-1.2,6.5),.1,.08,8,DARK);box(inner(Q,y,-1.2,6.5),-.3,.3,-.3,.3,0,.5,[.12,.12,.13]);lamp(Q(y,-1.2,6.2),WARM,60,18,.2);glow(Q(y,-1.2,6.4),mul(WARM,.8),1.6)}
  for(const y of [-40,0,40])cyl(Q(y,-.8,0),Q(y,-.8,.6),.3,.24,10,[.07,.07,.075],8,1)}
 // ---- the crossing with Kessler Street, twice: the corners paved, street names, the signals flashing amber at night
 {const zc=height(156);sel(156);for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const x0=sx*6.42,y0=CROSSY+sy*6.42,x1=x0+sx*9,y1=y0+sy*9,P=(x,y)=>[x,y,zc+.15];
   q(P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1),[.21,.205,.2],4,[x0,y0,x1,y1]);
   const p=[x0+sx*.9,y0+sy*.9];cyl([...p,zc+.15],[...p,zc+4.9],.08,.07,8,DARK);for(const [d,a] of [[[0,-sy],0],[[-sx,0],1]]){const h=[p[0]+d[0]*.35,p[1]+d[1]*.35,zc+3.7];box(mkF(h,[-d[1],d[0]],[d[0],d[1]]),-.2,.2,-.15,.15,-.5,.5,[.06,.07,.05]);glow([h[0]+d[0]*.2,h[1]+d[1]*.2,h[2]+.25],[1,.55,.06],.75,3,a*.5)}
   // the names: Kessler's along Kessler, Union Street's along Union Street (on the two corners south of the crossing), Canal Street's along
   // Canal Street (Orpheus's street is Canal Street on to the water)
   const K=mkF([p[0],p[1],zc+4.6],[1,0],[0,-1]),N=world(p[0],p[1],zc+4.2);for(const [G,n] of [[K,sy<0?'union':'kessler'],[N,'canalst']]){box(G,-.02,.02,-.9,.9,0,.34,[.06,.2,.13]);front2(G,-.03,-.88,.88,.01,.33,n,[1,1,1],24);front2(inner(G,0,0,0,PI),-.03,-.88,.88,.01,.33,n,[1,1,1],24)}}}
 // ---- Kessler Street's last block before the crossing (its pavements: Gemini's start a few metres up)
 for(const e of [-1,1])verge(4158,4198,e,3.1,[.2,.195,.19],4);
 // ---- past the crossing: Union Street and the square in front of City Hall
 square();
 KU=0}

// Orpheus: an old harbour bank turned supper room. Brick over a stone ground floor, arched windows red with velvet from inside, an oxblood canopy to the kerb
function orpheus(s){
 sel(s);const F=fr(s),E=kerbAt(s)+3.5,V=w=>E+w,ST=[.37,.33,.28],BR=[.17,.075,.055],BRASS=[.55,.4,.14],L=20;
 // The ground floor is the supper room (room.js, ORPH): the brick and the stone front stand round it, the door and the window by the piano
 // (OPEN, its curtains parted) go through the wall; the other windows are glass with the curtains drawn behind
 const R=ORPH,OW=R.window,D=R.door;
 box(F,-L,L,V(0),V(26),R.top,15.5,BR,3);box(F,-L,R.u0-.3,V(0),V(26),-.6,R.top,BR,3,'t');box(F,R.u1+.3,L,V(0),V(26),-.6,R.top,BR,3,'t');box(F,R.u0-.3,R.u1+.3,V(R.v1+.3),V(26),-.6,R.top,BR,3,'t');
 {const P=(u0,u1,z0,z1)=>box(F,u0,u1,V(-.14),V(R.v0),z0,z1,mul(ST,.8),4);
  P(-L-.12,OW-1.05,-.6,4.9);P(OW-1.05,OW+1.05,-.6,R.sill);P(OW-1.05,OW+1.05,R.head,4.9);P(OW+1.05,-D,-.6,4.9);P(-D,D,-.6,R.floor-.02);P(-D,D,R.lintel,4.9);P(D,L+.12,-.6,4.9)}
 box(F,-L-.3,L+.3,V(-.34),V(.3),4.9,5.25,mul(ST,1.08),4);box(F,-L-.45,L+.45,V(-.5),V(.3),15.5,16.1,mul(ST,1.08),4);box(F,-L-.2,L+.2,V(-.25),V(.3),16.1,17,BR,3);
 // upper floors: tall sash windows, most of them warm, a few with the curtains drawn red
 for(let f=0;f<3;f++)for(let i=0;i<10;i++){const u=-L+2+i*(2*L-4)/9,z=6.1+f*3.15;box(F,u-.85,u+.85,V(-.2),V(0),z-.18,z,mul(ST,1.05),4);
  const lit=hh(i,f+3),c=lit<.22?[.11,.012,.01]:lit<.35?[.015,.016,.02]:mul([.6,.3,.12],.18+.14*hh(f,i));q(F(u-.65,V(-.04),z+2.2),F(u+.65,V(-.04),z+2.2),F(u+.65,V(-.04),z),F(u-.65,V(-.04),z),c,lit<.35?8:7);box(F,u-.04,u+.04,V(-.1),V(-.02),z,z+2.2,[.08,.06,.05]);
  // stone reveals either side, so the glass sits back in the wall, and a hood over the head
  for(const a of [-.85,.66])box(F,u+a,u+a+.19,V(-.17),V(0),z,z+2.22,mul(ST,.95),4);box(F,u-.97,u+.97,V(-.26),V(0),z+2.2,z+2.44,mul(ST,1.05),4,'b')}
 // ground floor: five tall windows each side of the door, deep red inside with the lamps on the tables showing
 for(const u of [-17,-13,-9,-5.6,5.6,9,13,17]){if(u===OW){orpheusWindow(F,V,u,BRASS);continue}box(F,u-1.25,u+1.25,V(-.3),V(-.12),.7,4.2,mul(BRASS,.45),8);q(F(u-1.05,V(-.32),3.1),F(u+1.05,V(-.32),3.1),F(u+1.05,V(-.32),.9),F(u-1.05,V(-.32),.9),[.085,.012,.01],7);
  q(F(u-1.05,V(-.32),4.0),F(u+1.05,V(-.32),4.0),F(u+1.05,V(-.32),3.1),F(u-1.05,V(-.32),3.1),[.16,.075,.03],7);
  for(const w of [-.35,.35])box(F,u+w-.04,u+w+.04,V(-.4),V(-.3),.9,4,[.05,.035,.02]);for(const z of [1.65,2.4,3.1])box(F,u-1.05,u+1.05,V(-.4),V(-.3),z-.04,z+.04,[.05,.035,.02]);for(const k of [-.5,.5])glow(F(u+k,V(-.6),1.35),[1,.55,.25],.22)}
 // stone pilasters between the windows (a plinth, a capital), a sill under each window and a cornice over it: the windows sit back between them
 for(const u of [-19.3,-15,-11,-7.3,-4.15,4.15,7.3,11,15,19.3]){box(F,u-.26,u+.26,V(-.62),V(-.14),0,4.9,mul(ST,.92),4);box(F,u-.32,u+.32,V(-.7),V(-.14),-.1,.62,mul(ST,.78),4);box(F,u-.33,u+.33,V(-.74),V(-.14),4.5,4.9,mul(ST,1.06),4,'b')}
 for(const u of [-17,-13,-9,-5.6,5.6,9,13,17]){box(F,u-1.38,u+1.38,V(-.5),V(-.12),.56,.7,mul(ST,1.02),4);box(F,u-1.42,u+1.42,V(-.5),V(-.12),4.2,4.38,mul(ST,1.06),4,'b')}
 // the door: brass and dark wood under a lit fanlight, lanterns either side, in a deep stone surround
 // (the two leaves are drawn as they swing, room.js roomDyn; here the frame round them, open in the middle)
 {const WOOD=[.085,.042,.024];for(const e of [-1,1]){box(F,e>0?D:-1.9,e>0?1.9:-D,V(-.3),V(.1),0,3.9,WOOD,8);box(F,e>0?D:-D-.025,e>0?D+.025:-D,V(-.31),V(.11),0,R.lintel,mul(BRASS,.5),8)}box(F,-D,D,V(-.3),V(.1),R.lintel,3.9,WOOD,8,'b');box(F,-D,D,V(-.31),V(.11),R.lintel-.025,R.lintel,mul(BRASS,.5),8,'b');box(F,-D,D,V(-.3),V(R.v0),0,R.floor,mul(BRASS,.35),8)}   // a dark wood door-case, a thin brass edge
 q(F(-1.5,V(-.37),3.8),F(1.5,V(-.37),3.8),F(1.5,V(-.37),3.35),F(-1.5,V(-.37),3.35),[.6,.34,.12],7);
 for(const e of [-1,1]){box(F,e>0?1.92:-2.3,e>0?2.3:-1.92,V(-.78),V(-.1),0,4.1,mul(ST,.95),4);box(F,e>0?1.9:-1.98,e>0?1.98:-1.9,V(-.78),V(-.3),0,3.9,mul(ST,.7),4)}
 box(F,-2.42,2.42,V(-.86),V(-.1),4.1,4.5,mul(ST,1.08),4,'b');box(F,-1.98,1.98,V(-.78),V(-.3),3.9,4.1,mul(ST,.7),4,'b');
 for(const u of [-2.6,2.6]){box(F,u-.18,u+.18,V(-.6),V(-.3),2.6,3.3,[.08,.06,.03]);q(F(u-.13,V(-.62),3.25),F(u+.13,V(-.62),3.25),F(u+.13,V(-.62),2.65),F(u-.13,V(-.62),2.65),[1,.62,.28],7);glow(F(u,V(-.7),2.95),[1,.62,.3],.9);lamp(F(u,V(-1.2),2.8),[1,.62,.3],10,8,0)}
 // the canopy out to the kerb, on two brass poles, a row of bulbs under it
 const C=[.2,.018,.024];box(F,-2.7,2.7,V(-3.35),V(0),3.25,3.5,C,8,'b');
 // its valance: a deep oxblood drop round the three open sides, brass edges top and bottom, the house's line painted along the front
 box(F,-2.8,2.8,V(-3.5),V(-3.3),3.5,3.6,BRASS,8,'b');box(F,-2.78,2.78,V(-3.47),V(-3.38),2.9,3.5,C,8,'b');box(F,-2.8,2.8,V(-3.49),V(-3.36),2.84,2.9,BRASS,8,'b');
 for(const e of [-1,1]){box(F,e*2.74-.045,e*2.74+.045,V(-3.4),V(-.12),2.95,3.5,C,8,'b');box(F,e*2.74-.06,e*2.74+.06,V(-3.4),V(-.12),2.9,2.95,BRASS,8,'b')}
 side2(F,1,V(-3.48),-1.55,1.55,2.95,3.44,'supper',[1,1,1],24);for(const u of [-2.55,2.55]){cyl(F(u,V(-3.2),.15),F(u,V(-3.2),3.25),.045,.045,8,BRASS);cyl(F(u,V(-3.2),.15),F(u,V(-3.2),.28),.11,.11,8,BRASS)}
 for(let i=0;i<6;i++){const u=-2.2+i*.88;glow(F(u,V(-3.25),3.12),[1,.7,.4],.28)}lamp(F(0,V(-1.8),3.0),[1,.66,.38],8,10,.4);lamp(F(0,V(-3.2),2.9),[1,.6,.32],9,9,.5);
 // red carpet over the pavement, brass posts and a rope either side
 q(F(-1.2,V(-.3),.165),F(1.2,V(-.3),.165),F(1.2,V(-3.35),.165),F(-1.2,V(-3.35),.165),[.26,.02,.025],8);
 for(const u of [-1.5,1.5]){const p=[];for(const v of [-.8,-2.05,-3.3]){cyl(F(u,V(v),.15),F(u,V(v),1.05),.028,.028,8,BRASS);cyl(F(u,V(v),1.05),F(u,V(v),1.13),.05,.03,8,BRASS,8,1);p.push(F(u,V(v),.98))}wire(p[0],p[1],.16,.025,[.3,.02,.03],6)}   // the rope from the door to the middle post only: the carpet is open at the kerb end
 // its name in red neon over the canopy, a blade sign up the corner, the brass plate by the door
 side2(F,1,V(-.36),-6.2,6.2,5.5,7.05,'orpheus',[1,1,1],23);
 // the neon and the canopy throw their colour out over the wet street (red from the name, warm from under the canopy), where it lies in the water
 lamp(F(0,V(-9),4),[1,.14,.08],34,17,.1);lamp(F(-L+1.2,V(-8),5),[1,.14,.08],16,14,.1);lamp(F(0,V(-5.2),2.4),[1,.6,.3],10,10,.2);lamp(F(0,V(-1.5),6.3),[1,.25,.2],26,11,0);glow(F(0,V(-.7),6.3),[.9,.12,.08],3.2);
 {const B=inner(F,-L+1.2,V(-1.3),0,0);box(B,-.08,.08,-1,1,6.5,13,[.08,.03,.03]);front2(B,-.1,-.95,.95,6.6,12.9,'orpheusV',[1,1,1],23);front2(inner(B,0,0,0,PI),-.1,-.95,.95,6.6,12.9,'orpheusV',[1,1,1],23);lamp(B(-.6,0,9.7),[1,.25,.2],24,10,0);glow(B(0,0,9.7),[.9,.12,.08],2.6)}
 side2(F,1,V(-.32),2.45,3.85,1.35,1.6,'supper',[.9,.9,.9],24);
 // the valet's lectern at the kerb
 box(F,4.2,4.8,V(-3.1),V(-2.6),0,1.15,[.12,.06,.03],8);glow(F(4.5,V(-2.85),1.25),[1,.75,.4],.35)
}

// Union Street and the square in front of City Hall: Keep Up's, built by Keep Up's own code (kcity.js), as Leo shows them at 11:45. Under it, where
// Gemini's ground stops, level ground at the street's height, so nothing shows through between Keep Up's houses
function square(){
 const info=KCITY.build();if(testing)window.squareInfo=info;
 const z=KUX.p[2]-.12;for(let x=-420;x<300;x+=24)for(let y=-1300;y<-272;y+=24){const m=[x+12,y+12];if(y+24>-460&&!KCITY.inside(...m))continue;   // south of -460 Gemini has no ground at all
  sel('ku'+floor((x+420)/120)+'_'+floor(-y/120),700);q([x,y,z],[x+24,y,z],[x+24,y+24,z],[x,y+24,z],[.12,.115,.11],2)}
}

// ---------- the race: the bikes, the lamp going out in the tunnel, what is said on the headsets ----------
const RADIO=(window.Sign13Data&&Sign13Data.road&&Sign13Data.road.scorpio)||{grid:[],at:[],near:[],pass:[],back:[],won:[],lost:[]};
// the run's own road file (../road-story.js) times its lines by the metre: the script gives a share of the road
for(const a of RADIO.at||[])if(a.s===undefined&&a.share!==undefined)a.s=round(a.share*finish);
// the grid's three lines are said over the crane shot down to the bikes (as ../road-story.js does it in the run): the shot lasts as long as they do
ROUTE.flyby=max(ROUTE.flyby||4.2,2.4+(RADIO.grid||[]).reduce((a,l)=>a+(l.text?max(1.5,.75+l.text.length*.052)+.12:0),0));
const LO={dark:4,at:.32,from:RS.t0+30,to:RS.t1-190};
const scLong=t=>max(1.5,.75+t.length*.052);
const scTint={SCARLETT:'#ff8a8a',ELI:'#ffb3a3'};
function scLine(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',scTint[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
function scSpeak(S,list){if(typeof window.roadSay==='function'){window.roadSay(list.filter(l=>l.text));return}
 S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const l of list){if(!l.text)continue;S.say.push([t,l.who,l.text]);t+=scLong(l.text)+.12}S.until=t+.5}
const scCaptions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=scLong(x);if(q>0&&q<n)scLine(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};
// the headsets: the lines at their marks, and what she says when he comes up behind her, gets by, or loses it again
function scRadio(S){
 const o=S.o[0];if(!o)return;const gap=o.s-S.s,ahead=gap<-5?1:gap>5?0:S.was??0;S.rows=S.rows||(RADIO.at||[]).map(()=>0);S.ev=S.ev||{};
 const quiet=S.lo&&S.lo.go||S.lo&&S.lo.t1&&S.clock<S.lo.t1+3;
 const ev=S.was===undefined||quiet?'':ahead!==S.was?(ahead?'pass':'back'):gap>5&&gap<13?'near':'';S.was=ahead;
 if(ev==='pass'||ev==='back')S.pend=ev;else if(ev&&!S.pend)S.pend=ev;
 if((S.until||0)>S.clock)return;
 if(!STORY_ON)for(let i=0;i<S.rows.length;i++){const a=RADIO.at[i];if(S.rows[i]||S.s<a.s)continue;S.rows[i]=1;scSpeak(S,a.lines);return}
 const pe=S.pend;S.pend=null;if(pe==='near'&&!(gap>-3&&gap<16))return;if(pe==='back'&&gap<3)return;
 if(pe&&!S.ev[pe]&&RADIO[pe]&&RADIO[pe].length&&S.s<finish-150){S.ev[pe]=1;if(pe==='pass')S.ev.back=0;scSpeak(S,RADIO[pe])}}
let STORY_ON=false;
// The lamp going out. From the .32 mark on (Now watch. / Watch what?) she waits for the tunnel; in it, with Eli near enough to see her, her lamps
// go dark for four seconds: no tail lamp, no head lamp, nothing on the road in front of her and nothing of her on the map or the gap. She is a shape
// against the tunnel's lamps, and the sound of her. In the dark she crosses to his other side and changes places with him (comes back past him if he
// was ahead), her engine going over from one ear to the other; the lamps come on and she is somewhere else.
function scLights(S,h){
 const o=S.o[0];if(!o||S.end)return;
 if(!S.lo&&S.s>=LO.at*finish)S.lo={};
 const L=S.lo;if(!L)return;
 const lim=s=>halfW(s)-.75;
 if(!L.go&&!L.t1){
  const gap=o.s-S.s;
  if(o.s>LO.from&&S.s>RS.t0+8&&o.s<LO.to&&S.s<LO.to&&abs(gap)<42){
   // ahead of him: she drops back past him on his other side; beside him or behind: she goes by unseen and is up the road
   L.go=1;L.t=0;L.ds0=gap;L.x0=o.x;L.side=sign(o.x-S.x)||1;L.dsE=gap>6?-3.2:gap>-6?24:max(14,gap+40)}
  else if(S.s>=LO.to){L.t1=S.clock}   // never caught her in there: the moment is gone
  return}
 if(!L.go)return;
 if(typeof AIK==='object'&&AIK.on()){L.t+=h;if(L.t>=LO.dark){L.go=0;L.t1=S.clock}return}   // racing: the dark only; where she is, is her riding
 L.t+=h;const q=min(1,L.t/LO.dark);
 // over first (in front of him, or behind), then along his far side to the new place; never through him
 const want=clamp(S.x-L.side*2.7,-lim(o.s),lim(o.s)),side=abs(want-S.x)>2.1?want:clamp(S.x+L.side*2.7,-lim(o.s),lim(o.s));
 L.xt=L.xt===undefined?side:ease(L.xt,side,3,h);
 let ds=mix(L.ds0,L.dsE,sm(.3,1,q));const x=mix(L.x0,L.xt,sm(0,.32,q));
 if(abs(x-S.x)<2&&abs(ds)<3.4)ds=L.ds0>0?3.4:-3.4;
 const ns=S.s+ds;o.v=L.ps===undefined?o.v:clamp((ns-L.ps)/max(h,1e-3),0,70);L.ps=ns;o.s=ns;o.x=x;o.y=0;
 if(q>=1){L.go=0;L.t1=S.clock;o.v=S.v+(L.dsE>0?2:-1);S.ev=S.ev||{};S.ev.back=1;S.ev.pass=1;S.was=o.s>S.s?0:1}}
const scDark=S=>!!(S&&S.lo&&S.lo.go);
// Past the line, if he won: she does not stop nine metres back where nobody sees her (the kit's mark for a rival behind), she rides up on his
// inside and stops beside him, half a bike ahead, for what she has to say.
function scPull(S,h){
 const o=S.o[0];if(!o||!RT.stop||S.fail||!S.won)return;
 o.mark=RT.stop+.9;const lim=halfW(o.s)-.63,want=clamp(S.x-2.35,-lim,lim),x0=o.px??o.x;
 o.px=ease(x0,want,1.7,h);o.x=o.px;o.y=ease(o.y,atan2((o.px-x0)/max(h,1e-3),max(5,o.v)),7,h)}

// How fast a bike can take this road, metre by metre: the bends (about three g of cornering on the kit's tyres, times m) and the braking for them.
// The kit's duel paces a rival from a car's notion of the road (racekit/race.js roadPace); hers is scaled to this.
function scTab(m){const T=[];for(let s=roadStart;s<roadStart+track.length-6;s+=2){const c=abs((headingR(s+10)-headingR(s-6))/16);T.push(min(66,sqrt(9.81*3*m/max(c,1e-4))))}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*9.5*m));return T}
function setupRoute(){
 // Eli in his black tie, the tie off, his helmet on (castkit/race.py elibt)
 if(RIDER.who&&RIDER.who.elibt)RIDER.who.elirider=RIDER.who.elibt;
 // the black F4: a good deal more bike than Gemini's, heavier to throw about and quicker everywhere; the same grip, so it is fair
 Object.assign(BIKE.BK,{mass:296,torque:BIKE.BK.torque.map(([n,t])=>[n*1.2,t*1.12]),limit:12600,shiftUp:12300,shiftCruise:8400,shiftDown:7400,kick:9900,launch:7200,
  leanRate:[2.45,1.55],leanAcc:19,keyRise:2.3,keyFlip:5.2,cdA:[.45,.32]});
 STORY_ON=typeof window.roadSay==='function';
 // the dark bike: the same mesh with no lamps for the halos
 CARMESH.scDark=Object.assign(Object.create(CARMESH['996']),{head:[],tail:[]});
 const VT=scTab(DUEL.m||1),vt=s=>VT[clamp(floor((s-roadStart)/2),0,VT.length-1)];
 // Her pace (in place of the kit's duelPace, which paces a car): up to `free` she keeps the script's gap at his own speed; after it she rides at `pace`
 // of what the bike can do here, with only a touch of give either way, so the better rider wins. The kit holds a rival under 62 m/s; on the long
 // straights the F4 goes past that, and so does she (scStep below).
 duelPace=(o,S,D,h)=>{const ref=vt(o.s+o.v*.4),gap=o.s-S.s,T=D.script;let i=0;while(i<T.length-2&&S.s>T[i+1][0])i++;
  const a=T[i],b=T[i+1],want=mix(a[1],b[1],clamp((S.s-a[0])/(b[0]-a[0]))),f=sm(D.free-250,D.free+150,S.s);
  const led=max(S.v,8)+clamp((want-gap)*.45,-9,9),own=ref*D.pace+clamp(-gap*.02,-1.2,.8);
  return o.want=clamp(mix(led,own,f),ref*.55,ref*1.06)};
 const scStep=(S,h)=>{const o=S.o[0];if(o&&!S.end&&!(S.lo&&S.lo.go)&&o.want>62&&o.v>61.5)o.s+=(min(o.want,72)-o.v)*h};
 const fl=fleet;fleet=(t,S,F,racing,yaw)=>{const o=S&&S.o&&S.o[0],dk=racing&&scDark(S)&&o;let m;if(dk){m=o.d.mesh;o.d.mesh='scDark'}
  fl(t,S,F,racing,yaw);if(dk){o.d.mesh=m;for(const e of fleetList)if(e.rider===o.d.name){e.lit=1;e.dark=1;e.brake=0;e.paint=mul(e.paint||[0,0,0],.4)}}};
 // In the dark she is a shape and no more. The kit lights a bike and its rider the same wherever they are, so the dark is put on her as she is
 // drawn, on her own after the rest of the fleet: once for the depth only, once to darken what is behind her a little (a shadow going by), once
 // to add back a few per cent of her. Her glass (screen, visor) is left out.
 const fd=fleetDraw;fleetDraw=(u,t,brake,dist,air)=>{
  const i=fleetList.findIndex(e=>e.dark);if(i<0||!scDark(r))return fd(u,t,brake,dist,air);
  const her=fleetList.splice(i,1)[0],glass=fd(u,t,brake,dist,air),keep=fleetList,pv=parkedInView,T=r.lo.t,f=sm(0,.3,T)*(1-sm(LO.dark-.12,LO.dark,T));
  fleetList=[her];parkedInView=()=>[];
  const pass=(c,src,dst)=>{gl.blendColor(c,c,c,1);gl.blendFunc(src,dst);fd(u,t,brake,dist,air)};
  try{gl.colorMask(false,false,false,false);fd(u,t,brake,dist,air);gl.colorMask(true,true,true,true);
   gl.enable(gl.BLEND);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
   pass(mix(1,.42,f),gl.ZERO,gl.ONE_MINUS_CONSTANT_COLOR);pass(mix(1,.045,f),gl.CONSTANT_COLOR,gl.ONE)}
  finally{gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);gl.depthFunc(gl.LESS);gl.depthMask(true);fleetList=keep;parkedInView=pv;keep.push(her)}
  return glass};
 const nr=nextRival;nextRival=S=>scDark(S)?null:nr(S);
 const mh=mapHUD;mapHUD=S=>mh(scDark(S)?{s:S.s,x:S.x,yaw:S.yaw,tr:S.tr,o:[]}:S);
 // her engine carries it: louder than his while it lasts, going over from one ear to the other, the pitch bending as she closes and draws away;
 // his own engine and the wind drop back a little to let it through
 const st=soundTick;soundTick=()=>{st();if(!audio||!loops||paused||!scDark(r)||!pipes[1])return;const o=r.o[0],n=audio.currentTime,L=r.lo,f=sm(0,.25,L.t)*(1-sm(LO.dark-.2,LO.dark,L.t));
  const ds=o.s-r.s,away=sign(ds||1)*(o.v-r.v),hz=(1700+min(1,o.v/54)*5260+sin(o.s*.05)*390)/120*(1-clamp(away/340,-.12,.12));
  pipes[1].o.frequency.setTargetAtTime(hz,n,.05);pipes[1].pan.pan.setTargetAtTime(clamp(.55*(o.x-r.x),-.95,.95),n,.05);pipes[1].level.gain.setTargetAtTime(mix(.256,.42,f)*max(.6,1-abs(ds)/70),n,.05);
  pipes[0].level.gain.setTargetAtTime(pipes[0].level.gain.value*(1-.32*f),n,.05);wind.vol.gain.setTargetAtTime(wind.vol.gain.value*(1-.45*f),n,.05)};
 const step=raceStep;raceStep=(S,h,a)=>{step(S,h,a);scStep(S,h);
  if(!S.end){S.clock=(S.clock||0)+h;scLights(S,h);if(S.clock>.3&&(S.s>30||S.v>24))scRadio(S)}   // not while "hold W to accelerate" is on the screen
  else scPull(S,h);
  if(!S.end||STORY_ON)return;
  if(!S.said){S.clock=(S.clock||0)+h;if((S.afterT=(S.afterT||0)+h)>.9){S.said=1;S.say=[];S.until=S.clock;scSpeak(S,S.won?RADIO.won:RADIO.lost)}}
  else S.clock=(S.clock||0)+h};
 // the kit stops stepping a finished race at 2.9 s and only repaints on a change: her last words keep their own clock until they are said
 if(!STORY_ON){let last=0;const tick=ms=>{const d=last?min(.1,(ms-last)*.001):0;last=ms;
  if(typeof r==='object'&&r.end>2.9&&r.said&&!paused&&(r.clock||0)<(r.until||0)+.3){r.clock+=d;changed=true}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
 const ui=raceUI;raceUI=(S,t)=>{ui(S,t);if(!STORY_ON)scCaptions(S)};
 if(!STORY_ON){const mv=movie;movie=t=>{mv(t);let a=RT.fly+1.9;for(const l of RADIO.grid||[]){if(!l.text)continue;const q=t-a,n=scLong(l.text);if(q>0&&q<n)scLine(l.who,l.text,sm(0,.14,q)*(1-sm(n-.16,n,q)),648);a+=n+.12}}}
 const res=result;result=(S,v)=>{res(S,v);if(!STORY_ON)scCaptions(S)};
 const pc=parkCard;parkCard=S=>{pc(S);if(!STORY_ON&&!(S.end>PARK.go+2.5))scCaptions(S)};
 if(typeof r==='object')r=fresh()
}
