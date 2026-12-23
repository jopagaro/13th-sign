// ---------- the cars at the kerb ----------
// Baked car meshes (14 bytes a vertex, then the indices; ../courtyard/src/race_car.py and src/bake_car.py), drawn with the street's lamps.
// Nose west (-x) along the kerb, as the Beaumont page parks them: Aria's red one, then his, then the silver one that has been parked near his since
// Friday; Tripp's M6 further down in the dark. By twenty to eleven Aria has gone, and her car with her.
const CARS=(()=>{
 const NLT=16,carPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;uniform mat4 vp,model;out vec3 w,n,cl,o;flat out int k;
void main(){o=a*(32767./9000.);vec4 W=model*vec4(o,1.);w=W.xyz;n=mat3(model)*b;cl=c.rgb;k=int(c.a*255.+.5);gl_Position=vp*W;}`,`in vec3 w,n,cl,o;flat in int k;uniform vec3 eye,paint;uniform float own,tail;uniform vec4 clip,LP[${NLT}],LC[${NLT}];uniform int nl;out vec4 frag;
const vec3 FOG=vec3(.030,.038,.070);
vec3 env(vec3 r){float t=clamp(r.z*2.2,0.,1.);vec3 s=mix(vec3(.14,.14,.17),vec3(.03,.04,.07),sqrt(t))+vec3(.9,.55,.25)*.10*exp(-abs(r.z-.05)*12.);return r.z<0.?mix(s,vec3(.02,.02,.024),smoothstep(0.,-.2,r.z)):s;}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base=cl,emit=vec3(0.);float F0=0.,gl=.06,sh=20.;
 if(k==4){base=own>.5?cl*vec3(.95,.85,.8):paint;F0=.05;gl=.9;sh=110.;}else if(k==5){base=vec3(.015,.02,.03);F0=.08;gl=1.;sh=200.;}
 else if(k==2){base=vec3(.5,.51,.55);F0=.5;gl=1.;sh=80.;}else if(k==3){base*=.6;F0=.25;gl=.6;sh=30.;}else if(k==6){base*=.6;F0=.06;gl=.6;sh=80.;}
 else if(k==7){F0=.12;gl=.9;sh=90.;}else if(k==1){if(dot(cl,vec3(.33))>.35){base=cl*.85;F0=.05;gl=.9;sh=100.;}else{base*=.8;gl=.12;}}
 if(tail>0.&&k!=4&&k!=5&&cl.r>.4&&cl.g<.25&&o.y<-1.4)emit=vec3(1.,.06,.03)*2.6*tail;     // the tail lamps, lit
 if(tail>0.&&k!=4&&k!=5&&dot(cl,vec3(.33))>.6&&o.y>1.5&&o.z<.95)emit=vec3(1.,.95,.85)*1.6*tail;
 vec3 dif=vec3(.10,.115,.15)*(.55+.45*N.z)+vec3(.03),sp=vec3(0.);
 for(int i=0;i<${NLT};i++){if(i>=nl)break;vec3 l=LP[i].xyz-w;float r2=dot(l,l),R=LP[i].w;if(r2>R*R)continue;float x=clamp(1.-r2/(R*R),0.,1.),a=x*x/(1.+r2*.35);vec3 Ld=l*inversesqrt(r2),H=normalize(Ld+V);vec3 lc=LC[i].rgb;
  dif+=lc*a*max(dot(N,Ld),0.)*2.2;sp+=lc*a*pow(max(dot(N,H),0.),sh)*gl*2.;}
 float fr=F0+(1.-F0)*pow(1.-max(dot(N,V),0.),5.)*(F0>0.?.85:.1);float ao=smoothstep(-.05,.45,o.z)*.75+.25;
 vec3 col=base*dif*ao+env(reflect(-V,N))*fr*ao*1.6+sp+emit;
 col=mix(col,FOG,1.-exp(-length(eye-w)*.028));col=1.-exp(-col*1.42);col=pow(col,vec3(1.04,1.,.96));frag=vec4(col,1.);}`);
 // ----- the driver's door, cut out of the bodywork along its shut lines (as ../routes/leo/doors.js cuts the race cars: DOORCUT, clipPart) -----
 // In the car's own metres: x to the right, y ahead, z up; the driver sits on the left (x < 0). rear, front: the door's back and front edges (it hinges
 // at the front, hx out from the middle); lo: its foot; top: how high the bodywork's part of it goes; card: how far out the door card inside is.
 // The 911's numbers are Leo's e911 (the refined 911 is that rig baked), the berlinetta's Leo's aria.
 const DOORCUT={porsche:{rear:-.475,front:.605,lo:.27,top:1.0,card:.6,hx:.87},aria:{rear:-.405,front:.615,lo:.205,top:1.04,card:.6,hx:.95}};
 // one baked mesh (14 bytes a vertex) cut along the lines: a triangle that crosses one is cut in two there, new vertices between its ends. The left
 // door's skin and card (opaque, further out than card) and its side glass come away; everything else is the body. Returns the bytes and four index lists
 function cutDoor(d,m,D){const n=m.verts,V=new DataView(d.buffer,d.byteOffset,n*14),IX=new Uint32Array(d.slice(n*14).buffer),NV=[];
  const rec=i=>i<n?[V.getInt16(i*14,true),V.getInt16(i*14+2,true),V.getInt16(i*14+4,true),V.getInt8(i*14+6),V.getInt8(i*14+7),V.getInt8(i*14+8),V.getUint8(i*14+9),V.getUint8(i*14+10),V.getUint8(i*14+11),V.getUint8(i*14+12),V.getUint8(i*14+13)]:NV[i-n];
  const pos=i=>{const q=rec(i);return [q[0]/9000,q[1]/9000,q[2]/9000]};
  const F=[p=>D.front-p[1],p=>p[1]-D.rear,p=>p[2]-D.lo,p=>D.top-p[2]],cut=new Map();
  function cross(a,c,f){const k=a<c?a+'_'+c+'_'+f:c+'_'+a+'_'+f;if(cut.has(k))return cut.get(k);if(a>c)[a,c]=[c,a];const A=rec(a),C=rec(c),pa=pos(a),pc=pos(c),fa=F[f](pa)>0;let l=0,h=1;
   for(let j=0;j<20;j++){const q=(l+h)/2,p=pa.map((x,e)=>x+(pc[e]-x)*q);if((F[f](p)>0)===fa)l=q;else h=q}
   const q=(l+h)/2,o=A.map((x,e)=>Math.round(x+(C[e]-x)*q)),nl=hypot(o[3],o[4],o[5])||1;for(const e of [3,4,5])o[e]=Math.round(o[e]/nl*126);o[10]=A[10];
   const id=n+NV.length;NV.push(o);cut.set(k,id);return id}
  function halve(P,f){const I=[],O=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ia=F[f](pos(a))>0,ic=F[f](pos(c))>0;(ia?I:O).push(a);if(ia!==ic){const q=cross(a,c,f);I.push(q);O.push(q)}}return [I,O]}
  const fan=(P,l)=>{for(let i=1;i+1<P.length;i++)l.push(P[0],P[i],P[i+1])};
  const part=(i0,cnt,glass)=>{const body=[],door=[],lines=glass?[0,1,2]:[0,1,2,3];
   for(let i=i0;i<i0+cnt;i+=3){const T=[IX[i],IX[i+1],IX[i+2]],P=T.map(pos),cx=(P[0][0]+P[1][0]+P[2][0])/3,nx=(V.getInt8(T[0]*14+6)+V.getInt8(T[1]*14+6)+V.getInt8(T[2]*14+6))/378;
    const mine=glass?cx<-.5&&abs(nx)>.5:cx<-D.card;if(!mine){body.push(...T);continue}
    let ins=[T];for(const f of lines){const next=[];for(const Q of ins){const [I,O]=halve(Q,f);if(I.length>2)next.push(I);if(O.length>2)fan(O,body)}ins=next}
    for(const Q of ins)fan(Q,door)}return [body,door]};
  const [bo,dO]=part(m.opaque[0],m.opaque[1],0),[bg,dg]=part(m.glass[0],m.glass[1],1);
  const nv=n+NV.length,B=new Uint8Array(nv*14),W=new DataView(B.buffer);B.set(d.subarray(0,n*14));
  NV.forEach((o,j)=>{const at=(n+j)*14;for(let e=0;e<3;e++){W.setInt16(at+2*e,o[e],true);W.setInt8(at+6+e,o[3+e])}for(let e=0;e<5;e++)W.setUint8(at+9+e,o[6+e])});
  return {B,nv,lists:[Array.from(IX),[...bo,...bg],[...dO,...dg]]}}
 const mesh={},S=DATA.street||{},I=DATA.streetInfo||{};
 for(const name in I){const d=S[name],m=I[name];if(!d||!d.length)continue;const C=DOORCUT[name]?cutDoor(d,m,DOORCUT[name]):{B:d.subarray(0,m.verts*14),nv:m.verts,lists:[Array.from(new Uint32Array(d.slice(m.verts*14).buffer))]};
  const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,C.B,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,14,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,14,6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,14,10);
  const all=new Uint32Array(C.lists.reduce((a,l)=>a+l.length,0));let at=0;const R=C.lists.map(l=>{all.set(l,at);const r=[at*4,l.length];at+=l.length;return r});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,all,gl.STATIC_DRAW);gl.bindVertexArray(null);mesh[name]={v,R,D:DOORCUT[name]};S[name]=null}
 // the hinge, about the door's front edge: the back of the door swings out to the left
 const hingeM=(D,q)=>{const a=-1.05*q*q*(3-2*q),c=cos(a),s=sin(a),x=-D.hx,y=D.front;return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x-(c*x-s*y),y-(s*x+c*y),0,1])};
 const mul4=(A,B)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let v=0;for(let k=0;k<4;k++)v+=A[k*4+j]*B[i*4+k];o[i*4+j]=v}return o};
 // h: heading as the people's (0 along +y); nose west is -PI/2. The car's +y is its front
 const M=(x,y,h)=>{const c=cos(-h),s=sin(-h);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x,y,ZR_,1])};
 const KY=K0-1.08;
 const car=(id,name,x,paint,own=0,o={})=>({id,name,x,y:KY,h:-PI/2,paint,own,tail:0,door:0,doorTo:0,on:()=>true,...o,get M(){return M(this.x,this.y,this.h)}});
 const list=[car('aria','aria',-9.0,[.42,.012,.01],0,{on:()=>ARIA_CAR}),car('eli','porsche',1.75,[0,0,0],1),car('marina','aria',7.0,[.55,.56,.58]),car('tripp','v10',-15.0,[.5,.5,.52])];
 const by=Object.fromEntries(list.map(c=>[c.id,c]));
 // the lamps it is lit by: the street's own (zone 0)
 const L=lamps.filter(l=>l.z===OUT&&!l.tk).slice(0,NLT),LPv=new Float32Array(NLT*4),LCv=new Float32Array(NLT*4);L.forEach((l,i)=>{LPv.set([...l.p,l.r],i*4);LCv.set([...l.c.map(v=>v*l.i*.7),0],i*4)});
 // her tail lamps, when she has started the car (the mesh's own lamps are not told apart, so two small red glows ride with it)
 {const m=by.marina;for(const sd of [-1,1])glows.push({get p(){return [m.x-sin(m.h)*2.1+sd*.6*cos(m.h),m.y-cos(m.h)*2.1-sd*.6*sin(m.h),.8]},r:.2,c:[1,.12,.05],on:()=>m.tail>0})}
 // where a car is solid, for the player and the camera
 for(const c of list){const hw=.95,hl=2.25;c.box=[c.x-hl-.1,c.y-hw-.1,c.x+hl+.1,c.y+hw+.1];BOXES.push(c.box)}
 // where somebody stands to get in (behind the open door) and where they sit, in the car's metres (Leo's INOUT: the 911's, the berlinetta's)
 const INOUT={porsche:{stand:[-1.2,-.25],seat:[-.36,.1,-.2]},aria:{stand:[-1.3,-.22],seat:[-.39,.13,-.3]}};
 const pt=(c,lx,ly)=>[c.x+lx*cos(c.h)+ly*sin(c.h),c.y-lx*sin(c.h)+ly*cos(c.h)];
 return {list,by,INOUT,pt,
  step(dt){for(const k of list)k.door+=clamp(k.doorTo-k.door,-dt/.6,dt/.6)},
  draw(vp,eye,clip){gl.useProgram(carPr.p);gl.uniformMatrix4fv(carPr.u.vp,false,vp);gl.uniform3fv(carPr.u.eye,eye);gl.uniform4fv(carPr.u.clip,clip);gl.uniform4fv(carPr.u.LP,LPv);gl.uniform4fv(carPr.u.LC,LCv);gl.uniform1i(carPr.u.nl,L.length);
   for(const k of list){const m=mesh[k.name];if(!m||!k.on())continue;const M_=k.M;gl.uniformMatrix4fv(carPr.u.model,false,M_);gl.uniform3fv(carPr.u.paint,k.paint);gl.uniform1f(carPr.u.own,k.own);gl.uniform1f(carPr.u.tail,k.tail);gl.bindVertexArray(m.v);
    if(k.door>.002&&m.R.length>2){gl.drawElements(gl.TRIANGLES,m.R[1][1],gl.UNSIGNED_INT,m.R[1][0]);gl.uniformMatrix4fv(carPr.u.model,false,mul4(M_,hingeM(m.D,k.door)));gl.drawElements(gl.TRIANGLES,m.R[2][1],gl.UNSIGNED_INT,m.R[2][0])}
    else gl.drawElements(gl.TRIANGLES,m.R[0][1],gl.UNSIGNED_INT,m.R[0][0])}
   gl.bindVertexArray(null)}}})();
