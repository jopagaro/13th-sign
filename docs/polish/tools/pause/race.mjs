// pause: headless check of the pause menu in a race. bash docs/polish/tools/slot.sh node docs/polish/tools/pause/race.mjs <page> <mission> <step> [shotname] [--jump=<m>:<s>]
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {mkdirSync} from 'node:fs';
const [page,m,s,name='race']=process.argv.slice(2).filter(a=>!a.startsWith('--'));const jumpArg=(process.argv.find(a=>a.startsWith('--jump='))||'').slice(7);
const OUT=ROOT+'/docs/polish/shots/pause';mkdirSync(OUT,{recursive:true});const B=await browser();const log=(k,v)=>console.log(JSON.stringify({k,v}));
try{
 await B.go(B.file(page,'from=story&m='+m+'&s='+s));log('ready',await B.ready(120000));
 let ok=false;for(let i=0;i<180&&!ok;i++){await sleep(500);ok=await B.e('phase==="play"&&clock>=21&&!r.end&&!WARP.on').catch(()=>false);if(!ok&&i%4===3&&await B.e('!!(Sign13.cutscene.active||Sign13.dialogue.active||cutKind())').catch(()=>false)){await B.key('Escape','Escape');await sleep(300);if(await B.e('Sign13.dialogue.active').catch(()=>false)){await B.key('Digit2','2');await B.key('Enter','Enter')}}}
 log('racing',ok);await B.key('KeyW','w',1500);
 await B.key('Escape','Escape');await sleep(600);
 log('paused',JSON.parse(await B.e('JSON.stringify({paused,p13:Pause13.on,mode:Pause13.mode,items:[...document.querySelectorAll("#p13 .i")].map(n=>n.textContent)})')));
 await B.shot(OUT+'/'+name+'.jpg');
 await B.e('[...document.querySelectorAll("#p13 .i")].find(n=>/Missions/i.test(n.textContent)).click()').catch(()=>0);await sleep(300);
 log('missions',await B.e('JSON.stringify({title:(document.querySelector("#p13 h1")||{}).textContent,rows:document.querySelectorAll("#p13 .i.m").length,days:[...document.querySelectorAll("#p13 .dy")].map(n=>n.textContent)})'));
 await B.shot(OUT+'/'+name+'-missions.jpg');await B.key('Escape','Escape');await sleep(300);
 log('back to main',await B.e('JSON.stringify({paused,p13:Pause13.on,panel:Pause13.panel})'));
 await B.key('KeyP','p');await sleep(500);log('resumed',await B.e('JSON.stringify({paused,p13:Pause13.on})'));
 await B.key('Escape','Escape');await sleep(400);await B.key('Escape','Escape');await sleep(600);log('esc twice (start screen)',await B.e('JSON.stringify({url:location.href.split("/").pop().slice(0,90),phase:typeof phase!=="undefined"?phase:null,p13:window.Pause13&&Pause13.on})'));
 if(jumpArg){const [jm,js]=jumpArg.split(':');await B.e('Sign13.flag("reach",Object.assign({},Sign13.flag("reach")||{},{saturday:"regents"}))');
  await B.e(`Sign13.mission.jump(${JSON.stringify(jm)},${JSON.stringify(js)})`);await sleep(3000);log('ready2',await B.ready(120000));await sleep(2000);
  log('after jump',JSON.parse(await B.e('JSON.stringify({url:location.pathname.split("/").pop(),m:Sign13.state.mission,s:Sign13.state.step,clock:Sign13.time.label()+" "+Sign13.time.dateLabel(),reach:Sign13.flag("reach")})')))}
 log('logs',[...new Set(B.logs)].slice(0,6));
}finally{await B.close()}
