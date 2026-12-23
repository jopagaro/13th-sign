// Room 207's leaf swinging through Eli: place him in front of the door inside the room, open it as the step hook does, shoot the swing.
import {open,sleep} from '../cdp.mjs';
const B=await open('opening/The-13th-Sign-Opening.html#alone&m=sunday&s=sun-wake',{timeout:120000,extraWait:8000});
try{
 console.log(await B.e(`JSON.stringify({act:active.name,sc:Object.keys(scenes),D:Object.keys(D),busy:$S.busy,p:(({x,y,z,h})=>({x,y,z,h}))(active.scene.player)})`));
 for(const [tag,x,y] of [['a',4.15,4.75],['b',4.3,4.95]]){
  await B.e(`(()=>{const R=scenes.room,s=R.scene;if(D.r7.to){D.r7.swing(0)}D.r7.a=0;D.r7.la.a=D.r7.lb.a=0;Object.assign(s.player,{x:${x},y:${y},h:0,vx:0,vy:0,v:0});s.sim={f:0,r:0,run:0};
   for(const el of document.querySelectorAll('body *'))if(el.id!=='scene'&&!el.contains(cv))el.style.visibility='hidden';s.free={eye:[2.3,3.6,1.9],at:[4.3,5.2,1.0],fov:1.0};return 1})()`);
  await sleep(900);
  await B.e(`(()=>{D.r7.d.shut=false;D.r7.swing(1);return 1})()`);
  for(const t of [0,180,320,480,700]){await sleep(t?t-(t>180?[0,180,320,480][[180,320,480,700].indexOf(t)]:0):0);const f=`docs/polish/shots/clipping/school/door207-${tag}-${t}.png`;await B.shot(f);console.log(f,await B.e('D.r7.a.toFixed(2)+" p "+scenes.room.scene.player.x.toFixed(2)+","+scenes.room.scene.player.y.toFixed(2)'))}
 }
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-8))}finally{await B.close()}
