// ===== the road's own: what of Keep Up's world is kept, and how it is drawn into the road's picture =====
// Keep Up's x and y are the road's: Aries and the drive to Siberia lay their roads in Keep Up's world (world.js KU). Heights differ by DZ:
// the road's 0 is Keep Up's downtown street level (cityZ), so DZ = -cityZ, and toS / toK move a point between the two.
// What is kept: everything from the bridge's north anchorage southwards (the bay, the bridge, the shore, downtown, Harbour Heights, Libra's
// ways), less what the road says it does not want (AC.keep(x, y): its own carriageways, its own houses, Gemini's Kessler Street). Every piece
// is drawn by its distance and the view, wherever the car is: Keep Up's own ranges (metres of Keep Up's road) mean nothing off its road.
const AC={keep:null,north:3300,roadTo:8736};
const DZ=-cityZ;
const toS=p=>[p[0],p[1],p[2]+DZ],toK=p=>[p[0],p[1],p[2]-DZ];
const MK=tr([0,0,DZ]);
let ready=false;
const keepPt=(x,y)=>y>AC.north&&(!AC.keep||AC.keep(x,y));
// A triangle goes if the road does not keep the point in its middle. The one huge sheet under the town (../keep-up/bridge.js briShore, 7 by 3 km)
// is cut here too and laid again in 100 m tiles below (build), so the road's own water can show where it leaves the town out.
const BIG=1500;
function KEEP(b,n){const out=new Float32Array(n);let m=0;
 for(let t=0;t<n;t+=27){const big=AC.keep&&max(abs(b[t]-b[t+9]),abs(b[t]-b[t+18]),abs(b[t+1]-b[t+10]),abs(b[t+1]-b[t+19]))>BIG;
  if(!big&&keepPt((b[t]+b[t+9]+b[t+18])/3,(b[t+1]+b[t+10]+b[t+19])/3)&&!across(b,t)){out.set(b.subarray(t,t+27),m);m+=27}}
 return out.subarray(0,m)}
// A big wall standing across the road's carriageway goes too, though its middle is off the road (a house facing a cross street the road
// runs through): its edges are walked every 3 m and the road (AC.cross) asked. Only what stands below 6 m: decks and bridges overhead stay.
function across(b,t){if(!AC.cross)return false;
 if(min(b[t+2],b[t+11],b[t+20])>cityZ+6)return false;   // (vertices are in Keep Up's world here)
 if(max(abs(b[t]-b[t+9]),abs(b[t]-b[t+18]),abs(b[t+1]-b[t+10]),abs(b[t+1]-b[t+19]))<10)return false;
 for(const [i,j] of [[0,9],[9,18],[18,0]]){const ax=b[t+i],ay=b[t+i+1],bx=b[t+j],by=b[t+j+1],n=Math.ceil(hypot(bx-ax,by-ay)/3);
  for(let k=0;k<=n;k++){const f=k/n;if(AC.cross(ax+(bx-ax)*f,ay+(by-ay)*f))return true}}
 return false}
// Builds Keep Up's carriageway from the bridge's north end to the crossing before Kessler Street, the bridge and the bay (buildBridge),
// and downtown (buildCity: with Harbour Heights and Libra's ways). Keep Up's parked cars go to cars (the road's world), its lamps to lamps.
const cars=[],lamps=[];
function build(){
 const T=performance.now();
 signs();
 if(!textures.city){ktexture('city',paintCity());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}}
 const {put}=K;
 for(let s=A.br0-20;s<AC.roadTo;s+=2){
  if(s%64===0)put();
  const b=s+2,w0=paved(s),w1=paved(b),flag=[1,s>6600&&walkAt(s+1)?1:0,s>6600&&crossAt(s+1)?1:0];
  for(let i=0;i<8;i++){const f=-1+i/4,g=-1+(i+1)/4;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}
 }
 put();
 buildBridge();buildCity();
 // the dark sheet under the town, in tiles (KEEP cut the big one)
 if(AC.keep)K.group({far:9000,flat:1,bay:1},()=>{let n=0;for(let x=BRI_X-3200;x<BRI_X+4200;x+=100)for(let y=shoreY(0);y<shoreY(0)+3400;y+=100){if(!keepPt(x+50,y+50))continue;
  K.q([x,y,cityZ-.45],[x,y+100,cityZ-.45],[x+100,y+100,cityZ-.45],[x+100,y,cityZ-.45],[.05,.055,.075],20);if(++n%80===0)K.put()}});
 sceneInfo=K.done();chunks=sceneInfo.chunks;for(const c of chunks){c.from=-1e9;c.to=1e9}
 const gs=sceneInfo.glows.filter(g=>keepPt(g.p[0],g.p[1])).map(g=>({...g,from:-1e9,to:1e9}));buildHalos(gs);
 // the road's kit may not have Keep Up's models: the nearest of its own stands in
 const STAND={sedan:'saloon',suv:'offroad',towncar:'saloon',e911:'saloon',hatch:'saloon',van:'offroad'};
 for(const c of PARKED){const p=c.p||at(c.s,c.x),h=c.p?c.h:heading(c.s)+(c.turn||0),mesh=STAND[c.mesh]||(['saloon','offroad','taxi','tourer','v10'].includes(c.mesh)?c.mesh:null);   // not Aria's (she is driving), not the scooterif(!keepPt(p[0],p[1])||!mesh||!CARMESH[mesh])continue;
  cars.push({mesh,paint:c.paint===0?null:paintOf(c.paint||'black'),p:toS(p),h,M:mm(tr(toS(p)),rz(-h))})}
 for(const l of sceneInfo.lampList)if(keepPt(l.p[0],l.p[1]))lamps.push({p:toS(l.p),c:l.c,R:l.R});
 ready=true;
 return {ms:round(performance.now()-T),quads:sceneInfo.quads,chunks:chunks.length,glows:gs.length,cars:cars.length,lamps:lamps.length}}
// Drawn into the road's picture with the road's camera (vp, eye; its wet-road mirror too: flip), its fog air = [_, far, r, g, b]. mirror is the
// road's own wet-road picture (its plane is the street level, Keep Up's cityZ): Keep Up's wet streets and the bay show it. None in the mirror pass.
// Keep Up's ground is pushed back a little in depth, so where the road's own paving lies on the same level the road's wins.
function draw(vp,ey,air,t,flip,res,mirror){
 if(!ready)return;const V0=VP,e0=eye;
 VP=mm(vp,MK);eye=toK(ey);curS=0;envT=t;textures.acMirror=mirror||null;TX.refl=TX.wref='acMirror';
 try{
  const list=visibleChunks(air,chunks,flip?1:0),u=kuse(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,6);
  gl.uniform4f(u.car,0,-1e5,0,0);gl.uniform4f(u.bike,0,-1e5,0,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.time,t);gl.uniform1f(u.pass,0);
  gl.uniform4f(u.air,air[2],air[3],air[4],air[1]);gl.uniform4fv(u.mir,[0,0,1,-1e9]);gl.uniform2f(u.res,res[0],res[1]);gl.uniform3fv(u.hp,[0,0,-1e4]);gl.uniform3fv(u.hd,[0,1,0]);
  for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
  const v=kuse(haloPr);gl.uniform4fv(v.mir,[0,0,1,-1e9]);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,0);gl.uniform1f(v.far,air[1]);gl.uniform1f(v.pass,0);gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
 }finally{VP=V0;eye=e0;gl.disable(gl.POLYGON_OFFSET_FILL);TX.refl=TX.wref=undefined;textures.acMirror=null}}
// Keep Up's parked cars near the eye (the road's own list is drawn by the road): [{mesh, paint, M}], nearest first, at most n
function carsNear(ey,R=170,n=40){const out=[];for(const c of cars){const d=hypot(c.p[0]-ey[0],c.p[1]-ey[1]);if(d<R)out.push([d,c])}out.sort((a,b)=>a[0]-b[0]);return out.slice(0,n).map(a=>a[1])}
return {AC,build,draw,carsNear,toS,toK,cars,lamps,WAYS,DZ,cityZ,seaZ,kAt:at,kHeading:heading,A,CROSS,paved,shoreY,BRI_X,
 get ready(){return ready},get info(){return sceneInfo&&{quads:sceneInfo.quads,chunks:chunks.length}}};
