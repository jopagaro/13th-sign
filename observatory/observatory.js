'use strict';
// The 13th Sign: the observatory, Sunday 11 PM to 2 AM (Pisces). One file of WebGL 2, no libraries.
// The engine is Elysium's (../elysium/elysium.js, itself the Beaumont house's); the place (plan.js, place.js), its shaders (shade.js), the sky and the
// pictures (sky.js), the two cars (cars.js, Elysium's street.js) and the night (story.js) are this page's.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,preserveDrawingBuffer:testing});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4)
{const e=gl&&gl.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const SC=1.088,NL=20,ND=14;                                                 // lamps and downlights that can reach one room
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define ND '+ND+'\n#define NM '+moons.length+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

/*#plan.js*/
/*#props13.js*/
const props=Props13(gl,DATA.props,{radius:.27,zone:()=>ZONE});
// ---------- geometry helpers ----------
// ---------- geometry helpers ----------
// G is the list being filled (9 numbers a vertex: position, normal, uv, material). XF is the current placement: everything built inside place() is turned and moved.
let G=[],XF=null,FLOORZ=0,ZONE=0;const ZG=ZONES.map(()=>[]),GF=ZONES.map(()=>[]),zone=i=>{ZONE=i;G=ZG[i]};zone(CLUB);
const tp=p=>XF?[XF.x+p[0]*XF.c-p[1]*XF.s,XF.y+p[0]*XF.s+p[1]*XF.c,XF.z+p[2]]:p,tn=n=>XF?[n[0]*XF.c-n[1]*XF.s,n[0]*XF.s+n[1]*XF.c,n[2]]:n;
function place(x,y,r,f,z=0){const o=XF,c=cos(r),s=sin(r);XF=o?{x:o.x+x*o.c-y*o.s,y:o.y+x*o.s+y*o.c,z:o.z+z,c:o.c*c-o.s*s,s:o.s*c+o.c*s}:{x,y,z,c,s};f();XF=o}
const into=(g,f)=>{const o=G;G=g;f();G=o};
function quad(a,b,c,d,m,uv){a=tp(a);b=tp(b);c=tp(c);d=tp(d);const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// a box in a palette material: u picks the colour, v the finish
const bx=(a,b,c,d,e,f,m,u,v=0)=>box(a,b,c,d,e,f,m,[u,v,u,v]);
const cell=i=>[(i%4)/4+.004,floor(i/4)/4+.004,(i%4+1)/4-.004,floor(i/4)/4+.246];
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// boxes placed against a wall: d is the distance out from it, t the position along it from the centre c
const onWall=(ax,pos,dir,c)=>(d0,d1,t0,t1,z0,z1,m,uv)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,c+t0,z0,b,c+t1,z1,m,uv):box(c+t0,a,z0,c+t1,b,z1,m,uv)};
const out=(ax,pos,dir,c,d,z)=>ax==='x'?[pos+dir*d,c,z]:[c,pos+dir*d,z];
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
// a smooth surface: f(u,v) gives [x,y,z,nx,ny,nz] and optionally its own uv
function grid(nu,nv,f,m,tu=0,tv=0){const P=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv),p=tp(q);let n=tn([q[3],q[4],q[5]]);if(hypot(...n)<1e-9)n=[0,0,1];P.push([p[0],p[1],p[2],n[0],n[1],n[2],q[6]??tu,q[7]??tv,m])}
 const at=(i,j)=>P[i*(nv+1)+j];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])G.push(...at(i+a,j+b))}
// a turned shape round a vertical axis: the profile is [radius,height] pairs from the bottom up
function lathe(cx,cy,pr,m,o={}){const seg=o.seg||14,a0=o.a0||0,a1=o.a1??2*PI,sn=[];for(let i=0;i<pr.length-1;i++){const dr=pr[i+1][0]-pr[i][0],dz=pr[i+1][1]-pr[i][1],l=hypot(dr,dz)||1;sn.push([dz/l,-dr/l])}
 for(let i=0;i<pr.length-1;i++){const nA=o.smooth&&i>0?[sn[i][0]+sn[i-1][0],sn[i][1]+sn[i-1][1]]:sn[i],nB=o.smooth&&i<sn.length-1?[sn[i][0]+sn[i+1][0],sn[i][1]+sn[i+1][1]]:sn[i];
  grid(seg,1,(u,v)=>{const a=a0+(a1-a0)*u,r=mix(pr[i][0],pr[i+1][0],v),z=mix(pr[i][1],pr[i+1][1],v),n=v?nB:nA;return [cx+r*cos(a),cy+r*sin(a),z,n[0]*cos(a),n[0]*sin(a),n[1]]},m,o.u||0,o.v||0)}}
// a rounded solid (superellipsoid): e near 0 is a box with soft edges, 1 an ellipsoid. rx, ry, rz tilt it; jit makes its surface lumpy (leaves), js varies the lumps.
const spw=(x,e)=>Math.sign(x)*abs(x)**e;
function blob(cx,cy,cz,sx,sy,sz,m,o={}){const e1=o.e1??1,e2=o.e2??e1,cr=cos(o.rz||0),sr=sin(o.rz||0),cxr=cos(o.rx||0),sxr=sin(o.rx||0),cyr=cos(o.ry||0),syr=sin(o.ry||0);
 const R=v=>{let [x,y,z]=v;[y,z]=[y*cxr-z*sxr,y*sxr+z*cxr];[x,z]=[x*cyr+z*syr,-x*syr+z*cyr];[x,y]=[x*cr-y*sr,x*sr+y*cr];return [x,y,z]};
 grid(o.nu||12,o.nv||8,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),J=o.jit?1+o.jit*(sin(ca*cb*5.1+(o.js||0))*sin(sa*cb*4.7+1.3)*sin(sb*5.3+.7)*1.6+.45*sin(ca*cb*11.3+2.)*sin(sa*cb*12.1+(o.js||0))):1,p=R([sx*J*spw(cb,e1)*spw(ca,e2),sy*J*spw(cb,e1)*spw(sa,e2),sz*J*spw(sb,e1)]),n=R([spw(cb,2-e1)*spw(ca,2-e2)/sx,spw(cb,2-e1)*spw(sa,2-e2)/sy,spw(sb,2-e1)/sz]);return [cx+p[0],cy+p[1],cz+p[2],...n]},m,o.u||0,o.v||0)}
// a round bar along a path; r may be a function of the distance along it (0 to 1)
function tube(pts,r,m,o={}){const sides=o.sides||8,n=pts.length,fr=[];let pa=null;for(let i=0;i<n;i++){const t=norm(sub(pts[min(n-1,i+1)],pts[max(0,i-1)]));let a=pa?sub(pa,t.map(x=>x*dot(pa,t))):cross(t,abs(t[2])>.9?[1,0,0]:[0,0,1]);a=norm(a);pa=a;fr.push([a,cross(t,a)])}
 grid(n-1,sides,(u,v)=>{const i=Math.round(u*(n-1)),[a,b]=fr[i],th=v*2*PI,c=cos(th),s=sin(th),q=pts[i],R=typeof r==='function'?r(i/(n-1)):r,nn=[a[0]*c+b[0]*s,a[1]*c+b[1]*s,a[2]*c+b[2]*s];return [q[0]+nn[0]*R,q[1]+nn[1]*R,q[2]+nn[2]*R,...nn]},m,o.u||0,o.v||0)}

/*#place.js*/
// ---------- vertex ranges: room by room, then the floors, the mirrors and the door leaves, so that each can be drawn on its own ----------
const reflect=(n,d)=>{const [a,b,c]=n;return new Float32Array([1-2*a*a,-2*a*b,-2*a*c,0,-2*a*b,1-2*b*b,-2*b*c,0,-2*a*c,-2*b*c,1-2*c*c,0,-2*d*a,-2*d*b,-2*d*c,1])};
const planes=[{floor:1,n:[0,0,1],d:0,parts:[]},...mirrors];const ZR=[];let hallCount=0;
{const L=[];let at=0;const add=g=>{const q=[at,g.length/9];at+=q[1];L.push(g);return q};ZG.forEach((g,i)=>ZR[i]=add(g));GF.forEach((g,i)=>{if(g.length)planes[0].parts.push([i,...add(g)])});for(const m of mirrors)m.parts=[[m.z,...add(m.g)]];for(const d of DOORS)d.r=add(d.g);for(const x of XR)x.r=add(x.g);
 for(const p of planes)p.R=reflect(p.n,p.d);const A=new Float32Array(at*9);let k=0;for(const g of L){A.set(g,k);k+=g.length}hallCount=at;
 var hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)})}
// which lamps a room gets: its own first, then those of the rooms open to it, by how strongly they reach its plan
ZONES.forEach((Z,zi)=>{const [x0,y0,x1,y1]=Z.b,sc=(p,i,rr_,z)=>{if(!Z.from.includes(z))return 0;const d=hypot(max(x0-p[0],0,p[0]-x1),max(y0-p[1],0,p[1]-y1));return d>=rr_?0:i/(1+.5*d*d)*(1-d/rr_)*(z===zi?4:1)};
 const pick=(a,f,n)=>a.map(l=>[f(l),l]).filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,n).map(q=>q[1]);Z.L=pick(lamps,l=>sc(l.p,l.i,l.r,l.z),NL);Z.D=pick(downs,d=>sc(d,d[3],d[2]>4?3:1.6,d[4]),ND);Z.nL=lamps.filter(l=>l.z===zi).length;
 const own=lamps.find(l=>l.z===zi&&l.key);Z.key=own?[...own.p,1]:[0,0,0,0];Z.DV=new Float32Array(ND*4);Z.D.forEach((d,i)=>Z.DV.set(d.slice(0,4),i*4));Z.LV=new Float32Array(NL*4);Z.LCV=new Float32Array(NL*4);Z.L.forEach((l,i)=>Z.LCV.set([...l.c,l.r],i*4))});

/*#sky.js*/
/*#farworld.js*/
/*#shade.js*/
// ---------- people ----------
const b64=s=>{if(typeof s!=='string')return s;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a},info={dur:{}};
const WALK=1.35,RUN=4.0,ease=(k,dt)=>1-exp(-k*dt);let clock=0;
/*#crowd.js*/
/*#npcstep.js*/
/*#steer.js*/
const dress=(m,n)=>womanLook({model:m,...CROWD[m].info.looks[n]});
function makeChar(x,y,h,l){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...l}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
// motion-player (as Beaumont, docs/motion/done-npc-clubs.md): everyone's step is NPC.step (../people/npcstep.js): phase by distance only, shorter steps when slow,
// clip fades on any clip change, own idle rates, heads turned to c.heed (Eli's own pose still comes from his Motion actor)
function animate(c,dt){NPC.step(c,dt)}
// change what someone is doing without a jump
function play(c,clip){if(c.clip===clip)return;c.clip0=c.clip;c.idle0=c.idle;c.clip=clip;c.idle=0;c.mixT=0}
/*#carpath.js*/   // motion-cars: ../routes/shared/carpath.js, for Marina's pull-out (build.py)
/*#cars.js*/
/*#cast.js*/
const chars=[player,...npcs];
// ---------- worn over a look, and held in a hand ----------
// A coat: a second skin made from the wearer's own outfit where it covers the shoulders, back, arms and hips, set a little out from it and drawn in one colour.
// It keeps the bones and weights of the mesh it is made from, so it moves with her. Left open down the front, to the knee. k.coat=makeCoat(set,outfit,colour)
function makeCoat(set,outfit,col,o={}){const S=CROWD[set],I=S.info,D=set==='f'?DATA.women:set==='m'?DATA.men:DATA.eli,b=b64(D.bin),V=I.verts,dv=new DataView(b.buffer,b.byteOffset,b.byteLength),idx=new Uint32Array(b.slice(V*32).buffer),N=I.bone_names;
 const ok=new Set(['Hips','Spine','Chest','Clavicle.L','Clavicle.R','UpperArm.L','UpperArm.R','Forearm.L','Forearm.R','Thigh.L','Thigh.R'].map(n=>N.indexOf(n))),arm=new Set(['UpperArm.L','UpperArm.R','Forearm.L','Forearm.R'].map(n=>N.indexOf(n)));
 const [f0,cnt]=I.outfits[outfit],seen=new Map,keep=v=>{let r=seen.get(v);if(r!==undefined)return r;const q=v*32;let bb=0,bw=-1;for(let j=0;j<4;j++){const w=b[q+24+j];if(w>bw){bw=w;bb=b[q+20+j]}}
   const x=dv.getFloat32(q,true),y=dv.getFloat32(q+4,true),z=dv.getFloat32(q+8,true);r=ok.has(bb)&&z>(o.hem??.24)&&!(y<-.04&&abs(x-1.25)<(o.open??.055)&&z>.4&&z<1.13)?(arm.has(bb)?2:1):0;seen.set(v,r);return r};
 const tri=[];for(let i=f0;i<f0+cnt;i+=3){const a=idx[i],c=idx[i+1],e=idx[i+2];if(keep(a)&&keep(c)&&keep(e))tri.push(a,c,e)}
 // the colour: one flat cell of her own atlas (the skirt's), tinted
 let uv=null;for(let i=f0;i<f0+cnt&&!uv;i++){const q=idx[i]*32;if(b[q+28]===3)uv=[dv.getUint16(q+16,true),dv.getUint16(q+18,true)]}
 const map=new Map,vs=[];for(const v of tri)if(!map.has(v)){map.set(v,vs.length);vs.push(v)}
 const vb=new Uint8Array(vs.length*32),w=new DataView(vb.buffer);vs.forEach((v,i)=>{const q=v*32,t=i*32;vb.set(b.subarray(q,q+32),t);const d=seen.get(v)===2?(o.sleeve??.016):(o.off??.024);
  for(let j=0;j<3;j++)w.setFloat32(t+j*4,dv.getFloat32(q+j*4,true)+dv.getInt8(q+12+j)/127*d,true);if(uv){w.setUint16(t+16,uv[0],true);w.setUint16(t+18,uv[1],true)}vb[t+28]=3;vb[t+30]=34;vb[t+31]=0});
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
 [[0,3,gl.FLOAT,0],[1,4,gl.BYTE,12,1],[2,2,gl.UNSIGNED_SHORT,16,1],[3,4,gl.UNSIGNED_BYTE,20,2],[4,4,gl.UNSIGNED_BYTE,24,1],[5,4,gl.UNSIGNED_BYTE,28]].forEach(([i,c,t,o,m])=>{gl.enableVertexAttribArray(i);m===2?gl.vertexAttribIPointer(i,c,t,32,o):gl.vertexAttribPointer(i,c,t,!!m,32,o)});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(tri.map(v=>map.get(v))),gl.STATIC_DRAW);gl.bindVertexArray(null);
 return {vao,count:tri.length,col}}
// after the look itself, with its pose and placing still set
function drawCoat(k,u){const C=k.coat,S=CROWD[k.model];gl.bindVertexArray(C.vao);gl.uniform1f(u.fem,S.fem);if(u.trousers)gl.uniform3fv(u.trousers,C.col);gl.drawElements(gl.TRIANGLES,C.count,gl.UNSIGNED_INT,0);gl.uniform1f(u.fem,0)}
// the pose someone is drawn in: their clip, and on top of it an arm put somewhere: for someone eating (k.eat), the fork from the plate to the mouth and
// back; for someone reaching (k.reach), a hand to a point in the room (a pan of the scales, somebody's hand) and back
function poseOf(k){NPC.pose(k);   /* motion-player: clips blended as rotations, head turned to k.heed (npcstep.js) */if(k.eat)eatArm(k);if(k.reach&&k.reach.length)reachArms(k)}
// An arm is reached, not aimed: the wrist is put where the hand's working point must be (two bones, shoulder to elbow to wrist, the elbow kept out and
// down where it hangs), then the hand is turned so that point is on the goal. The working point is the middle of the grip, or the tines of a fork held
// the way heldBuild() draws FORKG (turn .3: out of the fist, .105 beyond the grip). Everything is in the model's own space (it faces -y, its right is -x).
const ARMB={};
function armBones(k,side){const S=CROWD[k.model],I=S.info,key=k.model+side;return ARMB[key]??=(()=>{const N=I.bone_names,i=n=>N.indexOf(n),kids=b=>{const o=[b];for(let j=0;j<N.length;j++){let p=I.parents[j];while(p>=0&&p!==b)p=I.parents[p];if(p===b&&j!==b)o.push(j)}return o};
  const ha=i('Hand.'+side),hb=I.bind[ha],ax=norm(sub(I.bind[i('Middle.'+side)],hb)),t0=sub(I.bind[i('Thumb.'+side)],hb),az=norm(cross(ax,t0)),ay=cross(az,ax),c=cos(.3),s=sin(.3),ux=ay.map((v,j)=>v*c+az[j]*s),
   grip=hb.map((v,j)=>v+ax[j]*.055+t0[j]*.25),fork=grip.map((v,j)=>v+ux[j]*.105),hd=i('Head'),hh=I.bind[hd];
  return {ua:i('UpperArm.'+side),fa:i('Forearm.'+side),ha,hd,grip,fork,mid:I.bind[i('Middle.'+side)],lips:[hh[0],hh[1]-.088,hh[2]+.004],head:kids(hd),hand:kids(ha),fore:kids(i('Forearm.'+side)),upper:kids(i('UpperArm.'+side)),out:side==='R'?-1:1}})()}
const poseAt=(P,b,r)=>{const o=b*12;return [0,4,8].map(q=>P[o+q]*r[0]+P[o+q+1]*r[1]+P[o+q+2]*r[2]+P[o+q+3])};
// turn a chain of bones about a pivot: about an axis by an angle, or so that the direction from the pivot to one point swings onto another
function poseTurn(P,bones,pv,n,an){const c=cos(an),sv=sin(an),C=1-c,Q=[c+n[0]*n[0]*C,n[0]*n[1]*C-n[2]*sv,n[0]*n[2]*C+n[1]*sv,n[1]*n[0]*C+n[2]*sv,c+n[1]*n[1]*C,n[1]*n[2]*C-n[0]*sv,n[2]*n[0]*C-n[1]*sv,n[2]*n[1]*C+n[0]*sv,c+n[2]*n[2]*C];
 for(const b of bones){const o=b*12,M=P.slice(o,o+12),t3=[M[3]-pv[0],M[7]-pv[1],M[11]-pv[2]];for(let r=0;r<3;r++){for(let j=0;j<3;j++)P[o+r*4+j]=Q[r*3]*M[j]+Q[r*3+1]*M[4+j]+Q[r*3+2]*M[8+j];P[o+r*4+3]=Q[r*3]*t3[0]+Q[r*3+1]*t3[1]+Q[r*3+2]*t3[2]+pv[r]}}}
function poseSwing(P,bones,pv,from,to){const v=norm(sub(from,pv)),w=norm(sub(to,pv)),ax=cross(v,w),sn=hypot(...ax);if(sn<1e-5)return;poseTurn(P,bones,pv,ax.map(q=>q/sn),atan2(sn,dot(v,w)))}
// a point in the room, in someone's model space (before they are turned and scaled into the room)
function toModel(k,p){const S=CROWD[k.model],a=PI-k.h,ca=cos(a),sa=sin(a),s=SC*(k.tall||1),dx=(p[0]-k.x)/s,dy=(p[1]-k.y)/s;return [ca*dx+sa*dy+S.cx,-sa*dx+ca*dy,(p[2]-k.z)/s-S.oz]}
// the arm: the end point (B.grip or B.fork) onto goal, the wrist off it along wv (the hand's length away)
function armTo(k,B,goal,wv,end,fd){const P=CROWD[k.model].pose,I=CROWD[k.model].info,at=(b,r)=>poseAt(P,b,r),add3=(a,b,f=1)=>a.map((q,i)=>q+b[i]*f);
 const S0=at(B.ua,I.bind[B.ua]),E0=at(B.fa,I.bind[B.fa]),W0=at(B.ha,I.bind[B.ha]),la=hypot(...sub(E0,S0)),lb=hypot(...sub(W0,E0)),Tw=add3(goal,wv);
 const D=sub(Tw,S0),dd=hypot(...D)||1,n=D.map(q=>q/dd),d=clamp(dd,abs(la-lb)+.01,la+lb-.004);
 let pole=add3(sub(E0,S0),[B.out*.3,-.05,-.6]);pole=norm(add3(pole,n,-dot(pole,n)));
 const x=(la*la-lb*lb+d*d)/(2*d),hh=sqrt(max(0,la*la-x*x)),E1=add3(add3(S0,n,x),pole,hh);
 poseSwing(P,B.upper,S0,E0,E1);poseSwing(P,B.fore,at(B.fa,I.bind[B.fa]),at(B.ha,I.bind[B.ha]),Tw);poseSwing(P,B.hand,at(B.ha,I.bind[B.ha]),at(B.ha,end),goal);
 // and rolled about the line from the wrist to that point so the fingers go the way asked (fd), not up across the face
 if(fd){const W=at(B.ha,I.bind[B.ha]),a=norm(sub(goal,W)),f=sub(at(B.ha,B.mid),W),pr=v=>{const q=sub(v,a.map(x=>x*dot(v,a)));return norm(q)},f1=pr(f),d1=pr(fd),an=atan2(dot(cross(f1,d1),a),dot(f1,d1));poseTurn(P,B.hand,W,a,an)}}
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function eatArm(k){const S=CROWD[k.model],I=S.info,P=S.pose,B=armBones(k,'R'),at=(b,r)=>poseAt(P,b,r);
 // a mouthful every few seconds: down at the plate, up, a moment there, down; not while he is speaking
 const t=(clock+k.eat.ph)%k.eat.every,u=k.says!==undefined&&performance.now()-k.says<2600?0:t<1.6?0:t<2.25?smooth((t-1.6)/.65):t<2.8?1:t<3.5?1-smooth((t-2.8)/.7):0;
 // the head comes down to the fork as it rises (a turn about the model's +x puts the face down)
 if(u>0)poseTurn(P,B.head,at(B.hd,I.bind[B.hd]),[1,0,0],.16*u);
 const mouth=at(B.hd,B.lips),pm=toModel(k,k.eat.plate);
 // where the tines go, and the wrist then: over and behind the plate, the fork pointing down into it; at the top below the lips, in front and a little
 // out to his right, so the fork comes up at a shallow slope from the front (the elbow kept down under the shoulder, the forearm clear of the face)
 const goal=pm.map((q,i)=>q+(mouth[i]-q)*u),vp=norm([-.25,.45,.85]),vm=norm([-.5,-.8,-.3]),v=norm(vp.map((q,i)=>q+(vm[i]-q)*u)),lw=hypot(...sub(B.fork,I.bind[B.ha]));
 armTo(k,B,goal,v.map(q=>q*lw),B.fork,norm([-B.out*.45,-.25*u,-.85]))}
// k.reach: [{side:'R'|'L', at:[x,y,z] or a function giving it, t0 (clock), up, hold, down (seconds; hold null: until let go)}]. On the way the hand moves
// from where the clip has it to the goal; the wrist stays on the line back toward the shoulder, so the arm goes out straight-ish and the elbow bends down
function reachArms(k){const S=CROWD[k.model],I=S.info,P=S.pose;for(const r of k.reach){const e=clock-r.t0,u=e<0?0:e<r.up?smooth(e/r.up):r.hold==null||e<r.up+r.hold?1:1-smooth((e-r.up-r.hold)/r.down);if(u<=0)continue;
  const B=armBones(k,r.side),at=(b,q)=>poseAt(P,b,q),g0=at(B.ha,B.grip),W0=at(B.ha,I.bind[B.ha]),tg=toModel(k,typeof r.at==='function'?r.at():r.at),S0=at(B.ua,I.bind[B.ua]),lw=hypot(...sub(B.grip,I.bind[B.ha]));
  const goal=g0.map((q,i)=>q+(tg[i]-q)*u),wv1=norm(sub(S0,tg)).map((q,i)=>q*lw*.9+[0,0,.35*lw][i]),wv0=sub(W0,g0),wv=wv0.map((q,i)=>q+(wv1[i]-q)*u);armTo(k,B,goal,wv,B.grip,r.fingers||[0,-.5,-.85])}
 k.reach=k.reach.filter(r=>r.hold==null||clock-r.t0<r.up+r.hold+r.down)}
// where a point given in a person's rest pose is now, bent by one bone: the same sums the character shader does, for one bone
function boneTo(k,bone){const S=CROWD[k.model],I=S.info,b=I.bone_names.indexOf(bone);poseOf(k);const P=S.pose.slice(b*12,b*12+12),a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll||0),sr=sin(k.roll||0),cp=cos(k.pit||0),sp=sin(k.pit||0),
  R=[ca*cr,sa*cr,-sr,ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp,ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1));
 const pt=r=>{const x=P[0]*r[0]+P[1]*r[1]+P[2]*r[2]+P[3]-S.cx,y=P[4]*r[0]+P[5]*r[1]+P[6]*r[2]+P[7],z=P[8]*r[0]+P[9]*r[1]+P[10]*r[2]+P[11]+S.oz;return [k.x+R[0]*x+R[3]*y+R[6]*z,k.y+R[1]*x+R[4]*y+R[7]*z,k.z+R[2]*x+R[5]*y+R[8]*z]},
  dir=n=>{const x=P[0]*n[0]+P[1]*n[1]+P[2]*n[2],y=P[4]*n[0]+P[5]*n[1]+P[6]*n[2],z=P[8]*n[0]+P[9]*n[1]+P[10]*n[2];return norm([R[0]*x+R[3]*y+R[6]*z,R[1]*x+R[4]*y+R[7]*z,R[2]*x+R[5]*y+R[8]*z])};
 return {pt,dir,bind:n=>I.bind[I.bone_names.indexOf(n)]}}
// small things held in a hand (a key, a fork): made once round the origin (x out of the fist, z along the fingers), placed in the grip each frame and drawn with the rooms' materials
const HELD=[];
function holdable(f){const g=[],o=XF;XF=null;into(g,f);XF=o;return new Float32Array(g)}
// hand: which hand, at: [out of the fist, along the fingers, through the palm] from the middle of the grip, turn: about the fingers
function grip(k,g,o={}){const h={k,g,hand:o.hand||'R',at:o.at||[0,0,0],turn:o.turn||0,tilt:o.tilt||0,s:o.size||1,pinch:o.pinch||0};HELD.push(h);return h}
const ungrip=h=>{const i=HELD.indexOf(h);if(i>=0)HELD.splice(i,1)};
let heldVao=null,heldBuf=null,heldN=0;
function heldBuild(){heldN=0;if(!HELD.length)return;const parts=[];for(const h of HELD){const k=h.k;if(k.off)continue;const B=boneTo(k,'Hand.'+h.hand),hb=B.bind('Hand.'+h.hand),mb=B.bind('Middle.'+h.hand),tb=B.bind('Thumb.'+h.hand);
  const ax=norm(sub(mb,hb)),t0=sub(tb,hb),az=norm(cross(ax,t0)),ay=cross(az,ax),c=cos(h.turn),s=sin(h.turn),ux=ay.map((v,i)=>v*c+az[i]*s),uz=az.map((v,i)=>v*c-ay[i]*s),grip=hb.map((v,i)=>v+ax[i]*(.055+h.at[1])+ux[i]*h.at[0]+uz[i]*h.at[2]+t0[i]*.25);
  let ct=cos(h.tilt),st=sin(h.tilt),X=ux.map((v,i)=>v*ct+ax[i]*st),Y=ax.map((v,i)=>v*ct-ux[i]*st),Z=uz;const G=h.g,out=new Float32Array(G.length);
  // pinched (a key): between the thumb and the side of the forefinger, the bow in the pinch and the blade out past the forefinger, away from the hand,
  // its flat to the thumb; nothing of it inside the fingers
  if(h.pinch){const ib=B.bind('Index.'+h.hand),ds=norm(sub(ib,mb));X=norm(ds.map((v,i)=>v*.8+ax[i]*.6));Z=az;Y=norm(cross(X,az));const P0=ib.map((v,i)=>v+ax[i]*.026+ds[i]*.012);for(let i=0;i<3;i++)grip[i]=P0[i]}
  for(let i=0;i<G.length;i+=9){const q=h.s,p=[0,1,2].map(j=>grip[j]+(X[j]*G[i]+Z[j]*G[i+1]+Y[j]*G[i+2])*q),n=[0,1,2].map(j=>X[j]*G[i+3]+Z[j]*G[i+4]+Y[j]*G[i+5]),w=B.pt(p),wn=B.dir(n);out.set(w,i);out.set(wn,i+3);out[i+6]=G[i+6];out[i+7]=G[i+7];out[i+8]=G[i+8]}
  parts.push([out,zoneOf(k.x,k.y,k.z)])}
 const all=new Float32Array(parts.reduce((a,p)=>a+p[0].length,0));let o=0;for(const [p] of parts){all.set(p,o);o+=p.length}
 if(!heldVao){heldVao=gl.createVertexArray();gl.bindVertexArray(heldVao);heldBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,heldBuf);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,q])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,q)});gl.bindVertexArray(null)}
 gl.bindBuffer(gl.ARRAY_BUFFER,heldBuf);gl.bufferData(gl.ARRAY_BUFFER,all,gl.DYNAMIC_DRAW);heldN=all.length/9;heldBuild.parts=parts}
function heldDraw(vp,eye,clip,see){if(!heldN)return;common(hallPr,vp,eye,clip);gl.uniform1i(hallPr.u.mode,0);hinge(hallPr);gl.bindVertexArray(heldVao);let f=0;for(const [p,z] of heldBuild.parts){const n=p.length/9;if(see.includes(z)){zoneLight(hallPr,z);gl.drawArrays(gl.TRIANGLES,f,n)}f+=n}}
/*#frame.js*/
/*#story.js*/

const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let decorTex,starTex,landTex,liveTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=0,camPitch=.1,dragging=false,state='intro',free=null,sim=null,lastLook=-9,camD=2.9,camX=START[0],camY=START[1],camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.45,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START[0],y:START[1],z:0,h:0,v:0,vx:0,vy:0});camZ=0;camYaw=0;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 if(c.z<1)for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
if(c.z<1||c.z>2.5)props.push(c,.26);
 // (fix-clipping) seated people block at the knees; a ghost (walking, riding, dancing) turns solid again once it has stopped and he has stepped clear
 for(const n of npcs){if(n.off)continue;let nx=n.x,ny=n.y,R=.5;if(n.seated){nx+=.28*sin(n.h);ny+=.28*cos(n.h);R=.42}else if(n.ghost){if(!n.route&&n.clip!=='slow'&&!(typeof RIDES!=='undefined'&&RIDES.some(q=>q.n===n))&&hypot(c.x-n.x,c.y-n.y)>.7)n.ghost=0;continue}const dx=c.x-nx,dy=c.y-ny,d=hypot(dx,dy);if(d<R&&d>1e-4&&abs(n.z-c.z)<1){const k=(R-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10))}}
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;const p=player;
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'||busy()||player.sitting)f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 STEER.move(p,{m,top,want,k,dt,to,ground:floorZ});   /* motion-player: ../people/steer.js (was: velocity eased straight toward the stick; he now goes the way he faces, pivots from standing, brakes into a reversal, slows for stairs) */const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;if(player.sitting){p.x=ox;p.y=oy;p.vx=p.vy=0}else collide(p,ox,oy);p.v=hypot(p.vx,p.vy);
 if(sim&&sim.done&&(hypot(sim.to[0]-p.x,sim.to[1]-p.y)<.12||(sim.left-=dt)<0)){const f_=sim.done;sim=null;p.vx*=.3;p.vy*=.3;f_()}
p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;STEER.turn(p,dt);   /* motion-player: capped, eased turn rate (was: heading chased the velocity at 11/s with no limit, 20 rad/s reversals) */
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 party(dt);for(const c of chars)animate(c,c.fast?dt*TSCALE:dt);
 story(dt)}
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],ok=s=>inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s+.12);let dist=3.0;
 // (fix-clipping, from Altair) if the point over his head is itself in a wall, move it a little into the room; the camera may then come all the way in (he fades), never through the wall
 if(!ok(0)){near:for(let r=.04;r<1;r+=.04)for(let i=0;i<24;i++){const x=t[0]+r*cos(i*PI/12),y=t[1]+r*sin(i*PI/12);if(inC(x,y,t[2]+.12)){t[0]=x;t[1]=y;break near}}}
 for(let s=.15;s<=3.01;s+=.15)if(!ok(s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 return {t,d,dist:max(dist,0)}}
function camera(){if(T.on&&T.cam)return T.cam;return walkCam()}
function walkCam(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],fov:.95+.07*fovK+.12*(1-clamp(dist/1.2,0,1))}}
// how solid someone is drawn: they fade out as the play camera gets within arm's length
// (a talking camera is placed clear of everyone's head, so there only someone the camera is actually inside fades)
const solidity=(k,r)=>HIDE.has(k)?0:free?+(r>=.5):T.on&&T.cam?clamp((r-.28)/.17,0,1):clamp((r-.38)/.5,0,1);
// the lamps of one room, for whatever is drawn next with this program
function zoneLight(pr,zi){const Z=ZONES[zi],u=pr.u,k=zi===CLUB?LIGHT.amb:1;if(u.AMBC)gl.uniform3fv(u.AMBC,Z.ambc);gl.uniform4fv(u.L,Z.LV);gl.uniform4fv(u.LC,Z.LCV);gl.uniform4fv(u.DL,Z.DV);gl.uniform2i(u.cnt,Z.L.length,Z.D.length);gl.uniform4fv(u.KEY,Z.key);gl.uniform2f(u.AMBI,Z.amb[0]*k,Z.amb[1]*k)}
const common=(pr,vp,eye,clip)=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.clip,clip);gl.uniform1i(pr.u.hm,4);if(pr.u.HAZE)gl.uniform1f(pr.u.HAZE,LIGHT.haze)};
const hinge=(pr,d)=>{const a=d?d.a:0;gl.uniform4f(pr.u.hg,d?d.x:0,d?d.y:0,cos(a),sin(a))};
function rooms(pr,see,light){for(const z of see){if(!ZR[z][1])continue;if(light)zoneLight(pr,z);gl.drawArrays(gl.TRIANGLES,...ZR[z])}
 for(const x of XR){if(!x.r[1]||!see.includes(x.z)||!x.on())continue;if(light)zoneLight(pr,x.z);hinge(pr,x.hg&&x.hg());gl.drawArrays(gl.TRIANGLES,...x.r)}hinge(pr)}
// the picture seen from above: rooms and furniture once, people every frame. All soft shadows are read from it
const HMN=1536,topVp=new Float32Array([2/HM[2],0,0,0,0,2/HM[3],0,0,0,0,-2/3.1,0,-(2*HM[0]+HM[2])/HM[2],-(2*HM[1]+HM[3])/HM[3],1-1.6/3.1,1]);let hmS,hmD;
function heightInit(){const mk=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,HMN,HMN,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return {t,fb}};
 hmS=mk();hmD=mk();gl.bindFramebuffer(gl.FRAMEBUFFER,hmS.fb);gl.viewport(0,0,HMN,HMN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,topVp);gl.uniform4fv(depthPr.u.clip,NOCLIP);hinge(depthPr);gl.bindVertexArray(hallVao);for(const q of ZR)if(q[1])gl.drawArrays(gl.TRIANGLES,...q);for(const p of planes)if(p.floor)for(const [,f,c] of p.parts)gl.drawArrays(gl.TRIANGLES,f,c);props.depth();gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function heightFrame(see,eye){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,hmS.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,hmD.fb);gl.blitFramebuffer(0,0,HMN,HMN,0,0,HMN,HMN,gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,hmD.fb);gl.viewport(0,0,HMN,HMN);gl.depthMask(true);gl.depthFunc(gl.LESS);
 gl.useProgram(charDepth.p);gl.uniformMatrix4fv(charDepth.u.vp,false,topVp);gl.activeTexture(gl.TEXTURE0);for(const k of chars)if(!k.off&&k.z<1.2&&see.includes(k.zn)&&hypot(k.x-eye[0],k.y-eye[1])<16)person(k,charDepth,2);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,hmD.t);gl.activeTexture(gl.TEXTURE0)}
// one person: the pose, the turn to the heading, the lean into corners and with acceleration (pivoting on the floor under them)
function person(k,pr,lod,hl=lod){if(k.prop)return drawProp(k,pr);poseOf(k);const M=CROWD[k.model],a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit),R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1)),ox=-M.cx,oz=M.oz;
 gl.uniformMatrix4fv(pr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));drawWoman(k,pr.u,lod,hl);if(k.coat&&pr===charPr)drawCoat(k,pr.u)}
const IDENT={};function drawProp(k,pr){const S_=CROWD[k.model],I=S_.info,r=I.extras&&I.extras[k.prop];if(!r||!S_.tex)return;const u=pr.u,a=PI-k.h,ca=cos(a),sa=sin(a),s=SC*(k.tall||1),ox=-S_.cx,oz=S_.oz;
 gl.uniformMatrix4fv(u.model,false,new Float32Array([ca*s,sa*s,0,0,-sa*s,ca*s,0,0,0,0,s,0,k.x+ca*s*ox,k.y+sa*s*ox,k.z+s*oz,1]));
 const B=IDENT[S_.key]||(IDENT[S_.key]=(()=>{const b=new Float32Array(I.bones*12);for(let i=0;i<I.bones;i++){b[i*12]=b[i*12+5]=b[i*12+10]=1}return b})());
 gl.bindVertexArray(S_.vao);gl.bindTexture(gl.TEXTURE_2D,S_.tex);gl.uniform4fv(u.B,B);gl.uniform1f(u.fem,S_.fem);if(u.fskin)gl.uniform3fv(u.fskin,[1,1,1]);if(u.blink)gl.uniform1f(u.blink,0);if(u.mv)gl.uniform4f(u.mv,0,0,0,0);if(u.gaze)gl.uniform2f(u.gaze,0,0);
 for(const nm of ['sweater','hair','skin','trousers','shirt'])if(u[nm])gl.uniform3fv(u[nm],[1,1,1]);const [f,n]=S_.part.get(r[0])[0];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,f*4);gl.uniform1f(u.fem,0)}
// one pass over the rooms that can be seen, from a given eye: rooms, furniture, people, then the lamp halos. clip is the half-space kept (mirror passes keep only what is in front of the glass).
function scene(vp,view,eye,clip,see,cam,mir){
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,vp);gl.uniform4fv(depthPr.u.clip,clip);gl.bindVertexArray(hallVao);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);rooms(depthPr,see);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);
 common(hallPr,vp,eye,clip);gl.uniform1i(hallPr.u.mode,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);rooms(hallPr,see,1);
 common(props.pr,vp,eye,clip);props.bind();for(const z of see){zoneLight(props.pr,z);props.draw(z)}
 common(charPr,vp,eye,clip);gl.uniform1i(charPr.u.atlas,0);gl.uniform3fv(charPr.u.FILL,LIGHT.fill||[.05,.05,.06]);gl.activeTexture(gl.TEXTURE0);let lit=-1;const fw=[-view[2],-view[6],-view[10]];
 const L=[];for(const k of chars){if(k.off||!see.includes(k.zn))continue;const dx=k.x-eye[0],dy=k.y-eye[1],dz=k.z+.9-eye[2],dd=hypot(dx,dy);if(dx*fw[0]+dy*fw[1]+dz*fw[2]<-.9||clip[0]*k.x+clip[1]*k.y+clip[2]*(k.z+.9)+clip[3]<-.6||mir===1&&dd>11)continue;const vis=mir?1:abs(dz)<1.6?solidity(k,dd):1;if(vis>.03)L.push([k,dd,vis])}
 L.sort((a,b)=>b[2]-a[2]||a[0].zn-b[0].zn);
 for(const [k,dd,vis] of L){if(k.zn!==lit)zoneLight(charPr,lit=k.zn);if(!k.prop)for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);const lod=mir?2:dd<2.8?0:dd<6.5?1:2,hl=mir?2:dd<8?0:1;
  // faded: lay down the nearest surface first, then blend only that, so no insides show through
  if(vis>.97)person(k,charPr,lod,hl);else{gl.colorMask(false,false,false,false);person(k,charPr,lod,hl);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);person(k,charPr,lod,hl);gl.disable(gl.BLEND)}}
 CARS.draw(vp,eye,clip);   // the two cars in the parking (cars.js)
 heldDraw(vp,eye,clip,see);gl.depthFunc(gl.LESS);if(mir)glowsPass(vp,view,clip)}
function glowsPass(vp,view,clip){gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){if(g.on&&!g.on()||clip[0]*g.p[0]+clip[1]*g.p[1]+clip[2]*g.p[2]+clip[3]<0)continue;gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true)}
// is any part of a mirror on screen, and is the eye on its bright side and in a room it can be seen from
function seen(m,vp,eye){if(m.n[0]*eye[0]+m.n[1]*eye[1]+m.n[2]*eye[2]+m.d<.02)return false;if(m.floor)return true;const z=m.zone;if(z&&(eye[0]<z[0]||eye[0]>z[2]||eye[1]<z[1]||eye[1]>z[3]))return false;
 let l=0,r=0,b=0,t=0,nr=0;for(const p of m.pts){const X=vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12],Y=vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13],W=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];if(W<.05){nr++;continue}if(X<-W)l++;else if(X>W)r++;if(Y<-W)b++;else if(Y>W)t++}
 const n=m.pts.length-nr;return n>0&&l<n&&r<n&&b<n&&t<n}
const NOCLIP=[0,0,0,1];
// the picture gets smaller when the machine cannot keep up (and grows back if it can)
let quality=1,slow=0,stat={};function pace(ms){if(testing||ms>200)return;slow+=(ms-slow)*.03;if(slow>22&&quality>.55){quality*=.88;slow=17}else if(slow<13&&quality<1){quality=min(1,quality*1.06);slow=17}}
function draw(){const q=min(devicePixelRatio||1,2)*quality,w=cv.clientWidth*q|0,hh=cv.clientHeight*q|0;if(testing){const ts=window.demo&&demo.size||[1280,720];if(cv.width!==ts[0]||cv.height!==ts[1]){cv.width=ts[0];cv.height=ts[1]}}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.12,2600),view),cz=zoneOf(...c.eye),see=ZONES[cz].see;
 for(const k of chars)k.zn=zoneOf(k.x,k.y,k.z);
 for(const z of see){const Z=ZONES[z];Z.L.forEach((l,i)=>{const o=i*4;Z.LV[o]=l.p[0];Z.LV[o+1]=l.p[1];Z.LV[o+2]=l.p[2];Z.LV[o+3]=l.i*(l.screen?LIGHT.screen:z===OUT?1:LIGHT.dim)*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))});Z.D.forEach((d,i)=>{Z.DV[i*4+3]=d[3]*(d[4]===OUT?1:LIGHT.dim)})}
 heldBuild();heightFrame(see,c.eye);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.015,.012,1);gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,starTex);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,landTex);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,liveTex);gl.activeTexture(gl.TEXTURE0);
 gl.useProgram(hallPr.p);hinge(hallPr);gl.uniform1f(hallPr.u.tm,clock);gl.uniform1i(hallPr.u.decor,0);gl.uniform1i(hallPr.u.stars,5);gl.uniform1i(hallPr.u.land,6);gl.uniform1i(hallPr.u.live,7);gl.uniform1f(hallPr.u.dimK,.35+.65*LIGHT.dim);gl.uniform1f(hallPr.u.skyRot,LIGHT.sky);gl.uniform1f(hallPr.u.fogA,LIGHT.fog);gl.uniform1f(hallPr.u.scrOn,LIGHT.screenOn??1);
 scene(vp,view,c.eye,NOCLIP,see,c,0);
 // w3-farworld: the far world (routes/shared/farworld.js) past the mountain's edge, in front of the painted sky sphere (R 1800): the strait, Port Aurelia's lights, the bridge
 const FW_ON=false;   // w3-farworld: off for now. The summit is fixed (cone: far land within 1.4 km kept under the terrace), but the far world's night city is a dark block with a few lamps, where the painted panorama has the lit street grid; the panorama reads better
 if(FW_ON&&typeof FARWORLD==='object'&&see.includes(OUT)){const fo=smoothstep(.14,.9,LIGHT.fog);FARWORLD.page('observatory',{vp,eye:c.eye,proj:[2600.12/2599.88,2*2600*.12/2599.88],d0:1650,top:1790,nr:[1090,-489],cone:[-1600,-1300,418.3,.14,1400,1900],res:[cv.width,cv.height],focus:1/Math.tan(c.fov/2),
  light:{preset:'night',hazeA:[.030,.040,.068],hazeS:[.030,.040,.068],vis:16000-13000*fo,exp:1.3}})}
 // mirrors and the polished floor: mark the sheet in the stencil, clear it, draw the scene again as seen from behind the glass, then lay the tinted sheet over it
 const sheet=(m,mode)=>{common(hallPr,vp,c.eye,NOCLIP);gl.uniform1i(hallPr.u.mode,mode);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);for(const [z,f,n] of m.parts)if(see.includes(z)){zoneLight(hallPr,z);gl.drawArrays(gl.TRIANGLES,f,n)}};
 gl.enable(gl.STENCIL_TEST);let id=0;
 // the floor, and the two nearest looking-glasses that can be seen; any others only get their tint
 const shown=planes.filter(m=>m.parts.length&&m.parts.some(p=>see.includes(p[0]))&&seen(m,vp,c.eye)),ds=m=>m.floor?-1:min(...m.pts.map(p=>hypot(p[0]-c.eye[0],p[1]-c.eye[1],p[2]-c.eye[2])));shown.sort((a,b)=>ds(a)-ds(b));
 stat.mirrors=shown.length;
 for(const m of shown){id++;if(id>3){gl.depthFunc(gl.LEQUAL);sheet(m,3);gl.depthFunc(gl.LESS);continue}
  gl.colorMask(false,false,false,false);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.stencilFunc(gl.ALWAYS,id,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);sheet(m,0);
  gl.colorMask(true,true,true,true);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);gl.depthRange(1,1);gl.stencilFunc(gl.EQUAL,id,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);sheet(m,3);
  gl.depthRange(0,1);gl.depthFunc(gl.LESS);const e=c.eye,s=2*(m.n[0]*e[0]+m.n[1]*e[1]+m.n[2]*e[2]+m.d);
  scene(mmul(vp,m.R),mmul(view,m.R),[e[0]-s*m.n[0],e[1]-s*m.n[1],e[2]-s*m.n[2]],[m.n[0],m.n[1],m.n[2],m.d-.004],see,c,m.floor?1:2);
  gl.enable(gl.BLEND);if(m.floor)gl.blendFunc(gl.ONE,gl.SRC_ALPHA);else gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.depthFunc(gl.ALWAYS);sheet(m,m.floor?2:1);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}
 gl.disable(gl.STENCIL_TEST);
 glowsPass(vp,view,NOCLIP);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;pace(dt*1000);update(dt);draw();requestAnimationFrame(loop)}
(async()=>{if(DATA.pics&&DATA.pics.durer){const im=new Image;im.src=DATA.pics.durer;await im.decode();window.DURER=im}decorTex=tex(paintDecor());
 const wrapS=t=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)};starTex=tex(paintStars());wrapS(starTex);landTex=tex(paintLand());wrapS(landTex);liveTex=tex(paintScreen(0,0));props.build(program,LIGHTS);await props.load();await loadCrowd(tex);heightInit();
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state,player.z],info:()=>({verts:hallCount,lamps:lamps.length,downs:downs.length,people:chars.length,quality,stat,glows:glows.length,mirrors:mirrors.length,boxes:BOXES.length}),
  shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){player.z=floorZ(player.x,player.y);camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:.1);free=o.cam||null;if(state!=='done'||o.x!==undefined)state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();startStory();window.ready=true})();