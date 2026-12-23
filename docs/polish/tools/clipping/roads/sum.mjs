// Summarise geo.mjs output: runs of solid geometry inside the car envelope, low overhead geometry, road height mismatches, unsupported kerb.
// node sum.mjs out/<name>.json [minDepth]
import {readFileSync} from 'node:fs';
const o=JSON.parse(readFileSync(process.argv[2]));const H=new Map(o.hs);const half=s=>H.get(Math.round(s/2)*2)??0;
const runs=(arr,f,gap=4)=>{arr.sort((a,b)=>a.side-b.side||a.s-b.s);const R=[];for(const h of arr){const l=R[R.length-1];if(l&&l.side===h.side&&h.s-l.s1<=gap){l.s1=h.s;f(l,h)}else{R.push({...h,s0:h.s,s1:h.s,kinds:new Set([h.kind])})}if(R.length)R[R.length-1].kinds.add(h.kind)}return R};
console.log(`== ${o.id} (${o.mode}) S ${o.S0}..${o.S1} finish ${o.finish}  tunnels ${JSON.stringify(o.tunnels)}`);
// body: depth = how far into the 0.92 m car half-width the geometry reaches when the car is on the rail
const B=runs(o.body.map(b=>({...b,depth:.92-b.cl})),(l,h)=>{l.depth=Math.max(l.depth,h.depth);l.cl=Math.min(l.cl,h.cl);l.zmin=Math.min(l.zmin,h.zmin);l.zmax=Math.max(l.zmax,h.zmax);l.n+=h.n});
console.log('-- solid in car envelope (clear = |x|-half; <0 inside the drivable band; <0.92 touches body at the rail)');
for(const r of B.sort((a,b)=>a.cl-b.cl))console.log(`  s ${r.s0}..${r.s1} side ${r.side>0?'+':'-'} clear ${r.cl.toFixed(2)} z ${r.zmin.toFixed(2)}..${r.zmax.toFixed(2)} half ${half(r.s0)} kinds ${[...r.kinds]} n ${r.n}`);
const Cm=runs(o.cam,(l,h)=>{l.cl=Math.min(l.cl,h.cl);l.zmin=Math.min(l.zmin,h.zmin);l.n+=h.n});
console.log('-- low overhead / beside at camera height (z 1.6..3.1, |x|<half+1.3)');
for(const r of Cm.sort((a,b)=>a.cl-b.cl))console.log(`  s ${r.s0}..${r.s1} side ${r.side>0?'+':'-'} clear ${r.cl.toFixed(2)} zmin ${r.zmin.toFixed(2)} kinds ${[...r.kinds]} n ${r.n}`);
console.log('-- road surface vs height(s) (bins where no sample within 6 cm of height(s); near = closest offset)');
const Sf=o.surf.filter(b=>b.n>20&&b.n0===0).sort((a,b)=>a.s-b.s);let cur=null;const SR=[];for(const b of Sf){if(cur&&b.s-cur.s1<=4){cur.s1=b.s;cur.near.push(b.near)}else{cur={s0:b.s,s1:b.s,near:[b.near]};SR.push(cur)}}
for(const r of SR)console.log(`  s ${r.s0}..${r.s1} offset ${Math.min(...r.near).toFixed(2)}..${Math.max(...r.near).toFixed(2)}`);
console.log('-- no ground beside the kerb (|x| half+.1..half+.95, z -.45..+.18), runs >= 10 m');
for(const side of [-1,1]){let st=null;for(let s=o.S0+4;s<=o.S1-4;s+=2){const has=(o.edge[s+'|'+side]||0)>0;if(!has&&st===null)st=s;if((has||s>=o.S1-5)&&st!==null){if(s-st>=10)console.log(`  side ${side>0?'+':'-'} s ${st}..${s} half ${half(st)}`);st=null}}}
