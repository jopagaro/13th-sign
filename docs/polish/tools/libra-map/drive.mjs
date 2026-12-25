// libra-map: drive the Libra road with the page's own pilot in story mode, frames at marks
import {open,ROOT,sleep} from '/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/libra/cdp.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const OUT='/private/tmp/claude-501/s/722965113166/scratchpad/lm/drive/';mkdirSync(OUT,{recursive:true});
const marks=JSON.parse(process.argv[2]);
const B=await open('routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-road',{timeout:180000,extraWait:4000});
const st=()=>B.e(`JSON.stringify({ph:W.ph,s:+r.s.toFixed(1),x:+(r.x||0).toFixed(2),v:+(r.v||0).toFixed(1),clock:+clock.toFixed(1),t:+W.t.toFixed(1),sec:(document.querySelector('.s13-place,.place,#place')||{}).textContent||'',step:window.Sign13&&Sign13.mission.step()&&Sign13.mission.step().id})`).catch(e=>'ERR '+e.message);
console.log('start',await st());
await B.e(readFileSync(ROOT+'/routes/libra/pilot.js','utf8')+`;window.__rs=raceStep;raceStep=(q,h,a)=>__rs(q,h,(W.ph==='drive'&&W.t>2.3)?pilot(q):a);1`);
let i=0;const t0=Date.now();let walls=0,was=0,log=[];
while(Date.now()-t0<900000){
 const s=JSON.parse(await st().catch(()=>'{}')||'{}');
 if(!s.ph){await sleep(200);continue}
 if(Date.now()%5000<120)console.log(JSON.stringify(s));
 while(i<marks.length&&(s.s>=marks[i][0]||(marks[i][0]>9000&&s.ph===marks[i][2]))){const nm=marks[i][1];await B.shot(OUT+nm+'.png');log.push([nm,s]);console.log('shot',nm,JSON.stringify(s));i++}
 if(i>=marks.length)break;
 if(s.ph==='walk'||s.ph==='done')break;
 await sleep(60)}
// after parking: the door step, wait for the talk
for(let k=0;k<6;k++){await sleep(3000);await B.shot(OUT+'z-after-'+k+'.png');console.log('after',k,await st())}
writeFileSync(OUT+'log.json',JSON.stringify(log));
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,8).join('\n'));
await B.close();
