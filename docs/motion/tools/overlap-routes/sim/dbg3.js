const fs=require('fs');let s=fs.readFileSync(__dirname+'/piazza-sim.js','utf8');s=s.replace(/\/\/ the sweep[\s\S]*$/,'');
const [A,B_,T0,T1]=process.argv.slice(2).map(Number);process.argv.length=2;
s+=`folkThings();const a=FOLK[${A}],b=FOLK[${B_}];for(let k=0;k<30*${T1};k++){const t=k/30;folkStrollAll(t);if(t<${T0})continue;if(k%3)continue;const ga=FOLKG.get(a),gb=FOLKG.get(b);
 console.log(t.toFixed(2),'d',hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]).toFixed(2),'A v',a.vv.toFixed(2),'k',ga.k.toFixed(2),'lat',ga.lat.toFixed(2),'dir',a.dx.toFixed(2),a.dy.toFixed(2),' B v',b.vv.toFixed(2),'k',gb.k.toFixed(2),'lat',gb.lat.toFixed(2),'dir',b.dx.toFixed(2),b.dy.toFixed(2),'keys',ga.key.toFixed(3),gb.key.toFixed(3))}`;
eval(s);
