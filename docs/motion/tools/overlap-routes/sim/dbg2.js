const fs=require('fs');let s=fs.readFileSync(__dirname+'/piazza-sim.js','utf8');s=s.replace(/\/\/ the sweep[\s\S]*$/,'');
s+=`folkThings();const f=FOLK[27];for(let k=0;k<30*120;k++){const t=k/30;folkStrollAll(t);const g=folkGap(f.p[0],f.p[1]);if(g<FOLKW.r){const G=FOLKG.get(f.walk.v);console.log(t.toFixed(2),'gap',g.toFixed(3),'lat',G.lat.toFixed(2),'k',G.k.toFixed(2),'dd',f.dd.toFixed(1),'off',folkAtO(f.walk,f.dd,0).map(v=>v.toFixed(2)).join(','))}}`;
eval(s);
