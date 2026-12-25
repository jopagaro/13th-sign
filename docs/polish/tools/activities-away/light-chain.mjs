// activities-away round 2: the lighthouse payoff in a chain run, one browser. Cancer (saved to localStorage, not #alone): Coralie's errand from her
// ask to her hand-over; then Elysium (#m=sunday&s=elysium): the save carries err.light. Inside, E beside Coralie four times: moving in starts the
// door (the Regents at Imogen's list), then her own talk, then play-err-light-pay. (The page holds Eli at the kerb until he moves, so
// each E puts him beside her first.)  bash docs/polish/tools/slot.sh node docs/polish/tools/activities-away/light-chain.mjs
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {execSync} from 'node:child_process';import {readFileSync} from 'node:fs';
const OUT=ROOT+'/docs/polish/shots/activities-away/r2/';
const plan=JSON.parse(execSync('node '+JSON.stringify(ROOT+'/docs/polish/tools/activities-away/light-r2-plan.mjs')).toString());
const B=await browser();
const ev=async x=>{const r=await B.c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,200);return r.result?.value};
try{
 await B.go(B.file('routes/cancer/The-13th-Sign-Cancer.html','m=saturday&s=cancer-after'));console.log('cancer ready',await B.ready(120000));await sleep(1500);
 console.log('pre',await ev(plan.pre));await ev(readFileSync(ROOT+'/'+plan.pilot,'utf8')+';1');
 for(const [js,tag,ms] of plan.steps){if(/^5-foot-\d|^6-climb-\d|^10-down-\d/.test(tag)){await sleep(ms);continue}const v=await ev(js);console.log(tag,JSON.stringify(v).slice(0,200));await sleep(ms||800)}
 await B.shot(OUT+'chain-1-cancer-paid.jpg');
 console.log('cancer flags',await ev(`Sign13.save&&Sign13.save(),JSON.stringify({light:Sign13.flag('err.light'),fed:Sign13.flag('coralie.fed'),photo:Sign13.flag('photo.lighthouse')})`));
 await B.go('about:blank');await sleep(500);B.logs.length=0;
 await B.go(B.file('elysium/The-13th-Sign-Elysium.html','m=sunday&s=elysium'));console.log('elysium ready',await B.ready(120000));await sleep(3000);
 console.log('elysium flags',await ev(`JSON.stringify({light:Sign13.flag('err.light'),fed:Sign13.flag('coralie.fed'),step:Sign13.mission.step().id})`));
 const toHer=`(()=>{const c=who.coralie;player.x=c.x+Math.sin(c.h||0)*1.2;player.y=c.y+Math.cos(c.h||0)*1.2;return nearGuest()&&nearGuest().id})()`;
 for(const k of [1,2,3,4]){console.log('E'+k,await ev(toHer));await sleep(300);await ev('talkToGuest();1');const seen=[];
  for(let i=0;i<40;i++){await sleep(900);const l=await ev(`(document.querySelector('.s13-dlg-text,.s13 .dlg .text')||{}).textContent||''`);if(l&&seen[seen.length-1]!==l)seen.push(l);if(k===4&&i===1)await B.shot(OUT+'chain-2-elysium-payoff.jpg');
   if(await ev('Sign13.dialogue.active'))await ev(`Sign13.input.inject('advance')`);else if(i>3)break}
  console.log('  lines',JSON.stringify(seen.slice(0,8)))}
 console.log('flags',await ev(`JSON.stringify({door:Sign13.flag('dlg.sun-door'),hers:Sign13.flag('dlg.sun-talk-coralie'),pay:Sign13.flag('dlg.play-err-light-pay')})`));
 console.log('logs',B.logs.length?[...new Set(B.logs)].slice(0,4).join(' | '):'clean');
}finally{await B.close()}
