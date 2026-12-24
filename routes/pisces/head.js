// ---------- w3-head (23 Dec): ASCENSION HEAD on the Long Way Home, the one piece every page has (../going-home/kroad.js) ----------
// This road used Going Home's old bridge, toll plaza and tunnel portal. Now from the city's end of the deck (Keep Up 6170, here 930, where the turn
// off the ramp ends) it drives Keep Up's own bridge and head, at dawn: off the deck at 4880 (2220), round Leo's island on its west side, out of
// the roundabout up the old state road's cutting and through the 1911 portal (2342), the piece's bore to its end (LWH.A), then this page's own bore,
// which rejoins the old line before the first tunnel's far portal (2760). Everything from there on is where it was; so are all the marks before
// 2200. The line between is re-laid here (lwhRelay, used by world.js in place of GH from 2200 to 2760).
const LWH=(()=>{const H=KROAD.HEAD;H.armOpen=true;H.island=true;H.bore=0;H.cap=true;
 const W=KROAD.headWay(),s0=2228;return {W,s0,A:s0+W.len,B:2760,deck:s0-(6170-W.k0),sea:-5,frame:null,built:false}})();
// Going Home's old line with the head's way through in it: headings, heights and points a metre at a time, the same as GH gives
function lwhRelay(GH){
 const {W,s0,A,B,deck}=LWH,PHI=GH.H(2000)-(W.h[0]),dz=LWH.sea-KROAD.seaZ;   // the deck is straight: Keep Up's traveller heading there is this page's
 const sm_=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},bump=(t,m,w)=>exp(-(((t-m)/w)**2));
 const hA=W.h[W.len]+PHI,c0=((hA-GH.H(A)+PI)%TAU+TAU)%TAU-PI;
 // from A the old headings plus a correction that starts at the way's own heading and dies away by B; two bumps, solved so the line comes back on
 // to the old one at B (where it is, not just its heading)
 const hOf=(s,a)=>{if(s<s0)return GH.H(2000);if(s<=A){const i=clamp(s-s0,0,W.len),k=floor(i),f=i-k;return mix(W.h[k],W.h[min(W.len,k+1)],f)+PHI}
  if(s>=B)return GH.H(s);const t=(s-A)/(B-A);return GH.H(s)+c0*(1-sm_(0,.55,t))+a[0]*bump(t,.35,.16)+a[1]*bump(t,.7,.14)};
 const run=a=>{const P=new Map();let p=GH.P(2200).slice(0,2);for(let j=2200;j<=B;j++){P.set(j,p);const h=hOf(j+.5,a);p=[p[0]+sin(h),p[1]+cos(h)]}return P};
 let a=[0,0];for(let it=0;it<25;it++){const f=run(a).get(B),e=[f[0]-GH.P(B)[0],f[1]-GH.P(B)[1]];if(hypot(...e)<.002)break;const d=1e-4,fx=run([a[0]+d,a[1]]).get(B),fy=run([a[0],a[1]+d]).get(B);
  const J=[[(fx[0]-f[0])/d,(fy[0]-f[0])/d],[(fx[1]-f[1])/d,(fy[1]-f[1])/d]],D=J[0][0]*J[1][1]-J[0][1]*J[1][0];a=[a[0]-(J[1][1]*e[0]-J[0][1]*e[1])/D,a[1]-(-J[1][0]*e[0]+J[0][0]*e[1])/D]}
 const PT=run(a),miss=hypot(...PT.get(B).map((v,i)=>v-GH.P(B)[i]));LWH.fit={a,miss,c0};if(testing)console.log('w3-head relay',JSON.stringify(LWH.fit));
 // heights: the ramp up to the deck's city end, Keep Up's deck and way through, then up the bore to the old line's height at B with its grade
 const kz=k=>KROAD.kHeight(k)+dz,zA=W.z[W.len]+dz,zB=GH.Z(B),gB=GH.Z(B+1)-GH.Z(B-1);
 const Z=s=>{if(s<480||s>B)return GH.Z(s);if(s<deck){const t=sm_(480,deck,s);return mix(GH.Z(480),kz(6170),t)}
  if(s<s0)return kz(W.k0+(s0-s));if(s<=A){const i=clamp(s-s0,0,W.len),k=floor(i);return mix(W.z[k],W.z[min(W.len,k+1)],i-k)+dz}
  const L=B-A,t=(s-A)/L,gA=.06;return (2*t**3-3*t*t+1)*zA+(t**3-2*t*t+t)*gA*L+(-2*t**3+3*t*t)*zB+(t**3-t*t)*gB/2*L};
 return {H:s=>s<2200||s>B?GH.H(s):hOf(s,a),Z,P:s=>{const j=round(s);return j<2200||j>B?GH.P(s):[...PT.get(j),0]}}}
// the piece put on the line: Keep Up 4872 at s0, heading the line's there
function lwhPlace(){const {W,s0}=LWH,p=at(s0),k=W.k0,dz=LWH.sea-KROAD.seaZ;
 KROAD.placePart([...KROAD.kAt(k,0).slice(0,2),KROAD.kHeight(k)],W.h[0],[p[0],p[1],KROAD.kHeight(k)+dz],heading(s0));
 const o=KROAD.toK([0,0,0]),ux=KROAD.toK([1,0,0]),uy=KROAD.toK([0,1,0]);
 LWH.frame=[-(ux[0]-o[0]),-(uy[0]-o[0]),-(ux[1]-o[1]),-(uy[1]-o[1]),-1-o[0],-65-o[1],-KROAD.DZ-KROAD.seaZ]}
// where the line leaves the piece's land, inside this page's bore
function lwhOut(){let sx=LWH.A;for(;sx<LWH.B;sx+=2){const k=KROAD.kProj(KROAD.toK(at(sx)),4700);if(k.s<4562||k.x<-188||k.x>118)break}return sx}
// this page's ground under the piece: none under its land (below the sea there, so no trees stand on it), the water round it, meeting it at its edges
function lwhGround(x,y,z){if(!LWH.built)return z;const L=KROAD.headLand([x,y,0]);if(!L)return z;
 if(L.d<=0)return seaZ-2.5;return mix(L.z<seaZ+.5?min(z,seaZ-1):min(z,L.z-1),z,sm(0,90,L.d))}
// on the piece (its deck, its head and the old road up to its bore's end): this page draws no road, rails or lamps of its own there
const lwhOn=s=>s>=LWH.deck-1&&s<LWH.A;
// builds the piece; where its 1911 bore meets this page's own (larger) bore, a ring of concrete closes the gap between the two
function lwhBuild(K){const info=KROAD.buildHead();LWH.built=true;const {q}=K,s=LWH.A,c=[.5,.48,.45];
 const small=t=>[-cos(t)*4.15,sin(t)*4.15*.62+4.3],big=t=>[-cos(t)*5.95,1.82+sin(t)*5.38];
 for(let i=0;i<16;i++){const t0=PI*i/16,t1=PI*(i+1)/16,a=small(t0),b=small(t1),C=big(t1),D=big(t0);q(at(s,a[0],a[1]),at(s,b[0],b[1]),at(s,C[0],C[1]),at(s,D[0],D[1]),c,16)}
 for(const e of [-1,1]){const a=small(e<0?0:PI),D=big(e<0?0:PI);q(at(s,a[0],0),at(s,a[0],a[1]),at(s,D[0],D[1]),at(s,D[0],0),c,16)}
 if(testing)console.log('w3-head',JSON.stringify(info),'way',LWH.s0,LWH.A,'fit',LWH.fit.miss.toFixed(3))}
// drawn after this page's chunks, in its light: the dawn (lightAt) on the piece's stone, steel and land, its lamps fading as it comes up
function lwhDraw(s,x,yaw,t,L,on){if(!LWH.built)return;
 KROAD.drawHead(VP,eye,[0,L.fd[1]*1.3,...L.fogc],t,0,[scene.width,scene.height],{car:{p:at(s,x),h:heading(s)+yaw,on},
  light:{day:clamp(L.day*1.15,0,1),sun:L.sund,sunc:mul(L.sunc,.32),amb:mul(L.amb,.42)}})}
