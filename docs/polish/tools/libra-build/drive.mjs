// libra-build: the page's own pilot drives the drive to dinner in story mode (fast-forwarded to `ff` metres), frames at marks, then parks
// node drive.mjs <page> <outdir> <ff> '[[s,name],...]'   (s may be 'park','out','walk')
import {open,ROOT,sleep} from '../libra/cdp.mjs';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const [page,out,ffS,marksJ]=process.argv.slice(2);mkdirSync(out,{recursive:true});const ff=+ffS,marks=JSON.parse(marksJ);
const B=await open(page,{timeout:240000,extraWait:3000});
const st=()=>B.e(`JSON.stringify({ph:W.ph,s:+r.s.toFixed(1),x:+(r.x||0).toFixed(2),yaw:+(r.yaw||0).toFixed(3),v:+(r.v||0).toFixed(1),u:+(W.u||0).toFixed(2),slow:W.slow,t:+W.t.toFixed(1),clock:Sign13.time.label(),step:(Sign13.mission&&Sign13.mission.step&&(Sign13.mission.step()||{}).id),walls:window.__walls,off:(W.off||[]).length})`).catch(e=>'{"err":"'+e.message+'"}');
await B.e(readFileSync(ROOT+'/routes/libra/pilot.js','utf8')+`;window.__walls=[];window.__rs=raceStep;let __was=0;raceStep=(q,h,a)=>{const k=(W.ph==='drive'&&W.t>2.3)?pilot(q):a;__rs(q,h,k);if(W.ph==='drive'){const w=Math.abs(q.x)>RT.halfAt(q.s)-.06;if(w&&!__was)__walls.push(q.s|0);__was=w}};
 window.__ff=setInterval(()=>{if(W.ph==='drive'&&r.s<${ff})for(let i=0;i<10;i++)raceStep(r,1/120,action)},16);1`);
let i=0;const t0=Date.now();
while(Date.now()-t0<600000&&i<marks.length){const s=JSON.parse(await st());if(!s.ph){if(Date.now()-(globalThis.__lt||0)>4000){globalThis.__lt=Date.now();console.log(JSON.stringify(s))}await sleep(200);continue}
 const [m,nm]=marks[i];if(typeof m==='number'?s.s>=m&&s.ph==='drive':s.ph===m){await B.shot(out+'/'+nm+'.png');console.log('shot',nm,JSON.stringify(s));i++;continue}
 if(Date.now()-(globalThis.__lt||0)>4000){globalThis.__lt=Date.now();console.log(JSON.stringify(s))}await sleep(40)}
console.log('end',await st());if(process.env.LATE){for(const k of [2,5]){await sleep(k===2?2000:3000);await B.shot(out+'/late'+k+'.png');console.log('late',k,await st())}}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,10).join('\n'));
await B.close();
