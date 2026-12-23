// node bykind.mjs out/x.json [maxClear] [s0] [s1]: body hits by kind, merged into runs per kind
import {readFileSync} from 'node:fs';
const [f,mc='0.5',a='-1e9',b='1e9']=process.argv.slice(2);const o=JSON.parse(readFileSync(f));
const H=o.body.filter(h=>h.cl<+mc&&h.s>=+a&&h.s<=+b).sort((p,q)=>p.kind-q.kind||p.side-q.side||p.s-q.s);const R=[];
for(const h of H){const l=R[R.length-1];if(l&&l.kind===h.kind&&l.side===h.side&&h.s-l.s1<=6){l.s1=h.s;l.cl=Math.min(l.cl,h.cl);l.n+=h.n;l.zmin=Math.min(l.zmin,h.zmin);l.zmax=Math.max(l.zmax,h.zmax)}else R.push({...h,s0:h.s,s1:h.s})}
for(const r of R)console.log(`kind ${r.kind} side ${r.side>0?'+':'-'} s ${r.s0}..${r.s1} clear ${r.cl.toFixed(2)} z ${r.zmin.toFixed(2)}..${r.zmax.toFixed(2)} n ${r.n}`);
