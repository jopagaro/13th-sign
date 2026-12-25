// transitions: every page-to-page join of the weekend, from the mission data. node joins.cjs -> JSON lines {id, m, a, last, b, next, mode}
global.window=global;const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../../../..');
for(const f of ['friday','saturday','sunday'])eval(fs.readFileSync(path.join(R,'systems',f+'.js'),'utf8'));
const out=[];let n=0;
for(const [m,M] of Object.entries(Sign13Data.missions)){const st=(M.steps||M).filter(s=>!s.off&&!s.todo);
 for(let i=0;i+1<st.length;i++){const a=st[i],b=st[i+1];if(a.scene===b.scene)continue;
  out.push({id:(m[0]+m[1]).toUpperCase()+(++n),m,a:a.scene.replace(/^\.\.\//,''),last:a.id,amode:a.mode,b:b.scene.replace(/^\.\.\//,''),next:b.id,bmode:b.mode,join:a.join||null,time:b.time})}n=0}
console.log(JSON.stringify(out,null,0).replace(/},{/g,'},\n{'));
