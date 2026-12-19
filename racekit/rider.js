// ---------- rider.js: the skinned rider (Vera, and every other rider in her own colours) ----------
// Needs data.vera={info,bin} and the textures vera and verax (pack.py). Without them RIDER.on is false and the old riders are drawn as before.
// One mesh of 25,116 vertices with 25 bones, bound in the kit's tucked rest pose. The pose comes from the kit itself: from the part matrices that
// bike.js (riderPose) or the opening's keyframes set for parts 32 to 57 and 70 of parts.json, so every lean, tuck, hang-off and gesture drives her too.
// Vera's skeleton on the motorcycle.  riderBones(M) turns the race kit's part matrices (M[i], the frame of part i of parts.json inside the bike's
// suspension frame; a missing one means its rest pose) into one matrix per bone of the skinned rider.  Her own proportions are kept: the kit only
// says where the hips, head, hands and boots are and which way the knees and elbows point.
const RB=['pelvis','spine','chest','neck','head','clavL','clavR','uparmL','uparmR','foreL','foreR','handL','handR','fingL','fingR','tipL','tipR','thighL','thighR','shinL','shinR','footL','footR','visor','tail'];
function riderBones(M,get,J){ // J: rest joints in kit axes; returns {bone:[3x4 as 16]}
 const X=[1,0,0],Z=[0,0,1],col=(m,i)=>[m[4*i],m[4*i+1],m[4*i+2]],pos=m=>[m[12],m[13],m[14]],len=v=>hypot(...v);
 const frame=(z,x)=>{z=unit(z);const y=unit(cross(z,x)),q=cross(y,z);return [q,y,z]};                    // right-handed, z along the bone
 const fromTo=(a,ax,b,bx,p0,p1)=>{const A=frame(a,ax),B=frame(b,bx),R=[];for(let j=0;j<3;j++){for(let i=0;i<3;i++)R.push(B[0][i]*A[0][j]+B[1][i]*A[1][j]+B[2][i]*A[2][j]);R.push(0)}
  const o=[0,1,2].map(i=>p1[i]-(R[i]*p0[0]+R[4+i]*p0[1]+R[8+i]*p0[2]));return [...R,...o,1]};
 const two=(p1,p2,pole,r1,r2)=>{const u0=sub(p2,p1),d=min(len(u0),(r1+r2)*.9995),u=unit(u0),v=unit(sub(pole,mul(u,dot(pole,u)))),a=(r1*r1+d*d-r2*r2)/(2*d);return [add(p1,add(mul(u,a),mul(v,sqrt(max(1e-7,r1*r1-a*a))))),add(p1,mul(u,d))]};
 const turn=(R,p)=>mv(R,p).slice(0,3),dir=(m,v)=>sub(turn(m,v),pos(m));
 const out={},T=get(40),H=get(33),tx=unit(col(T,0)),tz=unit(col(T,2)),hip0=pos(T);
 // head: exactly where the kit puts the helmet
 const lean=sm(.2,1.1,Math.acos(clamp(tz[2],-1,1))),sat=min(1,(1-lean)/.64),hx=unit(col(H,0)),hz=unit(col(H,2)),HR=fromTo(Z,X,hz,hx,J.lid,pos(H)),hj=turn(HR,J.head);
 const long=1+.16*(1-sat),l1=len(sub(J.chest,J.spine))*long,l2=len(sub(J.neck,J.chest))*long,l3=len(sub(J.head,J.neck)),nk=sub(hj,mul(unit(add(mul(tz,.55),mul(hz,.45))),l3));
 // long: stretched over the tank the back opens up again to its full length; sat up it is the short one of poselib.shorten
 // pelvis: rolls forward with half the lean of the torso, further when sat up. She slides along the seat until her back just reaches the neck
 let pelvis=add(hip0,[0,-.056+.021*sat,-.002+.028*sat]),s0;
 for(let k=0;k<5;k++){
  const pz=unit(lerp(unit(lerp(Z,tz,.50)),unit(lerp(Z,unit(sub(nk,pelvis)),.74)),sat));out.pelvis=fromTo(Z,X,pz,tx,J.hip,pelvis);s0=turn(out.pelvis,J.spine);
  const ch=sub(nk,s0),n=len(ch),go=n-clamp(n,(l1+l2)*.945,(l1+l2)*.985),d=unit([0,ch[1],ch[2]*.2]);pelvis=add(pelvis,mul(d,clamp(go/max(.4,dot(d,unit(ch))),-.05,.05)))
 }
 const back=unit(cross(tx,sub(nk,s0))),[mid]=two(s0,nk,mul(back,dot(back,[0,-1,.6])>0?1:-1),l1,l2);
 // the spine bends as one curve: each part takes the mean direction of its two ends
 out.spine=fromTo(sub(J.chest,J.spine),X,sub(mid,s0),tx,J.spine,s0);
 out.chest=fromTo(sub(J.neck,J.chest),X,sub(nk,mid),tx,J.chest,mid);
 const hj2=hj;
 out.neck=fromTo(sub(J.head,J.neck),X,sub(hj2,nk),unit(lerp(tx,hx,.5)),J.neck,nk);
 out.head=fromTo(Z,X,hz,hx,J.head,hj2);
 const hshift=sub(turn(out.head,J.lid),pos(H));
 // visor: the kit turns its own about x by 0 (shut) to 1.05 (open)
 const V=get(36),va=max(0,atan2(V[6],V[5]))*.807/1.05;out.visor=mm(out.head,mm(tr(J.visor),mm(rx(va),tr(mul(J.visor,-1)))));
 // ponytail: comes out under the rim of the helmet and lies on her back, so its root rides on the chest; the kit's ponytail only adds its sway and lift
 const Q=get(38),q0=unit([0,-.072,-.109]),qw=dir(out.head,[0,1,2].map(i=>Q[4+i]*q0[1]+Q[8+i]*q0[2])),tn=dir(out.chest,[0,-1,0]),tc=dir(out.chest,X);
 out.tail=fromTo([-.074,-.036,-.200],X,unit(add(add(dir(out.chest,[0,0,-1]),mul(tn,.10+.22*max(0,dot(qw,tn)))),mul(tc,.6*dot(qw,tc)))),tc,J.tail,turn(out.chest,[0,-.088,1.135]));
 for(const s of [-1,1]){
  const L=s<0,k=L?'L':'R',arm=L?46:49,leg=L?52:55,m=p=>L?p:[-p[0],p[1],p[2]],Hn=get(arm+2),R0=get.rest(arm+2),away=sm(.02,.10,len(sub(pos(Hn),pos(R0))));
  // hand: y of the kit's hand points along the fingers, z out of its back; on the grip our own directions wrap the bar
  const bar=[s*.9276,-.3728,-.026],gb=unit([s*.16,-.42,.90]),gf=unit(cross(mul(bar,s),gb)).map(v=>v),gf2=gf[1]>0?gf:mul(gf,-1);
  const f=unit(lerp(gf2,unit(col(Hn,1)),away)),b0=lerp(gb,unit(col(Hn,2)),away),b=unit(sub(b0,mul(f,dot(b0,f))));
  const grip=add([s*.2675,.3615,.9155],[0,0,0]),onbar=add(grip,add(mul(gf2,-J.palm[0]),mul(gb,J.palm[1])));
  const free=add(add(pos(Hn),hshift),add(add(mul(f,-.112),mul(b,.018)),mul(hx,s*.022*away)));
  let wr=lerp(onbar,free,away);
  // shoulder: reaches forward when the bar is far away
  const r1=len(sub(J.elbow,J.shoulder)),r2=len(sub(J.wrist,J.elbow));
  let sh=turn(out.chest,m(J.shoulder));const c0=turn(out.chest,m(J.clav)),gap=sub(wr,sh),over=max(0,len(gap)-(r1+r2)*.93);sh=add(sh,mul(unit(gap),min(.045,over)));
  const rx0=m([0,1,0]);
  out['clav'+k]=fromTo(sub(m(J.shoulder),m(J.clav)),[0,1,0],sub(sh,c0),dir(out.chest,[0,1,0]),m(J.clav),c0);
  const a1=pos(get(arm)),e1=pos(get(arm+1)),pole=sub(e1,mul(add(a1,pos(Hn)),.5)),[el,wr2]=two(sh,wr,pole,r1,r2);wr=wr2;
  // arms: no roll data, so the elbow hinge is the plane of the arm
  const h1=unit(cross(sub(el,sh),sub(wr,el))),u0=sub(m(J.elbow),m(J.shoulder)),f0=sub(m(J.wrist),m(J.elbow)),h0=unit(cross(u0,f0));
  out['uparm'+k]=fromTo(u0,h0,sub(el,sh),h1,m(J.shoulder),sh);
  const hb0=m(J.handB),hf0=m(J.handF);
  // forearm: half of the hand's roll
  const fr=fromTo(f0,h0,sub(wr,el),h1,m(J.elbow),el),bn=dir(fr,hb0),fd=unit(sub(wr,el)),pa=unit(sub(bn,mul(fd,dot(bn,fd)))),pb=unit(sub(b,mul(fd,dot(b,fd)))),an=atan2(dot(cross(pa,pb),fd),dot(pa,pb)),rot=v=>add(add(mul(v,cos(an*.5)),mul(cross(fd,v),sin(an*.5))),mul(fd,dot(fd,v)*(1-cos(an*.5))));
  out['fore'+k]=fromTo(f0,h0,sub(wr,el),rot(h1),m(J.elbow),el);
  out['hand'+k]=fromTo(hf0,hb0,f,b,m(J.wrist),wr);
  // fingers are modelled round the grip; they open when the hand is off the bar
  const hinge=(p,a)=>{const ax=unit(cross(hb0,hf0)),q=m(p),c=cos(a),s_=sin(a),[x,y,z]=ax,C=1-c;return mm(tr(q),mm([x*x*C+c,y*x*C+z*s_,z*x*C-y*s_,0,x*y*C-z*s_,y*y*C+c,z*y*C+x*s_,0,x*z*C+y*s_,y*z*C-x*s_,z*z*C+c,0,0,0,0,1],tr(mul(q,-1))))};
  out['fing'+k]=mm(out['hand'+k],hinge(J.knuckle,-.75*away));out['tip'+k]=mm(out['fing'+k],hinge(J.midfinger,-1.15*away));
  // leg
  const hp=turn(out.pelvis,m(J.thigh)),Bt=get(leg+2),by=unit(col(Bt,1)),bz=unit(col(Bt,2)),bx=unit(col(Bt,0)),ank=add(pos(Bt),add(mul(bz,.012),mul(by,-.012)));
  const a2=pos(get(leg)),e2=pos(get(leg+1)),kp=sub(e2,mul(add(a2,pos(Bt)),.5)),[kn,an2]=two(hp,ank,kp,len(sub(J.knee,J.thigh)),len(sub(J.ankle,J.knee)));
  const t0=sub(m(J.knee),m(J.thigh)),s00=sub(m(J.ankle),m(J.knee)),k1=unit(cross(sub(an2,kn),sub(kn,hp))),k0=[1,0,0],kx=dot(k1,[1,0,0])<0?mul(k1,-1):k1;
  out['thigh'+k]=fromTo(t0,k0,sub(kn,hp),kx,m(J.thigh),hp);out['shin'+k]=fromTo(s00,k0,sub(an2,kn),kx,m(J.knee),kn);
  const toe=[s*.10,1,0];
  out['foot'+k]=fromTo(Z,m(J.footX),bz,unit(add(bx,mul(by,-s*-.10))),m(J.ankle),an2);
 }
 return out}

const RIDER=(()=>{
 const V=data.vera;if(!V)return {on:false,part:()=>false};
 const I=V.info,b=decode(V.bin),vao=gl.createVertexArray(),ib=b.subarray(I.v*24),IDX=I.lods;V.bin=null;
 gl.bindVertexArray(vao);buff(b.subarray(0,I.v*24));
 attr(0,3,gl.SHORT,24,0);attr(1,2,gl.UNSIGNED_BYTE,24,6);attr(2,4,gl.BYTE,24,8,true);attr(3,2,gl.UNSIGNED_SHORT,24,12,true);attr(4,4,gl.UNSIGNED_BYTE,24,16);attr(5,4,gl.UNSIGNED_BYTE,24,20,true);
 buff(ib,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
 const pr=program(`
layout(location=0) in vec3 a;layout(location=1) in vec2 ak;layout(location=2) in vec4 b;layout(location=3) in vec2 uv;layout(location=4) in vec4 jt;layout(location=5) in vec4 wt;
uniform mat4 vp,root;uniform float flatter;uniform vec4 B[50];out vec3 w,n,l;out vec2 v;out float ao;flat out int k;
// dual quaternions: elbows, knees and waist keep their volume when they bend
void main(){vec4 q=vec4(0.),d=vec4(0.),q0=B[2*int(jt.x)];for(int i=0;i<4;i++){int j=2*int(jt[i]);float s=wt[i]*(dot(B[j],q0)<0.?-1.:1.);q+=B[j]*s;d+=B[j+1]*s;}
 float m=length(q);q/=m;d/=m;l=a/9000.;vec3 g=vec3(abs(l.x),l.yz)-vec3(.062,-.151,.902);vec3 bl=l-b.xyz*(flatter*.030*exp(-dot(g,g)/.0052));vec3 o=bl+2.*cross(q.xyz,cross(q.xyz,bl)+q.w*bl)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
 vec4 p=root*vec4(o,1.);w=p.xyz;n=mat3(root)*(b.xyz+2.*cross(q.xyz,cross(q.xyz,b.xyz)+q.w*b.xyz));v=uv;ao=ak.x/255.;k=int(ak.y);gl_Position=vp*p;}`,`
in vec3 w,n,l;in vec2 v;in float ao;flat in int k;
uniform vec3 eye;uniform vec4 haze,dye;uniform float lamp,blink,open,close;uniform sampler2D actors,leather,bay,academy,vera,verax;out vec4 frag;
void main(){
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 vec2 dx=dFdx(v),dy=dFdy(v);vec3 px=dFdx(w),py=dFdy(w),base;float g=.2,alpha=1.,paint=0.,occ=mix(.30,1.,ao),wet=0.;
 if(k==0||k==1){
  base=texture(vera,v).rgb;vec3 x=texture(verax,v).rgb;g=x.g;
  if(k==0&&close>.02){ // seams, piping, ribs and wrinkles stand out of the surface
   float hx=texture(verax,v+dx).r-x.r,hy=texture(verax,v+dy).r-x.r;vec3 r1=cross(py,N),r2=cross(N,px);float d=dot(px,r1);
   vec3 q=sign(d)*(hx*r1+hy*r2)*.0065*close;float lq=length(q),ld=abs(d);q*=min(1.,.75*ld/max(lq,1e-12));N=normalize(ld*N-q);
   float gr=texture(leather,v*vec2(27.,18.)).r;base*=.90+.20*gr;g*=.8+.4*gr;
  }
  if(k==1){paint=smoothstep(.3,.75,g);base*=mix(vec3(1.),vec3(.80,.78,.66),x.b);}
  if(dye.w>0.){ // another rider: leathers and lid in her colours
   float L=dot(base,vec3(.33));
   if(k==0)base=mix(base,dye.w>2.5?dye.rgb*(.35+1.1*L):dye.rgb*(.15+1.15*L),x.b);
   else base=mix(base,dye.w>2.5?vec3(.80,.78,.72)*(.75+L):dye.rgb*.62,x.b);
  }
 }else if(k==2){if(dye.w>2.5)discard;base=texture(vera,v).rgb*.8;g=.5;wet=1.;}
 else if(k==3){vec2 q=vec2(l.x+l.y*.6,l.z)*1400.;base=vec3(.060,.058,.064)*(.8+.35*sin(q.x)*sin(q.y));g=.05;occ*=.85;}
 else if(k==6){base=vec3(.025,.035,.05);g=1.;occ=1.;}
 else{
  vec2 t=v*vec2(1774.,887.);
  vec2 p=t-vec2(1334.,329.);p.x=abs(p.x)-67.;float a=clamp(1.-pow(abs(p.x)/32.,2.),0.,1.),d=p.y+p.x*.083;bool lid=false;
  if(d<10.*a&&d>-12.*a&&a>0.){if(d<(-12.+21.*blink)*a){t.y-=13.+d;lid=true;}else if(d<(-10.+21.*blink)*a)t.y-=2.;}
  base=texture(actors,t/vec2(1774.,887.)).rgb;g=k==5&&!lid?.75:.10;occ=k==5?.95:mix(.62,1.,ao);
 }
 float f=1.-clamp(dot(N,V),0.,1.),edge=f*f*f;vec3 R=reflect(-V,N);
 float warm=clamp(dot(N,normalize(vec3(.57,.55,.7))),0.,1.),moon=max(0.,dot(N,normalize(vec3(-.44,-.52,.74))));
 vec3 light=(vec3(.50,.50,.60)*occ+vec3(.62,.48,.33)*warm*mix(.55,1.,ao)+vec3(.30,.37,.52)*moon*mix(.6,1.,ao)+.15*lamp);
 vec3 col=base*light;
 // leather: a broad soft sheen; lacquer, glass and eyes mirror the night
 vec3 h1=normalize(vec3(.58,.53,.56)),h2=normalize(vec3(-.52,-.63,.58));float sh=mix(5.,26.,g);
 vec3 s=vec3(1.,.74,.46)*pow(max(0.,dot(R,h1)),sh)+vec3(.55,.70,1.)*pow(max(0.,dot(R,h2)),sh);
 if(k!=6)col+=s*(g*g*.42+g*.07)*occ*(wet>0.?base*2.2+.05:vec3(1.))+edge*g*vec3(.20,.24,.34)*occ;
 if(paint>0.||k==6||k==5){
  vec2 st=vec2(atan(R.x,R.y)*.3183+.5,clamp(.477-R.z*.48,.01,.98));
  vec3 env=mix(textureLod(academy,st,3.6).rgb,textureLod(bay,st,3.2).rgb,smoothstep(0.,80.,w.y));
  float line=smoothstep(.0,.03,R.z-.1)*(1.-smoothstep(.15,.3,R.z));
  vec3 hi=vec3(1.,.72,.42)*pow(max(0.,dot(R,h1)),60.)+vec3(.65,.79,1.)*pow(max(0.,dot(R,h2)),70.);
  float m=k==6?1.:k==5?.35:paint*.45;col+=m*(env*(.22+edge)+line*vec3(.24,.32,.45)*.7+hi*(1.2+lamp))*occ;
 }
 if(k==6){alpha=clamp(mix(dye.w>1.5?.90:.46,.22,open)+edge*.45,0.,.96);}
 float fog=smoothstep(26.,haze.w,length(eye-w));frag=vec4(mix(col,haze.rgb,fog),alpha);
}`);
 const BM=new Float32Array(200);
 // rotation and translation of a bone as a dual quaternion
 const dq=(m,i)=>{const [a,b,c,,d,e,f,,g,h,k]=m,t=a+e+k;let q;if(t>0){const s=2*sqrt(t+1);q=[(f-h)/s,(g-c)/s,(b-d)/s,s/4]}else if(a>e&&a>k){const s=2*sqrt(1+a-e-k);q=[s/4,(d+b)/s,(g+c)/s,(f-h)/s]}else if(e>k){const s=2*sqrt(1+e-a-k);q=[(d+b)/s,s/4,(h+f)/s,(g-c)/s]}else{const s=2*sqrt(1+k-a-e);q=[(g+c)/s,(h+f)/s,s/4,(b-d)/s]}
  const n=hypot(...q),[x,y,z,w]=q.map(v=>v/n),X=m[12]/2,Y=m[13]/2,Z=m[14]/2;BM.set([x,y,z,w,X*w+Y*z-Z*y,Y*w+Z*x-X*z,Z*w+X*y-Y*x,-X*x-Y*y-Z*z],i*8)},AT=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const part=i=>i>=32&&i<=57&&pts[i].base===20||i===70;
 // get(i): matrix of part i inside the suspension frame (33 and down) or inside its parent; rest pose where the pose says nothing
 function pose(root,M,from,t){
  const get=i=>{const a=M[i]||pts[i].rest;return from&&t<1?AT(from[i]||pts[i].rest,a,t):a};get.rest=i=>pts[i].rest;
  const out=riderBones(null,get,I.joints);RB.forEach((n,i)=>dq(mm(out[n],I.inv[i]),i));return out}
 const names=['actors','leather','bay','academy','vera','verax'];
 // o: {dye:[r,g,b,kind], d: metres from the camera, lamp, blink, open (visor 0..1), head:false to leave the head out}. Call glass() later, with blending on.
 function draw(root,M,air,o={}){
  if(!textures.vera)return null;
  pose(root,M,o.from,o.t??1);const keep=o.glass===false?null:BM.slice(),lod=o.d<11?0:o.d<34?1:2,set=()=>{
   const u=use(pr,names);gl.uniform4f(u.haze,air[1],air[2],air[3],max(120,air[0]));const D=o.dye||[0,0,0,0];gl.uniform4f(u.dye,D[0],D[1],D[2],D[3]);gl.uniform1f(u.lamp,o.lamp||0);gl.uniform1f(u.flatter,D[3]>2.5?1:0);gl.uniform1f(u.blink,o.blink||0);gl.uniform1f(u.open,o.open||0);gl.uniform1f(u.close,1-sm(9,30,o.d||0));gl.bindVertexArray(vao);return u};
  const u=set(),run=k=>{const [s,n]=IDX[lod][k];if(n)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,s*2)};gl.uniform4fv(u['B[0]'],BM);gl.uniformMatrix4fv(u.root,false,root);
  run(0);if(o.head!==false)run(1);
  return o.head===false?null:()=>{const u=set();gl.uniform4fv(u['B[0]'],keep);gl.uniformMatrix4fv(u.root,false,root);gl.enable(gl.CULL_FACE);gl.frontFace(FLIP?gl.CCW:gl.CW);run(2);gl.disable(gl.CULL_FACE);gl.frontFace(gl.CCW)}
 }
 const FLIP=0;
 return {on:true,player:true,part,draw,pose,bones:RB}
})();
