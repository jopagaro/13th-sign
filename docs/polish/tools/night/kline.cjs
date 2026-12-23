// prints Keep Up's line at chosen metres (node docs/polish/tools/night/kline.cjs)
const fs=require('fs');const M=Math;
const g={...Object.fromEntries(Object.getOwnPropertyNames(M).map(k=>[k,M[k]])),TAU:2*M.PI,clamp:(x,a=0,b=1)=>M.min(b,M.max(a,x)),mix:(a,b,t)=>a+(b-a)*t,sm:(a,b,x)=>{let t=M.min(1,M.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}};
const src=fs.readFileSync('routes/leo/ku.js','utf8');
const f=new Function(...Object.keys(g),src+';return {kAt,kHeading,kHeight,A,paved,cityZ,seaZ}');
module.exports=f(...Object.values(g));
if(require.main===module){const K=module.exports;for(const s of (process.argv[2]||'-60,0,392,3620,4150,4280,4720,4880,6170,6200,6480,6680,6740,7000,8900').split(',').map(Number)){const p=K.kAt(s);console.log(s,p.map(v=>v.toFixed(1)).join(' '),(K.kHeading(s)*180/M.PI).toFixed(1),'paved',K.paved(s).toFixed(2))}console.log('cityZ',K.cityZ,'seaZ',K.seaZ)}
