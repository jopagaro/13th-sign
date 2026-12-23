// motion-player (player-engines): Eli's controller + Motion actor in node, old controller vs STEER, old motion.js vs new.
//   node docs/motion/tools/player-engines/steer_test.mjs [old|new controller] [motion.js path]      (run from wt-master)
// Drives the page controller (the copied update() lines, no walls) and feeds the Motion actor as EliActor does; measures heading rate, time to face, feet.
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
const CTL=process.argv[2]||'new',MJ=process.argv[3]||'opening/people/motion/motion.js';
const Motion=require(fs.realpathSync(MJ));global.Motion=Motion;const STEER=require(fs.realpathSync('people/steer.js'));
const D='opening/people/motion/',info=JSON.parse(fs.readFileSync(D+'motion.json')),bin=fs.readFileSync(D+'motion.bin'),sk=JSON.parse(fs.readFileSync(D+'skeleton.json'));
const LIB=Motion.load(info,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),BODY=Motion.body(sk);
const {hypot,sin,cos,atan2,PI,abs,max,min,exp}=Math,ease=(k,dt)=>1-exp(-k*dt),angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
let kerbG=null;const WALK=1.35,RUN=4.0,LEG=[34,38];
const pg=(P,i)=>[P[i*3],P[i*3+1],P[i*3+2]],qg=(Q,i)=>[Q[i*4],Q[i*4+1],Q[i*4+2],Q[i*4+3]],sb=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],ad=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
function shoes(a){const out=[];for(const i of [0,1]){const f=LEG[i]+2,b=a.B.bind,s=a.shoe[i];const heel=ad(pg(a.P,f),Motion.qrot(qg(a.Q,f),sb(s[0],pg(b,f)))),ball=ad(pg(a.P,f+1),Motion.qrot(qg(a.Q,f+1),sb(s[1],pg(b,f+1))));out.push([a.toWorld(heel),a.toWorld(ball)])}return out}
// one frame of the page controller: input (want, m, run) -> p
function ctl(p,dt,inp,ground){const m=inp.m,run=inp.run,top=(run?RUN:WALK)*m,want=inp.want,v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 if(CTL==='old'){p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k}else STEER.move(p,{m,top,want,k,dt,ground,to:inp.to});
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.v=hypot(p.vx,p.vy);p.z+=((ground?ground(p.x,p.y):0)-p.z)*ease(14,dt);
 const h0=p.h;if(CTL==='old'){if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt)}else STEER.turn(p,dt);return angd(p.h,h0)/dt}
function run(name,{hz=60,T=4,input,ground=null,warm=.6,from=0,ramp=null}){const a=Motion.actor(LIB,BODY,{seed:3,tall:1.016,own:'_b',ground:ground||(()=>0)}),p={x:0,y:0,z:0,h:0,vx:0,vy:0,v:0};
 let kp=null,kj=0,kt=0,t=0,peak=0,face=null,prev=null,slide=[],twist=0,cross=9,first=null,path=0,pz=[],zz=0;const dt=1/hz,gz=ground||(()=>0);
 while(t<T){t+=dt;const inp=input(t,p);const om=ctl(p,dt,inp,ground);a.update(dt,p.x,p.y,p.z,p.h);
  if(t>from){peak=max(peak,abs(om));if(inp.face!==undefined&&face===null&&abs(angd(inp.face,p.h))<.17)face=t-from;if(first===null&&hypot(p.vx,p.vy)>.3)first=t-from;path+=hypot(p.vx,p.vy)*dt}
  const S=shoes(a);if(t>warm&&prev){for(const i of [0,1]){const [heel,ball]=S[i],[h0,b0]=prev[i],g=gz(ball[0],ball[1]);if(ball[2]-g<.01&&b0[2]-gz(b0[0],b0[1])<.01)slide.push(hypot(ball[0]-b0[0],ball[1]-b0[1])/dt);
    const f=a.F[i];if(f.on)twist=max(twist,abs(f.y))}
   // legs crossing: the left ankle should stay left of the right one, seen from his hips
   const rx=cos(p.h),ry=-sin(p.h),L=S[0][1],R=S[1][1],sep=(R[0]-L[0])*rx+(R[1]-L[1])*ry;if(t>from)cross=min(cross,sep)}
  {const kn=[34,38].map(i=>{const A=pg(a.P,i),K=pg(a.P,i+1),E=pg(a.P,i+2),u=sb(K,A),v=sb(E,K);return Math.acos(max(-1,min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/hypot(...u)/hypot(...v))))*180/PI});
   if(kp&&t>warm)for(const i of [0,1]){const j=abs(kn[i]-kp[i])*(1/60)/dt;if(j>kj){kj=j;kt=t}}kp=kn}
  if(t>from&&(!ramp||(p.y>2.4&&p.y<3.9))){const pe=a.joint('pelvis').p;pz.push(pe[2]-(ramp?ramp(pe[1]):p.z))}
  prev=S}
 slide.sort((x,y)=>x-y);const q=k=>slide.length?slide[Math.floor(k*(slide.length-1))]:0;
 let bob=0;if(pz.length>20){const s=pz.slice(Math.floor(pz.length*.3));bob=max(...s)-min(...s)}
 console.log(name.padEnd(34),'peak turn',peak.toFixed(1).padStart(5),'rad/s | faces in',face===null?'  -  ':face.toFixed(2).padStart(5),'s | moves at',first===null?' - ':first.toFixed(2),'s | path',path.toFixed(2),'m | planted twist',(twist*180/PI).toFixed(0).padStart(3),'deg | ankles min sep',(cross*100).toFixed(1).padStart(5),'cm | slide p90',q(.9).toFixed(3),'max',q(1).toFixed(2),'| knee jump',kj.toFixed(0),'deg@'+kt.toFixed(2),name.startsWith('stairs')?'| pelvis range '+(bob*100).toFixed(1)+' cm':'')}
console.log('controller',CTL,'motion',MJ);
const hold=(want,m=1,run=0,face=want)=>({want,m,run,face});
for(const hz of [30,60,144]){
 run(`reverse from standing ${hz}Hz`,{hz,T:3.5,from:1,input:t=>t<1?hold(0,0):hold(PI)});
}
run('turn 90 from standing',{T:3,from:1,input:t=>t<1?hold(0,0):hold(PI/2)});
run('turn 45 from standing',{T:3,from:1,input:t=>t<1?hold(0,0):hold(PI/4)});
run('walk then reverse',{T:4,from:2,input:t=>t<2?hold(0):hold(PI)});
// a scripted walk (story walkTo) to a point 3 m behind him: the path is the old one, only the heading is capped
run('scripted walk to a point behind',{T:3.5,from:1,input:(t,p)=>t<1?hold(0,0):{m:1,run:0,to:[0,-3],want:Math.atan2(-p.x,-3-p.y),face:PI}});
run('walk then 90',{T:4,from:2,input:t=>t<2?hold(0):hold(PI/2)});
run('run then reverse',{T:4.5,from:2,input:t=>t<2?hold(0,1,1):hold(PI,1,1)});
run('run then 90',{T:4.5,from:2,input:t=>t<2?hold(0,1,1):hold(PI/2,1,1)});
run('walk, stop, turn back',{T:5,from:2.6,input:t=>t<2?hold(0):t<2.6?hold(0,0):hold(PI)});
run('circle walking',{T:6,from:2,input:t=>hold(t*.9)});
const stairs=(x,y)=>y<2?0:y>2+10*.26?10*.17:Math.floor((y-2)/.26+1)*.17;
const up=y=>(y-2)*.17/.26,dn=y=>1.7-(y-2)*.17/.26;
run('stairs walk up',{T:5,from:1,ground:stairs,ramp:up,input:t=>hold(0)});
run('stairs run up',{T:4,from:.5,ground:stairs,ramp:up,input:t=>hold(0,1,1)});
const down=(x,y)=>stairs(x,-y);
run('stairs walk down',{T:5,from:.5,ground:(x,y)=>1.7-stairs(x,y),ramp:dn,input:t=>hold(0)});
run('stairs run down',{T:4,from:.5,ground:(x,y)=>1.7-stairs(x,y),ramp:dn,input:t=>hold(0,1,1)});
const kerb=kerbG=(x,y)=>y>2.5?.15:0;run('kerb run',{T:3,from:.5,ground:kerb,input:t=>hold(0,1,1)});
