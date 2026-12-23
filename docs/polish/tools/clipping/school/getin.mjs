// Friday courtyard: Eli gets into the Porsche (new cast body, carin clip). Shoots the game's own cinematic camera and a fixed side camera through the get-in.
import {open,sleep} from '../cdp.mjs';
const hash=process.argv[2]||'alone&m=friday&s=courtyard',tag=process.argv[3]||'getin';
const B=await open('opening/The-13th-Sign-Opening.html#'+hash,{timeout:120000,extraWait:8000});
try{
 console.log(await B.e(`(()=>{const y=scenes.yard;active=y;const s=y.scene,C=s.CAR;for(const el of document.querySelectorAll('body *'))if(el.id!=='scene'&&!el.contains(cv))el.style.visibility='hidden';Object.assign(s.player,{x:-10.6,y:-46.5,h:Math.PI,vx:0,vy:0});return JSON.stringify({car:!!C,st:C&&C.state,sp:C&&C.spot&&[C.spot.x,C.spot.y]})})()`));
 await sleep(800);await B.e(`(()=>{const s=scenes.yard.scene,C=s.CAR,sp=C.spot;Object.assign(s.player,{x:sp.x,y:sp.y+.2});C.getIn(s.player);return C.state})()`);
 for(let k=0;k<22;k++){await sleep(240);const st=await B.e(`scenes.yard.scene.CAR.state+' '+scenes.yard.scene.CAR.t.toFixed(2)`);
  const side=k%2;  await B.e(side?`scenes.yard.scene.free={eye:[-9.2,-44.6,1.7],at:[-10.9,-47.6,.75],fov:.9};1`:`scenes.yard.scene.free=null;1`);await sleep(60);
  const f=`docs/polish/shots/clipping/school/${tag}-${String(k).padStart(2,'0')}${side?'s':'g'}.png`;await B.shot(f);console.log(f,st)}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-8))}finally{await B.close()}
