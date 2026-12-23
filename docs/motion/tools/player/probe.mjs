import {start} from './lib.mjs';
const [page,js]=[process.argv[2],process.argv[3]||'1'];
const B=await start(page);
try{console.log(JSON.stringify(await B.e(js)));B.out('probe');await B.e('__adv(2)');await B.frame(process.argv[4]||'probe');console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5))}catch(e){console.log('ERR',e.message,B.logs.slice(-5))}finally{await B.close()}
