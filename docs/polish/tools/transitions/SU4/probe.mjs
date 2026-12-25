// transitions (SU4): Capricorn's view phase just before the hand-over: a screenshot and the bars
import {browser,sleep} from '../cdp.mjs';
const out=process.argv[2];const B=await browser();try{await B.go(B.file('routes/capricorn/The-13th-Sign-Capricorn.html','alone&m=sunday&s=capricorn-after'));await B.ready();await sleep(2500);
await B.e(`(async()=>{for(let i=0;i<80&&Sign13.dialogue.active;i++){Sign13.input.inject('advance');await new Promise(r=>setTimeout(r,60))}
 for(let i=0;i<100&&W.ph!=='walk';i++)await new Promise(r=>setTimeout(r,100));beat('drive');for(let i=0;i<100&&W.ph!=='drive';i++)await new Promise(r=>setTimeout(r,100));
 Sign13.goal=()=>{};Sign13.join.go=()=>Promise.resolve();r.s=HAND-60;r.x=1.7;r.yaw=0;r.v=18;return 1})()`);
for(let i=0;i<200;i++){await sleep(100);const v=await B.e(`W.ph==='view'?W.vt:-1`);if(v>4.8)break}
console.log(await B.e(`JSON.stringify({vt:W.vt,bars:W.bars,ph:W.ph})`));await B.shot(out);
}finally{await B.close()}
