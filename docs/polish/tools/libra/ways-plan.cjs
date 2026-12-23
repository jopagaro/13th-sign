// node ways-plan.cjs city.json out-lines.json : builds WAYS from the shared files with a Keep Up line read from city.json, prints lengths and clearances
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../../../../routes/shared/');
const d=JSON.parse(fs.readFileSync(process.argv[2]));const KL=d.KL;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
global.sm=sm;global.cityZ=d.cityZ;
const kat=(s,x=0)=>{const i=Math.max(0,Math.min(KL.length-2,Math.floor((s-KL[0][0])/5))),a=KL[i],b=KL[i+1],f=(s-a[0])/5,h=Math.atan2(b[1]-a[1],b[2]-a[2]);
 return [a[1]+(b[1]-a[1])*f+x*Math.cos(h),a[2]+(b[2]-a[2])*f-x*Math.sin(h),a[3]+(b[3]-a[3])*f]};
const src=fs.readFileSync(R+'heights-line.js','utf8')+'\n'+fs.readFileSync(R+'ways-line.js','utf8')+'\n;module.exports={HL,WAYS}';
const m={exports:{}};new Function('module','sm','cityZ',src)(m,sm,d.cityZ);const {HL,WAYS}=m.exports;
HL.make(kat);const W=WAYS.make(kat);
const L=k=>W[k].T.length;console.log('fork',W.M.fork,'len hill',L('hill'),'harbor',L('harbor'));console.log(JSON.stringify(W.M));
// grades
for(const k of ['hill','harbor']){let g=0,gi=0;for(let i=1;i<L(k);i++){const a=W[k].T[i-1],b=W[k].T[i],s=Math.abs(b[2]-a[2]);if(s>g){g=s;gi=i}}console.log(k,'max grade',(g*100).toFixed(1)+'% at',gi)}
// curvature: tightest radius
for(const k of ['hill','harbor']){const D=W[k].HD;let r=1e9,ri=0;for(let i=5;i<D.length-5;i++){const c=Math.abs(D[i+5]-D[i-5])/10;if(c>1e-6&&1/c<r){r=1/c;ri=i}}console.log(k,'tightest R',r.toFixed(1),'at',ri)}
// footprints within 14 m of each new street
const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
for(const k of ['hill','harbor']){let hits=0;const T=W[k].T;for(let i=W.M.fork;i<T.length;i+=4){const p=T[i];for(const P of d.foot)if(inP(P,p[0],p[1])){hits++;break}}console.log(k,'points inside footprints',hits)}
const out={N:W.hill.T.map(p=>p.map(v=>+v.toFixed(1))),W:W.harbor.T.map(p=>p.map(v=>+v.toFixed(1))),Nname:'hill: Lantern St, Corso Ave (Little Italy), Broadway',Wname:'harbor: Vallejo, Front St, Pier St, Embarcadero, Market St, Union',marks:[]};
const A=W.A;for(const [n,p] of [['fork',W.hill.T[W.M.fork]],['Belvedere',A.BC],['San Lorenzo',W.hill.T[W.M.hill.piazza]],['Broadway',A.N1],['Market Hall',A.MKT],['Pier St',A.PS],['6880',kat(6880)],['7890',A.U0],['crossing 8745',A.C]])out.marks.push([p[0],p[1],n]);
fs.writeFileSync(process.argv[3],JSON.stringify(out));
