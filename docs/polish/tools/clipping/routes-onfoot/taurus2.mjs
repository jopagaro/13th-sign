import {open} from '../cdp.mjs';import {run} from './lib.mjs';
const B=await open('routes/taurus/The-13th-Sign-Taurus.html#alone&m=saturday&s=vineyard',{extraWait:6000});
try{
 const ov=`{pt:(s,x,z)=>[x,s,YZ+z],free:(s,x)=>free(s,x,W.eli),blocks:()=>BLOCK,grid:{s0:38,s1:66,x0:-29,x1:-47,st:.4},red:1,marks:()=>PEOPLE_ON.filter(p=>!p.hide).map(p=>[p.s,p.x,p.model.replace(/^._/,''),'#0ff'])}`;
 await run(B,ov,[{n:'barn-inside',s:52,x:-38,h:4.4,f:120,z:0},{n:'barn-eye',eye:[46,-33,1.7, 47.9,-38.4,.6,60]}],'taurus');
}finally{await B.close()}
