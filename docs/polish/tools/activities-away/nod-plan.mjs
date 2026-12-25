// node nod-plan.mjs → plan JSON: Siberia at 3:15 (going-home) with the last record up in time; the tape-deck nod fires once, about 4 s in
const plan={w:1280,h:720,pre:`(()=>{Sign13.flag('err.record','done');Sign13.flag('siberia.water.free',1);window.__awayTapeNod.t0=null;window.__awayTapeNod.done=0;return Sign13.mission.step().id})()`,
 steps:[["(async()=>{for(let i=0;i<60&&!__awayTapeNod.done;i++)await new Promise(r=>setTimeout(r,250));return JSON.stringify({done:__awayTapeNod.done,flag:Sign13.flag('siberia.record.nod'),open:Sound13.music.state().openness,live:!!Sound13.dialogueInput})})()",'nod',1500]],
 post:`JSON.stringify({flag:Sign13.flag('siberia.record.nod')})`};
console.log(JSON.stringify(plan));
