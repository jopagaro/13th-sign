const fs=require('fs');process.argv.length=2;let s=fs.readFileSync(__dirname+'/piazza-sim.js','utf8');s=s.replace(/\/\/ the sweep[\s\S]*$/,'');
s+=`folkThings();for(let k=0;k<30*1229;k++){folkStrollAll(k/30)}
const B=FOLK[30],g=FOLKG.get(B.walk.v);console.log('B group members',g.m.map(f=>FOLK.indexOf(f)),'k',g.k,'p',B.p.slice(0,2));
for(const o of FOLK.filter(f=>f.walk&&!g.m.includes(f))){const rx=o.p[0]-B.p[0],ry=o.p[1]-B.p[1],d=hypot(rx,ry);console.log(FOLK.indexOf(o),'d',d.toFixed(2),'ah',((rx*B.dx+ry*B.dy)/d).toFixed(2),'ls',(rx*B.dy-ry*B.dx).toFixed(2),'vv',o.vv.toFixed(2),'k',FOLKG.get(o.walk.v).k.toFixed(2))}
for(const m of g.m){console.log('member',FOLK.indexOf(m),m.p.slice(0,2).map(v=>v.toFixed(2)),'vv',m.vv)}`;
eval(s);
