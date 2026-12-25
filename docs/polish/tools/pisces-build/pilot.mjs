// pisces-build: loads the packed Long Way Home headless, reports load time, errors and JS heap, then drives the whole route with routes/pisces/pilot.js
// (the kit's own raceStep, no rendering in the loop) and reports where it got to, the time, hits, Marina, and the widest the car went. node pilot.mjs [hash]
import {spawn} from 'node:child_process';import {readFileSync,rmSync} from 'node:fs';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';const hash=process.argv[2]||'alone';
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-pbp'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.consoleAPICalled'&&/error|warn/.test(m.params.type))errs.push(m.params.type+': '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,400));
 else if(m.method==='Runtime.exceptionThrown')errs.push('exception: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,600))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,timeout:60000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 const t0=Date.now();await c('Page.navigate',{url:encodeURI('file://'+ROOT+'/routes/pisces/The-13th-Sign-Pisces.html')+'#'+hash});
 let ok=false;for(let i=0;i<600;i++){if(await e('window.ready===true').catch(()=>0)){ok=true;break}await sleep(200)}
 console.log('ready',ok,'after',(Date.now()-t0)/1000,'s');
 await sleep(3000);
 console.log('fps', await e(`new Promise(res=>{let k=0,t=performance.now();const f=()=>{if(++k<90)requestAnimationFrame(f);else res(+(90000/(performance.now()-t)).toFixed(1))};requestAnimationFrame(f)})`).catch(x=>String(x)));
 console.log('heap MB',await e('performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0'));
 await e(readFileSync(ROOT+'/routes/pisces/pilot.js','utf8').replace('var VM=null;','window.VM=null;')+';window.pilot=pilot;1');
 await e(`(()=>{window.__R=fresh();__R.park=1;window.__D={hl:[],hits:0,hit:false,wide:0,wideAt:0,i:0,inp:{},log:[]};return 1})()`);
 for(let k=0;k<80;k++){
  const st=await e(`(()=>{const r=__R,D=__D;for(let j=0;j<6000&&r.end<5.3;j++,D.i++){if(D.i%4===0)D.inp=r.end?{}:pilot(r);raceStep(r,1/120,D.inp);if(!D.hit&&r.damage>.5&&!r.end){D.hits++;if(D.hl.length<60)D.hl.push([Math.round(r.s),+r.x.toFixed(1),Math.round(r.v),tagAt(r.s).leg])}D.hit=r.damage>.5;
    const over=Math.abs(r.x)-roadLimit(r.s);if(over>D.wide){D.wide=over;D.wideAt=r.s}if(D.i%1200===0)D.log.push([Math.round(r.s),Math.round(r.v),+r.x.toFixed(1),tagAt(r.s).leg,Math.round(r.o[0]?r.o[0].s:0)])}
    return {s:Math.round(r.s),t:+r.time.toFixed(1),end:r.end,won:r.won,o:r.o.map(o=>Math.round(o.s)),hits:D.hits,wide:+D.wide.toFixed(2),wideAt:Math.round(D.wideAt)}})()`);
  if(k%4===0||st.end>=5.3||st.end>0)console.log(JSON.stringify(st));if(st.end>=5.3||st.end>0)break}
 console.log('log',JSON.stringify(await e('__D.log')));
 console.log('hits at',JSON.stringify(await e('__D.hl')));
 if(errs.length)console.log('ERRORS\n'+[...new Set(errs)].slice(0,15).join('\n'));
}finally{proc.kill();await sleep(400);rmSync(prof,{recursive:true,force:true})}
