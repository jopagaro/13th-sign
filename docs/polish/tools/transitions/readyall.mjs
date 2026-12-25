// transitions: every story page reaches window.ready with no errors, opened at its first step (#alone), headless Chrome.
import {browser,sleep,ROOT} from './cdp.mjs';import {readFileSync} from 'node:fs';
const J=JSON.parse(readFileSync(ROOT+'/docs/polish/tools/transitions/joins.json','utf8'));const seen=new Map;
for(const j of J){if(!seen.has(j.b))seen.set(j.b,[j.m,j.next,j.last]);if(!seen.has(j.a))seen.set(j.a,[j.m,j.last])}
const B=await browser();
try{for(const [p,[m,s,from]] of seen){await B.go('about:blank');await sleep(300);B.logs.length=0;
 await B.go(B.file(p,'alone&m='+m+'&s='+s+(from?'&j='+from:'')));const t=await B.ready(90000);await sleep(1500);
 const rel=await B.e('JSON.stringify({rel:Sign13.join.released,held:!!document.getElementById("s13-held")})').catch(x=>String(x));
 console.log(p.split('/').pop().padEnd(40),s.padEnd(18),from?'(joined)':'        ','ready',t,rel,B.logs.length?'LOGS '+[...new Set(B.logs)].slice(0,3).join(' | '):'')}}
finally{await B.close()}
