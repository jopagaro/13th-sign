import {spawn} from 'node:child_process';import {readFileSync,writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const exe=process.env.CHROME_HEADLESS_SHELL||process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const proc=spawn(exe,['--headless','--mute-audio','--single-process','--in-process-gpu','--no-first-run','--disable-background-networking','--remote-debugging-pipe','--user-data-dir='+process.cwd()+'/testprofile'+process.pid,'--disable-extensions','--enable-unsafe-swiftshader','--no-default-browser-check','--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','inherit','pipe','pipe']});
let n=0,a='',s,wait=new Map;proc.stdio[4].on('data',b=>{a+=b;let i;while((i=a.indexOf('\0'))>=0){let m=JSON.parse(a.slice(0,i));a=a.slice(i+1);if(m.id)wait.get(m.id)(m.result||m.error),wait.delete(m.id);else if(m.method?.includes('exception')||m.method?.includes('consoleAPICalled'))console.error(JSON.stringify(m.params).slice(0,850))}});
function c(method,params={}){return new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:s,method,params})+'\0')})}
let targetId=(await c('Target.createTarget',{url:'about:blank'})).targetId;
s=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
await c('Runtime.enable');await c('Page.bringToFront');
async function e(expression){let x=await c('Runtime.evaluate',{expression,userGesture:!!process.env.LIVE,awaitPromise:true,returnByValue:true}); if(x.exceptionDetails)throw Error(x.exceptionDetails.exception?.description); return x.result?.value}
console.log(await e("var g=document.createElement('canvas').getContext('webgl2');g&&g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)"));
if(process.argv.length>2){await c('Page.navigate',{url:pathToFileURL(process.argv[2]).href+(process.env.LIVE?'':'?test')});await new Promise(r=>setTimeout(r,300));await eval('(async()=>{'+readFileSync(process.argv[3],'utf8')+'})()')}
proc.kill();
