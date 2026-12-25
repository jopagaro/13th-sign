// props13.js: artist-made furniture and decoration for the on-foot engine (The 13th Sign).
// The models are Poly Haven assets (CC0), reduced and baked into two atlases by src/p1_process.py and src/p2_pack.py.
//
//   const props=Props13(gl,DATA.props);
//   const s=props.put('sofa',4.35,23.4,0,0,{s:1.12});        // name, x, y, z, heading (0 faces +Y, PI/2 faces +X), options
//   props.on(s2,'chess',0,0,.3);                             // stand a small thing on top of a placed piece (offsets are in that piece's own frame)
//   const p=props.seat(s,1,3);                               // where a sitting character's root goes: seat 1 of 3 -> {x,y,z,h}
//   BOXES.push(...props.boxes);                              // blockers for the player's centre (already grown by his radius)
//   props.build(program,LIGHTS);                             // once everything is placed: one vertex buffer, and the shaders
//                                                            // (program(vs,fs) and the LIGHTS shader text are the engine's own)
//   await props.load();                                      // the textures
//   in draw(): common(props.pr); props.draw();  then  props.shadows(vp);
//   props.push(person,radius) and props.blocks(x,y,z) are the collision and camera tests; props.depth() draws positions only (shadow maps, depth pass)
//
// Units are metres, Z up. Every prop's origin is on the floor at the centre of its footprint and it faces +Y
// ("hang" props: origin at the ceiling fixing; "wall" props: origin at the centre of the back, which goes against the wall).
function Props13(gl,D,o={}){
 const {sin,cos,min,max,abs,PI}=Math,R=o.radius??.28;
 const bytes=b=>{if(typeof b!=='string')return b;const raw=atob(b),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);return a};
 // the furniture pack, and any extra packs in the same format (D.more: the museum art); their atlas layers follow the pack's
 const P={},maps={},cache={},NP=D.index.layers;let layers=0;
 for(const k of [D,...(D.more||[])]){const u=bytes(k.bin),bin=u.byteOffset%4?u.slice():u,dv=new DataView(bin.buffer,bin.byteOffset,bin.byteLength);for(const n in k.index.props)P[n]={...k.index.props[n],bin,dv,base:layers};for(const n in k.index.maps||{}){const m=k.index.maps[n];maps[n]=[m[0]+layers,...m.slice(1)]}layers+=k.index.layers}
 // a prop's vertices as plain arrays (decoded once)
 function mesh(name){if(cache[name])return cache[name];const e=P[name];if(!e)throw Error('props13: no prop called '+name);const {dv,bin}=e;const [vo,vn]=e.v,[io,inn]=e.i,p=new Float32Array(vn*3),n=new Float32Array(vn*3),t=new Float32Array(vn*3);
  for(let i=0;i<vn;i++){const b=vo+i*16;for(let k=0;k<3;k++){p[i*3+k]=e.min[k]+dv.getUint16(b+k*2,true)/65535*(e.max[k]-e.min[k]);n[i*3+k]=dv.getInt8(b+6+k)/127}t[i*3]=dv.getUint16(b+10,true)/65535;t[i*3+1]=dv.getUint16(b+12,true)/65535;const l=dv.getInt8(b+9);t[i*3+2]=l<0?-1-l:l+e.base}
  return cache[name]={p,n,t,i:new Uint16Array(bin.slice(io,io+inn*2).buffer),e}}
 // height of the prop's surface under a point of its own frame (the highest triangle a vertical line meets), for standing things on it
 function topAt(name,x,y){const m=mesh(name),p=m.p,ix=m.i;let best=-1e9;for(let k=0;k<ix.length;k+=3){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3,x0=p[a]-x,y0=p[a+1]-y,x1=p[b]-x,y1=p[b+1]-y,x2=p[c]-x,y2=p[c+1]-y;
   const d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(abs(d)<1e-12)continue;const u=(x1*y2-x2*y1)/d,v=(x2*y0-x0*y2)/d,w=1-u-v;if(u<0||v<0||w<0)continue;const z=u*p[a+2]+v*p[b+2]+w*p[c+2];if(z>best)best=z}
  return best>-1e8?best:m.e.max[2]}
 const V=[],VL=[],S=[],placed=[],boxes=[],tall=[],solids=[];
 // pieces that hold a light or a flame: they throw no shadow of their own and are left out of the depth pass (their flame cards have holes)
 const LATE=/^(lantern|chandelier|oil_lamp|candelabra|candelabra_small|candlestick)$/;
 // put(name,x,y,z,heading,{s:scale,solid,shadow,tilt,roll}) adds one copy to the scene and returns a handle
 function put(name,x,y,z=0,h=0,q={}){const m=mesh(name),e=m.e,s=q.s??1,c=cos(h),sn=sin(h),ct=cos(q.tilt||0),st=sin(q.tilt||0),cr=cos(q.roll||0),sr=sin(q.roll||0);
  // local -> world: roll about the prop's own Y, tilt about its X, then turn to the heading (local +Y -> (sin h, cos h))
  const M=[[cr,0,sr],[st*sr,ct,-st*cr],[-ct*sr,st,ct*cr]];
  const X=r=>[c*r[0]+sn*r[1],-sn*r[0]+c*r[1],r[2]],rot=v=>X([M[0][0]*v[0]+M[0][1]*v[1]+M[0][2]*v[2],M[1][0]*v[0]+M[1][1]*v[1]+M[1][2]*v[2],M[2][0]*v[0]+M[2][1]*v[1]+M[2][2]*v[2]]);
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],p=m.p,n=m.n,t=m.t;
  const VV=LATE.test(name)?VL:V;
  for(const i of m.i){const a=rot([p[i*3]*s,p[i*3+1]*s,p[i*3+2]*s]),b=rot([n[i*3],n[i*3+1],n[i*3+2]]),w=[a[0]+x,a[1]+y,a[2]+z];for(let k=0;k<3;k++){lo[k]=min(lo[k],w[k]);hi[k]=max(hi[k],w[k])}VV.push(w[0],w[1],w[2],b[0],b[1],b[2],t[i*3],t[i*3+1],t[i*3+2])}
  const it={name,x,y,z,h,s,e,lo,hi,tris:m.i.length/3};placed.push(it);
  const floor=e.anchor==='floor',solid=q.solid??(floor&&z<.05&&hi[2]-lo[2]>.25);
  // the piece's own turned footprint and height: people are pushed out of it (push) and the camera keeps clear of it (blocks)
  if(q.solid!==false&&hi[2]-lo[2]>.12&&e.anchor!=='wall'){const cx=(e.min[0]+e.max[0])/2*s,cy=(e.min[1]+e.max[1])/2*s,k=q.foot??1;
   solids.push({x:x+c*cx+sn*cy,y:y-sn*cx+c*cy,c,s:sn,hx:(e.max[0]-e.min[0])/2*s*k,hy:(e.max[1]-e.min[1])/2*s*k,z0:lo[2],z1:hi[2],walk:solid,round:!!q.round,name})}
  if(solid){boxes.push([lo[0]-R,lo[1]-R,hi[0]+R,hi[1]+R]);if(hi[2]>1.25)tall.push([lo[0]-.18,lo[1]-.18,hi[0]+.18,hi[1]+.18])}
  // a soft pool of shade where it stands
  if(q.shadow??floor){const hx=(e.max[0]-e.min[0])/2*s,hy=(e.max[1]-e.min[1])/2*s,g=min(.22,.1+.35*min(hx,hy)),k=q.shadow===true||q.shadow===undefined?(z<.05?.5:.38):q.shadow,zz=z+.012;
   const cn=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const [a,b] of cn){const lx=a*(hx+g),ly=b*(hy+g);S.push(x+c*lx+sn*ly,y-sn*lx+c*ly,zz,lx,ly,hx,hy,g,k)}}
  return it}
 // push(c,r): moves a person (x, y, optionally vx, vy) whose body has radius r out of every floor piece, sliding along its side or round its corner
 function push(c,r=R){let hit=0;for(const o of solids){if(!o.walk)continue;const dx=c.x-o.x,dy=c.y-o.y;if(abs(dx)+abs(dy)>4)continue;let lx=o.c*dx-o.s*dy,ly=o.s*dx+o.c*dy,nx,ny,d;
   if(o.round){const R0=max(o.hx,o.hy),l=Math.hypot(lx,ly)||1e-6;d=R0+r-l;nx=lx/l;ny=ly/l}
   else{const qx=max(-o.hx,min(o.hx,lx)),qy=max(-o.hy,min(o.hy,ly)),ex=lx-qx,ey=ly-qy,l=Math.hypot(ex,ey);if(l>1e-6){d=r-l;nx=ex/l;ny=ey/l}else{const a=o.hx-abs(lx),b=o.hy-abs(ly);if(a<b){nx=lx<0?-1:1;ny=0;d=a+r}else{nx=0;ny=ly<0?-1:1;d=b+r}}}
   if(d<=0)continue;hit=1;const wx=o.c*nx+o.s*ny,wy=-o.s*nx+o.c*ny;c.x+=wx*d;c.y+=wy*d;if(c.vx!==undefined){const v=c.vx*wx+c.vy*wy;if(v<0){c.vx-=v*wx;c.vy-=v*wy}}}return hit}
 // blocks(x,y,z,m): is this point inside, or within m of, any piece (the camera test)
 function blocks(x,y,z,m=.16){for(const o of solids){if(z<o.z0-m||z>o.z1+m)continue;const dx=x-o.x,dy=y-o.y;if(abs(o.c*dx-o.s*dy)<o.hx+m&&abs(o.s*dx+o.c*dy)<o.hy+m)return true}return false}
 // stand a thing on a placed piece: dx, dy are in the piece's own frame (dy>0 is towards its front), dh is added to its heading
 function on(it,name,dx=0,dy=0,dh=0,q={}){const c=cos(it.h),sn=sin(it.h),z=it.z+topAt(it.name,dx/it.s,dy/it.s)*it.s+(q.lift||0);return put(name,it.x+c*dx+sn*dy,it.y-sn*dx+c*dy,z,it.h+dh,{shadow:.3,...q})}
 // the root position for a character sitting on seat i of n (left to right as he sits). In the `sit` clip his seat is .44 above the floor, his back .42 behind
 // the root and his heels .13 in front of it: he is put as far back as the back-rest and the front edge (heels clear of it) allow.
 function seat(it,i=0,n=1,q={}){const st=it.e.seat||{h:it.e.top??.45,front:it.e.max[1],back:it.e.min[1]},s=it.s,arm=q.arm??.16;
  const w=(it.e.max[0]-it.e.min[0])*s-2*arm*s,lx=((i+.5)/n-.5)*w,ly=max(st.back*s+(q.depth??.44),st.front*s-.09)+(q.forward||0),c=cos(it.h),sn=sin(it.h);
  return {x:it.x+c*lx+sn*ly,y:it.y-sn*lx+c*ly,z:max(0,it.z+st.h*s-(q.clipSeat??.45)),h:it.h,seatZ:it.z+st.h*s}}
 let pr,spr,vao,svao,count=0,solidCount=0,tex,aux,nrm;
 function build(program,LIGHTS){pr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec3 c;uniform mat4 vp;out vec3 w,n,uv;invariant gl_Position;void main(){w=a;n=b;uv=c;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n,uv;uniform vec3 eye;uniform highp sampler2DArray ptex,paux,pnrm;out vec4 frag;
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N; // the artist's relief: tangent-space normals, with the tangent frame taken from how the atlas lies on the surface
 vec3 p1=dFdx(w),p2=dFdy(w),Nm=texture(pnrm,vec3(uv.xy,min(uv.z,${(NP-1).toFixed(1)})),-.4).xyz*2.-1.;vec2 t1=dFdx(uv.xy),t2=dFdy(uv.xy);
 if(uv.z<${(NP-.5).toFixed(1)}){vec3 q2=cross(p2,N),q1=cross(N,p1),T=q2*t1.x+q1*t2.x,B=q2*t1.y+q1*t2.y;float m=max(dot(T,T),dot(B,B));if(m>0.){m=inversesqrt(m);N=normalize(T*m*Nm.x-B*m*Nm.y+N*max(Nm.z,.2));}}
 if(dot(V,N)<0.)N=normalize(N-V*dot(V,N)*1.02);
 vec3 base=texture(ptex,uv).rgb,m=texture(paux,uv).rgb;float gloss=m.r,metal=m.g,glow=m.b*3.;
 if(glow>1.8&&dot(base,vec3(.34))<.07)discard;                                   // the dark surround of a flame card
 vec3 sp;vec3 d=lights(w,N,V,mix(10.,90.,gloss*gloss),sp);
 float ao=.58+.42*smoothstep(0.,.45,w.z);                                         // things darken towards the floor, as the walls do
 vec3 spc=mix(vec3(1.),base*1.6+.08,metal)*gloss*gloss*(.5+1.3*metal);
 float fr=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.17,.15,.15)+d)*ao*(1.-.35*metal)+sp*spc*ao+base*metal*(vec3(.16,.13,.10)+d*.5+.3*fr)*(.55+.45*N.z)+base*fr*.12*d*gloss+base*glow*1.25;
 frag=vec4(grade(col,w,eye),1.);}`);
 spr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;uniform mat4 vp;out vec2 q;out vec4 k;void main(){q=b;k=c;gl_Position=vp*vec4(a,1.);}`,
 `in vec2 q;in vec4 k;out vec4 frag;void main(){float r=min(k.x,k.y)*.6;vec2 e=max(abs(q)-(k.xy-r),0.);float dd=length(e)-r,s=k.w*(1.-smoothstep(-k.z*.7,k.z,dd));frag=vec4(vec3(1.-s),1.);}`);
  vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V.concat(VL)),gl.STATIC_DRAW);solidCount=V.length/9;count=solidCount+VL.length/9;
  [[0,3,0],[1,3,12],[2,3,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
  svao=gl.createVertexArray();gl.bindVertexArray(svao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(S),gl.STATIC_DRAW);
  [[0,3,0],[1,2,12],[2,4,20]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);return count/3}
 // hitch (24 Dec): a page opened ahead (../systems/preload13.js) shares the graphics process with the scene being played: there each layer goes up once the last is in
 const ahead=()=>{const P=window.S13PRE;return !!(P&&P.on&&!P.woken&&P.soft)},gone=()=>window.S13PRE.idle(gl);
 async function load(){const mk=async(list,size)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(size)+1,gl.RGBA8,size,size,list.length);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   for(let l=0;l<list.length;l++){const im=new Image;im.src=list[l];await im.decode();if(ahead()){await gone();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t)}gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,im)}
   gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
  tex=await mk([...D.atlas,...(D.more||[]).flatMap(k=>k.atlas)],D.index.atlas);aux=await mk([...D.aux,...(D.more||[]).flatMap(k=>k.aux)],D.index.atlas/2);nrm=await mk(D.nrm,D.index.atlas)}
 // call after the engine has set vp, eye and the lights on props.pr
 function draw(){if(!count)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.uniform1i(pr.u.ptex,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,aux);gl.uniform1i(pr.u.paux,2);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,nrm);gl.uniform1i(pr.u.pnrm,3);gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,count)}
 // positions only, for a depth pass or a shadow map (pieces that hold a light are left out)
 function depth(){if(solidCount){gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,solidCount)}}
 function shadows(vp){if(!S.length)return;gl.useProgram(spr.p);gl.uniformMatrix4fv(spr.u.vp,false,vp);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);
  gl.bindVertexArray(svao);gl.drawArrays(gl.TRIANGLES,0,S.length/9);gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.BLEND);gl.depthMask(true)}
 return {put,on,seat,topAt,build,load,draw,depth,shadows,push,blocks,solids,maps,layers,get tex(){return tex},get pr(){return pr},boxes,tall,placed,index:P,get triangles(){return count/3}}}
