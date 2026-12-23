// motion-player audit helpers: open a page through ../../../polish/tools/clipping/cdp.mjs, freeze its frame loop, step it by fixed 1/30 s, shoot frames.
import {open,sleep,ROOT} from '../../../polish/tools/clipping/cdp.mjs';import {mkdirSync,writeFileSync} from 'node:fs';import path from 'node:path';
export {sleep,ROOT};
export async function start(page,o={}){const B=await open(page,{timeout:o.timeout||150000,extraWait:o.extraWait??6000,ready:o.ready});
 // the page's own rAF loop is caught and run by hand: __adv(n) runs n frames of 1/30 s
 await B.e(`(()=>{window.__q=[];window.__T=performance.now();window.requestAnimationFrame=cb=>{__q.push(cb);return 1};
  window.__adv=(n,ms=1000/30,each)=>{for(let i=0;i<n;i++){__T+=ms;const q=__q;__q=[];for(const cb of q)cb(__T);if(each)each(i)}return __q.length};
  for(const el of document.querySelectorAll('body *')){if(el.tagName==='CANVAS'||el.querySelector('canvas'))continue;el.style.visibility='hidden'}return 1})()`);
 await sleep(400);B.dir=null;
 B.out=d=>{B.dir=path.join(ROOT,'docs/motion/shots/player',d);mkdirSync(B.dir,{recursive:true})};
 B.frame=async name=>{const r=await B.c('Page.captureScreenshot',{format:'jpeg',quality:80});writeFileSync(path.join(B.dir,name+'.jpg'),Buffer.from(r.data,'base64'))};
 return B}
