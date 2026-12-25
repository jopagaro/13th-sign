// libra-build: the 10 PM race page from the kerb: the three-point turn out of the space and up to the line; frames every few seconds
// node ten.mjs <page> <outdir>
import {open,sleep} from '../libra/cdp.mjs';import {mkdirSync} from 'node:fs';
const [page,out]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const B=await open(page,{timeout:240000,extraWait:1000});
const st=()=>B.e(`((D10)=>JSON.stringify({ph:D10.ph,wph:W.ph,s:+(r.s-A.kerb).toFixed(2),x:+r.x.toFixed(2),yaw:+r.yaw.toFixed(2),v:+(r.v||0).toFixed(1),bs:+(CARS.bianca.s-A.kerb).toFixed(1),bx:+CARS.bianca.x.toFixed(2),t:+W.t.toFixed(1),leg:D10.me&&D10.me.M?D10.me.M.i:null}))(LIBRA10.D10)`).catch(e=>'{"err":"'+e.message.slice(0,200)+'"}');
console.log('parked near',await B.e(`JSON.stringify(PARKED.filter(p=>p.s!=null&&Math.abs(p.s-A.kerb)<25).map(p=>[+(p.s-A.kerb).toFixed(1),p.x,p.mesh]))`).catch(e=>e.message));
const t0=Date.now();let k=0,last='';
while(Date.now()-t0<90000){const s=await st();const o=JSON.parse(s);
 if(Date.now()-t0>k*3000){await B.shot(out+'/t'+String(k).padStart(2,'0')+'.png');console.log('shot',k,s);k++}
 if(o.ph&&o.ph!=='pre'&&o.ph!==last&&last==='pre'){await B.shot(out+'/start.png');console.log('start',s);await sleep(4000);await B.shot(out+'/race4s.png');console.log('race4s',await st());break}
 last=o.ph||last;await sleep(100)}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,10).join('\n'));
await B.close();
