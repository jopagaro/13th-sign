// ---------- THE BAY ROAD, dressed (w3-coast, polish wave 3, 23 Dec 2026): the Regents (Saturday, down) and the Rivalry (Sunday, up) ----------
// Saturday's metres. The Rivalry calls it with its own names for Saturday's road (at0, heading0), so both pages show the same things in the same places.
// From the coast kit (../cancer/coastkit.js): white delineators along Hale Farm and Shore Road's land side, culverts' headwalls in the ditch, the farm's
// cattle on the dry hill above the barn (far enough off to be part of the hill, near enough to read), and on the bay's beach below Shore Road the
// driftwood and the dark rocks of the tide line.
// Hale Farm: Aquarius's road comes in from the south (Blackwood Pass) where the bay road leaves its hairpin; kept clear (CK.near) from load on
const HALE_AQ=CK.line(CK.HALE.aq);
function bayDress(R){const {at,heading}=R,ground=R.ground;
 K.group({far:800},()=>{CK.hale('aq',{L:HALE_AQ,ground,wm:paved(2920)+.6,row:rowUV});K.put()});
 // the land side of the open road (the bay is on the left going down, s > 3000): a delineator every 45 m, culverts
 K.group({far:420},()=>{for(let s=3020;s<A.village-40;s+=45){const p=at(s,7.3);if(R.kept&&R.kept(s,7.3))continue;CK.delineator(R,s,7.3)}K.put();
  for(const s of [3150,3560,4050])CK.culvert(R,s,9.2)});
 // the cattle on Hale Farm's hill
 K.group({far:1500},()=>{for(const [s,x,n] of [[3260,42,6],[3700,38,8],[3880,40,5]]){const p=at(s,x);if(ground(p[0],p[1])>6)CK.herd(R,p[0],p[1],n,16);K.put()}});
 // the bay's beach below Shore Road: the water's edge found from the road out, driftwood above it, rocks along it
 K.group({far:650},()=>{let n=0;for(let s=3910;s<4400;s+=6){let w=8;while(w<120&&ground(...at(s,-w).slice(0,2))>.35)w+=1.5;if(w>=120||w<12)continue;
  if(CK.h1(s,3)<.5){const e=w-2-CK.h1(s,4)*5,p=at(s,-e),z=ground(p[0],p[1]);if(z>.2&&z<2.4){const len=1.2+CK.h1(s,5)**2*6;CK.driftwood(p[0],p[1],z,len,heading(s)+(CK.h1(s,6)-.5)*1.4,.09+len*.025)}}
  if(CK.h1(s,7)<.55){const e=w+(CK.h1(s,8)-.3)*5,p=at(s,-e),z=ground(p[0],p[1]),r=.35+CK.h1(s,9)**2*1.4;boulder(p[0],p[1],min(z,.3)-r*.4,r,(s*13)|0,[.30,.29,.27],5)}
  if(++n%20===0)K.put()}});
}
