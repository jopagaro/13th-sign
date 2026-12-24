// ---------- night-streets (23 Dec): Aries' roadside, dressed for 12:10 AM ----------
// The shore road from under the bridge to the Long Pier is the drive's too (it runs it the other way at 12:40), so its set pieces are
// nightdress.js's (NSD), laid by NSD_SHORE below in Keep Up's world and drawn here with Aries' kit (landmarks.js scenery K). Aries' own:
// the Long Pier's finish (the bay round it, lit sheds, strings of lights, the crowd's barriers) and the bluff's foot.
// docs/polish/done-night-streets.md lists it all.
const NS_MESH=m=>['saloon','offroad','taxi'].includes(m)?m:m==='tourer'?'offroad':'saloon';   // the cars this page packs (world.js ROUTE.parked)
function nsAriesApi(K){
 const MAT={conc:14,wood:19,metal:8,plain:8};let near=0;
 const api={
  box:(L,a0,a1,v0,v1,w0,w1,c,m='plain')=>K.box(L,min(a0,a1),max(a0,a1),min(v0,v1),max(v0,v1),w0,w1,c,MAT[m]||8,{cut:9}),
  q:(A,B,C,D,c,m='plain')=>K.q(A,B,C,D,c,MAT[m]||8),
  em:(A,B,C,D,c)=>K.em(A,B,C,D,c),
  post:(A,B,r,c)=>K.post(A,B,r,c,r<.03?3:6),
  lamp:(p,c,reach,size=0)=>{if(reach>0)K.light(p,c,reach/3,{size:0});if(size>0)K.halo(p,mul(c,.22),size)},
  car:(p,h,mesh,paint)=>{if(K.pass)parkedCars.push({s:near,M:mm(tr(p),rz(-h)),mesh:NS_MESH(mesh),paint})},
  leaf:(A,B,C,D,c)=>K.q(A,B,C,D,c,8),
  water:(A,B,C,D)=>K.ground(A,B,C,D,12,[[0,0],[1,0],[1,1],[0,1]]),
  // the shore road's world x to this road's metre (s = 4174.6 - x along it), for the chunk a piece goes in
  at:p=>{near=clamp(4174.6-p[0],3540,4270);K.setS(near)},
  far:(p0,p1)=>{const a=4174.6-p0[0],b=4174.6-p1[0],c={lo:min(a,b)-300,hi:max(a,b)+900,g:new Bag,o:new Bag,d:new Bag,h:new Bag,far:1};farChunks.push(c);K.setFar(c);near=(a+b)/2}};
 return api}
function nsAriesDress(K){
 const api=nsAriesApi(K);
 NSD_SHORE.lay(api,'aries');
}
// ---------- the Long Pier, the finish: the bay round it, the freight shed's pier face lit, strings of lights over the deck, the meet's cars ----------
// The bay round the pier is NSD_SHORE's (nightdress.js), laid over Keep Up's, which showed flat and brown from the street.
function nsLongPier(K){LONGPIER.life(...lpAries(K))}   // continuity-joins: the drive to Siberia draws the same (../shared/longpier.js)
