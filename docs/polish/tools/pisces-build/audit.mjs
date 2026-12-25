// pisces-build: what stands in the road. Loads the Long Way Home with #audit and lists every face 0.35-5 m up inside the drivable width (this page's
// and Keep Up's), and every parked car inside it. node audit.mjs
import {spawn} from 'node:child_process';import {rmSync} from 'node:fs';
const ROOT='/Users/johnpaulroche/coding projects/Racing/wt-master';
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/722965113166/scratchpad/.profile-pba'+process.pid;
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid,wait=new Map,errs=[];
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}
 else if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,400))}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;await c('Runtime.enable');
 await c('Page.navigate',{url:encodeURI('file://'+ROOT+'/routes/pisces/The-13th-Sign-Pisces.html')+'#alone&audit'});
 for(let i=0;i<300;i++){if(await e('window.ready===true').catch(()=>0))break;await sleep(200)}
 console.log(await e(`(()=>{const v=AUDIT.off.v.slice().sort((a,b)=>a-b);const med=v[v.length>>1];
  const cars=[...HOME_CARS.map(c=>['ku',c]),...PARK_HERE.map(c=>['own',c])].map(([w,c])=>{const [d,s]=AUDIT.near(c.p[0],c.p[1]);return {w,s:Math.round(s),d:+d.toFixed(1),lim:+roadLimit(s).toFixed(1),leg:tagAt(s).leg,mesh:c.mesh}}).filter(o=>o.s>=roadStart&&o.d<o.lim+1.2);
  return JSON.stringify({kuRoadMedianH:med,hits:AUDIT.hits,cars},null,0)})()`));
 if(errs.length)console.log('ERRORS',errs.join('\n'));
}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
