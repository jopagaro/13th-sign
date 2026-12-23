// ---------- TAURUS: the roads themselves. Everything else reads their shape from here ----------
// Sterling Vineyard, inland from the coast. World axes: x east, y north, z up, metres. One line of metres, s:
//   roadStart to A.gate    the county road from the coast: it has climbed round the shoulder of Blackwell's Mountain (on the right) and comes down
//                          east into the valley (the drive there, no race); asphalt
//   A.gate                 the estate's gate: the road turns in to the left; the county road goes on east (STUB, drawn by itself)
//   A.gate to -A.fork      the estate drive, up through the vines; dirt from here on
//   -A.fork to 0           the drive and the end of the lap are one road: the yard straight (table, oaks and barn to the left, x < 0)
//   0 to finish            the race: one lap of the estate road, clockwise round the vines, back to the line
//   past finish            the lap again (the cars roll on into it and stop)
const A={gate:-330,fork:80,hank:0,cake:0};
// the lap: a closed curve through these points (a periodic cubic B-spline, so it closes by itself and bends smoothly). The first five lie on
// one line: the yard straight, running north at x = 0. Then the top of the hill to the north-east, the S on the east side, the dip along the south
const LAP=[[0,-170],[0,-100],[0,-30],[0,40],[0,110],[0,180],[18,262],[68,318],[150,342],[236,352],[300,396],[372,452],[462,470],[548,438],
 [602,372],[622,292],[592,214],[608,138],[664,70],[690,-20],[656,-104],[576,-146],[488,-136],[418,-104],[350,-140],[282,-196],[196,-226],[116,-230],[52,-222],[14,-212]].map(([x,y])=>[x*1.32,y<-30?y*1.18:y*1.32]);
const lapZ=u=>14*(1-cos(TAU*u))/2+3.6*sin(3*TAU*u+.7)*sin(PI*u)**2-2.2*sin(5*TAU*u+1.9)*sin(PI*u)**4;
const track=[],HD=[];let finish=0,roadStart=-1500,roadEnd=0;
{
 // sample the spline finely, measure it, and resample it every metre (or so: the lap is finish metres long exactly)
 const n=LAP.length,B=(p0,p1,p2,p3,t)=>{const t2=t*t,t3=t2*t;return ((1-t)**3*p0+(3*t3-6*t2+4)*p1+(-3*t3+3*t2+3*t+1)*p2+t3*p3)/6};
 const fine=[];for(let i=0;i<n;i++)for(let k=0;k<200;k++){const t=k/200,P=j=>LAP[(i+j+n)%n];fine.push([B(P(-1)[0],P(0)[0],P(1)[0],P(2)[0],t),B(P(-1)[1],P(0)[1],P(1)[1],P(2)[1],t)])}
 const L=[0];for(let i=1;i<=fine.length;i++){const a=fine[i-1],b=fine[i%fine.length];L.push(L[i-1]+hypot(b[0]-a[0],b[1]-a[1]))}
 const total=L[fine.length];finish=round(total);
 // where the line is: on the yard straight, at y = 0
 let i0=0;for(let i=0;i<fine.length;i++)if(abs(fine[i][0])<.5&&abs(fine[i][1])<abs(fine[i0][1]))i0=i;
 const at0=L[i0],P=[];let j=0;
 for(let s=0;s<finish;s++){const d=(at0+s*total/finish)%total;while(!(L[j]<=d&&L[j+1]>d)){j=(j+1)%fine.length;if(j===0&&d<L[1])break}
  const a=fine[j],b=fine[(j+1)%fine.length],q=(d-L[j])/(L[j+1]-L[j]);P.push([mix(a[0],b[0],q),mix(a[1],b[1],q)])}
 const o=P[0];for(const p of P){p[0]-=o[0];p[1]-=o[1]}
 const zl=s=>lapZ(((s%finish)+finish)%finish/finish);
 // the approach, built backwards from the fork: [from, to, degrees] in the way it is driven, positive to the right
 const bends=[[-1440,-1370,-16],[-1260,-1180,24],[-1080,-990,-20],[-900,-830,14],[-760,-690,-22],[-600,-520,28],[-440,-380,-8],[A.gate-12,A.gate+22,-62],[-250,-200,14],[-150,-90,-30]];
 const hf=finish-A.fork,hF=atan2(P[hf+1][0]-P[hf-1][0],P[hf+1][1]-P[hf-1][1]);
 const head=s=>{let h=hF;for(const [p,q,d] of bends)if(q<=-A.fork+.01)h-=d*PI/180*(1-sm(p,q,s));return h};
 // the approach comes down off the shoulder of Blackwell's Mountain (the road inland from the coast climbs round it, then drops into the valley): 74 m over the valley at the start, level by the gate
 const zA=s=>zl(finish-A.fork)+74*(1-sm(-1500,-470,s))+3.5*sin(s*.0071+1)*(1-sm(-500,-200,s))*sm(-1500,-1350,s)-1.2*(1-sm(-200,-A.fork,s))*sm(-420,-300,s);
 const ap=new Map();ap.set(-A.fork,[...P[hf]]);for(let s=-A.fork;s>roadStart-2;s--){const h=head(s-.5),p=ap.get(s);ap.set(s-1,[p[0]-sin(h),p[1]-cos(h)])}
 roadEnd=finish+300;
 for(let s=roadStart;s<=roadEnd+2;s++){if(s<-A.fork){const p=ap.get(s);track.push([p[0],p[1],zA(s)])}else{const k=((s%finish)+finish)%finish;track.push([P[k][0],P[k][1],zl(k)])}}
 for(let i=0;i<track.length;i++){const a=track[max(0,i-1)],b=track[min(track.length-1,i+1)];HD.push(atan2(b[0]-a[0],b[1]-a[1]))}
 for(let i=1;i<HD.length;i++)while(HD[i]-HD[i-1]>PI)HD[i]-=TAU;for(let i=1;i<HD.length;i++)while(HD[i]-HD[i-1]<-PI)HD[i]+=TAU;
}
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=clamp(s-roadStart,0,track.length-2)-i,l=hypot(b[0]-a[0],b[1]-a[1])||1;return [mix(a[0],b[0],q)+x*(b[1]-a[1])/l,mix(a[1],b[1],q)-x*(b[0]-a[0])/l,mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// where a point of the road lies on the lap (past the finish the lap goes round again); on the approach, itself
const lapS=s=>s<-A.fork?s:((s%finish)+finish)%finish;
const estate=s=>s>A.gate+6;
// how far a car may go from the middle; the county road is asphalt, the estate road packed dirt
const halfW=s=>estate(s)?4.25:4.4;
// the county road going on east past the gate, where the motorcycle goes: world points every two metres, and its height
const STUB=(()=>{const g=at(A.gate-12),h=heading(A.gate-14),o=[];let p=[...g],a=h;for(let i=0;i<260;i++){const t=i*2;a=h+.55*sm(50,230,t)-.3*sm(330,470,t);p=[p[0]+sin(a)*2,p[1]+cos(a)*2,g[2]+.012*t*sm(0,60,t)];o.push([...p,a])}return o})();
A.hank=round(.34*finish)+150;A.cake=round(.66*finish);A.hill=700;A.s=1450;A.dip=2150;
