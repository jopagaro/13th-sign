// map3d copy of docs/polish/tools/atlas/trace.cjs (writes map3d/data/, also samples Harbour Heights' line HL when a page has it).
// World atlas tracer: runs each road page's own code (in files.txt order, no GL) with stubs for anything missing, then samples at(s).
// Writes docs/polish/tools/atlas/data/<page>.json: {page, s0, s1, a: named marks, sections, pts: [[s,x,y,z],...] every 10 m}
// Run from the repo root: node docs/polish/tools/atlas/trace.cjs [page ...]
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master',OUT='/private/tmp/claude-501/s/722965113166/scratchpad/lm/data';fs.mkdirSync(OUT,{recursive:true});
// a value that is every thing: callable, constructible, any property, a number in arithmetic
function stub(){const f=function(){return P};const P=new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==='length'?0:k===Symbol.iterator?function*(){}:k==='then'?undefined:P,
 apply:()=>P,construct:()=>P,set:()=>true,has:()=>true});return P}
const PAGES={
 'keep-up':'routes/keep-up','aries':'routes/aries','altair-to-siberia':'routes/altair-to-siberia','gemini':'routes/gemini','going-home':'routes/going-home',
 'regents':'routes/regents','cancer':'routes/cancer','taurus':'routes/taurus','sagittarius':'routes/sagittarius','libra':'routes/libra','scorpio':'routes/scorpio',
 'leo':'routes/leo','virgo':'routes/virgo','aquarius':'routes/aquarius','rivalry':'routes/rivalry','capricorn':'routes/capricorn','observatory-road':'observatory/road','pisces':'routes/pisces'};
const BASE=`var window=this,self=this,globalThis_=this;var location={hash:'',search:'',href:''};var document=STUB;var navigator={userAgent:''};var performance={now:()=>0};
var localStorage={getItem:()=>null,setItem:()=>{}};var addEventListener=()=>{},removeEventListener=()=>{},requestAnimationFrame=()=>0,setTimeout=()=>0,setInterval=()=>0,clearTimeout=()=>{},fetch=()=>STUB;
`;
const MATHS=['PI','sin','cos','tan','atan','atan2','abs','min','max','floor','ceil','round','hypot','sqrt','exp','pow','log','sign','random','asin','acos'];
function trace(page){
 const dir=path.join(ROOT,PAGES[page]);const list=fs.readFileSync(path.join(dir,'files.txt'),'utf8').split(/\s+/).filter(Boolean).filter(f=>!/systems\/|writing\/|road-story/.test(f));
 const files=list.map(f=>path.join(dir,f+'.js'));
 let stubs=new Set(),log=[];
 for(let it=0;it<80;it++){
  const ctx={console:{log(){},warn(){},error(){}},Math,JSON,Float32Array,Float64Array,Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,Uint8ClampedArray,DataView,ArrayBuffer,Map,Set,WeakMap,Array,Object,Number,String,Boolean,Symbol,Error,Promise,Proxy,Reflect,parseInt,parseFloat,isNaN,isFinite,Date,RegExp,TextDecoder,atob,btoa,STUB:stub()};for(const k of MATHS)ctx[k]=Math[k];ctx.TAU=2*Math.PI;ctx.clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;ctx.mix=(a,b,t)=>a+(b-a)*t;ctx.sm=(a,b,x)=>{const t=ctx.clamp((x-a)/(b-a));return t*t*(3-2*t)};ctx.testing=false;
  for(const n of stubs)ctx[n]=stub();vm.createContext(ctx);
  vm.runInContext(BASE,ctx);
  const missing=new Set();log=[];
  for(const f of files){let src;try{src=fs.readFileSync(f,'utf8')}catch(e){log.push('nofile '+f);continue}
   try{vm.runInContext(src,ctx,{filename:f,timeout:20000})}catch(e){const m=String(e&&e.message||e);const r=/^(\w+) is not defined/.exec(m);if(r&&!stubs.has(r[1]))missing.add(r[1]);log.push(path.basename(f)+': '+m.slice(0,140))}}
  if(missing.size){for(const n of missing)stubs.add(n);continue}
  // sample
  const res=vm.runInContext(`(()=>{const o={};try{o.A=typeof A!=='undefined'?JSON.parse(JSON.stringify(A)):null}catch(e){}
   try{o.M=typeof M!=='undefined'&&M&&typeof M==='object'?JSON.parse(JSON.stringify(M)):null}catch(e){}
   try{o.SG=typeof SG!=='undefined'?JSON.parse(JSON.stringify(SG)):null}catch(e){}
   try{o.sections=typeof ROUTE!=='undefined'&&ROUTE.sections?JSON.parse(JSON.stringify(ROUTE.sections)):null;o.length=typeof ROUTE!=='undefined'?+ROUTE.length:null;o.title=typeof ROUTE!=='undefined'?String(ROUTE.title||''):''}catch(e){}
   const s0=typeof roadStart!=='undefined'?roadStart:0;let s1=typeof roadEnd!=='undefined'?roadEnd:(typeof trackEnd!=='undefined'?trackEnd:(o.length||4000));
   if(typeof s1!=='number'||!isFinite(s1))s1=(o.length||4000)+200;o.s0=s0;o.s1=s1;o.pts=[];
   if(typeof at==='function'){for(let s=s0;s<=s1;s+=10){try{const p=at(s);if(p&&isFinite(+p[0]))o.pts.push([s,+p[0],+p[1],+p[2]])}catch(e){}}}
   try{if(typeof HL!=='undefined'&&HL.make&&typeof at==='function'){HL.make(at);o.HL=[];for(let m=0;m<=HL.end;m+=10){const p=HL.at(m);o.HL.push([m,+p[0],+p[1],+p[2]])}o.HLm=HL.m;o.HLs0=HL.s0}}catch(e){o.HLerr=String(e)}
   try{if(typeof RACE!=='undefined'&&RACE&&RACE.LB){o.RACE={};for(const k of ['LB','LH']){const T=RACE[k].T;o.RACE[k]=[];for(let i=0;i<T.length;i+=5)o.RACE[k].push([i,+T[i][0],+T[i][1],+T[i][2]])}}}catch(e){o.RACEerr=String(e)}
   try{if(typeof OCITY!=='undefined'&&OCITY.at){o.OC=[];for(let t=-80;t<=156;t+=4){const p=OCITY.at(t);o.OC.push([t,+p[0],+p[1],+p[2]])}}}catch(e){o.OCerr=String(e)}
   try{if(typeof KUX!=='undefined'&&typeof KCITY!=='undefined'&&KCITY.MKi){o.KUX={p:KUX.p.map(Number),h:+KUX.h,s:+KUX.s};o.MKi=Array.from(KCITY.MKi).map(Number);o.MK=Array.from(KCITY.MK).map(Number);o.K8745=KCITY.kAt(8745).map(Number)}}catch(e){o.KUXerr=String(e)}
   try{if(typeof WAYS!=='undefined'&&WAYS.make&&typeof at==='function'){const W_=WAYS.make(at);o.WAYS={};for(const w of ['hill','harbor']){const T=W_[w].T;o.WAYS[w]=[];for(let i=0;i<T.length;i+=10)o.WAYS[w].push([i,+T[i][0],+T[i][1],+T[i][2]]);o.WAYS[w].push([T.length-1,...T[T.length-1].map(Number)])}
    o.WAYS.M=JSON.parse(JSON.stringify(W_.M));o.WAYS.streets=W_.streets.map(r=>{const T=W_[r[0]].T,m=Math.round((r[1]+r[2])/2);return [r[3],+T[m][0],+T[m][1],+T[m][2]]});
    const A=W_.A,pz=A.PZ;o.WAYS.spots={piazza:[pz.x0,(pz.y0+pz.y1)/2],foot:A.FOOT,market:A.MKT,emb:A.PS,bel:A.BC}}}catch(e){o.WAYSerr=String(e.stack||e)}
   return JSON.stringify(o)})()`,ctx);
  const o=JSON.parse(res);o.page=page;o.stubs=[...stubs];o.log=log;
  fs.writeFileSync(path.join(OUT,page+'.json'),JSON.stringify(o));
  const p=o.pts;console.log(page.padEnd(18),'pts',p.length,'s',o.s0,'..',o.s1,p.length?'start '+p[0].slice(1).map(v=>v.toFixed(0)).join(',')+' end '+p.at(-1).slice(1).map(v=>v.toFixed(0)).join(','):'','| errs',log.length);
  return o}
 console.log(page,'gave up',[...stubs].length);
}
const want=process.argv.slice(2);for(const p of (want.length?want:Object.keys(PAGES))){try{trace(p)}catch(e){console.log(p,'FAIL',String(e).slice(0,200))}}
