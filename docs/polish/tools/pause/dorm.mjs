// pause: the North Hall demo (dorm/): Esc pauses, time stops, Esc resumes. bash docs/polish/tools/slot.sh node docs/polish/tools/pause/dorm.mjs
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {mkdirSync} from 'node:fs';
const OUT=ROOT+'/docs/polish/shots/pause';mkdirSync(OUT,{recursive:true});const B=await browser();const log=(k,v)=>console.log(JSON.stringify({k,v}));
try{
 await B.go(B.file('dorm/The-13th-Sign-North-Hall.html','m=friday&s=sneak'));log('ready',await B.ready(120000));await sleep(1500);
 const st='JSON.stringify({state:typeof state!=="undefined"?state:null,clock:typeof clock!=="undefined"?+clock.toFixed(2):null,pn:Math.round(performance.now()),on:Pause13.on,frozen:Pause13.frozen,busy:!!(window.Sign13&&Sign13.busy),hint:(document.getElementById("keys")||{}).textContent})';
 log('start',JSON.parse(await B.e(st)));
 for(let i=0;i<20;i++){if(await B.e('typeof state!=="undefined"&&state==="play"&&!(window.Sign13&&(Sign13.busy||Sign13.dialogue.active||Sign13.cutscene.active))').catch(()=>false))break;await B.key('Enter','Enter');await sleep(700)}
 log('play',JSON.parse(await B.e(st)));await B.key('KeyW','w',600);await sleep(500);
 await B.key('Escape','Escape');await sleep(500);const a=JSON.parse(await B.e(st));await sleep(1500);const b=JSON.parse(await B.e(st));
 log('paused',{on:a.on,frozen:a.frozen,clockStill:a.clock===b.clock,timeStill:a.pn===b.pn,hint:a.hint});
 await B.shot(OUT+'/dorm.jpg');
 await B.key('Escape','Escape');await sleep(800);const c=JSON.parse(await B.e(st));await sleep(1200);const d=JSON.parse(await B.e(st));
 log('resumed',{on:c.on,timeMoves:d.pn>c.pn,clockMoves:d.clock!==c.clock});
 log('items',await B.e('Pause13.open();const x=[...document.querySelectorAll("#p13 .i")].map(n=>n.textContent);Pause13.close();x'));
 log('logs',[...new Set(B.logs)].slice(0,6));
}finally{await B.close()}
