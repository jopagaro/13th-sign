// node analyze.mjs rec.json : per segment speed, heading rate, and foot slip while planted
import {readFileSync} from 'node:fs';const R=JSON.parse(readFileSync(process.argv[2],'utf8')),dt=1/30;
// planted: the ball within 2.5 cm of its lowest height over ground in the record (per foot), and the heel within 4 cm of its lowest
const lo=k=>Math.min(...R.map(r=>r[k][2]-(k.endsWith('l')?r.gl:r.gr)));const L={ball_l:lo('ball_l'),ball_r:lo('ball_r'),foot_l:lo('foot_l'),foot_r:lo('foot_r')};
const segs=[...new Set(R.map(r=>r.seg))];
for(const s of segs){const A=R.filter(r=>r.seg===s);let out=[];
 for(const side of ['l','r']){let slip=[],n=0,mx=0;for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],g=side==='l'?'gl':'gr';const on=q=>q['ball_'+side][2]-q[g]-L['ball_'+side]<.025&&q['foot_'+side][2]-q[g]-L['foot_'+side]<.06;
   if(on(a)&&on(b)){const d=Math.hypot(b['ball_'+side][0]-a['ball_'+side][0],b['ball_'+side][1]-a['ball_'+side][1])/dt;slip.push(d);mx=Math.max(mx,d);n++}}
  slip.sort((x,y)=>x-y);out.push(side+': planted '+n+'f, slip med '+(slip.length?slip[slip.length>>1].toFixed(2):'-')+' p90 '+(slip.length?slip[Math.floor(slip.length*.9)].toFixed(2):'-')+' max '+mx.toFixed(2)+' m/s')}
 const v=A.map(r=>r.v),hr=A.slice(1).map((r,i)=>{let d=r.h-A[i].h;d=Math.atan2(Math.sin(d),Math.cos(d));return Math.abs(d)/dt});
 const pz=A.map(r=>r.pelvis[2]-r.az);const bob=Math.max(...pz)-Math.min(...pz);
 console.log(s.padEnd(12),'v max',Math.max(...v).toFixed(2),'end',v[v.length-1].toFixed(2),'| turn max',Math.max(0,...hr).toFixed(2),'rad/s | pelvis range',bob.toFixed(3),'|',out.join(' | '))}
// frame-by-frame dump of one segment
if(process.argv[3]){for(const r of R.filter(r=>r.seg===process.argv[3]))console.log(r.i,'v',r.v.toFixed(2),'mv',(r.mv||0).toFixed(2),'h',r.h.toFixed(2),'bl',(r.ball_l[2]-r.gl).toFixed(3),'br',(r.ball_r[2]-r.gr).toFixed(3),'L',r.ball_l.slice(0,2).map(v=>v.toFixed(3)).join(','),'R',r.ball_r.slice(0,2).map(v=>v.toFixed(3)).join(','),r.base)}
