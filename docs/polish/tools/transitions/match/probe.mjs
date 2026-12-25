// transitions fork: open a page at a step and print an expression every few seconds (and optionally run a JS each time). node probe.mjs <page> <m> <step> <expr> [secs=120] [every=5] [js]
import {browser,sleep} from '../cdp.mjs';
const [P,m,step,expr,secs='120',every='5',js='']=process.argv.slice(2);
const B=await browser();
try{await B.go(B.file(P,'alone&m='+m+'&s='+step));console.log('ready',await B.ready(120000));const t0=Date.now();
 while(Date.now()-t0<secs*1000){if(js)await B.e(js).catch(x=>console.log('js err',String(x).slice(0,150)));console.log(((Date.now()-t0)/1000).toFixed(0),await B.e(expr).catch(x=>'ERR '+String(x).slice(0,200)));
  if(process.env.SHOT)await B.shot(process.env.SHOT+'-'+((Date.now()-t0)/1000).toFixed(0)+'.jpg');await sleep(every*1000)}
 console.log(B.logs.slice(0,5).join('\n'))}finally{await B.close()}
