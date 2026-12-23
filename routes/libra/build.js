// ---------- LIBRA: puts the road together ----------
// Keep Up's pieces are built first, along Keep Up's own line (KU = 1, see route.js): the Academy and the pass, the tunnels, Ascension Head,
// the bridge and the city (only what can be seen from the heights is kept, see DROP in world.js). Then this road's line takes over: Harbour
// Heights (../shared/heights.js, as Keep Up's Friday has it), number 13 (street.js) and everything that moves.
// The rig's door is cut before the kit turns the packed meshes into buffers (meshes() lets go of them), see cabParts() in people.js
const setupRoute=()=>{PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};RAW=decode(data.bin);if(!textures.city)texture('city',cityArt());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}hooks()};
// The first picture is Keep Up's: from over the car park wall, the clock tower above the lit quad (../keep-up/build.js). Road coordinates, which are the world's here
const OPEN={eye:[2.4,-4.5,15.8],at:[-12.6,-65,10.4],fov:32,till:4.4};
// rows of the signs atlas as Keep Up paints them (../keep-up/pass.js), with row 11 this street's
function signs(){
 const img=document.createElement('canvas');img.width=1024;img.height=3192;const g=img.getContext('2d'),H=228;
 const panel=(j,a,b,c='#0e5349')=>{const y=j*H;g.fillStyle=c;g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.fillStyle='#fffceb';g.textAlign='center';g.font='bold 84px Arial';g.fillText(a,512,y+104,950);g.font='bold 52px Arial';g.fillText(b,512,y+188,950)};
 panel(0,'Port Aurelia   9','SOUTH   ↓');panel(1,'Blackwood Pass','SUMMIT TO BAY   ·   STEEP GRADE');panel(2,'Lantern Point','VISTA   ↖');panel(3,'Mountain Tunnels','TURN ON HEADLIGHTS');panel(4,'Ascension Bridge','↓          DOWNTOWN          ↓');
 // row 5, the gantry over Lantern Street above Lantern Foot, where the road divides (forkSign below): straight on for the hill, right for the harbor
 {const y=5*H;g.fillStyle='#0e5349';g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.beginPath();g.moveTo(512,y+22);g.lineTo(512,y+H-22);g.stroke();
  g.fillStyle='#fffceb';g.textAlign='center';g.font='bold 70px Arial';g.fillText('↑  THE HILL',256,y+100,470);g.fillText('HARBOR  ↗',768,y+100,470);
  g.font='bold 34px Arial';g.fillText('LITTLE ITALY  ·  BROADWAY',256,y+176,470);g.fillText('EMBARCADERO  ·  MARKET ST',768,y+176,470)}
 const tile=(i,j,f)=>{g.save();g.translate(j*H,i*H);f();g.restore()};
 // row 6: chevron, hairpin, 20 mph, grade, deer, blank
 for(const j of [0,1])tile(6,j,()=>{g.fillStyle='#ffad17';g.fillRect(0,0,H,H);g.strokeStyle='#171819';g.lineWidth=43;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(150),14);g.lineTo(m(62),114);g.lineTo(m(150),214);g.stroke()});
 tile(6,2,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.save();g.translate(114,114);g.rotate(-PI/4);g.strokeStyle='#15161a';g.lineWidth=15;g.strokeStyle='#15161a';g.beginPath();g.moveTo(34,52);g.lineTo(34,-12);g.arc(4,-12,30,0,-PI,true);g.lineTo(-26,26);g.stroke();g.beginPath();g.fillStyle='#15161a';g.moveTo(-50,18);g.lineTo(-2,18);g.lineTo(-26,56);g.fill();g.restore()});
 tile(6,3,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.strokeStyle='#15161a';g.lineWidth=8;g.strokeRect(10,10,H-20,H-20);g.fillStyle='#15161a';g.textAlign='center';g.font='bold 120px Arial';g.fillText('20',114,130);g.font='bold 48px Arial';g.fillText('MPH',114,194)});
 {const y=12*H;g.fillStyle='#a81a12';g.fillRect(0,y,1024,H);g.fillStyle='#fff3da';g.textAlign='center';g.font='italic bold 128px Georgia';g.fillText('Summit Gas',512,y+128,960);g.font='bold 50px Arial';g.fillText('OPEN  24  HOURS',512,y+196)}
 {const y=13*H;g.fillStyle='#0c0d10';g.fillRect(0,y,1024,H);g.font='bold 62px Arial';[['REGULAR','2.49'],['PLUS','2.59'],['SUPREME','2.69']].forEach(([a,b],i)=>{g.textAlign='left';g.fillStyle='#e9e6da';g.fillText(a,40,y+68+i*70);g.textAlign='right';g.fillStyle='#ffc23a';g.fillText(b,984,y+68+i*70)})}
 // row 7: portal names; 8: academy; 9: lookout board and the cabin sign
 const stone=(i,a,b)=>{const y=i*H;g.fillStyle='#8d867a';g.fillRect(0,y,1024,H);g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#3a3632';g.textAlign='center';g.font='bold 92px Georgia';g.fillText(a,512,y+112,930);g.font='bold 46px Georgia';g.fillText(b,512,y+184)};
 stone(7,'BLACKWOOD  TUNNEL','—   1936   —');stone(10,'HARBOR  TUNNEL','—   1936   —');
 {const y=8*H;g.fillStyle='#131a17';g.fillRect(0,y,1024,H);g.strokeStyle='#c79a52';g.lineWidth=5;g.strokeRect(16,y+16,992,H-32);g.fillStyle='#e7bd74';g.font='bold 92px Georgia';g.fillText('REDWOOD  ACADEMY',512,y+110,940);g.font='44px Georgia';g.fillText('FOUNDED  MDCCCLXXXVII',512,y+178)}
 {const y=9*H;g.fillStyle='#3b2a1c';g.fillRect(0,y,1024,H);g.strokeStyle='#e8dcb9';g.lineWidth=6;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#f3e8c8';g.font='bold 88px Georgia';g.fillText('Lantern Point',512,y+108);g.font='44px Georgia';g.fillText('ELEV  1 940  FT',512,y+178)}
 // row 11: Keep Up's chequer (its finish, downtown) is not needed here; Beaumont Street's name plate (0-640), 13 in white on black (640-832), 13 in cream on green (832-1024)
 {const y=11*H;g.fillStyle='#1b2740';g.fillRect(0,y,640,H);g.strokeStyle='#f2efe6';g.lineWidth=8;g.strokeRect(14,y+14,612,H-28);g.fillStyle='#f6f3ea';g.textAlign='center';g.font='bold 74px Georgia';g.fillText('BEAUMONT  STREET',320,y+112,590);g.font='36px Georgia';g.fillText('HARBOUR  HEIGHTS',320,y+176,560);
  g.fillStyle='#000';g.fillRect(640,y,192,H);g.fillStyle='#fff';g.font='bold 150px Georgia';g.fillText('13',736,y+166,180);
  g.fillStyle='#0d2a1a';g.fillRect(832,y,192,H);g.fillStyle='#efe6cc';g.font='italic bold 140px Georgia';g.fillText('13',928,y+162,176)}
 texture('signs',img,false)
}
function buildRoad(){
 const {q,put,group}=K,T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 // Keep Up's carriageway, as Keep Up lays it, to the far end of the bridge
 const strip=(from,to)=>{for(let s=from;s<to;s+=2){
  if(s%64===0)put();
  const b=s+2,w0=paved(s),w1=paved(b),N=s<A.t2b+20?6:8,flag=[1,0,0];
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}
 }put()};
 KU=1;
 group({to:4300},()=>{strip(-8,2640);group({from:2360},()=>strip(2640,3480));buildPass()});strip(3480,A.ramp+220);step('pass');
 // and on downtown, for the race to Orpheus at 10 PM (lines.js): as Keep Up lays it, crosswalks and open junctions marked, to Orpheus's corner
 {const s0=A.ramp+220;for(let s=s0;s<RACE.CR+12;s+=2){if(s%64===0)put();const b=s+2,w0=paved(s),w1=paved(b),flag=[1,walkAt(s+1)?1:0,crossAt(s+1)?1:0];
  for(let i=0;i<8;i++){const f=-1+2*i/8,g=-1+2*(i+1)/8;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}}put()}
 buildTunnels();step('tunnels');buildBridge();step('bridge');buildCity();step('city');
 // Keep Up's cars parked downtown are placed by its road metres: not wanted on this road; nor its people on the pavements there
 // except downtown, where the race to Orpheus goes: those are put in place now, by Keep Up's line, and kept where KEEP keeps them (hill.js)
 for(let i=PARKED.length-1;i>=0;i--){const c=PARKED[i];if(!c.p&&c.s>A.ramp+200&&c.s<RACE.CR+20){c.p=at(c.s,c.x);c.h=heading(c.s)+(c.turn||0)}if(!c.p||!KEEP(c.p[0],c.p[1]))PARKED.splice(i,1)}FOLK.length=0;
 // the Piazza in Little Italy (../shared/quarters.js): its people (five of the pavement folk, packed by route.js) and its scooters
 if(typeof QTR!=='undefined'){FOLK.push(...QTR.folk);if(typeof CARMESH!=='undefined'&&CARMESH.vespa)PARKED.push(...QTR.vespas)}
 KU=0;
 // Harbour Heights, as Keep Up's Friday has it; this road from the turn at Bridge Plaza (its metres are the Heights', from A.turn), co.r 2: the
 // Heights' own old asphalt, no lines (world.js). The two ways down from the Heights for 10 PM went up with Keep Up's city (../shared/quarters.js);
 // the gantry over Lantern Street before the fork
 HTS.build({libra:1});HTS.roads({v0:A.turn,col:[2,0,0]});
 forkSign();buildBeaumont();step('street');
 // Orpheus's street, Scorpio's, with its own kit (ocity.js)
 {const i=OCITY.build();step('orpheus '+JSON.stringify(i))}
 cabParts();
 sceneInfo=K.done();chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows);step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);warmUp();step('warm')
}
// the gantry over Lantern Street 70 m above Lantern Foot, facing the cars coming down: the hill straight on, the harbor right (signs row 5)
function forkSign(){
 const {q,post,box,lamp,put}=K,wi=RACE.M.fork-70+RACE.OFF,st=[.46,.46,.46],X=(x,z,v=0)=>WAYS.at('hill',wi+v,x,z),w=5.6,h=WAYS.heading('hill',wi);
 for(const e of [-1,1])post(X(e*w,-.6),X(e*w,7.9),.17,st,8,.15,51);for(const z of [6.1,7.7])for(const v of [-.4,.4])post(X(-w,z,v),X(w,z,v),.08,st,5,.08,51);
 for(let x=-w;x<w-.5;x+=1.3)post(X(x,6.1,-.4),X(x+1.3,7.7,-.4),.04,st,3,.04,51);
 q(X(-5.2,8.35,-.6),X(5.2,8.35,-.6),X(5.2,6.0,-.6),X(-5.2,6.0,-.6),[.95,.98,1],6,rowUV(5));
 for(const x of [-3.4,0,3.4]){post(X(x,8.5,-.5),X(x,8.7,-1.9),.04,st,4,.04,51);const F=K.frameAt(X(x,0,-1.9),h);box(F,-.35,-.1,8.62,.35,.1,8.76,[.2,.2,.2],51);lamp(X(x,8.3,-2),[1,.95,.82],1.5,5)}
 put()}
// Draws hidden frames along the whole road while the page loads, so no shader is compiled and no mesh uploaded on the way
function warmUp(){
 const px=new Uint8Array(4);
 for(let s=0;s<A.kerb;s+=s<720?90:170){const S=fresh();S.s=s;S.b=s+12;S.bx=1.3;S.v=30;S.time=s/30;S.boost=.5;S.brake=1;
  [...new Map((S.tr||[]).map(e=>[e.mesh,e])).values()].forEach((e,i)=>{e.s=s+16+i*12;e.ph=i*.15});
  take(40+s/40,S,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,mRoad.fb);gl.viewport(0,0,mRoad.w,mRoad.h);const u=use(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
 for(const i of [7,8]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures.road)}
 gl.blendFunc(gl.ONE,gl.ONE);for(const c of chunks){(c.blend?gl.enable:gl.disable).call(gl,gl.BLEND);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,scene.width,scene.height)
}
