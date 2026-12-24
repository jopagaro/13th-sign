// motion-eli: offline check of routes/shared/elimotion.js with the real data (no browser): a fake RIDER with w_eli's own moves.
// node docs/motion/tools/eli-motion/sim.cjs        prints the motion frame against w_eli's stand frame, and a walk's per-frame foot heights/slide
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../../../../';
const ctx={console,Math,Float32Array,Int16Array,Uint8Array,Float64Array,Array,Object,JSON,Promise,atob:s=>Buffer.from(s,'base64').toString('binary'),queueMicrotask};
vm.createContext(ctx);
vm.runInContext(`const {sin,cos,PI,max,min,hypot,floor,sqrt,atan2,abs,exp,sign}=Math;const clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};`,ctx);
for(const f of ['opening/people/motion/motion.js','routes/shared/elimotion-data.js','routes/shared/elimotion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8').replace(/^const (Motion|ELIMD|EMO)=/m,'var $1='),ctx);
const I=JSON.parse(fs.readFileSync(R+'racekit/media/cast/w_eli.json')),b=fs.readFileSync(R+'racekit/media/cast/w_eli.bin');
const moves=new Int16Array(b.buffer.slice(b.byteOffset+I.at,b.byteOffset+b.length));
ctx.got=[];ctx.who={w_eli:{moves,I}};
vm.runInContext(`var W={t:0,eli:{model:'w_eli',w:{stand:1},v:0}};var RIDER={on:true,who,stand:(n,root,air,o)=>{got.push(o.moves);return true}};`,ctx);
setTimeout(()=>{
 const E=ctx.EMO;console.log('EMO on',E.on);const p=ctx.W.eli,M=ctx.RIDER.who.w_eli;
 const rz=h=>[Math.cos(-h),Math.sin(-h),0,0,-Math.sin(-h),Math.cos(-h),0,0,0,0,1,0,0,0,0,1];
 const root=(x,y,h)=>{const m=rz(h);m[12]=x;m[13]=y;return m};
 // stand still 1 s, compare with the stand frame 0
 for(let i=0;i<60;i++){ctx.W.t+=1/60;ctx.RIDER.stand('w_eli',root(0,0,0),null,{moves:[['stand',0,1]]})}
 const W8=8*32,at=M.I.clips.motion[0]*W8;let worst=0;for(let bb=0;bb<32;bb++){let e=0,e2=0;for(let k=0;k<8;k++){e=Math.max(e,Math.abs(M.moves[at+bb*8+k]-moves[bb*8+k])/8192);e2=Math.max(e2,Math.abs(M.moves[at+bb*8+k]+moves[bb*8+k])/8192)}worst=Math.max(worst,Math.min(e,e2));if(Math.min(e,e2)>.05)console.log(' ',I.bones[bb],Math.min(e,e2).toFixed(3))}
 console.log('idle after 1 s vs stand frame 0: worst',worst.toFixed(3),'last moves',JSON.stringify(ctx.got[ctx.got.length-1]));
 // walk 3 s at 1.35 m/s, heading +y (compass 0), then stop: foot bone height (z of the foot DQ's translation) per frame
 const dqT=(j)=>{const q=[...M.moves.slice(j,j+8)].map(v=>v/8192),[x,y,z,w,a,b2,c,d]=q;return [2*(-d*x+a*w-b2*z+c*y),2*(-d*y+b2*w-c*x+a*z),2*(-d*z+c*w-a*y+b2*x)]};
 let y=0,v=0,log=[];for(let i=0;i<300;i++){const tv=i<180?1.35:0;v+=(tv-v)*(1-Math.exp(-(tv?6.5:9)/60));y+=v/60;ctx.W.t+=1/60;ctx.W.eli.v=v;ctx.RIDER.stand('w_eli',root(0,y,0),null,{moves:[['walk',0,1]]});
  const fl=dqT(at+I.bones.indexOf('footL')*8),fr=dqT(at+I.bones.indexOf('footR')*8);log.push([i,v.toFixed(2),(fl[1]+y).toFixed(3),fl[2].toFixed(3),(fr[1]+y).toFixed(3),fr[2].toFixed(3)])}
 for(const r of log.filter((r,i)=>i%10==0))console.log(r.join(' '));
},10);
