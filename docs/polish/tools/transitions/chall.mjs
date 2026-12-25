// transitions: every join in headless Chrome (the browser build's hand-off: held picture while the next page loads). node chall.mjs [ids]
// A opens at its last step (#alone), its step is ended by hand; the wait is from that moment to B letting its held picture go.
import {browser,sleep,ROOT} from './cdp.mjs';import {readFileSync,appendFileSync,writeFileSync} from 'node:fs';
const J=JSON.parse(readFileSync(ROOT+'/docs/polish/tools/transitions/joins.json','utf8'));const only=(process.argv[2]||'').split(',').filter(Boolean);
const OUT=ROOT+'/docs/polish/tools/transitions/chrome'+(process.env.NATURAL?'-natural':'')+'.txt';if(!only.length)writeFileSync(OUT,'');
const B=await browser();
try{for(const j of J){if(only.length&&!only.includes(j.id))continue;
 await B.go('about:blank');await sleep(400);B.logs.length=0;
 await B.go(B.file(j.a,'alone&m='+j.m+'&s='+j.last));const ra=await B.ready(90000);await sleep(2500);
 const t0=Date.now();await B.e(process.env.NATURAL?`1`:`sessionStorage.setItem('tr.t0','1');Sign13.goal();Sign13.mission.complete(undefined,{force:true});1`).catch(x=>console.log('end err',String(x).slice(0,120)));
 let nav=0,readyB=0,gone=0;
 for(let i=0;i<(process.env.NATURAL?1200:600);i++){await sleep(100);const v=await B.e(`JSON.stringify({p:location.pathname.split('/').pop(),r:window.ready===true,g:!!(window.S13HELD&&S13HELD.gone),h:!!window.S13HELD,pic:!!(window.S13HELD&&S13HELD.picture)})`).catch(()=>null);if(!v)continue;const o=JSON.parse(v);
  if(!nav&&o.p===j.b.split('/').pop()){nav=Date.now()-t0;console.log(j.id,'B loading, picture held:',o.pic)}if(nav&&o.r&&!readyB)readyB=Date.now()-t0;if(nav&&o.g){gone=Date.now()-t0;break}}
 const line=`${j.id} ${j.a.split('/').pop()} -> ${j.b.split('/').pop()} Aready ${ra}s nav ${nav/1000}s Bready ${readyB/1000}s shown ${gone/1000}s ${B.logs.length?'LOGS '+[...new Set(B.logs)].slice(0,2).join(' / '):''}`;
 console.log(line);appendFileSync(OUT,line+'\n')}}finally{await B.close()}
