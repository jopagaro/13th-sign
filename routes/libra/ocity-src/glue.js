// ===== Libra's own (ocity-src/glue.js): what of Scorpio's world is built here, where it stands, how it is drawn =====
// Built: Orpheus's street in Scorpio's metres from the quay (OC.s0) to the crossing's east edge (OC.s1; the crossing itself is Keep Up's here),
// Orpheus and the warehouses, Gemini's ground and the water round it. Scorpio's world and this page's (Keep Up's) are one rigid step apart
// (KCITY.place, made as Scorpio makes it: Keep Up's metre 8745 is the crossing): toS takes a point of this page's world to Scorpio's, toK back.
const OC={s0:-80,s1:147};
const OC_XA=atR(OC.s0)[0],OC_XB=atR(156)[0],OC_LO=min(OC_XA,OC_XB),OC_HI=max(OC_XA,OC_XB);
// Gemini's ground and quay walls only round the street; the water off its end
const OC_NEAR=(x,y,m=0)=>x>OC_LO-40-m&&x<OC_HI+40+m&&abs(y-CROSSY)<110+m;
const OC_WATER=(x,y)=>x>OC_HI-210&&x<OC_HI+620&&y>CROSSY-420&&y<CROSSY+420;
const ocToS=p=>KCITY.toS(p),ocToK=p=>KCITY.toK(p);
const ocTurn=(M,d)=>{const o=mv(M,[0,0,0]),q=mv(M,d);return [q[0]-o[0],q[1]-o[1],q[2]-o[2]]};
let ocBuilt=false,ocInfo=null;
// The supper room is Scorpio's (room.js) and is not built here: the doors are shut (room.js's leaves, standing closed) and behind the window by
// the piano and the fanlight there is the room's warm red dark
function ocShut(){
 const s=ORPH.s,F=fr(s),E=kerbAt(s)+3.5,V=w=>E+w,R=ORPH;sel(s);
 const RED=[.2,.045,.03];q(F(R.u0,V(4),R.top),F(R.u1,V(4),R.top),F(R.u1,V(4),R.floor),F(R.u0,V(4),R.floor),RED,7);q(F(R.u0,V(.7),R.floor),F(R.u1,V(.7),R.floor),F(R.u1,V(4),R.floor),F(R.u0,V(4),R.floor),mul(RED,.5),7);
 q(F(R.u0,V(4),R.top-.1),F(R.u1,V(4),R.top-.1),F(R.u1,V(.7),R.top-.1),F(R.u0,V(.7),R.top-.1),mul(RED,.35),7)}
// Orpheus's two door leaves, swung in about their outer edges as far as OCD.q (0 shut, 1 open), drawn each frame as ../scorpio/room.js roomDyn() draws
// them (dynBuild): dark wood, a round window in each, brass push plates. Somebody going in opens them (steps.js)
const OCD={q:0,to:0,n:-1};const ODB=new Bag();let odVao=null,odBuf=null;
function ocDoorsBuild(){const o=bag;bag=ODB;ODB.n=0;
 try{const F=fr(ORPH.s),RF=inner(F,0,kerbAt(ORPH.s)+3.5,0,0),th=OCD.q*1.55;
  for(const e of [-1,1]){const G=inner(RF,e*1.48,.04,0,e<0?th:PI-th),W=1.46;box(G,0,W,-.04,.04,ORPH.floor+.01,ORPH.lintel-.02,[.07,.035,.02],26);
   for(const d of [-1,1]){box(G,.18,W-.18,d*.045-.004,d*.045+.004,.25,.42,[.62,.44,.16],29);box(G,W-.3,W-.22,d*.045-.004,d*.045+.004,1.0,1.5,[.62,.44,.16],29);
    const c=[W/2,2.35],n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(r,t)=>G(c[0]+r*cos(t),d*.046,c[1]+r*sin(t));q(P(.26,a),P(.26,b),P(.31,b),P(.31,a),[.62,.44,.16],29);q(P(0,a),P(.26,a),P(.26,b),P(.26,b),[.5,.28,.12],7)}}}
 }finally{bag=o}}
function ocDoors(){
 if(!odBuf){odBuf=gl.createBuffer();odVao=gl.createVertexArray();gl.bindVertexArray(odVao);gl.bindBuffer(gl.ARRAY_BUFFER,odBuf);gl.bufferData(gl.ARRAY_BUFFER,112*400,gl.DYNAMIC_DRAW);
  attr(0,3,gl.FLOAT,28,0);attr(1,2,gl.FLOAT,28,12);attr(2,3,gl.BYTE,28,20,true);attr(3,4,gl.UNSIGNED_BYTE,28,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadIx);gl.bindVertexArray(null)}
 const F=fr(ORPH.s);if(hypot(eye[0]-F.o[0],eye[1]-F.o[1])>140)return;
 if(OCD.n!==OCD.q){OCD.n=OCD.q;ocDoorsBuild()}if(!ODB.n)return;
 gl.bindVertexArray(odVao);gl.bindBuffer(gl.ARRAY_BUFFER,odBuf);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(ODB.b,0,ODB.n*112),gl.DYNAMIC_DRAW);
 gl.drawElements(gl.TRIANGLES,min(ODB.n,maxQuads)*6,gl.UNSIGNED_INT,0);gl.bindVertexArray(null)}
function ocDoorStep(h){OCD.q=clamp(OCD.q+clamp(OCD.to-OCD.q,-h/.7,h/.7))}
function ocBuild(){
 const T=performance.now();KU=0;seed=1906;
 signs();scSigns();ocRoad();ocStreet();ocShut();ground();KU=0;finishBuild();ocBuilt=true;
 return ocInfo={ms:round(performance.now()-T),chunks:chunks.length,lamps:lampList.length,puffs:puffs.length,parked:parkedCars.length}}
// Where somebody is on Scorpio's street: its metre s, x across it (+ is Orpheus's side, the north), and how they face it (0: the way Scorpio's race goes, west)
function ocWhere(pS,dS){const d=unit(sub(atR(OC.s0+1),atR(OC.s0))),a=atR(OC.s0),s=OC.s0+(pS[0]-a[0])*d[0]+(pS[1]-a[1])*d[1],q=atR(s),n=[d[1],-d[0]];
 return {s,x:(pS[0]-q[0])*n[0]+(pS[1]-q[1])*n[1],yaw:dS?wrapA(atan2(dS[0],dS[1])-headingR(s)):0}}
const wrapA=a=>{while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a};
// Drawn inside world.js's frame, after this page's own world: the eye, the view and VP are turned into Scorpio's world for the time it takes,
// and Scorpio's own pass runs (world.js drawEnvironment there: its chunks, its air sprites; the wet road's mirror when close). This page's sky
// stands behind it. P: the player's car in this page's world (p, its nose d), lamps lit, braking; t the clock.
function ocDraw(P,t){
 if(!ocBuilt)return 0;
 const E0=eye,F0=fwd,R0=right,T0=topV,V0=VP,MK=KCITY.MK,MKi=KCITY.MKi,E=mv(MK,E0).slice(0,3);
 const mid=[(OC_LO+OC_HI)/2,CROSSY],dist=hypot(E[0]-mid[0],E[1]-mid[1]);if(dist>760)return 0;
 eye=E;fwd=ocTurn(MK,F0);right=ocTurn(MK,R0);topV=ocTurn(MK,T0);VP=mm(V0,MKi);
 try{
  const me=ocWhere(E),U=gOf(clamp(me.s,OC.s0,OC.s1)),air=airAt(wrapS(U)),deep=scene.width>640,plane=heightR(clamp(me.s,OC.s0,OC.s1));
  // the player's lamps on Scorpio's carriageway: its shader throws them ahead the way Scorpio's race goes (west), so they are not drawn for a car going east
  const cp=P&&P.p?mv(MK,P.p).slice(0,3):[0,0,-1e4],cd=P&&P.d?ocTurn(MK,P.d):[0,1,0],car=ocWhere(cp,cd),on=car.s>OC.s0-10&&car.s<OC.s1+20&&abs(car.x)<9;
  const cU=on&&abs(car.yaw)<PI/2?gOf(car.s):-1e5,cw=P&&P.lit?1:0;
  const pass=(M,clip,far)=>{
   if(clip>-900){let u=use(skyPr,['road']);gl.disable(gl.DEPTH_TEST);gl.uniform3f(u.f,fwd[0]*focus,fwd[1]*focus,-fwd[2]*focus);gl.uniform3f(u.r,right[0]*16/9,right[1]*16/9,-right[2]*16/9);gl.uniform3f(u.t,topV[0],topV[1],-topV[2]);gl.uniform3fv(u.air,air);gl.uniform1f(u.time,t);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
   let u=use(envPr,['road','bark','signs','lampT','cellT','mirror','signs2']);
   if(clip>-900||!deep){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,blank)}
   gl.uniformMatrix4fv(u.vp,false,M);const Ee=clip>-900?[eye[0],eye[1],2*clip-eye[2]]:eye;gl.uniform3fv(u.eye,Ee);
   gl.uniform3fv(u.air,air);gl.uniform4f(u.car,-car.x,cU,car.yaw,cw);gl.uniform1f(u.brake,P&&P.brake||0);gl.uniform1f(u.rider,0);gl.uniform1f(u.time,t);gl.uniform1f(u.plane,clip);
   gl.uniform4f(u.view,1/gl.drawingBufferWidth,1/gl.drawingBufferHeight,clip>-900||!deep?0:1,0);gl.uniform3fv(u.carP,cp);gl.uniform3fv(u.carD,cd);
   for(const c of chunks){const d=hypot(c.c[0]-eye[0],c.c[1]-eye[1])-c.r;if(d>(c.near?far*.6:min(c.sight,far*(c.sight>900?3:1)))||c.near&&clip>-900&&d>45||!inView(c.c,c.r,clip>-900?clip:undefined))continue;gl.bindVertexArray(c.vao);gl.drawElements(gl.TRIANGLES,c.n*6,gl.UNSIGNED_INT,0)}
   ocDoors();
   u=use(airPr,['road']);gl.uniformMatrix4fv(u.vp,false,M);gl.uniform3fv(u.eye,Ee);gl.uniform3fv(u.rt,right);gl.uniform1f(u.time,t);gl.uniform1f(u.plane,clip);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(puffVao);gl.drawArrays(gl.TRIANGLES,0,puffN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)};
  if(deep&&dist<420){
   const vp=[0,0,0,0];vp.splice(0,4,...gl.getParameter(gl.VIEWPORT));const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING);
   gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFb);gl.viewport(0,0,640,360);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   pass(mm(VP,[1,0,0,0,0,1,0,0,0,0,-1,0,0,0,2*plane,1]),plane,300);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...vp);
   gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,textures.mirror);gl.generateMipmap(gl.TEXTURE_2D)}
  pass(VP,-999,620);
  drawParked(t)
 }finally{eye=E0;fwd=F0;right=R0;topV=T0;VP=V0;gl.bindVertexArray(null)}
 return 1}
// Gemini's sky over Orpheus's street, as Scorpio has it: Scorpio lays Keep Up's (this page's own) over its own, more of it towards Union Street
// (../scorpio/kcity-src/glue.js sky: weight sm(-30, 50, -al), al along Union Street from the crossing); here the other way round, Gemini's laid
// over Keep Up's with the rest of the weight. Only near the street
function ocSky(t){
 if(!ocBuilt)return;const E0=eye,o=K_AT(8745),h=K_HEAD(8745),al=(E0[0]-o[0])*sin(h)+(E0[1]-o[1])*cos(h);
 const mid=ocToK([(OC_LO+OC_HI)/2,CROSSY,0]),near=1-sm(380,620,hypot(E0[0]-mid[0],E0[1]-mid[1])),a=(1-sm(-30,50,-al))*near;if(a<=.004)return;
 const MK=KCITY.MK,f=ocTurn(MK,fwd),rt=ocTurn(MK,right),tp=ocTurn(MK,topV),me=ocWhere(mv(MK,E0).slice(0,3)),air=airAt(wrapS(gOf(clamp(me.s,OC.s0,OC.s1))));
 const u=use(skyPr,['road']);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.uniform3f(u.f,f[0]*focus,f[1]*focus,f[2]*focus);gl.uniform3f(u.r,rt[0]*16/9,rt[1]*16/9,rt[2]*16/9);gl.uniform3f(u.t,tp[0],tp[1],tp[2]);
 gl.uniform3fv(u.air,air);gl.uniform1f(u.time,t);gl.enable(gl.BLEND);gl.blendColor(0,0,0,a);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)}
return {build:ocBuild,doors:OCD,doorStep:ocDoorStep,ORPH,draw:ocDraw,sky:ocSky,toS:ocToS,toK:ocToK,at:(s,x=0,z=0)=>ocToK(atR(s,x,z)),atS:atR,heading:s=>{const d=ocTurn(KCITY.MKi,[sin(headingR(s)),cos(headingR(s)),0]);return atan2(d[0],d[1])},headingS:headingR,height:s=>ocToK(atR(s))[2],
 kerbAt,where:ocWhere,OC,SC,KUX,CROSSY,get PHI(){return KCITY.PHI},get info(){return ocInfo},turnK:d=>ocTurn(KCITY.MKi,d)};
