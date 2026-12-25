import {browser,sleep} from './cdp.mjs';
const [page,hash]=process.argv.slice(2);
const pre=`(()=>{const a=Node.prototype.appendChild;window.__vs=[];Node.prototype.appendChild=function(n){try{if(n&&n.style&&/rgb\\(2, 2, 4\\)|020204/.test(n.style.cssText)){window.__vs.push(new Error().stack);new MutationObserver(()=>window.__vs.push('op '+n.style.opacity+' '+(typeof WARP==='object'?WARP.on:'')+' '+new Error().stack.split('\\n').slice(1,6).join('|'))).observe(n,{attributes:true})}}catch(e){}return a.call(this,n)}})()`;
const B=await browser({pre});
try{ await B.go(B.file(page,hash));await B.ready();await sleep(1500);console.log((await B.e('JSON.stringify(window.__vs)')).replace(/\\n/g,'\n'))}finally{await B.close()}
