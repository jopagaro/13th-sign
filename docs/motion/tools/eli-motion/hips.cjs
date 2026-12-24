// motion-eli: hip movement while he walks and runs straight (the user: no hip sway, nothing "runway-ish"). Road Eli's real chain (elimotion.js -> Motion),
// 6 s straight at each speed; prints the pelvis's side-to-side travel (peak to peak, cm), its roll (hip drop, degrees peak to peak, from the line between the
// thighs) and its yaw swing, after the first 2 s.   node docs/motion/tools/eli-motion/hips.cjs
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../../../../';
const ctx={console,Math,Float32Array,Int16Array,Uint8Array,Array,Object,JSON,Promise,atob:s=>Buffer.from(s,'base64').toString('binary'),queueMicrotask};vm.createContext(ctx);
vm.runInContext(`const {sin,cos,PI,max,min,hypot,floor,sqrt,atan2,abs,exp,sign,round}=Math;const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};`,ctx);
for(const f of ['opening/people/motion/motion.js','routes/shared/elimotion-data.js','routes/shared/elimotion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8').replace(/^const (Motion|ELIMD|EMO)=/mg,'var $1='),ctx);
const I=JSON.parse(fs.readFileSync(R+'racekit/media/cast/w_eli.json')),b=fs.readFileSync(R+'racekit/media/cast/w_eli.bin');
ctx.who={w_eli:{moves:new Int16Array(b.buffer.slice(b.byteOffset+I.at,b.byteOffset+b.length)),I}};
vm.runInContext(`var W={t:0,eli:{model:'w_eli',s:0,x:0,a:0,v:0,w:{stand:1},ph:{}}};var RIDER={on:true,who,stand:()=>true};`,ctx);
setTimeout(()=>{const B=ctx.EMO.BODY.bones;console.log('thighs:',B.filter(n=>/thigh|upleg|UpLeg/i.test(n)).join(' '));
 for(const v of [.85,1.35,1.8,2.7,4]){ctx.EMO.st.A=null;ctx.EMO.st.t=null;ctx.W.t=0;const p=ctx.W.eli;let y=0;const xs=[],rolls=[],yaws=[];
  for(let i=0;i<360;i++){y+=v/60;ctx.W.t+=1/60;const root=[1,0,0,0,0,1,0,0,0,0,1,0,0,y,0,1];ctx.RIDER.stand('w_eli',root,null,{moves:[['stand',0,1]]});
   if(i<120)continue;const A=ctx.EMO.actor(),L=A.joint(B.find(n=>/thigh_l|upleg_l|LeftUpLeg/i.test(n))).p,Rr=A.joint(B.find(n=>/thigh_r|upleg_r|RightUpLeg/i.test(n))).p,pe=A.joint('pelvis').p;
   xs.push(pe[0]);rolls.push(Math.atan2(L[2]-Rr[2],Math.hypot(L[0]-Rr[0],L[1]-Rr[1]))*57.3);yaws.push(Math.atan2(Rr[1]-L[1],Rr[0]-L[0])*57.3)}
  const pp=a=>Math.max(...a)-Math.min(...a);console.log(`${v.toFixed(2)} m/s  pelvis side travel ${(pp(xs)*100).toFixed(1)} cm  hip drop (roll) ${pp(rolls).toFixed(1)} deg  hip yaw swing ${pp(yaws).toFixed(1)} deg`)}},5);
