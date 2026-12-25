// ---------- camera, input, game ----------
const keys={};let camZ=0,camYaw=START[2],camPitch=0,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START[0],camY=START[1],fovK=0,lit=0,blink=0,fadeOut=0,unlocked=0;
const hashArg=(()=>{const o={};let s=location.hash.slice(1);const m=/(^|&)next=/.exec(s);if(m){try{o.next=decodeURIComponent(s.slice(m.index+m[0].length))}catch(e){}s=s.slice(0,m.index)}for(const kv of s.split('&')){const i=kv.indexOf('=');if(i>0)try{o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))}catch(e){}}return o})();
// only a page beside this one, never a javascript: or http: address
const nextUrl=hashArg.next&&!/^\s*([a-z][a-z0-9+.-]*:|\/\/)/i.test(hashArg.next)?hashArg.next:'';
const snd=()=>testing?null:window.Sound13;
addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)keys.use=1;keys[e.code]=1;if(e.code==='KeyR'&&state==='done'&&!nextUrl)reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.5,.6);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START[0],y:START[1],z:0,h:START[2],v:0,vx:0,vy:0});camYaw=START[2];camPitch=-.03;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;lit=blink=fadeOut=unlocked=0;if(CAR)CAR.reset(player);$('end').style.opacity=0;$('tip').style.opacity=0;const S=snd();if(S){S.start&&S.start();S.scene('campus-night',{fade:1});S.door&&S.door('close',{heavy:true})}}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const inR=(R,x,y)=>R.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]),inA=(x,y)=>inR(AREAS,x,y),inC=(x,y)=>inR(CAM,x,y)&&!TALL.some(a=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3]);
// In the afternoon the tower's west door is in use: the solid blocks over its steps and doorway part in the middle, and the ground rises with the steps. At night nothing changes.
const mid=(a,x)=>a.filter(b=>b[1]<-2&&b[3]>2&&b[0]>x&&b[3]<6),DOORBOX=mid(BOXES,18),DOORTALL=mid(TALL,19),DOOROCC=mid(OCC,18.9);let CAMOCC=OCC,doorOpen=false;
function dayPaths(on){if(on===doorOpen)return;doorOpen=on;const cut=(L,S)=>{for(const b of S)if(on){L.splice(L.indexOf(b),1);b.halves=[[b[0],b[1],b[2],-1.05,...b.slice(4)],[b[0],1.05,b[2],b[3],...b.slice(4)]];L.push(...b.halves)}else{for(const q of b.halves)L.splice(L.indexOf(q),1);L.push(b)}};
 cut(BOXES,DOORBOX);cut(TALL,DOORTALL);if(on){CAMOCC=[...OCC];cut(CAMOCC,DOOROCC)}else CAMOCC=OCC}
const floorAt=(x,y)=>doorOpen&&x>18.5&&abs(y)<1.3?.3*clamp((x-18.75)/.75,0,1):0;
// walls stop only the part of a step that goes into them, so he slides along; solid things push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(let k=0;k<3;k++){let hit=0;for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0+1e-6&&c.x<x1-1e-6&&c.y>y0+1e-6&&c.y<y1-1e-6){hit=1;const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}if(!hit)break}
 if(!inA(c.x,c.y)||BOXES.some(([x0,y0,x1,y1])=>c.x>x0+1e-4&&c.x<x1-1e-4&&c.y>y0+1e-4&&c.y<y1-1e-4)){c.x=ox;c.y=oy;c.vx=c.vy=0}}
let padUse=0;
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed,a=b(0);if(a&&!padUse)keys.use=1;padUse=a;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(2)||b(7)||b(10))}}
// ---- the one place where the player has reached the car and asked to get in ----
function reachCar(){keys.use=0;$('tip').style.opacity=0;$('goal').textContent='';player.vx=player.vy=0;if(CAR){state='enter';free=null;CAR.getIn(player)}else state='leaving'}
// scene hand-off: fade out, then Sign13's mission, or #next=<relative url>, or this scene's own end card
function leave(){state='done';if(window.Sign13&&!testing&&Sign13.goal&&Sign13.goal())return;if(nextUrl&&!testing){location.href=nextUrl;return}$('end').style.opacity=1}
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;const p=player;
 // a text box, the phone or a fade is up: he stands still and the camera settles
 if(window.Sign13&&!testing&&Sign13.busy){p.vx=p.vy=p.v=0;keys.use=0;for(const c of chars)animate(c,dt);camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);return}
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play')f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=state==='play'&&sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y,inCar=CAR&&CAR.busy;if(!inCar){p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);p.v=hypot(p.vx,p.vy)}
 const h0=p.h;if(inCar);else if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 p.z=(()=>{const g0=floorAt(p.x,p.y),v=hypot(p.vx,p.vy),ux=v>.05?p.vx/v:sin(p.h),uy=v>.05?p.vy/v:cos(p.h);let s=0,n=0;for(let i=-3;i<=3;i++){const g=floorAt(p.x+ux*i*.043,p.y+uy*i*.043);if(abs(g-g0)<.3){s+=g;n++}}return s/n})();          /* stairs (25 Dec): up Whitcombe's stair a smooth ramp through the treads, not a jump at each riser */camZ+=(p.z-camZ)*ease(9,dt);camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 if(CAR){CAR.update(dt,p,false);lit=CAR.lit.head;if(state==='enter'&&CAR.state==='seated'&&CAR.t>1.5)state='leaving'}
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);for(const c of chars)animate(c,dt);
 const far=hypot(p.x-DOOR[0],p.y-DOOR[1]);
 // the Porsche answers the key as he comes up to it: two blinks of the indicators
 if(!unlocked&&state==='play'&&far<11){unlocked=clock;const S=snd();S&&S.ui&&S.ui('tick')}blink=unlocked&&clock-unlocked<.9&&(clock-unlocked)%.45<.24?1:0;
 if(state==='play'){const near=far<1.35||!!(CAR&&CAR.near(p));$('goal').textContent=near?'':'Get to the Porsche · '+far.toFixed(0)+' m';$('tip').style.opacity=near?1:0;if(near&&keys.use)reachCar()}keys.use=0;
 if(state==='leaving'&&!testing&&window.Sign13&&Sign13.mission.here)leave();     // the mission layer does its own fade
 if(state==='leaving'){fadeOut=min(1,fadeOut+dt/1.2);if(fadeOut>=1)leave()}}
// the camera looks over his right shoulder and draws in when anything solid is behind it
const clearAt=(x,y,z)=>inC(x,y)&&z>.2&&!CAMOCC.some(b=>z>b[4]-.12&&z<b[5]+.14&&x>b[0]-.16&&x<b[2]+.16&&y>b[1]-.16&&y<b[3]+.16);
function camTarget(){const d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],rx=cos(camYaw),ry=-sin(camYaw);let o=.36;while(o>.03&&!clearAt(camX+rx*(o+.1),camY+ry*(o+.1),1.64))o-=.06;
 const t=[camX+rx*o,camY+ry*o,1.64+camZ],ok=s=>clearAt(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s);let dist=3.2;
 for(let s=.12;s<=3.21;s+=.12)if(!ok(s)){let a=s-.12,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 return {t,d,dist:max(dist,.05)}}
function camera(){if(free)return free;const cc=CAR&&CAR.camera();if(cc)return cc;const {t,d,dist:far}=camTarget(),dist=min(camD,far);return {eye:[t[0]-d[0]*dist,t[1]-d[1]*dist,t[2]-d[2]*dist],at:[t[0]+d[0],t[1]+d[1],t[2]+d[2]+.04],fov:.98+.07*fovK}}

// ---------- drawing ----------
function heroModel(k){const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
 const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
 return new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1])}
function setCommon(pr,vp,eye,mir){gl.useProgram(pr.p);const u=pr.u;pu(pr,'vp','uniformMatrix4fv',false,vp);pu(pr,'eye','uniform3fv',eye);pu(pr,'L','uniform4fv',Lu);pu(pr,'LC','uniform3fv',LCu);pu(pr,'LB','uniform4fv',LBu);pu(pr,'spot','uniform4f',1,0,0,lit);const at=CAR?CAR.at(player):[player.x,player.y];pu(pr,'who','uniform3f',at[0],at[1],player.z);if(CAR)pu(pr,'cabin','uniform4f',...CAR.lights[3].p,CAR.lit.dome);pu(pr,'lampK','uniform1f',NOW.lamp);pu(pr,'MOONC','uniform3fv',NOW.sunC);pu(pr,'ZEN','uniform3fv',NOW.zen);pu(pr,'HOR','uniform3fv',NOW.hor);pu(pr,'day','uniform1f',NOW.day);pu(pr,'AMB0','uniform3fv',NOW.amb0);pu(pr,'AMB1','uniform3fv',NOW.amb1);pu(pr,'FOGC','uniform3fv',NOW.fog);pu(pr,'FOGG','uniform3fv',NOW.glow);pu(pr,'FOGD','uniform3fv',NOW.fogD);pu(pr,'wetK','uniform1f',NOW.wet);pu(pr,'winK','uniform1f',NOW.win);pu(pr,'hands','uniform2fv',HANDS);
 pu(pr,'MOON','uniform3fv',MOON);pu(pr,'tm','uniform1f',clock);pu(pr,'sm','uniformMatrix4fv',false,SM);pu(pr,'dm','uniformMatrix4fv',false,DM);pu(pr,'mir','uniform1f',mir);pu(pr,'smap','uniform1i',4);pu(pr,'dmap','uniform1i',5);pu(pr,'nz','uniform1i',7);pu(pr,'grid','uniform1i',8)}
function drawChars(pr,near){gl.bindVertexArray(heroVao);for(const k of chars){if(near&&!(CAR&&CAR.busy)&&hypot(k.x-near[0],k.y-near[1])<.55)continue;setPose(k);gl.uniformMatrix4fv(pr.u.model,false,heroModel(k));gl.uniform4fv(pr.u.B,pose);for(const nm of ['sweater','hair','skin','trousers','shirt'])pu(pr,nm,'uniform3fv',k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}}
function scenePass(vp,c,view,mir,asp){
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 bindTex(4,sMap.t);bindTex(5,dMap.t);bindTex(6,lmap);bindTex(7,noiseTex);bindTex(8,gridTex);
 // depth first, so hidden walls are never shaded. Pushed a hair away from the eye, with LEQUAL below, so a rounding difference between the two programs cannot open holes
 if(!mir&&!window.NOPRE){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);gl.colorMask(false,false,false,false);gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,vp);gl.uniform1f(depthPr.u.cut,0);gl.bindVertexArray(solidMesh.v);gl.drawArrays(gl.TRIANGLES,0,solidMesh.n);gl.colorMask(true,true,true,true);gl.disable(gl.POLYGON_OFFSET_FILL)}
 gl.depthFunc(gl.LEQUAL);
 const eye=mir?[c.eye[0],c.eye[1],-c.eye[2]]:c.eye;
 setCommon(charPr,vp,eye,mir);bindTex(0,atlasTex);gl.uniform1i(charPr.u.atlas,0);drawChars(charPr,mir?null:c.eye);
 setCommon(carPr,vp,eye,mir);for(const k of CARS){const m=carMesh[k.mesh];gl.uniformMatrix4fv(carPr.u.model,false,k.model);gl.uniform3fv(carPr.u.paint,k.paint);const me=k===CARS[0];gl.uniform1f(carPr.u.clear,k.mesh==='porsche'?1:0);gl.uniform1f(carPr.u.lit,me?lit:0);gl.uniform1f(carPr.u.blink,me?blink:0);if(me&&CAR){CAR.draw(gl,carPr.u.model,'opaque');continue}gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.opaque[1],gl.UNSIGNED_INT,0)}
 const W=mir?mirrorPr:worldPr;setCommon(W,vp,eye,mir);bindTex(0,decorTex);bindTex(1,leafTex);bindTex(2,mir?leafTex:RT.refl.t);gl.uniform1i(W.u.decor,0);gl.uniform1i(W.u.leaf,1);pu(W,'refl','uniform1i',2);pu(W,'lmap','uniform1i',6);pu(W,'baked','uniform1f',baked);pu(W,'res','uniform2f',RT.w,RT.h);
 gl.bindVertexArray(solidMesh.v);gl.drawArrays(gl.TRIANGLES,0,solidMesh.n);gl.bindVertexArray(panelMesh.v);gl.drawArrays(gl.TRIANGLES,0,panelMesh.n);drawLeaves();gl.bindVertexArray(cutMesh.v);gl.drawArrays(gl.TRIANGLES,0,cutMesh.n);
 // the sky fills what is left
 const t=Math.tan(c.fov/2);gl.useProgram(skyPr.p);pu(skyPr,'MOON','uniform3fv',MOON);pu(skyPr,'MOONC','uniform3fv',NOW.sunC);pu(skyPr,'ZEN','uniform3fv',NOW.zen);pu(skyPr,'HOR','uniform3fv',NOW.hor);pu(skyPr,'HILL','uniform3fv',NOW.hill);pu(skyPr,'day','uniform1f',NOW.day);pu(skyPr,'nz','uniform1i',7);const s=mir?-1:1;gl.uniform3f(skyPr.u.fx,view[0]*t*asp,view[4]*t*asp,view[8]*t*asp*s);gl.uniform3f(skyPr.u.fy,view[1]*t,view[5]*t,view[9]*t*s);gl.uniform3f(skyPr.u.fz,-view[2],-view[6],-view[10]*s);gl.bindVertexArray(quadVao);gl.drawArrays(gl.TRIANGLES,0,6);
 // car glass, then the glow round the lamps
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(carPr.p);gl.depthMask(false);for(const k of CARS){const m=carMesh[k.mesh];gl.uniform1f(carPr.u.clear,k.mesh==='porsche'?1:0);gl.uniformMatrix4fv(carPr.u.model,false,k.model);gl.uniform3fv(carPr.u.paint,k.paint);if(k===CARS[0]&&CAR){CAR.draw(gl,carPr.u.model,'glass');continue}gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.glass[1],gl.UNSIGNED_INT,m.glass[0]*4)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);const r=[view[0],view[4],view[8]],u=[view[1],view[5],view[9]];gl.uniform3f(glowPr.u.rt,...r);gl.uniform3f(glowPr.u.upv,...u);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(quadVao);
 const glow=(p,sz,cl)=>{gl.uniform3fv(glowPr.u.pos,p);gl.uniform1f(glowPr.u.size,sz);gl.uniform3fv(glowPr.u.colr,cl);gl.drawArrays(gl.TRIANGLES,0,6)};if(NOW.lamp)for(const q of glows)glow(q.p,q.r*1.5,q.c);
 if(CAR)for(const q of CAR.glows){if(q.c[0]>.01)glow(q.p,q.r*1.2,q.c.map(v=>v*.6))}else if(lit>0)for(const d of [-.66,.66])glow([PORSCHE.x+2.12,PORSCHE.y+d,.64],1.5,[lit,lit*.95,lit*.85]);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS)}
const fill=()=>{gl.bindVertexArray(quadVao);gl.drawArrays(gl.TRIANGLES,0,6)};
let quality=1;
function draw(){const dpr=min(devicePixelRatio||1,2);let w=cv.clientWidth*dpr|0,hh=cv.clientHeight*dpr|0;if(testing){w=window.SIZE?SIZE[0]:1280;hh=window.SIZE?SIZE[1]:720}else{const k=min(1,sqrt(2.6e6/(w*hh)))*quality;w=w*k|0;hh=hh*k|0}if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 targets(w,hh);const c=camera(),asp=w/hh,view=look(c.eye,c.at),pj=persp(c.fov,asp,.15,240),vp=mmul(pj,view),flip=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]);
 // the player's own moon shadow
 DM=sunCam(player.x,player.y,2.6,60,120);gl.bindFramebuffer(gl.FRAMEBUFFER,dMap.f);gl.viewport(0,0,dMap.n,dMap.n);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(charDepth.p);gl.uniformMatrix4fv(charDepth.u.vp,false,DM);drawChars(charDepth,null);
 // the mirror image in the wet ground, at half size
 gl.bindFramebuffer(gl.FRAMEBUFFER,RT.refl.f);gl.viewport(0,0,RT.refl.w,RT.refl.h);if(NOW.wet){scenePass(mmul(vp,flip),c,view,1,asp);bindTex(2,RT.refl.t);gl.generateMipmap(gl.TEXTURE_2D)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms);gl.viewport(0,0,w,hh);scenePass(vp,c,view,0,asp);if(testing&&!draw.told){draw.told=1;console.info('gl error',gl.getError())}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.main.f);gl.blitFramebuffer(0,0,w,hh,0,0,w,hh,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 // bloom
 gl.disable(gl.DEPTH_TEST);let src=RT.main;gl.useProgram(downPr.p);gl.uniform1i(downPr.u.src,0);RT.down.forEach((d,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);bindTex(0,src.t);gl.uniform2f(downPr.u.px,1/src.w,1/src.h);gl.uniform1f(downPr.u.first,i?0:1);fill();src=d});
 gl.useProgram(upPr.p);gl.uniform1i(upPr.u.src,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=RT.down.length-1;i>0;i--){const s=RT.down[i],d=RT.down[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);bindTex(0,s.t);gl.uniform2f(upPr.u.px,1/s.w,1/s.h);fill()}gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,hh);gl.useProgram(postPr.p);bindTex(0,RT.main.t);bindTex(1,RT.down[0].t);gl.uniform1i(postPr.u.src,0);gl.uniform1i(postPr.u.blm,1);gl.uniform1f(postPr.u.tm,clock);gl.uniform1f(postPr.u.ex,NOW.ex);gl.uniform1f(postPr.u.fade,1-fadeOut);fill();gl.bindVertexArray(null)}
// if the machine cannot keep up, the picture is drawn a little smaller
let last=0,slow=0,fast=0;function loop(t){const raw=(t-last)/1000||0,dt=min(.05,raw);last=t;if(raw<.2){if(raw>1/38)slow++;else slow=max(0,slow-.5);if(slow>45&&quality>.55){quality*=.85;slow=0}}update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));leafTex=tex(leafArt());setHour(22+50/60);staticShadows();await bakeLamps();
 const begin=()=>{$('title').style.display='none';reset()};$('start').onclick=begin;addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')begin()});
 if(window.Sign13&&Sign13.boot&&!testing){Sign13.boot();if(Sign13.mission.here){begin();
   // his room-mate has had a visit from Mrs. Caldwell (words from ../writing)
   const T=Sign13Data.texts,W=window.WRITING||[];for(const t of W)T[t.id]=T[t.id]||t.messages;if(T['charlie-which-one'])Sign13.after(2500,()=>Sign13.phone.receiveScript('charlie-which-one'))}
  else if(hashArg.from||nextUrl)begin()}else if(hashArg.from&&!testing)begin();
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state],reach:reachCar,solid:(x,y)=>!inA(x,y)||inR(BOXES,x,y),audit(){let miss=[],eye=[];for(const b of OCC)if(b[5]>.25)for(let x=b[0]+.02;x<b[2];x+=.1)for(let y=b[1]+.02;y<b[3];y+=.1)if(!demo.solid(x,y)&&b[4]<1)miss.push([x.toFixed(1),y.toFixed(1)]);let n=0;for(let k=0;k<60000;k++){const x=-22+44*random(),y=-57+81*random();if(demo.solid(x,y))continue;n++;camX=x;camY=y;camYaw=random()*6.28;camPitch=-.45+random();camD=9;free=null;const e=camera().eye;if(e[2]<.12||OCC.some(b=>e[0]>b[0]&&e[0]<b[2]&&e[1]>b[1]&&e[1]<b[3]&&e[2]>b[4]&&e[2]<b[5]))eye.push([x,y,camYaw,...e].map(v=>+v.toFixed(2)))}return {walkThrough:miss.length,eg:miss.slice(0,6),tried:n,eyeInside:eye.length,eg2:eye.slice(0,8)}},cost(n=20){const px=new Uint8Array(4);const t=performance.now();for(let i=0;i<n;i++){draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return (performance.now()-t)/n},shot(o){if(o.size)window.SIZE=o.size;if(o.hour!==undefined)setHour(o.hour);Object.assign(swing,{tower:0,porch:0},o.swing);Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){camX=player.x;camY=player.y}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:0);free=o.cam||null;if(!o.keep){state='play';fadeOut=0;if(CAR){CAR.reset(player);lit=0}}lastLook=o.auto?-9:1e9;$('title').style.display='none';if(o.use)keys.use=1;
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}if(o.lit!==undefined)lit=o.lit;if(o.draw===0)return'';draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})().catch(e=>{console.error(e.stack||e);window.ready='failed '+e.message});
