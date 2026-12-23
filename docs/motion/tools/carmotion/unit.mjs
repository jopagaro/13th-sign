// node unit.mjs: carpath.js on its own (the kit's maths stubbed): legs, headings, steer against bicycle geometry, the stop
const {sin,cos,tan,abs,hypot,max,round,PI}=Math;
import {readFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const pre=`const {sin,cos,tan,sqrt,atan,atan2,abs,exp,hypot,min,max,floor,round,PI,sign,pow}=Math,TAU=2*PI;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k));
const tr=([x,y,z])=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
function mm(a,b){let t=[];for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)t.push(a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]);return t}
const heading=s=>0;`;
const CP=new Function(pre+readFileSync(path.join(ROOT,'routes/shared/carpath.js'),'utf8')+';return CARPATH')();
function run(name,M,h=1/60,T=60){let prev=null,worst={yawStep:0,bike:0,maxDecel:0,maxSteer:0,turnStill:0},t=0,log=[];
 while(!M.done&&t<T){CP.step(M,h);t+=h;if(prev){const da=CP.wrapA(M.a-prev.a),ds=hypot(M.s-prev.s,M.x-prev.x);worst.yawStep=max(worst.yawStep,abs(da)/h*180/PI);
   if(ds<1e-5&&abs(da)>1e-5)worst.turnStill++;
   if(ds>1e-4){const want=M.dir*ds/((M.o&&M.o.wb)||CP.WB)*tan(M.steer*CP.SU);worst.bike=max(worst.bike,abs(da-want)/ds)}
   worst.maxDecel=max(worst.maxDecel,-(M.v-prev.v)/h);worst.maxSteer=max(worst.maxSteer,abs(M.steer))}
  prev={a:M.a,s:M.s,x:M.x,v:M.v};if(round(t*60)%30===0)log.push([t.toFixed(1),M.i,M.state,M.s.toFixed(2),M.x.toFixed(2),(M.a*180/PI).toFixed(1),M.v.toFixed(2),M.steer.toFixed(2),M.brake].join(' '))}
 console.log('==',name,'t',t.toFixed(1),'end',M.s.toFixed(2),M.x.toFixed(2),(M.a*180/PI).toFixed(1),JSON.stringify(worst,(k,v)=>typeof v==='number'?+v.toFixed(3):v));if(process.env.V)console.log(log.join('\n'))}
run('three-point',CP.manoeuvre(CP.threePoint({s:0,x:3,a:0},{side:-1}),{s:0,x:3,a:0,v:0}));
run('park from 12 m/s, end on axis',CP.manoeuvre([{pts:[[0,1.5],[30,1.5],[40,2.6],[46,3.9]],end:0,top:9.5}],{s:0,x:1.5,a:.05,v:12}));
run('forward then reverse into a slot',CP.manoeuvre([{pts:[[0,4.6],[4,5.2]],top:2.5},{pts:[[4,5.2],[1,7],[0,8.26]],back:true,end:-.62,top:.8}],{s:-6,x:4.6,a:0,v:3}));
if(process.env.DBG){const M=CP.manoeuvre(CP.threePoint({s:0,x:3,a:0},{side:-1}),{s:0,x:3,a:0,v:0});let p=null,t=0;
 M.legs.forEach((L,i)=>console.log('leg',i,'len',L.P.len.toFixed(2),'kmax',L.P.kmax.toFixed(3),'R',(1/L.P.kmax).toFixed(2)));
 while(!M.done&&t<40){CP.step(M,1/60);t+=1/60;if(p){const da=CP.wrapA(M.a-p.a)*60*180/PI;if(abs(da)>80)console.log(t.toFixed(3),M.i,M.state,da.toFixed(0),M.v.toFixed(2),M.c.d.toFixed(3),M.steer.toFixed(2))}p={a:M.a}}}
if(process.env.DBG2){const M=CP.manoeuvre([{pts:[[0,4.6],[4,5.2]],top:2.5},{pts:[[4,5.2],[1,7],[0,8.26]],back:true,end:-.62,top:.8}],{s:-6,x:4.6,a:0,v:3});let p=null,t=0;
 while(!M.done&&t<40){CP.step(M,1/60);t+=1/60;if(p&&(p.v-M.v)*60>6.5)console.log(t.toFixed(3),M.i,M.state,p.v.toFixed(3),M.v.toFixed(3),M.c.d.toFixed(3),M.legs[M.i>=M.legs.length?M.legs.length-1:M.i].P.len.toFixed(3));p={v:M.v}}}

// Keep Up: Vera's Ducati past her gap, stop, paddled back into it (routes/keep-up/route.js veraLegs)
{const B={s:8895.55,x:8.26,yaw:-.62},R=2.5,b=-B.yaw,x1=6.4,L=(B.x-x1-R*(1-cos(b)))/sin(b),s1=B.s+R*sin(b)+L*cos(b),arc=CP.arc(s1,x1,PI,R,b,-1),o={s:8884,x:4.6,y:0,v:4};
 run('Vera into her gap (end '+B.s+' '+B.x+' -35.5)',CP.manoeuvre([{pts:[[o.s,o.x],[s1-2.5,x1-.25],[s1,x1]],top:max(2.5,Math.min(6,o.v)),end:0,brake:1.6,lat:1.5,pause:.9},{pts:[[s1,x1],...arc,[B.s,B.x]],back:true,end:B.yaw,top:.55,brake:.5,acc:.45,from:false}],{s:o.s,x:o.x,a:0,v:o.v,odo:o.s},{wb:1.43,maxSteer:2.4,holdBrake:2}))}
// Aquarius: past the place, stop, back into it (story.js driveStep)
{const v=6,c={s:-62,x:-6,a:-.3},d=Math.max(1.5,v*v/5+.8),e=[c.s+cos(c.a)*d,c.x+sin(c.a)*d];
 run('Aquarius back into the place (end -71 -10.2 0)',CP.manoeuvre([{pts:[[c.s,c.x],e],top:Math.max(1,v),brake:2.5,pause:.8},{pts:[e,[-71,-10.2]],back:true,end:0,top:1.6,brake:1,acc:.9,from:false}],{s:c.s,x:c.x,a:c.a,v},{holdBrake:.8}))}
// Aquarius: a rider turning back up the road (story.js turnBack)
{const E={s:7561,x:-5.0,a:0},R=Math.max(2.6,(2.2-E.x)/2);run('turnBack U on a bike',CP.manoeuvre([{pts:[[E.s,E.x],...CP.arc(E.s,E.x,0,R,PI,1),[E.s-240,2.2]],top:13,lat:2.2,acc:3,brake:3}],{s:E.s,x:E.x,a:0,v:0},{wb:1.43,maxSteer:2.2}),1/60,40)}
// Leo: the parks at Altair's kerb after the line (routes/leo/story.js parkLegs, copied)
{const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 function parkLegs(q,T){const lane=T.x>6?2.4:T.x,X=(s,tx)=>mix(mix(q.x0,lane,sm(T.s-90,T.s-25,s)),tx,sm(T.s-12,T.s-1.5,s)),line=(to,tx)=>{const p=[[q.s,q.x]];
  for(let s=q.s+6;s<to-1.5;s+=6)p.push([s,X(s,tx)]);p.push([to,tx]);return p};
 if(T.y>-.3)return [{pts:line(T.s,T.x),top:16,brake:3.2,hard:11,end:T.y}];
 const R=2.5,b=-T.y,x1=T.x-1.86,L=(T.x-x1-R*(1-cos(b)))/sin(b),s1=T.s+R*sin(b)+L*cos(b),arc=CP.arc(s1,x1,PI,R,b,-1);
 return [{pts:line(s1,x1).map(([s,x])=>[s,s>s1-14?Math.min(x,x1):x]),top:16,brake:3.2,hard:11,end:0,pause:.9},{pts:[[s1,x1],...arc,[T.s,T.x]],back:true,end:T.y,top:.55,brake:.5,acc:.45,from:false}]}
 for(const [n,T,v,x] of [['eli',{s:130,x:8.06,y:0},45,-1],['aria',{s:120.8,x:8.06,y:0},30,1],['leo',{s:114.5,x:4.3,y:.06},30,0],['gemma',{s:134.4,x:7.95,y:-.62},30,-3]]){
  const q={s:0,x,x0:x,v};const bike=T.y<-.3;run('Leo park '+n+' (end '+T.s+' '+T.x+' '+(T.y*180/PI).toFixed(1)+')',CP.manoeuvre(parkLegs(q,T),{s:0,x,a:0,v},bike?{wb:1.43,maxSteer:2.4,holdBrake:1.5}:{holdBrake:1}))}}
// Aquarius: Naomi takes the 911 round to the door and onto the lift (story.js), with the yard's own obstacle test (story.js yardBad, garage.js)
{const inGarage=(cs,cx,m)=>cs>-74-m&&cs<-54+m&&cx<-14+m&&cx>-27-m;
 const yardBad=(cs,cx)=>cx<-43.2||cx<-7.4&&inGarage(cs,cx,.2)&&!(cs>-64.3&&cs<-59.7)||cs>-80&&cs<-74.6&&cx<-9.6&&cx>-12.4||cs>-77.4&&cs<-74.6&&cx<-14.2&&cx>-15.6||cs>-53.4&&cs<-47.4&&cx<-18.6&&cx>-21.4||cs>-53.5&&cs<-51.8&&cx<-12.4&&cx>-13.6||cs>-41&&cs<14&&cx<-22.4||cs>-67.6&&cs<-66&&cx<-12.3&&cx>-13.6;
 for(const [s0,x0,a0] of [[-87,-28,0],[-85,-24,.5],[-88,-30,-.3]]){
 const M=CP.manoeuvre([{pts:[[s0,x0],[-83,-21],[-82.5,-12],[-80,-4],[-74,1.5],[-68,2.4],[-64,0],[-62.2,-4],[-62,-9],[-62,-15],[-62,-19.8]],top:4.5,end:-PI/2,brake:2.2,lat:2.0}],{s:s0,x:x0,a:a0,v:0});
 let bad=0,kmin=99,t=0;while(!M.done&&t<60){CP.step(M,1/60);t+=1/60;const ca=cos(M.a),sa=sin(M.a);for(const [l,w] of [[2.2,.9],[2.2,-.9],[-2.2,.9],[-2.2,-.9],[0,.9],[0,-.9]]){const cs=M.s+l*ca-w*sa,cx=M.x+l*sa+w*ca;if(cx>7.4||yardBad(cs,cx))bad++}}
 run('Naomi to the lift from '+[s0,x0,a0]+' (end -62 -19.8 -90) corner hits '+bad,CP.manoeuvre([{pts:[[s0,x0],[-83,-21],[-82.5,-12],[-80,-4],[-74,1.5],[-68,2.4],[-64,0],[-62.2,-4],[-62,-9],[-62,-15],[-62,-19.8]],top:4.5,end:-PI/2,brake:2.2,lat:2.0}],{s:s0,x:x0,a:a0,v:0}))}}
// Virgo: Vera's Ducati shuffled out of its gap between Aria's car and the Porsche to her grid place (routes/virgo/story.js outLegs, copied)
{const VB={s:-4.45,x:5.85,a:0},g=[-3.2,2.3];
 function outLegs(){const R=2.0;let p=[VB.s,VB.x,VB.a||0];const legs=[];
  for(const [dir,side,len] of [[-1,1,1.8],[1,-1,.6],[-1,1,.6]]){const ph=len/R,ma=dir>0?p[2]:p[2]+PI,arc=CP.arc(p[0],p[1],ma,R,ph,dir*side),e=arc[arc.length-1],na=p[2]+dir*side*ph;
   legs.push({pts:[[p[0],p[1]],...arc],back:dir<0,end:na,top:.7,brake:.6,acc:.5,from:false,pause:.8});p=[e[0],e[1],na]}
  legs.push({pts:[[p[0],p[1]],[g[0],g[1]]],top:1.6,brake:.8,acc:.6,end:0,from:false});return legs}
 const M=CP.manoeuvre(outLegs(),{s:VB.s,x:VB.x,a:0,v:0},{wb:1.43,maxSteer:2.8,rate:9});let bad=0,t=0,ext=[9,-9,9,-9];
 while(!M.done&&t<40){CP.step(M,1/60);t+=1/60;const ok=M.x<=7.0&&(M.x<4.3||M.s<=-3.05&&M.s>=-6.1);if(!ok)bad++;ext=[Math.min(ext[0],M.s),Math.max(ext[1],M.s),Math.min(ext[2],M.x),Math.max(ext[3],M.x)]}
 run('Vera out to the grid (end -3.2 2.3 0) bad '+bad+' box '+ext.map(v=>v.toFixed(2)),CP.manoeuvre(outLegs(),{s:VB.s,x:VB.x,a:0,v:0},{wb:1.43,maxSteer:2.8,rate:9}))}
if(process.env.DBGV){const VB={s:-4.45,x:5.85,a:0},g=[-3.2,2.3];
 const R=2.0;let p=[VB.s,VB.x,0];const legs=[];
 for(const [dir,side,len] of [[-1,1,1.8],[1,-1,.6],[-1,1,.6]]){const ph=len/R,ma=dir>0?p[2]:p[2]+PI,arc=CP.arc(p[0],p[1],ma,R,ph,dir*side),e=arc[arc.length-1],na=p[2]+dir*side*ph;legs.push({pts:[[p[0],p[1]],...arc],back:dir<0,end:na,top:.7,from:false,pause:.8});p=[e[0],e[1],na]}
 legs.push({pts:[[p[0],p[1]],[g[0],g[1]]],top:1.6,end:0,from:false});
 const M=CP.manoeuvre(legs,{s:VB.s,x:VB.x,a:0,v:0},{wb:1.43,maxSteer:2.8,rate:9});M.legs.forEach((L,i)=>console.log('leg',i,L.P.back,'len',L.P.len.toFixed(2),'Rmin',(1/L.P.kmax).toFixed(2),'p',p.map(v=>v.toFixed(2))));
 let pv=null,t=0;while(!M.done&&t<30){CP.step(M,1/60);t+=1/60;if(pv){const ds=Math.hypot(M.s-pv.s,M.x-pv.x),da=CP.wrapA(M.a-pv.a);if(ds>1e-4){const w=M.dir*ds/1.43*Math.tan(M.steer*CP.SU);if(Math.abs(da-w)/ds>.5)console.log(t.toFixed(2),M.i,M.state,'err',(Math.abs(da-w)/ds).toFixed(2),'steer',M.steer.toFixed(2),'d',M.c&&M.c.d.toFixed(2))}}pv={s:M.s,x:M.x,a:M.a}}}
