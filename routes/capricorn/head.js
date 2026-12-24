// ---------- w3-head (23 Dec): ASCENSION HEAD at the foot of the far side, the one piece every page has (../going-home/kroad.js) ----------
// Keep Up builds the real head: the roundabout (Leo's island), the headland with its overlook, the harbour tunnel's portal out of the mountain, the
// bridge. This page used to build its own (a straight walled street and a bridge of its own on the line of the last straight). Now the old state road
// comes down the far side into the hill above the head, through the 1911 bore, and out of the old portal beside the harbour tunnel's, at the
// roundabout; the piece is placed so that its bore's far end is this road's end (M.end - 20), the road's own heights let down to meet it (route.js Z1).
// The strait, the far shore (land.js) and the far world's frame (day.js) follow the piece's bridge.
const CAPHEAD=(()=>{
 const E=KROAD.headEnd(),S=M.end-20,p=at(S),K2=(s,x=0)=>KROAD.toS(KROAD.kAt(s,x));
 KROAD.HEAD.armOpen=false;KROAD.HEAD.island=true;   // nobody drives the bore here: its far end is shut by the dark
 KROAD.placePart(E.p,E.h-PI,[p[0],p[1],E.p[2]-KROAD.seaZ],heading(S));
 // the strait: from the head (Keep Up 4800) along the bridge
 const e=K2(4800),f=K2(5800),L=hypot(f[0]-e[0],f[1]-e[1]),A=[(f[0]-e[0])/L,(f[1]-e[1])/L];
 // where this road goes into the hill: the last metre of it outside the piece's land (Keep Up 4560..4916, -190..120)
 let sp=S;for(;sp>S-600;sp-=2){const q=at(sp),k=KROAD.kProj(KROAD.toK(q),4740);if(k.s<4562||k.x<-188||k.x>118)break}
 // the far world's frame for this page: this page to Keep Up (the piece's placement) to the campus (-1-x, -65-y, z + 247.33)
 const o=KROAD.toK([0,0,0]),ux=KROAD.toK([1,0,0]),uy=KROAD.toK([0,1,0]);
 const frame=[-(ux[0]-o[0]),-(uy[0]-o[0]),-(ux[1]-o[1]),-(uy[1]-o[1]),-1-o[0],-65-o[1],-KROAD.DZ-KROAD.seaZ];   // campus z = (page z - DZ) + 247.33
 return {S,p:sp+2,e,A,frame,K2,built:false}})();
// the land of the piece under a point: sink this page's ground below it there, meet it at its edges
function headGround(x,y,h){if(!CAPHEAD.built)return h;const L=KROAD.headLand([x,y,0]);if(!L)return h;
 if(L.d<=0)return min(h,L.z-3.5);return mix(min(h,L.z-1),h,sm(0,120,L.d))}
// builds the piece and this page's end of the old state road: the 1911 bore's north portal where the road goes into the hill
function headBuild(){
 const T=performance.now();if(!textures.forest||!textures.bark)console.warn('w3-head: forest/bark not packed; build Capricorn with --skip hall');
 const info=KROAD.buildHead();CAPHEAD.built=true;
 // no oaks, tufts or chaparral of this page's on the piece's land
 for(let s=4560;s<=4916;s+=24)for(const x of [-150,-90,-30,30,90])CLEAR.push([...KROAD.toS(KROAD.kAt(s,x)).slice(0,2),64]);
 // the portal: a dressed stone headwall in the hill's face, a round-headed arch, the dark of the bore behind it
 const {q,box,group}=K,s=CAPHEAD.p,F=K.frameAt(at(s),heading(s)),STONE=[.62,.58,.52],W=4.4,AZ=4.6,top=headWallTop(s);
 group({far:1600},()=>{
  for(const e of [-1,1]){box(F,e*W,-.6,-.4,e*(W+16),1.4,top,STONE,8);box(F,e*W,-.8,top-1.2,e*(W+16.4),1.6,top-.4,mul(STONE,1.1),8)}
  const N=12;for(let i=0;i<N;i++){const a0=PI*i/N,a1=PI*(i+1)/N,P=(a,r)=>[-cos(a)*r,sin(a)*r+AZ];const [x0,z0]=P(a0,W),[x1,z1]=P(a1,W);
   q(F(x0,-.6,z0),F(x1,-.6,z1),F(x1,-.6,top),F(x0,-.6,top),STONE,8);q(F(x1,-.6,z1),F(x0,-.6,z0),F(x0,6,z0),F(x1,6,z1),mul(STONE,.7),8)}
  for(const e of [-1,1])q(F(e*W,-.6,AZ),F(e*W,-.6,-.2),F(e*W,6,-.2),F(e*W,6,AZ),mul(STONE,.7),8);
  q(F(-W,6,AZ+W+.2),F(W,6,AZ+W+.2),F(W,6,-.3),F(-W,6,-.3),[0,0,0],5);
  // the keystone and the name over the arch, as the old portal at the head has it
  box(F,-.55,-.9,AZ+W-.3,.55,-.5,AZ+W+1.1,mul(STONE,1.15),8);
  K.put()});
 if(testing)console.log('w3-head',JSON.stringify(info),'portal',round(s),'top',round(top),round(performance.now()-T),'ms')}
// how high the headwall stands: up into the land over the road there
function headWallTop(s){let z=9;for(const x of [-8,0,8]){const p=at(s+6,x),L=KROAD.headLand([p[0],p[1],0]);if(L)z=max(z,L.z-p[2]+1.5)}return min(z,40)}
// drawn after the page's own opaque chunks, with the evening's light: by the time the head is in sight it is night (story.js nightNow)
function headDraw(t){if(!CAPHEAD.built)return;const n=dayNight,day=clamp(n[3],0,1)*(1-n[0]),hz=lerp([.20,.17,.16],[.028,.035,.07],n[0]);
 KROAD.drawHead(VP,eye,[0,mix(2600,1800,n[0]),...hz],t,0,[scene.width,scene.height],{light:{day,sun:SUND,sunc:[1.5,.75,.36],amb:lerp([.45,.42,.5],[.06,.07,.12],n[0])},
  car:typeof r==='object'&&r&&r.s>CAPHEAD.p-900?{p:at(r.s,r.x),h:heading(r.s)+(r.yaw||0),on:sm(.3,.8,n[1])}:null})}
