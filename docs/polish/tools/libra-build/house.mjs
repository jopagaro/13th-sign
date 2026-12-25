// libra-build: the Beaumont page's first frame, then the view out of the open front doors. node house.mjs <outdir> [hash]
import {open,sleep} from '../libra/cdp.mjs';import {mkdirSync,writeFileSync} from 'node:fs';
const [out,hash]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const B=await open('beaumont/The-13th-Sign-Beaumont.html#'+(hash||'alone&m=saturday&s=libra'),{timeout:240000,extraWait:0});
await B.shot(out+'/house-first0.png');await sleep(1200);await B.shot(out+'/house-first.png');
for(const [nm,eye,at] of [['door-out',[0,2.6,1.55],[0,-8,.4]],['door-out-left',[0.3,1.2,1.5],[-6,-6,.3]],['door-out-right',[-0.3,1.2,1.5],[6,-6,.3]]]){
 const a=await B.e(`(()=>{for(const d of DOORS)d.a=1.45;try{doorTo=1.45}catch(e){}return demo.shot({cam:{eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:1.0},steps:4})})()`).catch(e=>'ERR '+e.message);
 if(a.startsWith('ERR'))console.log(nm,a.slice(0,300));else{writeFileSync(out+'/'+nm+'.jpg',Buffer.from(a,'base64'));console.log('shot',nm)}}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,10).join('\n'));await B.close();
