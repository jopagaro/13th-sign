// Room 207 door after the fix: the doorway opens for walking only when the leaf is half open, and the open leaf is solid. Usage: node door.mjs [hash]
import {open,sleep} from '../../clipping/cdp.mjs';
const hash=process.argv[2]||'alone&m=sunday&s=sun-wake',out='docs/polish/shots/clipping-fix/school/after';
const B=await open('opening/The-13th-Sign-Opening.html#'+hash,{timeout:150000,extraWait:8000});
try{
 console.log(await B.e(`JSON.stringify({act:active.name,D:Object.keys(D),boxes:scenes.room&&scenes.room.scene.BOXES.length})`));
 // 1: walk at the shut door from inside and open it as he arrives; log when the strip appears and where he is
 await B.e(`(()=>{const R=scenes.room,s=R.scene;if(D.r7.to)D.r7.swing(0);D.r7.a=0;D.r7.la.a=D.r7.lb.a=0;D.r7.step(0);Object.assign(s.player,{x:4.1,y:4.55,h:0,vx:0,vy:0,v:0});
  for(const el of document.querySelectorAll('body *'))if(el.id!=='scene'&&!el.contains(cv))el.style.visibility='hidden';s.free={eye:[2.4,3.4,1.9],at:[4.3,5.3,1.0],fov:1.0};
  window.__iv=setInterval(()=>{if(active.name!=='room')return;s.cam={camYaw:0,since:0};s.sim={f:1,r:0,run:1}},16);return 1})()`);
 await sleep(250);
 await B.e(`(()=>{D.r7.d.shut=false;D.r7.swing(1);window.__t0=performance.now();return 1})()`);
 for(let k=0;k<14;k++){await sleep(70);const st=await B.e(`(()=>{const p=(active.name==='room'?scenes.room:active).scene.player;return ((performance.now()-__t0)|0)+'ms '+active.name+' p '+p.x.toFixed(2)+','+p.y.toFixed(2)+' a '+D.r7.a.toFixed(2)+' walk '+!!D.r7.d.walking+' leafboxes '+(D.r7.boxes?D.r7.boxes.length:0)})()`);console.log(st);if(k%3==0)await B.shot(`${out}/door207-run-${String(k).padStart(2,'0')}.png`)}
 await B.e(`clearInterval(__iv)`);
 // 2: once open, put him where the open leaf stands and let collide push him
 const r=await B.e(`(()=>{const s=scenes.room.scene,b=D.r7.boxes&&D.r7.boxes.map(x=>x[1].map(v=>+v.toFixed(2)));Object.assign(s.player,{x:4.62,y:4.9,vx:0,vy:0});const o=[4.62,4.9];s.collide(s.player,4.62,4.9);return JSON.stringify({boxes:b,after:[s.player.x.toFixed(2),s.player.y.toFixed(2)]})})()`);
 console.log('leaf solid:',r);
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-8))}finally{await B.close()}
