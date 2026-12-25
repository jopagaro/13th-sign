// transitions (SU1/SA3/SA5 fork): A's real last picture (the held picture A stores in sessionStorage s13.held) and B's first picture (at release,
// the held picture hidden), headless Chrome. node cap.mjs <A page> <m> <A step> <out prefix> [end JS, run every 2 s until A hands over] [max s=240]
import {browser,sleep} from '../cdp.mjs';import {writeFileSync} from 'node:fs';
const [A,m,step,out,endJS='',maxS='240']=process.argv.slice(2);
// A's sessionStorage write of s13.held is copied into window.name, which survives the navigation to B
const B=await browser({pre:`(function(){const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='s13.held')try{window.name='S13HELD:'+v}catch(e){}return set.apply(this,arguments)}})()`});
try{
 await B.go(B.file(A,'alone&m='+m+'&s='+step));const ra=await B.ready(120000);console.log('A ready',ra);await sleep(1500);
 const page0=A.split('/').pop();let held=null,t0=Date.now(),lastEnd=0,lastOut=null;
 while(Date.now()-t0<maxS*1000){
  const v=await B.e(`JSON.stringify({p:location.pathname.split('/').pop(),h:sessionStorage.getItem('s13.held'),st:window.Sign13&&Sign13.mission.step()&&Sign13.mission.step().id})`).catch(()=>null);
  if(v){const o=JSON.parse(v);if(o.h&&!held){held=JSON.parse(o.h);console.log('held at',(Date.now()-t0)/1000,'s, step',o.st)}if(o.p!==decodeURIComponent(page0)&&o.p!==page0){console.log('now on',o.p,'after',(Date.now()-t0)/1000,'s');break}}
  if(endJS&&!held&&Date.now()-lastEnd>(+process.env.EVERY||2000)){lastEnd=Date.now();const o=await B.e(endJS).catch(x=>'end err '+String(x).slice(0,160));if(o&&o!==lastOut){console.log(((Date.now()-t0)/1000).toFixed(0)+'s',o);lastOut=o}}
  await sleep(120)}
 if(!held){const n=await B.e('window.name').catch(()=>'');if(n&&n.startsWith('S13HELD:'))held=JSON.parse(n.slice(8))}
 if(held&&held.img){writeFileSync(out+'-A.jpg',Buffer.from(held.img.split(',')[1],'base64'));console.log('wrote',out+'-A.jpg')}else console.log('NO HELD PICTURE');
 const t1=Date.now();let rel=0;
 while(Date.now()-t1<120000){if(process.env.BJS)await B.e(process.env.BJS).catch(()=>0);const r=await B.e(`window.Sign13&&Sign13.join&&Sign13.join.released===true`).catch(()=>0);if(r){rel=1;break}await sleep(60)}
 await B.e(`(function(){const h=document.getElementById('s13-held');if(h)h.style.display='none';return 1})()`).catch(()=>0);
 await B.shot(out+'-B.jpg');console.log('B released',rel,(Date.now()-t1)/1000,'s; wrote',out+'-B.jpg');
 await sleep(1500);await B.shot(out+'-B2.jpg');
 console.log(B.logs.slice(0,4).join('\n'));
}finally{await B.close()}
