// motion-eli: the turn lean, offline. Eli's real chain (elimotion.js's RIDER.stand wrapper -> Motion) walked or run round circles and through 45/90/180 degree
// turns; per case: the body's side tilt in degrees (head against pelvis, + = into the turn), the actor's roll, how far the pelvis sits off the feet's
// middle sideways, and the planted-shoe slide. Both the road (EMO as it is) and Motion bare (what the school's formula gives: EMO's lean off).
//   node docs/motion/tools/eli-motion/lean.cjs
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../../../../';
function make(bare){
 const ctx={console,Math,Float32Array,Int16Array,Uint8Array,Array,Object,JSON,Promise,atob:s=>Buffer.from(s,'base64').toString('binary'),queueMicrotask};vm.createContext(ctx);
 vm.runInContext(`const {sin,cos,PI,max,min,hypot,floor,sqrt,atan2,abs,exp,sign,round}=Math;const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};`,ctx);
 let src=null;
 for(const [f,s] of [['opening/people/motion/motion.js'],['routes/shared/elimotion-data.js'],['routes/shared/elimotion.js',src]])vm.runInContext((s||fs.readFileSync(R+f,'utf8')).replace(/^const (Motion|ELIMD|EMO)=/mg,'var $1='),ctx);
 const I=JSON.parse(fs.readFileSync(R+'racekit/media/cast/w_eli.json')),b=fs.readFileSync(R+'racekit/media/cast/w_eli.bin');
 ctx.who={w_eli:{moves:new Int16Array(b.buffer.slice(b.byteOffset+I.at,b.byteOffset+b.length)),I}};
 vm.runInContext(`var W={t:0,eli:{model:'w_eli',s:0,x:0,a:0,v:0,w:{stand:1},ph:{}}};var RIDER={on:true,who,stand:()=>true};`,ctx);return ctx}
function run(ctx,path){const A0=()=>ctx.EMO.actor();const p=ctx.W.eli,dt=1/60;let prev=null,maxIn=0,maxOut=0,maxRoll=0,pelOff=0,slide=0;
 for(let i=0;i<path.n;i++){const q=path.at(i*dt);p.x=q[0];p.s=q[1];ctx.W.t+=dt;
  const h=q[2],root=[cos(-h),sin(-h),0,0,-sin(-h),cos(-h),0,0,0,0,1,0,q[0],q[1],0,1];ctx.RIDER.stand('w_eli',root,null,{moves:[['stand',0,1]]});
  const A=A0();if(!A||i<30)continue;const pe=A.joint('pelvis').p,hd=A.joint('Head').p,fx=sin(h),fy=cos(h),rx=fy,ry=-fx,turn=q[3]||0;
  const side=((hd[0]-pe[0])*rx+(hd[1]-pe[1])*ry)*Math.sign(turn||1),ang=Math.atan2(side,hd[2]-pe[2])*57.3;if(turn){maxIn=Math.max(maxIn,ang);maxOut=Math.min(maxOut,ang)}
  maxRoll=Math.max(maxRoll,Math.abs(A.roll)*57.3);const L=A.F.map(f=>f.at&&f.k>=0?f.at[f.k]:null);
  const mid=[(A.joint('ball_l').p[0]+A.joint('ball_r').p[0])/2,(A.joint('ball_l').p[1]+A.joint('ball_r').p[1])/2];pelOff=Math.max(pelOff,Math.abs((pe[0]-mid[0])*rx+(pe[1]-mid[1])*ry));
  if(prev)for(const k of [0,1])if(A.F[k].on&&prev.on[k]&&A.F[k].k===prev.k[k]&&L[k]&&prev.L[k])slide+=Math.hypot(L[k][0]-prev.L[k][0],L[k][1]-prev.L[k][1]);
  prev={on:A.F.map(f=>f.on),k:A.F.map(f=>f.k),L:L.map(v=>v&&[...v])}}
 return `tilt into ${maxIn.toFixed(1)} / out ${(-maxOut).toFixed(1)} deg, |roll| ${maxRoll.toFixed(1)} deg, pelvis off feet ${pelOff.toFixed(3)} m, slide ${slide.toFixed(3)} m`}
const {sin,cos,PI}=Math;
// a right-hand circle of radius r at speed v (heading increases: clockwise seen from above, the centre to his right)
const circle=(v,r,T=8)=>({n:T*60,at:t=>{const h=v/r*t;return [r-r*cos(h),r*sin(h),h,1]}});
// straight, then a turn of D radians (right) taken the school's way (heading chasing the new course at 11/s while the velocity eases at k), then straight
const turn=(v,D,k=6.5,T=5)=>{const P=[];let x=0,y=0,vx=0,vy=v,h=0;for(let i=0;i<T*60;i++){const t=i/60,want=t<1.5?0:D;const tx=Math.sin(want)*v,ty=Math.cos(want)*v;vx+=(tx-vx)*(1-Math.exp(-k/60));vy+=(ty-vy)*(1-Math.exp(-k/60));
 x+=vx/60;y+=vy/60;const sp=Math.hypot(vx,vy),h0=h;if(sp>.25){let e=Math.atan2(vx,vy)-h;e=Math.atan2(Math.sin(e),Math.cos(e));h+=e*(1-Math.exp(-11/60))}P.push([x,y,h,Math.sign(h-h0)])}return {n:P.length,at:t=>P[Math.min(P.length-1,Math.round(t*60))]}};
(async()=>{const road=make(false),bare=make(true);await new Promise(r=>setTimeout(r,5));
 const cases=[['walk circle r=0.7 (1.9 rad/s, the road camera)',circle(1.35,.7)],['walk circle r=1.05 (1.3 rad/s, the school camera)',circle(1.35,1.05)],['run circle r=4',circle(4,4)],['run circle r=2.5',circle(4,2.5)],
  ['walk 45',turn(1.35,PI/4)],['walk 90',turn(1.35,PI/2)],['walk 180',turn(1.35,PI*.999)],['run 45',turn(4,PI/4,4.5)],['run 90',turn(4,PI/2,4.5)],['run 180',turn(4,PI*.999,4.5)]];
 for(const [nm,P] of cases){for(const k of ['road','bare']){const c=k==='road'?road:bare;c.EMO.st.A=null;c.EMO.st.v1=k==='bare';c.EMO.st.t=null;c.W.t=0;console.log((k==='road'?'now ':'old ')+nm.padEnd(50),run(c,P))}}})();
