// transitions (FR fork): evaluate JS on a page after ready. node probe.mjs <page> <hash> <js> [shot.jpg]
import {browser,sleep} from '../cdp.mjs';
const [page,hash,js,shot]=process.argv.slice(2);const B=await browser();
try{await B.go(B.file(page,hash));console.log('ready',await B.ready(120000));await sleep(+process.env.WAIT||1500);
 console.log(await B.e(js).catch(x=>'ERR '+x));if(shot)await B.shot(shot);console.log(B.logs.slice(0,5).join('\n'))}finally{await B.close()}
