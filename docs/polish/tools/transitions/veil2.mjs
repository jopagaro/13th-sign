import {browser,sleep} from './cdp.mjs';
const [page,hash]=process.argv.slice(2);const B=await browser();
try{
 await B.go(B.file(page,hash));let last='';const t0=Date.now();
 while(Date.now()-t0<12000){const v=await B.e(`typeof WARP==='object'?JSON.stringify({warp:WARP.on,veil:WARP.veil?WARP.veil.style.opacity:'none',clock:typeof clock==='number'?+clock.toFixed(1):'-',phase:typeof phase!=='undefined'?phase:'-',ready:window.ready===true}):'nokit'`).catch(x=>'err');if(v!==last){console.log(((Date.now()-t0)/1000).toFixed(2),v);last=v}await sleep(20)}
 console.log(B.logs.slice(0,8).join('\n'));
}finally{await B.close()}
