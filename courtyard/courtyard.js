'use strict';
// The 13th Sign: Redwood Academy's quad, student parking and the Lodge Gate, on foot at night. WebGL 2, no libraries.
// build.py drops the other files in where they are named.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:testing,powerPreference:'high-performance'});
const {sin,cos,min,max,abs,PI,hypot,atan2,acos,exp,floor,sqrt,random,round,sign}=Math;
const SC=1.088,NL=40,SMAP=4096,GW=34,GH=62;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function ortho(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n#define NL '+NL+'\n#define GW '+GW+'\n#define GH '+GH+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

/*#layout.js*/
/*#geo.js*/
/*#scene.js*/

const STRIDE=13;
function meshVao(arr){const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,2,24],[3,2,32],[4,3,40]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,STRIDE*4,o)});return {v,n:arr.length/STRIDE}}
const solidMesh=meshVao(G),panelMesh=meshVao(GD),cutMesh=meshVao(GC);if(testing)console.info('triangles',solidMesh.n/3|0,cutMesh.n/3|0,'lamps',lamps.length,'occluders',OCC.length);
if(lamps.length>NL-2)throw Error('too many lamps: '+lamps.length);if(OCC.length>160)throw Error('too many occluders: '+OCC.length);
// Doors that swing: swing.tower and swing.porch, 0 shut to 1 open. seeThrough says that the page draws something of its own behind an open door
const swing={tower:0,porch:0},seeThrough={tower:false,porch:false},fillMesh={tower:meshVao(FILL.tower),porch:meshVao(FILL.porch)};
for(const l of LEAVES){l.v=new Float32Array(l.V);l.o=new Float32Array(l.V);l.m=meshVao(l.V);l.buf=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);l.a=0}
function drawLeaves(){for(const l of LEAVES){const a=swing[l.name];if(a!==l.a){l.a=a;const c=cos(a*l.turn),s=sin(a*l.turn),[hx,hy]=l.hinge,v=l.v,o=l.o;for(let i=0;i<v.length;i+=STRIDE){const x=v[i]-hx,y=v[i+1]-hy;o[i]=hx+x*c-y*s;o[i+1]=hy+x*s+y*c;o[i+3]=v[i+3]*c-v[i+4]*s;o[i+4]=v[i+3]*s+v[i+4]*c}gl.bindBuffer(gl.ARRAY_BUFFER,l.buf);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW)}
  gl.bindVertexArray(l.m.v);gl.drawArrays(gl.TRIANGLES,0,l.m.n)}
 for(const k in fillMesh)if(swing[k]>0&&!seeThrough[k]){gl.bindVertexArray(fillMesh[k].v);gl.drawArrays(gl.TRIANGLES,0,fillMesh[k].n)}}
const back0=BACK0.map(n=>n/STRIDE),back1=BACK1.map(n=>n/STRIDE);
G.length=GC.length=GD.length=0;

/*#carmat.js*/
/*#shaders.js*/

const quadVao=gl.createVertexArray();gl.bindVertexArray(quadVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

// ---------- hero mesh and animation ----------
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS4=NB*12;
const heroVao=gl.createVertexArray();gl.bindVertexArray(heroVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin.slice(info.verts*32).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);
const pose=new Float32Array(FS4);
function sample(name,ph,wt){if(wt<=0)return;const [s,N]=info.clips[name],f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS4,b=(s+j)*FS4;for(let k=0;k<FS4;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const WALK=1.35,RUN=4.0,DW=info.dist.walk*SC,DR=info.dist.run*SC,ease=(k,dt)=>1-exp(-k*dt);
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...look_}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
function animate(c,dt){const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 c.ph+=dt*max(v,.35)/mix(DW,DR,wr);c.idle+=dt/info.dur[c.clip];for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
// The library's idle is a fighter's crouch. He stands up straight instead: trunk and legs as the model was built, arms hanging as they do in the middle of the
// walk cycle (taken relative to the chest, bone 2; the arms are bones 5 to 12), with a little of the idle mixed in so he breathes. From ../altair-street.
const STAND=(()=>{const FS=FS4,[s,N]=info.clips.walk,m=new Float32Array(FS),o=new Float32Array(FS);for(let i=0;i<N;i++)for(let k=0;k<FS;k++)m[k]+=ANIM[(s+i)*FS+k]/N;
 for(let b=0;b<NB;b++){if(b<5||b>12){o[b*12]=o[b*12+5]=o[b*12+10]=1;continue}
  const C=m.subarray(24,36),A=m.subarray(b*12,b*12+12);for(let r=0;r<3;r++){const q=[C[r],C[4+r],C[8+r]];for(let c=0;c<4;c++)o[b*12+r*4+c]=q[0]*(A[c]-(c===3?C[3]:0))+q[1]*(A[4+c]-(c===3?C[7]:0))+q[2]*(A[8+c]-(c===3?C[11]:0))}}
 return o})();
let CAR=null;
function setPose(c){pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],st=c.clip==='idle'?.86:0,wi=c.w[0]/s;sample(c.clip,c.idle,wi*(1-st));if(st)for(let k=0;k<FS4;k++)pose[k]+=wi*st*STAND[k];sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s);if(CAR&&c===player)CAR.pose(pose,ANIM)}
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]}];
const player=makeChar(START[0],START[1],START[2],LOOKS[0]),chars=[player];

// ---------- parked cars (media/*.bin, see src/car_export.py for the format) ----------
const carMesh={};for(const [k,m] of Object.entries(DATA.cars)){const d=b64(m.bin),n=m.info.verts,v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d.subarray(0,n*14),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,14,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,14,6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,14,10);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(d.slice(n*14).buffer),gl.STATIC_DRAW);carMesh[k]={v,...m.info}}
gl.bindVertexArray(null);
const carModel=c=>{const a=-c.h,ca=cos(a),sa=sin(a);return new Float32Array([ca,sa,0,0,-sa,ca,0,0,0,0,1,0,c.x,c.y,0,1])};for(const c of CARS)c.model=carModel(c);
// Getting into the 911 is ../entercar's work: its mesh with a door that opens, its clip and its cameras. This scene does the leaving, so the fade and the
// hand-off stay in one place (hold is set so long that the module never goes to #next= by itself).
if(DATA.ecar&&window.EnterCar){CAR=EnterCar({x:PORSCHE.x,y:PORSCHE.y,h:PORSCHE.h,data:DATA.ecar,clips:info.clips,hold:1e9,on:n=>{const S=snd();if(!S||!S.door)return;if(n==='open')S.door('open',{gain:.8});else if(n==='slam')S.door('close',{gain:1})}});
 CAR.mesh(gl,b64(DATA.car),{p:0,n:1,c:2,unitPos:true,unitColour:true})}

/*#art.js*/

// ---------- render targets ----------
const HDR=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
const IF=HDR?gl.RGBA16F:gl.RGBA8,TY=HDR?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
function target(w,hh,{mip=0,depth=0}={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const lv=mip?floor(Math.log2(max(w,hh)))+1:1;gl.texStorage2D(gl.TEXTURE_2D,lv,IF,w,hh);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let d;if(depth){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,hh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
 return {t,f,w,h:hh,d}}
const freeT=t=>{gl.deleteTexture(t.t);gl.deleteFramebuffer(t.f);if(t.d)gl.deleteRenderbuffer(t.d)};
let RT=null;
function targets(w,hh){if(RT&&RT.w===w&&RT.h===hh)return RT;if(RT){for(const k of ['main','refl',...RT.down.keys()])freeT(RT[k]||RT.down[k]);gl.deleteFramebuffer(RT.ms);gl.deleteRenderbuffer(RT.mc);gl.deleteRenderbuffer(RT.md)}
 const o={w,h:hh};o.main=target(w,hh);o.refl=target(max(1,w>>1),max(1,hh>>1),{mip:1,depth:1});o.down=[];let a=w>>1,b=hh>>1;for(let i=0;i<5;i++){o.down.push(target(max(2,a),max(2,b)));a>>=1;b>>=1}
 const ns=min(4,gl.getParameter(gl.MAX_SAMPLES));o.ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.ms);o.mc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,o.mc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,IF,w,hh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,o.mc);
 o.md=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,o.md);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,gl.DEPTH_COMPONENT24,w,hh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,o.md);return RT=o}
function shadowMap(n){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);return {t,f,n}}
const bindTex=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)};
// lamps as uniforms: the fixed ones, then two slots for the Porsche's headlamps
const Lu=new Float32Array(NL*4),LCu=new Float32Array(NL*3),LBu=new Float32Array(NL*4);lamps.forEach((l,i)=>{Lu.set([...l.p,l.i],i*4);LCu.set(l.c,i*3);LBu.set(l.zone,i*4)});for(let i=lamps.length;i<NL-2;i++)LBu.set([999,999,999,999],i*4);
[-.66,.66].forEach((d,i)=>{const k=NL-2+i;Lu.set([PORSCHE.x+2.0,PORSCHE.y+d,.64,9],k*4);LCu.set([1,.95,.82],k*3);LBu.set([PORSCHE.x+2.0,GY-1,CX,SB],k*4)});
const sunCam=(x,y,s,n,f)=>mmul(ortho(s,n,f),look([x+MOON[0]*90,y+MOON[1]*90,MOON[2]*90],[x,y,0])),sMap=shadowMap(SMAP),dMap=shadowMap(1024);let SM=sunCam(0,-16,56,1,190),DM=SM,lmap,baked=0;
const pu=(pr,k,f,...a)=>{if(pr.u[k]!==undefined)gl[f](pr.u[k],...a)};
function staticShadows(){gl.bindFramebuffer(gl.FRAMEBUFFER,sMap.f);gl.viewport(0,0,SMAP,SMAP);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,SM);bindTex(0,leafTex);gl.uniform1i(depthPr.u.leaf,0);gl.uniform1f(depthPr.u.cut,0);const parts=(m,i)=>{gl.bindVertexArray(m.v);if(NOW.day){gl.drawArrays(gl.TRIANGLES,0,back0[i]);gl.drawArrays(gl.TRIANGLES,back1[i],m.n-back1[i])}else gl.drawArrays(gl.TRIANGLES,0,m.n)};parts(solidMesh,0);gl.uniform1f(depthPr.u.cut,1);parts(cutMesh,1);
 gl.uniform1f(depthPr.u.cut,0);for(const l of LEAVES)if(l.name==='porch'){gl.bindVertexArray(l.m.v);gl.drawArrays(gl.TRIANGLES,0,l.m.n)}
 gl.useProgram(carDepth.p);gl.uniformMatrix4fv(carDepth.u.vp,false,SM);for(const c of CARS){const m=carMesh[c.mesh];gl.uniformMatrix4fv(carDepth.u.model,false,c.model);gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.opaque[1]+m.glass[1],gl.UNSIGNED_INT,0)}gl.disable(gl.POLYGON_OFFSET_FILL)}
// The hour of the day, 0 to 24: the light, the shadows, the lamps, the wet ground and the hands of the clock. Night from 18:00 to 6:00, morning until 11:00, then afternoon.
// The shadow map is drawn anew when the light changes, so change it while nobody is looking.
let NOW=HOURS.night,HANDS=[0,0];
// the hands alone, from the story's clock (the school page moves them every frame; the light keeps its own hour)
function setHands(h){h=(h%24+24)%24;HANDS=[(h%12)/12*2*PI,(h%1)*2*PI]}
// rain: the car park is dry at eleven on Friday (as the race starts from it) and standing in puddles when he comes home at half past three
function setWet(k){HOURS.night.wet=k}
// weekend-fixes: holdPaths(true) keeps the tower doorway walkable whatever the hour, while the Opening has the tower door in use (yard.schoolDay:
// Friday's evening and house time, Saturday's dusk and Black Tie). The door opened at 9 PM and he came out into the night's solid block and stuck there
let pathsHeld=false;function holdPaths(on){on=!!on;if(on===pathsHeld)return;pathsHeld=on;dayPaths(!!(NOW&&NOW.day)||on)}
function setHour(h){setHands(h);const n=h>=18&&h<19?HOURS.dusk:h>=18||h<6?HOURS.night:h<11?HOURS.morning:HOURS.afternoon;if(n===NOW)return;NOW=n;MOON.splice(0,3,...n.dir);dayPaths(!!n.day||pathsHeld);SM=sunCam(0,-16,56,1,190);if(baked)staticShadows()}
// the list of lamps that reach each 1.5 m square, strongest first; 255 ends it
const zoneAt=(b,x,y)=>clamp(1-max(b[0]-x,x-b[2],b[1]-y,y-b[3])/1.6,0,1);
const gridTex=(()=>{const d=new Uint8Array(GW*GH*12).fill(255);let most=0;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x0=-25.5+i*1.5,y0=-66+j*1.5,l=[];lamps.forEach((q,n)=>{const dx=max(x0-q.p[0],0,q.p[0]-x0-1.5),dy=max(y0-q.p[1],0,q.p[1]-y0-1.5),r2=dx*dx+dy*dy;if(r2>225)return;const z=max(...[0,.75,1.5].flatMap(a=>[0,.75,1.5].map(b=>zoneAt(q.zone,x0+a,y0+b))));if(z<=0)return;const f=max(0,1-r2*r2/50625),s=q.i*f*f/(1+r2*.42);if(s>.004)l.push([s,n])});l.sort((a,b)=>b[0]-a[0]);most=max(most,l.length);l.slice(0,12).forEach(([,n],k)=>d[(j*GW+i)*12+k]=n)}
 if(testing)console.info('most lamps on one square',most);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8UI,GW*3,GH,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,d);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);return t})();
const noiseTex=(()=>{const d=new Uint8Array(65536);let s=77;for(let i=0;i<65536;i++){s=s*16807%2147483647;d[i]=s/2147483647*256}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,d);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);return t})();
function bakeLamps(){const w=1024,hh=1840,o=target(w,hh);lmap=o.t;const d=new Float32Array(OCC.length*8);OCC.forEach((b,i)=>{d.set(b.slice(0,4),i*8);d[i*8+4]=b[4];d[i*8+5]=b[5]});const t=gl.createTexture();bindTex(0,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,OCC.length*2,1,0,gl.RGBA,gl.FLOAT,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,w,hh);gl.disable(gl.DEPTH_TEST);const p=bakePr;gl.useProgram(p.p);gl.uniform1i(p.u.occ,0);gl.uniform1i(p.u.nocc,OCC.length);gl.uniform4fv(p.u.L,Lu);gl.uniform4fv(p.u.LB,LBu);gl.uniform4fv(p.u.SP,new Float32Array(SPILL.flat()));gl.uniform3fv(p.u.LC,LCu);gl.bindVertexArray(quadVao);
 // in strips, so no single draw holds the graphics card for long
 const P=globalThis.S13PRE;if(!(P&&P.on&&!P.woken&&P.soft)){gl.enable(gl.SCISSOR_TEST);for(let y=0;y<hh;y+=92)for(let x=0;x<w;x+=256){gl.scissor(x,y,256,92);gl.drawArrays(gl.TRIANGLES,0,6);gl.flush()}gl.disable(gl.SCISSOR_TEST);gl.deleteTexture(t);baked=1;return}
 // hitch (24 Dec): opened ahead (../systems/preload13.js), the same strips with the graphics process let go between them (it is shared with the scene being played): each waits until the last is drawn
 const done=()=>P.idle(gl);
 return (async()=>{for(let y=0;y<hh;y+=92)for(let x=0;x<w;x+=256){await done();gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,w,hh);gl.disable(gl.DEPTH_TEST);gl.useProgram(p.p);gl.bindVertexArray(quadVao);bindTex(0,t);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,256,92);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.SCISSOR_TEST)}
  await done();gl.deleteTexture(t);baked=1})()}

/*#game.js*/
