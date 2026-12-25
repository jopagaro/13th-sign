// hitch agent: the hitch in headless Chrome (one GPU process for both tabs, as WebKit has one for both views).
// node hitchc.mjs <A page#hash> [fps=8] [probe=1] [label]   (run through docs/polish/tools/slot.sh)
// Tab A plays; when A asks for the next page (a stand-in app handler catches Sign13.join.ahead), tab B opens it with pre=1.
// Prints A's frames over 50 ms between B's start and B's park, and B's marks and WebGL probe.
import {browser,sleep,ROOT} from '/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/transitions/cdp.mjs';
const [A,fps='8',probe='1',label='']=process.argv.slice(2);
const fake=`window.sign13Preload=true;window.webkit={messageHandlers:{join:{postMessage:m=>{(window.__msgs=window.__msgs||[]).push(m)}}}};`;
const b=await browser({pre:fake});
const out=[];
try{
 await b.go(b.file(A.split('#')[0],A.split('#')[1]));
 const ra=await b.ready();out.push('A ready '+ra);
 await b.e(`localStorage.setItem('s13.prefps','${fps}');${probe==='1'?"localStorage.setItem('s13.preprobe','1')":"localStorage.removeItem('s13.preprobe')"};${process.env.SOFT==='0'?"localStorage.setItem('s13.presoft','0')":"localStorage.removeItem('s13.presoft')"};window.__lf=[];window.__fn=0;window.__t0=Date.now();(function f(){const t=performance.now();if(window.__lt){const d=t-__lt;__fn++;if(d>50)__lf.push([Date.now()-__t0,Math.round(d)])}window.__lt=t;requestAnimationFrame(f)})();1`);
 // wait for A to ask (Sign13.join.ahead) or force it after 20 s
 let url=null;for(let i=0;i<200&&!url;i++){await sleep(250);url=await b.e(`(window.__msgs||[]).map(m=>m.preload).filter(Boolean)[0]||null`)}
 if(!url){url=await b.e(`Sign13.join.ahead()&&Sign13.join.preloaded||null`);out.push('forced ahead')}
 if(!url)throw Error('no preload url');
 if(process.env.BFILE)url=url.replace(/The-13th-Sign-Opening\.html#/,process.env.BFILE+'#');const i=url.indexOf('#');const pu=url.slice(0,i)+'#pre=1&'+url.slice(i+1);
 out.push('B '+decodeURIComponent(pu.split('/').pop()).slice(0,90));
 const {targetId}=await b.c('Target.createTarget',{url:'about:blank'},undefined);const sid=(await b.c('Target.attachToTarget',{targetId,flatten:true},undefined)).sessionId;
 await b.c('Runtime.enable',{},sid);await b.c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false},sid);
 const eb=async x=>{const r=await b.c('Runtime.evaluate',{expression:x,returnByValue:true},sid);return r.result?.value};
 const tB=Date.now();await b.c('Page.navigate',{url:pu},sid);
 let st=null;for(let k=0;k<480;k++){await sleep(250);st=await eb(`JSON.stringify({p:window.S13PRE&&S13PRE.parked,r:window.ready})`).catch(()=>null);const o=st&&JSON.parse(st);if(o&&(o.p||typeof o.r==='string'))break}
 await sleep(500);
 if(process.env.SHOT){const r=await b.c('Page.captureScreenshot',{format:'png'},sid);(await import('node:fs')).writeFileSync(process.env.SHOT,Buffer.from(r.data,'base64'))}
 const Aj=JSON.parse(await b.e(`JSON.stringify({t0:__t0,n:__fn,secs:(Date.now()-__t0)/1000,long:__lf})`));
 const Bj=JSON.parse(await eb(`JSON.stringify({marks:S13PRE.marks,probe:S13PRE.probe||null,ready:window.ready,times:window.times||null})`));
 const t0=Aj.t0,mk={};for(const k in Bj.marks)mk[k]=(Bj.marks[k]-t0)/1000;
 out.push(`label=${label} fps=${fps} B: `+Object.entries(mk).sort((x,y)=>x[1]-y[1]).map(([k,v])=>k+' '+v.toFixed(2)+'s').join(' ')+' ready='+Bj.ready);
 const s0=mk.start??(tB-t0)/1000,pk=mk.parked??1e9;const w=Aj.long.filter(x=>x[0]/1000>=s0&&x[0]/1000<=pk+.2);
 out.push('  long frames (end s:ms): '+w.map(x=>(x[0]/1000).toFixed(2)+':'+x[1]).join(' '));
 out.push(`  while loading: ${w.length} over 50 ms, worst ${Math.max(0,...w.map(x=>x[1]))} ms; A ${(Aj.n/Aj.secs).toFixed(0)} fps whole run`);
 if(Bj.probe){out.push('  probe sums: '+Object.entries(Bj.probe.sum).sort((x,y)=>y[1][1]-x[1][1]).map(([k,v])=>k+':'+v[0]+'/'+v[1].toFixed(0)+'ms').join(' '));
  out.push('  probe slow: '+Bj.probe.t.map(x=>((x[1]-t0)/1000).toFixed(2)+':'+x[0]+':'+x[2]).join(' '))}
 if(Bj.times)out.push('  B times '+JSON.stringify(Bj.times));
 out.push('  logs '+b.logs.slice(0,5).join(' | '));
}catch(e){out.push('ERR '+e.message)}
finally{console.log(out.join('\n'));await b.e(`localStorage.removeItem('s13.prefps');localStorage.removeItem('s13.preprobe');localStorage.removeItem('s13.presoft');1`).catch(()=>0);await b.close()}
