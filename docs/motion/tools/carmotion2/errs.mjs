// errs.mjs <page#hash>: open it, wait, print the page's console errors and window.ready
import {open,sleep} from '../../../polish/tools/clipping/cdp.mjs';
const B=await open(process.argv[2],{timeout:90000,extraWait:4000,w:640,h:360}).catch(e=>{console.log('open failed',e.message);process.exit(0)});
try{await sleep(3000);console.log('ready',await B.e('window.ready'),'ph',await B.e('typeof W==="object"?W.ph:null'));console.log((B.logs||[]).slice(-15).join('\n').slice(0,3000))}finally{await B.close()}
