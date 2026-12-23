// Measures the daylight in the Long Room (longroom.js), as chapel-bake.mjs does for the chapel, on its own grid: 40 cm, x -21.6..8.8, y 20.4..32.0, z .15..16.15 (the hall,
// the oriel, the screens passage and the stair hall down to the cloister's west door). Its glass is clear old leaded glass (GLASS). The sun cannot reach the stair hall.
// Writes light-longroom.bin and light-longroom.json; parts.py stacks them, turned on their side, over light.bin with the chapel's. Run by parts.py (bake longroom, bake all). fix-school-2.
import {writeFileSync,readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {dirname} from 'node:path';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';import {cpus} from 'node:os';
const here=dirname(fileURLToPath(import.meta.url)),src=isMainThread?readFileSync(0,'utf8'):workerData.src;
const head=`const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};const occ=[];`;
const {G,SUN,lamps,lrRoof}=new Function(head+src+';return {G,SUN,lamps,lrRoof}')();
const N=G.length/27,ALB={5:[.45,.33,.15],7:[.78,.75,.68],8:[.35,.3,.22],10:[.15,.13,.11],13:[.25,.13,.065],16:[.8,.77,.7],17:[.06,.06,.06],18:[.3,.3,.26],29:[.03,.02,.02],31:[.23,.115,.055],32:[.77,.72,.6],34:[.15,.12,.1],35:[.4,.38,.34],36:[.4,.4,.36],45:[.12,.12,.14],44:[.27,.145,.07],50:[.57,.51,.4],51:[.56,.52,.44],55:[.52,.47,.4],56:[.52,.48,.42],57:[.66,.6,.49],58:[.05,.12,.085],59:[.5,.5,.5],61:[.30,.18,.09],62:[.22,.12,.08],63:[.5,.4,.26],64:[.5,.45,.36],65:[.27,.16,.08],66:[.18,.10,.07],67:[.2,.1,.05],68:[.3,.18,.09],69:[.45,.44,.42],80:[.30,.16,.10],81:[.12,.08,.10],82:[.20,.11,.06],83:[.62,.45,.18],84:[.25,.04,.04],85:[.5,.5,.5],86:[.8,.75,.6],87:[.06,.07,.18],88:[.4,.05,.03],89:[.6,.55,.45],100:[.07,.05,.04],101:[.45,.3,.2],102:[1,.6,.3],103:[.85,.82,.72],104:[.08,.28,.14],105:[.3,.05,.06],106:[.4,.05,.05],108:[.3,.17,.09]};
if(isMainThread)console.log('triangles',N,'lamps',lamps.length);
// triangles and a tree of boxes over them
const P=new Float32Array(N*9),NR=new Float32Array(N*3),K=new Uint8Array(N),cen=new Float32Array(N*3);for(let i=0;i<N;i++){for(let v=0;v<3;v++)for(let k=0;k<3;k++)P[i*9+v*3+k]=G[i*27+v*9+k];for(let k=0;k<3;k++){NR[i*3+k]=G[i*27+3+k];cen[i*3+k]=(P[i*9+k]+P[i*9+3+k]+P[i*9+6+k])/3}K[i]=G[i*27+8]}
const idx=Uint32Array.from({length:N},(_,i)=>i),BB=[],ND=[];
// a node: [its right child or 0, first, last]; the left child is the next node
(function build(a,b){const me=ND.length/3,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=a;i<b;i++)for(let v=0;v<9;v++){const x=P[idx[i]*9+v],k=v%3;if(x<lo[k])lo[k]=x;if(x>hi[k])hi[k]=x}BB.push(...lo,...hi);ND.push(0,a,b);if(b-a>4){const d=hi.map((h,i)=>h-lo[i]),k=d.indexOf(Math.max(...d)),s=idx.slice(a,b).sort((p,q)=>cen[p*3+k]-cen[q*3+k]);idx.set(s,a);const m=(a+b)>>1;build(a,m);ND[me*3]=ND.length/3;build(m,b)}})(0,N);
const bb=new Float32Array(BB),nd=new Uint32Array(ND),st=new Uint32Array(64);let hitT=0,hitI=-1;
function trace(ox,oy,oz,dx,dy,dz,tm,any){const ix=1/dx,iy=1/dy,iz=1/dz;let sp=0,n=0;hitT=tm;hitI=-1;for(;;){const q=n*6;let a=(bb[q]-ox)*ix,b=(bb[q+3]-ox)*ix,t0=a<b?a:b,t1=a<b?b:a;a=(bb[q+1]-oy)*iy;b=(bb[q+4]-oy)*iy;t0=Math.max(t0,a<b?a:b);t1=Math.min(t1,a<b?b:a);a=(bb[q+2]-oz)*iz;b=(bb[q+5]-oz)*iz;t0=Math.max(t0,a<b?a:b);t1=Math.min(t1,a<b?b:a);
  if(t1+1e-5>=Math.max(t0,0)&&t0<hitT){const r=nd[n*3];if(r){st[sp++]=r;n++;continue}for(let i=nd[n*3+1];i<nd[n*3+2];i++){const T=idx[i],p=T*9;if(any&&K[T]===37)continue;const ax=P[p],ay=P[p+1],az=P[p+2],e1x=P[p+3]-ax,e1y=P[p+4]-ay,e1z=P[p+5]-az,e2x=P[p+6]-ax,e2y=P[p+7]-ay,e2z=P[p+8]-az,hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,D=e1x*hx+e1y*hy+e1z*hz;if(D>-1e-12&&D<1e-12)continue;
    const f=1/D,sx=ox-ax,sy=oy-ay,sz=oz-az,u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dx*qx+dy*qy+dz*qz);if(v<0||u+v>1)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>1e-4&&t<hitT){hitT=t;hitI=T;if(any)return true}}}
  if(!sp)return hitI>=0;n=st[--sp]}}
const sky=d=>{const z=d[2],s=Math.max(0,d[0]*SUN[0]+d[1]*SUN[1]+d[2]*SUN[2]);if(d[0]<0)return z>0?[.95+.9*s**6,.98+.65*s**6,1.1+.35*s**6]:z>-.06?[.5,.45,.36]:[.42,.40,.27];return z>.04?[.62,.78,1.05]:z>-.05?[.35,.36,.3]:[.40,.39,.30]};
const SC=[3.6,2.75,1.65],step=.4,O=[-21.6,20.4,.15],n=[76,29,40],M=n[0]*n[1]*n[2],id=(i,j,k)=>i+n[0]*(j+n[1]*k);
// the air: the hall over its floor (the dais a step up), under the gallery's floor and over it; the oriel; the stair hall and the stairwell down to the ground
const inside=(x,y,z)=>{if(x>5.1&&x<7.7&&y>30.1&&y<31.9)return z>5.2&&z<9.75;if(!(x>-21.6&&x<8.8&&y>20.55&&y<30.1&&z<lrRoof(y)))return false;
 if(x<-17.2){if(z>7.95&&z<8.3)return false;if(y>24.0&&(x<-19.05&&y>24.75||z<4.55))return z>0&&!(z>4.55&&z<4.95&&!(x<-19.05&&y>24.75));return z>4.9}return z>(x>5.0?5.2:4.9)};
// what the glass lets through, by where it is: the side lancets, the rose and the lights under it, the great north window
const GLASS=(X,Y)=>X>8.9?(X>21.7?[.40,.27,.29]:Y<20.2?[.44,.27,.25]:[.22,.21,.36]):[.80,.78,.68];
// the sun from a sunlit point: through any glass on its way, coloured; nothing that came in at the door under the cloister's roof
function sunVia(x,y,z){if(x<-17.2&&y>23.5&&z<4.6)return null;const T=[1,1,1];for(let g=0;g<4;g++){if(!trace(x,y,z,SUN[0],SUN[1],SUN[2],60,false))return T;const k=K[hitI];if(k!==37)return null;
  const X=x+SUN[0]*hitT,Y=y+SUN[1]*hitT,c=GLASS(X,Y);for(let u=0;u<3;u++)T[u]*=c[u]*1.6;x=X+SUN[0]*.01;y=Y+SUN[1]*.01;z=z+SUN[2]*(hitT+.01)}return null}
// light per point: colour, and colour-weighted direction
const share=isMainThread?{f:Array.from({length:4},()=>new SharedArrayBuffer(M*12)),b:[new SharedArrayBuffer(M),new SharedArrayBuffer(M)]}:workerData.share,FE=share.f.map(b=>new Float32Array(b)),FB=share.b.map(b=>new Uint8Array(b));
let E=FE[0],D=FE[1],ok=FB[0];
const at=(x,y,z,nx,ny,nz)=>{const a=(x+nx*.17-O[0])/step-.5,b=(y+ny*.17-O[1])/step-.5,c=(z+nz*.17-O[2])/step-.5,i=Math.floor(a),j=Math.floor(b),k=Math.floor(c),r=[0,0,0];let ws=0;for(let q=0;q<8;q++){const I=i+(q&1),J=j+(q>>1&1),L=k+(q>>2);if(I<0||J<0||L<0||I>=n[0]||J>=n[1]||L>=n[2])continue;const m=id(I,J,L);if(!ok[m])continue;const w=(q&1?a-i:1-a+i)*(q>>1&1?b-j:1-b+j)*(q>>2?c-k:1-c+k);ws+=w;const g=Math.max(.12,1+D[m*3]*nx+D[m*3+1]*ny+D[m*3+2]*nz);for(let u=0;u<3;u++)r[u]+=w*E[m*3+u]*g}if(ws>0)for(let u=0;u<3;u++)r[u]/=ws;return r};
const RN=+process.env.RAYS||320,dirs=[...Array(RN)].map((_,i)=>{const z=1-2*(i+.5)/RN,a=i*2.399963,r=Math.sqrt(1-z*z);return [r*Math.cos(a),r*Math.sin(a),z]});
const near=lamps.map(q=>({x:q.p[0],y:q.p[1],z:q.p[2],i:q.i,c:q.c}));
// one pass over the points this worker has (every W-th slab along y), from the arrays (E, D, ok) into (E2, D2, ok2)
function work(pass,E2,D2,ok2,me,W){let cnt=0;
 for(let k=0;k<n[2];k++)for(let j=me;j<n[1];j+=W)for(let i=0;i<n[0];i++){const x=O[0]+(i+.5)*step,y=O[1]+(j+.5)*step,z=O[2]+(k+.5)*step;if(!inside(x,y,z))continue;const m=id(i,j,k);if(pass&&!ok[m])continue;
  const rot=((i*73+j*179+k*283)%997)/997*6.2832,cr=Math.cos(rot),sr=Math.sin(rot);let r=0,g=0,b=0,lx=0,ly=0,lz=0,close=0;
  for(const d0 of dirs){const d=[d0[0]*cr-d0[1]*sr,d0[0]*sr+d0[1]*cr,d0[2]];let c;if(!trace(x,y,z,d[0],d[1],d[2],60,false)){const t=d[1]<0?(23.6-y)/d[1]:-1,zz=z+d[2]*t,xx=x+d[0]*t;if(t>0&&zz<2.4&&Math.abs(xx+20.6)<.7)c=[.42,.39,.33];else{c=[0,0,0];close++}}else{const T=hitI,t=hitT,kk=K[T];if(t<.035)close++;const X=x+d[0]*t,Y=y+d[1]*t,Z=z+d[2]*t;if(kk===37){const g=GLASS(X,Y);c=sky(d).map((v,u)=>v*g[u])}else{let nx=NR[T*3],ny=NR[T*3+1],nz=NR[T*3+2];if(nx*d[0]+ny*d[1]+nz*d[2]>0){nx=-nx;ny=-ny;nz=-nz}const a=ALB[kk]||[.3,.3,.3];c=kk===18?[.5,.49,.42]:[0,0,0];const s=nx*SUN[0]+ny*SUN[1]+nz*SUN[2];
    if(s>0){const T=sunVia(X+nx*.004,Y+ny*.004,Z+nz*.004);if(T)for(let u=0;u<3;u++)c[u]+=a[u]*SC[u]*s*T[u]}
    if(pass){const q=at(X,Y,Z,nx,ny,nz);for(let u=0;u<3;u++)c[u]+=a[u]*q[u]}}}
   r+=c[0];g+=c[1];b+=c[2];const l=c[0]*.3+c[1]*.6+c[2]*.1;lx+=l*d[0];ly+=l*d[1];lz+=l*d[2]}
  if(close>RN*.3)continue;cnt++;ok2[m]=1;for(const q of near){const dx=q.x-x,dy=q.y-y,dz=q.z-z,dd=Math.hypot(dx,dy,dz);if(dd>9||dd<.05||trace(x,y,z,dx/dd,dy/dd,dz/dd,dd-.2,true))continue;const w=q.i*RN/(dd*dd+.12)*Math.min(1,(9-dd)/2);r+=w*q.c[0];g+=w*q.c[1];b+=w*q.c[2];const l=w*(.3*q.c[0]+.6*q.c[1]+.1*q.c[2]);lx+=l*dx/dd;ly+=l*dy/dd;lz+=l*dz/dd}const L=r*.3+g*.6+b*.1||1;
  // the light on a surface facing N is about E(1 + D.N), with E the mean over all directions
  E2[m*3]=r/RN;E2[m*3+1]=g/RN;E2[m*3+2]=b/RN;D2[m*3]=2*lx/L;D2[m*3+1]=2*ly/L;D2[m*3+2]=2*lz/L}
 return cnt}
if(!isMainThread){const {me,W}=workerData;parentPort.on('message',({pass})=>{E=FE[pass%2?2:0];D=FE[pass%2?3:1];ok=FB[pass%2?1:0];const cnt=work(pass,FE[pass%2?0:2],FE[pass%2?1:3],FB[pass%2?0:1],me,W);parentPort.postMessage(cnt)})}
else{const t00=Date.now(),W=Math.max(1,Math.min(10,cpus().length-2)),ws=Array.from({length:W},(_,me)=>new Worker(new URL(import.meta.url),{workerData:{src,share,me,W}}));
for(let pass=0;pass<5;pass++){const to=pass%2?0:1;FE[to*2].fill(0);FE[to*2+1].fill(0);FB[to].fill(0);const c=await Promise.all(ws.map(w=>new Promise(r=>{w.once('message',r);w.postMessage({pass})})));E=FE[to*2];D=FE[to*2+1];ok=FB[to];console.log('pass',pass,'points',c.reduce((a,b)=>a+b),((Date.now()-t00)/1000).toFixed(0)+' s')}
for(const w of ws)w.terminate();

// into the walls: points with no air of their own take the mean of their neighbours, so nothing dark bleeds out of a wall
for(let q=0;q<3;q++){const o2=ok.slice(),E2=E.slice(),D2=D.slice();for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const m=id(i,j,k);if(ok[m])continue;let w=0;const s=[0,0,0,0,0,0];for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const I=i+a,J=j+b,L=k+c;if(I<0||J<0||L<0||I>=n[0]||J>=n[1]||L>=n[2])continue;const p=id(I,J,L);if(!ok[p])continue;const g=1/(a*a+b*b+c*c);w+=g;for(let u=0;u<3;u++){s[u]+=g*E[p*3+u];s[3+u]+=g*D[p*3+u]}}if(w){o2[m]=1;for(let u=0;u<3;u++){E2[m*3+u]=s[u]/w;D2[m*3+u]=s[3+u]/w}}}ok=o2;E=E2;D=D2}
const all=[];for(let m=0;m<M;m++)if(ok[m])all.push(Math.max(E[m*3],E[m*3+1],E[m*3+2]));all.sort((a,b)=>a-b);const mx=Math.min(1.2,all.at(-1),all[all.length*.998|0]*1.2);console.log('median',all[all.length>>1].toFixed(3),'most',all.at(-1).toFixed(2));
const o=Buffer.alloc(M*6);for(let m=0;m<M;m++)for(let u=0;u<3;u++){o[m*3+u]=Math.round(255*Math.sqrt(Math.min(1,E[m*3+u]/mx)));o[M*3+m*3+u]=Math.round(255*Math.min(1,Math.max(0,(D[m*3+u]+2)/4)))}
writeFileSync(here+'/light-longroom.bin',o);writeFileSync(here+'/light-longroom.json',JSON.stringify({o:O,n,step,max:+mx.toFixed(4)}));}
