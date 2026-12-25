// race-difficulty: a copy of ../racing/sim.cjs: SEED=n reseeds traffic and the rivals' mistakes (RACE_AI_SEED), the pilot is asked every other
// step, and `fin` is the margin at the line (s, + the pilot won). Original header:
// racing: run a race page's own pilot without a browser and record everybody's place over distance.
//   node docs/polish/tools/racing/sim.cjs <folder> [m=pilot margin] [out.json]
// Loads routes/<folder>/files.txt like docs/polish/tools/r-drive/node-pilot.cjs, the racekit's race.js (and rider/bike), then drives
// routes/<folder>/pilot.js through raceStep. Writes {id,won,time,trace:[[playerS, place, [gap of each opponent m]...]], names}.
// KIT=<dir> loads race.js/bike.js from another folder (for before/now comparisons).
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const R=path.join(__dirname,'../../../../routes'),KIT=process.env.KIT?path.resolve(process.env.KIT):path.join(R,'../racekit');
const folder=process.argv[2]||'taurus',M=process.argv[3]?+process.argv[3]:null,OUT=process.argv[4];
const read=f=>fs.readFileSync(path.join(R,f+'.js'),'utf8'),kit=f=>fs.readFileSync(path.join(KIT,f+'.js'),'utf8');
const eng=read('../racekit/engine'),math=eng.split('function program')[0].slice(eng.indexOf('const {sin'));
const files=process.env.FILES?process.env.FILES.split(/\s+/):fs.existsSync(path.join(R,folder,'files.txt'))?fs.readFileSync(path.join(R,folder,'files.txt'),'utf8').trim().split(/\s+/):['landmarks','world'];
const source=files.map(f=>read(folder+'/'+f)),n=files.findIndex(f=>!f.startsWith('../../systems/')&&!f.startsWith('../../writing/'));
const HASH=process.env.HASH||'';
let extra=new Set(),res;
for(let tries=0;tries<60;tries++){
try{
const location=new URL('file:///road.html?test'+(HASH?'#'+HASH:''));
const store={};const PRE=process.env.PRE||'';const ls={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};
const ctx=vm.createContext({console,btoa,atob,location,history:{replaceState(){}},setTimeout:queueMicrotask,clearTimeout(){},setInterval(){},clearInterval(){},queueMicrotask,sessionStorage:ls});
const run=c=>vm.runInContext(c,ctx);
run('const window=globalThis;'+PRE+';'+source.slice(0,n).join('\n'));
run('var RACE_AI_SEED='+(+process.env.SEED||0)+';Math.random=(()=>{let q='+(5+7919*(+process.env.SEED||0))+';return ()=>(q=q*16807%2147483647)/2147483647})();');
const stub=`const data={},pts=[],testing=false,ready=true,full='',program=()=>{},document={head:{append(){}},body:{append(){}},createElement:()=>({getContext:()=>null,style:{},append(){},setAttribute(){},classList:{add(){},remove(){},toggle(){}}}),querySelector:()=>({style:{},classList:{add(){},remove(){},toggle(){}}}),getElementById:()=>null,addEventListener(){}};
 window.ready=true;window.addEventListener=()=>{};const textures={city:true},aniso=false;function standings(){} function soundTick(){} function movie(){} function raceUI(){} function result(){} function parkCard(){} function verdict(){} function silence(){} function title(){} function depart(){} function paint(){} function start(){} function camera(){} function fleet(){} let leaving=false;function kitCars(){} function texture(){} const paintFinish=(c,o)=>Object.assign([...c],{finish:o});var COVER=null;${[...extra].map(k=>'function '+k+'(){return {}}').join(' ')}function pose(){} function mist(){} function lightFX(){} function home(){} function countdown(){} function splitHUD(){} function mapHUD(){} class Image{decode(){return Promise.resolve()}} var top=globalThis;`;
let body=source.slice(n).filter((_,i)=>!['music','build'].includes(files[i+n])).join('\n');
run(math+stub+(fs.existsSync(path.join(KIT,'modes.js'))?kit('modes'):'')+'\n'+body+'\n'+read('../racekit/rider')+'\n'+kit('bike')+'\n'+kit('race')+`
 if(typeof setupRoute==='function'){try{setupRoute()}catch(e){if(e.name==='ReferenceError')throw e;console.log('setupRoute:',e.message)}}if(typeof RIDER!=='undefined')RIDER.who=RIDER.who||{};try{if(typeof hooks==='function')hooks()}catch(e){if(e.name==='ReferenceError')throw e;console.log('hooks:',e.message)}`);
const pf=process.env.PILOT&&process.env.PILOT!=='route'?'../docs/polish/tools/race-difficulty/'+process.env.PILOT:process.env.REF?'../docs/polish/tools/racing/refpilot':fs.existsSync(path.join(R,folder,'pilot.js'))?folder+'/pilot':'friday-pilot.test';
res=run(read(pf)+`
 (()=>{r=fresh();let i=0,tr=[],nx=0,ot=r.o.map(()=>[]),onx=r.o.map(()=>-1e9),hits=0,hw=0,walls=0;const P=${M===null?'undefined':M};
 let fin=null;for(;i<120*600&&!(r.end>.2);i++){if(i%2===0)r._in=P===undefined?pilot(r):pilot(r,P);raceStep(r,1/120,r._in||{});if(typeof clock!=='undefined')clock+=1/120;
  if(r.end>0&&!fin){const g=r.o.filter(o=>o.s>-999).map(o=>({n:o.d.name,gap:o.s-r.s,v:o.v}));const b=g.reduce((a,c)=>!a||c.gap>a.gap?c:a,null);fin=b?{n:b.n,gap:+b.gap.toFixed(1),m:+(b.gap>0?-b.gap/Math.max(5,r.v):-b.gap/Math.max(5,b.v)).toFixed(2)}:null}
  if(r.damage>.5&&!hw)hits++;hw=r.damage>.5;
  r.o.forEach((o,j)=>{if(o.s>=onx[j]&&o.s>-999){onx[j]=o.s+10;ot[j].push([Math.round(o.s),+o.v.toFixed(1),+o.x.toFixed(2),o.ai&&o.ai.err?1:0,o.ai?o.ai.hits||0:0])}});
  if(r.s>=nx){nx=r.s+10;tr.push([Math.round(r.s),r.place,r.o.map(o=>+(o.s-r.s).toFixed(1)),+r.v.toFixed(1),r.o.map(o=>+o.v.toFixed(1)),+r.x.toFixed(2),r.o.map(o=>+o.x.toFixed(2))])}}
 if(typeof DBG_!=='undefined')null;const dbg=${JSON.stringify(process.env.DBG||'')}?eval(${JSON.stringify(process.env.DBG||'0')}):null;return {fin,dbg,id:RT.id,mode:RT.mode,finish,won:r.won,time:+r.time.toFixed(2),place:r.place,hits,names:r.o.map(o=>o.d.name),trace:tr,ot,ai:r.o.map(o=>o.ai?{k:o.ai.k,errs:o.ai.errs||0,defs:o.ai.defs||0,hits:o.ai.hits||0,walls:o.ai.walls||0,contacts:o.ai.contacts||0,crashes:o.ai.crashes||0}:null),gapEnd:r.o.map(o=>+(o.s-r.s).toFixed(1))}})()`);

 break}catch(e){const m=/^(\w+) is not defined/.exec(e.message);if(e&&m&&!extra.has(m[1])){extra.add(m[1]);continue}const m2=/^(\w+) is not defined/.exec(String(e.message));throw e}}
if(extra.size)console.error('stubbed:',[...extra].join(' '));
const last=res.trace[res.trace.length-1];res.margin=res.gapEnd.map((g,j)=>+(-g/Math.max(5,last[4][j]||last[3])).toFixed(2));if(res.dbg!==null&&res.dbg!==undefined)console.log('dbg',JSON.stringify(res.dbg));const short={fin:res.fin,margin:res.margin,ai:res.ai,id:res.id,won:res.won,time:res.time,place:res.place,hits:res.hits,gapEnd:res.gapEnd,names:res.names};
console.log(JSON.stringify(short));
if(OUT)fs.writeFileSync(OUT,JSON.stringify(res));
