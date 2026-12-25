import {browser,sleep} from './cdp.mjs';
const B=await browser();
try{await B.go(B.file('routes/pisces/The-13th-Sign-Pisces.html','alone&m=sunday&s=long-way-home'));console.log('ready',await B.ready());await sleep(3000);
 await B.shot(process.argv[2]);
 console.log(await B.e(`(async()=>{warpGo();const a=WARP.veil.style.opacity;await new Promise(r=>setTimeout(r,600));return JSON.stringify({during:a,after:WARP.veil.style.opacity,on:WARP.on})})()`));
 console.log(B.logs.join('\n'))}finally{await B.close()}
