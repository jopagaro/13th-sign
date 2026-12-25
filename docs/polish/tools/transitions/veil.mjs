// transitions: does racekit's skip veil (WARP.veil) ever stay up? node veil.mjs <page rel> <hash>
import {browser,sleep} from './cdp.mjs';
const [page,hash]=process.argv.slice(2);const B=await browser();
try{
 await B.go(B.file(page,hash));const t=await B.ready();console.log('ready',t);
 for(let i=0;i<40;i++){console.log(await B.e(`JSON.stringify({t:${i}*.5,warp:typeof WARP==='object'?WARP.on:'-',veil:typeof WARP==='object'&&WARP.veil?WARP.veil.style.opacity:'none',clock:typeof clock==='number'?+clock.toFixed(2):'-',phase:typeof phase!=='undefined'?phase:'-',cut:typeof cutKind==='function'?cutKind():'-',hidden:document.hidden,vis:document.visibilityState})`).catch(x=>String(x).slice(0,200)));await sleep(500)}
 console.log(B.logs.slice(0,8).join('\n'));
}finally{await B.close()}
