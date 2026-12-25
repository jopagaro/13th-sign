// node light-r2-plan.mjs [chain] → plan JSON: the lighthouse errand with dense shots at the gate (out of the car) and at the keeper's door (in and out)
import {execSync} from 'node:child_process';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const P=JSON.parse(execSync('node '+JSON.stringify(path.join(HERE,'light-plan.mjs'))).toString());
const S=P.steps,q=(tag,ms)=>[`[W.ph,LH13.t.toFixed(2),W.eli.hide|0,LH13.CYP.length,(LH13.cf2??1).toFixed(2),W.lastCam&&W.lastCam.pos.map(v=>v.toFixed(1)).join('/')]+''`,tag,ms];
const out=[...S.slice(0,4),[S[4][0].replace('(async()=>{','(async()=>{clearInterval(window.__pil);').replace('return [r.s|0','action={brake:1};return [r.s|0'),S[4][1],S[4][2]]];
// out of the car at the gate: the park, then the camera's swing to behind him (2.4 s)
out.push([S[5][0].replace("await T.sleep(1500);","").replace('(async()=>{','(async()=>{action={};'),'5-foot-a',150]);for(let i=0;i<8;i++)out.push(q('5-foot-'+i,300));
// to the door and the climb: shots through the walk-in and the camera's swing
out.push([S[6][0].replace("await T.sleep(4200);",""),'6-climb-a',100]);for(let i=0;i<12;i++)out.push(q('6-climb-'+i,650));
out.push(...S.slice(7,10));
// down: the walk-out at the door
out.push([`(async()=>{await T.wait(()=>W.ph==='lh-gallery',5000);const f=W.act;f();await T.sleep(200);return W.ph})()`,'10-down-a',100]);for(let i=0;i<16;i++)out.push(q('10-down-'+i,650));
out.push([S[10][0].replace("await T.wait(()=>W.ph==='lh-gallery',5000);const f=W.act;f();await T.wait(()=>W.ph==='lh-foot',15000);","await T.wait(()=>W.ph==='lh-foot',15000);"),'10-back',1500]);
out.push(...S.slice(11,14));
console.log(JSON.stringify({...P,steps:out}));
