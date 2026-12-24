// motion-npc (wave 3): one route walker through routes/shared/npcwalk.js and then routes/shared/npcbody.js (stub RIDER/ACT), offline.
//   node body-sim.js '{scenario}' [off]  -> rows for feet2.py ('dq': the pose rider.js would draw); off: npcbody off (the page's clips as they are)
// scenario as ../npc-routes/sim/run.js: {m, s, x, a, pts, face, aim, n, speed}
const fs=require('fs'),G='/Users/johnpaulroche/coding projects/Racing/wt-master/';
const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow}=Math;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k));
const hsh=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)};const wrap=a=>atan2(sin(a),cos(a));
const sc=JSON.parse(process.argv[2]),OFF=process.argv[3]==='off';
var PEOPLE_ON=[],BLOCK=[],CARS={},W={t:0},r=undefined;
function free(){return true}
const model=sc.m||'w_vera',J=JSON.parse(fs.readFileSync(G+'racekit/media/cast/'+model+'.json')),bin=fs.readFileSync(G+'racekit/media/cast/'+model+'.bin');
const mv0=new Int16Array(bin.buffer.slice(bin.byteOffset+J.at,bin.byteOffset+bin.length-((bin.length-J.at)%2)));
let RAF=null;var requestAnimationFrame=cb=>{RAF=cb;return 1};
let got=null;var RIDER={on:1,who:{[model]:{moves:mv0,I:{...J,clips:{...J.clips}}}},stand:(n,root,air,o)=>{got=o.moves;return true}};
var ACT={stand:(p,M,air,o)=>RIDER.stand(p.model,M,air,o)};
eval(fs.readFileSync(G+'routes/shared/npcwalk.js','utf8').replace(/^const /gm,'var '));
eval(fs.readFileSync(G+'routes/shared/npcbody.js','utf8').replace(/^const /gm,'var '));
(async()=>{await new Promise(r=>setTimeout(r,0));if(!NBODY.on){console.error('npcbody did not start');process.exit(1)}if(OFF)NBODY.set(false);if(process.env.SKIP)for(const k of process.env.SKIP.split(','))NBODY.st.skip[k]=1;
 const I={stride:J.stride,runstride:J.runstride,clips:J.clips};
 const p={model,name:sc.name||model,s:sc.s??0,x:sc.x??0,a:sc.a||0,v:0,ph:{walk:.13,stand:.2},w:{stand:1},go:sc.pts?{pts:sc.pts,face:sc.face}:null,aim:sc.aim??null,speed:sc.speed||0};PEOPLE_ON.push(p);
 const h=1/30;let ts=1000;
 for(let f=0;f<(sc.n||300);f++){ts+=h*1000;W.t+=h;if(RAF){const c=RAF;RAF=null;c(ts)}
  let mv=0;if(p.go&&p.go.pts.length)mv=npcGo(p,h,I);else if(p.aim!=null)npcTurn(p,p.aim,h,NPCW.turn);else npcCoast(p,h);
  p.v=mv;npcLegs(p,h,I,'stand',7);p.ph.stand+=h/4;
  const mv2=[];for(const k in p.w)if(p.w[k]>.01)mv2.push([k,p.ph[k]||0,p.w[k]]);if(!mv2.length)mv2.push(['stand',0,1]);
  const c=cos(-p.a),s=sin(-p.a),root=[c,s,0,0,-s,c,0,0,0,0,1,0,p.x,p.s,0,1];
  got=null;ACT.stand(p,root,[0,0,0,0],{d:5,moves:mv2});
  const row={m:model,o:[p.x,p.s,0],y:p.a,mv:mv2,v:p.v,a:p.a,s:p.s,x:p.x};
  if(got&&got.length===1&&got[0][0]==='nb'){const E=RIDER.who[model].nb;row.dq=Array.from(RIDER.who[model].moves.subarray(E.at,E.at+256))}
  console.log('f'+f+' '+JSON.stringify(row))}})();
