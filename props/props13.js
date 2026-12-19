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
//
// Units are metres, Z up. Every prop's origin is on the floor at the centre of its footprint and it faces +Y
// ("hang" props: origin at the ceiling fixing; "wall" props: origin at the centre of the back, which goes against the wall).
function Props13(gl,D,o={}){
 const {sin,cos,min,max,abs,PI}=Math,R=o.radius??.28;
 const raw=atob(D.bin),bin=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i);
 const dv=new DataView(bin.buffer),P=D.index.props,cache={};
 // a prop's vertices as plain arrays (decoded once)
 function mesh(name){if(cache[name])return cache[name];const e=P[name];if(!e)throw Error('props13: no prop called '+name);const [vo,vn]=e.v,[io,inn]=e.i,p=new Float32Array(vn*3),n=new Float32Array(vn*3),t=new Float32Array(vn*3);
  for(let i=0;i<vn;i++){const b=vo+i*16;for(let k=0;k<3;k++){p[i*3+k]=e.min[k]+dv.getUint16(b+k*2,true)/65535*(e.max[k]-e.min[k]);n[i*3+k]=dv.getInt8(b+6+k)/127}t[i*3]=dv.getUint16(b+10,true)/65535;t[i*3+1]=dv.getUint16(b+12,true)/65535;t[i*3+2]=dv.getInt8(b+9)}
  return cache[name]={p,n,t,i:new Uint16Array(bin.buffer.slice(io,io+inn*2)),e}}
 // height of the prop's surface under a point of its own frame (the highest triangle a vertical line meets), for standing things on it
 function topAt(name,x,y){const m=mesh(name),p=m.p,ix=m.i;let best=-1e9;for(let k=0;k<ix.length;k+=3){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3,x0=p[a]-x,y0=p[a+1]-y,x1=p[b]-x,y1=p[b+1]-y,x2=p[c]-x,y2=p[c+1]-y;
   const d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(abs(d)<1e-12)continue;const u=(x1*y2-x2*y1)/d,v=(x2*y0-x0*y2)/d,w=1-u-v;if(u<0||v<0||w<0)continue;const z=u*p[a+2]+v*p[b+2]+w*p[c+2];if(z>best)best=z}
  return best>-1e8?best:m.e.max[2]}
 const V=[],S=[],placed=[],boxes=[],tall=[];
 // put(name,x,y,z,heading,{s:scale,solid,shadow,tilt,roll}) adds one copy to the scene and returns a handle
 function put(name,x,y,z=0,h=0,q={}){const m=mesh(name),e=m.e,s=q.s??1,c=cos(h),sn=sin(h),ct=cos(q.tilt||0),st=sin(q.tilt||0),cr=cos(q.roll||0),sr=sin(q.roll||0);
  // local -> world: roll about the prop's own Y, tilt about its X, then turn to the heading (local +Y -> (sin h, cos h))
  const M=[[cr,0,sr],[st*sr,ct,-st*cr],[-ct*sr,st,ct*cr]];
  const X=r=>[c*r[0]+sn*r[1],-sn*r[0]+c*r[1],r[2]],rot=v=>X([M[0][0]*v[0]+M[0][1]*v[1]+M[0][2]*v[2],M[1][0]*v[0]+M[1][1]*v[1]+M[1][2]*v[2],M[2][0]*v[0]+M[2][1]*v[1]+M[2][2]*v[2]]);
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],p=m.p,n=m.n,t=m.t;
  for(const i of m.i){const a=rot([p[i*3]*s,p[i*3+1]*s,p[i*3+2]*s]),b=rot([n[i*3],n[i*3+1],n[i*3+2]]),w=[a[0]+x,a[1]+y,a[2]+z];for(let k=0;k<3;k++){lo[k]=min(lo[k],w[k]);hi[k]=max(hi[k],w[k])}V.push(w[0],w[1],w[2],b[0],b[1],b[2],t[i*3],t[i*3+1],t[i*3+2])}
  const it={name,x,y,z,h,s,e,lo,hi,tris:m.i.length/3};placed.push(it);
  const floor=e.anchor==='floor',solid=q.solid??(floor&&z<.05&&hi[2]-lo[2]>.25);
  if(solid){boxes.push([lo[0]-R,lo[1]-R,hi[0]+R,hi[1]+R]);if(hi[2]>1.25)tall.push([lo[0]-.18,lo[1]-.18,hi[0]+.18,hi[1]+.18])}
  // a soft pool of shade where it stands
  if(q.shadow??floor){const hx=(e.max[0]-e.min[0])/2*s,hy=(e.max[1]-e.min[1])/2*s,g=min(.22,.1+.35*min(hx,hy)),k=q.shadow===true||q.shadow===undefined?(z<.05?.5:.38):q.shadow,zz=z+.012;
   const cn=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const [a,b] of cn){const lx=a*(hx+g),ly=b*(hy+g);S.push(x+c*lx+sn*ly,y-sn*lx+c*ly,zz,lx,ly,hx,hy,g,k)}}
  return it}
 // stand a thing on a placed piece: dx, dy are in the piece's own frame (dy>0 is towards its front), dh is added to its heading
 function on(it,name,dx=0,dy=0,dh=0,q={}){const c=cos(it.h),sn=sin(it.h),z=it.z+topAt(it.name,dx/it.s,dy/it.s)*it.s+(q.lift||0);return put(name,it.x+c*dx+sn*dy,it.y-sn*dx+c*dy,z,it.h+dh,{shadow:.3,...q})}
 // the root position for a character sitting on seat i of n (left to right as he sits); `hips` is how far the clip's hips sit behind its root
 function seat(it,i=0,n=1,q={}){const st=it.e.seat||{h:it.e.top??.45,front:it.e.max[1],back:it.e.min[1]},s=it.s,hips=q.hips??.42,arm=q.arm??.16;
  const w=(it.e.max[0]-it.e.min[0])*s-2*arm*s,lx=((i+.5)/n-.5)*w,ly=min((st.front*s+st.back*s)/2+hips,st.front*s+hips-.3)+(q.forward||0),c=cos(it.h),sn=sin(it.h);
  return {x:it.x+c*lx+sn*ly,y:it.y-sn*lx+c*ly,z:it.z+st.h*s-(q.clipSeat??.45),h:it.h,seatZ:it.z+st.h*s}}
 let pr,spr,vao,svao,count=0,tex,aux;
 function build(program,LIGHTS){pr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec3 c;uniform mat4 vp;out vec3 w,n,uv;void main(){w=a;n=b;uv=c;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n,uv;uniform vec3 eye;uniform highp sampler2DArray ptex,paux;out vec4 frag;
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 vec3 base=texture(ptex,uv).rgb,m=texture(paux,uv).rgb;float gloss=m.r,metal=m.g,glow=m.b*3.;
 if(glow>1.8&&dot(base,vec3(.34))<.07)discard;                                   // the dark surround of a flame card
 vec3 sp;vec3 d=lights(w,N,V,mix(10.,90.,gloss*gloss),sp);
 float ao=.58+.42*smoothstep(0.,.45,w.z);                                         // things darken towards the floor, as the walls do
 vec3 spc=mix(vec3(1.),base*1.6+.08,metal)*gloss*gloss*(.5+1.3*metal);
 float fr=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.17,.15,.15)+d)*ao*(1.-.35*metal)+sp*spc*ao+base*metal*(.10+.25*fr)*(.5+.5*N.z)+base*fr*.12*d*gloss+base*glow*1.25;
 frag=vec4(grade(col,w,eye),1.);}`);
 spr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;uniform mat4 vp;out vec2 q;out vec4 k;void main(){q=b;k=c;gl_Position=vp*vec4(a,1.);}`,
 `in vec2 q;in vec4 k;out vec4 frag;void main(){float r=min(k.x,k.y)*.6;vec2 e=max(abs(q)-(k.xy-r),0.);float dd=length(e)-r,s=k.w*(1.-smoothstep(-k.z*.7,k.z,dd));frag=vec4(vec3(1.-s),1.);}`);
  vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);count=V.length/9;
  [[0,3,0],[1,3,12],[2,3,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
  svao=gl.createVertexArray();gl.bindVertexArray(svao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(S),gl.STATIC_DRAW);
  [[0,3,0],[1,2,12],[2,4,20]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);return count/3}
 async function load(){const mk=async(list,size)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(size)+1,gl.RGBA8,size,size,list.length);
   for(let l=0;l<list.length;l++){const im=new Image;im.src=list[l];await im.decode();gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,im)}
   gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
  tex=await mk(D.atlas,D.index.atlas);aux=await mk(D.aux,D.index.atlas/2)}
 // call after the engine has set vp, eye and the lights on props.pr
 function draw(){if(!count)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.uniform1i(pr.u.ptex,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,aux);gl.uniform1i(pr.u.paux,2);gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,count)}
 function shadows(vp){if(!S.length)return;gl.useProgram(spr.p);gl.uniformMatrix4fv(spr.u.vp,false,vp);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);
  gl.bindVertexArray(svao);gl.drawArrays(gl.TRIANGLES,0,S.length/9);gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.BLEND);gl.depthMask(true)}
 return {put,on,seat,topAt,build,load,draw,shadows,get pr(){return pr},boxes,tall,placed,index:P,get triangles(){return count/3}}}
