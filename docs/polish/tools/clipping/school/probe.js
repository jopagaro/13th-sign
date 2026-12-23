// In-page clipping probe for the on-foot engine forks (injected by run.mjs). Evaluated in the page's global scope, so it sees the scene's
// top-level consts (AREAS, BOXES, CAM, floorZ, inA, collide, G/ZG..., camTarget, camX...). Returns findings + a top-down PNG.
window.__probe=function(o={}){
 const R=o.res||.1,TOL=o.tol??.15,LVZ=o.levelsExpr?eval(o.levelsExpr):o.levels||[null],out={page:location.pathname.split('/').pop(),levels:[]};
 const L=[];const add=(a,tag)=>{if(a&&a.length>=27)L.push([a,tag])};
 const has=n=>{try{return eval('typeof '+n)!=='undefined'}catch{return false}};
 if(has('ZG')){ZG.forEach((g,i)=>add(g,'zone'+i));GF.forEach((g,i)=>add(g,'floor'+i));if(has('XR'))XR.forEach((x,i)=>add(x.g,'xr'+i));if(has('DOORS'))DOORS.forEach((d,i)=>d.g&&add(d.g,'door'+i));if(has('mirrors'))mirrors.forEach((m,i)=>add(m.g,'mirror'+i))}
 else if(o.only){for(const n of o.only)add(eval(n),n)}else{for(const n of ['GO','GM','GF','GG','GB','GT','GA','GW'])if(has(n))add(eval(n),n);if(!L.length||has('G')&&!L.some(l=>l[0]===G))add(G,'G')}
 out.geo=L.map(([a,t])=>t+':'+(a.length/27|0));
 const skipMat=new Set(o.skipMat||[]),skipTag=new Set(o.skipTag||[]);
 // bounds from AREAS
 let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;for(const a of (has('AREAS')?AREAS:ZONES.map(z=>z.b))){X0=Math.min(X0,a[0]);Y0=Math.min(Y0,a[1]);X1=Math.max(X1,a[2]);Y1=Math.max(Y1,a[3])}if(o.bounds)[X0,Y0,X1,Y1]=o.bounds;
 X0-=1;Y0-=1;X1+=1;Y1+=1;const NX=Math.ceil((X1-X0)/R),NY=Math.ceil((Y1-Y0)/R);out.bounds=[X0,Y0,X1,Y1,NX,NY];
 const idx=(x,y)=>{const i=Math.floor((x-X0)/R),j=Math.floor((y-Y0)/R);return i<0||j<0||i>=NX||j>=NY?-1:j*NX+i};
 const savedN=has('npcs')?npcs.splice(0):[];const pz0=player.z;
 const pics=[];
 for(const lz of LVZ){
  if(lz!==null)player.z=lz;
  const F=(x,y)=>floorZ(x,y);
  const allowed=new Uint8Array(NX*NY),solid=new Uint8Array(NX*NY),sMat=new Int16Array(NX*NY).fill(-1),sZ=new Float32Array(NX*NY),sTag=new Int16Array(NX*NY).fill(-1),fl=new Float32Array(NX*NY).fill(NaN),raw=new Uint8Array(NX*NY);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=X0+(i+.5)*R,y=Y0+(j+.5)*R;if(!inA(x,y))continue;const zz=F(x,y);if(BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&(b[4]===undefined||!has('LV')||b[4]===LV())&&(!has('ZG')||zz<1)))continue;const c={x,y,z:zz,vx:0,vy:0};try{collide(c,x,y)}catch(e){out.err=String(e)}if(Math.abs(c.x-x)<1e-6&&Math.abs(c.y-y)<1e-6)allowed[j*NX+i]=1}
  const d=Math.ceil(TOL/R);
  const mark=(x,y,m,z,t)=>{const i0=Math.floor((x-X0)/R),j0=Math.floor((y-Y0)/R);if(i0<-d||j0<-d||i0>=NX+d||j0>=NY+d)return;const k0=idx(x,y);if(k0>=0)raw[k0]=1;
   for(let dj=-d;dj<=d;dj++)for(let di=-d;di<=d;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=NX||j>=NY)continue;const cx=X0+(i+.5)*R,cy=Y0+(j+.5)*R;if((cx-x)**2+(cy-y)**2>TOL*TOL)continue;const k=j*NX+i;solid[k]=1;if(z>sZ[k]||sMat[k]<0){sZ[k]=z;sMat[k]=m;sTag[k]=t}}};
  L.forEach(([A,tag],ti)=>{if(skipTag.has(tag))return;const floorTag=/floor/.test(tag);
   const TRr=[],QN=tag==='G'&&has('opaqueN')?opaqueN*9:A.length;for(let q=0;q<QN;q+=27){const ax=A[q],ay=A[q+1],az=A[q+2],bx=A[q+9],by=A[q+10],bz=A[q+11],cx=A[q+18],cy=A[q+19],cz=A[q+20],m=A[q+8];
    if(Math.max(ax,bx,cx)<X0||Math.min(ax,bx,cx)>X1||Math.max(ay,by,cy)<Y0||Math.min(ay,by,cy)>Y1)continue;
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz);if(nl<1e-9)continue;nz/=nl;
    const f=F((ax+bx+cx)/3,(ay+by+cy)/3),zl=Math.min(az,bz,cz),zh=Math.max(az,bz,cz);
    // floor surfaces into the height map
    if(Math.abs(nz)>.85&&zh<f+.35&&zl>f-.7){const i0=Math.max(0,Math.floor((Math.min(ax,bx,cx)-X0)/R)),i1=Math.min(NX-1,Math.floor((Math.max(ax,bx,cx)-X0)/R)),j0=Math.max(0,Math.floor((Math.min(ay,by,cy)-Y0)/R)),j1=Math.min(NY-1,Math.floor((Math.max(ay,by,cy)-Y0)/R));
     const den=uy*vx-ux*vy;if(Math.abs(den)>1e-12)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(!allowed[k])continue;const px=X0+(i+.5)*R-ax,py=Y0+(j+.5)*R-ay,s=(py*vx-px*vy)/den,t=(px*uy-py*ux)/den;if(s<-1e-4||t<-1e-4||s+t>1+1e-4)continue;const z=az+s*uz+t*vz,ff=F(X0+(i+.5)*R,Y0+(j+.5)*R);if(isNaN(fl[k])||Math.abs(z-ff)<Math.abs(fl[k]-ff))fl[k]=z}}
    if(floorTag||skipMat.has(m))continue;
    const lo=Math.abs(nz)>.85?f+.3:f+.2,hi=f+1.75;if(zh<lo||zl>hi)continue;
    const le=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz)),n=Math.min(300,Math.max(2,Math.ceil(le/.05)));
    for(let a=0;a<=n;a++)for(let b=0;a+b<=n;b++){const s=a/n,t=b/n,z=az+s*uz+t*vz;if(z<lo||z>hi)continue;mark(ax+s*ux+t*vx,ay+s*uy+t*vy,m,z,ti)}}});
  // clusters of allowed+solid
  const bad=new Uint8Array(NX*NY);for(let k=0;k<bad.length;k++)bad[k]=allowed[k]&&solid[k];
  const seen=new Uint8Array(NX*NY),clusters=[];
  for(let k=0;k<bad.length;k++){if(!bad[k]||seen[k])continue;const st=[k];seen[k]=1;let n=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,zm=0;const mats={},tags={};
   while(st.length){const c=st.pop(),i=c%NX,j=(c/NX)|0;n++;const x=X0+(i+.5)*R,y=Y0+(j+.5)*R;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);zm=Math.max(zm,sZ[c]-F(x,y));mats[sMat[c]]=(mats[sMat[c]]||0)+1;const tg=L[sTag[c]]?L[sTag[c]][1]:'?';tags[tg]=(tags[tg]||0)+1;
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NY)continue;const q=jj*NX+ii;if(bad[q]&&!seen[q]){seen[q]=1;st.push(q)}}}
   clusters.push({n,area:+(n*R*R).toFixed(2),box:[x0,y0,x1,y1].map(v=>+v.toFixed(2)),ztop:+zm.toFixed(2),mats,tags})}
  clusters.sort((a,b)=>b.n-a.n);
  // floors: allowed cells whose nearest drawn floor is off floorZ
  let flo=[],nAllowed=0;const fbad=new Int8Array(NX*NY);
  for(let k=0;k<allowed.length;k++){if(!allowed[k])continue;nAllowed++;const i=k%NX,j=(k/NX)|0,x=X0+(i+.5)*R,y=Y0+(j+.5)*R,ff=F(x,y);if(isNaN(fl[k])){fbad[k]=3;continue}const dz=fl[k]-ff;if(dz>.05)fbad[k]=1;else if(dz<-.05)fbad[k]=2}
  const fcl=[];{const sn=new Uint8Array(NX*NY);for(let k=0;k<fbad.length;k++){if(!fbad[k]||sn[k])continue;const st=[k],ty=fbad[k];sn[k]=1;let n=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,dzs=0;while(st.length){const c=st.pop(),i=c%NX,j=(c/NX)|0;n++;const x=X0+(i+.5)*R,y=Y0+(j+.5)*R;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);if(!isNaN(fl[c]))dzs+=fl[c]-F(x,y);
     for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NY)continue;const q=jj*NX+ii;if(fbad[q]===ty&&!sn[q]){sn[q]=1;st.push(q)}}}
    if(n>=4)fcl.push({type:['','floor drawn ABOVE floorZ (feet sink)','floor drawn BELOW floorZ (floats)','no floor drawn'][ty],n,box:[x0,y0,x1,y1].map(v=>+v.toFixed(2)),meanDz:+(dzs/n).toFixed(3)})}}
  fcl.sort((a,b)=>b.n-a.n);
  out.levels.push({lz,allowed:nAllowed,clusters:clusters.slice(0,60),floors:fcl.slice(0,30)});
  // picture
  const S=o.px||Math.max(4,Math.min(14,Math.floor(1700/Math.max(NX,NY)))),cv=document.createElement('canvas');cv.width=NX*S;cv.height=NY*S;const g=cv.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,cv.width,cv.height);
  const P=(x,y)=>[(x-X0)/R*S,(Y1-y)/R*S];
  for(let k=0;k<raw.length;k++){const i=k%NX,j=(k/NX)|0,[px,py]=P(X0+i*R,Y0+(j+1)*R);if(raw[k]){g.fillStyle='#bbb';g.fillRect(px,py,S,S)}else if(solid[k]){g.fillStyle='#555';g.fillRect(px,py,S,S)}
   if(allowed[k]){g.fillStyle=bad[k]?'rgba(255,0,255,.85)':fbad[k]===1?'rgba(255,140,0,.55)':fbad[k]===2?'rgba(60,120,255,.55)':fbad[k]===3?'rgba(0,200,255,.35)':'rgba(0,200,0,.35)';g.fillRect(px,py,S,S)}}
  g.lineWidth=2;g.strokeStyle='#f33';for(const b of BOXES){if(b.length>4&&lz!==null&&b[4]!==undefined&&has('LV')&&b[4]!==LV())continue;const [a,c]=[P(b[0],b[3]),P(b[2],b[1])];g.strokeRect(a[0],a[1],c[0]-a[0],c[1]-a[1])}
  if(has('props'))for(const s of props.solids){if(!s.walk)continue;g.strokeStyle='#f80';g.beginPath();for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]]){const lx=u*s.hx,ly=v*s.hy,wx=s.c*lx+s.s*ly,wy=-s.s*lx+s.c*ly;const p=P(s.x+wx,s.y+wy);g.lineTo(p[0],p[1])}g.stroke()}
  g.fillStyle='#ff0';for(const n of savedN){const p=P(n.x,n.y);g.beginPath();g.arc(p[0],p[1],.25/R*S,0,7);g.fill()}
  g.fillStyle='#fff';g.font='12px monospace';for(let x=Math.ceil(X0);x<=X1;x++){const p=P(x,Y1);g.fillRect(p[0],0,1,6);if(x%2===0)g.fillText(x,p[0]+2,12)}for(let y=Math.ceil(Y0);y<=Y1;y++){const p=P(X0,y);g.fillRect(0,p[1],6,1);if(y%2===0)g.fillText(y,8,p[1]+4)}
  pics.push(cv.toDataURL('image/png'))}
 player.z=pz0;npcs&&npcs.push(...savedN);
 out.npcs=savedN.map(n=>({x:+n.x.toFixed(2),y:+n.y.toFixed(2),z:+(n.z||0).toFixed(2),who:n.who||n.name||'',still:!!n.still,seat:!!(n.seat||n.sit||/sit/.test(n.clip||''))}));
 out.ghostN=savedN.filter(n=>n.ghost&&!n.off).map(n=>n.who||n.name||n.id||'?');
 if(has('chars'))out.ghosts=chars.filter(k=>k!==player&&!savedN.includes(k)&&!k.off).map(k=>({x:+k.x.toFixed(2),y:+k.y.toFixed(2),z:+(k.z||0).toFixed(2),who:k.who||k.name||'',clip:k.clip||''}));
 if(has('props'))out.props=props.placed.map((p,i)=>({i,name:p.name,lo:p.lo.map(v=>+v.toFixed(2)),hi:p.hi.map(v=>+v.toFixed(2))})).filter(p=>{const s=props.solids.find(q=>Math.abs(q.z0-p.lo[2])<.01&&q.name===p.name&&Math.abs(q.x-(p.lo[0]+p.hi[0])/2)<.6&&Math.abs(q.y-(p.lo[1]+p.hi[1])/2)<.6);p.walk=s?s.walk:null;
   const cx=(p.lo[0]+p.hi[0])/2,cy=(p.lo[1]+p.hi[1])/2;if(p.hi[2]-p.lo[2]<.25)return false;const zf=floorZ(cx,cy);if(p.lo[2]>zf+1.6||p.hi[2]<zf+.25)return false;return [[0,0],[.15,0],[-.15,0],[0,.15],[0,-.15]].some(([u,v])=>inA(cx+u*(p.hi[0]-p.lo[0])/.3*.3,cy+v*(p.hi[1]-p.lo[1])/.3*.3))&&!p.walk});
 return {out,pics}};

// camera probe: for allowed points on a coarse grid and 8 headings, where does camTarget() put the eye, and does the line head->eye pass through drawn geometry,
// or does the eye sit within the near plane (.2) of a surface (the wall is cut open)?
window.__camprobe=function(o={}){
 const has=n=>{try{return eval('typeof '+n)!=='undefined'}catch{return false}};
 const L=[];const add=(a,tag)=>{if(a&&a.length>=27)L.push([a,tag])};
 if(has('ZG')){ZG.forEach((g,i)=>add(g,'zone'+i));GF.forEach((g,i)=>add(g,'floor'+i));if(has('DOORS'))DOORS.forEach((d,i)=>d.g&&add(d.g,'door'+i))}else if(o.only){for(const n of o.only)add(eval(n),n)}else{for(const n of ['GO','GM','GF','GG'])if(has(n))add(eval(n),n);if(!L.length)add(G,'G')}
 const skipMat=new Set(o.skipMat||[]),skipTag=new Set(o.skipTag||[]);for(let i=L.length-1;i>=0;i--)if(skipTag.has(L[i][1]))L.splice(i,1);
 const T=[];for(const [A,tag] of L){const QN=tag==='G'&&has('opaqueN')?opaqueN*9:A.length;for(let q=0;q<QN;q+=27){if(skipMat.has(A[q+8]))continue;T.push(A[q],A[q+1],A[q+2],A[q+9],A[q+10],A[q+11],A[q+18],A[q+19],A[q+20],A[q+8])}}
 const C=.5,H=new Map,key=(i,j)=>i*100003+j;const nt=T.length/10;
 for(let t=0;t<nt;t++){const b=t*10,x0=Math.min(T[b],T[b+3],T[b+6]),x1=Math.max(T[b],T[b+3],T[b+6]),y0=Math.min(T[b+1],T[b+4],T[b+7]),y1=Math.max(T[b+1],T[b+4],T[b+7]);if(x1-x0>60||y1-y0>60)continue;
  for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(y0/C);j<=Math.floor(y1/C);j++){const k=key(i,j);let a=H.get(k);if(!a)H.set(k,a=[]);a.push(t)}}
 const ray=(p,e)=>{const dx=e[0]-p[0],dy=e[1]-p[1],dz=e[2]-p[2];let best=2,bm=-1;const seen=new Set;
  for(let i=Math.floor(Math.min(p[0],e[0])/C);i<=Math.floor(Math.max(p[0],e[0])/C);i++)for(let j=Math.floor(Math.min(p[1],e[1])/C);j<=Math.floor(Math.max(p[1],e[1])/C);j++){const a=H.get(key(i,j));if(!a)continue;for(const t of a){if(seen.has(t))continue;seen.add(t);const b=t*10;
   const e1=[T[b+3]-T[b],T[b+4]-T[b+1],T[b+5]-T[b+2]],e2=[T[b+6]-T[b],T[b+7]-T[b+1],T[b+8]-T[b+2]],pv=[dy*e2[2]-dz*e2[1],dz*e2[0]-dx*e2[2],dx*e2[1]-dy*e2[0]],det=e1[0]*pv[0]+e1[1]*pv[1]+e1[2]*pv[2];if(Math.abs(det)<1e-10)continue;const inv=1/det,tv=[p[0]-T[b],p[1]-T[b+1],p[2]-T[b+2]],u=(tv[0]*pv[0]+tv[1]*pv[1]+tv[2]*pv[2])*inv;if(u<0||u>1)continue;const qv=[tv[1]*e1[2]-tv[2]*e1[1],tv[2]*e1[0]-tv[0]*e1[2],tv[0]*e1[1]-tv[1]*e1[0]],v=(dx*qv[0]+dy*qv[1]+dz*qv[2])*inv;if(v<0||u+v>1)continue;const s=(e2[0]*qv[0]+e2[1]*qv[1]+e2[2]*qv[2])*inv;if(s>.03&&s<best){best=s;bm=T[b+9]}}}
  return best<1.0?{s:best,m:bm}:null};
 const near=(e,r)=>{let bm=-1,bd=r;const i0=Math.floor((e[0]-r)/C),i1=Math.floor((e[0]+r)/C),j0=Math.floor((e[1]-r)/C),j1=Math.floor((e[1]+r)/C);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=H.get(key(i,j));if(!a)continue;for(const t of a){const b=t*10;const d=ptTri(e,b);if(d<bd){bd=d;bm=T[b+9]}}}return bm>=0||bd<r?{d:bd,m:bm}:null};
 function ptTri(p,b){const a=[T[b],T[b+1],T[b+2]],B=[T[b+3],T[b+4],T[b+5]],Cc=[T[b+6],T[b+7],T[b+8]];const sub=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const ab=sub(B,a),ac=sub(Cc,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return Math.hypot(...ap);const bp=sub(p,B),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return Math.hypot(...bp);
  const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);return Math.hypot(...sub(p,[a[0]+ab[0]*v,a[1]+ab[1]*v,a[2]+ab[2]*v]))}const cp=sub(p,Cc),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return Math.hypot(...cp);
  const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);return Math.hypot(...sub(p,[a[0]+ac[0]*w,a[1]+ac[1]*w,a[2]+ac[2]*w]))}const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return Math.hypot(...sub(p,[B[0]+(Cc[0]-B[0])*w,B[1]+(Cc[1]-B[1])*w,B[2]+(Cc[2]-B[2])*w]))}
  const den=1/(va+vb+vc),v=vb*den,w=vc*den;return Math.hypot(...sub(p,[a[0]+ab[0]*v+ac[0]*w,a[1]+ab[1]*v+ac[1]*w,a[2]+ab[2]*v+ac[2]*w]))}
 const sv=has('npcs')?npcs.splice(0):[];const st=o.step||.5,res=[];let n=0;const LVZ=o.levelsExpr?eval(o.levelsExpr):o.levels||[null];
 let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;for(const a of (has('AREAS')?AREAS:ZONES.map(z=>z.b))){X0=Math.min(X0,a[0]);Y0=Math.min(Y0,a[1]);X1=Math.max(X1,a[2]);Y1=Math.max(Y1,a[3])}if(o.bounds)[X0,Y0,X1,Y1]=o.bounds;
 for(const lz of LVZ){if(lz!==null)player.z=lz;
 for(let x=X0+st/2;x<X1;x+=st)for(let y=Y0+st/2;y<Y1;y+=st){if(!inA(x,y))continue;const zz=floorZ(x,y);if(BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&(b[4]===undefined||!has('LV')||b[4]===LV())&&(!has('ZG')||zz<1)))continue;const c={x,y,z:zz,vx:0,vy:0};collide(c,x,y);if(Math.abs(c.x-x)>1e-6||Math.abs(c.y-y)>1e-6)continue;const z=floorZ(x,y);
  for(const pit of o.pitches||[.1,.4])for(let k=0;k<8;k++){const yaw=k*Math.PI/4;player.x=x;player.y=y;if(lz===null)player.z=z;camX=x;camY=y;camZ=z;camYaw=yaw;camPitch=pit;if(has('camDrop'))camDrop=0;
   let ct;try{ct=camTarget()}catch(e){return {err:String(e)}}camD=ct.dist;const cam=has('walkCam')?walkCam():camera();n++;const head=[x,y,z+1.45],h=ray(head,cam.eye);let nr=null;{const e=cam.eye,F=[cam.at[0]-e[0],cam.at[1]-e[1],cam.at[2]-e[2]],fl=Math.hypot(...F);for(let i=0;i<3;i++)F[i]/=fl;const Rr=[F[1],-F[0],0],rl=Math.hypot(Rr[0],Rr[1]);Rr[0]/=rl;Rr[1]/=rl;const U=[Rr[1]*F[2],-Rr[0]*F[2],Rr[0]*F[1]-Rr[1]*F[0]],hh=.2*Math.tan(cam.fov/2),ww=hh*16/9;
     for(const a of [-1,-.5,0,.5,1])for(const b2 of [-1,0,1]){const q=[0,1,2].map(i=>e[i]+F[i]*.2+Rr[i]*ww*a+U[i]*hh*b2);const r2=ray(e,q);if(r2){nr={m:r2.m,a,b:b2};break}}}
   if(h||nr)res.push({x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),yaw:k*45,pit,eye:cam.eye.map(v=>+v.toFixed(2)),dist:+ct.dist.toFixed(2),hit:h&&{s:+h.s.toFixed(2),m:h.m},near:nr})}}}
 if(has('npcs'))npcs.push(...sv);return {n,bad:res}};
