// ---------- LEO: puts it together ----------
// Keep Up's pieces are built along Keep Up's line (KU = 1): the road from the tunnel's mouth at Harbour Heights to past Altair, the headland and
// its lay-by, the bridge and the whole of downtown. The pass, the Academy and the first tunnel are not built. Then this road's own: the island.
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log('leo build',n,round(performance.now()-T))};
 cutDoors();KU=1;const {put,group}=K;
 // the carriageway, cut across into strips so lamp pools fall on it; co.g marks a crosswalk, co.b an open junction (../keep-up/build.js)
 const strip=(from,to)=>{for(let s=from;s<to;s+=2){
  if(s%64===0)put();
  const b=s+2,w0=paved(s),w1=paved(b),N=8,flag=[1,s>6600&&walkAt(s+1)?1:0,s>6600&&crossAt(s+1)?1:0];
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}
 }put()};
 group({from:4300},()=>strip(4600,9330));step('road');
 tunBore(A.t2a,A.t2b);tunHeadland();step('headland');
 buildBridge();step('bridge');
 buildCity();clearKerbs();step('city');
 buildIsland();KU=1;step('island');
 sceneInfo=K.done();chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows);KU=0;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length);
 warmUp()
}
// Keep Up's drawing, told where the car is on Keep Up's road (and that it may be going the other way down it)
const kDrawEnvironment=drawEnvironment;
drawEnvironment=function(s,x,yaw,b,bx,by,t,brake){const P=toKU(s,x,yaw);KDIR=P.dir;KU=1;try{kDrawEnvironment(P.s,P.x,P.yaw,-1e4,0,0,t,brake)}finally{KU=0;KDIR=1}};
async function setupRoute(){KU=0;if(!textures.city)texture('city',cityArt());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 await unzip();yellowV10();doorsRaw();
 if(typeof hooks==='function')hooks()}
// squeeze.py packs the big meshes gzipped (data.gz lists where): back to the base64 the kit reads, before meshes() and kitCars() read them
async function unzip(){
 for(const path of data.gz||[]){const k=path.split('.'),n=k.pop();let o=data;for(const x of k)o=o[x];
  const b=atob(o[n]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
  const u=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o[n]=btoa(s)}
 data.gz=null}
// hidden frames along the whole race while the page loads, so no shader is compiled and no mesh uploaded during it
function warmUp(){
 const px=new Uint8Array(4);KU=0;
 for(let s=-20;s<finish+150;s+=s<300?60:150){const S=fresh();S.s=s;S.v=38;S.time=s/38;S.boost=.5;S.brake=1;S.o.forEach((o,i)=>{o.s=s+10+i*7;o.x=(i%3-1)*2.2;o.v=38});
  take(40+s/40,S,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,mRoad.fb);gl.viewport(0,0,mRoad.w,mRoad.h);use(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
 for(const i of [7,8]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures.road)}
 gl.blendFunc(gl.ONE,gl.ONE);for(const c of chunks){(c.blend?gl.enable:gl.disable).call(gl,gl.BLEND);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,scene.width,scene.height)
}
