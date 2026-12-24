// ---------- puts the road together ----------
function buildRoad(){
 const {q,put,group}=K;
 // the carriageway, cut across into strips so lamp pools fall on it; co.g marks a crosswalk, co.b an open junction
 // the pass winds back on itself, so its pieces are dropped once the car is well inside the mountain
 const strip=(from,to)=>{for(let s=from;s<to;s+=2){
  if(s%64===0)put();
  const b=s+2,w0=paved(s),w1=paved(b),N=s<A.t2b+20?6:8,flag=[1,s>6600&&walkAt(s+1)?1:0,s>6600&&crossAt(s+1)?1:0];
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}
 }put()};
 group({to:4300},()=>{strip(-8,2640);group({from:2360},()=>strip(2640,3480));buildPass()});strip(3480,roadEnd-8);
 if(typeof buildTunnels==='function')buildTunnels();
 if(typeof buildBridge==='function')buildBridge();
 if(typeof buildCity==='function')buildCity();
 sceneInfo=K.done({merge:128});chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows);warmUp()   // friday-keepup: small pieces joined (world.js mergeRaw)
}
function setupRoute(){const lay=fresh;fresh=()=>thinTraffic(lay());if(typeof r==='object')r=fresh();openingShots();if(!textures.city)texture('city',cityArt());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}}
// The opening's own camera on this road (the kit's shots, ../../racekit/race.js, stay as they are for the rest).
// 0 to 4.4 s: from over the car park wall, the clock tower at eleven above the lit quad; then back and down to the Porsche at the gate,
// where the kit's first shot takes over. Points are road coordinates; the tower stands at road (-24.55, -65), its dials at z 15.7.
const OPEN={eye:[2.4,-4.5,15.8],at:[-12.6,-65,10.4],fov:32,till:4.4,round:[34,38],side:[.08,.05]};
function openingShots(){
 const lens=camera,shoot=take;let now=-1;
 camera=(...a)=>{
  if(now>=0&&now<OPEN.till){
   const [e,l,f]=a,t=now,k=sm(.7,OPEN.till,t),d=sm(.3,3.7,t),up=sm(.9,OPEN.till,t),dir=(p,q)=>unit(sub(q,p)),eye=[mix(OPEN.eye[0]+.12*t,e[0],k),mix(OPEN.eye[1],e[1],k),mix(OPEN.eye[2],e[2],up)];
   const u=dir(OPEN.eye,OPEN.at),v=dir(e,l),w=u.map((x,i)=>mix(x,v[i],d));return lens(eye,add(eye,mul(unit(w),20)),mix(OPEN.fov,f,k))}
  // Vera's two close shots: the camera goes a little way round her, so the lit front of the school stands behind her and not only the wall
  const n=now>=16.32&&now<17.57?0:now>=18.44&&now<19.56?1:-1;
  if(n>=0){const [e,l,...o]=a,w=OPEN.round[n]*PI/180,x=e[0]-l[0],y=e[1]-l[1],c=[x*cos(w)+y*sin(w),y*cos(w)-x*sin(w)],k=OPEN.side[n]/hypot(...c);   // side: she stands a little left of the middle
   return lens([l[0]+c[0]-c[1]*k,l[1]+c[1]+c[0]*k,e[2]],[l[0]-c[1]*k,l[1]+c[0]*k,l[2]],...o)}
  return lens(...a)};
 take=(t,...a)=>{now=t;try{return shoot(t,...a)}finally{now=-1}}
}
// Draws hidden frames along the whole road while the page loads, so no shader is compiled and no mesh uploaded during the race
function warmUp(){
 const px=new Uint8Array(4);
 for(const t of [.2,1,2.5,3.5,6,10,13,15,16.5,18,20]){take(t,fresh(),0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)} // the opening, Vera close up
 for(let s=0;s<A.end-60;s+=s<720?90:170){const S=fresh();S.s=s;S.b=s+12;S.bx=1.3;S.v=40;S.time=s/40;S.boost=.5;S.fire=1;S.damage=s%340?0:1;S.skid=s%510?0:1;S.brake=1;
  // one car of each kind near by, each with another driver
  [...new Map(S.tr.map(e=>[e.mesh,e])).values()].forEach((e,i)=>{e.s=s+16+i*12;e.ph=i*.15});
  take(40+s/40,S,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
 // and every piece of scenery once, wherever it stands, into the small mirror picture
 gl.bindFramebuffer(gl.FRAMEBUFFER,mRoad.fb);gl.viewport(0,0,mRoad.w,mRoad.h);const u=use(envPr,['road','forest','bark','academy','signs','hall','city','refl','wref']);
 for(const i of [7,8]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures.road)}
 gl.blendFunc(gl.ONE,gl.ONE);for(const c of chunks){(c.blend?gl.enable:gl.disable).call(gl,gl.BLEND);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,scene.width,scene.height)
}
