// libra-build: evaluate expressions in a page once it is ready. node ev.mjs <page> '<js>' ['<js>' ...]
import {open} from '../libra/cdp.mjs';
const [page,...xs]=process.argv.slice(2);const B=await open(page,{timeout:240000,extraWait:500});
for(const x of xs)console.log(await B.e(x).catch(e=>'ERR '+e.message));
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,10).join('\n'));await B.close();
