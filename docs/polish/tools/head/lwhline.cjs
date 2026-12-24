// w3-head: the Long Way Home's old line (Going Home's old, routes/pisces/world.js GH) and Keep Up's head mapped on to it, for the re-lay
const K=require('./kugeo.cjs');const {sin,cos,abs,PI,atan2,hypot,min,max}=Math;const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const turns=[[110,250,.2],[290,430,-.2],[600,930,-1.5708],[2200,2430,.8],[2520,2740,-.55],[2860,3040,.5]];
const bend=t=>{t=clamp(t);const f=.28;return t<f?t*t/(2*f*(1-f)):t<1-f?(t-f/2)/(1-f):1-(1-t)*(1-t)/(2*f*(1-f))};
const H=j=>{let h=0;for(const [a,b,y] of turns)h+=y*bend((j-a)/(b-a));return h};
const rs=-160,P={};{let x=0,y=0;const pts=[];let tx=0,ty=rs;const arr=[];for(let j=rs;j<=3200;j++){arr.push([j,tx,ty]);const h=H(j+.5);tx+=sin(h);ty+=cos(h)}
 const o=arr.find(a=>a[0]===0);for(const [j,a,b] of arr)P[j]=[a-o[1],b-o[2]]}
const C=+process.argv[2]||7155,PHI=PI/2;
// KU world -> page: rotate by PHI about KU 6170 mapped to P[C-6170]
const s0=C-6170,o=K.at(6170),q=P[s0],rot=(x,y)=>{const c=cos(PHI),s=sin(PHI);return [x*c+y*s,-x*s+y*c]};   // heading += PHI (heading clockwise from +y)
const toS=p=>{const [a,b]=rot(p[0]-o[0],p[1]-o[1]);return [q[0]+a,q[1]+b]};
// check: KU heading 0 (+y) maps to page heading PHI? KU +y traveller reversed is -y -> page heading PI+PHI
const chk=toS([o[0],o[1]+100]);console.log('KU+y ->',chk.map(v=>(v-0).toFixed(1)),'from',q.map(v=>v.toFixed(1)),'expect +x? heading',(atan2(chk[0]-q[0],chk[1]-q[1])*180/PI).toFixed(1));
for(const s of [2275,2435,2515,2600,2700,2760])console.log(s,'old',P[s].map(v=>v.toFixed(1)),'H',(H(s)*180/PI).toFixed(1),s<=C-4640?'new '+toS(K.at(C-s)).map(v=>v.toFixed(1))+' H '+(((K.heading(C-s)+PI+PHI)*180/PI)%360).toFixed(1):'');
console.log('z', [985,1630,2275,2435].map(s=>[s,(K.height(C-s)-K.seaZ-5).toFixed(1)]));
// the re-join: headings old H + c(s) from A to B, c(A) = new - old, c(B) = 0, two bumps solved so the line arrives on the old one at B
const A=+process.argv[3]||2515,B=+process.argv[4]||3050;
if(require.main===module&&A){
 const hA=K.heading(C-A)+PI+PHI,c0=((hA-H(A)+PI)%(2*PI)+2*PI)%(2*PI)-PI,pA=toS(K.at(C-A));
 const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},bump=(t,m,w)=>Math.exp(-(((t-m)/w)**2));
 const run=(a1,a2)=>{let p=pA.slice();for(let s=A;s<B;s++){const t=(s+.5-A)/(B-A),c=c0*(1-sm(0,.5,t))+a1*bump(t,.3,.14)+a2*bump(t,.65,.14),h=H(s+.5)+c;p=[p[0]+sin(h),p[1]+cos(h)]}return p};
 let a=[0,0];for(let it=0;it<30;it++){const f=run(...a),e=[f[0]-P[B][0],f[1]-P[B][1]],d=1e-4,fx=run(a[0]+d,a[1]),fy=run(a[0],a[1]+d);
  const J=[[(fx[0]-f[0])/d,(fy[0]-f[0])/d],[(fx[1]-f[1])/d,(fy[1]-f[1])/d]],D=J[0][0]*J[1][1]-J[0][1]*J[1][0];a=[a[0]-(J[1][1]*e[0]-J[0][1]*e[1])/D,a[1]-(-J[1][0]*e[0]+J[0][0]*e[1])/D];if(hypot(...e)<1e-3)break}
 const f=run(...a);console.log('c0',(c0*180/PI).toFixed(1),'bumps',a.map(v=>(v*180/PI).toFixed(1)),'miss',hypot(f[0]-P[B][0],f[1]-P[B][1]).toFixed(3));
 let mx=0;for(let s=A;s<B;s++){const t0=(s-A)/(B-A),t1=(s+1-A)/(B-A),c=t=>c0*(1-sm(0,.5,t))+a[0]*bump(t,.3,.14)+a[1]*bump(t,.65,.14);mx=max(mx,abs(H(s+1)+c(t1)-H(s)-c(t0)))}console.log('max curvature deg/m',(mx*180/PI).toFixed(3),'radius',(1/mx).toFixed(0))
 module.exports.rejoin={A,B,c0,a}}
if(require.main===module){const pA=toS(K.at(C-A));for(const b of [2700,2760,2850,3050,3200])console.log('to',b,'dist',hypot(pA[0]-P[b][0],pA[1]-P[b][1]).toFixed(1),'len',b-A)}
