// libra-build: open the Libra page in story mode, report the drive line, then put the car at given metres and take pictures
// node probe.mjs <page> <outdir> '[[s,x,name,camExtra?],...]'
import {open,sleep} from '../libra/cdp.mjs';import {mkdirSync} from 'node:fs';
const [page,out,marksJ]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const B=await open(page,{timeout:240000,extraWait:3000});
console.log(await B.e(`JSON.stringify({ph:W.ph,line:LINE===DRV.L,D:{J0:DRV.J0,JV:DRV.JV,FOOT:DRV.FOOT,TOP:DRV.TOP,BEL:DRV.BEL,B0:DRV.B0,END:DRV.END,SPOT:+DRV.SPOT.toFixed(2),C:+DRV.C.toFixed(2)},lin:[DRV.B0+5,DRV.B0+60,DRV.SPOT,DRV.END-5].map(s=>+(DRV.mlAt(s)+s-DRV.C).toFixed(3)),hw:[6000,DRV.J0+10,DRV.JV+50,DRV.FOOT+40,DRV.BEL-40,DRV.BEL,DRV.B0+20].map(s=>DRV.half(s)),z:[DRV.FOOT,DRV.TOP,DRV.BEL].map(s=>+atL(DRV.L,s)[2].toFixed(1))})`));
const marks=JSON.parse(marksJ||'[]');
for(const [s,x,name] of marks){
 await B.e(`(()=>{W.t=99;r.s=${s};r.x=${x};r.yaw=0;r.v=0;r.vel=0;W.slow=0;1})()`);await sleep(1800);
 await B.shot(out+'/'+name+'.png');console.log('shot',name,await B.e(`JSON.stringify({s:+r.s.toFixed(1),x:+r.x.toFixed(2),ph:W.ph,clock:Sign13.time.label()})`))}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,10).join('\n'));
await B.close();
