// r-drive: a copy of docs/polish/tools/night/virgo-pilot.cjs; MAN=1 drives in manual with shiftbot.js. node docs/polish/tools/r-drive/node-pilot.cjs [folder=virgo]: Virgo's pilot runs (routes/virgo/pilot.js) without a browser, as README's table
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const R=path.join(__dirname,'../../../../routes'),BOT=fs.readFileSync(path.join(__dirname,'shiftbot.js'),'utf8'),MAN=process.env.MAN==='1',folder=process.argv[2]||'virgo';
const read=f=>fs.readFileSync(path.join(R,f+'.js'),'utf8');
const eng=read('../racekit/engine'),math=eng.split('function program')[0].slice(eng.indexOf('const {sin'));
const files=fs.readFileSync(path.join(R,folder,'files.txt'),'utf8').trim().split(/\s+/);
const source=files.map(f=>read(folder+'/'+f)),n=files.findIndex(f=>!f.startsWith('../../systems/')&&!f.startsWith('../../writing/'));
const VKS=process.env.VKS||'';const RUNS=process.env.RUNS?JSON.parse(process.env.RUNS):[[1.05,null],[1.12,null],[1.2,null],[1.2,{nob:1}]];
for(const [m,o] of RUNS){
 const location=new URL('file:///road.html?test');
 const ctx=vm.createContext({console,btoa,atob,location,history:{replaceState(){}},setTimeout:queueMicrotask,clearTimeout(){},setInterval(){},clearInterval(){},queueMicrotask});
 const run=c=>vm.runInContext(c,ctx);
 run('const window=globalThis;'+source.slice(0,n).join('\n'));
 run('Math.random=(()=>{let q=5;return ()=>(q=q*16807%2147483647)/2147483647})();');
 run(math+`const data={},pts=[],testing=false,ready=true,full='',program=()=>{},document={head:{append(){}},createElement:()=>({getContext:()=>null}),querySelector:()=>({style:{}}),getElementById:()=>null};
  window.ready=true;const textures={city:true},aniso=false;function standings(){} function soundTick(){} function movie(){} function raceUI(){} function result(){} function parkCard(){} function verdict(){} function silence(){} function title(){} function depart(){} function paint(){} function start(){} function parkedInView(){} function camera(){} function fleet(){} let leaving=false;function kitCars(){} function texture(){} const paintFinish=(c,o)=>Object.assign([...c],{finish:o});var COVER=null;
 `+source.slice(n).filter((_,i)=>!['music'].includes(files[i+n])).join('\n')+'\n'+read('../racekit/rider')+'\n'+read('../racekit/bike')+'\n'+read('../racekit/race')+`
  if(typeof setupRoute==='function')setupRoute();if(typeof RIDER!=='undefined')RIDER.who=RIDER.who||{};try{if(typeof hooks==='function')hooks()}catch(e){console.log('hooks:',e.message)}`);
 if(VKS)run(`for(const [a,b,k] of ${JSON.stringify(VKS.split(';').map(x=>x.split(',').map(Number)))}) for(const v of VK)if(v[0]>=a&&v[0]<b)v[1]*=k;`);
 run(read(folder+'/pilot')+`
  {r=fresh();${MAN?BOT:'var MBOT=null;'};let ahead=0,near=0,N=0,passAt=[],was=null,i=0;const O=${JSON.stringify(o)};
  for(;i<120*400&&!r.end;i++){const inp=i%4===0?(MBOT?MBOT(r,pilot(r,${m},O)):pilot(r,${m},O)):undefined;if(inp)r._in=inp;raceStep(r,1/120,r._in||{});
   const v=r.o[0];if(v&&r.time>0){N++;const g=v.s-r.s;if(g>0)ahead++;if(g>15&&g<85)near++;const a=g>0;if(was!==null&&a!==was)passAt.push((a?'back ':'by ')+Math.round(r.s));was=a}}
  const v=r.o[0];console.log('pilot ${m} ${o?'nob':''}',r.won?'WINS':'loses','time',r.time.toFixed(2),'gap m',(v.s-r.s).toFixed(1),'ahead',(100*ahead/N|0)+'%','15-85',(100*near/N|0)+'%',passAt.slice(0,6).join(','))}`);
}
