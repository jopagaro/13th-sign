import {open,sleep} from '../cdp.mjs';import {top,snap,SHOTS} from './lib.mjs';
const B=await open('routes/taurus/The-13th-Sign-Taurus.html#alone&m=saturday&s=vineyard',{extraWait:6000});
try{
 console.log(await B.e(`JSON.stringify({ph:W.ph,beat:W.beat,eli:W.eli&&[W.eli.s,W.eli.x],YZ,nb:BLOCK.length,people:PEOPLE_ON.map(p=>[p.model,+p.s.toFixed(1),+p.x.toFixed(1),p.hide?1:0])})`));
 const ov=`{pt:(s,x,z)=>[x,s,YZ+z],free:(s,x)=>free(s,x,W.eli),blocks:()=>BLOCK,grid:{s0:-55,s1:80,x0:-2,x1:-60,st:.5},red:1,marks:()=>PEOPLE_ON.filter(p=>!p.hide).map(p=>[p.s,p.x,p.model.replace(/^._/,''),'#0ff']),label:'%L'}`;
 for(const [n,cy,cx,h] of [['lot',-20,-24,40],['table',18,-30,26],['barn',52,-38,30]]){await top(B,{cx,cy,cz:await B.e('YZ'),h},ov.replace('%L','taurus vineyard: '+n+' (green=walkable, yellow=BLOCK)'));await snap(B,SHOTS+'taurus-top-'+n+'.png',2500)}
}finally{await B.close()}
