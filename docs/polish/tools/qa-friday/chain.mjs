// qa-friday: play a run across page joins in headless Chrome (through docs/polish/tools/slot.sh).
// node chain.mjs <rel page> <hash> <outdir> [plan.mjs]   env: MAXMIN (minutes), ESC=1 (tap Esc at each cutscene/talk), CHOICE (index), SHOT (s)
// It answers talks and choices, puts the route pilot on every race, and runs the plan's per-step nudges (js at seconds into a step).
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {mkdirSync,appendFileSync,writeFileSync} from 'node:fs';
const [rel,hash,out,planF]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const plan=planF?(await import(planF)).default:{};
const LOG=out+'/log.txt';writeFileSync(LOG,'');const log=(...a)=>{const s=new Date().toISOString().slice(11,19)+' '+a.join(' ');console.log(s);appendFileSync(LOG,s+'\n')};
const PILOT=`window.__qaPilot=function(S){const {s,x,vel,v}=S,c=(heading(s+26)-heading(s+2))/24,line=clamp(c*110,-2.4,2.4)+.5*sin(s*.006);const d=clamp((line-x)*.40-.15*vel+(heading(s+16)-heading(s-1))*2.5,-1,1);let o={left:max(0,-d),right:max(0,d),gas:abs(c)<.0165||v<42,boost:abs(c)<.004&&S.boost>.15&&s>700};
 if(typeof RT!=='undefined'&&RT.mode==='cruise'&&RT.park&&!RT.free&&s>RT.park.from-160){const P=RT.park,mx=(P.x[0]+P.x[1])/2,tgt=P.from+6,vt=max(0,sqrt(max(0,2*2.2*(tgt-s)))),dd=clamp((mx-x)*.35-.2*vel,-1,1);o={left:max(0,-dd),right:max(0,dd),gas:v<vt-.5&&s<tgt,brake:(v>vt+.5||s>=tgt)?1:0}}
 return o};
 const st0=raceStep;raceStep=(r,h,a)=>{window.__qaR=r;return st0(r,h,(r.end||window.__qaOff)?a:__qaPilot(r))};'pilot'`;
const STATUS=`(()=>{const S=window.Sign13,st=S&&S.mission&&S.mission.step&&S.mission.step(),C=window.Sign13Choices,R=window.__qaR;
 return JSON.stringify({p:location.pathname.split('/').pop(),r:window.ready===true,step:st&&st.id,t:S&&S.time&&S.time.label(),dlg:!!(S&&S.dialogue&&S.dialogue.active),walk:!!(S&&S.dialogue&&S.dialogue.walking),
 cs:S&&S.cutscene&&S.cutscene.active?String(S.cutscene.current&&S.cutscene.current.label||1):'',ch:C&&C.active?C.active.id:'',busy:!!(S&&S.busy),ph:typeof phase!=='undefined'?String(phase):'',
 obj:S&&S.mission&&S.mission.objective?String(S.mission.objective()||''):'',held:!!(window.S13HELD&&!S13HELD.gone),race:typeof raceStep==='function',
 rs:R?[Math.round(R.s),R.end?1:0,R.won?1:0,Math.round(R.v||0)]:null,line:(document.querySelector('.s13-dlg .text,.s13-dlg')||{}).textContent?.slice(0,90)||''})})()`;
const B=await browser();const MAX=(+process.env.MAXMIN||40)*60e3,T0=Date.now();
const exc=[];B.listeners.push(m=>{if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;exc.push(d);log('EXC',(d.exception?.description||d.text||'').slice(0,500).replace(/\n/g,' | '))}
 else if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning')){log('CONSOLE.'+m.params.type,m.params.args.map(a=>a.value??a.description).join(' ').slice(0,400).replace(/\n/g,' | '))}});
let last={},stepT=Date.now(),pageT=Date.now(),seen=new Set(),piloted='',shotN=0,lastShot=0,done=new Set(),advT=0,stall=0,lastSig='',sigT=Date.now();
const shot=async tag=>{const f=`${out}/${String(shotN++).padStart(3,'0')}-${tag}.jpg`;await B.shot(f,70).catch(()=>{});return f};
try{
 await B.go(B.file(rel,hash));log('open',rel,'#'+hash);
 while(Date.now()-T0<MAX){await sleep(300);
  let s;try{s=JSON.parse(await B.e(STATUS))}catch(x){continue}
  const now=Date.now();
  if(s.p!==last.p){log('PAGE',s.p,'after',((now-pageT)/1000).toFixed(1)+'s');pageT=now;piloted='';await sleep(500)}
  if(!s.r){last.p=s.p;if(now-pageT>150e3){log('STALL not ready 150s on',s.p);await shot('notready');break}continue}
  if(s.p!==last.p||!last.r){log('READY',s.p,((now-pageT)/1000).toFixed(1)+'s','step',s.step,s.t);await sleep(1500);await shot('ready-'+s.step)}
  if(s.step!==last.step){log('STEP',last.step,'->',s.step,s.t,'obj:',s.obj);stepT=now;done=new Set();setTimeout(()=>shot('step-'+s.step),2500)}
  const sig=[s.step,s.dlg,s.cs,s.ch,s.ph,s.rs&&Math.round(s.rs[0]/50),s.obj,s.line].join('|');if(sig!==lastSig){lastSig=sig;sigT=now}
  if(s.obj!==last.obj&&s.step===last.step)log('obj',s.obj);
  if(s.cs!==last.cs&&s.cs)log('cutscene',s.cs);
  if(s.ph!==last.ph&&s.ph)log('phase',s.ph,s.rs?JSON.stringify(s.rs):'');
  if(s.rs&&last.rs&&s.rs[1]&&!last.rs[1])log('race end won',s.rs[2],'s',s.rs[0]);
  last=s;
  if(s.race&&piloted!==s.p&&!process.env.NOPILOT){try{log('pilot',await B.e(PILOT));piloted=s.p}catch(x){log('pilot fail',String(x).slice(0,200))}}
  const P=plan[s.step]||[];const el=(now-stepT)/1000;
  for(let i=0;i<P.length;i++){const a=P[i];if(done.has(i)||el<a.at)continue;if(a.when&&!(await B.e(a.when).catch(()=>false)))continue;done.add(i);
   try{const v=a.key?(await B.key(a.key,a.keyName||a.key),'key '+a.key):await B.e(a.js);log('do',s.step,a.at+'s',a.n||'',JSON.stringify(v).slice(0,400))}catch(x){log('do fail',s.step,a.n||'',String(x).slice(0,300))}
   if(a.shot)await shot(s.step+'-'+(a.n||i))}
  if(s.ch){await sleep(900);const r=await B.e(`Sign13Choices.choose(${+(process.env.CHOICE||0)})`).catch(x=>String(x));log('choice',s.ch,'->',process.env.CHOICE||0,r);continue}
  if(process.env.ESC&&(s.cs||s.dlg)&&!s.walk){const k=(s.cs||'dlg')+'@'+s.step+'@'+(s.dlg?s.line.slice(0,20):'');if(!seen.has(k)){seen.add(k);await sleep(1200);log('ESC on',k);await B.key('Escape','Escape');await sleep(800);continue}}
  if(s.dlg&&now-advT>700){advT=now;await B.e(`Sign13.input.inject('advance')`).catch(()=>{})}
  if(now-lastShot>(+process.env.SHOT||12)*1000){lastShot=now;await shot('t-'+s.step)}
  if(now-sigT>(plan.stall||90)*1000){log('STALL? no change for',(plan.stall||90)+'s at',s.step,JSON.stringify(s));await shot('stall-'+s.step);sigT=now;if(++stall>=(plan.stalls||3))break}
  if(plan.end&&plan.end(s)){log('END',JSON.stringify(s));await sleep(4000);await shot('end');break}
 }
 log('final',await B.e(STATUS).catch(x=>String(x)));
 if(plan.post)log('post',await B.e(plan.post).catch(x=>String(x)));
 log('exceptions',exc.length,'minutes',((Date.now()-T0)/60e3).toFixed(1));
}finally{await B.close()}
