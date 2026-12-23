// open a page, print errors and an expression. node probe.mjs <page#hash> [expr]
import {open} from './cdp.mjs';
const B=await open(process.argv[2],{extraWait:4000,timeout:90000});
try{console.log('READY',await B.e('window.ready'));if(process.argv[3])console.log('VAL',JSON.stringify(await B.e(process.argv[3]).catch(e=>'ERR '+e.message)))}catch(e){console.log('ERR',e.message)}
console.log(B.logs.filter(l=>/EXC|rror|ncaught/i.test(l)).slice(0,8).join('\n'));await B.close();
