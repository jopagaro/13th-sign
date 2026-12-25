// nitrous: race-difficulty/race.mjs with goodpilot + nitrous (./n2opilot.js) and env N2O = the charges (window.RACE_N2O, set before the page
// loads; 0 = no nitrous at all), N2O_USE=0 (has it, never fires: the rival still has theirs), N2O_MODE=top2 (the two best exits, none kept for
// the end). Logs the player's shots and the rival's (time, where, gap).
// race-difficulty: drive a packed race page with its own route pilot in headless Chrome (the page's own raceStep, story hooks and all,
// 1/120 s steps as main.js runs them, the pilot asked every other step), N runs, and report the margin at the line, the passes, and any car
// found inside another.
//   bash docs/polish/tools/slot.sh node docs/polish/tools/race-difficulty/race.mjs <folder> [runs=3] [hash] [pre-js]
// margin s: + the pilot won by that much (gap to the first rival / its speed), - the rival won (gap / the pilot's speed).
// Each run reseeds Math.random (traffic) and the rivals' mistakes (RACE_AI_SEED). Env PM: the pilot's margin (its default if unset);
// PILOT=goodpilot drives with ./goodpilot.js (the car as it goes) instead of the road's own pilot. The page is reloaded for each run.
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';const N2=+(process.env.N2O??2),PRE='window.RACE_N2O='+N2+';'+(process.env.N2O_USE==='0'?'window.N2O_USE=0;':'')+(process.env.N2O_MODE?'window.N2O_MODE='+JSON.stringify(process.env.N2O_MODE)+';':'');import {readFileSync,readdirSync,existsSync} from 'node:fs';
const [folder,runsS='3',hash='',pre='']=process.argv.slice(2);const RUNS=+runsS;
const page=readdirSync(ROOT+'/routes/'+folder).find(f=>/^The-13th-Sign-.*\.html$/.test(f)&&!f.startsWith('.'));
const PM=process.env.PM?+process.env.PM:null;
const B=await browser({pre:PRE});
try{

 const out=[];
 for(let k=0;k<RUNS;k++){
  await B.go(B.file('routes/'+folder+'/'+page,hash));const t=await B.ready(180000);if(!k)console.log(folder,page,'ready',t,B.logs.length?'LOGS '+B.logs.slice(0,3).join(' | '):'');
  await sleep(1200);
  if(pre)console.log('pre',await B.e(pre).catch(x=>String(x).slice(0,200)));
 const pf=ROOT+'/docs/polish/tools/nitrous/n2opilot.js';if(!k)console.log('pilot',pf.split('/').slice(-2).join('/'));
 await B.e(readFileSync(pf,'utf8').replace(/^var VM=null;/m,'window.VM=null;').replace(/^var N2P=null;/m,'window.N2P=null;')+';window.__pilot=pilot;1');
  await B.e(`(()=>{window.RACE_AI_SEED=${k};let q=${7+k*7919};Math.random=()=>(q=q*16807%2147483647)/2147483647;window.VM=null;
   const r=fresh();window.__R=r;if(typeof clock!=='undefined')clock=Math.max(clock,21.01);r.park=0;
   window.__D={i:0,inp:{},over:[],passes:[],lead:null,hits:0,hw:0,minGap:1e9,fin:null,best:null};return 1})()`);
  let st;
  for(let c=0;c<200;c++){
   st=await B.e(`(()=>{const r=__R,D=__D,O=r.o,PM=${PM};
    for(let j=0;j<8000&&!(r.end>0);j++,D.i++){if(D.i%2===0)D.inp=PM?__pilot(r,PM):__pilot(r);raceStep(r,1/120,D.inp);if(typeof clock!=='undefined')clock+=1/120;
     if(r.damage>.5&&!D.hw)D.hits++;D.hw=r.damage>.5;
     // anyone inside anyone (deeper than 0.25 m both ways): player and rivals, rivals and each other
     const all=[{s:r.s,x:r.x,k:typeof ME!=='undefined'?ME:'car',n:'P'},...O.filter(o=>o.s>-999&&!(o.ai&&o.ai.down)&&!o.away&&!o.off&&!o.home).map(o=>({s:o.s,x:o.x,k:o.k,n:o.d.name}))];
     for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++){const [L,W]=reach(all[a].k,all[b].k);const ds=Math.abs(all[a].s-all[b].s),dx=Math.abs(all[a].x-all[b].x);
      if(ds<L-.25&&dx<W-.25&&D.over.length<40)D.over.push([Math.round(r.s),all[a].n,all[b].n,+ds.toFixed(2),+dx.toFixed(2)])}
     // who leads among the rivals vs the player; a change of place within 40 m logs the rival's state
     const live=O.filter(o=>o.s>-999&&!o.off&&!o.away);if(live.length){const f=live.reduce((a,b)=>b.s>a.s?b:a);const lead=f.s>r.s?f.d.name:'P';
      if(D.lead&&lead!==D.lead&&D.passes.length<60){const o=lead==='P'?O.find(q=>q.d.name===D.lead):f;if(o&&Math.abs(o.s-r.s)<40)D.passes.push([Math.round(r.s),lead==='P'?'P by '+o.d.name:o.d.name+' by P',Math.round(o.v),Math.round(r.v),o.ai&&o.ai.err?o.ai.err.kind:'',o.ai?(o.ai.contacts||0):0,+(o.x-r.x).toFixed(1)])}D.lead=lead}}
    if(r.end>0&&!D.fin){const g=O.filter(o=>o.s>-999).map(o=>({n:o.d.name,gap:o.s-r.s,v:o.v}));const best=g.reduce((a,b)=>!a||b.gap>a.gap?b:a,null);
     D.fin={n2:{used:r.n2u,at:r.n2go,rival:O.filter(o=>o.n2go!==undefined).map(o=>[o.d.name,+o.n2go.toFixed(1),Math.round(o.n2at),Math.round(o.n2gap)])},won:r.won,time:+r.time.toFixed(2),place:r.place,best:best&&best.n,gap:best?+best.gap.toFixed(1):null,margin:best?+(best.gap>0?-best.gap/Math.max(5,r.v):-best.gap/Math.max(5,best.v)).toFixed(2):null,
      ai:O.map(o=>o.ai?{n:o.d.name,k:+o.ai.k.toFixed(3),errs:o.ai.errs||0,defs:o.ai.defs||0,hits:o.ai.hits||0,contacts:o.ai.contacts||0,crashes:o.ai.crashes||0}:{n:o.d.name})}}
    return {s:Math.round(r.s),t:+r.time.toFixed(1),end:r.end,fin:D.fin}})()`);
   if(st.fin)break}
  const D=await B.e('({over:__D.over,passes:__D.passes,hits:__D.hits})');
  const f=st.fin||{};out.push(f.margin);
  console.log(`run ${k}: won ${f.won} t ${f.time} margin ${f.margin}s (${f.best} ${f.gap} m) pilot hits ${D.hits} n2o ${JSON.stringify(f.n2)}`);
  console.log('   passes',JSON.stringify(D.passes.slice(-12)));
  if(process.env.POST)console.log('   post',JSON.stringify(await B.e(process.env.POST).catch(x=>String(x).slice(0,200))));   // env POST: an expression read after each run
  if(D.over.length)console.log('   OVERLAP',JSON.stringify(D.over.slice(0,10)));
 }
 console.log('MARGINS',folder,JSON.stringify(out));
 const errs=B.logs.filter(l=>/EXC|ERR/.test(l));if(errs.length)console.log('PAGE ERRORS',errs.slice(0,5).join('\n'));
}finally{await B.close()}
