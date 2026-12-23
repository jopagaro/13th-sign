// ---------- HARBOUR HEIGHTS, its road (shared: Keep Up, Leo, Libra). Load it before anything that asks for HL.line ----------
// Port Aurelia's hill of painted row houses, on the city side of Ascension Bridge, just west of the bridge's end. One road climbs it:
// it leaves Keep Up's road at Bridge Plaza, 45 m past the bridge's pylons (Keep Up's metre HL.s0), turns left along Cliff Avenue on the bluff
// behind the ferry hall, climbs the sweep (a right-hand hairpin round the Overlook garden) and runs east along Beaumont Street on the brow,
// past number 13 (the Beaumonts', on the bay side), to the Belvedere at the street's end, where Lantern Street climbs north.
// Coordinates are Keep Up's world ones: x east, y north (into the city), z up. m: metres along this road from HL.s0. x across it: to the right.
// heights.js builds the district along it on every page that sees it; ../libra/route.js drives it (Libra's road is Keep Up's to A.turn = HL.s0,
// then this one, metre for metre).
const HL={s0:6215,end:940,
 m:{cliff:40,fork:80,sw0:430,sw1:630,street:630,house:761,bel:868},
 // bends [from, to, degrees], eased in and out; positive turns right
 bends:[[0,40,-90],[430,630,180]],
 // heights [m, z]; 'p' is the plaza's level (Keep Up's road where this one crosses its y)
 z:[[60,'p'],[100,'p'],[430,-195],[630,-180],[805,-180],[868,-181.9],[946,-182.2]],
 line:null,
 // kat(s): Keep Up's own at(s). Built once, on the first call
 make(kat){
  if(HL.line)return HL.line;
  const o=kat(HL.s0),q=kat(HL.s0+1),h0=Math.atan2(q[0]-o[0],q[1]-o[1]);
  const zy=y=>{let a=HL.s0-80,b=HL.s0+140;for(let i=0;i<40;i++){const c=(a+b)/2;if(kat(c)[1]<y)a=c;else b=c}return kat(a)[2]};
  const H=m=>{let a=h0;for(const [p,r,d] of HL.bends)if(m>p)a+=d*Math.PI/180*sm(p,r,m);return a};
  const n=HL.end+6,T=[[o[0],o[1],o[2]]],HD=new Float64Array(n+1);
  for(let m=0;m<n;m++){const a=(H(m)+H(m+1))/2,p=T[m];T.push([p[0]+Math.sin(a),p[1]+Math.cos(a),0])}
  for(let m=0;m<=n;m++)HD[m]=H(m);
  const Z=HL.z.map(([m,z])=>[m,z==='p'?zy(T[m][1]):z]);
  for(let m=0;m<=n;m++){let z;if(m<=Z[0][0])z=zy(T[m][1]);else{let i=0;while(i<Z.length-2&&m>Z[i+1][0])i++;const [a,za]=Z[i],[b,zb]=Z[i+1];z=za+(zb-za)*sm(a,b,m)}T[m][2]=z}
  T[0][2]=o[2];
  HL.line={T,HD,zy,kat};return HL.line},
 // a point m metres along, x to the right, z up (as route.js atL)
 at(m,x=0,z=0){const T=HL.line.T,i=Math.max(0,Math.min(T.length-2,Math.floor(m))),a=T[i],b=T[i+1],f=m-i;return [a[0]+(b[0]-a[0])*f+x*(b[1]-a[1]),a[1]+(b[1]-a[1])*f-x*(b[0]-a[0]),a[2]+(b[2]-a[2])*f+z]},
 heading(m){const D=HL.line.HD,i=Math.max(0,Math.min(D.length-2,Math.floor(m)));return D[i]+(D[i+1]-D[i])*(m-i)},
 height(m){return HL.at(m)[2]}
};
