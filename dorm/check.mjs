// Checks the furnished hall without pictures: run through ../../game/launch.mjs like shots.mjs (SHOTS is not needed).
//   1. no two solid pieces overlap, none sticks through an outer wall or into the built-in pieces;
//   2. a player who wanders at random for twenty simulated minutes is never inside a piece, a post or a person, and never outside the rooms;
//   3. the follow camera is never inside a piece, the bookcase, the mantel or a wall during that walk;
//   4. Mrs. Caldwell and the prefect never cross a piece, a post or another person, whatever they are doing (the wandering player gets them chasing);
//   5. every hiding place hides him: crouched there while she does two full rounds, nobody notices him, and standing in the hall in front of her does get him noticed.
for(let i=0;i<300&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
console.log('CHECK '+await e(`(()=>{const D=demo,S=D.props.solids,out=[],bad=m=>{if(out.length<40&&!out.includes(m))out.push(m)};
const corners=o=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[o.x+o.c*a*o.hx+o.s*b*o.hy,o.y-o.s*a*o.hx+o.c*b*o.hy]);
const sep=(A,B)=>{for(const o of [A,B])for(const ax of [[o.c,-o.s],[o.s,o.c]]){const p=c=>c.map(q=>q[0]*ax[0]+q[1]*ax[1]),a=p(corners(A)),b=p(corners(B));const g=Math.max(Math.min(...a)-Math.max(...b),Math.min(...b)-Math.max(...a));if(g>-.004)return true}return false};
for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j];if(Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)<.02)continue;if(!sep(a,b))bad('overlap '+a.name+' / '+b.name)}
for(const o of S)for(const [x,y] of corners(o)){const ok=(x>-1.80&&x<1.80&&y>0&&y<40)||(x>1.6&&x<7&&y>21&&y<29)||(x>-6.2&&x<-1.7&&y>0&&y<7)||(x>-2.35&&x<-1.7);if(!ok)bad('through a wall: '+o.name+' '+x.toFixed(2)+','+y.toFixed(2))}
const inside=(o,x,y,m=0)=>{const dx=x-o.x,dy=y-o.y;if(o.round)return Math.hypot(dx,dy)<Math.max(o.hx,o.hy)+m;return Math.abs(o.c*dx-o.s*dy)<o.hx+m&&Math.abs(o.s*dx+o.c*dy)<o.hy+m};
for(const n of D.npcs)if(n.still&&n.clip!=='sit')for(const o of S)if(o.walk&&inside(o,n.x,n.y,.2))bad('standing student in '+o.name);
demo.shot({x:.2,y:35.5,h:3.14,v:0,steps:1});let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const seen={};let to=[0,30],t=0,cam=0,minP=9,far=new Set();
const ROOM=[[-2.4,0,1.8,40],[1.6,21,7,29],[-6.2,0,-1.7,7]],R=[[-1.3,.8,1.3,39],[2,21.5,6.4,28.5],[-5.8,2.7,-1.5,6.6]];
for(let i=0;i<24000;i++){if(i%90===0){const r=R[Math.floor(rnd()*3)];to=rnd()<.5?[r[0]+rnd()*(r[2]-r[0]),r[1]+rnd()*(r[3]-r[1])]:[D.player.x+(rnd()-.5)*6,D.player.y+(rnd()-.5)*6];if(Math.hypot(to[0]+3.5,to[1]-1)<1.6)to=[0,9]}
 demo.step({to,run:rnd()<.3});const p=D.player;if(D.pos()[2]==='done'){demo.shot({x:.2,y:20+rnd()*10,h:3.14,v:0,steps:1});continue}
 far.add(Math.round(p.x)+','+Math.round(p.y));if(!D.AREAS.some(a=>p.x>=a[0]-.02&&p.x<=a[2]+.02&&p.y>=a[1]-.02&&p.y<=a[3]+.02))bad('player outside at '+p.x.toFixed(2)+','+p.y.toFixed(2));
 for(const o of S)if(o.walk&&inside(o,p.x,p.y,.12))bad('player in '+o.name+' at '+p.x.toFixed(2)+','+p.y.toFixed(2));
 for(const n of D.npcs){minP=Math.min(minP,Math.hypot(n.x-p.x,n.y-p.y));if(!n.still){for(const o of S)if(o.walk&&inside(o,n.x,n.y,.12))bad('guard in '+o.name+' at '+n.x.toFixed(2)+','+n.y.toFixed(2));
   for(const o of D.POSTS)if(Math.hypot(n.x-o.x,n.y-o.y)<.3)bad('guard in a post');if(!D.AREAS.some(a=>n.x>=a[0]-.03&&n.x<=a[2]+.03&&n.y>=a[1]-.03&&n.y<=a[3]+.03))bad('guard outside at '+n.x.toFixed(2)+','+n.y.toFixed(2));
   for(const q of D.npcs)if(q!==n&&Math.hypot(q.x-n.x,q.y-n.y)<.42)bad('guard into '+(q.who?q.who.name:'the other guard')+' at '+n.x.toFixed(2)+','+n.y.toFixed(2));const st=Stealth.sim.guard(n===D.mode().she?'caldwell':'ashby').state;seen[st]=(seen[st]||0)+1}}
 const c=D.camInfo();for(const o of S)if(c[2]>o.z0&&c[2]<o.z1&&inside(o,c[0],c[1],.04))bad('camera in '+o.name);if(Math.hypot(c[0]-p.x,c[1]-p.y)>.45&&!D.inC(c[0],c[1],c[2]))cam++;if(!ROOM.some(r=>c[0]>r[0]+.06&&c[0]<r[2]-.06&&c[1]>r[1]+.06&&c[1]<r[3]-.06))bad('camera through a wall '+c.map(v=>v.toFixed(2)))}
const N=D.mode(),hid={},spots={'sofa A':[4.35,22.05],'sofa A, west end':[3.5,22.05],'sofa B':[4.35,27.85],'post A':[2.4,23.67],'post B':[2.4,26.33]};
const rounds=(prep,cp=0)=>{N.cp=cp;N.back();prep();let worst=0,caught=N.caught,near=9;for(let i=0;i<20*140;i++){const j=D.player.job;Object.assign(D.player,j?{}:D.player.pin);D.step({});worst=Math.max(worst,N.out.detect.value);near=Math.min(near,Math.hypot(N.she.x-D.player.x,N.she.y-D.player.y));if(N.caught>caught)return 'CAUGHT'}return (worst<.02?'never seen':'worst '+worst.toFixed(2))+', she came within '+near.toFixed(1)+' m'};
for(const k in spots)hid[k]=rounds(()=>{const [x,y]=spots[k];D.place(x,y,0,0,true);D.player.pin={x,y,vx:0,vy:0,v:0,crouch:true}});
hid['window seat']=rounds(()=>{D.place(-1.3,17,-1.5,0,false);D.player.pin={};D.startHide(D.SPOTS.find(s=>s.seat))},2);
hid['standing in the hall']=rounds(()=>{D.place(.6,30,0,0,false);D.player.pin={x:.6,y:30,vx:0,vy:0,v:0,crouch:false}});
return JSON.stringify({guardStates:seen,hiding:hid,pieces:S.length,problems:out,cameraOffLimitsFrames:cam,closestToAPerson:+minP.toFixed(2),squareMetresVisited:far.size,tris:D.counts()},null,1)})()`));
