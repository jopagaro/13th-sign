// nitrous: the charges come from the save and are spent at the line, headless on a packed story race page (no RACE_N2O).
//   bash docs/polish/tools/slot.sh node docs/polish/tools/nitrous/save.mjs [folder=cancer]
// 1. save inv.nitrous = 6; a race abandoned after its first shot (a restart): still 6. 2. a race with 2 fired, run to the line: 4,
// n2o.used 2. 3. inv.nitrous = 1: one shot usable, the second press refused. 4. no nitrous: nothing in r.n2c, no N2O on the HUD.
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {readFileSync,readdirSync} from 'node:fs';
const folder=process.argv[2]||'cancer',page=readdirSync(ROOT+'/routes/'+folder).find(f=>/^The-13th-Sign-.*\.html$/.test(f));
const B=await browser();const log=(k,v)=>console.log(JSON.stringify({k,v}));
const pilot=readFileSync(ROOT+'/docs/polish/tools/nitrous/n2opilot.js','utf8').replace(/^var VM=null;/m,'window.VM=null;').replace(/^var N2P=null;/m,'window.N2P=null;');
try{
 await B.go(B.file('routes/'+folder+'/'+page,'play=rematch'));log('ready',await B.ready(180000));await sleep(800);
 await B.e(pilot+';window.__pilot=pilot;1');
 const race=half=>B.e(`(()=>{window.N2P=null;const r=fresh();window.__R=r;let i=0,inp={};for(;i<120*400&&!(r.end>0);i++){if(i%2===0)inp=__pilot(r);raceStep(r,1/120,inp);if(${half}&&r.n2u>=1)break}if(r.end>0)raceStep(r,1/120,{});
  return {s:Math.round(r.s),end:r.end>0,c:r.n2c,used:r.n2u,inv:Sign13.flag('inv'),usedFlag:Sign13.flag('n2o.used')||0,got:Sign13.flag('n2o.got')||0}})()`);
 log('has Sign13',await B.e('!!(window.Sign13&&Sign13.flag)'));
 await B.e("Sign13.flag('inv',{nitrous:6,keys:1});Sign13.flag('n2o.used',0);1");
 log('1 abandoned after a shot',await race(true));
 log('2 to the line',await race(false));
 await B.e("Sign13.flag('inv',{nitrous:1});1");
 log('3 one charge',await race(false));
 await B.e("Sign13.flag('inv',{});1");
 const r4=await race(false);log('4 none',r4);
 log('4 hud',await B.e('(()=>{const S=fresh();raceStep(S,1/120,{});return {c:S.n2c,touch:N2OFX.touchOn(S)}})()'));
 log('logs',[...new Set(B.logs)].slice(0,6));
}finally{await B.close()}
