// w3-head: Keep Up's line in node (route.js with stubs), for planning where the Ascension Head piece lands on a host
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../../../../routes/keep-up/route.js');
const M=Math;const g={sin:M.sin,cos:M.cos,abs:M.abs,floor:M.floor,min:M.min,max:M.max,hypot:M.hypot,atan:M.atan,atan2:M.atan2,sqrt:M.sqrt,PI:M.PI,round:M.round,exp:M.exp,sign:M.sign,
 clamp:(x,a=0,b=1)=>M.min(b,M.max(a,x)),mix:(a,b,t)=>a+(b-a)*t,sm:(a,b,x)=>{const t=M.min(1,M.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},testing:true,location:{hash:'#next=x'},
 mm:()=>0,tr:()=>0,rz:()=>0,rx:()=>0,raceStep:()=>0,RT:{},CARPATH:undefined};
let src=fs.readFileSync(R,'utf8');src=src.replace(/\{const step=raceStep;[\s\S]*$/,'');
const f=new Function(...Object.keys(g),src+';return {A,at,heading,height,paved,seaZ,cityZ}');module.exports=f(...Object.values(g));
if(require.main===module){const K=module.exports,{A,at,heading,height,paved,seaZ}=K;const d=x=>(x*180/M.PI).toFixed(1);
 for(const s of [4560,4650,4720,4770,4790,4880,5500,6170,6200])console.log(s,at(s).map(v=>v.toFixed(1)).join(' '),'h',d(heading(s)),'z-sea',(height(s)-seaZ).toFixed(1),'paved',paved(s).toFixed(2));}
