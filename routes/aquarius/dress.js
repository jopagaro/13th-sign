// ---------- AQUARIUS: the mountain road's built edges and the grazing land on the ridge (w3-coast, polish wave 3, 23 Dec 2026) ----------
// From the coast kit (../cancer/coastkit.js), kept rural (docs/polish/done-aquarius.md, "keep it rural"): delineators along the shore road in and up
// the boatyard lane's mouth, culverts' headwalls in the ditch of the climb, a ranch fence of grey posts and barbed wire along the open Ridge and down
// the far side among the oaks, the ranch's cattle on the dry grass. Nothing industrial.
// Hale Farm: the bay road from the school comes in from the east (the right) at 5700; kept clear (CK.near) from load on
const HALE_RG=CK.line(CK.HALE.rg);
function aqDress(){const R={at,heading,ground};
 K.group({far:800},()=>{CK.hale('rg',{L:HALE_RG,ground,wm:paved(5700)+.6,row:rowUV});K.put()});
 const near=(s,x,lim=8)=>{const p=at(s,x);return abs(ground(p[0],p[1])-height(s))<lim};
 K.group({far:420},()=>{for(let s=roadStart+60;s<A.corner-20;s+=45)if(near(s,-7.4,3))CK.delineator(R,s,-7.4);K.put();
  for(let s=30;s<240;s+=45)for(const x of [-7.4,7.4])if(near(s,x,3))CK.delineator(R,s,x);K.put();
  for(const s of [420,1640,2760,4300,5200])CK.culvert(R,s,s<A.fin?9.2:-9.2)});
 // the ranch on the Ridge and down the far side: its fence along the road, a little back from the rail, and its cattle
 const skip=s=>abs(s-A.view)<90||s>A.fin-40&&s<A.fin+110;
 K.group({far:700},()=>{const ok=(s,p)=>!skip(s)&&abs(ground(p[0],p[1])-height(s))<7;
  for(const [a,b,x] of [[3180,3980,11.5],[4140,5700,-11.5]])CK.ranchFence(R,a,b,x,ok);K.put()});   // w4-boatyards: the other two sides are the ranch's rock walls now (ridge.js)
 K.group({far:1500},()=>{for(const [s,x,n] of [[3420,95,6],[3760,-110,7],[4450,120,5],[5100,-130,8],[5500,110,4]]){const p=at(s,x),z=ground(p[0],p[1]);if(abs(z-height(s))<40&&z>WZ+4)CK.herd(R,p[0],p[1],n,24);K.put()}});
}
