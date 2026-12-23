/* props/hold.js: things in hands. One small module for every page family (the opening's scenes, the race pages' on-foot steps, the clubs), so that
 * what the dialogue talks about is in somebody's hand, passes to somebody else's, is put down and picked up, and gets a short look when it matters.
 * It grew out of the pages that already did this well: Beaumont's grip/reach (beaumont.js, holdable/grip), the observatory's and Elysium's hand-overs
 * (grip(player,TAPEG) and back), Cancer's tossKey lerp, Saturday's holdBoard and Sunday's holdHelmet followers.
 *
 * The things themselves are ../props/things.py (window.THINGS: small meshes in the courtyard's car format, decoded here). How a thing is drawn is the
 * page's business: a drawer (below) takes a 4x4 matrix each time the thing moves. Three drawers come with the module:
 *   Hold.carDrawer(Y)          the opening's yard (courtyard scene): the thing is one more "car" in Y.CARS under its own mesh name (opening/build.py packs them)
 *   Hold.leafDrawer(env,leaf)  a room scene (Room 207, Pembroke's office): a Leaf in the room's own flat colours (the room's PAL swatches, material 8)
 *   Hold.glDrawer(gl)          any page with a WebGL2 context and nothing of its own: plain lit triangles, drawn by Hold.draw(vp,light) after the page's opaque pass
 * A page with skinned people of its own can give a person handAt(grip,side) -> {x,y,z,h} (from its hand bone); otherwise the hand is worked out from
 * where the person stands and which grip is asked for (GRIP below: at the side, held out to show, both hands in front, at the ear, on the shoulder).
 *
 *   const radio=Hold.thing('radio',Hold.carDrawer(Y));             // made, not yet anywhere
 *   radio.hold(CHARLIE,{grip:'show'});                              // in Charlie's right hand, held out
 *   await radio.pass(ELI,{secs:.7});                                // a lift and an arc to Eli's hand
 *   radio.put({x,y,z,h});  await radio.pick(ELI);                   // set down, picked up again
 *   await radio.toss({x,y,z,h},{secs:.8,arc:.6});                   // thrown somewhere (a car's open window)
 *   radio.hide(); radio.show();
 *   each frame: Hold.step(dt)      (and Hold.draw(vp,light) if a glDrawer is in use)
 *   Hold.beat(T,{eye}) -> {eye,at,fov}: a camera that looks at the thing from the side of `eye`, framed above the dialogue box (the bottom third of the
 *   picture is words). Feed it to the page's own eased camera (Saturday's cam(), bedtime.look(), T.look ...): no cuts.
 *
 * Units metres, z up, heading h: 0 faces +y, the way every page here turns people ((sin h, cos h) is forward). A thing's own axes: x right, y its face, z up.
 */
window.Hold=(()=>{
 const {sin,cos,PI,hypot,atan2,min,max}=Math;
 const wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},sm=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},lerp=(a,b,k)=>a+(b-a)*k;
 // ---------- the meshes: window.THINGS (things.py js()) or the yard's own copy ----------
 const cache={};
 function bytes(b){if(typeof b!=='string')return b;const r=atob(b),a=new Uint8Array(r.length);for(let i=0;i<a.length;i++)a[i]=r.charCodeAt(i);return a}
 // {n verts, p positions, nm normals, c colours 0..1 (sRGB as stored), k kinds, idx triangles, info}
 function mesh(name){if(cache[name])return cache[name];const T=window.THINGS&&window.THINGS[name];if(!T)throw Error('hold.js: no thing called '+name+' (props/things.py, and the page must include it)');
  const u=bytes(T.bin),n=T.info.verts,dv=new DataView(u.buffer,u.byteOffset,u.byteLength),p=new Float32Array(n*3),nm=new Float32Array(n*3),c=new Float32Array(n*3),k=new Uint8Array(n);
  for(let i=0;i<n;i++){const o=i*14;for(let j=0;j<3;j++){p[i*3+j]=dv.getInt16(o+j*2,true)/9000;nm[i*3+j]=dv.getInt8(o+6+j)/126;c[i*3+j]=u[o+10+j]/255}k[i]=u[o+13]}
  const ni=(u.byteLength-n*14)/4,idx=new Uint32Array(ni);for(let i=0;i<ni;i++)idx[i]=dv.getUint32(n*14+i*4,true);
  return cache[name]={n,p,nm,c,k,idx,info:T.info}}

 // ---------- where a hand is ----------
 // [right, forward, up] from the feet, for a person about 1.8 m tall, facing the way the thing faces in that grip (yaw: added to the person's heading,
 // pitch: the thing's face tipped up toward their eyes). Left hands mirror right.
 const GRIP={
  side:{at:[.22,.05,.80],yaw:0,pitch:0},           // hanging at the side (a bag, a radio when walking)
  show:{at:[.13,.36,1.10],yaw:PI,pitch:.25},        // held out in front, its face to the one in front of them: handing over, showing
  read:{at:[.06,.30,1.22],yaw:PI,pitch:-.5},        // held up to read: its face toward the holder's own eyes
  both:{at:[0,.30,1.00],yaw:PI,pitch:.1},           // in both hands in front (a board, a tray, a book)
  chest:{at:[.12,.33,1.14],yaw:PI,pitch:.1},
  ear:{at:[.13,.04,1.56],yaw:-PI/2,pitch:0},        // at the ear (a phone, a radio being talked into)
  mouth:{at:[.10,.17,1.45],yaw:PI,pitch:.45},       // a radio held to the mouth
  shoulder:{at:[.2,-.05,1.52],yaw:0,pitch:0},       // carried on the shoulder (a pipe)
  pocket:{at:[.11,.12,1.30],yaw:0,pitch:0},         // the breast pocket
  low:{at:[.25,.18,.95],yaw:PI,pitch:0}};           // low and out, as when walking up to someone
 function handOf(who,grip='side',side='R'){
  if(who.handAt){const r=who.handAt(grip,side);if(r)return r}
  const g=GRIP[grip]||GRIP.side,s=(who.tall||1)*(who.handScale||1),m=side==='L'?-1:1,h=who.h||0,f=[sin(h),cos(h)],r=[f[1],-f[0]],a=g.at,dz=/^sit/.test(who.clip||'')?-.42:0;   // seated: the hands come down with the hips
  return {x:who.x+(r[0]*a[0]*m+f[0]*a[1])*s,y:who.y+(r[1]*a[0]*m+f[1]*a[1])*s,z:(who.z||0)+a[2]*s+dz,h:h+g.yaw,pitch:g.pitch,roll:0}}

 // ---------- a matrix from a place ----------
 // column major, for gl.uniformMatrix4fv: the thing's x, y, z axes, then where its origin is. pitch tips its face (+y) up, roll turns it about y
 function matrix(q,out=new Float32Array(16)){const h=q.h||0,p=q.pitch||0,r=q.roll||0,s=q.s||1,ch=cos(h),sh=sin(h),cp=cos(p),sp=sin(p),cr=cos(r),sr=sin(r);
  // R = Rz(-h) Rx(p) Ry(r): local x -> (cos h, -sin h), local y -> (sin h, cos h) on the ground
  const X=[cr,0,-sr],Y=[0,1,0],Z=[sr,0,cr];const tilt=v=>[v[0],v[1]*cp-v[2]*sp,v[1]*sp+v[2]*cp],yaw=v=>[v[0]*ch+v[1]*sh,-v[0]*sh+v[1]*ch,v[2]];
  const a=yaw(tilt(X)),b=yaw(tilt(Y)),c=yaw(tilt(Z));
  out.set([a[0]*s,a[1]*s,a[2]*s,0,b[0]*s,b[1]*s,b[2]*s,0,c[0]*s,c[1]*s,c[2]*s,0,q.x,q.y,q.z||0,1]);return out}

 // ---------- things ----------
 const ALL=[];
 function thing(name,drawer,o={}){
  const T={name,drawer,where:null,anim:null,shown:true,s:o.s||1,M:new Float32Array(16),last:'',
   // in someone's hand: grip (GRIP), side 'R'/'L', and nudges: off [right, forward, up] in the hand's frame, yaw, pitch, roll
   hold(who,q={}){T.anim=null;T.where={who,grip:q.grip||'side',side:q.side||'R',off:q.off||[0,0,0],yaw:q.yaw||0,pitch:q.pitch,roll:q.roll||0};T.show();return T},
   // lying or standing somewhere: {x,y,z,h,pitch,roll}
   put(q){T.anim=null;T.where={place:{...q}};T.show();T.rest=1;return T},
   // from where it is now to someone else's hand, along an arc (arc: how high above the straight line, in metres)
   pass(who,q={}){return T._go(()=>({...q,who}),q)},
   pick(who,q={}){return T._go(()=>({...q,who}),{secs:.55,arc:.08,...q})},
   toss(place,q={}){return T._go(()=>({place}),{secs:.8,arc:.55,spin:6,...q})},
   move(place,q={}){return T._go(()=>({place}),{secs:.6,arc:.05,...q})},
   _go(to,q){const from=T.now();return new Promise(done=>{T.anim={from,to:to(),t:0,secs:q.secs||.7,arc:q.arc??.12,spin:q.spin||0,done,q}})},
   hide(){if(T.shown){T.shown=false;drawer.hide&&drawer.hide(T)}return T},
   show(){if(!T.shown){T.shown=true;drawer.show&&drawer.show(T)}return T},
   // where it is this frame, as a place
   now(){const w=T.where;if(!w)return {x:0,y:-1e4,z:-50,h:0};if(w.place)return w.place;const H=handOf(w.who,w.grip,w.side),f=[sin(H.h-(GRIP[w.grip]||GRIP.side).yaw),cos(H.h-(GRIP[w.grip]||GRIP.side).yaw)],r=[f[1],-f[0]],o=w.off;
    return {x:H.x+r[0]*o[0]+f[0]*o[1],y:H.y+r[1]*o[0]+f[1]*o[1],z:H.z+o[2],h:H.h+w.yaw,pitch:w.pitch??H.pitch,roll:w.roll||H.roll||0}},
   get held(){return T.where&&T.where.who||null}};
  if(drawer.add)drawer.add(T,mesh(name));ALL.push(T);return T}
 let lastT=-1;
 function step(dt){const now=performance.now();if(now-lastT<4)return;lastT=now;   // more than one page module may call it in a frame: once is enough
  for(const T of ALL){let q;
   if(T.anim){const A=T.anim;A.t+=dt;const k=sm(A.t/A.secs),a=A.from,bq=A.to.who?(()=>{const was=T.where;T.where={who:A.to.who,grip:A.q.grip||'show',side:A.q.side||'R',off:A.q.off||[0,0,0],yaw:A.q.yaw||0,pitch:A.q.pitch,roll:A.q.roll||0};const r=T.now();T.where=was;return r})():A.to.place;
    q={x:lerp(a.x,bq.x,k),y:lerp(a.y,bq.y,k),z:lerp(a.z||0,bq.z||0,k)+A.arc*4*k*(1-k),h:a.h+wrap(bq.h-a.h)*k+A.spin*k*(1-k)*2,pitch:lerp(a.pitch||0,bq.pitch||0,k),roll:lerp(a.roll||0,bq.roll||0,k)};
    if(A.t>=A.secs){T.anim=null;if(A.to.who)T.hold(A.to.who,A.q);else T.put(A.to.place);A.done()}}
   else q=T.now();
   if(!T.shown)continue;q.s=T.s;const key=[q.x,q.y,q.z,q.h,q.pitch||0,q.roll||0].map(v=>v.toFixed(4)).join();if(key===T.last)continue;T.last=key;matrix(q,T.M);T.at=q;T.drawer.set(T,T.M,!!T.anim||!!(T.where&&T.where.who))}}
 function forget(T){const i=ALL.indexOf(T);if(i>=0)ALL.splice(i,1);T.drawer.remove&&T.drawer.remove(T)}

 // ---------- a look at a thing ----------
 // from the side of `eye` (where the camera is now, or the player's head), dist metres off, a little above; the thing sits in the upper middle of the
 // picture, clear of the dialogue box. Returns a camera the page eases to.
 function beat(T,o={}){const P=T.at||T.now?.()||T,e=o.eye||[P.x+1,P.y+1,P.z+.3],d=o.dist||.9,dx=e[0]-P.x,dy=e[1]-P.y,l=hypot(dx,dy)||1,up=o.up??.28,fov=o.fov||.62;
  const side=o.side||0,ux=dx/l,uy=dy/l,sx=ux*cos(side)-uy*sin(side),sy=ux*sin(side)+uy*cos(side);
  const eye=[P.x+sx*d,P.y+sy*d,(P.z||0)+up],drop=o.drop??d*.16;return {eye,at:[P.x,P.y,(P.z||0)-drop],fov}}

 // ---------- drawers ----------
 // the opening's yard: one more parked "car" (courtyard car shader, its own colours, shadows when it rests)
 function carDrawer(Y){return {
  add(T){T.car={mesh:T.name,x:0,y:-1e4,h:0,paint:[-1,1,0],model:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,-1e4,-50,1])};Y.CARS.push(T.car)},
  set(T,M,moving){T.car.model=M.slice();T.car.x=M[12];T.car.y=M[13];T.car.h=T.at.h;if(!moving&&Y.staticShadows)Y.staticShadows()},
  hide(T){const i=Y.CARS.indexOf(T.car);if(i>=0)Y.CARS.splice(i,1);Y.staticShadows&&Y.staticShadows()},
  show(T){if(!Y.CARS.includes(T.car))Y.CARS.push(T.car);T.last=''},
  remove(T){this.hide(T)}}}
 // a room scene of the opening (Room 207 and its copy, Pembroke's office: room/dorm.js): its leaves take 9 numbers a vertex (place, normal, uv, material)
 // and material 8 reads the room's painted picture, whose bottom row is a strip of flat colours (PAL). Each colour of the thing goes to the nearest of them.
 const PAL=['#b8b09a','#8f8872','#2a2b2e','#9a9ca0','#e6e4dc','#d8d4c4','#15213f','#5e1420','#16382a','#8a623a','#4a3018','#a51d1d','#c9a24a','#7fa0c8','#d2c8ac','#0c0c0d',
  '#d9d6cf','#8fa3ad','#39ff6a','#b85a1c','#c79a58','#4a2412','#8d7f5c','#6c6e72','#1b2a52','#5e1420','#17402e','#8a6a2a','#2a2a2e','#7a3a16','#c8c0a8','#3a4f6a'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
 const palOf=c=>{let b=0,bd=9;PAL.forEach((p,i)=>{const d=(p[0]-c[0])**2*.3+(p[1]-c[1])**2*.59+(p[2]-c[2])**2*.11;if(d<bd){bd=d;b=i}});return b};
 function leafDrawer(env,makeLeaf){return {
  add(T,m){const v=[];for(let t=0;t<m.idx.length;t++){const i=m.idx[t],u=(palOf([m.c[i*3],m.c[i*3+1],m.c[i*3+2]])*64+32)/2048;v.push(m.p[i*3],m.p[i*3+1],m.p[i*3+2],m.nm[i*3],m.nm[i*3+1],m.nm[i*3+2],u,2016/2048,8)}
   T.base=new Float32Array(v);T.leaf=makeLeaf(env,v.slice(),[0,0],0);T.leaf.turned=undefined},
  set(T,M){const b=T.base,l=T.leaf,o=l.v;for(let i=0;i<b.length;i+=9){const x=b[i],y=b[i+1],z=b[i+2],nx=b[i+3],ny=b[i+4],nz=b[i+5];
    o[i]=M[0]*x+M[4]*y+M[8]*z+M[12];o[i+1]=M[1]*x+M[5]*y+M[9]*z+M[13];o[i+2]=M[2]*x+M[6]*y+M[10]*z+M[14];const s=1/(hypot(M[0],M[1],M[2])||1);
    o[i+3]=(M[0]*nx+M[4]*ny+M[8]*nz)*s;o[i+4]=(M[1]*nx+M[5]*ny+M[9]*nz)*s;o[i+5]=(M[2]*nx+M[6]*ny+M[10]*nz)*s;
    if(l.o){l.o[i+2]=o[i+2];l.o[i+5]=o[i+5]}}l.turned=undefined},   // Leaf.draw() turns x and y about its hinge and leaves z as first given: z goes straight to what it uploads
  hide(T){const i=env.leaves.indexOf(T.leaf);if(i>=0)env.leaves.splice(i,1)},
  show(T){if(!env.leaves.includes(T.leaf))env.leaves.push(T.leaf);T.last=''},
  remove(T){this.hide(T)}}}
 // any WebGL2 page: lit vertex-coloured triangles of its own, drawn by Hold.draw(vp,{dir,col,amb,eye,fog,gain}) after the page's opaque pass (depth on)
 let G=null;const GLS=[];
 function glDrawer(gl){if(!G){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
   gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
in vec3 a;in vec3 b;in vec3 c;uniform mat4 vp,model;out vec3 n,cl,w;void main(){vec4 W=model*vec4(a,1.);w=W.xyz;n=mat3(model)*b;cl=c;gl_Position=vp*W;}`));
   gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 n,cl,w;uniform vec3 dir,col,amb,eye,fogc;uniform float fog,gain;out vec4 o;
void main(){vec3 N=normalize(n),V=normalize(eye-w);if(dot(N,V)<0.)N=-N;vec3 base=pow(cl,vec3(2.2));float d=max(dot(N,dir),0.),r=pow(max(dot(reflect(-dir,N),V),0.),24.);
 vec3 c=base*(amb*(.6+.4*N.z)+col*d)+col*r*.12;float f=1.-exp(-fog*length(eye-w));o=vec4(mix(c*gain,fogc,f),1.);}`));
   gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'b');gl.bindAttribLocation(p,2,'c');gl.linkProgram(p);const u={};for(const k of ['vp','model','dir','col','amb','eye','fogc','fog','gain'])u[k]=gl.getUniformLocation(p,k);G={gl,p,u}}
  return {
   add(T,m){const v=new Float32Array(m.n*9);for(let i=0;i<m.n;i++){v.set(m.p.subarray(i*3,i*3+3),i*9);v.set(m.nm.subarray(i*3,i*3+3),i*9+3);v.set(m.c.subarray(i*3,i*3+3),i*9+6)}
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.idx,gl.STATIC_DRAW);gl.bindVertexArray(null);T.gl={vao,count:m.idx.length};GLS.push(T)},
   set(){},hide(){},show(T){T.last=''},remove(T){const i=GLS.indexOf(T);if(i>=0)GLS.splice(i,1)}}}
 function draw(vp,L={}){if(!G||!GLS.length)return;const gl=G.gl,u=G.u;gl.useProgram(G.p);gl.uniformMatrix4fv(u.vp,false,vp);
  gl.uniform3fv(u.dir,L.dir||[.4,-.3,.85]);gl.uniform3fv(u.col,L.col||[1,.95,.85]);gl.uniform3fv(u.amb,L.amb||[.35,.38,.45]);gl.uniform3fv(u.eye,L.eye||[0,0,0]);gl.uniform3fv(u.fogc,L.fogc||[0,0,0]);gl.uniform1f(u.fog,L.fog||0);gl.uniform1f(u.gain,L.gain??1);
  for(const T of GLS){if(!T.shown||!T.at)continue;gl.uniformMatrix4fv(u.model,false,T.M);gl.bindVertexArray(T.gl.vao);gl.drawElements(gl.TRIANGLES,T.gl.count,gl.UNSIGNED_INT,0)}gl.bindVertexArray(null)}

 return {thing,step,draw,beat,handOf,matrix,mesh,forget,GRIP,carDrawer,leafDrawer,glDrawer,all:ALL,wrap}})();
