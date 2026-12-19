// ---------- motorcycles ----------
// The parked bikes are the game's own superbike mesh (the one raced in ../bike), copied by src/bike_extract.py without its maker's
// lettering and repainted three ways. bike(v) builds one about the origin: tyres on z = 0, nose toward +x, leaning left on a side
// stand with the bars turned. v = 0, 1, 2 picks the paint.
let bkParts=null;
function bkLoad(){const b=atob(DATA.bike.bin),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);const dv=new DataView(a.buffer);
 bkParts=DATA.bike.index.map(p=>{const P=[],N=[],M=[],I=[];for(let i=0;i<p.v;i++){const o=p.o+i*18;P.push([dv.getInt16(o,true)/9000,dv.getInt16(o+2,true)/9000,dv.getInt16(o+4,true)/9000]);N.push([dv.getInt8(o+6)/127,dv.getInt8(o+7)/127,dv.getInt8(o+8)/127]);M.push([a[o+14],a[o+15],a[o+16],a[o+17]])}
  for(let i=0;i<p.t;i++)I.push(dv.getUint16(p.o+p.v*18+i*2,true));return {...p,P,N,M,I}})}
function bike(v,o={}){if(!bkParts)bkLoad();const lean=o.lean??.17,steer=o.steer??.42,s0=G.length;
 // mesh axes are x right, y forward; here the nose points along +x and the bike's left is +y
 const fwd=p=>[p[1],-p[0],p[2]];
 for(const p of bkParts){const R=p.steer?rotZ(steer):rotZ(0),at=fwd(p.at),T=q=>add(mv(R,fwd(q)),at),TN=q=>mv(R,fwd(q));
  for(let i=0;i<p.I.length;i+=3){const m=p.M[p.I[i]];for(let j=0;j<3;j++){const k=p.I[i+j];G.push(...T(p.P[k]),...TN(p.N[k]),m[0]*256+m[1],v*65536+m[2]*256+m[3],50)}}}
 // lean it over about the line the tyres stand on
 xf(s0,rotX(-lean),[0,0,.085*(1-cos(lean))]);
 // side stand: pivot under the frame on the left, foot on the floor
 const top=add(mv(rotX(-lean),[-.12,.13,.34]),[0,0,.02]),foot=[top[0]+.07,top[1]+.19,.012];tube([top,foot],[.014,.011],75,6);
 group(()=>box(-.035,-.02,-.012,.035,.02,0,75),rotZ(.3),foot)}
