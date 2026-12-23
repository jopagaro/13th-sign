// probe Altair's arch camera: where the eye goes for a few positions, and the arch geometry near x .6-1.1
import {open} from '../clipping/cdp.mjs';
const B=await open('altair/The-13th-Sign-Altair.html?test');
try{
 console.log(await B.e(`(()=>{const out=[];for(const [x,y,yaw] of [[-.85,-.35,2.356],[0,0,3.14],[.5,.3,-.8],[0,-1.5,3.14]]){demo.shot({x,y,h:yaw,yaw,pitch:.1,steps:30});const c=camera();out.push({x,y,eye:c.eye.map(v=>+v.toFixed(2)),camD:+camD.toFixed(2)})}
 // the arch: vertical triangles (mat 31) with x in .5..1.5 and y in -1.2..1.2
 const g=GO||G;return JSON.stringify(out)})()`));
}catch(e){console.log('ERR',e.message)}
await B.close();
