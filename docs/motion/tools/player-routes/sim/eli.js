// motion-player routes: Eli on foot by the keys, offline. node eli.js MODE '{scenario}' > log ; python3 -B ../../npc-routes/phases.py log
// MODE: old (Rivalry/Capricorn/Scorpio before: walk(h) at 1.5/3.6 m/s, clip by v>.25, separate phases), wave1 (Libra/Virgo/Aquarius before:
// the same walk(h), legs from npcLegs), new (../../../../../routes/shared/walker.js eliWalk + npcLegs).
// scenario: {m, a, segs:[{n (frames of 1/30 s), f, sd, run, cam}], block:[[s0,s1,x0,x1]]}. The page steps at 1/120 s, as the kit does.
const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow,log}=Math;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k));
const hsh=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)};const wrap=a=>atan2(sin(a),cos(a));
const mode=process.argv[2],sc=JSON.parse(process.argv[3]);const B=sc.block||[];
var free=(s,x)=>!B.some(([s0,s1,x0,x1])=>s>s0-.28&&s<s1+.28&&x>x0-.28&&x<x1+.28);
var PEOPLE_ON=[];var W={t:0};
const R=__dirname+'/../../../../../routes/shared/';const fs=require('fs');
eval(fs.readFileSync(R+'npcwalk.js','utf8').replace(/^const /gm,'var ').replace(/^function (\w+)/gm,'var $1=function $1'));
eval(fs.readFileSync(R+'walker.js','utf8').replace(/^const /gm,'var ').replace(/^function (\w+)/gm,'var $1=function $1'));
const model=sc.m||'w_eli',J=require(__dirname+'/../../../../../racekit/media/cast/'+model+'.json');
const I={stride:J.stride,runstride:J.runstride,clips:J.clips};var RIDER={who:{[model]:{I}}};
const p={model,player:1,s:0,x:0,a:sc.a||0,v:0,ph:{walk:.13,stand:.2,run:.13},w:{stand:1},go:null,aim:null,want:'stand',talk:0};
const action={};
function oldWalk(h){const a=action;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(!n){p.v=ease(p.v,0,10,h);return 0}
 const dir=W.camA+atan2(sd,f),run=!!a.boost,sp=run?3.6:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);return m}
function oldClips(h){const clip=p.v>.25?'walk':'stand';for(const k in I.clips){const on=k===clip?1:0;p.w[k]=ease(p.w[k]||0,on,7,h)}
 for(const k of ['walk','run'])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride:I.stride):0);p.ph.stand+=h/4}
const h=1/120;let f=0;
for(const g of sc.segs){for(let i=0;i<g.n*4;i++){
 Object.assign(action,{gas:g.f>0?g.f:0,brake:g.f<0?-g.f:0,right:g.sd>0?g.sd:0,left:g.sd<0?-g.sd:0,boost:g.run?1:0});W.camA=g.cam||0;W.t+=h;
 if(mode==='new'){const a=action;eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!!a.boost});npcCoast(p,h);npcLegs(p,h,I,'stand',7);p.ph.stand+=h/4}
 else{oldWalk(h);if(mode==='old')oldClips(h);else{npcCoast(p,h);npcLegs(p,h,I,'stand',7);p.ph.stand+=h/4}}
 if(i%4===3){const mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);
  console.log('f'+(f++)+' '+JSON.stringify({m:model,o:[p.x,p.s,0],y:p.a,mv,v:p.v,a:p.a,s:p.s,x:p.x,seg:g.name||''}))}}}
