const c=require('./ku.cjs');const fs=require('fs'),vm=require('vm');
vm.runInContext(fs.readFileSync(__dirname+'/../../../../routes/shared/heights-line.js','utf8').replace(/^const /gm,'var '),c);
c.HL.make(c.atK);const st=+process.argv[2]||0,en=+process.argv[3]||940,step=+process.argv[4]||20;
for(let m=st;m<=en;m+=step){const p=c.HL.at(m);console.log(m,p.map(v=>v.toFixed(1)).join(' '),'hd',(c.HL.heading(m)*180/Math.PI).toFixed(1))}
