// pause: each given page reaches window.ready at its story step with no errors, carries Pause13 and all three days' steps.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/pause/ready.mjs <page>:<mission>:<step> ...
import {browser,sleep} from '../transitions/cdp.mjs';
const B=await browser();
try{for(const a of process.argv.slice(2)){const [p,m,s]=a.split(':');await B.go('about:blank');await sleep(300);B.logs.length=0;
 await B.go(B.file(p,'from=story&m='+m+'&s='+s));const t=await B.ready(120000);await sleep(2500);
 const v=await B.e('JSON.stringify({p13:!!window.Pause13,days:Object.keys((window.Sign13Data||{}).missions||{}),jump:!!(window.Sign13&&Sign13.mission.jump)})').catch(x=>String(x));
 console.log(p.split('/').pop().padEnd(40),s.padEnd(16),'ready',t,v,B.logs.length?'LOGS '+[...new Set(B.logs)].slice(0,3).join(' | '):'')}}
finally{await B.close()}
