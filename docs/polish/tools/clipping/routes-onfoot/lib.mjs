// Helpers for the routes on-foot clipping audit. Uses ../cdp.mjs.
// take(B): installs a camera override (window.__cam={pos,look,f}) on the page's cam0 and an overlay canvas drawing the walker's free() grid and BLOCK rects.
export const INSTALL=`(()=>{
 if(window.__inst)return 1;window.__inst=1;
 const real=cam0;cam0=(p,l,f,b,n)=>window.__cam?real(__cam.pos,__cam.look,__cam.f,0,.1):real(p,l,f,b,n);
 const cv=document.createElement('canvas');cv.id='__ov';cv.width=1280;cv.height=720;Object.assign(cv.style,{position:'fixed',left:'0',top:'0',width:'1280px',height:'720px',zIndex:'99999',pointerEvents:'none'});document.body.append(cv);
 const X=cv.getContext('2d');
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
 window.__proj=P=>{const C=window.__cam;if(!C)return null;const F=un(sub(C.look,C.pos)),R=un(cr(F,[0,0,1])),T=cr(R,F),d=sub(P,C.pos),z=dot(d,F);if(z<.1)return null;const fo=1/Math.tan(C.f*Math.PI/360);return [(dot(d,R)*fo*.5625/z+1)/2*1280,(1-dot(d,T)*fo/z)/2*720]};
 window.__draw=()=>{X.clearRect(0,0,1280,720);const O=window.__ovc;if(!O)return;
  const pt=O.pt,pr=(s,x,z=0)=>__proj(pt(s,x,z));
  if(O.grid){const g=O.grid;for(let s=g.s0;s<=g.s1;s+=g.st)for(let x=g.x1;x<=g.x0;x+=g.st){let ok;try{ok=O.free(s,x)}catch(e){ok=null}const q=pr(s,x,.05);if(!q)continue;
    if(ok){X.fillStyle='rgba(0,255,80,.85)';X.fillRect(q[0]-1.5,q[1]-1.5,3,3)}else if(O.red){X.fillStyle='rgba(255,0,0,.35)';X.fillRect(q[0]-1,q[1]-1,2,2)}}}
  if(O.blocks){X.strokeStyle='#ff0';X.lineWidth=1.5;for(const b of O.blocks()){const [s0,s1,x0,x1]=b,cs=[pr(s0,x0,.1),pr(s1,x0,.1),pr(s1,x1,.1),pr(s0,x1,.1)];if(cs.some(c=>!c))continue;X.beginPath();X.moveTo(...cs[0]);for(const c of cs.slice(1))X.lineTo(...c);X.closePath();X.stroke()}}
  if(O.marks)for(const [s,x,lab,col] of O.marks()){const q=pr(s,x,.1);if(!q)continue;X.fillStyle=col||'#0ff';X.beginPath();X.arc(q[0],q[1],4,0,7);X.fill();if(lab){X.font='bold 12px Arial';X.fillStyle='#fff';X.strokeStyle='#000';X.lineWidth=3;X.strokeText(lab,q[0]+5,q[1]-5);X.fillText(lab,q[0]+5,q[1]-5)}}
  if(O.label){X.font='bold 16px Arial';X.fillStyle='#fff';X.strokeStyle='#000';X.lineWidth=4;X.strokeText(O.label,12,24);X.fillText(O.label,12,24)}};
 return 1})()`;
export async function top(B,{cx,cy,cz=0,h=30,tilt=.001,f=50,yaw=0},ov){ // cx,cy world; camera straight-ish down
 await B.e(INSTALL);
 await B.e(`window.__cam={pos:[${cx}-Math.sin(${yaw})*${tilt},${cy}-Math.cos(${yaw})*${tilt},${cz}+${h}],look:[${cx},${cy},${cz}],f:${f}};window.__ovc=(${ov});0`);
}
export async function snap(B,file,wait=1800){await B.sleep?.(0);await new Promise(r=>setTimeout(r,wait));await B.e('window.__draw&&__draw()');await B.shot(file)}
export const SHOTS=process.env.SHOTS||'docs/polish/shots/clipping/routes-onfoot/';
// in-page: a camera over road point (s,x) looking down, +s up the screen. Needs __ovc.pt set first.
export const TOP=`window.__top=(s,x,h=30,f=50,tilt=.02,z=null)=>{const P=__ovc.pt,c=P(s,x,0),d=P(s+1,x,0),dir=[d[0]-c[0],d[1]-c[1]],L=Math.hypot(...dir);dir[0]/=L;dir[1]/=L;const cz=z??c[2];
 window.__cam={pos:[c[0]-dir[0]*h*tilt,c[1]-dir[1]*h*tilt,cz+h],look:[c[0],c[1],cz],f};return 1};
 window.__eye=(s,x,zs,ls,lx,lz,f=50)=>{const P=__ovc.pt;window.__cam={pos:P(s,x,zs),look:P(ls,lx,lz),f};return 1};1`;
export async function run(B,ov,views,prefix){await B.e(INSTALL);await B.e(`window.__ovc=(${ov});0`);await B.e(TOP);
 for(const v of views){await B.e(`window.__ovc.label=${JSON.stringify(prefix+': '+v.n)};${v.pre||''};${v.eye?'':'1'}&&(()=>{const hv=${v.h||30}*Math.tan(${v.f||50}*Math.PI/360)*1.05,hh=hv*16/9,S=${v.s},X=${v.x};window.__ovc.grid={s0:S-hv,s1:S+hv,x0:X+hh,x1:X-hh,st:Math.min(.5,Math.max(.2,hv/40))}})();${v.eye?`__eye(${v.eye.join(',')})`:`__top(${v.s},${v.x},${v.h||30},${v.f||50},.02,${v.z??'null'})`}`);await snap(B,SHOTS+prefix+'-'+v.n+'.png',v.wait||2200)}}
// walk Eli (expression E) from (s,x) with the camera's heading camA, holding W for ms; returns where he ended; shoots the game's own camera
export async function probe(B,E,{n,s,x,camA,ms=1500,keyc='KeyW',run=false,shotAfter=true,pre=''},prefix){
 await B.e(`window.__cam=null;window.__ovc=null;window.__draw&&__draw();(()=>{${pre};const e=${E};e.s=${s};e.x=${x};e.a=${camA};e.go=null;e.v=0;W.camA=${camA};W.busy=false;W.talking=false})();0`);
 await new Promise(r=>setTimeout(r,600));
 if(run)await B.key('ShiftLeft','keyDown');await B.key(keyc,'keyDown');const t0=Date.now();const path=[];
 while(Date.now()-t0<ms){await new Promise(r=>setTimeout(r,100));path.push(await B.e(`[+${E}.s.toFixed(2),+${E}.x.toFixed(2)]`))}
 await B.key(keyc,'keyUp');if(run)await B.key('ShiftLeft','keyUp');
 const end=await B.e(`JSON.stringify({s:+${E}.s.toFixed(2),x:+${E}.x.toFixed(2),busy:W.busy,ph:W.ph,camA:+W.camA.toFixed(2),cam:W.lastCam&&{pos:W.lastCam.pos.map(v=>+v.toFixed(2))}})`);
 if(shotAfter){await new Promise(r=>setTimeout(r,500));await B.shot(SHOTS+prefix+'-walk-'+n+'.png')}
 console.log('PROBE',prefix,n,'start',s,x,'end',end,'path',JSON.stringify(path.filter((_,i)=>i%3==0)));return JSON.parse(end)}
