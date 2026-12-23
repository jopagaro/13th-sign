import {open} from '../clipping/cdp.mjs';import {writeFileSync} from 'node:fs';
const B=await open('altair/The-13th-Sign-Altair.html?test#look=off');const O='docs/polish/shots/clipping-fix/clubs/after/';
try{for(const [n,x,y,yaw,p] of [['alt-arch-a',-.85,-.35,2.356,.1],['alt-arch-b',.5,.3,-.8,.1],['alt-arch-c',.6,-.5,-2.6,.1],['alt-booth',-2.72,3.35,-1.57,.2]]){
 const b=await B.e('demo.shot('+JSON.stringify({x,y,h:yaw,yaw,pitch:p,steps:60})+')');writeFileSync(O+n+'.jpg',Buffer.from(b,'base64'));console.log(n,await B.e('JSON.stringify(camera().eye)'))}}catch(e){console.log('ERR',e.message)}
console.log('logs',JSON.stringify(B.logs).slice(0,800));await B.close();
