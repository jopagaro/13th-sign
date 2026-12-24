// motion-npc-clubs: foot slide, cadence, crabbing, pivoting and bone shrink of a crowd NPC, old per-page code against people/npcstep.js.tmp. No browser.
//   node docs/motion/tools/npc-clubs/slide.mjs [set=beaumont/cast/m]
// The old path is the pages' animate() + setPoseW() + beaumont/cast.js router() as they were on 23 Dec; the new one is NPC.step/NPC.pose/NPC.walkTo.
import {readFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..'),SET=process.argv[2]||'beaumont/cast/m';
let seed=7;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;   // the same people every run
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt}=Math,SC=1.088,clamp=(x,a,b)=>max(a,min(b,x)),ease=(k,dt)=>1-exp(-k*dt),angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const info=JSON.parse(readFileSync(path.join(ROOT,SET+'.json'))),ab=readFileSync(path.join(ROOT,SET+'.anim')),ANIM=new Float32Array(ab.buffer,ab.byteOffset,ab.byteLength/4);
const FS=info.bones*12,S={info,ANIM,FS,pose:new Float32Array(FS),cx:1.25,oz:.238},CROWD={m:S};
// the old crowd path (opening/people/crowd/crowd.js and the pages' animate)
function sampleW(S,name,ph,wt){if(!(wt>0))return;const {FS,ANIM,pose}=S,[s,N]=S.info.clips[name]||S.info.clips.idle,f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const durOf=c=>info.dur[c.clip]||4,strideW=(wr,c)=>{const d=info.dist;return (d.walk*(1-wr)+d.run*wr)*SC*(c.tall||1)};
function setPoseW(c){S.pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],m=c.mixT??1;sampleW(S,c.clip,c.idle,c.w[0]/s*m);if(m<1)sampleW(S,c.clip0,c.idle0,c.w[0]/s*(1-m));sampleW(S,'walk',c.ph,c.w[1]/s);sampleW(S,'run',c.ph,c.w[2]/s)}
const WALK=1.35,RUN=4.0;
function oldAnimate(c,dt){const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 c.ph+=dt*max(v,.35)/strideW(wr,c);c.idle+=dt/durOf(c);c.mixT=min(1,(c.mixT??1)+dt*3);for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
function oldRouter(n,dt){const q=n.route[0],dx=q[0]-n.x,dy=q[1]-n.y,d=hypot(dx,dy);
 if(d<.06){n.route.shift();if(!n.route.length){n.route=null;n.v=0;n.sp=0}return}
 n.sp=(n.sp||0)+(min(n.pace,d*2.2+.25)-(n.sp||0))*ease(5,dt);n.h+=angd(atan2(dx,dy),n.h)*ease(7,dt);const s=min(d,n.sp*dt);n.x+=dx/d*s;n.y+=dy/d*s;n.v=n.sp}
// the new one
const NPC=new Function('SC','CROWD','setPoseW','buildW',readFileSync(path.join(ROOT,'people/npcstep.js.tmp'),'utf8')+';return NPC')(SC,CROWD,setPoseW,null);
function newRouter(n,dt){const q=n.route[0],last=n.route.length===1,ox=n.x,oy=n.y,left=NPC.walkTo(n,q[0],q[1],dt,{pace:n.pace,last});n.v=hypot(n.x-ox,n.y-oy)/dt;if(left<(last?.012:.2)){n.route.shift();if(!n.route.length){n.route=null;n.v=0;n.sp=0}}}
// where a joint of c is in the room
const B=n=>info.bone_names.indexOf(n),TOE=[B('Toe.L'),B('Toe.R')],FOOT=[B('Foot.L'),B('Foot.R')];
function world(c,b){const P=S.pose,j=info.bind[b],o=b*12,px=P[o]*j[0]+P[o+1]*j[1]+P[o+2]*j[2]+P[o+3]-S.cx,py=P[o+4]*j[0]+P[o+5]*j[1]+P[o+6]*j[2]+P[o+7],pz=P[o+8]*j[0]+P[o+9]*j[1]+P[o+10]*j[2]+P[o+11]+S.oz,a=PI-c.h,ca=cos(a),sa=sin(a),k=SC*(c.tall||1);
 return [c.x+k*(ca*px-sa*py),c.y+k*(sa*px+ca*py),(c.z||0)+k*pz]}
const mk=()=>({x:0,y:0,z:0,h:0,v:0,w:[1,0,0],ph:.13,idle:.3,clip:'idle',model:'m',tall:.97});
// the floor: the lowest a sole gets over the walk clip (the soles' own thickness)
let GROUND=0;{const c=mk();let lo=9;for(let ph=0;ph<1;ph+=.01){c.ph=ph;c.w=[0,1,0];setPoseW(c);for(const i of [0,1]){const a=world(c,TOE[i]),b=world(c,FOOT[i]);lo=min(lo,a[2],b[2]-.06)}}GROUND=lo}
// run a scenario: drive(c,dt,t) moves c; returns per-frame planted-foot slide (m/s) and other numbers
function run(kind,drive,secs,dt=1/60){const c=mk(),rows=[];let prev=null;
 for(let t=0;t<secs;t+=dt){drive(c,dt,t,kind);if(kind==='old'){oldAnimate(c,dt);setPoseW(c)}else{NPC.step(c,dt);NPC.pose(c)}
  const soles=[0,1].map(i=>{const a=world(c,TOE[i]),b=world(c,FOOT[i]);return [(a[0]+b[0])/2,(a[1]+b[1])/2,min(a[2],b[2]-.06)]});
  // planted: a sole within 2 cm of the floor (the lowest any sole gets standing, GROUND); the slide is the slower of the planted ones. Frames with neither foot down are left out
  if(prev){const sp=[0,1].filter(i=>soles[i][2]<GROUND+.02).map(i=>hypot(soles[i][0]-prev[i][0],soles[i][1]-prev[i][1])/dt);rows.push({t,slide:sp.length?min(...sp):null,v:c.v,crab:c.v>.2?abs(angd(atan2(c.x-c.px,c.y-c.py),c.h)):0,w:c.w[1]+c.w[2],ph:c.ph})}
  prev=soles;c.px=c.x;c.py=c.y}
 return rows}
const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[min(s.length-1,floor(p*s.length))]:0},f2=x=>x.toFixed(3);
function report(name,rows,sel=()=>true){const r=rows.filter(sel),sl=r.filter(x=>x.slide!==null).map(x=>x.slide);return `${name.padEnd(34)} frames ${String(r.length).padStart(4)}  slide med ${f2(pct(sl,.5))}  p90 ${f2(pct(sl,.9))}  max ${f2(pct(sl,1))} m/s  crab max ${(pct(r.map(x=>x.crab),1)*57.3).toFixed(0)}°`}
const routeDrive=(pts,pace)=>(c,dt,t,kind)=>{if(!c.route&&!c.done){c.route=pts.map(p=>p.slice());c.pace=pace(kind,c)}if(!c.route){c.done=1;c.v=0;return}(kind==='old'?oldRouter:newRouter)(c,dt)};
const P_OLD=()=>1.15,P_NEW=(k,c)=>k==='old'?1.15:NPC.pace(c);
const out=[];if(process.env.CFG)Object.assign(NPC.CFG,JSON.parse(process.env.CFG));
for(const kind of ['old','new']){
 out.push(`--- ${kind} (${SET})`);
 // 1. steady walk, 8 m, at the page's pace
 let r=run(kind,routeDrive([[0,8]],P_NEW),9);out.push(report('steady walk (middle 4 s)',r,x=>x.t>2&&x.t<6));
 const steady=r.filter(x=>x.t>2&&x.t<6),cyc=(steady[steady.length-1].ph-steady[0].ph)/(steady[steady.length-1].t-steady[0].t);out.push(`   speed ${f2(steady[10].v)} m/s, cadence ${(cyc*2).toFixed(2)} steps/s (clip ${(2/info.dur.walk).toFixed(2)})`);
 out.push(report('start (first 1.2 s)',r,x=>x.t<1.2));out.push(report('arrival (last 1.5 s of moving)',r,x=>{const end=r.findIndex(y=>y.v===0&&y.t>1);return x.t>r[end].t-1.5&&x.t<r[end].t+.6}));
 // 2. a corner: 4 m, turn 90°, 3 m
 r=run(kind,routeDrive([[0,4],[3,4]],P_NEW),9);out.push(report('90° corner (2.5-5 s)',r,x=>x.t>2.5&&x.t<5));
 // 3. slow shuffle along at .3 m/s
 r=run(kind,(c,dt)=>{c.v=.3;c.y+=.3*dt},5);out.push(report('slow walk 0.3 m/s',r,x=>x.t>1.5));
 // 4. standing turn of 150° (a listener turning to a speaker): old eases the heading at 3.5/s, new turns with NPC.face
 r=run(kind,(c,dt,t,k)=>{c.v=0;const to=2.6;if(t<.3)return;if(k==='old')c.h+=angd(to,c.h)*ease(3.5,dt);else NPC.face(c,{x:sin(to)*3,y:cos(to)*3},dt)},3);
 out.push(report('standing turn 150° (planted)',r,x=>x.t>.3));
}
// 5. how much a blend shortens the shin (bind length against blended)
{const bl=(b)=>{const p=info.parents[b],j=info.bind[b],q=info.bind[p];return hypot(j[0]-q[0],j[1]-q[1],j[2]-q[2])};
 const len=(b)=>{const P=S.pose,p=info.parents[b],J=bb=>{const j=info.bind[bb],o=bb*12;return [0,4,8].map(r=>P[o+r]*j[0]+P[o+r+1]*j[1]+P[o+r+2]*j[2]+P[o+r+3])},a=J(b),c=J(p);return hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])};
 for(const [A,Bc] of [['idle','walk'],['walk','run'],['sit','walk']]){let wo=1,wn=1;for(let ph=0;ph<1;ph+=.05){for(const bn of ['Shin.L','Forearm.R','Hand.L','Foot.R']){const b=B(bn),c={...mk(),clip:A,idle:ph,ph,w:[.5,Bc==='walk'?.5:0,Bc==='run'?.5:0]};if(A==='walk'){c.clip='idle';c.w=[0,.5,.5]}
   setPoseW(c);wo=min(wo,len(b)/bl(b));NPC.pose(c);wn=min(wn,len(b)/bl(b))}}out.push(`50/50 ${A}/${Bc}: shortest bone old ${(wo*100).toFixed(1)} %, new ${(wn*100).toFixed(1)} % of its length`)}}
if(process.env.DUMP){for(const kind of ["old","new"]){const r=run(kind,routeDrive([[0,8]],P_NEW),9);const end=r.findIndex(y=>y.v===0&&y.t>1);for(const x of r.filter(x=>x.t>r[end].t-1.6&&x.t<r[end].t+.7))console.log(kind,x.t.toFixed(2),f2(x.v),(x.slide===null?'  air':f2(x.slide)),f2(x.w),f2(x.ph%1))}}
console.log(out.join('\n'));
