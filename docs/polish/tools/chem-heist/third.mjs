// lead: the heist's third catch. Eli steps in front of Mr. Thackeray three times, is sent out, and the 5:15 make-up opens. node third.mjs <shotdir>
import {browser,sleep} from '../transitions/cdp.mjs';const D=process.argv[2];const B=await browser();const T0=Date.now();
const say=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
const st=()=>B.e(`(()=>{const H=ChemHeist.debug.H,L=ChemHeist.debug.L,p=scenes.wing.scene.player;return {phase:H&&H.phase,caught:H&&H.st.caught,out:H&&H.st.out,run:!!(H&&H.run),leaving:!!L,busy:Sign13.busy,talk:Sign13.dialogue.active,p:[p.x,p.y].map(v=>+v.toFixed(2)),time:Sign13.time.label(),dem:Sign13.flag('demerits')||(window.Mischief13&&Mischief13.demerits&&Mischief13.demerits()),res:window.RES}})()`);
const until=async(f,ms,what)=>{const t=Date.now();let s;while(Date.now()-t<ms){s=await st();if(f(s))return s;if(s.talk)await B.e(`Sign13.input.inject('advance')`);await sleep(120)}say('TIMEOUT',what,JSON.stringify(s));return null};
let rc=1;try{
 await B.go(B.file('opening/The-13th-Sign-Opening.html','alone&m=friday&s=hall'));say('ready',await B.ready(60000));await sleep(1500);
 const start=async(h,m)=>B.e(`(()=>{for(const el of document.querySelectorAll('.s13-card,.s13-fade,#card,#loading'))el.style.display='none';Sign13.time.set(${h*60+m});active=scenes.wing;const p=active.scene.player;Object.assign(p,{x:30.3,y:.85,z:8.1,vx:0,vy:0});active.scene.free=null;window.RES=null;Play13.start('class-chemistry').then(r=>{window.RES=r===undefined?'done':JSON.parse(JSON.stringify(r))},e=>window.RES='ERR '+e);return Sign13.time.label()})()`);
 say('start',await start(15,46));await sleep(1200);await B.key('Escape','Escape');
 if(!await until(s=>s.phase==='heist'&&s.run&&!s.busy,30000,'heist'))throw 'no heist';
 for(let n=1;n<=3;n++){
  const t=Date.now();let s;while(Date.now()-t<25000){s=await st();if(s.caught>=n||s.phase!=='heist')break;if(s.talk||s.busy){if(s.talk)await B.e(`Sign13.input.inject('advance')`);await sleep(120);continue}
   await B.e(`(()=>{const H=ChemHeist.debug.H;if(!H||!H.run||Sign13.busy)return;const g=H.run.sim.guards[0],w=H.run.sim.world;for(const d of [1.1,.8,1.5]){const x=g.x+Math.sin(g.h)*d,y=g.y+Math.cos(g.h)*d;if(w.free(x,y)){ChemHeist.debug.put(x,y,g.h+Math.PI,false);return}}const q=w.snap(g.x+Math.sin(g.h),g.y+Math.cos(g.h));ChemHeist.debug.put(q[0],q[1],0,false)})()`);await sleep(150)}
  say('catch',n,JSON.stringify(s));if(D)await B.shot(D+'/third-'+n+'.jpg');
  if(n<3)await until(s=>s.phase==='heist'&&!s.busy&&!s.talk,20000,'back after '+n)}
 const end=await until(s=>s.res&&!s.busy,30000,'result');say('result',JSON.stringify(end));await sleep(7000);const s=await st();say('after',JSON.stringify(s));if(D)await B.shot(D+'/third-out.jpg');
 say('flags',JSON.stringify(await B.e(`({heist:Sign13.flag('chem.heist'),caught:Sign13.flag('chem.caught'),got:Sign13.flag('n2o.got')||0})`)));
 if(!end)throw 'never sent out';say('make-up',await start(17,20));await sleep(1200);await B.key('Escape','Escape');const m=await until(s=>s.phase==='heist'&&s.run,30000,'make-up');say('make-up on',JSON.stringify(m));
 rc=end&&m?0:1;
}catch(x){say('FAIL',String(x))}finally{say('logs',JSON.stringify([...new Set(B.logs)].slice(0,6)));await B.close();process.exit(rc)}
