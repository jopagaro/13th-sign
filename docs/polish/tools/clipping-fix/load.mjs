// node load.mjs page... : opens each page (?test), walks forward 2.5 s, prints console errors and the player's position
import {open,sleep} from '../clipping/cdp.mjs';
for(const p of process.argv.slice(2)){let B;try{B=await open(p,{timeout:90000});const a=await B.e('JSON.stringify(window.demo&&demo.pos&&demo.pos())').catch(e=>'ERR '+e.message);
 await B.key('KeyW','keyDown');await sleep(2500);await B.key('KeyW','keyUp');await sleep(300);const b=await B.e('JSON.stringify(window.demo&&demo.pos&&demo.pos())').catch(e=>'ERR '+e.message);
 const errs=B.logs.filter(l=>/error|exception|undefined|not a function|TypeError|ReferenceError/i.test(JSON.stringify(l)));console.log(p,'\n  pos',a,'->',b,'\n  logs',JSON.stringify(errs).slice(0,600))}catch(e){console.log(p,'FAILED',e.message)}if(B)await B.close()}
