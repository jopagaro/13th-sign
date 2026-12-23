// Libra race tuning: one page, many sims. node tune.mjs '[{"hill":.75,"harbor":.855}]' [combos]
import {open,ROOT} from './cdp.mjs';import {readFileSync} from 'node:fs';
const sets=JSON.parse(process.argv[2]||'[{}]');
const combos=JSON.parse(process.argv[3]||'[["hill",1.06,{}],["harbor",1.06,{}],["hill",1.2,{"nob":1,"lift":1}],["harbor",1.2,{"nob":1,"lift":1}]]');
const B=await open('routes/libra/The-13th-Sign-Libra.html?test#alone&m=saturday&s=libra-race',{extraWait:3000,timeout:150000});
try{await B.e(readFileSync(ROOT+'/routes/libra/pilot-race.js','utf8')+';1');
 for(const k of sets){await B.e(`Object.assign(LIBRA10.K10,${JSON.stringify(k)});1`);
  for(const [way,m,o] of combos){const r=await B.e(`JSON.stringify((()=>{const o=LIBRA10.sim(q=>pilotRace(q,'${way}',${m},${JSON.stringify(o)}));delete o.L;o.fkx=o.fk&&o.fk.x;return o})())`);
   const j=JSON.parse(r);console.log('K',JSON.stringify(k),way,m,JSON.stringify(o),'way',j.way,'her',j.her,'won',j.won,'t',j.t,'her_t',+(j.t-j.delta).toFixed(2),'gap',j.gap,'walls',j.walls,'fk',JSON.stringify(j.fk),JSON.stringify(j.wl))}}
}catch(e){console.log('ERR',e.message)}
if(process.argv[4])console.log('INFO',await B.e(process.argv[4]).catch(x=>String(x)));
console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5).join('\n'));await B.close();
