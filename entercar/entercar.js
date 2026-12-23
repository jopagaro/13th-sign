'use strict';
// EnterCar: Eli gets into and out of the 911. One plain script, no libraries, for any of the on-foot scenes (see README.md for the merge steps).
// It walks him to the mark, plays the clip, swings the door in time with it, picks the camera, brings the lamps on, then calls back or goes to #next=.
//   const CAR=EnterCar({x,y,z,h,data:DATA.ecar,clips:info.clips,onSeated,onOut});
// Car space: +y forward, +x right, origin on the ground under the middle of the car. h is the car's heading as the engine counts it (0 = +y, PI/2 = +x).
function EnterCar(o){
 const {sin,cos,min,max,abs,PI,hypot,atan2,exp}=Math,D=o.data,P=D.car,clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
 const Z=o.z||0,ch=cos(o.h),sh=sin(o.h),W=(x,y,z=0)=>[o.x+x*ch+y*sh,o.y-x*sh+y*ch,Z+z],local=(x,y)=>{x-=o.x;y-=o.y;return [x*ch-y*sh,x*sh+y*ch]};
 const body=new Float32Array([ch,-sh,0,0, sh,ch,0,0, 0,0,1,0, o.x,o.y,Z,1]),doorM=new Float32Array(16);
 const C={state:'idle',t:0,w:0,door:0,lit:{head:0,tail:0,dome:0},model:{body,door:doorM},busy:false,glows:[],W,local};
 let clip=null,ev=0,hold=0,gone=false,on=0,onT=0,walkT=0,walkV=0;
 const say=n=>{o.on&&o.on(n,C)};                                                      // 'latch' 'open' 'slam' 'ignition' 'off' for the scene's sound
 const go=(s,c)=>{C.state=s;C.t=0;ev=0;clip=c||null};
 // ---------- the door and the lamps ----------
 function place(){const a=C.door*P.open*PI/180,c=cos(a),s=sin(a),[hx,hy]=P.hinge,tx=hx-c*hx-s*hy,ty=hy+s*hx-c*hy,q=W(tx,ty);   // swings clockwise seen from above
  doorM.set([ch*c-sh*s,-sh*c-ch*s,0,0, ch*s+sh*c,-sh*s+ch*c,0,0, 0,0,1,0, q[0],q[1],q[2],1])}
 const halo=(p,r,c)=>{const g={p:W(...p),r,c:[0,0,0],full:c};C.glows.push(g);return g},HG=P.head.map(p=>halo([p[0],p[1]+.06,p[2]],.62,[1,.9,.7])),TG=P.tail.map(p=>halo([p[0],p[1]-.05,p[2]],.36,[1,.09,.04])),IG=halo([P.dome[0],P.dome[1],P.dome[2]-.02],.16,[1,.8,.5]);
 // four light slots for the scene's own lamp list: headlight pools near and far, the red behind, the lamp in the roof
 C.lights=[{p:W(0,3.5,.62),c:[1,.88,.66],k:'head',full:2.3},{p:W(0,6.6,.8),c:[1,.88,.66],k:'head',full:2.6},{p:W(0,-2.75,.45),c:[1,.09,.04],k:'tail',full:.75},{p:W(P.dome[0],P.dome[1],P.dome[2]-.06),c:[1,.76,.46],k:'dome',full:.95}].map(l=>({...l,i:0,fl:0}));
 function lamps(dt){onT+=dt;const L=C.lit,e=1-exp(-9*dt),flick=on&&onT<.34?(onT<.07?.5:onT<.15?.12:.75):1;
  L.head+=((on?flick:0)-L.head)*(on?min(1,dt*28):e);L.tail+=((on?1:0)-L.tail)*(on?min(1,dt*18):e);L.dome+=((C.door>.015||C.domeHold>0?1:0)-L.dome)*(1-exp(-(C.door>.015?14:3.2)*dt));C.domeHold=max(0,(C.domeHold||0)-dt);
  for(const l of C.lights)l.i=l.full*L[l.k];for(const [G,k] of [[HG,'head'],[TG,'tail'],[[IG],'dome']])for(const g of G)for(let i=0;i<3;i++)g.c[i]=g.full[i]*L[k]}
 C.power=v=>{if(on!==+v){on=+v;onT=0;say(on?'ignition':'off')}};
 // ---------- the place to use it from ----------
 const hw=W(P.handle[0],P.handle[1]),sp=W(-1.22,-.55);
 C.spot={x:sp[0],y:sp[1],z:Z,r:o.r||1.35,look:hw,arc:1.5,get label(){return o.label||'Get in'},action:(s,p)=>C.getIn(p)};
 C.near=p=>C.state==='idle'&&hypot(p.x-sp[0],p.y-sp[1])<C.spot.r&&abs(angd(atan2(hw[0]-p.x,hw[1]-p.y),p.h))<C.spot.arc;
 C.prompt=()=>C.state==='seated'&&o.stay&&hold<=0?o.labelOut||'Get out':'';
 const lock=p=>{C.busy=true;C.spot.off=1;if('job' in p||'lay' in p)p.job={s:{},kind:'car',ph:'car',t:0,at:[p.x,p.y],face:p.h};p.crouch=false};
 const put=(p,m)=>{const q=W(m[0],m[1]);p.x=q[0];p.y=q[1];p.h=o.h+m[2];p.hp=p.h;p.vx=p.vy=p.v=0;p.roll=p.pit=0};
 C.getIn=p=>{if(C.state!=='idle')return;lock(p);walkV=p.v||0;go('walk');walkT=0};
 C.getOut=p=>{if(C.state!=='seated')return;C.power(0);go('out',D.out);C.w=1;put(p,D.out.mark)};
 C.sit=p=>{lock(p);go('seated',D.in);C.t=0;C.w=1;C.door=0;place();put(p,D.in.mark);hold=0;gone=true;on=1;onT=9;C.lit.head=C.lit.tail=1;lamps(0)};
 C.reset=p=>{go('idle');C.busy=false;C.w=C.door=on=hold=0;gone=false;C.spot.off=0;C.lit.head=C.lit.tail=C.lit.dome=0;if(p)p.job=null;place();lamps(0)};
 // ---------- every frame, after the player's own movement and before the characters are animated. use: the use key was tapped this frame ----------
 const table=(a,t)=>{const f=clamp(t*D.fps,0,a.length-1),i=min(Math.floor(f),a.length-2);return mix(a[i],a[i+1],f-i)};
 C.update=(dt,p,use)=>{const S=C.state;lamps(dt);if(S==='idle'){if(C.w>0)C.w=max(0,C.w-dt/.3);return}
  C.t+=dt;p.vx=p.vy=0;if(p.job)p.job.t=0;
  if(S==='walk'){const m=D.in.mark,q=W(m[0],m[1]),dx=q[0]-p.x,dy=q[1]-p.y,d=hypot(dx,dy),H=o.h+m[2];walkT+=dt;
   // he slows into the mark and turns to the door over the last half metre
   const v=min(1.35,.28+2.4*d);walkV+=(v-walkV)*(1-exp(-9*dt));p.v=walkV;const st=min(d,walkV*dt);if(d>1e-4){p.x+=dx/d*st;p.y+=dy/d*st}
   const want=d>.4?atan2(dx,dy):H;p.h+=clamp(angd(want,p.h)*(1-exp(-9*dt)),-5*dt,5*dt);
   if((d<.07&&abs(angd(H,p.h))<.2)||walkT>3.5){C.off=[p.x-q[0],p.y-q[1],angd(p.h,H)];go('in',D.in);C.w=0}}
  else if(S==='in'||S==='out'){const c=clip,m=c.mark;C.w=min(1,C.w+dt/.28);put(p,m);
   if(S==='in'&&C.t<.35){const k=1-ss(C.t/.35);p.x+=C.off[0]*k;p.y+=C.off[1]*k;p.h+=C.off[2]*k}                  // the last few centimetres are taken up while he reaches out
   C.door=table(c.door,C.t);place();while(ev<c.events.length&&C.t>=c.events[ev][0]){const n=c.events[ev++][1];if(n==='slam')C.domeHold=1.6;n==='ignition'?C.power(1):say(n)}
   if(C.t>=c.dur){if(S==='in'){C.door=0;place();go('seated',D.in);hold=o.hold??1.3;gone=false}
    else{C.door=0;place();go('idle');C.busy=false;C.spot.off=0;p.job=null;o.onOut&&o.onOut(p,C)}}}
  else if(S==='seated'){put(p,D.in.mark);if(!on&&C.t>.15&&!gone)C.power(1);if(hold>0){hold-=dt;if(hold<=0&&!gone){gone=true;next(p)}}else if(use&&o.stay)C.getOut(p)}};
 // where he really is while the clip carries him away from the mark: for the dark patch under his feet
 C.at=p=>{if(C.state!=='in'&&C.state!=='out'&&C.state!=='seated')return [p.x,p.y];const a=clip.hips,q=C.state==='seated'?a[a.length-1]:a[clamp(Math.round(C.t*D.fps),0,a.length-1)];return W(q[0],q[1])};
 // ---------- pose: call at the end of setPose(c) for the player; lays the clip over whatever the engine put there ----------
 C.pose=(pose,ANIM)=>{if(C.w<=0)return;const c=clip||D.out,[s,N]=o.clips[c.clip],n=pose.length,f=clamp((C.state==='seated'||C.state==='idle'?c.dur:C.t)*D.fps,0,N-1),i=min(Math.floor(f),N-2),t=f-i,a=(s+i)*n,b=a+n,w=ss(C.w);for(let k=0;k<n;k++)pose[k]=pose[k]*(1-w)+w*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)};
 // ---------- camera ----------
 // shots in car space: from second t, eye and target at the start and end of the shot, field of view. They cut; inside a shot the camera only drifts.
 const SHOTS=o.shots||D.shots;
 C.camera=()=>{const S=C.state,L=S==='in'?SHOTS.in:S==='out'?SHOTS.out:S==='seated'?SHOTS.seated:null;if(!L)return null;let i=0;while(i+1<L.length&&C.t>=L[i+1].t)i++;
  const s=L[i],e=i+1<L.length?L[i+1].t:S==='seated'?s.t+6:clip.dur,k=ss((C.t-s.t)/max(.1,e-s.t)),M=(a,b)=>W(...a.map((v,j)=>mix(v,(b||a)[j],k)));return {eye:M(s.eye,s.eye2),at:M(s.at,s.at2),fov:s.fov}};
 // ---------- hand-off ----------
 // The campaign can opt out of the fallback link to preserve its save. Otherwise #next=<relative url> wins; otherwise onSeated(p,car); with neither he just sits there
 const link=()=>{const m=/(?:^#|&)next=([^&]*)/.exec(location.hash);if(!m)return '';let u='';try{u=decodeURIComponent(m[1])}catch(e){}return /^\s*([a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(u)?'':u};
 function next(p){const u=o.missionHandoff?null:link();if(u){const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1s;z-index:9';document.body.appendChild(f);requestAnimationFrame(()=>requestAnimationFrame(()=>f.style.opacity=1));setTimeout(()=>location.href=u,1050);return}
  o.onSeated&&o.onSeated(p,C)}
 // ---------- mesh ----------
 // bytes: media/porsche.bin. loc: the attribute numbers of position (shorts, metres*9000), normal and colour+kind in the scene's car shader
 C.mesh=(gl,bytes,loc={})=>{const v=gl.createVertexArray(),A=(i,n,t,nz,off)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nz,16,off)};gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bytes.subarray(0,P.verts*16),gl.STATIC_DRAW);
  A(loc.p??0,3,gl.SHORT,!!loc.unitPos,0);A(loc.n??1,3,gl.BYTE,true,6);A(loc.c??3,4,gl.UNSIGNED_BYTE,!!loc.unitColour,10);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,bytes.subarray(P.verts*16,P.verts*16+P.indices*4),gl.STATIC_DRAW);gl.bindVertexArray(null);C.vao=v};
 // part: 'opaque' first, 'glass' after everything solid. model: the car shader's mat4 uniform
 C.draw=(gl,model,part)=>{gl.bindVertexArray(C.vao);for(const n of ['body','door']){const [f,c]=P[n][part];gl.uniformMatrix4fv(model,false,C.model[n]);gl.drawElements(gl.TRIANGLES,c,gl.UNSIGNED_INT,f*4)}};
 // motion-entry: while the engine runs the body shakes a little on its springs, as a flat-six idles (CARPATH.body's idle option,
 // ../routes/shared/carpath.js: tenths of a millimetre to a millimetre, 7-11 Hz), easing in after the ignition and out after it is switched off.
 // The door rides on the body. o.shake: that function (by default CARPATH.body when the page packs it, else no shake)
 const shake=o.shake!==undefined?o.shake:(typeof CARPATH==='object'&&CARPATH&&CARPATH.body)||null,bst={py:-.3,pz:.32},base=body.slice();let idleK=0,shaken=0;
 const m4=(a,b)=>{const t=new Array(16);for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)t[j+i]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3];return t};
 const inv=m=>{const r=[m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,0,0,0,1];for(let i=0;i<3;i++)r[12+i]=-(r[i]*m[12]+r[4+i]*m[13]+r[8+i]*m[14]);return r},baseI=inv(base);
 function shakeStep(dt){if(!shake)return;idleK+=((on?1:0)-idleK)*(1-exp(-(on?3:5)*dt));if(idleK<.002&&!on){if(shaken){shaken=0;body.set(base);place()}return}
  const M=shake(bst,dt,{idle:idleK}),B=m4(base,M);body.set(B);place();doorM.set(m4(m4(B,baseI),doorM));shaken=1}
 {const up=C.update;C.update=(dt,p,use)=>{up(dt,p,use);shakeStep(dt)}}
 // for tests: freeze a clip at a time
 C.freeze=(p,s,t)=>{lock(p);const c=s==='out'?D.out:D.in;go(s,c);C.t=t;C.w=1;put(p,c.mark);C.door=s==='seated'?0:table(c.door,t);on=s==='seated'?1:0;C.lit.head=C.lit.tail=on;C.lit.dome=C.door>.015?1:0;for(const l of C.lights)l.i=l.full*C.lit[l.k];onT=9;lamps(0);place()};
 place();lamps(0);return C}
if(typeof module!=='undefined')module.exports=EnterCar;
