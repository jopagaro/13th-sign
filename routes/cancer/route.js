// ---------- CANCER: the road itself. Everything else reads its shape from here. ----------
// The coast road beyond Ellery Cove, carried on to the lighthouse and back. One line of metres, s:
//   A.eco to 0      from the edge of Ellery Cove to the Solarium (the drive there, no race)
//   0               the line, at the Solarium's parking
//   0 to A.j        out along the coast, the sea on the left
//   A.j to A.k      round the lighthouse on its point (a loop, the light in the middle)
//   A.k to finish   the same road back: here the shape is the way out, folded, so `at`, `heading` and `height` need nothing more
//   past finish     on towards Ellery Cove, where the cars stop beside the parking
const A={eco:-3300,bri:-2250,bs0:-2160,bs1:-1060,sol:0,j:1885,lp:270,dent:890,head:1180};A.k=A.j+A.lp;
const finish=2*A.j+A.lp,roadStart=-3380,roadEnd=finish+300;A.stop=finish+42;
// [from, to, degrees]: a bend eased in and out. Positive turns right. Straight and level from -230 to 170: the Solarium lies beside it
// polish v2 (WORLD-ATLAS §0): the drive from Ellery Cove is longer. Along the bay's shore with the water on the left, a bend right round to the west, under
// Ascension Bridge's north approach at A.bri, then the Big Sur cliffs (A.bs0 to A.bs1), then the gold hills as before. NEW0 keeps everything from -1000 on as it was
const NEWB=[[-3200,-3120,-14],[-3000,-2900,22],[-2780,-2700,-16],[-2600,-2480,34],[-2380,-2330,-10],
 [-2100,-2040,26],[-1980,-1910,-34],[-1840,-1770,30],[-1700,-1630,-36],[-1560,-1490,32],[-1420,-1350,-28],[-1280,-1210,24],[-1140,-1080,-18]],NEW0=-NEWB.reduce((a,b)=>a+b[2],0);
const bends=[...NEWB,[-1000,-930,-12],[-860,-760,28],[-690,-600,-34],[-520,-430,22],[-360,-290,-14],
 [170,250,-26],[330,410,38],[470,560,-56],[620,690,44],[760,830,-30],[905,990,64],[1060,1120,-24],[1240,1330,-70],[1400,1470,52],[1540,1610,-36],[1680,1760,30],[1800,1860,-14]];
// [s, % grade]: up onto the headland and down to the point
const grades=[[-3380,0],[-3200,.3],[-2900,-.2],[-2600,.4],[-2300,0],[-2140,0],[-2060,7.6],[-1760,7.0],[-1680,.6],[-1540,-.8],[-1460,-8.0],[-1120,-7.4],[-1040,-.2],[-1000,.8],[-800,1.6],[-600,.9],[-420,.4],[-260,0],[170,0],[260,2.2],[520,3.4],[760,1.2],[930,-.6],[1080,-2.8],[1300,-3.6],[1500,-1.4],[1700,-1.0],[1830,0],[A.k,0]];
const track=[],HD=new Float64Array(roadEnd-roadStart+4);
{
 // the loop: a bend left, a long one right, a bend left again. Its first bend is found so that the loop closes on itself
 const LP=A.lp,j=A.j,k=A.k,loopB=a=>[[j,j+30,-a],[j+36,k-36,180+2*a],[k-30,k,-a]];
 const out=bends.filter(b=>b[1]<=j),N=k-roadStart+1;
 const make=a=>{const B=out.concat(loopB(a)),H=new Float64Array(N),G=new Float64Array(N);let gi=0;
  for(let i=0;i<N;i++){const s=i+roadStart;let h=NEW0;for(const [p,q,d] of B)if(s>p)h+=d*sm(p,q,s);H[i]=h*PI/180;
   while(gi<grades.length-2&&s>grades[gi+1][0])gi++;G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01}
  const g=i=>{let t=0;for(let q=-20;q<=20;q++)t+=G[clamp(i+q,0,N-1)];return t/41};
  const P=[[0,0,0]];for(let i=0;i<N-1;i++){const h=(H[i]+H[i+1])/2,p=P[i];P.push([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])}return {P,H}};
 // across the road at the start of the loop: how far to the side its middle lies
 const miss=a=>{const {P,H}=make(a),c=P[j+LP/2-roadStart],o=P[j-roadStart],h=H[j-roadStart];return (c[0]-o[0])*cos(h)-(c[1]-o[1])*sin(h)};
 let lo=10,hi=80;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(miss(m)>0)lo=m;else hi=m}
 const {P,H}=make((lo+hi)/2),J=j-roadStart,K=k-roadStart,d=sub(P[J],P[K]);
 for(let i=J;i<=K;i++){const q=(i-J)/LP;P[i]=add(P[i],mul(d,q))}
 // the Solarium stands at z = 8.4 over the sea (z = 0)
 const o=P[-roadStart],z0=8.4;
 for(let s=roadStart;s<=roadEnd+2;s++){const g=s<=k?s:finish-s,i=g-roadStart,p=P[clamp(i,0,N-1)];track.push([p[0]-o[0],p[1]-o[1],p[2]-o[2]+z0]);HD[s-roadStart]=H[clamp(i,0,N-1)]+(s>k?PI:0)}
}
// where on the way out (or round the loop) a point of the road lies, and on which side: the return is the same road, the other way
const fold=s=>s<=A.k?s:finish-s,back=s=>s>A.k;
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=clamp(s-roadStart,0,track.length-2)-i;return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// width: the coast road is two lanes and a little; round the lighthouse it is one wide lane
const halfW=s=>{const g=fold(s);return g>A.j-10&&g<A.k+10?4.9:4.55};
