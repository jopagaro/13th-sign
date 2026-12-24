// r-feel: where the seated driver (seat(), I.poses) and the walker's 'sit' clip put the body, in the car's frame. node seatfit.cjs [seatModel] [walkModel] [seatX seatY lift]
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'../../../../racekit/media/cast');
const [sm='eliopen',wm='w_eliopen',...rest]=process.argv.slice(2),SEAT=rest.length?rest.map(Number):[-.36,.1,-.2];
const load=n=>{const I=JSON.parse(fs.readFileSync(path.join(D,n+'.json'))),b=fs.readFileSync(path.join(D,n+'.bin'));return {I,b}};
const dq=(q,v)=>{const l=1/Math.hypot(q[0],q[1],q[2],q[3]);q=q.map(x=>x*l);const r=q.slice(0,3),w=q[3],d=q.slice(4,7),dw=q[7];
 const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const c1=cr(r,v).map((x,i)=>x+w*v[i]),c2=cr(r,c1),t=cr(r,d);
 return [0,1,2].map(i=>v[i]+2*c2[i]+2*(w*d[i]-dw*r[i]+t[i]))};
function parts(m,pose){const {I,b}=m,B=I.bones,out={};
 for(let i=0;i<I.v;i++){const o=i*24,p=[b.readInt16LE(o)/9000,b.readInt16LE(o+2)/9000,b.readInt16LE(o+4)/9000];
  const j=[b[o+16],b[o+17],b[o+18],b[o+19]],w=[b[o+20],b[o+21],b[o+22],b[o+23]];const k=w.indexOf(Math.max(...w)),bone=B[j[k]];
  const q=pose(j[k]);const P=q?dq(q,p):p;(out[bone]=out[bone]||[]).push(P)}
 const c={};for(const [k,v] of Object.entries(out)){const s=[0,0,0];for(const p of v)for(let a=0;a<3;a++)s[a]+=p[a]/v.length;
  const lo=[0,1,2].map(a=>Math.min(...v.map(p=>p[a]))),hi=[0,1,2].map(a=>Math.max(...v.map(p=>p[a])));c[k]={c:s.map(x=>+x.toFixed(3)),lo:lo.map(x=>+x.toFixed(3)),hi:hi.map(x=>+x.toFixed(3)),n:v.length}}return c}
const S=load(sm),W=load(wm);
const seat=parts(S,i=>S.I.poses[2].slice(i*8,i*8+8));
const Wm=new Int16Array(W.b.buffer.slice(W.b.byteOffset+W.I.at,W.b.byteOffset+W.b.length)),WN=8*W.I.bones.length,[a0]=W.I.clips.sit;
const sit=parts(W,i=>Array.from(Wm.slice(a0*WN+i*8,a0*WN+i*8+8)).map(x=>x/8192));
const show=['pelvis','spine','thighL','thighR','calfL','calfR','footL','footR','head'];
console.log('seat model',sm,'| walker',wm,"'sit' frame 0, root at INOUT seat",SEAT);
for(const k of show){if(!seat[k]||!sit[k])continue;const w=sit[k].c,wc=[w[0]+SEAT[0],w[1]+SEAT[1],w[2]+SEAT[2]];
 console.log(k.padEnd(7),'seat',JSON.stringify(seat[k].c).padEnd(24),'sit@seat',JSON.stringify(wc.map(x=>+x.toFixed(3))).padEnd(24),'diff',JSON.stringify(wc.map((x,i)=>+(x-seat[k].c[i]).toFixed(3))))}
