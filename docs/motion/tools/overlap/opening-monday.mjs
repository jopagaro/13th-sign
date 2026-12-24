// motion-cars (wave 3): the Opening's Monday car moves (opening/monday.js drive/stepDrives, copied), in node, against the car park's parked cars
// (courtyard/layout.js CARS) and each other, oriented boxes from the models' sizes. Frame: x east, y north, h from +y toward +x.
import {CP} from './unit.mjs';
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=a=>{a=(a+PI)%(2*PI);if(a<0)a+=2*PI;return a-PI},ease=(k,dt)=>1-Math.exp(-k*dt);
const curveOf=R=>{const P=[];for(let i=0;i<R.length-1;i++){const a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(R.length-1,i+2)];for(let k=0;k<16;k++){const t=k/16,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);P.push([f(0),f(1)])}}P.push(R[R.length-1]);const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 return {len:S[S.length-1],at(s){s=Math.max(0,Math.min(S[S.length-1]-1e-4,s));let i=S.findIndex(v=>v>s);if(i<1)i=1;const k=(s-S[i-1])/(S[i]-S[i-1]||1);return [mix(P[i-1][0],P[i][0],k),mix(P[i-1][1],P[i][1],k)]}}};
const SZ={porsche:[4.25,1.78],sedan:[4.8,1.85],suv:[4.8,1.95],aria:[4.25,1.9],tourer:[4.76,1.83]};
const box=k=>CP.corners(k.y,k.x,k.h,...SZ[k.mesh]);   // (s, x) = (y, x): CP's yaw a is measured from s toward x, as h is from y toward x
const parked=[{mesh:'sedan',x:-11.2,y:-35.2,h:PI/2+.02},{mesh:'suv',x:-11.1,y:-38.9,h:-PI/2+.015},{mesh:'porsche',x:11.3,y:-34.3,h:-PI/2-.02},{mesh:'sedan',x:11.2,y:-41.6,h:-PI/2+.03},{mesh:'suv',x:11.1,y:-45.4,h:PI/2-.02}];
function run(movers,T=40,dt=1/60){const drives=[];const all=[...new Set([...parked,...movers.map(m=>m.k)])];let t=0,worst={},slip=0;
 const start=(k,pts,{top=5,acc=2.5,brake=3,rev=false,v0=0}={})=>drives.push({k,c:curveOf([[k.x,k.y],...pts]),s:0,v:v0,top,acc,brake,rev});
 const q=movers.slice();
 while(t<T){for(const m of q)if(!m.go&&t>=m.t0){m.go=1;start(m.k,m.pts,m.o)}
  for(const d of [...drives]){const left=d.c.len-d.s,top=Math.min(d.top,Math.sqrt(2*d.brake*Math.max(0,left))+.08);d.v+=clamp(top-d.v,-d.brake*1.6*dt,d.acc*dt);d.s+=d.v*dt;
   const a=d.c.at(d.s-.9),b=d.c.at(d.s+.9),p=d.c.at(d.s);const ox=d.k.x,oy=d.k.y;d.k.x=p[0];d.k.y=p[1];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.25){const h=Math.atan2(b[0]-a[0],b[1]-a[1])+(d.rev?PI:0);d.k.h+=wrap(h-d.k.h)*ease(9,dt)}
   const mv=Math.hypot(d.k.x-ox,d.k.y-oy);if(mv>.005){let s_=Math.abs(wrap(Math.atan2(d.k.x-ox,d.k.y-oy)-d.k.h));s_=Math.min(s_,PI-s_);slip=Math.max(slip,s_)}
   if(left<.02){drives.splice(drives.indexOf(d),1);if(d.k.unprop){all.splice(all.indexOf(d.k),1)}}}
  t+=dt;for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const d=CP.sat(box(all[i]),box(all[j]));const k=all[i].n+' x '+all[j].n;if(d>(worst[k]||0)){worst[k]=+d.toFixed(3);worst[k+' t']=+t.toFixed(2)}}}
 return {worst,slip:+(slip*180/PI).toFixed(1)}}
for(const p of parked)p.n=p.mesh+'@'+p.x+','+p.y;
// Monday 7:41: the 911 down the lane, in at the gate, forward, then back into its bay (BAY -11,-48.6 facing east)
const P={n:'911',mesh:'porsche',x:-27,y:-42.6,h:PI/2};
console.log('== Monday 911 in and back into its bay',JSON.stringify(run([{k:P,t0:0,pts:[[-18.35,-42.5]],o:{top:3.2,brake:1.6,v0:3}},
 {k:P,t0:4.6,pts:[[-15.2,-42.5],[-11,-42.5],[-7.6,-41.8],[-5.2,-40.4]],o:{top:2.6,acc:1.4,brake:1.6,v0:.4}},{k:P,t0:12,pts:[[-6.5,-41.3],[-7.5,-43.1],[-8.2,-45.6],[-9.2,-47.9],[-10.15,-48.5],[-11,-48.6]],o:{top:1.5,acc:1.1,brake:1.2,rev:true}}],30)));
// Marina's Aria away from the turning circle, the Jaguar after it a few seconds later (Pem walks to it: about 3.5 s)
for(const dj of [2,3.5,5]){const M={n:'marina',mesh:'aria',x:1.7,y:-71.1,h:0,unprop:1},J={n:'jag',mesh:'tourer',x:4.3,y:-59.7,h:PI/2,unprop:1};parked.push(J);
 console.log('== Monday Marina, then the Jaguar',dj,'s later',JSON.stringify(run([{k:M,t0:0,pts:[[1.9,-66.5],[3.6,-63.1],[9,-61.8],[22,-61.6],[60,-62]],o:{top:13,acc:6.5,brake:20}},{k:J,t0:dj,pts:[[9,-60.4],[22,-61.0],[60,-61.6]],o:{top:11,acc:4.5,brake:20}}],14)));parked.pop()}
// motion-cars: Marina's line a little further south past the Jaguar's nose (same start, same way out)
if(process.argv[2]==='try')for(const pts of [[[1.9,-66.5],[3.6,-63.6],[9,-62.4],[22,-61.9],[60,-62]],[[1.9,-66.5],[3.4,-63.9],[9,-62.6],[22,-62],[60,-62]],[[1.8,-66.8],[3.3,-64.2],[9,-62.7],[22,-62],[60,-62]]]){
 const M={n:'marina',mesh:'aria',x:1.7,y:-71.1,h:0,unprop:1},J={n:'jag',mesh:'tourer',x:4.3,y:-59.7,h:PI/2,unprop:1};parked.push(J);
 // clearance: the least distance between the boxes (negative overlap)
 console.log('try',JSON.stringify(pts),JSON.stringify(run([{k:M,t0:0,pts,o:{top:13,acc:6.5,brake:20}}],8)));parked.pop()}
