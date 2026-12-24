// motion-eli: docs/polish/tools/night/virgo-pilot.cjs, driven through racekit/main.js's frame accumulator (60 Hz frames with +-JIT ms jitter, input
// once a frame) with the frame-step snap on (SNAP=1) or off (SNAP=0), to see whether the snap changes a race's result
// node docs/polish/tools/night/virgo-pilot.cjs [folder=virgo]: Virgo's pilot runs (routes/virgo/pilot.js) without a browser, as README's table
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const R=path.join(__dirname,'../../../../routes'),folder=process.argv[2]||'virgo';
const read=f=>fs.readFileSync(path.join(R,f+'.js'),'utf8');
const eng=read('../racekit/engine'),math=eng.split('function program')[0].slice(eng.indexOf('const {sin'));
// w3-links (23 Dec): this wave's art put new globals from engine.js into the pages' code (COVER in shaders, paintFinish for paint, texture() in setupRoute).
// The pure ones are lifted from engine.js as they are; texture() only records the name (no GL here). Each is added only if the page doesn't declare its own.
const lift=re=>{const m=eng.match(re);if(!m)throw Error('virgo-pilot: engine.js no longer has '+re);return m[0]};
// They go in as properties of the global object (not declarations), so a page that declares its own (Libra's OCITY wraps texture) still loads.
const EXTRA='globalThis.COVER=(()=>{'+lift(/^const COVER=.*$/m)+';return COVER})();globalThis.paintFinish=(()=>{'+lift(/^const RIMS=.*$/m)+'\n'+lift(/^function paintFinish[\s\S]*?return p\}$/m)+';return paintFinish})();globalThis.texture=function(name){try{textures[name]=true}catch(e){}return true};globalThis.top=globalThis;globalThis.Image=function(){this.decode=()=>Promise.resolve()};globalThis.pose=function(){};globalThis.kitCars=function(){};globalThis.decode=s=>{if(typeof s!=="string")return new Uint8Array(0);const b=atob(s),a=new Uint8Array(b.length);for(let j=0;j<a.length;j++)a[j]=b.charCodeAt(j);return a};'+
 // a GL that does nothing, for setup code that makes textures (Taurus' matArrays): every method returns null, every constant reads 0
 'globalThis.gl=new Proxy({},{get:(o,k)=>{if(k===Symbol.toPrimitive)return ()=>0;const f=function(){return null};f.valueOf=()=>0;return f}});';
// setupRoute is async: what fails in it after the pilot has run (Leo's doorsRaw wants the kit's real parts) is reported, not fatal
process.on('unhandledRejection',e=>console.log('setupRoute (async, after the runs):',e&&e.message));
const files=fs.readFileSync(path.join(R,folder,'files.txt'),'utf8').trim().split(/\s+/);
const source=files.map(f=>read(folder+'/'+f)),n=files.findIndex(f=>!f.startsWith('../../systems/')&&!f.startsWith('../../writing/'));
// Libra's race is its own simulation (steps.js LIBRA10.sim, driven by pilot-race.js), so a page with a pilot-race.js is measured on its race, both ways at the fork.
const RACEPILOT=fs.existsSync(path.join(R,folder,'pilot-race.js'));
const VKS=process.env.VKS||'';const RUNS=process.env.RUNS?JSON.parse(process.env.RUNS):[[1.05,null],[1.12,null],[1.2,null],[1.2,{nob:1}]];
// (Pisces calls roadEnd and halfW trackEnd and roadLimit, as sunday-fix/mkpilot.py: aliased before its pilot runs.)
// w3-links: a name the kit defines in the browser and these stubs do not (mapHUD, meshVao, ... more come with each wave) is stubbed with a function that
// does nothing, and the page is loaded again; the names are printed once, so a stub that matters shows. Hooks that stop part way are treated the same.
const STUBS=[];let said=0;
for(const [m,o] of RUNS){
 let ctx,run;
 for(let tries=0;;tries++){
  try{
   const location=new URL('file:///road.html?test');
   ctx=vm.createContext({console,btoa,atob,location,history:{replaceState(){}},setTimeout:queueMicrotask,clearTimeout(){},setInterval(){},clearInterval(){},queueMicrotask});
   run=c=>{try{return vm.runInContext(c,ctx)}catch(e){const m=/evalmachine.<anonymous>:(\d+)/.exec(e.stack||'');if(m&&!/ is not defined$/.test(e.message))console.log('at:',(c.split('\n')[m[1]-1]||'').trim().slice(0,240));throw e}};   // w3-links: names the line that stopped
   run(EXTRA);run('globalThis.__nop=(()=>{const h={get:(o,k)=>k===Symbol.toPrimitive?()=>0:k==="then"?undefined:P,apply:()=>P,construct:()=>P},P=new Proxy(function(){},h);return P})();'+STUBS.map(k=>'globalThis.'+k+'=__nop;').join(''));
   run('const window=globalThis;'+source.slice(0,n).join('\n'));
   run('Math.random=(()=>{let q=5;return ()=>(q=q*16807%2147483647)/2147483647})();');
   run(math+`const data={},pts=Array.from({length:100},()=>({s:[],g:[],p:-1})),testing=false,ready=true,full='',program=()=>{},document={head:{append(){}},createElement:()=>({getContext:()=>null}),querySelector:()=>({style:{}}),getElementById:()=>null};
    window.ready=true;const textures={city:true},aniso=false;function standings(){} function soundTick(){} function movie(){} function raceUI(){} function result(){} function parkCard(){} function verdict(){} function silence(){} function title(){} function depart(){} function paint(){} function start(){} function parkedInView(){} function camera(){} function fleet(){} let leaving=false;
   `+source.slice(n).filter((_,i)=>!['music'].includes(files[i+n])).join('\n')+'\n'+read('../racekit/rider')+'\n'+read('../racekit/bike')+'\n'+read('../racekit/race')+`
    if(typeof RIDER!=='undefined')RIDER.who=RIDER.who||{};if(typeof setupRoute==='function')setupRoute();try{if(typeof hooks==='function'&&!(typeof setupRoute==='function'&&setupRoute.constructor.name!=='AsyncFunction'&&String(setupRoute).includes('hooks()')))hooks()}catch(e){globalThis.__hooksErr=e}`);
   if(VKS)run(`for(const [a,b,k] of ${JSON.stringify(VKS.split(';').map(x=>x.split(',').map(Number)))}) for(const v of VK)if(v[0]>=a&&v[0]<b)v[1]*=k;`);
   const he=vm.runInContext('globalThis.__hooksErr',ctx),hm=he&&/^(\w+) is not defined/.exec(he.message);
   if(hm&&tries<40&&!STUBS.includes(hm[1])){STUBS.push(hm[1]);continue}
   if(RACEPILOT){run(read(folder+'/pilot-race')+`
    {const O=${JSON.stringify(o||{})},q=[];for(const way of ['hill','harbor']){const z=LIBRA10.sim(S=>pilotRace(S,way,${m},O));
     q.push(way+': '+(z.won?'WINS':'loses')+' time '+z.t+' by '+z.delta+' s walls '+z.walls+(z.her?' (she went '+z.her+')':''))}
     globalThis.__out=['race pilot ${m} ${o?'nob':''}',q.join('  |  ')]}`)}else{
   run('if(typeof roadEnd==="undefined"&&typeof trackEnd!=="undefined")globalThis.roadEnd=trackEnd;if(typeof roadLimit==="function"&&(typeof halfW==="undefined"||halfW===__nop))globalThis.halfW=roadLimit;');run(read(folder+'/pilot')+`
  {r=fresh();let ahead=0,near=0,N=0,passAt=[],was=null,i=0;const O=${JSON.stringify(o)};
  let __el=0,__sd=11;const __rnd=()=>{__sd=(__sd*16807)%2147483647;return __sd/2147483647};for(let __f=0;__f<60*400&&!r.end;__f++){const __dt=(1000/60+(__rnd()-.5)*2*${process.env.JIT||1})/1000;__el+=__dt;if(${process.env.SNAP||0}){const q=Math.round(__el*120)/120;if(q>0&&Math.abs(__el-q)<.0012)__el=q+1e-9}r._in=pilot(r,${m},O)||r._in;while(__el>=1/120&&!r.end){__el-=1/120;i++;raceStep(r,1/120,r._in||{});
   const v=r.o[0];if(v&&r.time>0){N++;const g=v.s-r.s;if(g>0)ahead++;if(g>15&&g<85)near++;const a=g>0;if(was!==null&&a!==was)passAt.push((a?'back ':'by ')+Math.round(r.s));was=a}}}
  const v=r.o[0];globalThis.__out=['pilot ${m} snap ${process.env.SNAP||0} steps '+i,r.won?'WINS':'loses','time',r.time.toFixed(2),'gap m',v?(v.s-r.s).toFixed(1):'(no rival left)','ahead',(100*ahead/max(N,1)|0)+'%','15-85',(100*near/N|0)+'%',passAt.slice(0,6).join(',')]}`);
   }
   if(he)console.log('hooks:',he.message);break
  }catch(e){const q=/^(\w+) is not defined/.exec(e&&e.message||'');if(!q||tries>=40||STUBS.includes(q[1]))throw e;STUBS.push(q[1])}}
 if(STUBS.length&&!said++)console.log('stubbed (not in the node kit):',STUBS.join(' '));
 console.log(...vm.runInContext('globalThis.__out',ctx));
}
