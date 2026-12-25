// pause: check on a page with no Sign13 (a standalone demo). bash docs/polish/tools/slot.sh node docs/polish/tools/pause/plain.mjs <page> <shotname>
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {mkdirSync} from 'node:fs';
const [page,name='plain']=process.argv.slice(2);const OUT=ROOT+'/docs/polish/shots/pause';mkdirSync(OUT,{recursive:true});
const B=await browser();const log=(k,v)=>console.log(JSON.stringify({k,v}));
try{
 await B.go(B.file(page));log('ready',await B.ready(120000));await sleep(2000);
 const probe='JSON.stringify({on:Pause13.on,frozen:Pause13.frozen,pn:Math.round(performance.now()),hint:(document.getElementById("keys")||{}).textContent||"",items:[...document.querySelectorAll("#p13.on .i")].map(n=>n.textContent)})';
 await B.key('Escape','Escape');await sleep(500);const a=JSON.parse(await B.e(probe));await sleep(1500);const b=JSON.parse(await B.e(probe));
 log('paused',{on:a.on,frozen:a.frozen,timeStill:a.pn===b.pn,hint:a.hint,items:a.items});await B.shot(OUT+'/'+name+'.jpg');
 await B.key('Escape','Escape');await sleep(600);const c=JSON.parse(await B.e(probe));await sleep(1000);const d=JSON.parse(await B.e(probe));log('resumed',{on:c.on,timeMoves:d.pn>c.pn});
 await B.e('Pause13.open()');await sleep(300);
 await B.e('[...document.querySelectorAll("#p13 .i")].find(n=>/Quit/i.test(n.textContent)).click()');await sleep(300);
 await B.e('[...document.querySelectorAll("#p13 .i")].find(n=>/^Quit|Go/i.test(n.textContent)).click()');await sleep(2500);
 log('quit',await B.e('location.pathname.split("/").slice(-2).join("/")'));
 log('logs',[...new Set(B.logs)].slice(0,6));
}finally{await B.close()}
