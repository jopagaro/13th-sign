const fs=require('fs'),read=n=>fs.readFileSync(n+'.js','utf-8');
eval(read('engine').split('const {sin')[1].replace(/^/,'const {sin').split('function program')[0]+read('world').split('const envPr')[0]+read('race')+read('pilot')+`
for(let i of [0,1,2]){
 let q=fresh(),damage=0;
 for(let j=0;j<120*90&&!q.end;j++){
 let a=pilot(q);if(i===1)a.gas=true;if(i===2)a={gas:true};
 raceStep(q,1/120,a);if(q.damage>=1)damage++;if(i===0&&j%360==0)console.log(...[q.time,q.s,q.x,q.b-q.s,q.bx,q.v,q.bv,q.turn,q.gear].map(a=>a.toFixed(1)));
 }console.log(i,q.won,q.finishTime,q.s-q.b,damage)
}
`)
