// libra-sim.mjs <page>: Libra's own race test in the page (?test): LIBRA10.sim with pilot-race.js, both ways, clean and sloppy (README)
import {open,ROOT} from '../../../polish/tools/clipping/cdp.mjs';import {readFileSync} from 'node:fs';import path from 'node:path';
const page=process.argv[2]||'routes/libra/The-13th-Sign-Libra.html';const src=readFileSync(path.join(ROOT,'routes/libra/pilot-race.js'),'utf8');
const B=await open(page.replace('.html','.html?test'),{timeout:150000,extraWait:3000,w:640,h:360});
try{await B.e(src.replace(/^\s*function pilotRace/m,'window.pilotRace=function pilotRace')+';1');
 for(const [way,m,o] of [['hill',1.06,''],['harbor',1.06,''],['hill',1.2,'sloppy'],['harbor',1.2,'sloppy']])
  console.log(way,m,o,JSON.stringify(await B.e(`(()=>{try{return LIBRA10.sim(q=>pilotRace(q,'${way}',${m}${o?",{nob:1,lift:1}":''}))}catch(e){return 'ERR '+e.message}})()`)));
}finally{await B.close()}
