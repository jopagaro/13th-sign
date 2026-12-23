// Run at North Hall's front doors from inside and see that he goes through (doorway opens at 65% of the swing; open leaves solid). Usage: node front.mjs [hash]
import {open,sleep} from '../../clipping/cdp.mjs';
const hash=process.argv[2]||'alone&m=friday&s=sneak',out='docs/polish/shots/clipping-fix/school/after';
const B=await open('opening/The-13th-Sign-Opening.html#'+hash,{timeout:150000,extraWait:8000});
try{
 console.log(await B.e(`JSON.stringify({act:active.name,sc:Object.keys(scenes),D:Object.keys(D)})`));
 const ok=await B.e(`(()=>{if(!D.out||!scenes.hall)return 'no front door';const H=scenes.hall.scene;active=scenes.hall;Object.assign(H.player,{x:H.OUTX,y:H.YE+3.2,z:H.FL,h:Math.PI,vx:0,vy:0,v:0});H.state='play';
  window.__iv=setInterval(()=>{const s=active.scene;s.cam={...(s.cam||{}),camYaw:Math.PI,since:0};s.sim={f:1,r:0,run:1}},16);window.__t0=performance.now();return 'ok '+H.OUTX.toFixed(2)+' '+H.YE.toFixed(2)})()`);
 console.log(ok);
 for(let k=0;k<16;k++){await sleep(150);console.log(await B.e(`(()=>{const p=active.scene.player;return ((performance.now()-__t0)|0)+'ms '+active.name+' p '+p.x.toFixed(2)+','+p.y.toFixed(2)+' a '+(D.out?D.out.a.toFixed(2):'-')+' walk '+!!(D.out&&D.out.d.walking)+' boxes '+(D.out&&D.out.boxes?D.out.boxes.length:0)})()`));if(k%4==1)await B.shot(`${out}/front-${String(k).padStart(2,'0')}.png`)}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-8))}finally{await B.close()}
