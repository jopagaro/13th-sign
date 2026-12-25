// nitrous: a race frame with a shot lit (the blue flame, the bottle, the streaks), headless. Run through slot.sh:
//   bash docs/polish/tools/slot.sh node docs/polish/tools/nitrous/shot.mjs <page> [name] [hash=play=rematch] [charges=2] [cam=0]
// env RIVAL=1: the race's nitrous rival (AIK.TUNE n2o) is made to fire as soon as the car is going (for its flame; the player's shot after)
// The page runs its own loop: W held from the lights, the steering left to a pilot-free nudge back to the middle, N pressed once the car is
// going; pictures before, 0.5 s, 1.2 s and 2.2 s into the shot. RACE_N2O sets the charges (no save is touched). Also logs a refused press.
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {mkdirSync} from 'node:fs';
const [page,name='race',hash='play=rematch',chg='2',camS='0']=process.argv.slice(2);
const OUT=ROOT+'/docs/polish/shots/nitrous';mkdirSync(OUT,{recursive:true});
const B=await browser({pre:'window.RACE_N2O='+(+chg)+';'});const log=(k,v)=>console.log(JSON.stringify({k,v}));
const down=(code,key)=>B.c('Input.dispatchKeyEvent',{type:'keyDown',code,key}),up=(code,key)=>B.c('Input.dispatchKeyEvent',{type:'keyUp',code,key});
try{
 await B.go(B.file(page,hash));log('ready',await B.ready(180000));await sleep(800);
 await B.e('start(true);cam='+(+camS)+';1');
 // keep it on the road: a light steer towards the road's middle, as the pilots do (only for the picture)
 await B.e(`window.__steer=setInterval(()=>{if(phase!=='play'||clock<21)return;const c=(heading(r.s+22)-heading(r.s+2))/20,want=clamp(c*55,-1,1)*2,d=clamp((want-r.x)*.45-.144*r.vel+(heading(r.s+8+r.v*.2)-heading(r.s-1))*2.71,-1,1);padAct=Object.assign(padAct||{},{left:max(0,-d),right:max(0,d)});applyKeys()},30);1`);
 await down('KeyW','w');
 let t0=0;for(let i=0;i<200;i++){await sleep(100);const s=await B.e('({c:clock,v:r.v,s:r.s})');if(s.c>21&&s.v>26){t0=s.c;break}}
 if(process.env.RIVAL){log('rival',await B.e(`(()=>{const w=AIK.TUNE[RT.id].n2o,o=r.o.find(o=>o.d.name===w);if(!o)return null;N2O.rival(o,r,0,o.ai,o.ai.L);o.n2s=0;o.n2t=0;o.n2go=r.time;return [w,Math.round(o.s-r.s),+(o.x-r.x).toFixed(1)]})()`));
  for(const [ms,tag] of [[350,'r1'],[600,'r2']]){await sleep(ms);await B.shot(OUT+'/'+name+'-'+tag+'.jpg')}}
 await B.shot(OUT+'/'+name+'-before.jpg');
 await down('KeyN','n');await sleep(80);await up('KeyN','n');
 for(const [ms,tag] of [[500,'a'],[700,'b'],[1000,'c']]){await sleep(ms);await B.shot(OUT+'/'+name+'-'+tag+'.jpg');log(tag,await B.e('({v:+r.v.toFixed(1),mph:Math.round(r.v*2.237),n2e:+(r.n2e||0).toFixed(2),n2t:+(r.n2t||0).toFixed(2),used:r.n2u,left:N2O.left(r),fire:+r.fire.toFixed(2),cam})'))}
 await sleep(1500);log('after',await B.e('({v:+r.v.toFixed(1),n2e:r.n2e,n2t:r.n2t,used:r.n2u,left:N2O.left(r)})'));
 // a refused press: off the throttle
 await up('KeyW','w');await sleep(300);await down('KeyN','n');await sleep(80);await up('KeyN','n');await sleep(200);
 log('refused',await B.e('({used:r.n2u,no:r.n2no!==undefined,time:+r.time.toFixed(1)})'));await B.shot(OUT+'/'+name+'-refused.jpg');
 log('logs',[...new Set(B.logs)].slice(0,6));
}finally{await B.close()}
