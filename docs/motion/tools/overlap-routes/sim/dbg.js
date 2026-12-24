const fs=require('fs');let s=fs.readFileSync(__dirname+'/piazza-sim.js','utf8');s=s.replace(/\/\/ the sweep[\s\S]*$/,'');
s+=`const f=FOLK[27];const W_=f.walk;const o=folkDetour(W_);const n=o.length,need=FOLKW.r+FOLKW.clear;
for(let k=0;k<n;k++){const d=k*W_.len/n,p=folkAtO(W_,d,0),g=folkGap(p[0],p[1]),p0=folkAt(W_,d),g0=folkGap(p0[0],p0[1]);if(g<FOLKW.r+.02)console.log(k,d.toFixed(1),'off',o[k].toFixed(2),'gap',g.toFixed(2),'gap0',g0.toFixed(2),p.map(v=>v.toFixed(1)).join(','))}`;
eval(s);
