// motion-player: how long a scripted walkTo (sim.to, arrival within 0.12 m) takes from standing, old copied controller vs STEER, by distance and by how far behind him the point is
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const STEER=require('../../../../people/steer.js');
const {sin,cos,atan2,hypot,exp,PI,abs}=Math,ease=(k,dt)=>1-exp(-k*dt),angd=(a,b)=>{let d=a-b;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d};
function run(newc,d,ang,dt=1/60){const p={x:0,y:0,h:0,vx:0,vy:0,v:0},to=[sin(ang)*d,cos(ang)*d];let t=0;
 while(t<12){const m=1,top=1.35,want=atan2(to[0]-p.x,to[1]-p.y),k=ease(6.5,dt);
  if(newc)STEER.move(p,{m,top,want,k,dt,to,ground:()=>0});else{p.vx+=(sin(want)*top-p.vx)*k;p.vy+=(cos(want)*top-p.vy)*k}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.v=hypot(p.vx,p.vy);t+=dt;if(hypot(to[0]-p.x,to[1]-p.y)<.12)return t;
  if(newc)STEER.turn(p,dt);else if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else p.h+=angd(want,p.h)*ease(8,dt)}return 99}
console.log('dist  angle  old s  new s  extra');
for(const d of [1,2,3,5])for(const a of [0,90,180]){const o=run(0,d,a*PI/180),n=run(1,d,a*PI/180);console.log(`${d} m  ${String(a).padStart(3)}  ${o.toFixed(2)}  ${n.toFixed(2)}  +${(n-o).toFixed(2)}`)}
