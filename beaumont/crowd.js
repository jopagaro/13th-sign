// ---------- the crowd: women and men as further character models drawn by the same character shader ----------
// Needs DATA.women and / or DATA.men = {info,bin,anim,atlas}. Takes the place of women.js; everything that worked with it still does.
// A look with model:'f' (women) or model:'m' (men) picks outfit and face (women also hairdo and hair); ready-made looks: CROWD.f.info.looks, CROWD.m.info.looks.
// Women: sweater = dress or top, trousers, shoe, metal, glass:1. Men: sweater = shirt, knit or jacket, trousers, shirt = shirt under the jacket (belt on the oxford), metal = tie, shoe, glass:1.
// womanLook(look) fills in whatever is missing. A model that is not packed falls back to the hero.
const crowdSet=(key,D)=>{const W_INFO=D.info,b=b64(D.bin),n=W_INFO.verts*32,vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b.subarray(0,n),gl.STATIC_DRAW);
 [[0,3,gl.FLOAT,0],[1,4,gl.BYTE,12,1],[2,2,gl.UNSIGNED_SHORT,16,1],[3,4,gl.UNSIGNED_BYTE,20,2],[4,4,gl.UNSIGNED_BYTE,24,1],[5,4,gl.UNSIGNED_BYTE,28]].forEach(([i,c,t,o,m])=>{gl.enableVertexAttribArray(i);m===2?gl.vertexAttribIPointer(i,c,t,32,o):gl.vertexAttribPointer(i,c,t,!!m,32,o)});
 // each part (outfit, head, hair, glass) as first index and count, at three levels of detail; the lighter two weld nearby vertices that face the same way
 const full=new Uint32Array(b.slice(n).buffer),dv=new DataView(b.buffer,b.byteOffset),out=[full],part=new Map;let end=full.length;const ranges=[...Object.values(W_INFO.outfits),...W_INFO.faces.map(f=>f.range).filter(Boolean),...Object.values(W_INFO.hairdos),W_INFO.glass,...Object.values(W_INFO.held||{})].filter(r=>r&&r[1]);   // held: tray, violin, cello
 for(const r of ranges)part.set(r[0],[r]);
 const of=new Uint8Array(W_INFO.verts),head=new Uint8Array(W_INFO.verts);ranges.forEach((r,q)=>{const h=W_INFO.faces.some(f=>f.range===r);for(let i=r[0];i<r[0]+r[1];i++){of[full[i]]=q;head[full[i]]=h}});
 for(const [cell0,face,same] of W_INFO.lod||[[.007,.0035,13000],[.020,.011,6500]]){const seens=ranges.map(()=>new Map),map=new Uint32Array(W_INFO.verts);for(let i=0;i<W_INFO.verts;i++){const o=i*32,cell=head[i]?face:cell0,q=k=>Math.round(dv.getFloat32(o+k*4,true)/cell)+256,key=((q(0)*1024+q(1))*1024+q(2))*8192+b[o+28]*256+(dv.getUint16(o+16,true)>>12)*16+(dv.getUint16(o+18,true)>>12),x=dv.getInt8(o+12),y=dv.getInt8(o+13),z=dv.getInt8(o+14);
   const seen=seens[of[i]];let l=seen.get(key),g=-1;if(!l)seen.set(key,l=[]);for(const j of l){const p=j*32;if(x*dv.getInt8(p+12)+y*dv.getInt8(p+13)+z*dv.getInt8(p+14)>same){g=j;break}}if(g<0){l.push(i);g=i}map[i]=g}
  for(const [f,c] of ranges){const t=[];for(let i=f;i<f+c;i+=3){const p=map[full[i]],q=map[full[i+1]],r=map[full[i+2]];if(p!==q&&q!==r&&r!==p)t.push(p,q,r)}out.push(new Uint32Array(t));part.get(f).push([end,t.length]);end+=t.length}}
 const ix=new Uint32Array(end);let at=0;for(const p of out){ix.set(p,at);at+=p.length}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
 // mouth and eyelid shapes, for a set that brings them (D.morph, info.morph): four small offsets for every vertex. Sets without them leave attributes 6 to 9 switched off, which reads as zero
 if(D.morph){const M=W_INFO.morph,q=new Uint8Array(W_INFO.verts*16);q.set(b64(D.morph),M.at*16);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q,gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(6+i);gl.vertexAttribPointer(6+i,4,gl.BYTE,true,16,i*4)}}
 gl.bindVertexArray(null);
 return {key,info:W_INFO,fem:W_INFO.kind||1,vao,part,ANIM:new Float32Array(b64(D.anim).buffer),FS:W_INFO.bones*12,pose:new Float32Array(W_INFO.bones*12),tex:null,src:D.atlas,cx:1.25,oz:.238,lods:[[0,0],[0,0],[0,0]]}};
const CROWD={};if(DATA.women)CROWD.f=crowdSet('f',DATA.women);if(DATA.men)CROWD.m=crowdSet('m',DATA.men);if(DATA.eli)CROWD.e=crowdSet('e',DATA.eli);   // e: Eli on the men's skeleton (kind 3)
const W_M=CROWD.f,M_M=CROWD.m,W_INFO=W_M&&W_M.info,M_INFO=M_M&&M_M.info,isW=c=>!!CROWD[c.model];
async function loadCrowd(tex){for(const S of Object.values(CROWD)){const w=new Image;w.src=S.src;await w.decode();S.tex=tex(w)}}
function womanLook(l){const S=CROWD[l.model];if(!S)return l;const L=Object.values(S.info.looks),b=L.find(d=>d.outfit===l.outfit)||L[0];return {shirt:[.5,.5,.5],...b,...l}}
function sampleW(S,name,ph,wt){if(!(wt>0))return;const {FS,ANIM,pose}=S,[s,N]=S.info.clips[name]||S.info.clips.idle,f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const durOf=c=>isW(c)?CROWD[c.model].info.dur[c.clip]||4:info.dur[c.clip]||2.5;
// metres per stride cycle, walk to run
const strideW=(wr,c)=>{const d=(CROWD[c&&c.model]||W_M||M_M).info.dist;return (d.walk*(1-wr)+d.run*wr)*SC*(c&&c.tall||1)};
function setPoseW(c){const S=CROWD[c.model];S.pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],m=c.mixT??1;sampleW(S,c.clip,c.idle,c.w[0]/s*m);if(m<1)sampleW(S,c.clip0,c.idle0,c.w[0]/s*(1-m));sampleW(S,'walk',c.ph,c.w[1]/s);sampleW(S,'run',c.ph,c.w[2]/s)}
// 0 open, 1 shut: everyone blinks in their own time, now and then twice
function blinkOf(k){k.bk??=[random()*9,2.6+random()*2.6];const [o,p]=k.bk,t=(clock+o)%p,n=floor((clock+o)/p),one=s=>{const u=(t-s)/.17;return u>0&&u<1?min(1,sin(u*PI)*1.5):0};return max(one(.1),n%4===1?one(.42):0)}
// draws her or him; the character program is bound and its model matrix and colours are set. lod 0, 1 or 2. Leaves that mesh and atlas bound.
function drawWoman(k,u,lod,hairLod=lod){const W_M=CROWD[k.model];if(!W_M.tex)return;const I=W_M.info,F=I.faces[k.face|0]&&I.faces[k.face|0].range?I.faces[k.face|0]:I.faces.find(f=>f.range),hr=I.hairdos[k.hairdo]||Object.values(I.hairdos)[0],rs=[I.outfits[k.outfit]||Object.values(I.outfits)[0],F.range,hr].filter(Boolean);if((k.glass||/glass/.test(k.clip))&&I.glass[1])rs.push(I.glass);if(k.held&&I.held&&I.held[k.held])rs.push(I.held[k.held]);
 gl.bindVertexArray(W_M.vao);gl.bindTexture(gl.TEXTURE_2D,W_M.tex);gl.uniform4fv(u.B,W_M.pose);gl.uniform1f(u.fem,W_M.fem);gl.uniform3fv(u.fskin,F.skin);gl.uniform3fv(u.shoe,k.shoe||[.02,.02,.022]);gl.uniform3fv(u.metal,k.metal||[.7,.7,.7]);const bl=k.blink??blinkOf(k),M=I.morph,m=k.mouth||[0,0,0];gl.uniform1f(u.blink,bl);gl.uniform4f(u.mv,...(M?[m[0]*M.scale[0],m[1]*M.scale[1],m[2]*M.scale[2],bl*M.scale[3]]:[0,0,0,0]));   // mouth:[open,O,EE], each 0 to 1
 for(const r of rs){const [f,n]=W_M.part.get(r[0])[(r===hr?hairLod:lod)|0];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,f*4)}gl.uniform1f(u.fem,0);gl.uniform4f(u.mv,0,0,0,0)}
