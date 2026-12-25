// transitions (SU4/SA10 fork): A's real last frame (the held picture it hands over) and B's first frame (at release), in headless Chrome.
// node match.mjs <ID> <out prefix>   (run through docs/polish/tools/slot.sh). Per-join setup/tick JS below drives A to its own end quickly.
import {browser,sleep,ROOT} from '../cdp.mjs';import {readFileSync,writeFileSync} from 'node:fs';
const [id,out]=process.argv.slice(2);
const J=JSON.parse(readFileSync(ROOT+'/docs/polish/tools/transitions/joins.json','utf8')).find(j=>j.id===id);
const DRIVE={
 // Capricorn: at the top; skip the talk, into the car and to the last straight; the page's own view phase hands over
 SU4:{setup:`(async()=>{for(let i=0;i<80&&Sign13.dialogue.active;i++){Sign13.input.inject('advance');await new Promise(r=>setTimeout(r,60))}
   for(let i=0;i<100&&W.ph!=='walk';i++)await new Promise(r=>setTimeout(r,100));beat('drive');
   for(let i=0;i<100&&W.ph!=='drive';i++)await new Promise(r=>setTimeout(r,100));W.talking=false;r.s=HAND-120;r.x=1.7;r.yaw=0;r.v=18;return W.ph})()`,
   tick:`(W.ph==='drive'?(r.x=1.7,r.yaw=0,r.v=Math.max(r.v,18)):0,W.ph+' '+Math.round(r.s))`},
 // Scorpio: the race from the grid; skip the fly-by, then near the line and over it; the kit's finish and the hand-off are its own
 SA10:{setup:`(async()=>{for(let i=0;i<200&&!(W.ph==='race'&&clock>=21);i++){if(clock<RT.t0&&typeof skipCut==='function')skipCut();await new Promise(r=>setTimeout(r,100))}
   r.s=finish-60;r.x=0;r.v=25;return W.ph+' '+clock})()`,
   tick:`(r.end?0:(r.v=Math.max(r.v,22),r.x*=.9),(W.ph||'')+' end '+(r.end||0).toFixed(2))`},
};
const D=DRIVE[id];
const B=await browser({pre:`try{const v=sessionStorage.getItem('s13.held');if(v)sessionStorage.setItem('tr.held',v)}catch(e){}`});
try{
 await B.go(B.file(J.a,'alone&m='+J.m+'&s='+J.last));console.log('A ready',await B.ready(120000));await sleep(2500);
 console.log('setup',await B.e(D.setup).catch(e=>'ERR '+e));
 const bName=J.b.split('/').pop();let inB=false;
 for(let i=0;i<900;i++){await sleep(250);const p=await B.e('location.pathname.split("/").pop()').catch(()=>null);
  if(p===bName){inB=true;break}
  const t=await B.e(D.tick).catch(e=>'ERR '+String(e).slice(0,80));if(i%8===0)console.log('A',t)}
 if(!inB)throw Error('A never handed over');
 for(let i=0;i<600;i++){await sleep(100);const v=await B.e('!!(window.Sign13&&Sign13.join&&Sign13.join.released)').catch(()=>false);if(v)break}
 await B.e(`(document.getElementById('s13-held')||{style:{}}).style.display='none';1`).catch(()=>0);await sleep(30);await B.shot(out+'-B-first.jpg');
 await sleep(1500);await B.shot(out+'-B-1s5.jpg');
 const h=await B.e(`sessionStorage.getItem('tr.held')`);const d=h&&JSON.parse(h);
 if(d&&d.img){writeFileSync(out+'-A-last.'+(d.img.startsWith('data:image/png')?'png':'jpg'),Buffer.from(d.img.split(',')[1],'base64'));console.log('held picture saved',d.look||'')}else console.log('no held picture');
 console.log('B state',await B.e(`JSON.stringify({step:Sign13.mission.step().id,ready:window.ready})`).catch(e=>String(e)));
 console.log('logs',B.logs.slice(0,5).join(' | '));
}finally{await B.close()}
