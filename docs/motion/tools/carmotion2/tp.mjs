// node tp.mjs: fit a three-point turn for the Regents' cars outside the Rivalry gates into the room their old U-turn used (x -4.6 .. 4.6 incl. corners)
const {sin,cos,tan,abs,hypot,max,min,PI}=Math;
import {readFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const pre=readFileSync(path.join(HERE,'../carmotion/unit.mjs'),'utf8').match(/const pre=`([\s\S]*?)`;/)[1];
const CP=new Function(pre+readFileSync(path.join(ROOT,'routes/shared/carpath.js'),'utf8')+';return CARPATH')();
function env(M){let lo=1e9,hi=-1e9,smin=1e9,smax=-1e9,t=0;while(!M.done&&t<60){CP.step(M,1/60);t+=1/60;for(const [u,v] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const cs=M.s+v*2.2*cos(M.a)-u*.95*sin(M.a),cx=M.x+v*2.2*sin(M.a)+u*.95*cos(M.a);lo=min(lo,cx);hi=max(hi,cx);smin=min(smin,cs);smax=max(smax,cs)}}return {lo,hi,smin,smax,t,end:[M.s,M.x,M.a*180/PI]}}
// the old U: points as routes/rivalry/story.js goOut, from (0, 3.7)
{const s=0,x=3.7,P=[[s,x],[s+4.5,x-.8],[s+7.5,x-3.2],[s+7.8,x-6.2],[s+5,x-8.2],[s,x-8],[s-8,x-6.2],[-40,-1.8]];let lo=1e9,hi=-1e9;for(const p of P){lo=min(lo,p[1]);hi=max(hi,p[1])}console.log('old U centre line x',lo,hi)}
const best=[];
for(const R of [5.2,5.6])for(let p1=1.0;p1<=2.0;p1+=.05)for(let p2=.3;p2<=1.5;p2+=.05){const legs=CP.threePoint({s:0,x:3.7,a:0},{side:-1,R,p1,p2,out:4});
 legs[2].pts.push([-20,-1.8],[-40,-1.8]);const e=env(CP.manoeuvre(legs,{s:0,x:3.7,a:0,v:0}));if(e.lo>-6&&e.hi<5.2)best.push([e.t,R,p1.toFixed(2),p2.toFixed(2),e.lo.toFixed(2),e.hi.toFixed(2),e.smin.toFixed(1),e.smax.toFixed(1)])}
best.sort((a,b)=>a[0]-b[0]);console.log(best.slice(0,12).map(r=>r.join(' ')).join('\n'));
for(const [p1,p2] of [[1.25,1.05],[.9,1.2],[1.4,1.4]]){const legs=CP.threePoint({s:0,x:3.7,a:0},{side:-1,R:5.6,p1,p2,out:4});legs[2].pts.push([-20,-1.8],[-40,-1.8]);console.log(p1,p2,JSON.stringify(env(CP.manoeuvre(legs,{s:0,x:3.7,a:0,v:0}))))}
