// motion-blur: is the racing blur off while Eli walks? loads a page, walks him with the film's setup, reports POST._foot and how often blur would run
import {start} from '../player/lib.mjs';import {readFileSync} from 'node:fs';
const [page,file]=process.argv.slice(2);const S=JSON.parse(readFileSync(file,'utf8'));
const B=await start(page,{extraWait:S.wait??6000});
await B.e(S.setup);
const r=await B.e(`(()=>{let on=0,phone=0,n=0;const e0=POST.end;POST.end=function(F,S,t){n++;if(F&&F.phone)phone++;return e0.apply(this,arguments)};
 for(let i=0;i<120;i++){(${JSON.stringify(S.each||'0')}).length&&eval(${JSON.stringify(S.each||'0')});action.gas=1;action.right=i>60?1:0;__adv(1)}
 POST.end=e0;return {foot:!!POST._foot,hook:typeof ewBlurHook,frames:n,phone:phone,ph:W.ph}})()`).catch(e=>String(e));
console.log(JSON.stringify(r));process.exit(0);
