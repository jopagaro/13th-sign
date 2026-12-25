'use strict';
// The 13th Sign: the opening, one continuous walk. This file is the stage the scenes stand on. Each scene page's own code (classroom, hall, room, courtyard) runs here
// inside a function of its own (SCENES.<name>, made by build.py) and is handed a few stand-ins: its own small document for the words on the screen, key events only while
// it has the player, and one WebGL context, one model of Eli and one picture atlas that all of them share.
const cv=document.getElementById('scene'),stage=document.getElementById('stage');
const GL=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4, and was shut down at 8)
{const e=GL&&GL.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
if(window.LOOK)LOOK.init(GL,cv);                   // look test only (look= in the address); see look.js
const SHARED={bin:null,anim:null,info:null,img:null,atlas:null,vao:null};
const scenes={};let active=null;                    // the scene that has the player
const doorways=[];                                  // see doorway() below
// the scenes talk to the mission layer as they do on their own pages, but only the director starts it and moves it on
const sign13For=env=>{const S=window.Sign13;return S&&Object.create(S,{boot:{value:()=>S},goal:{value:()=>director.goal(env)}})};
const PI2=Math.PI*2,wrap=a=>{a%=PI2;return a>Math.PI?a-PI2:a<-Math.PI?a+PI2:a};
function makeScene(name,data,extra={}){
 const host=document.createElement('div');host.className='hudhost';stage.append(host);const root=host.attachShadow({mode:'open'});root.innerHTML=SCENE_HTML[name];
 const env={name,host,root,over:false,hero:1,open:[],data,
  on:()=>active===env,
  heroImage:()=>SHARED.img,
  heroAtlas(make){return SHARED.atlas||(SHARED.atlas=make())},
  heroVao(make){return SHARED.vao||(SHARED.vao=make())},
  clear(gl){return env.over?gl.DEPTH_BUFFER_BIT:gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT},
  // Eli is drawn solid, or part way faded over the picture of him the scene behind has already drawn (as he passes through a doorway)
  drawHero(gl,count,a=env.hero,draw){const go=draw||(()=>gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0));if(a>=.999){go();return}
   gl.colorMask(false,false,false,false);go();gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendColor(0,0,0,a);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);const f=gl.getParameter(gl.DEPTH_FUNC);gl.depthFunc(gl.LEQUAL);go();gl.depthFunc(f);gl.disable(gl.BLEND)},
  inC(x,y,z){for(const d of env.open){if(d.shut)continue;const [s,t]=d.local(env,x,y),r=d.half-.1;if(s>-1&&s<1&&Math.abs(t)>r-.12)continue;const q=env===d.a.env?d.a:d.b,np=d.noPeek===env;if(Math.abs(t)<r&&z-(q.z||0)<d.top-.04&&s>-.8&&s<(np?-.05:.8))return true;if(s>.3&&!np){const o=d.other(env),[X,Y,Z]=d.map(env,[x,y,z]);if(o.scene.inC0(X,Y,Z))return true}}return false},
  // the swinging leaves this scene shows
  leaves:[],drawLeaves(){const e=env.eye;for(const l of env.leaves)if(!(e&&l.turned!==undefined&&l.a>.01&&l.a<.99&&Math.hypot(e[0]-l.hinge[0],e[1]-l.hinge[1])<1.15))l.draw()},
  behind:false,rect:null,
  hour:22.63,mate:1,sit:false,sharp:1,lampK:()=>1,stairs(){},open207(){},is207:()=>false,tail(){},sitting(){},
  clip(gl,on){if(!env.rect)return;if(on){gl.enable(gl.SCISSOR_TEST);const r=env.rect;gl.scissor(r[0]*on|0,r[1]*on|0,Math.ceil(r[2]*on)+1,Math.ceil(r[3]*on)+1)}else gl.disable(gl.SCISSOR_TEST)}};
 const fakeDoc={getElementById:id=>id==='scene'?cv:root.getElementById(id),createElement:t=>document.createElement(t),get pointerLockElement(){return document.pointerLockElement},get body(){return document.body},get documentElement(){return document.documentElement}};
 const fakeWin={DATA:data,location,get Sign13(){return env.S13===undefined?(env.S13=sign13For(env)):env.S13},get Sound13(){return window.Sound13},get EnterCar(){return window.EnterCar},ready:false,...extra};
 // key and mouse movement go to the scene that has him; letting go of a key goes to all of them
 env.ears=[];const listen=(type,f)=>{const g=e=>{if(type==='keydown'||type==='pointermove')if(active!==env||env.deaf)return;f(e)};env.ears.push([type,g]);window.addEventListener(type,g)};
 env.fakeWin=fakeWin;env.listen=listen;env.fakeDoc=fakeDoc;scenes[name]=env;host.style.opacity=0;return env}
const MADE=['Texture','Buffer','VertexArray','Program','Framebuffer','Renderbuffer'];
async function startScene(env){const t=performance.now(),P=WebGL2RenderingContext.prototype,gl=GL;env.made=[];let quiet=0;for(const k of MADE)gl['create'+k]=function(){const o=P['create'+k].call(gl);if(!quiet)env.made.push([k,o]);return o};
 const hv=env.heroVao,ha=env.heroAtlas;env.quiet=f=>{quiet++;try{return f()}finally{quiet--}};env.heroVao=f=>env.quiet(()=>hv(f));env.heroAtlas=f=>env.quiet(()=>ha(f));if(window.People)People.hooks(env);
 try{env.scene=SCENES[env.name](env,env.fakeWin,env.fakeDoc,env.listen,()=>0,env.fakeWin.WRITING,env.fakeWin.Sign13);await env.booting}finally{for(const k of MADE)delete gl['create'+k]}
 // the scene keeps nothing it only needed for building
 for(const k of ['bin','anim','atlas','props','women','eli','school','teachers','cars','car','damask'])if(env.data[k])env.data[k]=null;env.ms=performance.now()-t;return env.scene}
// he will not come back here: give the graphics card its memory back
function freeScene(env){if(!env||env.gone)return;if(window.People)People.release(env);env.gone=true;for(const [t,g] of env.ears)window.removeEventListener(t,g);for(const l of env.leaves){GL.deleteBuffer(l.buf);GL.deleteVertexArray(l.vao)}for(const [k,o] of env.made)GL['delete'+k](o);env.made=null;env.scene=null;env.data=null;env.fakeWin.DATA=null;env.tail=env.sitting=env.stairs=env.lampK=env.open207=env.is207=env.story=null;env.host.remove();delete scenes[env.name];for(let i=doorways.length;i--;)if(doorways[i].a.env===env||doorways[i].b.env===env)doorways.splice(i,1)}

// ---------- a doorway: the same opening as two scenes see it ----------
// a and b: {env, x, y, z, h}: the middle of the opening on the floor, and the heading of someone walking from a into b. s is the distance past the opening (towards the
// other side), t the distance to the right of its middle.
function doorway(name,a,b,{half=.46,top=2.1}={}){const sides=new Map([[a.env,a],[b.env,b]]);
 const d={name,a,b,half,top,isOpen:false,
  other:env=>env===a.env?b.env:a.env,
  local(env,x,y){const q=sides.get(env),h=env===a.env?q.h:q.h+Math.PI,dx=x-q.x,dy=y-q.y;return [dx*Math.sin(h)+dy*Math.cos(h),dx*Math.cos(h)-dy*Math.sin(h)]},
  turn:env=>env===a.env?b.h-a.h:a.h-b.h,                // what to add to a heading when it is carried across
  map(env,p){const q=sides.get(env),o=sides.get(d.other(env)),k=d.turn(env),c=Math.cos(k),s=Math.sin(k),dx=p[0]-q.x,dy=p[1]-q.y;return [o.x+dx*c+dy*s,o.y-dx*s+dy*c,p[2]-(q.z||0)+(o.z||0)]},
  strip(env){const q=sides.get(env),r=half-.24,h=env===a.env?q.h:q.h+Math.PI,P=(s,t)=>[q.x+s*Math.sin(h)+t*Math.cos(h),q.y+s*Math.cos(h)-t*Math.sin(h)],A=P(-(d.reach||.8),-r),B=P(.5,r);return [Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])]},
  // open: drawn through (e.open) at once; walkable (the strip in AREAS) only once a swinging leaf is far enough open, so he never walks into a leaf still on its way (fix-clipping)
  set(on){if(on===d.isOpen)return;d.isOpen=on;d.shut=false;for(const e of [a.env,b.env]){if(on)e.open.push(d);else e.open.splice(e.open.indexOf(d),1)}d.walk(on&&(!d.door||d.door.a>=d.door.walk))},
  walk(on){if(on===!!d.walking)return;d.walking=on;for(const e of [a.env,b.env]){if(!e.scene)continue;if(on){d['r'+e.name]=d.strip(e);e.scene.AREAS.push(d['r'+e.name])}else{const A=e.scene.AREAS,i=A.indexOf(d['r'+e.name]);if(i>=0)A.splice(i,1)}}}};
 doorways.push(d);return d}
// hand him over: same place, speed, turn, step of the walk, camera
const CARRY=['z','v','roll','pit','ph','idle','ci','crouch','cr','tr','st'];
function shadowOf(d,from){const to=d.other(from),p=from.scene.player,q=to.scene.player,k=d.turn(from),[x,y,z]=d.map(from,[p.x,p.y,p.z]),c=Math.cos(k),s=Math.sin(k);
 q.x=x;q.y=y;q.h=p.h+k;q.hp=(p.hp??p.h)+k;q.vx=p.vx*c+p.vy*s;q.vy=-p.vx*s+p.vy*c;for(const n of CARRY)if(p[n]!==undefined)q[n]=p[n];q.z=z;for(let i=0;i<3;i++)q.w[i]=p.w[i]}
// the words on the screen are the scene's he is in, never two at once: the last scene's go in a sixth of a second, and only then do the new ones come
function hudTo(from,to){for(const n in scenes){const h=scenes[n].host.style;if(scenes[n]===to)continue;h.transition='opacity .16s';h.opacity=0}const h=to.host.style;h.transition='opacity .35s .16s';h.opacity=1}
function cross(d,from){if(window.People)People.cross(d,from);const to=d.other(from),A=from.scene,B=to.scene;shadowOf(d,from);const was=eyeOf(from);const C=A.cam,[cx,cy,cz]=d.map(from,[C.camX,C.camY,C.camZ??A.player.z]);
 B.cam={camX:cx,camY:cy,camZ:cz,camYaw:C.camYaw+d.turn(from),camPitch:C.camPitch,camD:C.camD,fovK:C.fovK,camDrop:C.camDrop||0,since:C.since};
 for(const k in A.keys){B.keys[k]=A.keys[k]}for(const k in A.keys)A.keys[k]=0;B.dragging=A.dragging;A.dragging=false;active=to;if(d.noPeek===to)drift=null;else{const E=d.map(from,was.eye),T=d.map(from,was.at),n=camOf(to);drift={k:1,e:E.map((v,i)=>v-n.eye[i]),a:T.map((v,i)=>v-n.at[i]),f:was.fov-n.fov}}hudTo(from,to);A.left&&A.left(d);B.arrived&&B.arrived(d);director.crossed(d,from,to)}

// ---------- doors that swing ----------
// verts: the leaf as the scene's own triangles (9 numbers each: place, normal, uv, material), drawn shut. hinge: x, y. open: the angle (radians, signed) it swings to.
class Leaf{constructor(gl,verts,hinge,open){Object.assign(this,{gl,hinge,open,a:0,to:0,v:new Float32Array(verts),n:verts.length/9});this.o=new Float32Array(this.v);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.o,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);this.turned=0}
 draw(){const gl=this.gl;if(this.turned!==this.a){this.turned=this.a;const c=Math.cos(this.a*this.open),s=Math.sin(this.a*this.open),[hx,hy]=this.hinge,v=this.v,o=this.o;for(let i=0;i<v.length;i+=9){const x=v[i]-hx,y=v[i+1]-hy;o[i]=hx+x*c-y*s;o[i+1]=hy+x*s+y*c;o[i+3]=v[i+3]*c-v[i+4]*s;o[i+4]=v[i+3]*s+v[i+4]*c}gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,o)}
  gl.bindVertexArray(this.vao);gl.drawArrays(gl.TRIANGLES,0,this.n)}}
// one door, two leaves (one drawn by each scene), one angle
// walk: how far open (0..1 of the swing's time) before the doorway may be walked through. Each leaf, once it stands open (past .6), is solid where it stands: its open
// footprint, grown by a shoulder, goes into its own scene's BOXES (fix-clipping: the leaf of Room 207 and the front doors swung through Eli).
const envOfLeaf=l=>Object.values(scenes).find(e=>e&&e.leaves&&e.leaves.includes(l));
function leafBox(l,grow=.2){const c=Math.cos(l.open),s=Math.sin(l.open),[hx,hy]=l.hinge,v=l.v;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,z0=1e9;
 for(let i=0;i<v.length;i+=9){const x=v[i]-hx,y=v[i+1]-hy,X=hx+x*c-y*s,Y=hy+x*s+y*c;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);z0=Math.min(z0,v[i+2])}
 return [x0-grow,y0-grow,x1+grow,y1+grow,z0]}
function door(d,la,lb,{time=.75,walk=.5}={}){const D={d,la,lb,a:0,to:0,t:0,walk,boxes:null,
  swing(to){if(D.to===to)return;D.to=to;if(to)d.set(true)},
  step(dt){if(D.a!==D.to){const dir=Math.sign(D.to-D.a);D.a=Math.max(0,Math.min(1,D.a+dir*dt/time));const k=D.a*D.a*(3-2*D.a);la.a=lb.a=k;if(D.a===0&&D.to===0)d.set(false)}
   if(d.isOpen&&D.to&&D.a>=D.walk)d.walk(true);D.solid(D.a>.6)},
  solid(on){if(on===!!D.boxes)return;if(on){D.boxes=[];for(const l of new Set([la,lb])){const e=envOfLeaf(l),B=e&&e.scene&&e.scene.BOXES;if(!B||!l.v||!l.v.length)continue;const b=leafBox(l);B.push(b);D.boxes.push([B,b])}}
   else{for(const [B,b] of D.boxes){const i=B.indexOf(b);if(i>=0)B.splice(i,1)}D.boxes=null}}};d.door=D;return D}

// ---------- the picture ----------
// When a doorway is open and the camera can see it, the scene beyond is drawn first, only inside the opening's rectangle; then the scene the camera is in is drawn over it,
// and shows it wherever it has nothing of its own: through the open doorway.
function rectOf(d,env,c,asp){const q=env===d.a.env?d.a:d.b,e=c.eye,f=[c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]],l=Math.hypot(...f);for(let i=0;i<3;i++)f[i]/=l;const r=[f[1],-f[0],0],rl=Math.hypot(r[0],r[1]);r[0]/=rl;r[1]/=rl;const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],T=1/Math.tan(c.fov/2);
 let x0=1,x1=-1,y0=1,y1=-1,near=false,all=true;const h=q.h;for(const s of [-.3,.3])for(const t of [-d.half,d.half])for(const z of [0,d.top]){const p=[q.x+s*Math.sin(h)+t*Math.cos(h)-e[0],q.y+s*Math.cos(h)-t*Math.sin(h)-e[1],(q.z||0)+z-e[2]],w=p[0]*f[0]+p[1]*f[1]+p[2]*f[2];if(w<.2){near=true;continue}all=false;const X=(p[0]*r[0]+p[1]*r[1])*T/asp/w,Y=(p[0]*u[0]+p[1]*u[1]+p[2]*u[2])*T/w;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 {const h_=q.h,dx=e[0]-q.x,dy=e[1]-q.y;if(near&&Math.abs(dx*Math.sin(h_)+dy*Math.cos(h_))<.5&&Math.abs(dx*Math.cos(h_)-dy*Math.sin(h_))<d.half+.3)return [-1,-1,1,1]}   // the eye is in the opening itself
 if(all)return null;if(near)return [-1,-1,1,1];x0=Math.max(x0,-1);y0=Math.max(y0,-1);x1=Math.min(x1,1);y1=Math.min(y1,1);return x1>x0&&y1>y0?[x0,y0,x1,y1]:null}
const smooth=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
// full sharpness up to about 4 million points, or as much as this machine drew in time when it was tried behind the loading card (measure()). If frames come late all the same the
// picture is drawn a little smaller, and after a good while without a late one it tries a step back up. A change of size takes a tenth of a second, so it waits until he stands still
const MAXPX=4.2e6;let quality=1,best=1,late=0,good=0,patience=420,tried=0;
function pace(raw){if(raw>.2)return;const y=active.name==='yard',q=y?active.sharp:quality,set=v=>{if(y)active.sharp=v;else quality=v},p=active.scene.player,quiet=p.v<.05&&!active.open.length&&!active.sit;tried++;
 if(raw>1/48){late++;good=0}else{late=Math.max(0,late-.34);good++}
 if(late>24&&(quiet||late>150)){late=-30;if(q>.5)set(q*.87);if(tried<300)patience*=3;good=0}
 else if(good>patience&&q<(y?1:best)-.01&&quiet){good=0;tried=0;set(Math.min(y?1:best,q/.87))}}
// the costliest views drawn a few times at full size, each waited for; a frame may take 12 ms of the 16.7
function measure(views){const was=active,p=new Uint8Array(4);let ms=0;quality=1;size();for(const [n,c] of views){const e=scenes[n];if(!e)continue;active=e;let m=1e9;for(let i=0;i<6;i++){const t=performance.now();e.scene.drawWith(c);if(window.LOOK)LOOK.end();GL.readPixels(0,0,1,1,GL.RGBA,GL.UNSIGNED_BYTE,p);if(i)m=Math.min(m,performance.now()-t)}ms=Math.max(ms,m)}active=was;quality=best=Math.max(.6,Math.min(1,Math.sqrt(11.5/ms)));size();return ms}
function size(){const r=Math.min(devicePixelRatio||1,window.MAXDPR||2),k=quality*Math.min(1,Math.sqrt(MAXPX/(cv.clientWidth*cv.clientHeight*r*r))),w=cv.clientWidth*r*k|0,h=cv.clientHeight*r*k|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
const stat={two:0};
// the two scenes hold the camera a few centimetres apart: the difference is carried over at a doorway and let go over half a second
let drift=null;const CUT=env=>env.name==='yard';
// under a lintel it keeps below it
const under=(env,c)=>{for(const d of env.open){const [s,t]=d.local(env,c.eye[0],c.eye[1]),q=env===d.a.env?d.a:d.b;if(Math.abs(t)<d.half+.5){const lid=(q.z||0)+d.top-.2+3*smooth(.55,1.5,Math.abs(s)),over=c.eye[2]-lid;if(over>0)return {eye:[c.eye[0],c.eye[1],lid],at:[c.at[0],c.at[1],c.at[2]-over*.5],fov:c.fov}}}return c};
// where there is no room behind him the view widens instead, so he never fills the picture
const camOf=env=>{const c=env.scene.camera();if(env.scene.free)return c;const n=under(env,c),p=env.scene.player,k=smooth(2.1,.9,Math.hypot(n.eye[0]-p.x,n.eye[1]-p.y));return k?{eye:n.eye,at:n.at,fov:n.fov+.3*k}:n};
// a doorway with noPeek = a scene: from inside that scene the camera never looks back out through it (it stays this side of the door, and is not slid across it):
// North Hall's green door and Whitcombe's back door (backstair/join.js), where the building outside is only a shell
function eyeOf(env){const c=camOf(env);if(!drift||env.scene.free)return c;const k=drift.k*drift.k*(3-2*drift.k);return {eye:c.eye.map((v,i)=>v+drift.e[i]*k),at:c.at.map((v,i)=>v+drift.a[i]*k),fov:c.fov+drift.f*k}}
// a scene he is about to see is drawn a few times beforehand into a corner that is painted over at once, so its first real picture is not a slow one
function picture(gl){gl.bindFramebuffer(gl.FRAMEBUFFER,null);size();active.eye=null;for(const n in scenes){const y=scenes[n];if(y.pre>0&&y!==active){y.pre--;y.over=false;y.hero=0;gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,8,8);y.rect=[0,0,8,8];y.scene.drawWith(y.look||null);y.rect=null;gl.disable(gl.SCISSOR_TEST);y.hero=1;break}}
 const c=eyeOf(active),d=active.open[0];stat.two=0;
 if(d){const o=d.other(active),[s]=d.local(active,c.eye[0],c.eye[1]),C2={eye:d.map(active,c.eye),at:d.map(active,c.at),fov:c.fov},inOther=s>(d.lean||0),front=inOther?o:active,back=inOther?active:o,cf=inOther?C2:c,cb=inOther?c:C2;
  shadowOf(d,active);const r=CUT(front)&&!front.home&&!front.schoolDay?null:rectOf(d,front,cf,cv.width/cv.height),[ps]=d.local(front,front.scene.player.x,front.scene.player.y);      // ps: how far he is past the opening, seen from the camera's side
  if(r){stat.two=1;const X=v=>Math.max(0,Math.floor((v*.5+.5)*cv.width)),Y=v=>Math.max(0,Math.floor((v*.5+.5)*cv.height)),R=[X(r[0]),Y(r[1]),X(r[2])-X(r[0])+2,Y(r[3])-Y(r[1])+2];
   back.over=false;back.hero=ps>-.7?1:0;
   if(CUT(back)){back.behind=true;back.rect=R;back.scene.drawWith(cb);back.behind=false;back.rect=null}else{gl.enable(gl.SCISSOR_TEST);gl.scissor(...R);back.scene.drawWith(cb);gl.disable(gl.SCISSOR_TEST)}front.over=true}else front.over=false;
  front.hero=r?1-smooth(0,.8,ps):1;front.eye=cf.eye;front.scene.drawWith(cf);front.eye=null;front.over=false;front.hero=back.hero=1}
 else{active.over=false;active.hero=1;active.scene.drawWith(c)}}
// one step of the world: the scene that has him moves; a scene seen through an open door goes on living; then see if he has passed through a doorway
// change something about where the camera may be: it travels to its new place in a third of a second
function glide(f){const env=active;if(env.scene.free){f();return}const a=eyeOf(env);f();const n=camOf(env);if(Math.hypot(a.eye[0]-n.eye[0],a.eye[1]-n.eye[1],a.eye[2]-n.eye[2])>.05)drift={k:1,s:.45,e:a.eye.map((v,i)=>v-n.eye[i]),a:a.at.map((v,i)=>v-n.at[i]),f:a.fov-n.fov}}
function step(dt){if(drift&&(drift.k-=dt/(drift.s||.55))<=0)drift=null;
 const A0=active,near=A0.open.length&&!A0.scene.free&&!$S.dialogue.active,e0=near&&eyeOf(A0);if(window.People&&People.tick)People.tick(dt);A0.scene.update(dt);
 // if the edge of a doorway makes the camera jump, it travels there in a third of a second instead
 if(near&&active===A0&&!A0.scene.free&&!A0.open.some(d=>d.noPeek===A0)){const e1=eyeOf(A0),n=camOf(A0);if(Math.hypot(e1.eye[0]-e0.eye[0],e1.eye[1]-e0.eye[1],e1.eye[2]-e0.eye[2])>.35)drift={k:1,s:.36,e:e0.eye.map((v,i)=>v-n.eye[i]),a:e0.at.map((v,i)=>v-n.at[i]),f:e0.fov-n.fov}}
 for(const d of doorways)if(d.door)d.door.step(dt);
 for(const d of active.open){const o=d.other(active);o.scene.tick(dt);const p=active.scene.player,[s,t]=d.local(active,p.x,p.y);if(s>.12&&Math.abs(t)<d.half+.3){cross(d,active);break}
  // an open doorway is narrow: heading for it, he is eased to its middle instead of catching on the frame
  const q0=active===d.a.env?d.a:d.b,h0=active===d.a.env?q0.h:q0.h+Math.PI;if(s>-1.1&&s<.12&&Math.abs(t)<.85&&p.vx*Math.sin(h0)+p.vy*Math.cos(h0)>.25){const want=Math.max(0,Math.abs(t)-.05)*Math.min(1,3.2*p.v*dt),m=-Math.sign(t)*want;p.x+=Math.cos(h0)*m;p.y-=Math.sin(h0)*m}
  // walking through, the camera swings in line behind him unless the player is turning it himself
  const C=active.scene.cam;if(Math.abs(s)<1.3&&Math.abs(t)<.7&&p.v>.4&&C.since>.5){const q=active===d.a.env?d.a.h:d.b.h+Math.PI,dir=Math.cos(p.h-q)>0?q:q+Math.PI;if(Math.cos(p.h-q)>.5||Math.cos(p.h-q)<-.5)active.scene.cam={camYaw:C.camYaw+wrap(dir-C.camYaw)*(1-Math.exp(-2.6*dt))}}}
 director.step(dt);if(window.People)People.step(dt)}
// Draw every scene once in each of the ways it will be drawn (alone, behind, over another, Eli solid and part faded), so no program is first used in the middle of a step
function warm(envs){const gl=GL,was=active;gl.bindFramebuffer(gl.FRAMEBUFFER,null);cv.width=256;cv.height=144;for(const e of envs){active=e;for(const [over,hero] of [[false,1],[true,.5],[true,1]]){e.over=over;e.hero=hero;e.scene.drawWith(null)}e.over=false;e.hero=1}active=was;const p=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)}
// hitch (24 Dec): a page opened ahead (../systems/preload13.js) builds under the scene being played, which shares the graphics process with it. There warm() and
// measure() do the same draws one at a time, each waiting until the graphics process has finished the last, so the played scene gets its frames in between
const AHEAD=()=>!!(window.S13PRE&&S13PRE.on&&!S13PRE.woken&&S13PRE.soft);const preMark=n=>{if(AHEAD()&&S13PRE.marks)S13PRE.marks[n]=Date.now()};
const settle=()=>S13PRE.idle(GL);   // ../systems/preload13.js
async function warmSoft(envs){const gl=GL,was=active,p=new Uint8Array(4);let k_=warmSoft.n=(warmSoft.n||0)+10;for(const e of envs)for(const [over,hero] of [[false,1],[true,.5],[true,1]]){await settle();preMark('w'+(k_++)+e.name);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(cv.width!==256||cv.height!==144){cv.width=256;cv.height=144}active=e;e.over=over;e.hero=hero;e.scene.drawWith(null);e.over=false;e.hero=1;active=was}
 await settle();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)}
async function measureSoft(views){const was=active,p=new Uint8Array(4);let ms=0;for(const [n,c] of views){const e=scenes[n];if(!e)continue;let m=1e9;for(let i=0;i<6;i++){await settle();quality=1;size();active=e;const t=performance.now();e.scene.drawWith(c);if(window.LOOK)LOOK.end();GL.readPixels(0,0,1,1,GL.RGBA,GL.UNSIGNED_BYTE,p);if(i)m=Math.min(m,performance.now()-t);active=was}ms=Math.max(ms,m)}active=was;quality=best=Math.max(.6,Math.min(1,Math.sqrt(11.5/ms)));size();return ms}
let last=0;function loop(t){const raw=(t-last)/1000||0,dt=Math.min(.05,raw);last=t;if(active){pace(raw);step(dt);picture(GL);if(window.LOOK)LOOK.end()}requestAnimationFrame(loop)}
