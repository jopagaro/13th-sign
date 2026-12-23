// fix-clipping: Capricorn's doors. Opens capricorn-after (out of the cars at the top), films Eli and Conrad getting out; then toDrive (Eli back in)
import {open,sleep} from '../clipping/cdp.mjs';
const O='docs/polish/shots/clipping-fix/routes-onfoot/after/';
const B=await open('routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn-after',{extraWait:1500});
const st=()=>B.e(`JSON.stringify({ph:W.ph,af:+(W.af||0).toFixed(2),e:[+W.eli.s.toFixed(2),+W.eli.x.toFixed(2),+W.eli.lift.toFixed(2),W.eli.hide,!!W.eli.dr,!!W.eli.ride],c:[+W.conrad.s.toFixed(2),+W.conrad.x.toFixed(2),W.conrad.hide,!!W.conrad.dr],door:+RDOOR.L.toFixed(2),r:[+r.s.toFixed(1),+r.x.toFixed(1)]})`);
try{
 // a side camera on the driver's side of the Porsche
 await B.e(`(()=>{const real=cam0;cam0=(p,l,f,b,n)=>window.__cam?real(__cam.pos,__cam.look,__cam.f,0,.1):real(p,l,f,b,n);window.__side=()=>{const a=at(r.s+1.5,r.x-5.5,1.6),l=at(r.s,r.x,.8);window.__cam={pos:a,look:l,f:50}}})()`);
 for(const t of [0,600,1000,1400,1800,2300,3200]){await sleep(t?t-(prev||0):0);var prev=t;await B.e('__side()');await sleep(60);console.log(t,await st());await B.shot(O+`cap-after-out-${t}.png`)}
 await B.e('window.__cam=null;W.talking=false;W.busy=false;toDrive()');
 for(let i=0;i<10;i++){await sleep(500);await B.e('__side()');const s=await st();console.log('board',i,s);if(i%2)await B.shot(O+`cap-board-${i}.png`)}
 console.log('EXC',B.logs.filter(l=>/rror|EXC/.test(l)).slice(0,5));
}catch(e){console.log('FAILED',e.message)}finally{await B.close()}
