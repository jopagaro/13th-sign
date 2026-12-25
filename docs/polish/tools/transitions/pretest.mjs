// transitions: a page opened ahead (&pre=1) in Chrome: does it park, keep its hands off the save, stand still, and wake? node pretest.mjs <page> <hash>
import {browser,sleep} from './cdp.mjs';
const [page,hash]=process.argv.slice(2);const B=await browser();
const st=`JSON.stringify({pre:!!window.S13PRE,parked:window.S13PRE&&S13PRE.parked,why:window.S13PRE&&S13PRE.why,woken:window.S13PRE&&S13PRE.woken,ready:window.ready===true,rel:Sign13.join.released,clk:typeof clock==='number'?+clock.toFixed(2):null,pnow:Math.round(performance.now()),ls:(localStorage.getItem('sign13.save')||'').length,hash:location.hash.slice(0,60),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.state.clock})`;
try{
 await B.go(B.file('PLAY.html'));await sleep(500);await B.e(`localStorage.setItem('sign13.save',JSON.stringify({v:1,rev:5,t:Date.now(),mission:'friday',step:'race-home',entered:'going-home',done:['going-home'],skipped:[],finished:false,clock:195,loc:'siberia',flags:{'gemini.won':1,'test.fromA':'before'},tasks:{},outfit:'uniform',vehicle:'porsche-911',sms:[]}));1`);
 await B.go(B.file(page,hash));const t0=Date.now();
 for(let i=0;i<60;i++){const v=await B.e(st).catch(x=>'ERR '+x);if(i%4==0||/"parked":true/.test(v))console.log(((Date.now()-t0)/1000).toFixed(1),v);if(/"parked":true/.test(v))break;await sleep(500)}
 await sleep(2000);console.log('2 s parked',await B.e(st));
 // A writes its last flags, then the join
 await B.e(`(()=>{const o=JSON.parse(localStorage.getItem('sign13.save'));o.flags['test.fromA']='after';o.flags['home.bet']=3;o.t=Date.now();o.rev++;localStorage.setItem('sign13.save',JSON.stringify(o));return 1})()`);
 console.log('wake ->',await B.e(`S13PRE.wake(location.href)`));
 for(let i=0;i<6;i++){await sleep(500);console.log('after wake',await B.e(st))}
 console.log('flags',await B.e(`JSON.stringify([Sign13.flag('test.fromA'),Sign13.flag('home.bet'),Sign13.flag('gemini.won'),Sign13.state.step,Sign13.state.entered,JSON.parse(localStorage.getItem('sign13.save')).flags['test.fromA']])`));
 await B.shot('/private/tmp/claude-501/s/722965113166/scratchpad/pretest.jpg');
 console.log(B.logs.slice(0,6).join('\n'));
}finally{await B.close()}
