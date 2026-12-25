// pause: headless check of the pause menu on one page. Run through slot.sh:
//   bash docs/polish/tools/slot.sh node docs/polish/tools/pause/esc.mjs <page from root> <mission> <step> [shotname] [--inject] [--jump=<mission>:<step>]
// --inject puts systems/pause13.js in by hand (for a page not yet packed with it). Prints JSON lines; screenshots to docs/polish/shots/pause/.
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {readFileSync,mkdirSync} from 'node:fs';
const [page,m,s,name='shot']=process.argv.slice(2).filter(a=>!a.startsWith('--'));const inject=process.argv.includes('--inject');
const jumpArg=(process.argv.find(a=>a.startsWith('--jump='))||'').slice(7);
const OUT=ROOT+'/docs/polish/shots/pause';mkdirSync(OUT,{recursive:true});
const B=await browser({pre:inject?readFileSync(ROOT+'/systems/pause13.js','utf8'):null});
const log=(k,v)=>console.log(JSON.stringify({k,v}));
try{
 await B.go(B.file(page,'m='+m+'&s='+s));log('ready',await B.ready(120000));
 // wait for free play: no card, cutscene, conversation or fade
 let free=false;for(let i=0;i<120&&!free;i++){await sleep(500);free=await B.e('!!window.Sign13&&!Sign13.busy&&!Sign13.cutscene.active&&!Sign13.dialogue.active&&!Sign13.transitioning&&!document.getElementById("s13-held")').catch(()=>false);
  if(!free&&i%6===5){await B.key('Escape','Escape');await sleep(300);if(await B.e('!!(window.Sign13&&Sign13.dialogue.active)').catch(()=>false))await B.key('KeyE','e')}}   // a reply choice keeps Esc: E picks   // skip whatever scene is on
 log('free',free);await sleep(800);
 const probe='JSON.stringify({on:Pause13.on,frozen:Pause13.frozen,clock:Sign13.time.get(),pn:Math.round(performance.now()),hint:(document.getElementById("keys")||{}).textContent||""})';
 log('before',JSON.parse(await B.e(probe)));
 await B.key('Escape','Escape');await sleep(500);const a=JSON.parse(await B.e(probe));await sleep(1500);const b=JSON.parse(await B.e(probe));
 log('paused',{on:a.on,frozen:a.frozen,clockStill:a.clock===b.clock,timeStill:a.pn===b.pn,hint:a.hint});
 await B.shot(OUT+'/'+name+'.jpg');
 await B.key('Escape','Escape');await sleep(800);const c=JSON.parse(await B.e(probe));await sleep(1200);const d=JSON.parse(await B.e(probe));
 log('resumed',{on:c.on,timeMoves:d.pn>c.pn});
 // missions panel
 await B.e('Sign13.flag("reach",Object.assign({},Sign13.flag("reach")||{},{friday:"bed",saturday:"regents"}));Pause13.open()');await sleep(300);
 log('missions',await B.e('Pause13._list().length'));
 await B.e('document.querySelector("#p13 [data-i]")&&[...document.querySelectorAll("#p13 .i")].find(n=>/Missions/i.test(n.textContent)).click()');await sleep(300);
 await B.shot(OUT+'/'+name+'-missions.jpg');
 await B.e('Pause13.close()');
 if(jumpArg){const [jm,js]=jumpArg.split(':');
  await B.e('Money13&&Money13.earn(7,"test")').catch(()=>0);const money=await B.e('window.Money13?Money13.balance():null').catch(()=>null);
  await B.e(`Sign13.mission.jump(${JSON.stringify(jm)},${JSON.stringify(js)})`);await sleep(3000);log('ready2',await B.ready(120000));await sleep(2500);
  log('after jump',JSON.parse(await B.e('JSON.stringify({url:location.pathname.split("/").pop(),m:Sign13.state.mission,s:Sign13.state.step,clock:Sign13.time.label()+" "+Sign13.time.dateLabel(),reach:Sign13.flag("reach"),money:window.Money13?Money13.balance():null,pause:!!window.Pause13})')),'money before',money);
 }
 // Save & Quit
 await B.e('Pause13.open()||(Sign13&&0)');await sleep(300);
 const q=await B.e('(()=>{const n=[...document.querySelectorAll("#p13 .i")].find(n=>/Quit/i.test(n.textContent));if(!n)return "no quit item";n.click();const g=[...document.querySelectorAll("#p13 .i")].find(n=>/Quit|Go/i.test(n.textContent));g&&g.click();return "clicked"})()');
 await sleep(2500);log('quit',{q,url:await B.e('location.pathname.split("/").pop()'),save:await B.e('JSON.parse(localStorage.getItem("sign13.save")||"{}").step||null').catch(x=>String(x))});
 log('logs',[...new Set(B.logs)].slice(0,6));
}finally{await B.close()}
