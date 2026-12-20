import {mkdirSync} from 'node:fs';import {spawn} from 'node:child_process';import {readFileSync,writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const exe=process.env.CHROME_HEADLESS_SHELL||process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
mkdirSync('frames',{recursive:true});
const proc=spawn(exe,['--headless','--mute-audio','--single-process','--in-process-gpu','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+process.cwd()+'/frames/profile','--disable-extensions','--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu','--use-gl=angle','--no-default-browser-check','--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','inherit','pipe','pipe']});
let n=0,a='',s,wait=new Map;proc.stdio[4].on('data',b=>{a+=b;let i;while((i=a.indexOf('\0'))>=0){let m=JSON.parse(a.slice(0,i));a=a.slice(i+1);if(m.id)wait.get(m.id)(m.result||m.error),wait.delete(m.id);else if(m.method?.includes('exception')||m.method?.includes('consoleAPICalled'))console.error(JSON.stringify(m.params).slice(0,850))}});
function c(method,params={}){return new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:s,method,params})+'\0')})}
try{
let targetId=(await c('Target.createTarget',{url:'about:blank'})).targetId;
s=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
await c('Runtime.enable');await c('Page.bringToFront');
async function e(expression){let x=await c('Runtime.evaluate',{expression,userGesture:!!process.env.LIVE,awaitPromise:true,returnByValue:true}); if(x.exceptionDetails)throw Error(x.exceptionDetails.exception?.description); return x.result?.value}
console.log(await e("var g=document.createElement('canvas').getContext('webgl2');g&&g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)"));
const wait=ms=>new Promise(res=>setTimeout(res,ms));
const trial=process.argv.includes('--trial');
const road=process.argv[2]||'aries';
const src=JSON.parse(readFileSync('pages.json'))[road];
for(const variant of trial?['after']:['before','after']){
 const file=variant==='after'?'trial/'+road+'.html':src;
 await c('Page.navigate',{url:pathToFileURL(file).href+'?test'});
 await wait(450);
 for(let i=0;i<200&&!await e('window.ready');i++)await wait(100);
 if(!await e('window.ready'))throw Error(await e("document.querySelector('#status').textContent"));
 const frames={
  aries:[2,365,1090,2030,3050,3630],
  'going-home':[12,980,2020,2500,3450,5480],
  gemini:[10,455,1140,1740,2810,3460],
  'altair-to-siberia':[25,565,1080,1770,2150,2790],
  'keep-up':[130,840,1590,3240,4870,7490]
 }[road];
 for(const [i,s] of frames.entries()){
  const shot=await e(`(()=>{
   const q=fresh();q.s=${s};q.v=32;q.time=15;q.brake=${i%2};q.x=1;
   if(q.p)q.p=BIKE.fresh(q.s,q.x);
   q.o.forEach((o,i)=>{o.s=q.s+12+i*13;o.x=-1.6+1.5*i;o.v=35});
   r=q;clock=36;
   paint(clock,q,0,'play',true);
   const x=document.createElement('canvas');x.width=1280;x.height=720;
   const g=x.getContext('2d');g.drawImage(scene,0,0);g.drawImage(hud,0,0);
   return x.toDataURL('image/jpeg',.97).split(',')[1]})()`);
  writeFileSync('frames/'+road+'-'+variant+i+'.jpg',Buffer.from(shot,'base64'));
 }
 console.log(road,variant);
}
}finally{proc.kill()}
