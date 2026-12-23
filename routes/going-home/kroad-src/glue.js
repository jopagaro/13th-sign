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
 for(let t=0;t<n;t+=27)if(keepPt((b[t]+b[t+9]+b[t+18])/3,(b[t+1]+b[t+10]+b[t+19])/3)){out.set(b.subarray(t,t+27),m);m+=27}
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
const HEAD={from:4560,to:6200,bore:0,island:true,arm:true,armBore:46,armOpen:false,board:true,
 isl:{c:[526.0167,3504.1705],r:3.852,out:11.409,z:-209.5775},       // Leo's island (../../leo/places.js islandShape(), measured on Leo's page)
 A:{s:4770,turn:.9,app:20,w:3.6,rise:.05,grade:.06}};               // the old state road: where it leaves, how far it turns off, the cutting, the half width
let HEADON=false,HEADREADY=false,AF=null;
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
function buildHead(){const T=performance.now();HEADON=true;
 signs();headSigns();
 const {put,group}=K;
 const strip=(from,to)=>{for(let s=from;s<to;s+=2){if(s%64===0)put();const b=s+2,w0=paved(s),w1=paved(b),N=s<A.t2b+20?6:8;
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[1,0,0],1)}}put()};
 group({from:4300,to:6800},()=>strip(HEAD.bore?A.t2a:HEAD.from,HEAD.to));
 // tunnel 2 as Keep Up builds it: the whole bore for a road that drives into it, else its last 70 m behind the portal
 tunBore(HEAD.bore?A.t2a:A.t2b-70,A.t2b);if(!HEAD.bore)group({from:4480,to:5300},()=>{const F=K.frameAt(at(A.t2b-70),heading(A.t2b-70)+PI);K.q(F(-8,0,9),F(8,0,9),F(8,0,-.5),F(-8,0,-.5),[0,0,0],5)});
 tunHeadland();tunCoastRoad();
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
  const list=visibleChunks(air,chunks,flip?1:0),u=kuse(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
  let cw=0,cx=0,cs=-1e4,cy=0,hp=[0,0,-1e4],hd=[0,1,0];
  if(o.car&&o.car.on>0){const p=toK(o.car.p),hK=o.car.h-PHI,k=kProj(p,curS),d=hK-heading(k.s),dir=cos(d)<0?-1:1;
   const A2=HEAD.arm?headArm():null,[au,av]=A2?A2.uv(p):[0,-1e3];
   if(A2&&av>2&&av<HEAD.A.app+HEAD.armBore+40&&abs(au)<HEAD.A.w+2){const dd=hK-A2.h,di=cos(dd)<0?-1:1;cx=au*4.76/HEAD.A.w;cs=1100+av;cy=di<0?atan2(sin(dd+PI),cos(dd+PI)):atan2(sin(dd),cos(dd));cw=di*o.car.on}
   else{cx=k.x;cs=k.s;cy=dir<0?atan2(sin(d+PI),cos(d+PI)):atan2(sin(d),cos(d));cw=dir*o.car.on}
   hp=add(p,[sin(hK)*1.9,cos(hK)*1.9,.7]);hd=[sin(hK),cos(hK),0]}
  gl.uniform4f(u.car,cx,cs,cy,cw);gl.uniform4f(u.bike,0,-1e4,0,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.time,t);gl.uniform1f(u.pass,0);
  gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);gl.uniform4fv(u.mir,[0,0,1,-1e9]);gl.uniform2f(u.res,res[0],res[1]);gl.uniform3fv(u.hp,hp);gl.uniform3fv(u.hd,hd);
  if(u.hday){gl.uniform4f(u.hday,...L.sunc,L.day);gl.uniform3fv(u.hsun,turnK(L.sun));gl.uniform3fv(u.hamb,L.amb)}
  for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  const v=kuse(haloPr);gl.uniform4fv(v.mir,[0,0,1,-1e9]);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,curS);gl.uniform1f(v.far,air[1]);gl.uniform1f(v.pass,0);if(v.hdim)gl.uniform1f(v.hdim,.85*L.day);gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
 }finally{TX.hall=tx0;VP=V0;eye=e0;fwd=f0;right=r0;topV=u0;curS=s0}}
// where the old state road goes in, in the host's world: the frame at its mouth (u across, v in), the portal, the end of the piece's bore, heading
function headPlaces(){const a=HEAD.A,A=headArm(),z0=height(a.s);const W=(u,v)=>toS([...A.F(u,v,0).slice(0,2),z0+A.zv(v)]);
 return {mouth:W(0,0),portal:W(0,a.app),end:W(0,a.app+HEAD.armBore),h:A.h+PHI,at:W,zv:A.zv}}
return {HEAD,buildHead,drawHead,headPlaces,kProj,placePart,buildPart,drawPart,PART,seaZ,KX,A,kAt:at,kHeading:heading,kHeight:height,paved,half:KROUTE.half,airAt,place,toS,toK,turnK,kept,keepPt,build,frame,warm,cars,
 get PHI(){return PHI},get DZ(){return DZ},get ready(){return ready},get chunks(){return chunks},get info(){return sceneInfo&&{quads:sceneInfo.quads,chunks:chunks.length}}};
