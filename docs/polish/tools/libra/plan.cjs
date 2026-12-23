const c=require('./ku.cjs');const {sin,cos,PI,abs,min,max,hypot}=Math;const sm=c.sm;
function line(s0,bends,end){const o=c.atK(s0),h0=c.headingL(c.KL,s0);const T=[[o[0],o[1]]];let h=h0;
 const H=m=>{let a=h0;for(const [p,q,d] of bends)if(m>p)a+=d*PI/180*sm(p,q,m);return a};
 for(let m=0;m<end;m++){const a=(H(m)+H(m+1))/2;const p=T[m];T.push([p[0]+sin(a),p[1]+cos(a)])}return {T,H}}
const sw0=+process.argv[2]||450,swL=+process.argv[3]||170,b=[[0,40,-90],[sw0,sw0+swL,180]];
const L=line(6215,b,sw0+swL+320);
for(const m of [0,20,40,60,100,200,300,400,sw0,sw0+swL/2,sw0+swL,sw0+swL+100,sw0+swL+150,sw0+swL+250,sw0+swL+300])console.log(m,L.T[m].map(v=>v.toFixed(1)).join(' '),(L.H(m)*180/PI).toFixed(0));
