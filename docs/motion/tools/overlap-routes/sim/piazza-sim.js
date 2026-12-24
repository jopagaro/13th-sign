// motion-npc (wave 3): the Piazza's strollers offline (the stroll code read from routes/libra/world.js, the square from a page dump:
// piazza.mjs DUMP=...). node piazza-sim.js [world.js] [data.json] [seconds] -> the same sweep as piazza.mjs
const fs=require('fs');const {sin,cos,atan2,abs,hypot,min,max,floor,round,PI,sqrt,exp}=Math;const TAU=2*PI;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
const hsh=(i,j)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
const WJS=process.argv[2]||__dirname+'/../../../../../routes/libra/world.js',D=JSON.parse(fs.readFileSync(process.argv[3]||__dirname+'/../../../shots/overlap-routes/piazza-data.json','utf8')),SECS=+(process.argv[4]||600);
const src=fs.readFileSync(WJS,'utf8');
// the functions we need, cut out of world.js by name
const cut=name=>{const i=src.search(new RegExp('^(function '+name+'\\b|const '+name+'\\b|let '+name+'\\b)','m'));if(i<0)return '';let j=src.indexOf('\n',i);
 while(j>=0&&j+1<src.length&&/^[ \t]/.test(src[j+1]))j=src.indexOf('\n',j+1);return src.slice(i,j<0?undefined:j)};
const K={frameAt(o,h){const U=[cos(h),-sin(h)],V=[sin(h),cos(h)];return (u,v,z)=>[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v,o[2]+z]}};
const Z=D.pz,Fp=(u,v,z)=>[Z.o[0]+(Z.u[0]-Z.o[0])*u+(Z.v[0]-Z.o[0])*v,Z.o[1]+(Z.u[1]-Z.o[1])*u+(Z.v[1]-Z.o[1])*v,Z.o[2]+z];
const QTR={PIAZZA:()=>({Fp,hu:Z.hu,hv:Z.hv}),vespas:D.vespas};
const FOLK=D.folk.filter(f=>f.inQ).map(f=>({...f}));const RIDER={who:{}};for(const f of D.folk)RIDER.who['f_'+f.who]={I:{stride:f.str||1.05}};
const names=['FOLKW','FOLKT','folkThings','folkGap','folkDetour','folkSide','folkAtO','FOLKG','FOLKt','folkStrollAll','folkGo','folkAt'];
let code='';for(const n of names){const c=cut(n);if(c)code+=c.replace(/^(const|let) /,'var ')+'\n'}
const own0=/^function folkStrollAll/m.test(src);
if(!own0){const cur=fs.readFileSync(__dirname+'/../../../../../routes/libra/world.js','utf8');const cut2=name=>{const i=cur.search(new RegExp('^(function '+name+'\\b|const '+name+'\\b|let '+name+'\\b)','m'));let j=cur.indexOf('\n',i);while(j>=0&&/^[ \t]/.test(cur[j+1]))j=cur.indexOf('\n',j+1);return cur.slice(i,j)};
 for(const n of ['FOLKW','FOLKT','folkThings','folkGap'])code+=cut2(n).replace(/^(const|let) /,'var ')+'\n'}
eval(code);
const own=own0;
const step=t=>{if(own)return folkStrollAll(t);for(const f of FOLK)if(f.walk){const g=folkGo(f.walk,t,RIDER.who['f_'+f.who].I.stride),dd=((g.u%f.walk.len)+f.walk.len)%f.walk.len;f.p=folkAt(f.walk,dd)}};
// the sweep (as piazza.mjs): the things from folkThings (the same list), seated folk not against what they sit on
const T0=(()=>{FOLKT=null;const save=FOLK.map(f=>f.p);return folkThings?folkThings():null})();
const R=.25,N=FOLK.length,C=T0.C.slice(0,T0.C.length-FOLK.filter(f=>!f.walk).length),Pl=T0.Pl;
const mine=FOLK.map(f=>{const s=new Set();if(f.clip!=='sit')return s;C.forEach((o,i)=>{if(hypot(f.p[0]-o[0],f.p[1]-o[1])<o[2]+.6)s.add('c'+i)});Pl.forEach((q,i)=>{const cx=q.reduce((a,p)=>a+p[0],0)/4,cy=q.reduce((a,p)=>a+p[1],0)/4;if(hypot(f.p[0]-cx,f.p[1]-cy)<1.3)s.add('p'+i)});return s});
const gapPl=(x,y,q)=>folkGap(x,y,{C:[],Pl:[q]});
const ep={},h=1/30;const hit=(k,t,d,x,y)=>{const l=ep[k]||(ep[k]=[]);const L=l[l.length-1];if(L&&t-L.t1<.5){L.t1=t;if(d>L.d){L.d=d;L.at=[+x.toFixed(1),+y.toFixed(1)]}}else l.push({t0:t,t1:t,d,at:[+x.toFixed(1),+y.toFixed(1)]})};
const nm=i=>FOLK[i].who+(FOLK[i].walk?'/walk':'/'+FOLK[i].clip)+'#'+i;let mtAt='',maxTurn=0,maxJerk=0,lastH=new Map(),lastV=new Map();
for(let k=0;k<SECS*30;k++){const t=k*h;step(t);
 for(let i=0;i<N;i++){const f=FOLK[i],x=f.p[0],y=f.p[1];
  if(f.walk&&k>0){const lh=lastH.get(f);if(lh!=null){let dh=f.h-lh;dh=atan2(sin(dh),cos(dh));if(abs(dh)/h>maxTurn){maxTurn=abs(dh)/h;mtAt=nm(i)+' t '+t.toFixed(2)+' v '+(f.vv??-1).toFixed?.(2)}}lastH.set(f,f.h)}
  for(let j=i+1;j<N;j++){const g=FOLK[j];if(!f.walk&&!g.walk)continue;const d=2*R-hypot(x-g.p[0],y-g.p[1]);if(d>.01)hit(nm(i)+' x '+nm(j),t,d,x,y)}
  if(!f.walk&&k>0)continue;
  C.forEach((o,ci)=>{if(mine[i].has('c'+ci))return;const d=R+o[2]-hypot(x-o[0],y-o[1]);if(d>.01)hit(nm(i)+' x c'+ci+'(r'+o[2]+')',t,d,x,y)});
  Pl.forEach((q,pi)=>{if(mine[i].has('p'+pi))return;const d=R-gapPl(x,y,q);if(d>.01)hit(nm(i)+' x box'+pi,t,d,x,y)})}}
const rows=[];for(const k in ep)for(const L of ep[k])rows.push({k,depth:L.d,dur:L.t1-L.t0+h,t0:L.t0,at:L.at});rows.sort((a,b)=>b.depth*b.dur-a.depth*a.dur);
console.log(`own step ${own}: ${rows.length} episodes, ${rows.reduce((a,r)=>a+r.dur,0).toFixed(1)} s inside over ${SECS} s; worst heading rate ${maxTurn.toFixed(2)} rad/s (${mtAt})`);
for(const r of rows.slice(0,+(process.env.TOP||20)))console.log(`  ${(r.depth*100).toFixed(1).padStart(5)} cm ${r.dur.toFixed(2).padStart(5)} s t0 ${r.t0.toFixed(1).padStart(6)}  ${r.k} at ${r.at}`);
