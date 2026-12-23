import {open} from '../cdp.mjs';import {probe} from './lib.mjs';
const B=await open('routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry-terms',{extraWait:9000});
try{
 for(let i=0;i<40&&await B.e(`W.beat!=='totripp'`);i++)await new Promise(r=>setTimeout(r,500));
 console.log(await B.e(`JSON.stringify({beat:W.beat,r:[r.s,r.x],blocks:BLOCK.map(b=>b.map(v=>+v.toFixed(2))),cars:Object.entries(CARS).map(([k,c])=>[k,c.s,c.x,c.show,c.moving]),M_gate:M.gate})`));
 const E='W.P.ELI';
 await probe(B,E,{n:'porsche',s:-14,x:4.2,camA:Math.PI/2,ms:1600},'rivalry');
 await probe(B,E,{n:'smalltable2',s:-24.8,x:-9.0,camA:-Math.PI/2,ms:2600},'rivalry');
 await probe(B,E,{n:'planter',s:-14.8,x:-9.2,camA:-Math.PI/2,ms:1800},'rivalry');
 await probe(B,E,{n:'housewall',s:-30,x:-12,camA:-Math.PI/2,ms:3500},'rivalry');
 await probe(B,E,{n:'phantom',s:0,x:5,camA:Math.PI,ms:0,shotAfter:false},'rivalry');
 await probe(B,E,{n:'phantom2',s:0,x:5,camA:-Math.PI/2,ms:2500},'rivalry');
}finally{await B.close()}
