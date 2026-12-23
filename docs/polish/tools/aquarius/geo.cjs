// loads route.js + land.js of aquarius in a vm and dumps road, shore, ground grid
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../..'),dir=path.join(ROOT,'routes/aquarius');
const ctx={console,Math,Float64Array,Float32Array,Map,Set,Array,Object,JSON};for(const k of ['PI','sin','cos','tan','atan','atan2','abs','min','max','floor','ceil','round','hypot','sqrt','exp','pow','log','sign'])ctx[k]=Math[k];
ctx.TAU=2*Math.PI;ctx.clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;ctx.mix=(a,b,t)=>a+(b-a)*t;ctx.sm=(a,b,x)=>{const t=ctx.clamp((x-a)/(b-a));return t*t*(3-2*t)};
vm.createContext(ctx);
const pre=fs.readFileSync(path.join(ROOT,'racekit/engine.js'),'utf8');
// find helper defs hsh, vn, add, mul etc. in racekit
vm.runInContext(`function hsh(a,b){const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);let top=0;var K={};var rnd=Math.random;`,ctx);
for(const f of process.argv.slice(3).length?process.argv.slice(3):['route','land'])vm.runInContext(fs.readFileSync(path.join(dir,f+'.js'),'utf8'),ctx,{filename:f});
const out=vm.runInContext(process.argv[2]||'0',ctx);console.log(typeof out==='string'?out:JSON.stringify(out));
