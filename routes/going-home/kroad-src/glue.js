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
return {placePart,buildPart,drawPart,PART,seaZ,KX,A,kAt:at,kHeading:heading,kHeight:height,paved,half:KROUTE.half,airAt,place,toS,toK,turnK,kept,keepPt,build,frame,warm,cars,
 get PHI(){return PHI},get DZ(){return DZ},get ready(){return ready},get chunks(){return chunks},get info(){return sceneInfo&&{quads:sceneInfo.quads,chunks:chunks.length}}};
