// The Long Way Home's line without GL: runs capricorn/mountain.js, pisces/pku.js and pisces/line.js in a stubbed context (as pisces-map/trace.cjs does)
// and writes the line every metre with its tags, the legs, and the tightest bends. node docs/polish/tools/pisces-build/line.cjs [out.json]
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../..');
function stub(){const f=function(){return P};const P=new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==='length'?0:k===Symbol.iterator?function*(){}:k==='then'?undefined:P,apply:()=>P,construct:()=>P,set:()=>true,has:()=>true});return P}
const MATHS=['PI','sin','cos','tan','atan','atan2','abs','min','max','floor','ceil','round','hypot','sqrt','exp','pow','log','sign','random','asin','acos'];
const files=['routes/capricorn/mountain.js','routes/pisces/pku.js','routes/pisces/line.js',...process.argv.slice(3)].map(f=>path.join(ROOT,f));
let stubs=new Set(),ctx;
for(let it=0;it<60;it++){
 ctx={console,Math,JSON,Float32Array,Float64Array,Uint8Array,Uint16Array,Uint32Array,Int32Array,Map,Set,Array,Object,Number,String,Boolean,Symbol,Error,Proxy,Reflect,parseInt,parseFloat,isNaN,isFinite,Date,RegExp};
 for(const k of MATHS)ctx[k]=Math[k];Object.assign(ctx,{TAU:2*Math.PI,testing:false,__AP:+process.env.AP||0,__CUT:+process.env.CUT||0,clamp:(x,a=0,b=1)=>x<a?a:x>b?b:x,mix:(a,b,t)=>a+(b-a)*t});
 ctx.sm=(a,b,x)=>{const t=ctx.clamp((x-a)/(b-a));return t*t*(3-2*t)};
 Object.assign(ctx,{add:(a,b)=>a.map((v,i)=>v+b[i]),sub:(a,b)=>a.map((v,i)=>v-b[i]),mul:(a,k)=>a.map(v=>v*k),lerp:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dot:(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),
  unit:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]});
 for(const n of stubs)ctx[n]=stub();vm.createContext(ctx);
 vm.runInContext('var window=this,self=this;var location={hash:"",search:""};var document=STUB;var performance={now:()=>0};var navigator={userAgent:""};',Object.assign(ctx,{STUB:stub()}));
 const miss=new Set();let err=null;
 for(const f of files){try{vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f})}catch(e){const m=/^(\w+) is not defined/.exec(e.message);if(m&&!stubs.has(m[1]))miss.add(m[1]);else{err=e;break}}}
 if(miss.size){for(const n of miss)stubs.add(n);continue}
 if(err){console.error(err.stack.split('\n').slice(0,6).join('\n'));process.exit(1)}
 break}
const out=vm.runInContext(`(()=>{const o={roadStart,trackEnd,LEGS,pts:[],bends:[]};for(let s=roadStart;s<=trackEnd;s++){const p=at(s),t=tagAt(s);o.pts.push([s,+p[0].toFixed(2),+p[1].toFixed(2),+p[2].toFixed(2),t.leg,t.ku??null,t.as??null])}
 // tightest bends: radius over 10 m windows
 for(let s=roadStart+5;s<trackEnd-5;s++){const d=heading(s+5)-heading(s-5),r=abs(d)>1e-6?10/abs(d):1e9;o.bends.push([s,r])}
 o.cap={upper:LINE.cap.upper,corners:LINE.cap.corners};return JSON.stringify(o)})()`,ctx);
if(process.env.EXPR)console.log(vm.runInContext(process.env.EXPR,ctx));
const o=JSON.parse(out);console.log('stubs',[...stubs].join(' '));
console.log('roadStart',o.roadStart,'trackEnd',o.trackEnd,'length',o.trackEnd-o.roadStart);
for(const k in o.LEGS)console.log(k.padEnd(8),o.LEGS[k].a,o.LEGS[k].b,'len',o.LEGS[k].b-o.LEGS[k].a);
const tight=o.bends.filter(b=>b[1]<40).reduce((acc,b)=>{const l=acc[acc.length-1];if(l&&b[0]-l.e<=2){l.e=b[0];l.r=Math.min(l.r,b[1])}else acc.push({s:b[0],e:b[0],r:b[1]});return acc},[]);
for(const t of tight){const p=o.pts[t.s-o.roadStart];console.log('tight',t.s,t.e,'r',t.r.toFixed(1),p[4],p.slice(1,4).join(','))}
// height steps
for(let i=1;i<o.pts.length;i++){const g=o.pts[i][3]-o.pts[i-1][3];if(Math.abs(g)>.14)console.log('grade',o.pts[i][0],g.toFixed(3),o.pts[i][4])}
if(process.argv[2])fs.writeFileSync(process.argv[2],out);
