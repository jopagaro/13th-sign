const K=require('./kugeo.cjs');const {sin,cos,PI,hypot,min,max}=Math;const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const turns=[[110,250,.2],[290,430,-.2],[600,930,-1.5708],[2200,2430,.8],[2520,2740,-.55],[2860,3040,.5]];
const bend=t=>{t=clamp(t);const f=.28;return t<f?t*t/(2*f*(1-f)):t<1-f?(t-f/2)/(1-f):1-(1-t)*(1-t)/(2*f*(1-f))};
const H=j=>{let h=0;for(const [a,b,y] of turns)h+=y*bend((j-a)/(b-a));return h};
const P={};{let tx=0,ty=-160;const arr=[];for(let j=-160;j<=3400;j++){arr.push([j,tx,ty]);const h=H(j+.5);tx+=sin(h);ty+=cos(h)}const o=arr.find(a=>a[0]===0);for(const [j,a,b] of arr)P[j]=[a-o[1],b-o[2]]}
const PHI=PI/2;for(let C=7100;C<=7500;C+=25){const s0=C-6170,o=K.at(6170),q=P[s0];if(!q)continue;const toS=p=>{const x=p[0]-o[0],y=p[1]-o[1];return [q[0]+x*cos(PHI)+y*sin(PHI),q[1]-x*sin(PHI)+y*cos(PHI)]};
 const A=C-4640,pA=toS(K.at(4640));const r=[2850,3050,3250].map(B=>(B-A-hypot(pA[0]-P[B][0],pA[1]-P[B][1])).toFixed(1));console.log(C,'A',A,'portal',C-4720,'slack',r.join(' '))}
