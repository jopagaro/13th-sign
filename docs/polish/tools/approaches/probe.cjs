// Approaches tracer (fix-approaches; from the atlas tracer): runs each road page's own code (in files.txt order, no GL) with stubs for anything missing, then samples at(s).
// Writes docs/polish/tools/atlas/data/<page>.json: {page, s0, s1, a: named marks, sections, pts: [[s,x,y,z],...] every 10 m}
// Run from the repo root: node docs/polish/tools/atlas/trace.cjs [page ...]
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../..'),OUT=path.join(__dirname,'data');fs.mkdirSync(OUT,{recursive:true});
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
  const res=vm.runInContext(EXPRS,ctx);console.log(page,res,'| errs',log.length,log.slice(0,3).join(' ; ').slice(0,300));return
 }
 console.log(page,'gave up',[...stubs].length);
}
const EXPRS=process.argv[3];trace(process.argv[2]);
