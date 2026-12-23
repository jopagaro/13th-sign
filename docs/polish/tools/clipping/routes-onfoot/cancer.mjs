import {open,sleep} from '../cdp.mjs';import {run} from './lib.mjs';
const step=process.argv[2]||'solarium';
const B=await open('routes/cancer/The-13th-Sign-Cancer.html#alone&m=saturday&s='+step,{extraWait:9000});
try{
 console.log(await B.e(`JSON.stringify({ph:W.ph,beat:W.beat,eli:W.eli&&[W.eli.s,W.eli.x],nb:BLOCK.length})`));
 const ov=`{pt:(s,x,z)=>at(s,x,zAt(s,x)+z),free:(s,x)=>free(s,x,W.eli),blocks:()=>BLOCK,grid:{s0:-56,s1:25,x0:-5,x1:-60,st:.5},red:1,marks:()=>PEOPLE_ON.filter(p=>!p.hide).map(p=>[p.s,p.x,p.model.replace(/^._/,''),'#0ff'])}`;
 await run(B,ov,[{n:'lot',s:-16,x:-16,h:34},{n:'deck-south',s:-32,x:-44,h:30},{n:'deck-north',s:4,x:-44,h:30}],'cancer-'+step);
}finally{await B.close()}
