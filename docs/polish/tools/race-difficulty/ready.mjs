// race-difficulty: pages to window.ready in headless Chrome, with their errors. node ready.mjs <page rel> ...
import {browser,sleep} from '../transitions/cdp.mjs';
const B=await browser();
try{for(const p of process.argv.slice(2)){const n=B.logs.length;await B.go(B.file(p));const t=await B.ready(180000);await sleep(2500);
 const e=B.logs.slice(n).filter(l=>/EXC|ERR/.test(l));console.log(p,'ready',t,e.length?'ERRORS '+e.slice(0,3).join(' | '):'no errors')}}
finally{await B.close()}
