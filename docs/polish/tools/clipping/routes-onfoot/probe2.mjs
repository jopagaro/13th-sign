import {open} from '../cdp.mjs';import {probe} from './lib.mjs';
const PI=Math.PI;
const jobs={
 taurus:['routes/taurus/The-13th-Sign-Taurus.html#alone&m=saturday&s=vineyard','W.eli',async B=>{
   await probe(B,'W.eli',{n:'barn-911-nose',s:47.9,x:-33.2,camA:-PI/2,ms:2200},'taurus');
   await probe(B,'W.eli',{n:'barn-sheet-nose',s:52.5,x:-33.2,camA:-PI/2,ms:2200},'taurus');}],
 sagittarius:['routes/sagittarius/The-13th-Sign-Sagittarius.html#alone&m=saturday&s=cake','W.eli',async B=>{
   console.log(await B.e(`JSON.stringify({gt:[CARS.gt.s,CARS.gt.x,CARS.gt.a,CARS.gt.show,CARS.gt.lot],r:[r.s,r.x,r.yaw,r.v],blocksGT:BLOCK.filter(b=>b[0]<34&&b[1]>32&&b[3]<-9&&b[2]>-10.5),ph:W.ph,beat:W.beat})`));
   const pre='W.eli.sitting=0;W.eli.once=null;delete SEATED.eli';
   await probe(B,'W.eli',{n:'gt-nose',s:27.5,x:-9.6,camA:0,ms:2600,pre},'sagittarius');
   await probe(B,'W.eli',{n:'porsche-nose',s:45.5,x:-11.6,camA:PI,ms:2600,pre},'sagittarius');}],
 capricorn:['routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn-gate','W.eli',async B=>{
   console.log(await B.e(`JSON.stringify({ph:W.ph,r:[r.s,r.x,r.yaw],GATE,blocks:BLOCK.filter(b=>Math.abs(b[0]-r.s)<6)})`));
   const R=await B.e('[r.s,r.x,r.yaw]');
   await probe(B,'W.eli',{n:'gate-porsche-tail',s:R[0]+6.5,x:R[1],camA:PI,ms:3000},'capricorn');
   await probe(B,'W.eli',{n:'gate-porsche-side',s:R[0],x:R[1]-4,camA:PI/2,ms:2600},'capricorn');}],
 virgo:['routes/virgo/The-13th-Sign-Virgo.html#alone&m=saturday&s=virgo-kerb','W.eli',async B=>{
   console.log(await B.e(`JSON.stringify({ph:W.ph,beat:W.beat,ALT,eli:[W.eli.s,W.eli.x]})`));
   await probe(B,'W.eli',{n:'rope',s:7.0,x:10.5,camA:PI,ms:2600},'virgo');
   await probe(B,'W.eli',{n:'hydrant',s:-13.5,x:8.1,camA:PI,ms:2400},'virgo');
   await probe(B,'W.eli',{n:'newsbox',s:-21.5,x:8.3,camA:PI,ms:2400},'virgo');}],
 leo:['routes/leo/The-13th-Sign-Leo.html#alone&m=saturday&s=leo-plaza','W.eli',async B=>{
   console.log(await B.e(`JSON.stringify({ph:W.ph,beat:W.beat,alt:[sBack(8850),sBack(8950)],eli:[W.eli.s,W.eli.x]})`));
   await probe(B,'W.eli',{n:'lawn',s:30,x:33,camA:PI/2,ms:2500},'leo');
   await probe(B,'W.eli',{n:'column-cam',s:2,x:31.9,camA:-PI/2,ms:150},'leo');
   await probe(B,'W.eli',{n:'tree-cam',s:-9,x:17.3,camA:PI/2,ms:150},'leo');}],
};
for(const k of process.argv[2].split(',')){const [url,E,fn]=jobs[k];let B;
 try{B=await open(url,{extraWait:9000});await fn(B)}catch(e){console.log(k,'FAILED',e.message)}finally{if(B)await B.close()}}
