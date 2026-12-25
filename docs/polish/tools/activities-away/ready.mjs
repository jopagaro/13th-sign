// activities-away: the pages this agent packed reach window.ready with no errors (transitions' cdp.mjs)
import {browser,sleep} from '../transitions/cdp.mjs';
const P=[['altair-one/The-13th-Sign-Altair-One.html','alone&m=friday&s=altair-street'],['altair-street/The-13th-Sign-Altair-Street.html',''],['siberia/The-13th-Sign-Siberia.html','alone&m=friday&s=siberia'],
 ['routes/aries/The-13th-Sign-Aries.html','alone&m=friday&s=aries'],['routes/leo/The-13th-Sign-Leo.html','alone&m=saturday&s=leo-after'],['altair-one/The-13th-Sign-Altair-One.html','alone&m=friday&s=altair-street&valetRamp=1'],['routes/cancer/The-13th-Sign-Cancer.html','alone&m=saturday&s=coast-road'],['routes/taurus/The-13th-Sign-Taurus.html','alone&m=saturday&s=vineyard-road'],
 ['routes/aquarius/The-13th-Sign-Aquarius.html','alone&m=sunday&s=garage'],['elysium/The-13th-Sign-Elysium.html','alone&m=sunday&s=elysium'],['routes/sagittarius/The-13th-Sign-Sagittarius.html','alone&m=saturday&s=cake']];
const B=await browser();
try{for(const [p,h] of P){await B.go('about:blank');await sleep(300);B.logs.length=0;await B.go(B.file(p,h));const t=await B.ready(90000);await sleep(2500);
 console.log(p.split('/').pop().padEnd(42),'ready',t,B.logs.length?'LOGS '+[...new Set(B.logs)].slice(0,3).join(' | '):'clean')}}
finally{await B.close()}
