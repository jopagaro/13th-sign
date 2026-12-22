// Traces the race roads from their own route code into docs/map/data/<name>.json: {a: the route's named places (A), pts: [[s, x, y, z], ...] every 10 m}.
// Run from the repository root: node docs/map/trace.cjs
const fs=require('fs'),vm=require('vm'),path=require('path');
const pre=`const {PI,sin,cos,atan,atan2,abs,min,max,floor,round,hypot,sqrt,exp,pow}=Math;const TAU=2*PI;const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;const mix=(a,b,t)=>a+(b-a)*t;const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};const mm=()=>0,tr=()=>0,rz=()=>0,rx=()=>0,testing=false;const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];var raceStep=()=>{},raceUI=()=>{},camera=()=>{};const ease=(a,b)=>b;const location={hash:"",search:""},window={},document={};`;
const out=path.join(__dirname,'data');
for(const [name,file] of [['keepup','routes/keep-up/route.js'],['regents','routes/regents/route.js']]){
 const src=fs.readFileSync(file,'utf8');
 try{const ctx={console,out:null};vm.createContext(ctx);vm.runInContext(pre+src+`;out={a:typeof A!=='undefined'?A:null,pts:(()=>{const o=[];const s0=typeof roadStart!=='undefined'?roadStart:0;const e=typeof A!=='undefined'&&A&&A.end?A.end:(typeof finish!=='undefined'?finish:(typeof trackEnd!=='undefined'?trackEnd:3000));for(let s=Math.max(s0,-300);s<=e;s+=10)o.push([s,...at(s)]);return o})()}`,ctx);
  fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(ctx.out));console.log(name,'ok',ctx.out.pts.length,JSON.stringify(ctx.out.pts[0]),JSON.stringify(ctx.out.pts.at(-1)))}catch(x){console.log(name,'ERR',String(x).slice(0,300))}}

// Going Home comes back up Keep Up's lane to the Lodge Gate. Its road is built in routes/going-home/world.js (the first 55 lines are the road and campusAt()
// and need nothing else); the points are written in campus metres, [s, X, Y, z], with campus (0, -57) at s = M.lodge.
try{
 const src=fs.readFileSync('routes/going-home/world.js','utf8').split('\n').slice(0,55).join('\n');
 const ctx={console};vm.createContext(ctx);
 vm.runInContext(pre+src+`;out={campus:true,a:{lodge:M.lodge,gate:M.gate},pts:(()=>{const o=[];for(let s=Math.max(roadStart,-160);s<=M.lodge+60;s+=10){const p=at(s),c=toCampus(p[0],p[1]);o.push([s,c[0],c[1],p[2]])}return o})()}`,ctx);
 fs.writeFileSync(path.join(out,'home.json'),JSON.stringify(ctx.out));console.log('home ok',ctx.out.pts.length,JSON.stringify(ctx.out.pts[0]),JSON.stringify(ctx.out.pts.at(-1)))
}catch(x){console.log('home ERR',String(x).slice(0,300))}
