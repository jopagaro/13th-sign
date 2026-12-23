// ---------- the cut of a kit car's door along its own shut lines, for a page that does not load ../leo/doors.js (Libra's Maserati) ----------
// cars-models (23 Dec): clipPart() and clipCut() of ../leo/doors.js under other names (that file has the explanation). D: the door's shape there
// ({seam, front, lo, top, card, hx}); b: the model's raw bytes; P: its packed parts. Returns {b10, b12, s11, g11}, each {all, body, L, R}
function seamYS(S,z){let i=0;while(i<S.length-2&&z>S[i+1][1])i++;const [y0,z0]=S[i],[y1,z1]=S[i+1];return y0+(y1-y0)*(z-z0)/(z1-z0)}
function clipPartS(D,b,[v,n,t],pick){
 const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),NV=[];
 const rec=i=>i<n?[V.getInt16(i*18,true),V.getInt16(i*18+2,true),V.getInt16(i*18+4,true),V.getInt8(i*18+6),V.getInt8(i*18+7),V.getInt8(i*18+8),
  V.getUint16(i*18+10,true),V.getUint16(i*18+12,true),V.getUint8(i*18+14),V.getUint8(i*18+15),V.getUint8(i*18+16),V.getUint8(i*18+17)]:NV[i-n];
 const pos=i=>{const q=rec(i);return [q[0]/9000,q[1]/9000,q[2]/9000]};
 // inside the door's lines: ahead of its back edge, behind its front edge, above its foot (each > 0 inside)
 const F=[p=>D.front-p[1],p=>p[1]-D.rear(p[2]),p=>p[2]-D.lo],inside=(p,m=0)=>F.every(f=>f(p)>m);
 // the bits that hang together: corners at the same place are one, and so are a triangle's three
 const up=new Int32Array(n).map((_,i)=>i),root=i=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i]}return i},join=(a,c)=>{a=root(a);c=root(c);if(a!==c)up[c]=a};
 {const same=new Map();for(let i=0;i<n;i++){const k=(V.getInt16(i*18,true)+32768)*4294967296+(V.getInt16(i*18+2,true)+32768)*65536+(V.getInt16(i*18+4,true)+32768);
  const o=same.get(k);if(o===undefined)same.set(k,i);else join(o,i)}}
 for(let i=0;i<t;i+=3){join(ix[i],ix[i+1]);join(ix[i],ix[i+2])}
 const bits=new Map();for(let i=0;i<t;i+=3){const r=root(ix[i]);let B=bits.get(r);if(!B)bits.set(r,B={lo:[9,9,9],hi:[-9,-9,-9],tris:0});B.tris++;
  for(let j=0;j<3;j++){const p=pos(ix[i+j]);for(let e=0;e<3;e++){B.lo[e]=min(B.lo[e],p[e]);B.hi[e]=max(B.hi[e],p[e])}}}
 for(const B of bits.values()){B.one=B.lo[0]>.3||B.hi[0]<-.3;B.mid=B.lo.map((a,e)=>(a+B.hi[e])/2);B.ext=B.hi.map((a,e)=>a-B.lo[e])}
 // a new vertex where the edge a-c crosses line f (found by halving, as the back edge bends), once for each edge
 const cut=new Map();
 function cross(a,c,f){const k=a<c?a+'_'+c+'_'+f:c+'_'+a+'_'+f;if(cut.has(k))return cut.get(k);if(a>c)[a,c]=[c,a];
  const A=rec(a),C=rec(c),pa=pos(a),pc=pos(c),fa=F[f](pa);let l=0,h=1;
  for(let j=0;j<24;j++){const m=(l+h)/2,p=pa.map((x,e)=>x+(pc[e]-x)*m);if((F[f](p)>0)===(fa>0))l=m;else h=m}
  const q=(l+h)/2,o=A.map((x,e)=>x+(C[e]-x)*q),nl=hypot(o[3],o[4],o[5])||1;
  for(const e of [0,1,2,6,7,8,9,10])o[e]=round(o[e]);for(const e of [3,4,5])o[e]=round(o[e]/nl*127);o[11]=A[11];
  const id=n+NV.length;NV.push(o);cut.set(k,id);return id}
 // a polygon cut in two by line f: the part inside and the part outside
 function halve(P,f){const I=[],O=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ia=F[f](pos(a))>0,ic=F[f](pos(c))>0;
  (ia?I:O).push(a);if(ia!==ic){const m=cross(a,c,f);I.push(m);O.push(m)}}return [I,O]}
 const L=[[],[],[]],fan=(P,l)=>{for(let i=1;i+1<P.length;i++)l.push(P[0],P[i],P[i+1])},T={};
 for(let i=0;i<t;i+=3){const A=ix[i],B_=ix[i+1],C=ix[i+2],pa=pos(A),pb=pos(B_),pc=pos(C),B=bits.get(root(A));
  T.x=(pa[0]+pb[0]+pc[0])/3;T.y=(pa[1]+pb[1]+pc[1])/3;T.z=(pa[2]+pb[2]+pc[2])/3;T.k=V.getUint8(A*18+17);
  T.nx=(V.getInt8(A*18+6)+V.getInt8(B_*18+6)+V.getInt8(C*18+6))/381;
  const how=pick(B,T),sd=T.x<0?1:2;
  if(how===2){fan([A,B_,C],abs(B.mid[0])>.3&&inside(B.mid,.004)?L[sd]:L[0]);continue}
  if(how!==1){L[0].push(A,B_,C);continue}
  let ins=[[A,B_,C]];for(let f=0;f<3;f++){const next=[];for(const P of ins){const [I,O]=halve(P,f);if(I.length>2)next.push(I);if(O.length>2)fan(O,L[0])}ins=next}
  for(const P of ins)fan(P,L[sd])}
 const nv=n+NV.length,bytes=new Uint8Array(18*nv),W=new DataView(bytes.buffer);bytes.set(b.subarray(v,v+18*n));
 NV.forEach((o,j)=>{const at=(n+j)*18;for(let e=0;e<3;e++){W.setInt16(at+2*e,o[e],true);W.setInt8(at+6+e,o[3+e])}W.setUint16(at+10,o[6],true);W.setUint16(at+12,o[7],true);
  for(let e=0;e<4;e++)W.setUint8(at+14+e,o[8+e])});
 const buf=l=>l.length?{vao:meshVao(bytes,0,nv,new Uint16Array(l)),t:l.length}:null;
 return {all:buf(Array.from(ix)),body:buf(L[0]),L:buf(L[1]),R:buf(L[2]),added:NV.length}}
function clipCutS(D,b,P){if(D.seam&&!D.rear)D.rear=z=>seamYS(D.seam,z);const small=B=>B.tris<=600&&B.ext[1]<.35;
 return {b10:clipPartS(D,b,P[10].s,(B,T)=>B.one&&small(B)?(B.mid[2]<D.top?2:0):abs(T.x)>.5&&T.z<D.top?1:0),
  b12:clipPartS(D,b,P[12].s,B=>B.one&&min(abs(B.lo[0]),abs(B.hi[0]))>D.card?1:0),
  s11:clipPartS(D,b,P[11].s,(B,T)=>!B.one||(T.k!==0&&T.k!==2)?0:small(B)&&B.tris<=60?2:abs(T.x)>.5?1:0),
  g11:clipPartS(D,b,P[11].g,(B,T)=>abs(T.nx)>.5&&abs(T.x)>.5?1:0)}}
