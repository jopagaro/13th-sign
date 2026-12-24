// ===== the road home's own: where Keep Up's road stands in this road's world, what of it is kept, and how it is drawn =====
// KX.j is Keep Up's metre where the road home joins it: the foot of the bridge's city ramp, where Keep Up's road comes down into downtown. The road
// home comes in along the street there and drives Keep Up's road backwards from it: up the ramp, over the Ascension Bridge, past Ascension Head,
// through the two tunnels, up the pass, past Summit Gas and up the lane to the Lodge Gate. One rigid step MK (a turn about the vertical and a
// move) takes all of Keep Up's into this road's world (place(), from the host's line at the join); MKi takes it back.
// What is kept: everything of Keep Up's on the bridge side of the join. Downtown beyond it (the far side of a line square to the road there) is
// dropped, because there the host has its own street (Kessler Street, Marlowe Street).
const KX={j:6740,cut:4};
let MK=null,MKi=null,PHI=0,DZ=0,ready=false,KO=null,KD=null;
function place(p,h){const o=at(KX.j);PHI=h-(heading(KX.j)+PI);DZ=p[2]-o[2];
 MK=mm(tr(p),mm(rz(-PHI),tr([-o[0],-o[1],-o[2]])));MKi=mm(tr(o),mm(rz(PHI),tr([-p[0],-p[1],-p[2]])));
 KO=o;const hk=heading(KX.j);KD=[sin(hk),cos(hk)]}
const toS=p=>mv(MK,p).slice(0,3),toK=p=>mv(MKi,p).slice(0,3),turnK=d=>{const c=cos(PHI),s=sin(PHI);return [d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]]};
// how far a point of Keep Up's world is past the join, toward downtown (metres along the road's heading there)
const past=(x,y)=>(x-KO[0])*KD[0]+(y-KO[1])*KD[1];
const keepPt=(x,y)=>!KO||past(x,y)<KX.cut;
// a point of the host's world: is it Keep Up's (on the bridge side of the join)?
const kept=(x,y)=>{const p=toK([x,y,0]);return keepPt(p[0],p[1])};
function KEEP(b,n){const out=new Float32Array(n);let m=0;
 for(let t=0;t<n;t+=27)if(keepPt((b[t]+b[t+9]+b[t+18])/3,(b[t+1]+b[t+10]+b[t+19])/3)){for(let j=0;j<27;j++)out[m+j]=b[t+j];m+=27}   // kroad-speed: copied in place (a view per triangle was slow in WebKit)
 return out.subarray(0,m)}
// Builds Keep Up's road exactly as ../keep-up/build.js does, as far as the join; the cars it parks go to the host (cars, in the host's world).
const cars=[];
function build(){
 const T=performance.now();
 signs();   // Keep Up's sign sheet (pass.js), as ksigns: the kit's main.js only paints this road's own
 if(!textures.city){ktexture('city',paintCity());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}}
 const {put,group}=K;
 const strip=(from,to)=>{for(let s=from;s<to;s+=2){
  if(s%64===0)put();
  const b=s+2,w0=paved(s),w1=paved(b),N=s<A.t2b+20?6:8,flag=[1,s>6600&&walkAt(s+1)?1:0,s>6600&&crossAt(s+1)?1:0];
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}
 }put()};
 group({to:4300},()=>{strip(-8,2640);group({from:2360},()=>strip(2640,3480));buildPass()});strip(3480,KX.j);
 buildTunnels();buildBridge();buildCity();
 sceneInfo=K.done();chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows.filter(g=>keepPt(g.p[0],g.p[1])));
 for(const c of PARKED){const p=c.p||at(c.s,c.x),h=c.p?c.h:heading(c.s)+(c.turn||0);if(!keepPt(p[0],p[1])||!CARMESH[c.mesh])continue;
  const P=toS(p);cars.push({mesh:c.mesh,paint:c.paint===0?null:paintOf(c.paint||'black'),p:P,M:mm(tr(P),rz(-(h+PHI))),ku:c.s??null})}
 ready=true;
 return {ms:round(performance.now()-T),quads:sceneInfo.quads,chunks:chunks.length,lamps:sceneInfo.lamps,cars:cars.length}}
// Every frame: Keep Up's own drawing (its sky, the wet road's mirror, the bay's, every chunk, the halos), told where the car is on Keep Up's road
// and that it is going down it backwards (KDIR -1), with the camera turned into Keep Up's world for the while. The host draws its own after.
function frame(s,x,yaw,b,bx,by,t,brake){
 if(!ready)return;
 const V0=VP,e0=eye,f0=fwd,r0=right,u0=topV;
 VP=mm(V0,MK);eye=toK(e0);fwd=turnK(f0);right=turnK(r0);topV=turnK(u0);KDIR=-1;
 MIRROR_TO=toS;   // cars-shade: Keep Up's wet-road mirror draws the cars (the kit's mirrorFleet), which stand in this road's world
 try{drawEnvironment(s,x,yaw,b,bx,by,t,brake)}finally{KDIR=1;VP=V0;eye=e0;fwd=f0;right=r0;topV=u0;MIRROR_TO=null}}
// Draws every chunk once into the small mirror picture while the page loads, so nothing is compiled or uploaded on the road (../keep-up/build.js)
function warm(){if(!mRoad)return;const px=new Uint8Array(4);
 gl.bindFramebuffer(gl.FRAMEBUFFER,mRoad.fb);gl.viewport(0,0,mRoad.w,mRoad.h);kuse(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
 for(const i of [7,8]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures.road)}
 gl.blendFunc(gl.ONE,gl.ONE);for(const c of chunks){(c.blend?gl.enable:gl.disable).call(gl,gl.BLEND);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,scene.width,scene.height)}
// ===== only the Ascension Bridge, for a road that passes it without driving it (Aries, along the city's shore under its south end) =====
// placePart: Keep Up's point pK (with the bridge's heading there, hK) lands on the host's point pS, turned to the host's heading hS. Nothing is cut.
function placePart(pK,hK,pS,hS){PHI=hS-hK;DZ=pS[2]-pK[2];KO=null;
 MK=mm(tr(pS),mm(rz(-PHI),tr([-pK[0],-pK[1],-pK[2]])));MKi=mm(tr(pK),mm(rz(PHI),tr([-pS[0],-pS[1],-pS[2]])))}
// the bridge as Keep Up builds it: both anchorages, both towers, the cables, the deck and its lamps, and the off-ramp viaduct; not the bay,
// the waterfront or the town (the host has its own). PART.s is the Keep Up metre its pieces are drawn for (inside every group's range).
const PART={s:6100};
function buildPart(){const T=performance.now();
 signs();
 const {put,group}=K;
 group({from:4300,to:6800,far:2600},()=>{for(let s=A.br0-20;s<A.ramp+480;s+=4){if(s%64===0)put();const b=s+4,w0=paved(s),w1=paved(b);for(let i=0;i<8;i++){const f=-1+i/4,g=-1+(i+1)/4;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[1,0,0],1)}}put()});
 briAnchor(A.br0,1);briAnchor(A.br1,-1);briTower(A.tw1);briTower(A.tw2);briCables();briDeck();briFurniture();briRamp();
 sceneInfo=K.done();chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows);ready=true;
 return {ms:round(performance.now()-T),quads:sceneInfo.quads,chunks:chunks.length}}
// drawn into the host's picture with the host's camera (vp, eye; the mirror pass too, flip), fog air = [_, far, r, g, b]; no sky, no mirrors of its own
function drawPart(vp,ey,air,t,flip,res){
 if(!ready)return;const V0=VP,e0=eye,f0=fwd,r0=right,u0=topV,s0=curS;
 VP=mm(vp,MK);eye=toK(ey);fwd=turnK(f0);right=turnK(r0);topV=turnK(u0);curS=PART.s;envT=t;
 try{
  const list=visibleChunks(air,chunks,flip?1:0),u=kuse(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
  gl.uniform4f(u.car,0,PART.s,0,0);gl.uniform4f(u.bike,0,-1e4,0,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.time,t);gl.uniform1f(u.pass,0);
  gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);gl.uniform4fv(u.mir,[0,0,1,-1e9]);gl.uniform2f(u.res,res[0],res[1]);gl.uniform3fv(u.hp,[0,0,-1e4]);gl.uniform3fv(u.hd,[0,1,0]);
  for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  const v=kuse(haloPr);gl.uniform4fv(v.mir,[0,0,1,-1e9]);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,curS);gl.uniform1f(v.far,air[1]);gl.uniform1f(v.pass,0);gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
 }finally{VP=V0;eye=e0;fwd=f0;right=r0;topV=u0;curS=s0}}
// ===== w3-head (23 Dec): ASCENSION HEAD, one piece for the roads that come to it without driving the whole of Keep Up's road =====
// Capricorn's far side (down the old state road), the Pisces road (over the bridge in fog, round the island, up the old state road) and the Long
// Way Home (over the bridge at dawn and into tunnel 2) place it with placePart() and build it with buildHead(): Keep Up's own road from inside
// tunnel 2 to the bridge's south end, the headland (tunHeadland: the land, the parapets, lamps, cypress, the overlook and its shrine, the path and
// steps, the houses), the coast road under the north span, both anchorages, both towers, the cables, the deck and its lamps. Then what only this
// piece adds: Leo's island in the road (places.js buildIsland, the same place and size), and the OLD STATE ROAD: it leaves the main road on the
// overlook's side just north of the island, up a short cutting between stone wing walls to a 1911 portal in the rock, so the road to the
// observatory goes into the hill here and its junction is seen from the bridge. Drawn with drawHead() in the host's picture, with the host's air
// and (light) the host's sun: golden hour, night, fog, dawn. Hosts set HEAD.* before buildHead(); nothing here runs for Going Home or Virgo.
const HEAD={from:4560,to:6172,bore:0,cap:true,coast:false,shore:true,island:true,arm:true,armBore:46,armOpen:false,board:true,
 isl:{c:[526.0167,3504.1705],r:3.852,out:11.409,z:-209.5775},       // Leo's island (../../leo/places.js islandShape(), measured on Leo's page)
 A:{s:4770,turn:.35,app:20,w:3.6,rise:.05,grade:.06}};               // the old state road: where it leaves, how far it turns off, the cutting, the half width
let HEADON=false,HEADREADY=false,AF=null,HEADLAND=null,HSOFT=0;   // HSOFT: how far a host's headland face lies back (0 on Keep Up's own road)   // HEADLAND: tunHeadland's land (HR, HL, HT), kept by gen.py's patch
// the old state road in Keep Up's world: a frame at the road's edge, u across (right as you go in), v in, z up from the main road there
function headArm(){if(AF)return AF;const a=HEAD.A,s=a.s,o=at(s,-(paved(s)+.15)),h=heading(s)+PI+a.turn,F=K.frameAt(o,h);
 const zv=v=>v<=0?0:v<a.app?a.rise*v*v/(2*a.app):a.rise*a.app/2+(v-a.app)*a.grade;
 AF={F,h,o,zv,dir:[sin(h),cos(h)],rt:[cos(h),-sin(h)],uv:p=>{const d=[p[0]-o[0],p[1]-o[1]];return [d[0]*cos(h)-d[1]*sin(h),d[0]*sin(h)+d[1]*cos(h)]}};return AF}
// is Keep Up's road point (s, x) in the old state road's cutting (or within m metres of it)?
function headIn(s,x,m=3){if(!HEADON||!HEAD.arm)return false;const A=headArm(),[u,v]=A.uv(at(s,x));return v>-2-m&&v<HEAD.A.app+1&&abs(u)<HEAD.A.w+3+m}
const headGap=s=>headIn(s,-(paved(s)+.75),1.5);
// the headland's land, cut down to the old state road's floor where it goes in, with steep banks rising behind the wing walls
function headCut(x,s,z){if(!HEADON||!HEAD.arm)return z;const A=headArm(),p=at(s,x),[u,v]=A.uv(p),a=HEAD.A;if(v<-6||v>a.app+.6)return z;
 const fl=height(a.s)+A.zv(max(0,v))-height(s)-.35,side=max(0,abs(u)-a.w-1.1);return min(z,mix(z,fl+side*2.4,sm(-6,-1,v)*(1-sm(a.w+14,a.w+24,abs(u)))))}
// Keep Up's metres (s along, x across) of a point of Keep Up's world, from the nearest of a few guesses
function kProj(p,s0){let s=s0;if(s0===undefined){let b=1e18;for(let t=4300;t<=6600;t+=40){const o=at(t),d=(o[0]-p[0])**2+(o[1]-p[1])**2;if(d<b){b=d;s=t}}}
 for(let i=0;i<5;i++){const o=at(s),h=heading(s);s+=(p[0]-o[0])*sin(h)+(p[1]-o[1])*cos(h)}const o=at(s),h=heading(s);return {s,x:(p[0]-o[0])*cos(h)-(p[1]-o[1])*sin(h)}}
// the head's own sign sheet (two rows of 228 in 1024 x 456): the green junction board, the old portal's name stone. Read by kind 9 (hall) in drawHead
function headSigns(){const c=document.createElement('canvas');c.width=1024;c.height=456;const g=c.getContext('2d'),H=228;
 {const y=0;g.fillStyle='#0e5349';g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.fillStyle='#fffceb';g.textAlign='center';
  g.font='bold 74px Arial';g.fillText('Old State Road',560,y+96,760);g.font='bold 50px Arial';g.fillText('OBSERVATORY   4 MI',560,y+180,760);
  g.save();g.translate(110,y+114);g.fillStyle='#fffceb';g.beginPath();g.moveTo(-62,0);g.lineTo(-8,-52);g.lineTo(-8,-22);g.lineTo(62,-22);g.lineTo(62,22);g.lineTo(-8,22);g.lineTo(-8,52);g.closePath();g.fill();g.restore()}
 {const y=H;g.fillStyle='#8d867a';g.fillRect(0,y,1024,H);g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#3a3632';g.textAlign='center';g.font='bold 92px Georgia';g.fillText('OLD  STATE  ROAD',512,y+112,930);g.font='bold 46px Georgia';g.fillText('—   1911   —',512,y+184)}
 texture('kheadsigns',c,false)}
// Leo's island: the same asphalt round it, red and white kerb, grass and tall lamp as ../../leo/places.js buildIsland (its boards and arrows are Leo's)
function headIsland(){const {q,post,lamp,glow,group}=K,I=HEAD.isl,c=I.c,z=I.z,R=I.r,P=(a,d,h=0)=>[c[0]+sin(a)*d,c[1]+cos(a)*d,z+h];
 group({from:4480,to:5300,far:620},()=>{
  const Ro=I.out+3.4,N=48,kOf=p=>{const k=kProj(p,4790);return [k.x,k.s]};
  for(let i=0;i<N;i++){const a=i*TAU/N,b=(i+1)*TAU/N;for(const [d0,d1] of [[R-.2,R+3],[R+3,Ro]]){const A=P(a,d0,.075),B=P(b,d0,.075),C=P(b,d1,.075),D=P(a,d1,.075);
   const edge=pt=>{const k=kProj(pt,4790);return abs(k.x)<paved(k.s)+.3||k.x<0&&k.x>-17.6&&k.s>4783&&k.s<4801};
   if(!edge(C)&&!edge(D))continue;K.q4(A,B,C,D,kOf(A),kOf(B),kOf(C),kOf(D),[1,0,1],1)}}
  for(let i=0;i<40;i++){const a=i*TAU/40,b=(i+1)*TAU/40,col=i%2?[.95,.93,.88]:[.75,.08,.06];
   q(P(a,R,.28),P(b,R,.28),P(b,R,.06),P(a,R,.06),col,5,[0,0,1,.3]);q(P(a,R-.35,.3),P(b,R-.35,.3),P(b,R,.28),P(a,R,.28),mul(col,1.1),5,[0,0,1,.3]);
   q(P(a,0,.32),P(b,0,.32),P(b,R-.35,.3),P(a,R-.35,.3),[.07,.13,.06],5,[0,0,R,1])}
  const o=P(0,0,0);post(o,add(o,[0,0,8.4]),.13,STEEL,8,.09);post(add(o,[0,0,8.2]),add(o,[0,0,8.9]),.34,[1.5,1.2,.75],8,.3,7);
  glow(add(o,[0,0,8.55]),WARM,4.2,900);lamp(add(o,[0,0,8]),[1,.72,.42],2.4,24)})}
// the old state road: its mouth on the main road (flared, a stop line), the cutting and its wing walls, the 1911 portal, the bore, the boards
function headArmBuild(){const {q,q4,post,lamp,glow,group,box}=K,a=HEAD.A,A=headArm(),F=A.F,L=a.app+HEAD.armBore,W=a.w;
 const Z=v=>A.zv(v),hw=v=>W+5.5*(1-sm(-1,10,v)),P=(u,v,dz=0)=>F(u,v,Z(v)+dz),onRoad=p=>{const k=kProj(p,a.s);return k.x>-paved(k.s)-.05};
 // a point across the mouth: pushed in along the old road until it is off the main road's asphalt (the two surfaces meet at its edge)
 const mouth=(f,v)=>{let p=P(f*hw(v),v);if(!onRoad(p))return [p,v];let lo=v,hi=v+16;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(onRoad(P(f*hw(m),m)))lo=m;else hi=m}return [P(f*hw(hi),hi),hi]};
 group({from:4480,to:5300,far:900},()=>{
  // the asphalt: Keep Up's road shader, v.y in the pass's range (1100 + metres in), v.x stretched so its edge lines are this road's edges
  const sx=4.76/W,fs=[-1,-.6,-.25,0,.25,.6,1];
  for(let v=-6;v<L;v+=2){const v1=v+2;for(let i=0;i<fs.length-1;i++){const f0=fs[i],f1=fs[i+1];
   const [A0,va]=mouth(f0,v),[B0,vb]=mouth(f1,v),[C0,vc]=mouth(f1,v1),[D0,vd]=mouth(f0,v1);if(va>=v1+1e-3&&vb>=v1+1e-3)continue;
   const flag=v<2?[1,0,1]:[1,0,0];q4(add(A0,[0,0,.02]),add(B0,[0,0,.02]),add(C0,[0,0,.02]),add(D0,[0,0,.02]),[f0*hw(va)*sx,1100+va],[f1*hw(vb)*sx,1100+vb],[f1*hw(vc)*sx,1100+vc],[f0*hw(vd)*sx,1100+vd],flag,1)}}
  // the stop line across the way out, 3 m in
  q(P(-W+.1,3,.04),P(W-.1,3,.04),P(W-.1,2.55,.04),P(-W+.1,2.55,.04),[.78,.79,.76],5,[0,0,1,.2]);
  // wing walls: coursed stone along both sides of the cutting, rising with the bank to the portal; a coping on top
  const st=[.5,.47,.42];
  for(const e of [-1,1])for(let v=1;v<a.app;v+=1.5){const v1=min(a.app,v+1.5),h0=.9+8.6*sm(1,a.app,v),h1=.9+8.6*sm(1,a.app,v1),u=e*(W+.75);
   q(P(u,v,h0),P(u,v1,h1),P(u,v1,-.4),P(u,v,-.4),st,18,[v,h0,v1,-.4]);q(P(u+e*.55,v,h0+.1),P(u+e*.55,v1,h1+.1),P(u-e*.06,v1,h1+.1),P(u-e*.06,v,h0+.1),mul(st,1.22),18,[v,0,v1,.5])}
  // the portal: a stone head wall round a round-headed arch, a name stone, a cornice, two lanterns
  const AW=W+.55,AZ=4.3,arch=u=>abs(u)>=AW?0:AZ+AW*.62*sqrt(1-(u/AW)**2),cols=[-10,-8.5,-7,-5.5,-AW,-3.2,-2.2,-1.1,0,1.1,2.2,3.2,AW,5.5,7,8.5,10];
  for(let i=0;i<cols.length-1;i++){const u0=cols[i],u1=cols[i+1],H=12.2;q4(P(u0,a.app,H),P(u1,a.app,H),P(u1,a.app,arch(u1)),P(u0,a.app,arch(u0)),[u0,H],[u1,H],[u1,arch(u1)],[u0,arch(u0)],st,18)}
  box((u,v,z)=>P(u,a.app+v,z),-10.4,-.55,12.2,10.4,.6,12.75,mul(st,1.25),18,[0,.6,20,0]);box((u,v,z)=>P(u,a.app+v,z),-AW-.5,-.45,AZ-.2,AW+.5,.05,AZ+.15,mul(st,1.15),18,[0,.4,8,0]);
  q(P(-4.2,a.app-.08,10.9),P(4.2,a.app-.08,10.9),P(4.2,a.app-.08,8.7),P(-4.2,a.app-.08,8.7),[.5,.48,.45],9,[0,.5,1,1]);
  for(const e of [-1,1])lantern((u,v,z)=>P(u,a.app+v,z),e*(W+2.6),-.9,3.1,.9,11);
  // the bore: a lining of board-formed concrete, a lamp every 15 m; its far end shut by the dark unless a host drives on into it
  for(let v=a.app;v<L;v+=3){const v1=min(L,v+3);const N=10;for(let i=0;i<N;i++){const t0=PI*i/N,t1=PI*(i+1)/N,pa=t=>[-cos(t)*AW,sin(t)*AW*.62+AZ];const [u0,w0]=pa(t0),[u1,w1]=pa(t1);q(P(u0,v1,w0),P(u1,v1,w1),P(u1,v,w1),P(u0,v,w0),[.62,.6,.56],16)}
   for(const e of [-1,1])q(P(e*AW,v,AZ),P(e*AW,v1,AZ),P(e*AW,v1,-.1),P(e*AW,v,-.1),[.58,.56,.52],16);
   if((v-a.app)%15<3&&v>a.app+4){const o=P(0,v+1.5,AZ+AW*.62-.25);post(o,add(o,[0,0,-.12]),.22,[1.6,1.2,.6],6,.2,7);glow(add(o,[0,0,-.2]),WARM,.9,260);lamp(add(o,[0,0,-.6]),[1,.7,.36],.8,9)}}
  if(!HEAD.armOpen)q(P(-AW,L,AZ+AW*.62+.2),P(AW,L,AZ+AW*.62+.2),P(AW,L,-.2),P(-AW,L,-.2),[0,0,0],5);
 });
 // the green board before the junction, going up from the bridge (on the right, by the parapet) and coming down from the tunnel
 if(HEAD.board)group({from:4480,to:5300,far:700},()=>{for(const [s,e] of [[4836,-1],[4712,1]]){const x=e*(paved(s)+1.6),o=at(s,x),F=K.frameAt(o,heading(s)+(e<0?PI:0));
  for(const u of [-1.7,1.7])post(F(u,0,-.3),F(u,0,3.6),.08,STEEL,6);box(F,-2.3,-.05,1.55,2.3,.05,3.85,[.62,.64,.62],9,[0,0,1,.5]);lamp(F(0,-1.3,4.2),[.8,.85,.9],.45,6)}});
}
// builds it all once (the host calls placePart first); KEEP is not used, nothing is cut away
function buildHead(){const T=performance.now();HEADON=true;if(HEAD.shore)HSOFT=46;
 signs();headSigns();
 const {put,group}=K;
 const strip=(from,to)=>{for(let s=from;s<to;s+=2){if(s%64===0)put();const b=s+2,w0=paved(s),w1=paved(b),N=s<A.t2b+20?6:8;
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[1,0,0],1)}}put()};
 group({from:4300,to:6800},()=>strip(HEAD.bore?A.t2b-HEAD.bore:HEAD.from,HEAD.to));
 // tunnel 2 as Keep Up builds it: HEAD.bore metres of it for a road that drives on into it (the host's own bore goes on from there), else its
 // last 70 m behind the portal, shut by the dark
 tunBore(A.t2b-(HEAD.bore||70),A.t2b);if(!HEAD.bore&&HEAD.cap)group({from:4480,to:5300},()=>{const F=K.frameAt(at(A.t2b-70),heading(A.t2b-70)+PI);K.q(F(-8,0,9),F(8,0,9),F(8,0,-.5),F(-8,0,-.5),[0,0,0],5)});
 tunHeadland();if(HEAD.coast)tunCoastRoad();if(HEAD.shore)headShore();   // coast: Saturday's coast road under the side span, off by default (it lies on Keep Up's shore, which a host's sea has not got)
 briAnchor(A.br0,1);briAnchor(A.br1,-1);briTower(A.tw1);briTower(A.tw2);briCables();briDeck();briFurniture();
 if(HEAD.island)headIsland();if(HEAD.arm)headArmBuild();
 HEADON=false;
 sceneInfo=K.done();chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows);ready=HEADREADY=true;
 return {ms:round(performance.now()-T),quads:sceneInfo.quads,chunks:chunks.length}}
// the host's sun on the head (light): {day 0 night..1 full day, sun:[x,y,z] toward the sun in the host's world, sunc:[r,g,b], amb:[r,g,b] sky light}
const HL0={day:0,sun:[0,0,1],sunc:[1,1,1],amb:[.3,.35,.45]};
// drawn into the host's picture with the host's camera (vp, eye; the mirror pass too, flip); air = [_, far, r, g, b] the host's haze;
// o.car = {p, h, on}: the host's car (world point, heading, head lamps 0..1), so its lamps light the head's road and walls; o.light as HL0
function drawHead(vp,ey,air,t,flip,res,o={}){
 if(!HEADREADY)return;const V0=VP,e0=eye,f0=fwd,r0=right,u0=topV,s0=curS,L=o.light||HL0;
 VP=mm(vp,MK);eye=toK(ey);fwd=turnK(f0);right=turnK(r0);topV=turnK(u0);curS=clamp(kProj(eye).s,4480,6400);envT=t;
 const tx0=TX.hall;TX.hall='kheadsigns';
 try{
  // every chunk of the piece is in range wherever the host's eye is (Keep Up's ranges hide its pieces from its own road; a host looks from off it, from up
  // the old state road too): only distance and the view cull here
  const cS0=curS;curS=clamp(curS,4560,4720);const list=visibleChunks(air,chunks,flip?1:0);curS=cS0;const u=kuse(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
  let cw=0,cx=0,cs=-1e4,cy=0,hp=[0,0,-1e4],hd=[0,1,0];
  if(o.car&&o.car.on>0){const p=toK(o.car.p),hK=o.car.h-PHI,k=kProj(p,curS),d=hK-heading(k.s),dir=cos(d)<0?-1:1;
   const A2=HEAD.arm?headArm():null,[au,av]=A2?A2.uv(p):[0,-1e3];
   if(A2&&av>2&&av<HEAD.A.app+HEAD.armBore+40&&abs(au)<HEAD.A.w+2){const dd=hK-A2.h,di=cos(dd)<0?-1:1;cx=au*4.76/HEAD.A.w;cs=1100+av;cy=di<0?atan2(sin(dd+PI),cos(dd+PI)):atan2(sin(dd),cos(dd));cw=di*o.car.on}
   else{cx=k.x;cs=k.s;cy=dir<0?atan2(sin(d+PI),cos(d+PI)):atan2(sin(d),cos(d));cw=dir*o.car.on}
   hp=add(p,[sin(hK)*1.9,cos(hK)*1.9,.7]);hd=[sin(hK),cos(hK),0]}
  gl.uniform4f(u.car,cx,cs,cy,cw);gl.uniform4f(u.bike,0,-1e4,0,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.time,t);gl.uniform1f(u.pass,0);
  gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);gl.uniform4fv(u.mir,[0,0,1,-1e9]);gl.uniform2f(u.res,res[0],res[1]);gl.uniform3fv(u.hp,hp);gl.uniform3fv(u.hd,hd);
  if(u.hnite)gl.uniform1f(u.hnite,o.light?(L.nite??clamp(1-L.day*1.6,0,1)):0);
  if(u.hday){gl.uniform4f(u.hday,...L.sunc,L.day);gl.uniform3fv(u.hsun,turnK(L.sun));gl.uniform3fv(u.hamb,L.amb)}
  for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  const v=kuse(haloPr);gl.uniform4fv(v.mir,[0,0,1,-1e9]);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,curS);gl.uniform1f(v.far,air[1]);gl.uniform1f(v.pass,0);if(v.hdim)gl.uniform1f(v.hdim,.85*L.day);gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
 }finally{TX.hall=tx0;VP=V0;eye=e0;fwd=f0;right=r0;topV=u0;curS=s0}}
// the far end of the piece's bore up the old state road, in Keep Up's world (before placePart): p [x, y, z], h the way in. A host that comes down the
// old state road places the piece with placePart(headEnd().p, headEnd().h - PI, its own road there, its heading)
function headEnd(){const a=HEAD.A,A=headArm(),v=a.app+HEAD.armBore,f=A.F(0,v,0);return {p:[f[0],f[1],height(a.s)+A.zv(v)],h:A.h,v}}
// a point of the old state road in Keep Up's world (u across, v in from the main road's edge, on its floor), and Keep Up's point as (u, v), for a
// host that drives it (the Pisces road)
function headArmK(u,v){const A=headArm(),f=A.F(u,v,0);return [f[0],f[1],height(HEAD.A.s)+A.zv(max(0,v))]}
const headArmUV=pK=>headArm().uv(pK);
// the way through the head for a road off the bridge and up the old state road (the Pisces road, the Long Way Home), in Keep Up's world, a metre
// at a time from Keep Up 4872 (the deck's north end): the crown line off the deck, out to the ring round Leo's island (kerb 3.85, out 11.4: about
// 7.6 from its middle, on its west side), then the old state road's middle line to the end of the piece's bore. P [x, y], h the traveller's heading,
// z Keep Up's height
let HEADWAY=null;
function headWay(){if(HEADWAY)return HEADWAY;const E=headEnd(),kA=(s,x)=>at(s,x),arm=headArmK;
 const C=[kA(4884,0),kA(4872,0),kA(4860,0),kA(4846,-.6),kA(4832,-2.4),kA(4818,-5.2),kA(4804,-8.2),kA(4791,-9.5),kA(4779,-9.6),arm(0,7),arm(0,13),arm(0,20)];
 for(let v=28;v<=E.v+8;v+=8)C.push(arm(0,min(v,E.v)));
 const cr=(a,b,c,d,t)=>[0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t));
 const fine=[];for(let i=1;i<C.length-2;i++)for(let j=0;j<40;j++)fine.push(cr(C[i-1],C[i],C[i+1],C[i+2],j/40));fine.push(C[C.length-2].slice(0,2));
 const P=[fine[0]];let acc=0;for(let i=1;i<fine.length;i++){const a=fine[i-1],b=fine[i],d=hypot(b[0]-a[0],b[1]-a[1]);acc+=d;
  while(acc>=1){const t=1-(acc-1)/d;P.push([mix(a[0],b[0],t),mix(a[1],b[1],t)]);acc-=1}}
 const h=[],z=[];for(let i=0;i<P.length;i++){const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)];h.push(atan2(b[0]-a[0],b[1]-a[1]))}
 for(let i=1;i<h.length;i++){while(h[i]-h[i-1]>PI)h[i]-=TAU;while(h[i]-h[i-1]<-PI)h[i]+=TAU}
 for(const p of P){const k=kProj([p[0],p[1],0],4800),[u,v]=headArmUV(p),zr=height(k.s),za=arm(0,v)[2];z.push(v>0?mix(zr,za,sm(0,7,v)):zr)}
 return HEADWAY={P,h,z,len:P.length-1,k0:4872}}
// w3-head (round 2): THE HEAD'S SHORE, for a host. Keep Up's headland ends at its own land's edges (on Keep Up the mountain and the bay floor go on
// from there); standing in a host's sea it showed as a block with sheer sides. Round its edges: a skirt that falls steeply from the edge and lies back
// into a talus apron under the water, with benches in it and a ragged line; boulders at the waterline, surf where it meets the sea, firs along the
// top so the forest runs over the edge. Not where a host's road leaves the piece along the old state road (the arm's line, beyond its bore).
const HBOX=[[4560,4720.4,-190,9.2],[4596,4916,7.7,120],[4718.6,4916,-160,-7.7],[4716,4884,-7.7,7.7]];
function headNear(x,s){let b=null;for(const [a,c,l,r] of HBOX){const sc=clamp(s,a,c),xc=clamp(x,l,r),d=hypot(s-sc,x-xc);if(!b||d<b.d)b={d,s:sc,x:xc}}return b}
function headZ(x,s){const {HR,HL,HT}=HEADLAND;return s<4720.4&&x<=9.2?HT(x,s):abs(x)<7.7?-.4:(x>0?HR:HL)(x,s)}
// the shore's height (over Keep Up's road at s) at a point off the land; under the land, just below it
function headShoreZ(x,s){const n=headNear(x,s);if(n.d<=0)return headZ(x,s)-1.2;
 const zA=height(n.s)+headZ(n.x,n.s),bot=seaZ-16,dn=n.d+(vn(x*.021+s*.013,x*.017-s*.023)-.5)*30+(vn(x*.07+5,s*.07)-.5)*9;
 const D=max(26,(zA-bot)*1.05),t=clamp(dn/D,0,1);let z=bot+(zA-bot)*(1-t)**1.8;
 z+=sin(t*PI*6+vn(x*.03,s*.03)*5)*2.4*sm(0,.12,t)*(1-sm(.6,.95,t));
 return min(z,zA)-height(s)}
function headLane(p){if(!HEAD.arm)return false;const [u,v]=headArm().uv(p);return v>HEAD.A.app+HEAD.armBore-4&&abs(u)<HEAD.A.w+12}
function headShore(){const {q,box,group,put}=K,R=(u,v,z)=>at(v,u,z),sea=s=>seaZ-height(s),H=headShoreZ;
 const xs=[],ss=[];for(let x=-330;x<=310;x+=7)xs.push(x);for(let s=4380;s<=5010;s+=7)ss.push(s);
 const inner=(x,s)=>[[-6,-6],[6,-6],[6,6],[-6,6]].every(([a,b])=>headNear(x+a,s+b).d<=0);
 const skip=(x,s)=>inner(x,s)||headLane(at(s,x))||H(x,s)<sea(s)-7&&H(x+7,s)<sea(s)-7&&H(x,s+7)<sea(s)-7;
 group({from:4300,to:6800,far:2600,bay:1},()=>{tunLand(R,xs,ss,H,{lit:1,rough:.9,tint:[1.75,1.75,1.75],gain:z=>1.25,chunk:16,skip})});
 // surf: where each cell of the shore crosses the sea
 group({from:4300,to:6800,far:900,flat:1},()=>{for(let j=0;j<ss.length-1;j++){if(j%12===0)put();for(let i=0;i<xs.length-1;i++){const x0=xs[i],x1=xs[i+1],s0=ss[j],s1=ss[j+1],xm=(x0+x1)/2,sm_=(s0+s1)/2;
  if(inner(xm,sm_)||headNear(xm,sm_).d<=0||headLane(at(sm_,xm)))continue;const C=[[x0,s0],[x1,s0],[x1,s1],[x0,s1]],Z=C.map(([x,s])=>H(x,s)-sea(s)),P=[];
  for(let k=0;k<4;k++){const a=Z[k],b=Z[(k+1)%4];if(a>0!==b>0){const f=a/(a-b),[xa,sa]=C[k],[xb,sb]=C[(k+1)%4];P.push([mix(xa,xb,f),mix(sa,sb,f)])}}
  if(P.length<2)continue;let gx=(Z[1]+Z[2]-Z[0]-Z[3])/2,gs=(Z[2]+Z[3]-Z[0]-Z[1])/2;const gl_=hypot(gx,gs)||1;gx/=-gl_;gs/=-gl_;   // downhill, out to sea
  const [a,b]=P;q(R(a[0]-gx*1.5,a[1]-gs*1.5,sea(a[1])+.35),R(b[0]-gx*1.5,b[1]-gs*1.5,sea(b[1])+.35),R(b[0]+gx*3.5,b[1]+gs*3.5,sea(b[1])+.15),R(a[0]+gx*3.5,a[1]+gs*3.5,sea(a[1])+.15),[.07,.085,.11],114)}}put()});
 // boulders at the waterline and talus on the benches; firs along the top
 group({from:4300,to:6800,far:900,bay:1},()=>{let n=0;for(let i=0;i<5200&&n<520;i++){const x=-330+tunSeed(i,71)*640,s=4380+tunSeed(i,72)*630,N=headNear(x,s);if(N.d<=2||headLane(at(s,x)))continue;
  const z=H(x,s),w=z-sea(s);if(w<-1.5||w>9)continue;const r=.6+tunSeed(i,73)**2*3.2,F=K.frameAt(R(x,s,z-r*.35),tunSeed(i,74)*6.3),c=mul([.42,.4,.37],.7+.5*tunSeed(i,75));
  box(F,-r,-r*.8,0,r,r*.8,r*(.7+.5*tunSeed(i,76)),c,14);n++;if(n%90===0)put()}put();
  for(let i=0;i<2600;i++){const x=-330+tunSeed(i,81)*640,s=4380+tunSeed(i,82)*630,N=headNear(x,s);if(N.d<=1||N.d>70||headLane(at(s,x)))continue;
   const z=H(x,s),g=hypot(H(x+2,s)-z,H(x,s+2)-z)/2;if(g>1.15||z<sea(s)+6||tunSeed(i,83)<.35)continue;tunTree(R(x,s,z),8+tunSeed(i,84)*12,heading(4780)+(tunSeed(i,85)-.5)*.6,'fir',.55+.45*tunSeed(i,86));if(i%160===0)put()}put()})}
// the head's land under a point of the host's world: its height there in the host's world, or null outside the piece's land (hosts sink their own
// ground there and meet it at the edges). Needs buildHead() first
function headLandZ(pS){const r=headLand(pS);return r&&r.d===0?r.z:null}
// the same with the distance d (Keep Up's metres) to the piece's land; outside it z is the land's height at its nearest edge, for a host to blend to
function headLand(pS){if(!HEADLAND)return null;const p=toK(pS),k=kProj(p,4740),s=clamp(k.s,4560,4916),x=clamp(k.x,-190,120),d=hypot(k.s-s,k.x-x);
 const {HR,HL,HT}=HEADLAND,z=s<4720.4?HT(x,s):abs(x)<7.7?-.4:(x>0?HR:HL)(x,s);return {z:height(s)+z+DZ,d,s:k.s,x:k.x}}
// where the old state road goes in, in the host's world: the frame at its mouth (u across, v in), the portal, the end of the piece's bore, heading
function headPlaces(){const a=HEAD.A,A=headArm(),z0=height(a.s);const W=(u,v)=>toS([...A.F(u,v,0).slice(0,2),z0+A.zv(v)]);
 return {mouth:W(0,0),portal:W(0,a.app),end:W(0,a.app+HEAD.armBore),h:A.h+PHI,at:W,zv:A.zv}}
return {HEAD,buildHead,drawHead,headPlaces,headLandZ,headLand,headEnd,headArmK,headArmUV,headWay,kProj,placePart,buildPart,drawPart,PART,seaZ,KX,A,kAt:at,kHeading:heading,kHeight:height,paved,half:KROUTE.half,airAt,place,toS,toK,turnK,kept,keepPt,build,frame,warm,cars,
 get PHI(){return PHI},get DZ(){return DZ},get ready(){return ready},get chunks(){return chunks},get info(){return sceneInfo&&{quads:sceneInfo.quads,chunks:chunks.length}}};
