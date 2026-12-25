// race-difficulty: Libra's race (its own split race, steps.js LIBRA10.sim) both ways, with its route pilot (pilot-race.js) and with the same
// pilot driving the car as it goes (its table with raceStep's steer-in hold, as goodpilot.js). node libra.mjs '[K10 overrides...]' [m]
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {readFileSync} from 'node:fs';
const sets=JSON.parse(process.argv[2]||'[{}]'),m=+(process.argv[3]||1.12);
const B=await browser();
try{await B.go(B.file('routes/libra/'+(process.env.PAGE||'The-13th-Sign-Libra.html')+'?test','alone&m=saturday&s=libra-race'));console.log('ready',await B.ready(180000));await sleep(3000);
 await B.e(readFileSync(ROOT+'/routes/libra/pilot-race.js','utf8')+`;window.__vR=vtabR;window.vtabH=function(m){const T=[];const end=roadStart+track.length-6;for(let s=roadStart;s<end;s+=2){let c=Math.abs((heading(s+8)-heading(s-3))/11),H=1-.42*sm(.002,.012,c),v=10;while(v<60&&Math.sin(Math.max(.02,.245-c*v*.19*H))*Math.min(34,v*.945)>.108*c*v*v*m*H)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=Math.min(T[i],Math.sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T};1`);
 for(const k of sets){await B.e(`Object.assign(LIBRA10.K10,${JSON.stringify(k)});1`);
  for(const good of [0,1])for(const way of ['hill','harbor']){
   const j=JSON.parse(await B.e(`JSON.stringify((()=>{VMR=null;vtabR=${good?'vtabH':'__vR'};const o=LIBRA10.sim(q=>pilotRace(q,'${way}',${m}));delete o.L;return o})())`));
   console.log(JSON.stringify(k),good?'good ':'route',way,'took',j.way,'won',j.won,'t',j.t,'her',+(j.t-j.delta).toFixed(2),'margin s',+((j.won?1:-1)*j.delta).toFixed(2),'gap m',j.gap,'walls',j.walls)}}
 const errs=B.logs.filter(l=>/EXC|ERR/.test(l));if(errs.length)console.log('PAGE ERRORS',errs.slice(0,4).join('\n'));
}finally{await B.close()}
