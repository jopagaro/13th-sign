// transitions (qa-friday): Siberia 3:15, the three who see him out: nearest distances between them and Eli while the walk-talk runs, then the exit
import {browser,sleep} from '../cdp.mjs';
const B=await browser();
try{await B.go(B.file('siberia/The-13th-Sign-Siberia.html','alone&m=friday&s=going-home'));console.log('ready',await B.ready(120000));
 const t0=Date.now();let worst=9,walk=0,out='';
 while(Date.now()-t0<150000){
  const raw=await B.e(`(()=>{const S=Sign13;if(S.dialogue.active&&!seeing)S.input.inject('advance');
   const P=[player,theo_,aria,gemma],N=['eli','theo','aria','gemma'],d=[];let pr='';for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const q=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(!d.length||q<Math.min(...d))pr=N[i]+'-'+N[j];d.push(q)}
   return JSON.stringify({seeing:!!seeing,out:outbound,min:Math.min(...d),y:player.y,st:state,step:S.mission.step().id,there:OUT.there,pr,on:OUT.on})})()`).catch(()=>null);if(!raw){console.log("page gone (navigating) after",(Date.now()-t0)/1000);break}const v=JSON.parse(raw);
  if(v.seeing||v.out){if(v.min<worst){worst=v.min;console.log('closest',v.min.toFixed(2),v.pr,v.seeing?'talk':v.on?'at door':'free',((Date.now()-t0)/1000).toFixed(1))}}
  if(v.seeing&&!walk){walk=Date.now();console.log('walk-talk on; min distance now',v.min.toFixed(2))}
  if(walk&&Date.now()-walk>3000&&Date.now()-walk<20000)await B.e(`(()=>{const p=player;if(p.y>-6){p.x*=.9;p.y-=.05}return 1})()`);
  if(v.out&&!v.seeing&&!out){out='free';console.log('talk over, min so far',worst.toFixed(2))}
  if(v.out&&!v.seeing)await B.e(`(()=>{if(!OUT.on){const p=player;p.x*=.8;p.y=Math.max(p.y-.15,-9.4)}return 1})()`);
  if(v.st==='done'||v.step!=='going-home'){console.log('step ended',v.step,v.st,'there',v.there,'after',(Date.now()-t0)/1000);break}
  await sleep(150)}
 console.log('closest pair during walk-talk and exit:',worst.toFixed(2),'m');await B.shot('/private/tmp/claude-501/s/722965113166/scratchpad/stack-end.jpg')
}finally{await B.close()}
