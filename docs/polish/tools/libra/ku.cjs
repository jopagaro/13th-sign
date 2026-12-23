// evaluates Libra's route.js (Keep Up's line KL) in node for planning
const fs=require('fs'),vm=require('vm');
const ROOT=__dirname+'/../../../../';
const ctx={Math,console,Float64Array,Float32Array,Uint8Array};for(const k of ['PI','sin','cos','tan','atan','atan2','abs','min','max','floor','ceil','round','hypot','sqrt','exp','pow','sign'])ctx[k]=Math[k];
Object.assign(ctx,{TAU:2*Math.PI,clamp:(x,a=0,b=1)=>x<a?a:x>b?b:x,mix:(a,b,t)=>a+(b-a)*t});ctx.sm=(a,b,x)=>{const t=ctx.clamp((x-a)/(b-a));return t*t*(3-2*t)};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(ROOT+(process.env.ROUTE||'routes/libra/route.js'),'utf8').replace(/^const /gm,'var ').replace(/^let /gm,'var '),ctx);
module.exports=ctx;
if(require.main===module){const c=ctx;for(let s=+process.argv[2];s<=+process.argv[3];s+=+process.argv[4]||25){const p=c.atK(s);console.log(s,p.map(v=>v.toFixed(1)).join(' '),'hd',(c.headingL(c.KL,s)*180/Math.PI).toFixed(1),'paved',c.paved(s).toFixed(2))}}
