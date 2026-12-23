// Libra tests: the drive (pilot.js) and the race to Orpheus (pilot-race.js, LIBRA10.sim). node test.mjs [drive|race|all]
import {open,ROOT} from './cdp.mjs';import {readFileSync} from 'node:fs';
const what=process.argv[2]||'all';
const P='routes/libra/The-13th-Sign-Libra.html?test';
if(what==='drive'||what==='all'){
 const B=await open(P+'#alone&m=saturday&s=libra-road',{extraWait:3000,timeout:120000});
 try{
  await B.e(readFileSync(ROOT+'/routes/libra/pilot.js','utf8')+';1');
  const out=await B.e(`(()=>{const S=fresh();let walls=0,was=0,t=0,wl=[];for(let j=0;j<120*600&&S.s<A.kerb-50;j++){const a=pilot(S);raceStep(S,1/120,a);const w=Math.abs(S.x)>ROUTE.half(S.s)-.05;if(w&&!was){walls++;wl.push(S.s|0)}was=w;t+=1/120}
   return JSON.stringify({s:+S.s.toFixed(1),x:+S.x.toFixed(2),kerb:A.kerb,t:+t.toFixed(1),walls,wl:wl.slice(0,20),dmg:S.damage})})()`);
  console.log('DRIVE',out);
 }catch(e){console.log('DRIVE ERR',e.message)}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5).join('\n'));await B.close()}
if(what==='race'||what==='all'){
 const B=await open(P+'#alone&m=saturday&s=libra-race',{extraWait:3000,timeout:120000});
 try{
  await B.e(readFileSync(ROOT+'/routes/libra/pilot-race.js','utf8')+';1');
  for(const [way,m,o] of [['hill',1.06,{}],['harbor',1.06,{}],['hill',1.2,{nob:1,lift:1}],['harbor',1.2,{nob:1,lift:1}],['hill',1.0,{}],['harbor',1.0,{}]]){
   const r=await B.e(`JSON.stringify((()=>{const o=LIBRA10.sim(q=>pilotRace(q,'${way}',${m},${JSON.stringify(o)}));delete o.L;return o})())`);
   console.log('RACE',way,m,JSON.stringify(o),r)}
  console.log('MARKS',await B.e(`JSON.stringify({fork:RACE.M.fork,jB:RACE.M.jB,jH:RACE.M.jH,LB:RACE.LB.T.length,LH:RACE.LH.T.length,finB:LIBRA10.D10?0:0})`));
 }catch(e){console.log('RACE ERR',e.message)}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5).join('\n'));await B.close()}
