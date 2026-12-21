'use strict';
// The 13th Sign: the stage that two scenes stand on when they share a door. Method: README.md. Each scene's own code runs inside a function of its own (SCENES.<name>, made
// by adapt.py) and is handed a few stand-ins: its own small document for the words on the screen, key events only while it has the player, one WebGL context and one set of people.
const cv=document.getElementById('scene'),stage=document.getElementById('stage');
const GL=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4, and was shut down at 8)
{const e=GL&&GL.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
const SHARED={crowd:null,eli:null};
const scenes={},doorways=[],stat={two:0};let active=null;          // active: the scene that has the player
const PI2=Math.PI*2,wrap=a=>{a%=PI2;return a>Math.PI?a-PI2:a<-Math.PI?a+PI2:a},smooth=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};

// ---------- people at the door ----------
// Within about a metre of an open doorway both scenes light people with these lines, worked out in the doorway's own measure (s metres past it, t to the right, z over its
// floor), so that a man half way through is one man. DP: direction from the first scene into the second, its offset, how far open. DS: side, floor, which half to leave out.
const DOORLIGHT=`uniform vec4 DP,DS;uniform vec3 DC,DW;
vec3 doorlight(vec3 c,vec3 b,vec3 w,vec3 N,vec3 V){if(DP.w<=0.)return c;float s=dot(w.xy,DP.xy)-DP.z;if(s*DS.z>.004)discard;float g=DP.w*smoothstep(1.25,.12,abs(s));if(g<=0.)return c;
 vec2 r=vec2(DP.y,-DP.x);vec3 p=vec3(s,dot(w.xy,r)-DS.x,w.z-DS.y),n=vec3(dot(N.xy,DP.xy),dot(N.xy,r),N.z),v=vec3(dot(V.xy,DP.xy),dot(V.xy,r),V.z),d=vec3(.05,.058,.10);
 vec3 l=vec3(1.9,.35,2.15)-p;float q=dot(l,l);l*=inversesqrt(q);float k=1./(1.+q*.42);d+=DC*k*max(dot(n,l)*.8+.2,0.);vec3 e=DC*k*.10*pow(max(dot(n,normalize(l+v)),0.),18.);
 l=vec3(-1.9,-.5,3.)-p;q=dot(l,l);l*=inversesqrt(q);k=1./(1.+q*.42);d+=DW*k*max(dot(n,l)*.8+.2,0.);e+=DW*k*.06*pow(max(dot(n,normalize(l+v)),0.),18.);
 return mix(c,b*d+e+(b*.5+.02)*DC*.35*pow(1.-max(dot(n,v),0.),3.),g);}`;

function makeScene(name,data,hooks={}){
 const host=document.createElement('div');host.className='hudhost';stage.append(host);const root=host.attachShadow({mode:'open'});root.innerHTML=SCENE_HTML[name];host.style.opacity=0;
 const env={name,host,root,over:false,behind:false,rect:null,open:[],leaves:[],gap:new Float32Array(4),on:()=>active===env,clear:()=>true,press(){},out(){},finish(){},talking:()=>false,light:()=>null,props:{},
  crowd:make=>SHARED.crowd||(SHARED.crowd=make()),
  // the scene behind an open door is drawn only inside the opening's rectangle (k: the size of the picture it is drawn into, 1 or .5; 0 ends it)
  clip(gl,k){if(!env.rect)return;if(k){const r=env.rect;gl.enable(gl.SCISSOR_TEST);gl.scissor(r[0]*k-2|0,r[1]*k-2|0,Math.ceil(r[2]*k)+5,Math.ceil(r[3]*k)+5)}else gl.disable(gl.SCISSOR_TEST)},
  // start of the real picture: cleared, or (the scene in front of an open door) laid over what the scene behind has drawn. Then the opening is filled, for depth only: nothing
  // of this scene shows beyond it
  begin(gl,vp){if(env.over){gl.clear(gl.DEPTH_BUFFER_BIT);plug(env.over,env,vp)}else{env.clip(gl,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}},
  doorUniforms(gl,u,mirrored){const d=env.open[0],c=env.behind&&!mirrored?(d&&env===d.a.env?1:-1):0;if(!d){gl.uniform4f(u.DP,0,0,0,0);return}const q=env===d.a.env?d.a:d.b,nx=Math.sin(q.h),ny=Math.cos(q.h);
   gl.uniform4f(u.DP,nx,ny,q.x*nx+q.y*ny,Math.max(.001,smooth(0,.4,d.door?d.door.a:1)));gl.uniform4f(u.DS,q.x*ny-q.y*nx,q.z||0,c,0);gl.uniform3fv(u.DC,d.light[0]);gl.uniform3fv(u.DW,d.light[1])},
  // the camera may look back through an open door
  inC(x,y,z){for(const d of env.open){if(d.shut)continue;const [s,t]=d.local(env,x,y),r=d.half-.1,o=d.other(env),q=env===d.a.env?d.a:d.b;if(s>-.8&&s<.8&&Math.abs(t)<r&&z-(q.z||0)<d.top-.08)return true;if(s>.3){const [X,Y,Z]=d.map(env,[x,y,z]);if(o.clear(X,Y,Z)&&o.scene.inC0(X,Y,Z))return true}}return false},
  // seen through the door, people the opening does not show are not drawn
  hides(k,cam){if(!env.behind)return false;const d=env.open[0],[s,t]=d.local(env,cam[0],cam[1]),[s2,t2]=d.local(env,k.x,k.y);if(s<=0||s2>-.3)return false;return Math.abs(t+(t2-t)*s/(s-s2))>d.half+.45},
  drawLeaves(mirrored){for(const l of env.leaves)l.paint(env,mirrored);if(mirrored&&env.glow&&env.open.length)env.glow.draw();env.drawProps(0)},
  drawProps(clear){for(const n in env.props){const q=env.props[n];if(q.on&&!!q.clear===!!clear)q.draw()}},
  reach(pose,c){if(hand.k>0)armTo(pose,c,env)},
  // Eli: his body as motion.js has it this frame (ELI in night.js), with his hand on the door
  eliPose(pose,c){ELI.pose(pose);if(hand.k>0)armTo(pose,c,env)},...hooks};
 const doc={getElementById:id=>id==='scene'?cv:root.getElementById(id),createElement:t=>document.createElement(t),get pointerLockElement(){return document.pointerLockElement},exitPointerLock(){document.exitPointerLock()}};
 const win={DATA:data,location,get Sign13(){return window.Sign13},get Sound13(){return window.Sound13},get EnterCar(){return window.EnterCar}};
 const listen=(type,f)=>window.addEventListener(type,e=>{if((type==='keydown'||type==='pointermove')&&active!==env)return;f(e)});
 env.start=async()=>{const t=performance.now();env.scene=SCENES[name](env,win,doc,listen,()=>0);await env.booting;env.ms=performance.now()-t;win.DATA=null;return env.scene};scenes[name]=env;return env}

// ---------- a doorway: one opening as two scenes see it ----------
// a and b: {env, x, y, z, h}: the middle of the opening on the floor, and the heading of someone walking from a into b. For each scene s is the distance past the opening
// (towards the other scene) and t the distance to the right of its middle. sink: how far behind the opening a scene may still show its own things (its copy of the shut leaf).
function doorway(name,a,b,{half=.5,top=2.1,light=[[.3,.6,2],[1.2,1,.8]]}={}){const sides=new Map([[a.env,a],[b.env,b]]),dir=env=>env===a.env?a.h:b.h+Math.PI;
 const d={name,a,b,half,top,light,isOpen:false,other:env=>env===a.env?b.env:a.env,turn:env=>env===a.env?b.h-a.h:a.h-b.h,
  local(env,x,y){const q=sides.get(env),h=dir(env),dx=x-q.x,dy=y-q.y;return [dx*Math.sin(h)+dy*Math.cos(h),dx*Math.cos(h)-dy*Math.sin(h)]},
  at(env,s,t,z=0){const q=sides.get(env),h=dir(env);return [q.x+s*Math.sin(h)+t*Math.cos(h),q.y+s*Math.cos(h)-t*Math.sin(h),(q.z||0)+z]},
  map(env,p){const q=sides.get(env),o=sides.get(d.other(env)),k=d.turn(env),c=Math.cos(k),s=Math.sin(k),dx=p[0]-q.x,dy=p[1]-q.y;return [o.x+dx*c+dy*s,o.y-dx*s+dy*c,p[2]-(q.z||0)+(o.z||0)]},
  strip(env){const A=d.at(env,-(d.reach||.95),-(half-.22)),B=d.at(env,.5,half-.22);return [Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])]},
  set(on){if(on===d.isOpen)return;d.isOpen=on;d.shut=false;for(const e of [a.env,b.env]){if(on){d['r'+e.name]=d.strip(e);e.scene.AREAS.push(d['r'+e.name]);e.open.push(d)}else{const A=e.scene.AREAS,i=A.indexOf(d['r'+e.name]);if(i>=0)A.splice(i,1);e.open.splice(e.open.indexOf(d),1)}}}};
 doorways.push(d);return d}
// the opening as depth: its face, and a box behind it for when the camera is so close that the face is cut off
let plugPr=null,plugVao,plugBuf;
function plug(d,env,vp){const gl=GL;if(!plugPr){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);return o};plugPr=gl.createProgram();gl.attachShader(plugPr,sh(gl.VERTEX_SHADER,'layout(location=0) in vec3 a;uniform mat4 vp;void main(){gl_Position=vp*vec4(a,1.);}'));gl.attachShader(plugPr,sh(gl.FRAGMENT_SHADER,'out vec4 f;void main(){f=vec4(0.);}'));gl.linkProgram(plugPr);plugPr.vp=gl.getUniformLocation(plugPr,'vp');
  plugVao=gl.createVertexArray();gl.bindVertexArray(plugVao);plugBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,plugBuf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}
 const s0=d.sink&&d.sink[env.name]||0,h=d.half,T=d.top,V=[],P=(s,t,z)=>d.at(env,s,t,z),Q=(a,b,c,e)=>{for(const p of [a,b,c,a,c,e])V.push(...p)},s1=s0+.7;
 Q(P(s0,-h,0),P(s0,h,0),P(s0,h,T),P(s0,-h,T));Q(P(s1,-h,0),P(s1,h,0),P(s1,h,T),P(s1,-h,T));for(const t of [-h,h])Q(P(s0,t,0),P(s1,t,0),P(s1,t,T),P(s0,t,T));for(const z of [0,T])Q(P(s0,-h,z),P(s0,h,z),P(s1,h,z),P(s1,-h,z));
 gl.useProgram(plugPr);gl.uniformMatrix4fv(plugPr.vp,false,vp);gl.bindVertexArray(plugVao);gl.bindBuffer(gl.ARRAY_BUFFER,plugBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);gl.colorMask(false,false,false,false);gl.drawArrays(gl.TRIANGLES,0,V.length/3);gl.colorMask(true,true,true,true);gl.bindVertexArray(null)}

// ---------- doors that swing ----------
// verts: the leaf in the scene's own triangles (9 numbers each: place, normal, uv, material), drawn shut. hinge: x, y. open: the angle (radians, signed) it swings to. home: it
// hangs on this scene's side of the wall; the other scene only shows it while it is shut or nearly (it melts into the first one's picture of it)
class Leaf{constructor(gl,verts,hinge,open,home){Object.assign(this,{gl,hinge,open,home,a:0,v:new Float32Array(verts),n:verts.length/9});this.o=new Float32Array(this.v);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.o,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);this.turned=0}
 place(x,y){const c=Math.cos(this.a*this.open),s=Math.sin(this.a*this.open),X=x-this.hinge[0],Y=y-this.hinge[1];return [this.hinge[0]+X*c-Y*s,this.hinge[1]+X*s+Y*c]}
 draw(){const gl=this.gl;if(this.turned!==this.a){this.turned=this.a;const c=Math.cos(this.a*this.open),s=Math.sin(this.a*this.open),[hx,hy]=this.hinge,v=this.v,o=this.o;for(let i=0;i<v.length;i+=9){const x=v[i]-hx,y=v[i+1]-hy;o[i]=hx+x*c-y*s;o[i+1]=hy+x*s+y*c;o[i+3]=v[i+3]*c-v[i+4]*s;o[i+4]=v[i+3]*s+v[i+4]*c}gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,o)}
  gl.bindVertexArray(this.vao);gl.drawArrays(gl.TRIANGLES,0,this.n)}
 paint(env,mirrored){if(this.home){this.draw();return}if(env.behind)return;const k=1-smooth(.004,.055,this.a),gl=this.gl;if(k<.01||mirrored&&k<1)return;if(k>.99){this.draw();return}
  const f=gl.getParameter(gl.DEPTH_FUNC);gl.depthFunc(gl.LEQUAL);gl.colorMask(false,false,false,false);this.draw();gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendColor(0,0,0,k);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);this.draw();gl.disable(gl.BLEND);gl.depthFunc(f)}}
// one door, two leaves (one drawn by each scene), one angle. It is heavy: it gathers way when it is pulled, and falls shut at a closer's pace, slowest at the latch
function door(d,la,lb,{pull=1.15,top=.95,fall=.62,onShut}={}){const D={d,la,lb,a:0,v:0,to:0,swing(to){if(D.to===to)return;D.to=to;if(to){d.set(true);D.v=Math.max(D.v,0)}},set(a){D.a=a;D.to=a?1:0;D.v=0;la.a=lb.a=a;d.set(a>0)},
  step(dt){if(D.to){if(D.a<1){D.v=Math.min(D.v+pull*dt,top,Math.max(.07,(1-D.a)*2.6));D.a=Math.min(1,D.a+D.v*dt)}else D.v=0}
   else if(D.a>0){D.v=Math.max(D.v-.75*dt,-Math.min(fall,.13+D.a*1.5));D.a=Math.max(0,D.a+D.v*dt);if(D.a===0){D.v=0;d.set(false);onShut&&onShut()}}la.a=lb.a=D.a}};d.door=D;return D}

// ---------- his hand on the door ----------
// hand.at: the point in the active scene his right hand goes to, hand.k: how much. The only place that knows how: two bones, worked out on the skinning matrices of whatever
// skeleton is in use (joints are found from the weights of the mesh, the arm by its bone names: the new cast's, or the men's 42 bones before them), or by number on the old 19-bone Eli).
const hand={k:0,at:null,d:null,env:null};let ARM=null;
function findArm(bin,info){const N=info.bone_names,b=N?[['UpperArm.R','upperarm_r'],['Forearm.R','lowerarm_r'],['Hand.R','hand_r']].map(([n,o])=>Math.max(N.indexOf(n),N.indexOf(o))):null,dv=new DataView(bin.buffer,bin.byteOffset),joint=(p,q)=>{let x=0,y=0,z=0,n=0;for(let i=0;i<info.verts;i++){const o=i*32;let a=0,c=0;for(let k=0;k<4;k++){const j=bin[o+20+k],w=bin[o+24+k];if(j===p)a+=w;if(j===q)c+=w}const m=Math.min(a,c);if(m>20){x+=m*dv.getFloat32(o,true);y+=m*dv.getFloat32(o+4,true);z+=m*dv.getFloat32(o+8,true);n+=m}}return n?[x/n,y/n,z/n]:null};
 if(b&&b.every(i=>i>=0)){const cl=Math.max(N.indexOf('Clavicle.R'),N.indexOf('clavicle_r'));return {b,tail:N.map((n,i)=>/[_.]r$/i.test(n)&&/index|middle|ring|little|pinky|thumb/i.test(n)?i:-1).filter(i=>i>=0),s:joint(cl,b[0]),e:joint(b[0],b[1]),w:joint(b[1],b[2])}}
 for(const c of [5,9]){const A={b:[c+1,c+2,c+3],tail:[],s:joint(c,c+1),e:joint(c+1,c+2),w:joint(c+2,c+3)};if(A.e&&A.e[0]<1.25)return A}return null}
function armTo(pose,c,env){if(!ARM||!ARM.s||!hand.at)return;const at0=env===hand.env?hand.at:hand.d.map(hand.env,hand.at),SC=1.088*(c.tall||1),a=Math.PI-c.h,ca=Math.cos(a),sa=Math.sin(a),dx=(at0[0]-c.x)/SC,dy=(at0[1]-c.y)/SC,T=[1.25+ca*dx+sa*dy,-sa*dx+ca*dy,(at0[2]-c.z)/SC-.238];
 const sub=(p,q)=>p.map((v,i)=>v-q[i]),dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],len=p=>Math.hypot(...p),mul=(p,k)=>p.map(v=>v*k),add=(p,q)=>p.map((v,i)=>v+q[i]),nor=p=>mul(p,1/(len(p)||1)),X=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
 const at=(b,p)=>[0,1,2].map(r=>{const o=b*12+r*4;return pose[o]*p[0]+pose[o+1]*p[1]+pose[o+2]*p[2]+pose[o+3]}),[U,L,H]=ARM.b,S=at(U,ARM.s),E=at(L,ARM.e),W=at(H,ARM.w),k=hand.k*hand.k*(3-2*hand.k),la=len(sub(E,S)),lb=len(sub(W,E));
 let G=add(W,mul(sub(T,W),k)),v=sub(G,S),D=len(v);const m=(la+lb)*.985;if(D>m){G=add(S,mul(v,m/D));v=sub(G,S);D=m}const u=nor(v),x=(la*la-lb*lb+D*D)/(2*D),y=Math.sqrt(Math.max(0,la*la-x*x));let p=mix3(sub(E,S),[-.35,.25,-1],k*.8);p=nor(sub(p,mul(u,dot(p,u))));const E2=add(S,add(mul(u,x),mul(p,y)));
 // the turn that takes direction a to direction b, about point c, laid over the bones
 const turn=(a,b,c,to,bones)=>{a=nor(a);b=nor(b);const n=X(a,b),co=dot(a,b),f=1/(1+co+1e-6),R=[co+n[0]*n[0]*f,n[0]*n[1]*f-n[2],n[0]*n[2]*f+n[1],n[1]*n[0]*f+n[2],co+n[1]*n[1]*f,n[1]*n[2]*f-n[0],n[2]*n[0]*f-n[1],n[2]*n[1]*f+n[0],co+n[2]*n[2]*f];
  for(const q of bones){const M=pose.slice(q*12,q*12+12);for(let r=0;r<3;r++)for(let j=0;j<4;j++)pose[q*12+r*4+j]=R[r*3]*(M[j]-(j===3?c[0]:0))+R[r*3+1]*(M[4+j]-(j===3?c[1]:0))+R[r*3+2]*(M[8+j]-(j===3?c[2]:0))+(j===3?to[r]:0)}};
 turn(sub(E,S),sub(E2,S),S,S,[U,L,H,...ARM.tail]);const E1=at(L,ARM.e),W1=at(H,ARM.w);turn(sub(W1,E1),sub(G,E1),E1,E1,[L,H,...ARM.tail])}
const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// ---------- from one scene to the other ----------
const CARRY=['z','v','roll','pit','ph','idle','w'];
function carry(d,from,p,q){const k=d.turn(from),[x,y,z]=d.map(from,[p.x,p.y,p.z]),c=Math.cos(k),s=Math.sin(k);q.vx=p.vx*c+p.vy*s;q.vy=-p.vx*s+p.vy*c;for(const n of CARRY)if(n!=='w')q[n]=p[n];for(let i=0;i<3;i++)q.w[i]=p.w[i];q.x=x;q.y=y;q.z=z;q.h=p.h+k}
const shadowOf=(d,from)=>carry(d,from,from.scene.player,d.other(from).scene.player);
// hand him over: same place, speed, turn, step of the walk, keys, camera
function cross(d,from){const to=d.other(from),A=from.scene,B=to.scene;shadowOf(d,from);const was=eyeOf(from),C=A.cam,[cx,cy,cz]=d.map(from,[C.camX,C.camY,C.camZ]);
 B.cam={camX:cx,camY:cy,camZ:cz,camYaw:C.camYaw+d.turn(from),camPitch:C.camPitch,camD:C.camD,fovK:C.fovK,since:C.since};for(const k in B.keys)B.keys[k]=0;for(const k in A.keys){B.keys[k]=A.keys[k];A.keys[k]=0}B.dragging=A.dragging;A.dragging=false;B.state='play';
 active=to;const E=d.map(from,was.eye),T=d.map(from,was.at),n=camOf(to);drift={k:1,e:E.map((v,i)=>v-n.eye[i]),a:T.map((v,i)=>v-n.at[i]),f:was.fov-n.fov};from.host.style.opacity=0;to.host.style.opacity=1;director.crossed(d,from,to)}

// ---------- the camera ----------
let drift=null;
const under=(env,c)=>{for(const d of env.open){const [s,t]=d.local(env,c.eye[0],c.eye[1]),q=env===d.a.env?d.a:d.b;if(Math.abs(t)<d.half+.5){const lid=(q.z||0)+d.top-.2+3*smooth(.55,1.5,Math.abs(s)),over=c.eye[2]-lid;if(over>0)return {eye:[c.eye[0],c.eye[1],lid],at:[c.at[0],c.at[1],c.at[2]-over*.5],fov:c.fov}}}return c};
// where there is no room behind him the view widens instead, so he never fills the picture
const camOf=env=>{const c=env.scene.camera();if(env.scene.free||!env.open.length)return c;const n=under(env,c),p=env.scene.player,k=smooth(2.1,.9,Math.hypot(n.eye[0]-p.x,n.eye[1]-p.y));return k?{eye:n.eye,at:n.at,fov:n.fov+.22*k}:n};
function eyeOf(env){const c=camOf(env);if(!drift||env.scene.free)return c;const k=drift.k*drift.k*(3-2*drift.k);return {eye:c.eye.map((v,i)=>v+drift.e[i]*k),at:c.at.map((v,i)=>v+drift.a[i]*k),fov:c.fov+drift.f*k}}
// change something about where the camera may be: it travels to its new place instead of jumping
function glide(f,s=.5){const a=eyeOf(active);f();const n=camOf(active);if(Math.hypot(a.eye[0]-n.eye[0],a.eye[1]-n.eye[1],a.eye[2]-n.eye[2])>.05)drift={k:1,s,e:a.eye.map((v,i)=>v-n.eye[i]),a:a.at.map((v,i)=>v-n.at[i]),f:a.fov-n.fov}}

// ---------- the picture ----------
function rectOf(d,env,c,asp){const q=env===d.a.env?d.a:d.b,e=c.eye,f=[c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]],l=Math.hypot(...f);for(let i=0;i<3;i++)f[i]/=l;const r=[f[1],-f[0],0],rl=Math.hypot(r[0],r[1]);r[0]/=rl;r[1]/=rl;const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],T=1/Math.tan(c.fov/2);
 let x0=1,x1=-1,y0=1,y1=-1,near=false,all=true;for(const s of [-.02,d.sink&&d.sink[env.name]||.02])for(const t of [-d.half,d.half])for(const z of [0,d.top]){const p=d.at(env,s,t,z).map((v,i)=>v-e[i]),w=p[0]*f[0]+p[1]*f[1]+p[2]*f[2];if(w<.2){near=true;continue}all=false;const X=(p[0]*r[0]+p[1]*r[1])*T/asp/w,Y=(p[0]*u[0]+p[1]*u[1]+p[2]*u[2])*T/w;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 if(all)return null;if(near)return [-1,-1,1,1];x0=Math.max(x0,-1);y0=Math.max(y0,-1);x1=Math.min(x1,1);y1=Math.min(y1,1);return x1>x0&&y1>y0?[x0,y0,x1,y1]:null}
// which side of the opening the camera counts as standing on. Right at the wall the near plane (.2 m) would cut the wall open and show what lies behind it, the sky; so there it counts as
// standing in the scene it looks into, whose own side of the wall is already behind it
function past(d,env,c,s){const dx=c.at[0]-c.eye[0],dy=c.at[1]-c.eye[1],l=Math.hypot(dx,dy)||1,p=d.local(env,c.eye[0]+dx/l,c.eye[1]+dy/l),k=p[0]-s,reach=.2*Math.abs(k)+.2*Math.tan(c.fov/2)*cv.width/cv.height*Math.sqrt(Math.max(0,1-k*k))+.02;
 return Math.abs(s)<reach&&Math.abs(k)>.35?k>0:s>0}
// Through an open door: the scene beyond first, inside the opening's rectangle only, then the one the camera stands in over it
function picture(c=eyeOf(active)){const gl=GL,d=active.open[0];size();stat.two=0;if(!d){active.over=null;active.scene.drawWith(c);return}
 const o=d.other(active),[s]=d.local(active,c.eye[0],c.eye[1]),C2={eye:d.map(active,c.eye),at:d.map(active,c.at),fov:c.fov},there=past(d,active,c,s),front=there?o:active,back=there?active:o,cf=there?C2:c,cb=there?c:C2;shadowOf(d,active);director.shadow(d);
 const r=rectOf(d,front,cf,cv.width/cv.height);if(r){stat.two=1;const X=v=>Math.max(0,Math.floor((v*.5+.5)*cv.width)),Y=v=>Math.max(0,Math.floor((v*.5+.5)*cv.height));back.rect=[X(r[0]),Y(r[1]),X(r[2])-X(r[0])+2,Y(r[3])-Y(r[1])+2];back.behind=true;back.over=null;back.scene.drawWith(cb);back.behind=false;back.rect=null;front.over=d}else front.over=null;
 front.scene.drawWith(cf);front.over=null}
// full sharpness up to about 4 million points, or as much as this machine drew in time when it was tried behind the loading card (measure()). If frames come late all the same it is
// drawn a little smaller, and later tried larger again. A change of size costs a frame, so it waits until he stands still
const MAXPX=4.2e6;let quality=1,best=1,late=0,good=0,patience=420;
function pace(raw){if(raw>.2)return;const p=active.scene.player,quiet=p.v<.05&&!active.open.length;if(raw>1/48){late++;good=0}else{late=Math.max(0,late-.34);good++}
 if(late>24&&(quiet||late>150)){late=-30;if(quality>.5)quality*=.87;good=0}else if(good>patience&&quality<best-.01&&quiet){good=0;patience*=2;quality=Math.min(best,quality/.87)}}
function size(){const r=Math.min(devicePixelRatio||1,2),k=quality*Math.min(1,Math.sqrt(MAXPX/(cv.clientWidth*cv.clientHeight*r*r))),w=cv.clientWidth*r*k|0,h=cv.clientHeight*r*k|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
const wait1=()=>GL.readPixels(0,0,1,1,GL.RGBA,GL.UNSIGNED_BYTE,new Uint8Array(4));
// the costliest views drawn a few times at full size, each waited for; a frame may take 12 ms of the 16.7
function measure(views){let ms=0;quality=1;size();const got=[];for(const f of views){let m=1e9;for(let i=0;i<5;i++){const t=performance.now();f();wait1();if(i)m=Math.min(m,performance.now()-t)}got.push(+m.toFixed(1));ms=Math.max(ms,m)}quality=best=Math.max(.6,Math.min(1,Math.sqrt(11.5/ms)));size();return got}

// ---------- one step of the world ----------
function step(dt){if(drift&&(drift.k-=dt/(drift.s||.55))<=0)drift=null;director.before(dt);
 const A=active,near=A.open.length&&!A.scene.free,e0=near&&eyeOf(A);A.scene.update(dt);
 // if the edge of the doorway makes the camera jump, it travels there instead
 if(near&&!A.scene.free){const e1=eyeOf(A),n=camOf(A);if(Math.hypot(e1.eye[0]-e0.eye[0],e1.eye[1]-e0.eye[1],e1.eye[2]-e0.eye[2])>.3)drift={k:1,s:.4,e:e0.eye.map((v,i)=>v-n.eye[i]),a:e0.at.map((v,i)=>v-n.at[i]),f:e0.fov-n.fov}}
 for(const d of doorways)if(d.door)d.door.step(dt);
 for(const d of active.open){const o=d.other(active);o.scene.live(dt);const S=active.scene,p=S.player,[s,t]=d.local(active,p.x,p.y);if(s>.12&&Math.abs(t)<d.half+.3){cross(d,active);break}
  // the way through is narrow: heading for it, he is eased to its middle instead of catching on the frame
  const q=active===d.a.env?d.a:d.b,h=active===d.a.env?q.h:q.h+Math.PI;if(s>-1.2&&s<.12&&Math.abs(t)<1.2&&p.vx*Math.sin(h)+p.vy*Math.cos(h)>.25){const m=-Math.sign(t)*Math.max(0,Math.abs(t)-.04)*Math.min(1,3.4*p.v*dt);p.x+=Math.cos(h)*m;p.y-=Math.sin(h)*m}
  // walking through, the camera swings in line behind him unless the player is turning it himself
  const C=S.cam;if(Math.abs(s)<1.4&&Math.abs(t)<.8&&p.v>.4&&C.since>.5){const k=Math.cos(p.h-h);if(Math.abs(k)>.5){const to=k>0?h:h+Math.PI;S.cam={camYaw:C.camYaw+wrap(to-C.camYaw)*(1-Math.exp(-2.6*dt))}}}}
 director.step(dt)}
let last=0;function loop(t){const raw=(t-last)/1000||0;last=t;if(active){pace(raw);step(Math.max(0,Math.min(.05,raw)));picture()}requestAnimationFrame(loop)}
