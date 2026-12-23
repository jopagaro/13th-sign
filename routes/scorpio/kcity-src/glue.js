// ===== Scorpio's own: where Keep Up's downtown stands in this road's world, what of it is kept, and how it is drawn =====
// Keep Up's metre 8745 (its cross street before Altair) is the crossing of Kessler Street and Orpheus's street. Union Street, ridden from there the
// way Leo's race leaves the square (ku falling), is this road's last stretch: world.js lays the road along it (KCITY.place, KCITY.toS). One rigid
// step, MK (a turn about the vertical and a move), takes everything of Keep Up's into this road's world; MKi takes it back.
const KX={c:8745,cut:8736.5,far:7960,R:150,south:-480,east:290,skyA:-30,skyB:50};
let MK=null,MKi=null,PHI=0,DZ=0,MASK=null,ready=false;
const NAMES=['road','forest','bark','academy','signs','hall','city','refl','wref'];
function place(p,h){const o=kAt(KX.c);PHI=h-(kHeading(KX.c)+PI);DZ=p[2]-o[2];
 MK=mm(tr(p),mm(rz(-PHI),tr([-o[0],-o[1],-o[2]])));MKi=mm(tr(o),mm(rz(PHI),tr([-p[0],-p[1],-p[2]])));mask()}
const toS=p=>mv(MK,p).slice(0,3),toK=p=>mv(MKi,p).slice(0,3),turnK=d=>{const c=cos(PHI),s=sin(PHI);return [d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]]};
// What is kept: Union Street from the crossing back to ku 7960 and 150 m either side of it (the square, City Hall, the rows of houses facing it).
// Not what is past the crossing (that is Kessler Street here, Gemini's), and not the houses down the cross street (Orpheus's street and Canal
// Street are this road's own). A grid of 8 m cells over Keep Up's ground says which; the crossing is cut exactly, along its own line.
const ROADS=[];
function mask(){
 ROADS.length=0;for(let s=KX.far-40;s<=KX.c+20;s+=4)ROADS.push([s,kAt(s)]);
 const o=kAt(KX.c),h=kHeading(KX.c),R=KX.R,c=8;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [,p] of ROADS){x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])}
 x0-=R+c;y0-=R+c;const nx=Math.ceil((x1+R+c-x0)/c),ny=Math.ceil((y1+R+c-y0)/c),g=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*c,y=y0+(j+.5)*c;let b=1e18,bs=0;for(const [s,p] of ROADS){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<b){b=d;bs=s}}g[j*nx+i]=sqrt(b)<R&&bs>KX.far?1:0}
 MASK={x0,y0,c,nx,ny,g,o,d:[sin(h),cos(h)]}}
function keepPt(x,y){const M=MASK;if(!M)return true;const dx=x-M.o[0],dy=y-M.o[1],al=dx*M.d[0]+dy*M.d[1],ac=dx*M.d[1]-dy*M.d[0];
 if(al>KX.cut-KX.c||al>-40&&abs(ac)>40.5)return false;
 // south of the docks there is nothing of Gemini's but the towers far to the south-east and the harbour: there Keep Up's downtown stands whole,
 // down Union Street and beyond, its skyline too (what Leo shows behind City Hall)
 const S=mv(MK,[x,y,0,1]);if(S[1]<KX.south&&S[0]<KX.east)return true;
 const i=floor((x-M.x0)/M.c),j=floor((y-M.y0)/M.c);return i>=0&&j>=0&&i<M.nx&&j<M.ny&&M.g[j*M.nx+i]===1}
// the kit's chunks keep only the triangles whose middle is kept (9 numbers to a corner, 3 corners to a triangle)
function KEEP(b,n){const out=new Float32Array(n);let m=0;
 for(let t=0;t<n;t+=27)if(keepPt((b[t]+b[t+9]+b[t+18])/3,(b[t+1]+b[t+10]+b[t+19])/3)){out.set(b.subarray(t,t+27),m);m+=27}
 return out.subarray(0,m)}
// is a point of this road's world on kept ground (scorpio.js: Gemini's ground and middle distance make way for it)
const inside=(x,y)=>{const p=toK([x,y,0]);return keepPt(p[0],p[1])};
const roadDist=p=>{let b=1e18;for(const [,q] of ROADS)b=min(b,(q[0]-p[0])**2+(q[1]-p[1])**2);return sqrt(b)};
// Builds all of Keep Up's downtown in Keep Up's own order (each house takes its look from its place in that order, so the square's houses are the
// ones Keep Up and Leo show), keeping only the kept part. Then its lamps that reach the carriageway go into world.js's lamps (the road is this
// road's surface, lit by world.js), and its cars at the kerbs into world.js's parked cars.
function build(){
 const T=performance.now();
 texture('city',paintCity());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 buildCity();
 sceneInfo=K.done();chunks=sceneInfo.chunks;for(const c of chunks)c.cS=toS(c.c);
 const gs=sceneInfo.glows.filter(g=>keepPt(g.p[0],g.p[1])).map(g=>({...g,from:-1e9,to:1e9}));buildHalos(gs);
 let nl=0;for(const l of sceneInfo.lampList){const p=l.p;if(p[2]-cityZ>11||!keepPt(p[0],p[1])||roadDist(p)>KX.lampReach)continue;
  const n=max(...l.c);if(n<.05)continue;lamp(toS(p),mul(l.c,1/n),KX.lampPower*n,l.R*1.1);nl++}
 // as in Leo (places.js clearKerbs): nobody parks along the square where the cars will stand in a fan at 11:45
 let np=0;for(const c of PARKED){const p=c.p||kAt(c.s,c.x),h=c.p?c.h:kHeading(c.s)+(c.turn||0);if(!keepPt(p[0],p[1])||c.s!==undefined&&abs(c.s-8470)<30&&abs(c.x)<9)continue;
  const m=CARMESH[c.mesh];if(!m)continue;const paint=c.paint===0?[.42,.02,.02]:paintOf(c.paint||'black'),P=toS(p),H=h+PHI;
  parkedCars.push({p:[P[0],P[1],P[2]+.7],m:mm(tr(P),rz(-H)),mesh:c.mesh,paint});np++}
 ready=true;
 return {ms:round(performance.now()-T),quads:sceneInfo.quads,chunks:chunks.length,glows:gs.length,lamps:nl,parked:np}}
KX.lampPower=26;KX.lampReach=24;
// Keep Up's night sky (its painted cloud and moon) over Union Street and the square, as Leo has it. It comes in over the last 30 m of Kessler
// Street and the first 50 m past the crossing, while the street's houses close round; Gemini's sky stays over the docks.
function sky(mir){
 if(!ready)return;const E=toK(eye),d=MASK.d,al=(E[0]-MASK.o[0])*d[0]+(E[1]-MASK.o[1])*d[1],f=sm(KX.skyA,KX.skyB,-al);if(f<=0)return;
 const u=use(skyPr,['bay']),R=v=>{const w=turnK(v);if(mir)w[2]=-w[2];return w};
 gl.uniform3fv(u.f,mul(R(fwd),focus));gl.uniform3fv(u.r,mul(R(right),16/9));gl.uniform3fv(u.t,R(topV));gl.uniform4f(u.air,...AIRK);
 const c=kAt(8000),g=unit([c[0]-E[0],c[1]-E[1]]);gl.uniform3f(u.cg,g[0],g[1],1.15);
 gl.enable(gl.BLEND);gl.blendColor(0,0,0,f);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)}
// Drawn inside world.js's pass (the frame and the wet road's mirror), after world.js's own pieces: Keep Up's materials with Keep Up's air
// (downtown: 520 m, the city's blue-grey), the lit halos after.
const AIRK=[.112,.1,.145,520];
function draw(M,clip,far,t,cw,hp,hd){
 if(!ready)return;const mir=clip>-900,E=mir?[eye[0],eye[1],2*clip-eye[2]]:eye,Ek=toK(E),VPk=mm(M,MK),list=[];
 for(const c of chunks){if(mir&&c.flat)continue;const d=hypot(c.cS[0]-E[0],c.cS[1]-E[1],c.cS[2]-E[2])-c.rad;if(d>(c.far||AIRK[3]+25)*(mir?.8:1)||mir&&d>far*1.4)continue;
  if(!(testing&&window.nocull)&&!inView(c.cS,c.rad,mir?clip:undefined))continue;c.z=d;list.push(c)}
 list.sort((a,b)=>a.z-b.z);
 textures.refl=mir||!(scene.width>640)?blank:textures.mirror;textures.wref=blank;
 const u=use(envPr,NAMES);gl.uniformMatrix4fv(u.vp,false,VPk);gl.uniform3fv(u.eye,Ek);
 gl.uniform4f(u.car,0,-1e5,0,cw);gl.uniform4f(u.bike,0,-1e5,0,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.time,t);gl.uniform1f(u.pass,mir?1:0);
 gl.uniform4f(u.air,...AIRK);const pl=[0,0,1,mir?clip-DZ:-1e9];gl.uniform4fv(u.mir,pl);gl.uniform2f(u.res,mir?640:scene.width,mir?360:scene.height);
 gl.uniform3fv(u.hp,toK(hp));gl.uniform3fv(u.hd,turnK(hd));
 for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 const v=use(haloPr);gl.uniformMatrix4fv(v.vp,false,VPk);gl.uniform3fv(v.eye,Ek);gl.uniform4fv(v.mir,pl);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,0);gl.uniform1f(v.far,AIRK[3]);gl.uniform1f(v.pass,mir?1:0);
 gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
return {c:KX.c,cityZ,kAt,kHeading,place,toS,toK,inside,keepPt,build,draw,sky,KX,get info(){return sceneInfo&&{quads:sceneInfo.quads,chunks:chunks.length}}};
