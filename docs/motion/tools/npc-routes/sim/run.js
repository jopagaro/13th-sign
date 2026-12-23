// motion-npc-routes offline walker: node run.js WALKER.js '{scenario}' -> per-frame rows for ../feet.py (world X = p.x, Y = p.s, yaw = p.a)
// scenario: {m: model, s, x, a, pts:[[s,x],..], face, aim, n, speed, block:[[s0,s1,x0,x1]..]}
const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow}=Math;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k));
const hsh=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)};const wrap=a=>atan2(sin(a),cos(a));
const sc=JSON.parse(process.argv[3]);const B=sc.block||[];
const free=(s,x)=>!B.some(([s0,s1,x0,x1])=>s>s0-.28&&s<s1+.28&&x>x0-.28&&x<x1+.28);
var OLDV=false;var PEOPLE_ON=[];
eval(require('fs').readFileSync(process.argv[2],'utf8').replace(/^const /gm,'var '));
const model=sc.m||'w_vera',J=require(__dirname+'/../../../../../racekit/media/cast/'+model+'.json');
const I={stride:J.stride,runstride:J.runstride,clips:J.clips};
const p={model,s:sc.s??0,x:sc.x??0,a:sc.a||0,v:0,ph:{walk:.13,stand:.2},w:{stand:1},go:sc.pts?{pts:sc.pts,face:sc.face}:null,aim:sc.aim??null,speed:sc.speed||0};
const h=1/30;
for(let f=0;f<(sc.n||300);f++){let mv=0;if(p.go&&p.go.pts.length)mv=npcGo(p,h,I);else if(p.aim!=null)npcTurn(p,p.aim,h,NPCW.turn);else npcCoast(p,h);
 p.v=OLDV?ease(p.v,mv,10,h):mv;npcLegs(p,h,I,'stand',7);p.ph.stand+=h/4;
 const mv2=[];for(const k in p.w)if(p.w[k]>.01)mv2.push([k,p.ph[k]||0,p.w[k]]);
 console.log('f'+f+' '+JSON.stringify({m:model,o:[p.x,p.s,0],y:p.a,mv:mv2,v:p.v,a:p.a,s:p.s,x:p.x}))}
