// transitions (FR fork): FR8's walk out of Siberia on Going Home, photographed every STEP seconds until the kit's fly-by is under way.
// node seq.mjs <page> <out prefix> [step s] [max s]
import {browser,sleep} from '../cdp.mjs';
const [page,out,step='1.2',max='30']=process.argv.slice(2);const B=await browser();
try{await B.go(B.file(page,'alone&m=friday&s=race-home'));const rd=await B.ready(120000);console.log('ready',rd);if(rd<0){console.log(B.logs.slice(0,4).join('\n'));process.exitCode=1}else{
 const t0=Date.now();let i=0,done=0;
 while((Date.now()-t0)/1000<+max){const st=await B.e(`JSON.stringify({st:WO.state,t:+WO.t.toFixed(2),ph:phase,clock:+clock.toFixed(2),e:W.eli&&[+W.eli.s.toFixed(2),+W.eli.x.toFixed(2),+W.eli.a.toFixed(2),W.eli.go?1:0],door:+WO.open.toFixed(2),car:+RDOOR.L.toFixed(2),err:WO.err||0})`).catch(e=>'ERR '+e);
  console.log(((Date.now()-t0)/1000).toFixed(1),st);await B.shot(`${out}-${String(i++).padStart(2,'0')}.jpg`,80);
  if(/"ph":"play"/.test(st)&&++done>3)break;await sleep(+step*1000)}
 console.log(B.logs.slice(0,8).join('\n'))}}finally{await B.close()}
