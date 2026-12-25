import {browser,sleep} from './cdp.mjs';
const B=await browser();
try{for(const [p,h] of [['routes/going-home/The-13th-Sign-Going-Home.html','alone&m=friday&s=race-home'],['routes/virgo/The-13th-Sign-Virgo.html','alone&m=saturday&s=virgo'],['routes/pisces/The-13th-Sign-Pisces.html','alone&m=sunday&s=long-way-home']]){
 await B.go('about:blank');await sleep(300);await B.go(B.file(p,h));const t=await B.ready(60000);await sleep(800);
 console.log(p.split('/')[1],t,await B.e(`JSON.stringify({veilFn:veil.toString().slice(0,22),op:typeof WARP==='object'&&WARP.veil?WARP.veil.style.opacity:'none'})`).catch(x=>String(x).slice(0,100)));B.logs.length=0}
}finally{await B.close()}
