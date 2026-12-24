// w3-head: the way through the head up the old state road (observatory/road/head.js PRH), mapped on to the Long Way Home's bridge: room to re-join?
const K=require('./kugeo.cjs');const {sin,cos,PI,hypot,min,max,atan2}=Math;const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const at=(s,x=0)=>{const p=K.at(s),h=K.heading(s);return [p[0]+x*cos(h),p[1]-x*sin(h)]};
const s4770=4770,o=at(s4770,-(K.paved(s4770)+.15)),ha=K.heading(s4770)+PI+.35,arm=(u,v)=>[o[0]+sin(ha)*v+cos(ha)*u,o[1]+cos(ha)*v-sin(ha)*u];
const C_=[at(4884),at(4872),at(4860),at(4846,-.6),at(4832,-2.4),at(4818,-5.2),at(4804,-8.2),at(4791,-9.5),at(4779,-9.6),arm(0,7),arm(0,13),arm(0,20)];for(let v=28;v<=74;v+=8)C_.push(arm(0,min(v,66)));
const cr=(a,b,c,d,t)=>[0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t));
const fine=[];for(let i=1;i<C_.length-2;i++)for(let j=0;j<40;j++)fine.push(cr(C_[i-1],C_[i],C_[i+1],C_[i+2],j/40));
const Pp=[fine[0]];let acc=0;for(let i=1;i<fine.length;i++){const a=fine[i-1],b=fine[i],d=hypot(b[0]-a[0],b[1]-a[1]);acc+=d;while(acc>=1){const t=1-(acc-1)/d;Pp.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);acc-=1}}
const len=Pp.length-1,hend=atan2(Pp[len][0]-Pp[len-1][0],Pp[len][1]-Pp[len-1][1]);
const turns=[[110,250,.2],[290,430,-.2],[600,930,-1.5708],[2200,2430,.8],[2520,2740,-.55],[2860,3040,.5]];
const bend=t=>{t=clamp(t);const f=.28;return t<f?t*t/(2*f*(1-f)):t<1-f?(t-f/2)/(1-f):1-(1-t)*(1-t)/(2*f*(1-f))};
const H=j=>{let h=0;for(const [a,b,y] of turns)h+=y*bend((j-a)/(b-a));return h};
const P={};{let tx=0,ty=-160;const arr=[];for(let j=-160;j<=3400;j++){arr.push([j,tx,ty]);const h=H(j+.5);tx+=sin(h);ty+=cos(h)}const oo=arr.find(a=>a[0]===0);for(const [j,a,b] of arr)P[j]=[a-oo[1],b-oo[2]]}
const PHI=PI/2;console.log('path len',len,'arm heading page',((hend+PI*0+PHI)*180/PI-360).toFixed(1));
for(let C=7100;C<=7300;C+=20){const q=P[C-6170],O=K.at(6170),toS=p=>{const x=p[0]-O[0],y=p[1]-O[1];return [q[0]+x*cos(PHI)+y*sin(PHI),q[1]-x*sin(PHI)+y*cos(PHI)]};
 const s0=C-4872,A=s0+len,pA=toS(Pp[len]);const r=[2700,2760,2850,3050].map(B=>(B-A-hypot(pA[0]-P[B][0],pA[1]-P[B][1])).toFixed(1));console.log(C,'s0',s0,'A',A,'slack',r.join(' '),'old H at A',(H(A)*180/PI).toFixed(1))}
module.exports={Pp,len};
