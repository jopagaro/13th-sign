// motion-eli: the whole chain offline: routes/shared/walker.js eliWalkM (the school's walker) -> the page's draw -> elimotion.js -> Motion, on open
// ground, with the same keys as docs/motion/tools/player-routes/roam-leo.json, at 30, 60, 144 Hz and mixed frame timing (physics at 1/120 s as on the
// route pages). Prints per run: where he ends, the planted-shoe slide, the worst one-frame body jump, and per held key the rise to 90 % and top speed.
//   node docs/motion/tools/eli-motion/sim2.cjs [old]     old: the road's own walker with EMO off (only the walker numbers mean anything then)
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../../../../';const OLD=process.argv[2]==='old';
function run(pattern){
 const ctx={console,Math,Float32Array,Int16Array,Uint8Array,Float64Array,Array,Object,JSON,Promise,atob:s=>Buffer.from(s,'base64').toString('binary'),queueMicrotask};vm.createContext(ctx);
 vm.runInContext(`const {sin,cos,PI,max,min,hypot,floor,sqrt,atan2,abs,exp,sign,round}=Math;const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wrap=a=>atan2(sin(a),cos(a)),free=()=>true;`,ctx);
 for(const f of ['routes/shared/npcwalk.js','routes/shared/walker.js','opening/people/motion/motion.js','routes/shared/elimotion-data.js','routes/shared/elimotion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8').replace(/^const (Motion|ELIMD|EMO|EW|EWS|NPCW|EWC)=/mg,'var $1='),ctx);
 const I=JSON.parse(fs.readFileSync(R+'racekit/media/cast/w_eli.json')),b=fs.readFileSync(R+'racekit/media/cast/w_eli.bin');
 ctx.who={w_eli:{moves:new Int16Array(b.buffer.slice(b.byteOffset+I.at,b.byteOffset+b.length)),I}};
 vm.runInContext(`var W={t:0,eli:{model:'w_eli',s:0,x:0,a:0,v:0,vs:0,w:{stand:1},ph:{},player:1}};var RIDER={on:true,who,stand:(n,root,air,o)=>true};`,ctx);
 return new Promise(res=>setTimeout(()=>{
  if(OLD)ctx.EMO.set(false);
  const S=JSON.parse(fs.readFileSync(R+'docs/motion/tools/player-routes/roam-leo.json')),K=S.keys,end=K[K.length-1][0],p=ctx.W.eli;
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const dtOf=t=>pattern==='60'?1/60:pattern==='144'?1/144:pattern==='30'?1/30:(t%20>8&&t%20<11)?1/144:(t%20>14&&t%20<16)?1/30:rnd()<.007?(45+25*rnd())/1000:(1000/60+(rnd()-.5)*4)/1000;
  let t=0,k=0,acc=0,slide=0,peak=0,prev=null,jump=0,lastP=null,lastV=null;const seg=[];let cur=null;
  while(t<end){while(k+1<K.length&&K[k+1][0]<=t)k++;const a=K[k][1]||{},dt=dtOf(t);acc+=dt;{const q=Math.round(acc*120)/120;if(q>0&&Math.abs(acc-q)<.0012)acc=q+1e-9}
   const o={f:(a.gas||0)-(a.brake||0),sd:(a.right||0)-(a.left||0),camA:0,run:!!a.boost,hold:false};
   while(acc>=1/120){acc-=1/120;ctx.eliWalk(p,1/120,o);ctx.W.t+=1/120}
   const h=p.a,root=[Math.cos(-h),Math.sin(-h),0,0,-Math.sin(-h),Math.cos(-h),0,0,0,0,1,0,p.x,p.s,0,1];
   ctx.RIDER.stand('w_eli',root,null,{moves:[['stand',0,1]]});
   const A=ctx.EMO.actor&&ctx.EMO.actor();
   const sdt=ctx.W.t-(run.t0??0);run.t0=ctx.W.t;
   if(A&&A.x!=null&&!OLD&&sdt>0){const L=A.F.map(f=>f.at?f.at[f.k<0?1:f.k]:null),pel=A.joint('pelvis').p;   // the point each shoe stands on (heel, ball or toe)
    if(prev)for(const i of [0,1])if(A.F[i].on&&prev.on[i]&&A.F[i].k===prev.k[i]&&L[i]&&prev.L[i]){const d=Math.hypot(L[i][0]-prev.L[i][0],L[i][1]-prev.L[i][1]);slide+=d;peak=Math.max(peak,d/sdt)}
    if(lastP){const v=pel.map((x,j)=>(x-lastP[j])/sdt);if(lastV){const J=Math.hypot(...v.map((x,j)=>x-lastV[j]))/sdt;if(J>jump){jump=J;run.jt=t.toFixed(2)}}lastV=v}lastP=pel;prev={L:L.map(q=>q&&[...q]),on:A.F.map(f=>f.on),k:A.F.map(f=>f.k)}}
   const key=Object.keys(a).join('+');if(!cur||cur.key!==key){cur={key,t0:t,top:0,t90:null,vs:[]};seg.push(cur)}cur.vs.push([t-cur.t0,p.v]);cur.top=Math.max(cur.top,p.v);
   t+=dt}
  for(const s of seg){const g=s.vs.find(q=>q[1]>=.9*s.top);s.t90=g?g[0]:null}
  res({pattern,end:[p.s.toFixed(3),p.x.toFixed(3),p.a.toFixed(3)],slide:slide.toFixed(3),peak:peak.toFixed(2),jump:jump.toFixed(1)+"@"+run.jt,keys:seg.filter(s=>s.key&&s.vs.length>20).slice(0,8).map(s=>s.key+' '+(s.t90??-1).toFixed(2)+'s '+s.top.toFixed(2))})},5))}
(async()=>{for(const pt of ['60','60','144','30','mix'])console.log(JSON.stringify(await run(pt)))})();
