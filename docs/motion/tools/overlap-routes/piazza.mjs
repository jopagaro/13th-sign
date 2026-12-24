// motion-npc (wave 3): the Piazza's people (Libra, ../shared/quarters.js piazzaLife, folkInView in routes/libra/world.js), swept in the page.
// Every 1/30 s over SECONDS of the page's clock, each of the 35 folk is a 0.25 m circle: strollers against each other and everybody else,
// and everyone against the square's things (fountain basin, café tables and chairs, menu boards, plane trees, benches, planters, lamp
// standards, corner lamps, the parked Vespas). Diners on their chairs, sitters on the basin's rim and on benches are not tested against
// what they sit on. The page's own stroller step is used when it has one (folkStroll, motion-npc), else folkInView's old stateless one.
//   bash docs/polish/tools/slot.sh node piazza.mjs <page.html> [seconds=600] [out.json]
import {spawn} from 'node:child_process';import {rmSync,writeFileSync,mkdirSync} from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../../../..');
const [page,secs='600',outf]=process.argv.slice(2);
const exe=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof='/private/tmp/claude-501/s/562095880547/scratchpad/.prof-pz'+process.pid;mkdirSync(prof,{recursive:true});
const proc=spawn(exe,['--headless','--mute-audio','--no-first-run','--remote-debugging-pipe','--user-data-dir='+prof,'--use-angle=metal','--enable-gpu','--use-gl=angle','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let n=0,buf='',sid;const wait=new Map;
proc.stdio[4].on('data',b=>{buf+=b;let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);if(m.id&&wait.has(m.id)){wait.get(m.id)(m.result||m.error);wait.delete(m.id)}}});
const c=(method,params={})=>new Promise(r=>{wait.set(++n,r);proc.stdio[3].write(JSON.stringify({id:n,sessionId:sid,method,params})+'\0')});
const e=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return 'ERR '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,400);return r.result?.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SWEEP=`((SECS)=>{const {Fp,hu,hv}=QTR.PIAZZA(),P=(u,v)=>{const p=Fp(u,v,0);return [p[0],p[1],p[2]+.15]},G=(u,v,a)=>K.frameAt(P(u,v),a);
 const circ=[],poly=[],R=.25;const bx=(F,x0,y0,x1,y1,nm)=>poly.push({nm,c:[F(x0,y0,0),F(x1,y0,0),F(x1,y1,0),F(x0,y1,0)].map(p=>[p[0],p[1]])});
 circ.push({nm:'fountain',x:P(0,0)[0],y:P(0,0)[1],r:4.2});
 for(const sv of [-1,1]){const v=sv*(hv-6.5);for(let u=-hu+9;u<hu-8;u+=4.4){const T=G(u,v,0),o=T(0,0,0);circ.push({nm:'table',x:o[0],y:o[1],r:.42});
   for(let j=0;j<3;j++){const a=j/3*TAU+hsh(u,v)*2,C=K.frameAt(T(sin(a)*.82,cos(a)*.82,0),a+PI);bx(C,-.2,-.2,.2,.2,'chair')}}
  bx(G(hu-7.5,v-sv*1.6,sv<0?PI:0),-.3,-.04,.3,.04,'menu')}
 for(const u of [-hu+4,hu-4])for(let v=-hv+5;v<hv-3;v+=13){const o=P(u,v);circ.push({nm:'tree',x:o[0],y:o[1],r:.35});if(v<hv-12)bx(K.frameAt(P(u*.85,v+6),0),-1,-.25,1,.25,'bench')}
 for(const [u,v] of [[-hu+1,-hv+1],[hu-1,-hv+1],[-hu+1,hv-1],[hu-1,hv-1]]){const o=P(u,v);circ.push({nm:'cornerlamp',x:o[0],y:o[1],r:.1})}
 for(let i=0;i<8;i++){const a=i/8*TAU,cc=[sin(a)*19,cos(a)*19];if(abs(cc[0])>hu-6)continue;const p=P(cc[0],cc[1]);if(i%2===0)circ.push({nm:'planter',x:p[0],y:p[1],r:1.05});else bx(K.frameAt(p,a+PI/2),-1.1,-.25,1.1,.26,'ringbench')}
 for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,p=P(sin(a)*11,cos(a)*11);circ.push({nm:'lampstd',x:p[0],y:p[1],r:.32})}
 for(const q of QTR.vespas){const F=K.frameAt(q.p,q.h);bx(F,-.41,-.93,.41,.93,'vespa')}
 const F_=QTR.folk.filter(f=>FOLK.includes(f)),N=F_.length,str=f=>{const I=RIDER.who['f_'+f.who];return I?I.I.stride||1.05:1.05};
 const own=typeof folkStrollAll==='function';
 const step=(f,t,h)=>{if(own)return folkStrollAll(t);const W_=f.walk,g=folkGo(W_,t,str(f)),dd=((g.u%W_.len)+W_.len)%W_.len;f.p=folkAt(W_,dd);f.ww=g.w};
 // what a seated person sits in: their own chair/bench/basin is not counted (their circle is within 0.6 m of it at the start)
 const mine=F_.map(f=>{const s=new Set();if(f.clip!=='sit')return s;circ.forEach((o,i)=>{if(hypot(f.p[0]-o.x,f.p[1]-o.y)<o.r+.6)s.add('c'+i)});poly.forEach((o,i)=>{const cx=o.c.reduce((a,p)=>a+p[0],0)/4,cy=o.c.reduce((a,p)=>a+p[1],0)/4;if(hypot(f.p[0]-cx,f.p[1]-cy)<1.3)s.add('p'+i)});return s});
 const pen=(x,y,o)=>{let inside=true,best=1e9;for(let i=0;i<4;i++){const a=o.c[i],b=o.c[(i+1)%4],ex=b[0]-a[0],ey=b[1]-a[1],L=hypot(ex,ey),nx=ey/L,ny=-ex/L,d=(x-a[0])*nx+(y-a[1])*ny;
   const s=(o.c[(i+2)%4][0]-a[0])*nx+(o.c[(i+2)%4][1]-a[1])*ny<0?d:-d;if(s<0)inside=false;best=min(best,s)}
  if(inside)return R+best;let dm=1e9;for(let i=0;i<4;i++){const a=o.c[i],b=o.c[(i+1)%4],ex=b[0]-a[0],ey=b[1]-a[1],L2=ex*ex+ey*ey,k=clamp(((x-a[0])*ex+(y-a[1])*ey)/L2,0,1);dm=min(dm,hypot(x-a[0]-ex*k,y-a[1]-ey*k))}return R-dm};
 const ep={},h=1/30;let minGap=9;
 const hit=(k,t,d,x,y)=>{const l=ep[k]||(ep[k]=[]);const L=l[l.length-1];if(L&&t-L.t1<.5){L.t1=t;if(d>L.d){L.d=d;L.at=[+x.toFixed(1),+y.toFixed(1)];L.tw=t}L.n++}else l.push({t0:t,t1:t,d,n:1,at:[+x.toFixed(1),+y.toFixed(1)],tw:t})};
 const nmF=i=>F_[i].who+(F_[i].walk?'/walk':'/'+F_[i].clip)+'#'+i;
 for(let k=0;k<SECS*30;k++){const t=k*h;for(const f of F_)if(f.walk)step(f,t,h);
  for(let i=0;i<N;i++){const f=F_[i],x=f.p[0],y=f.p[1];
   for(let j=i+1;j<N;j++){const g=F_[j];if(!f.walk&&!g.walk)continue;const d=2*R-hypot(x-g.p[0],y-g.p[1]);if(d>.01)hit(nmF(i)+' x '+nmF(j),t,d,x,y)}
   if(!f.walk&&k>0)continue;
   circ.forEach((o,ci)=>{if(mine[i].has('c'+ci))return;const d=R+o.r-hypot(x-o.x,y-o.y);if(d>.01)hit(nmF(i)+' x '+o.nm+ci,t,d,x,y)});
   poly.forEach((o,pi)=>{if(mine[i].has('p'+pi))return;const d=pen(x,y,o);if(d>.01)hit(nmF(i)+' x '+o.nm+pi,t,d,x,y)})}}
 const rows=[];for(const k in ep)for(const L of ep[k])rows.push({k,depth:+L.d.toFixed(3),dur:+(L.t1-L.t0+h).toFixed(2),t0:+L.t0.toFixed(1),n:L.n,at:L.at,score:+(L.d*(L.t1-L.t0+h)).toFixed(3)});
 rows.sort((a,b)=>b.score-a.score);
 const kinds={};for(const r of rows){const kk=r.k.replace(/#\\d+/g,'').replace(/\\d+$/,'');kinds[kk]=kinds[kk]||{n:0,s:0,max:0};kinds[kk].n++;kinds[kk].s+=r.dur;kinds[kk].max=max(kinds[kk].max,r.depth)}
 return {own,N,walkers:F_.filter(f=>f.walk).length,obstacles:circ.length+poly.length,episodes:rows.length,secsInside:+rows.reduce((a,r)=>a+r.dur,0).toFixed(1),top:rows.slice(0,40),all:rows,static:rows.filter(r=>!/walk/.test(r.k))}})`;
try{
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});sid=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Page.enable');await c('Runtime.enable');await c('Emulation.setDeviceMetricsOverride',{width:480,height:270,deviceScaleFactor:1,mobile:false});
 await c('Page.navigate',{url:encodeURI('file://'+(page.startsWith('/')?page:path.join(ROOT,page)))+'#alone&m=saturday&s=libra-race'});
 let ok;for(let i=0;i<500;i++){ok=await e('window.ready');if(ok===true)break;await sleep(300)}
 await sleep(1500);await e('window.requestAnimationFrame=()=>1');
 if(process.env.DUMP){const d=await e(`JSON.stringify({hsh:[1,2].map(i=>hsh(i,3)),folk:FOLK.map(f=>({who:f.who,p:f.p,h:f.h,clip:f.clip,ph:f.ph,walk:f.walk?{pts:f.walk.pts,cum:f.walk.cum,len:f.walk.len,u0:f.walk.u0,v:f.walk.v}:null,str:(RIDER.who['f_'+f.who]||{I:{}}).I.stride||null,inQ:QTR.folk.includes(f)})),pz:(()=>{const Z=QTR.PIAZZA();return {hu:Z.hu,hv:Z.hv,o:Z.Fp(0,0,0),u:Z.Fp(1,0,0),v:Z.Fp(0,1,0)}})(),vespas:QTR.vespas.map(q=>({p:q.p,h:q.h}))})`);writeFileSync(process.env.DUMP,d);console.log('dumped',d.length)}
 const r=+secs?await e(SWEEP+'('+(+secs)+')'):'no sweep';
 if(typeof r==='string'){console.log(r)}else{
  console.log(`own step: ${r.own}; folk ${r.N}, strollers ${r.walkers}, things ${r.obstacles}; ${r.episodes} episodes, ${r.secsInside} s inside in all over ${secs} s`);
  for(const x of r.top)console.log(`  ${(x.depth*100).toFixed(1).padStart(5)} cm ${x.dur.toFixed(2).padStart(6)} s t0 ${String(x.t0).padStart(6)}  ${x.k}  at ${x.at}`);
  console.log('static (placement, not motion):',r.static.length,r.static.slice(0,12).map(x=>x.k+' '+(x.depth*100).toFixed(0)+'cm').join('; '));
  if(outf)writeFileSync(outf,JSON.stringify(r))}
}catch(x){console.log('ERR',x)}finally{proc.kill();await sleep(300);rmSync(prof,{recursive:true,force:true})}
