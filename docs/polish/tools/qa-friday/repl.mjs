// qa-friday: hold one headless page and take commands from files (for exploring a page by hand). node repl.mjs <dir>
// write <dir>/in/<n>.txt: a JS expression, or "go <rel>#<hash>", "shot <file>", "key <Code>", "quit"; the answer lands in <dir>/out/<n>.txt
import {browser,sleep} from '../transitions/cdp.mjs';import {mkdirSync,readdirSync,readFileSync,writeFileSync,appendFileSync,unlinkSync} from 'node:fs';
const D=process.argv[2];mkdirSync(D+'/in',{recursive:true});mkdirSync(D+'/out',{recursive:true});writeFileSync(D+'/log.txt','');
const B=await browser();const L=s=>appendFileSync(D+'/log.txt',new Date().toISOString().slice(11,19)+' '+s+'\n');
B.listeners.push(m=>{if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;L('EXC '+(d.exception?.description||d.text||'').slice(0,600).replace(/\n/g,' | '))}
 else if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))L('CONSOLE.'+m.params.type+' '+m.params.args.map(a=>a.value??a.description).join(' ').slice(0,400).replace(/\n/g,' | '));
 else if(m.method==='Page.frameNavigated'&&!m.params.frame.parentId)L('NAV '+decodeURI(m.params.frame.url).split('/').slice(-1)[0].slice(0,160))});
let auto=false,last=Date.now();
const tick=async()=>{if(!auto)return;try{await B.e(`(()=>{if(window.Sign13Choices&&Sign13Choices.active)return Sign13Choices.choose(0);if(window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active&&!Sign13.dialogue.walking)Sign13.input.inject('advance')})()`)}catch{}};
try{for(;;){await sleep(250);if(Date.now()-last>700){last=Date.now();await tick()}
 for(const f of readdirSync(D+'/in').sort()){const p=D+'/in/'+f;let cmd;try{cmd=readFileSync(p,'utf8').trim();unlinkSync(p)}catch{continue}let out;
  try{if(cmd==='quit'){writeFileSync(D+'/out/'+f,'bye');process.exit(0)}
   else if(cmd.startsWith('go '))out=await B.go(B.file(cmd.slice(3).split('#')[0],cmd.slice(3).split('#')[1]||'')).then(()=>B.ready(150000)).then(t=>'ready '+t);
   else if(cmd.startsWith('shot '))out=await B.shot(cmd.slice(5),80).then(()=>'shot');
   else if(cmd.startsWith('key '))out=await B.key(cmd.slice(4),cmd.slice(4)).then(()=>'key');
   else if(cmd==='auto on'||cmd==='auto off'){auto=cmd==='auto on';out=cmd}
   else out=JSON.stringify(await B.e(cmd));}catch(x){out='ERR '+String(x).slice(0,800)}
  writeFileSync(D+'/out/'+f,String(out))}}}finally{await B.close()}
