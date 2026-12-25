// ---------- rider.js: the new cast in the races: whoever rides a motorcycle, and whoever sits at a wheel ----------
// Needs data.cast={name:{info,bin}} and one picture for each of them, c_<name> (castkit/race.py makes them, pack.py packs the ones a road needs).
// Everybody has the skeleton and the proportions of their own model. RIDER.on is false without a rider in data.cast.
// On the motorcycle the pose comes from the kit itself: from the part matrices that bike.js (riderPose) or the opening's keyframes set for parts 32 to 57
// and 70 of parts.json, so every lean, tuck, hang-off and gesture drives them too. riderBones(get,J) turns those (get(i), the frame of part i inside the
// bike's suspension frame) into one matrix per bone; J are the person's own joints at rest. The kit only says where the hips, head, hands and boots are
// and which way the knees and elbows point; hands close on the bars, boots stand on the pegs. At the wheel there are five poses, blended by the steering.
function riderBones(get,J){
 const X=[1,0,0],Z=[0,0,1],col=(m,i)=>[m[4*i],m[4*i+1],m[4*i+2]],pos=m=>[m[12],m[13],m[14]],len=v=>hypot(...v);
 const frame=(z,x)=>{z=unit(z);const y=unit(cross(z,x)),q=cross(y,z);return [q,y,z]};                    // right-handed, z along the bone
 const fromTo=(a,ax,b,bx,p0,p1)=>{const A=frame(a,ax),B=frame(b,bx),R=[];for(let j=0;j<3;j++){for(let i=0;i<3;i++)R.push(B[0][i]*A[0][j]+B[1][i]*A[1][j]+B[2][i]*A[2][j]);R.push(0)}
  const o=[0,1,2].map(i=>p1[i]-(R[i]*p0[0]+R[4+i]*p0[1]+R[8+i]*p0[2]));return [...R,...o,1]};
 const two=(p1,p2,pole,r1,r2)=>{const u0=sub(p2,p1),d=min(len(u0),(r1+r2)*.9995),u=unit(u0),v=unit(sub(pole,mul(u,dot(pole,u)))),a=(r1*r1+d*d-r2*r2)/(2*d);return [add(p1,add(mul(u,a),mul(v,sqrt(max(1e-7,r1*r1-a*a))))),add(p1,mul(u,d))]};
 const turn=(R,p)=>mv(R,p).slice(0,3),dir=(m,v)=>sub(turn(m,v),pos(m));
 const out={},T=get(40),H=get(33),tx=unit(col(T,0)),tz=unit(col(T,2)),hip0=pos(T);
 // head: exactly where the kit puts the helmet
 const lean=sm(.2,1.1,Math.acos(clamp(tz[2],-1,1))),sat=min(1,(1-lean)/.64),hx=unit(col(H,0)),hz=unit(col(H,2)),HR=fromTo(Z,X,hz,hx,J.lid,pos(H)),hj=turn(HR,J.head);
 const l1=len(sub(J.chest,J.spine)),l2=len(sub(J.neck,J.chest)),l3=len(sub(J.head,J.neck)),nk=sub(hj,mul(unit(add(mul(tz,.55),mul(hz,.45))),l3));
 // pelvis: rolls forward with half the lean of the torso, further when sat up. It slides along the seat until the back just reaches the neck
 let pelvis=add(hip0,[0,-.056+.021*sat,.012+.028*sat]),s0;
 for(let k=0;k<5;k++){
  const pz=unit(lerp(unit(lerp(Z,tz,.68)),unit(lerp(Z,unit(sub(nk,pelvis)),.74)),sat));out.pelvis=fromTo(Z,X,pz,tx,J.hip,pelvis);s0=turn(out.pelvis,J.spine);
  const ch=sub(nk,s0),n=len(ch),go=n-clamp(n,(l1+l2)*.945,(l1+l2)*.985),d=unit([0,ch[1],ch[2]*.2]);pelvis=add(pelvis,mul(d,clamp(go/max(.4,dot(d,unit(ch))),-.05,.05)))
 }
 const back=unit(cross(tx,sub(nk,s0))),[mid]=two(s0,nk,mul(back,dot(back,[0,-1,.6])>0?1:-1),l1,l2);
 // the spine bends as one curve: each part takes the mean direction of its two ends
 out.spine=fromTo(sub(J.chest,J.spine),X,sub(mid,s0),tx,J.spine,s0);
 out.chest=fromTo(sub(J.neck,J.chest),X,sub(nk,mid),tx,J.chest,mid);
 out.neck=fromTo(sub(J.head,J.neck),X,sub(hj,nk),unit(lerp(tx,hx,.5)),J.neck,nk);
 out.head=out.lid=fromTo(Z,X,hz,hx,J.head,hj);
 // visor: the kit turns its own about x by 0 (shut) to 1.05 (open)
 const V=get(36),va=max(0,atan2(V[6],V[5]))*.95;out.visor=mm(out.head,mm(tr(J.visor),mm(rx(va),tr(mul(J.visor,-1)))));
 // ponytail: comes out under the rim of the helmet and lies along the back; the kit's ponytail adds its sway and lift
 if(J.tail){
  const Q=get(38),q0=unit([0,-.072,-.109]),qw=unit(dir(out.head,[0,1,2].map(i=>Q[4+i]*q0[1]+Q[8+i]*q0[2]))),bk=dir(out.chest,[0,-1,0]),L=len(sub(J.tail[1],J.tail[0]));
  // it follows the curve of the back, and streams above it with the wind of the kit's own tail
  const lift=.05+.10*clamp(dot(qw,bk),0,1),side=dot(qw,dir(out.chest,X)),B=(b,z,y=-.150)=>turn(out[b],[0,y,z]),c=J.chest[2],aim=[B('chest',c+.10),B('chest',c-.02),B('spine',c-.14)];let p=turn(out.head,J.tail[0]);
  for(let k=0;k<3;k++){const d=unit(add(sub(add(aim[k],mul(bk,lift*[.5,1,1.6][k])),p),mul(dir(out.chest,X),side*[.02,.06,.12][k])));out['tail'+(k+1)]=fromTo([0,0,-1],X,d,dir(out.head,X),J.tail[k],p);p=add(p,mul(d,L))}
 }
 for(const s of [-1,1]){
  const L=s<0,k=L?'L':'R',arm=L?46:49,leg=L?52:55,m=p=>L?p:[-p[0],p[1],p[2]],ma=p=>L?p:[p[0],-p[1],-p[2]],Hn=get(arm+2),R0=get.rest(arm+2),away=sm(.02,.10,len(sub(pos(Hn),pos(R0))));
  // hand: y of the kit's hand points along the fingers, z out of its back; on the grip our own directions wrap the bar
  const bar=[s*.9276,-.3728,-.026],gb=unit([s*.16,-.42,.90]),gf=unit(cross(mul(bar,s),gb)),gf2=gf[1]>0?gf:mul(gf,-1);
  const f=unit(lerp(gf2,unit(col(Hn,1)),away)),b0=lerp(gb,unit(col(Hn,2)),away),b=unit(sub(b0,mul(f,dot(b0,f))));
  const grip=[s*.2675,.3615,.9155],onbar=add(grip,add(mul(gf2,-J.palm[0]),mul(gb,J.palm[1])));
  const free=add(pos(Hn),add(add(mul(f,-J.palm[0]-.030),mul(b,.018)),mul(hx,s*.022*away)));
  let wr=lerp(onbar,free,away);
  // shoulder: reaches forward when the bar is far away
  const r1=len(sub(J.elbow,J.shoulder)),r2=len(sub(J.wrist,J.elbow));
  let sh=turn(out.chest,m(J.shoulder));const c0=turn(out.chest,m(J.clav)),gap=sub(wr,sh),over=max(0,len(gap)-(r1+r2)*.93);sh=add(sh,mul(unit(gap),min(.045,over)));
  out['clav'+k]=fromTo(sub(m(J.shoulder),m(J.clav)),[0,1,0],sub(sh,c0),dir(out.chest,[0,1,0]),m(J.clav),c0);
  const a1=pos(get(arm)),e1=pos(get(arm+1)),pole=sub(e1,mul(add(a1,pos(Hn)),.5)),[el,wr2]=two(sh,wr,pole,r1,r2);wr=wr2;
  // the elbow hinge is the plane of the arm; hingeA and hingeF are that axis at rest, for the upper arm and the forearm
  const h1=unit(cross(sub(el,sh),sub(wr,el))),u0=sub(m(J.elbow),m(J.shoulder)),f0=sub(m(J.wrist),m(J.elbow));
  out['uparm'+k]=fromTo(u0,ma(J.hingeA),sub(el,sh),h1,m(J.shoulder),sh);
  const hb0=m(J.handB),hf0=m(J.handF);
  // forearm: half of the hand's roll
  const fr=fromTo(f0,ma(J.hingeF),sub(wr,el),h1,m(J.elbow),el),bn=dir(fr,hb0),fd=unit(sub(wr,el)),pa=unit(sub(bn,mul(fd,dot(bn,fd)))),pb=unit(sub(b,mul(fd,dot(b,fd)))),an=atan2(dot(cross(pa,pb),fd),dot(pa,pb)),rot=v=>add(add(mul(v,cos(an*.5)),mul(cross(fd,v),sin(an*.5))),mul(fd,dot(fd,v)*(1-cos(an*.5))));
  out['fore'+k]=fromTo(f0,ma(J.hingeF),sub(wr,el),rot(h1),m(J.elbow),el);
  out['hand'+k]=out['thumb'+k]=fromTo(hf0,hb0,f,b,m(J.wrist),wr);
  // fingers are modelled round the grip; they open when the hand is off the bar
  const hinge=(p,a)=>{const ax=unit(cross(hb0,hf0)),q=m(p),c=cos(a),s_=sin(a),[x,y,z]=ax,C=1-c;return mm(tr(q),mm([x*x*C+c,y*x*C+z*s_,z*x*C-y*s_,0,x*y*C-z*s_,y*y*C+c,z*y*C+x*s_,0,x*z*C+y*s_,y*z*C-x*s_,z*z*C+c,0,0,0,0,1],tr(mul(q,-1))))};
  out['fing'+k]=mm(out['hand'+k],hinge(J.knuckle,-.62*away));out['tip'+k]=mm(out['fing'+k],hinge(J.midfinger,-1.25*away));
  // leg
  const hp=turn(out.pelvis,m(J.thigh)),Bt=get(leg+2),by=unit(col(Bt,1)),bz=unit(col(Bt,2)),ank=add(pos(Bt),add(mul(bz,.012),mul(by,-.012)));
  const a2=pos(get(leg)),e2=pos(get(leg+1)),kp=sub(e2,mul(add(a2,pos(Bt)),.5)),[kn,an2]=two(hp,ank,kp,len(sub(J.knee,J.thigh)),len(sub(J.ankle,J.knee)));
  const k1=unit(cross(sub(an2,kn),sub(kn,hp))),kx=dot(k1,X)<0?mul(k1,-1):k1;
  out['thigh'+k]=fromTo(sub(m(J.knee),m(J.thigh)),X,sub(kn,hp),kx,m(J.thigh),hp);out['shin'+k]=fromTo(sub(m(J.ankle),m(J.knee)),X,sub(an2,kn),kx,m(J.knee),kn);
  out['foot'+k]=out['toe'+k]=fromTo(Z,m(J.footF),bz,by,m(J.ankle),an2);
 }
 return out}

const RIDER=(()=>{
 const C=data.cast;if(!C)return {on:false,part:()=>false};
 const who={};let N=0;
 for(const [n,q] of Object.entries(C)){
  const I=q.info,b=decode(q.bin),moves=I.at?new Int16Array(b.slice(I.at).buffer):null,vao=gl.createVertexArray();q.bin=null;N=I.bones.length;
  gl.bindVertexArray(vao);buff(b.subarray(0,I.v*24));
  attr(0,3,gl.SHORT,24,0);attr(1,2,gl.UNSIGNED_BYTE,24,6);attr(2,4,gl.BYTE,24,8,true);attr(3,2,gl.UNSIGNED_SHORT,24,12,true);attr(4,4,gl.UNSIGNED_BYTE,24,16);attr(5,4,gl.UNSIGNED_BYTE,24,20,true);
  buff(b.subarray(I.v*24,I.at||b.length),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
  who[n]={vao,I,moves,tex:'c_'+n,head:['head','lid'].map(b=>I.bones.indexOf(b))};
  if(moves&&!I.nape)joints(I,moves)
 }
 // motion-player: somebody packed without the neck's joints (the f_* pavement folk) gets them from their own moves, so they can turn their heads
 // like the cast (face, below): each joint is the one point that the two bones either side of it carry to the same place in every frame
 function joints(I,m){const B=I.bones,W=8*B.length,F=floor(m.length/W),ix=k=>B.indexOf(k),[c,n,h]=['chest','neck','head'].map(ix);if(c<0||n<0||h<0||F<8)return;
  const rt=o=>{let [x,y,z,w]=[m[o],m[o+1],m[o+2],m[o+3]],[dx,dy,dz,dw]=[m[o+4],m[o+5],m[o+6],m[o+7]];const l=hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;dx/=l;dy/=l;dz/=l;dw/=l;
   return [[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],
    [2*(w*dx-dw*x+y*dz-z*dy),2*(w*dy-dw*y+z*dx-x*dz),2*(w*dz-dw*z+x*dy-y*dx)]]};
  const at=(a,b)=>{const M=new Float64Array(9),r=[0,0,0];
   for(let f=0;f<F;f++){const [Ra,ta]=rt(f*W+a*8),[Rb,tb]=rt(f*W+b*8);
    const A=[0,1,2].map(i=>[0,1,2].map(j=>Ra[i*3+j]-Rb[i*3+j])),d=[ta[0]-tb[0],ta[1]-tb[1],ta[2]-tb[2]];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=A[k][i]*A[k][j];M[i*3+j]+=s}
    for(let i=0;i<3;i++)for(let k=0;k<3;k++)r[i]-=A[k][i]*d[k]}
   const [a0,a1,a2,b0,b1,b2,c0,c1,c2]=M,det=a0*(b1*c2-b2*c1)-a1*(b0*c2-b2*c0)+a2*(b0*c1-b1*c0),tr=a0+b1+c2;if(!(det>1e-4*tr*tr*tr))return null;
   const inv=[(b1*c2-b2*c1),-(a1*c2-a2*c1),(a1*b2-a2*b1),-(b0*c2-b2*c0),(a0*c2-a2*c0),-(a0*b2-a2*b0),(b0*c1-b1*c0),-(a0*c1-a1*c0),(a0*b1-a1*b0)];
   return [0,1,2].map(i=>(inv[i*3]*r[0]+inv[i*3+1]*r[1]+inv[i*3+2]*r[2])/det)};
  const nape=at(n,c),neck=at(h,n);if(nape&&neck&&neck[2]>nape[2]){I.nape=nape;I.neck=neck}}
 const SUN=typeof DAYLIGHT==='object'&&DAYLIGHT.person?DAYLIGHT:null;   // a road by day: its own light on everybody, and their shadows (o.shade, a shadow map's matrix)
 const pr=program(`
layout(location=0) in vec3 a;layout(location=1) in vec2 ak;layout(location=2) in vec4 b;layout(location=3) in vec2 uv;layout(location=4) in vec4 jt;layout(location=5) in vec4 wt;
uniform mat4 vp,root;uniform vec4 B[${2*N}];out vec3 w,n,l;out vec2 v;out float ao,gs;flat out int k;
// dual quaternions: elbows, knees and waist keep their volume when they bend
void main(){vec4 q=vec4(0.),d=vec4(0.),q0=B[2*int(jt.x)];for(int i=0;i<4;i++){int j=2*int(jt[i]);float s=wt[i]*(dot(B[j],q0)<0.?-1.:1.);q+=B[j]*s;d+=B[j+1]*s;}
 float m=length(q);q/=m;d/=m;l=a/9000.;vec3 o=l+2.*cross(q.xyz,cross(q.xyz,l)+q.w*l)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
 vec4 p=root*vec4(o,1.);w=p.xyz;n=mat3(root)*(b.xyz+2.*cross(q.xyz,cross(q.xyz,b.xyz)+q.w*b.xyz));v=uv;ao=ak.x/255.;k=int(ak.y);gs=b.w;gl_Position=vp*p;}`,`
in vec3 w,n,l;in vec2 v;in float ao,gs;flat in int k;
uniform vec3 eye,cabin;uniform vec4 haze;uniform float lamp,open,close,visor,six,near;uniform vec3 A[6];uniform vec4 beam;uniform sampler2D skin,leather,bay,academy;out vec4 frag;
${SUN?SUN.glsl+SUN.person:''}// k: 0 cloth, 1 skin, 2 hair, 3 leather, 4 lacquer, 5 metal, 6 the visor of a helmet
void main(){
 vec3 V=normalize(eye-w),N=normalize(n+vec3(1e-6));if(dot(V,N)<0.)N=-N;
 vec3 base=texture(skin,v).rgb;float g=gs,alpha=1.,occ=ao;
 if(close>.02&&k<4){ // threads, seams, strands and grain stand out of the surface
  vec2 dx=dFdx(v),dy=dFdy(v);vec3 px=dFdx(w),py=dFdy(w);float gr=0.;const vec3 L=vec3(.3,.5,.2);
  float h0=dot(base,L),hx=dot(texture(skin,v+dx).rgb,L)-h0,hy=dot(texture(skin,v+dy).rgb,L)-h0,amp=k==1?.0016:k==2?.005:.004;
  if(k==3){vec3 q=abs(N);vec2 t=(q.z>q.x&&q.z>q.y?l.xy:q.x>q.y?l.yz:l.xz)*9.;gr=texture(leather,t).r;hx+=(texture(leather,t+dFdx(t)).r-gr)*.30;hy+=(texture(leather,t+dFdy(t)).r-gr)*.30;base*=.86+.28*gr;g*=.7+.6*gr;}
  vec3 r1=cross(py,N),r2=cross(N,px);float d=dot(px,r1);vec3 q=sign(d)*(hx*r1+hy*r2)*amp*close;float lq=length(q),ld=abs(d);q*=min(1.,.6*ld/max(lq,1e-12));N=normalize(ld*N-q);
 }
${SUN?' if(k!=6){frag=vec4(dayPerson(base,N,V,g,k,occ,w,cabin),1.);return;}\n':''} float nv=clamp(dot(N,V),0.,1.),f=1.-nv,edge=f*f*f;vec3 R=reflect(-V,N);
 float wm=dot(N,normalize(vec3(.57,.55,.7))),warm=clamp(k==1?(wm+.25)/1.25:wm,0.,1.),moon=max(0.,dot(N,normalize(vec3(-.44,-.52,.74))));
 vec3 light=k==1?vec3(.60,.60,.67)*mix(vec3(.62,.50,.47),vec3(1.),occ)+warm*vec3(.48,.36,.25)*mix(.5,1.,ao)+moon*vec3(.23,.26,.32):
  vec3(.52,.52,.62)*mix(.30,1.,occ)+vec3(.62,.48,.33)*warm*mix(.5,1.,ao)+vec3(.30,.37,.52)*moon*mix(.55,1.,ao);
 light+=.15*lamp;light*=cabin;
 if(six>.5){vec3 q=N*N;light=(q.x*(N.x>0.?A[0]:A[1])+q.y*(N.y>0.?A[2]:A[3])+q.z*(N.z>0.?A[4]:A[5]))*mix(.35,1.,occ)*1.12+vec3(1.,.92,.74)*beam.w*max(0.,dot(N,normalize(beam.xyz-w)));} // on the pavement: the light of that place, from six sides, and the player's lamps
 vec3 col=base*light;
 if(k==1)col+=base*vec3(.16,.07,.04)*edge*light;                              // light comes through thin skin
 if(k==0)col+=(base*.5+.012)*edge*light;                                      // the nap of cloth
 // a broad soft sheen on leather and skin, a tight one on wet, lacquered and metal things
 vec3 h1=normalize(vec3(.58,.53,.56)),h2=normalize(vec3(-.52,-.63,.58));float sh=mix(5.,30.,g);
 vec3 s=vec3(1.,.74,.46)*pow(max(0.,dot(R,h1)),sh)+vec3(.55,.70,1.)*pow(max(0.,dot(R,h2)),sh);
 if(k==2){vec3 hs=vec3(.95,.86,.74)*pow(max(0.,dot(R,h1)),18.)+vec3(.55,.66,.86)*pow(max(0.,dot(R,h2)),18.);col+=(base*.6+.02)*hs*.36*occ*min(six>.5?light:light*cabin,vec3(1.2));}   // visual-places (24 Dec): a tight sheen as bright as the light on it (was broad, warm and unlit: Eli's hair went lighter at the wheel than on foot)
 else if(k!=6)col+=s*(g*g*.42+g*.07)*occ*(k==1?vec3(.55):vec3(1.))*(six>.5?light:cabin)+edge*g*vec3(.20,.24,.34)*occ;
 if(k>=4){
  vec2 st=vec2(atan(R.x,R.y)*.3183+.5,clamp(.477-R.z*.48,.01,.98));
  vec3 env=mix(textureLod(academy,st,3.4).rgb,textureLod(bay,st,3.).rgb,smoothstep(0.,80.,w.y));
  float line=smoothstep(.0,.03,R.z-.1)*(1.-smoothstep(.15,.3,R.z));
  vec3 hi=vec3(1.,.72,.42)*pow(max(0.,dot(R,h1)),60.)+vec3(.65,.79,1.)*pow(max(0.,dot(R,h2)),70.);
  float m=k==6?1.:k==5?.6:g*.45;col+=m*(k==5?base*1.8+.1:vec3(1.))*(env*(.22+edge)+line*vec3(.24,.32,.45)*.7+hi*(1.2+lamp))*mix(.4,1.,occ);
 }
 if(k==6){col=col*.9+vec3(.004,.007,.012);alpha=clamp(mix(visor,.24,open)+edge*.45,0.,.97);}
 float fog=smoothstep(near,haze.w,length(eye-w));frag=vec4(mix(col,haze.rgb,fog),alpha);
}`);
 const BM=new Float32Array(8*N);
 // rotation and translation of a bone as a dual quaternion
 const quat=m=>{const [a,b,c,,d,e,f,,g,h,k]=m,t=a+e+k;let q;if(t>0){const s=2*sqrt(t+1);q=[(f-h)/s,(g-c)/s,(b-d)/s,s/4]}else if(a>e&&a>k){const s=2*sqrt(1+a-e-k);q=[s/4,(d+b)/s,(g+c)/s,(f-h)/s]}else if(e>k){const s=2*sqrt(1+e-a-k);q=[(d+b)/s,s/4,(h+f)/s,(g-c)/s]}else{const s=2*sqrt(1+k-a-e);q=[(g+c)/s,(h+f)/s,s/4,(b-d)/s]}
  const n=hypot(...q),[x,y,z,w]=q.map(v=>v/n),X=m[12]/2,Y=m[13]/2,Z=m[14]/2;return [x,y,z,w,X*w+Y*z-Z*y,Y*w+Z*x-X*z,Z*w+X*y-Y*x,-X*x-Y*y-Z*z]},AT=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const qq=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
 const after=(i,A)=>{const q=[...BM.subarray(i*8,i*8+4)],d=[...BM.subarray(i*8+4,i*8+8)],r=A.slice(0,4),e=A.slice(4);BM.set([...qq(r,q),...qq(r,d).map((v,j)=>v+qq(e,q)[j])],i*8)};   // A, a turn in the root's frame, on top of bone i
 const part=i=>i>=32&&i<=57&&pts[i].base===20||i===70;
 // get(i): matrix of part i inside the suspension frame (33 and down) or inside its parent; rest pose where the pose says nothing
 function pose(p,M,blink=0){
  const get=i=>M[i]||pts[i].rest;get.rest=i=>pts[i].rest;const J=p.I.joints,out=riderBones(get,J);if(blink)out.lid=mm(out.lid,tr(mul(J.blink,blink)));
  p.I.bones.forEach((n,i)=>BM.set(quat(mm(out[n]||out.chest,p.I.inv[i])),i*8));return out}
 const shade=SUN?program(`
layout(location=0) in vec3 a;layout(location=4) in vec4 jt;layout(location=5) in vec4 wt;uniform mat4 vp,root;uniform vec4 B[${2*N}];
void main(){vec4 q=vec4(0.),d=vec4(0.),q0=B[2*int(jt.x)];for(int i=0;i<4;i++){int j=2*int(jt[i]);float s=wt[i]*(dot(B[j],q0)<0.?-1.:1.);q+=B[j]*s;d+=B[j+1]*s;}
 float m=length(q);q/=m;d/=m;vec3 l=a/9000.;gl_Position=vp*root*vec4(l+2.*cross(q.xyz,cross(q.xyz,l)+q.w*l)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz)),1.);}`,`void main(){}`):null;
 const names=['skin','leather','bay','academy'];
 function set(p,root,air,o){
  if(o.shade){const u=use(shade);gl.uniformMatrix4fv(u.vp,false,o.shade);gl.uniformMatrix4fv(u.root,false,root);gl.bindVertexArray(p.vao);return u}
  textures.skin=textures[p.tex];const u=use(pr,names);gl.uniform4f(u.haze,air[1],air[2],air[3],max(120,air[0]));gl.uniform3fv(u.cabin,o.cabin||[1,1,1]);gl.uniform1f(u.lamp,o.lamp||0);gl.uniform1f(u.open,o.open||0);gl.uniform1f(u.visor,p.I.visor||.5);gl.uniform1f(u.six,o.six?1:0);gl.uniform1f(u.near,o.near||26);if(o.six){gl.uniform3fv(u['A[0]'],o.six);gl.uniform4fv(u.beam,o.beam||[0,0,0,0])}gl.uniform1f(u.close,1-sm(7,24,o.d||0));if(SUN)SUN.bind(u);
  gl.uniformMatrix4fv(u.root,false,root);gl.bindVertexArray(p.vao);return u}
 const run=(p,lod,k)=>{const [s,n]=p.I.lods[lod][k];if(n)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,s*2)},level=d=>d<9?0:d<26?1:2;
 // a rider. o: {who, d: metres from the camera, lamp, blink, open (visor 0..1), head:false to leave the head out}. Call what it returns later, with blending on, for the visor
 function draw(root,M,air,o={}){
  const p=who[o.who]||who.vera||Object.values(who).find(p=>p.I.joints);if(!p||!p.I.joints||!textures[p.tex])return null;
  pose(p,M,o.blink);const keep=BM.slice(),lod=level(o.d||0),u=set(p,root,air,o);gl.uniform4fv(u['B[0]'],BM);run(p,lod,0);if(o.head===false)return null;
  run(p,lod,1);return ()=>{const u=set(p,root,air,o);gl.uniform4fv(u['B[0]'],keep);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CCW);run(p,lod,2);gl.disable(gl.CULL_FACE)}
 }
 // somebody at the wheel, in the frame of the 911's body. o: {steer: -1..1 of the wheel's turn, head: a matrix that turns the head, blink, d, cabin: the light inside}
 function seat(n,root,air,o={}){
  const p=who[n];if(!p||!p.I.poses||!textures[p.tex])return false;
  const X=typeof FEEL==='object'&&FEEL.on?FEEL.driver(n,o):null;if(X&&X.steer!==undefined)o={...o,steer:X.steer};   // r-feel: an opponent's wheel turned for its line
  const P=p.I.poses,x=clamp(o.steer||0,-1,1)*2+2,i=min(3,floor(x)),t=x-i,A=P[i],C=P[i+1];
  for(let j=0;j<A.length;j+=8){const s=A[j]*C[j]+A[j+1]*C[j+1]+A[j+2]*C[j+2]+A[j+3]*C[j+3]<0?-1:1;let l=0;for(let k=0;k<8;k++){BM[j+k]=A[j+k]*(1-t)+C[j+k]*t*s;if(k<4)l+=BM[j+k]**2}l=1/sqrt(l);for(let k=0;k<8;k++)BM[j+k]*=l}
  if(o.blink&&p.I.blink)BM.set(qblink(p,o.blink),p.head[1]*8);
  // r-feel: just in from the door (somebody was in the walker's 'sit' a moment ago), the body still leans forward as the walker's sit had it
  // (its head 0.19 m ahead of the seated one, about 15 degrees from the hips) and settles back into the seat over half a second
  {const now=performance.now()/1000,last=p.seatAt||-9;p.seatAt=now;if(now-last>.4)p.settle=now-SITAT<.35?now:-9;const k=1-sm(0,.5,now-(p.settle||-9));
   if(k>0){const L=rotAt([-.338,-.121,.422],[1,0,0],-.255*k);const q=quat(L),B=p.I.bones;for(let i=0;i<B.length;i++)if(!/^(pelvis|thigh|shin|foot|toe)/.test(B[i]))after(i,q)}}
  // r-feel: the inside hand to the gear lever on a change of gear; the head into the bend ahead or across at a car alongside
  if(X&&X.reach>0)reachTo(p,'R',X.lever,X.reach,[.5,-.35,-.8]);
  if(X&&abs(X.yaw)>.002){const Y=rotAt(p.I.neck||[-.337,-.266,1.075],[0,0,1],X.yaw);o={...o,head:o.head?mm(Y,o.head):Y}}
  if(o.head){const H=quat(o.head);for(const b of p.head)after(b,H)}
  const u=set(p,root,air,o),lod=level(o.d||0);gl.uniform4fv(u['B[0]'],BM);run(p,lod,0);run(p,lod,1);return true
 }
 // somebody on foot, root: the ground under them. o: {moves: [[clip, 0..1 of its way, share], ...] of stand, talk, walk, sit; six: light from +x -x +y -y +z -z, beam: [place, strength] of a lamp, near: where the haze begins, d}.
 // Somebody made with a face that moves (table() in castkit/race.py) also takes head: [turn to the right, nod down] in radians, jaw: how far the mouth is open, blink: 0..1
 function stand(n,root,air,o){
  const p=who[n];if(!p||!p.moves||!textures[p.tex])return false;
  const W=8*N,B=BM;B.fill(0);
  for(const [clip,ph,share] of o.moves){if(share<=0)continue;const [at0,k]=p.I.clips[clip]||p.I.clips.stand,x=((ph%1)+1)%1*k,i=floor(x)%k,f=x-floor(x);
   for(const [a,w] of [[(at0+i)*W,share*(1-f)],[(at0+(i+1)%k)*W,share*f]])if(w>0)for(let j=0;j<W;j+=8){const A=p.moves,s=(A[a+j]*B[j]+A[a+j+1]*B[j+1]+A[a+j+2]*B[j+2]+A[a+j+3]*B[j+3]<0?-w:w)/8192;for(let c=0;c<8;c++)B[j+c]+=A[a+j+c]*s}}
  if(p.I.nape)face(p,o);
  if(o.moves.some(([c,,w])=>c==='sit'&&w>.6))SITAT=performance.now()/1000;   // r-feel: for seat()'s settle
  if(o.arms)for(const k of 'LR')reachTo(p,k,o.arms.T,o.arms.w,o.arms.pole&&o.arms.pole(k));   // r-feel: a starter's arms
  const u=set(p,root,air,o),lod=level((o.d||0)*.7);gl.uniform4fv(u['B[0]'],B);run(p,lod,0);run(p,lod,1);return true
 }
 // head, jaw and lids of somebody on foot, on top of the move: the neck takes a third of the head's turn
 const carry=(i,v)=>{const l=1/hypot(...BM.subarray(i*8,i*8+4)),q=[...BM.subarray(i*8,i*8+8)].map(x=>x*l),r=q.slice(0,3),d=q.slice(4,7);return add(add(v,mul(cross(r,add(cross(r,v),mul(v,q[3]))),2)),mul(add(sub(mul(d,q[3]),mul(r,q[7])),cross(r,d)),2))};
 const spin=(c,ax,a)=>{const [x,y,z]=ax,k=1-cos(a),e=cos(a),s=sin(a);return quat(mm(tr(c),mm([x*x*k+e,y*x*k+z*s,z*x*k-y*s,0,x*y*k-z*s,y*y*k+e,z*y*k+x*s,0,x*z*k+y*s,y*z*k-x*s,z*z*k+e,0,0,0,0,1],tr(mul(c,-1)))))};
 function face(p,o){
  const J=p.I,[h,lid]=p.head,n=J.bones.indexOf('neck'),jaw=J.bones.indexOf('visor'),[y,x]=o.head||[0,0],all=[h,lid,jaw];
  if(y){const A=spin(carry(n,J.nape),[0,0,1],-y*.35);for(const i of [n,...all])after(i,A)}
  if(y||x){const c=carry(h,J.neck);let A=spin(c,[0,0,1],-y*.65);for(const i of all)after(i,A);const ax=unit(sub(carry(h,add(J.neck,[1,0,0])),c));A=spin(c,ax,-x);for(const i of all)after(i,A)}
  if(o.jaw&&J.jaw&&jaw>=0){const c=carry(h,J.jaw),A=spin(c,unit(sub(carry(h,add(J.jaw,[1,0,0])),c)),-o.jaw);after(jaw,A)}   // w3-links: folk with a nape but no jaw joint (Scorpio's Orpheus) talk too: carry(h,undefined) threw
  if(o.blink&&p.I.blink)BM.set(qblink(p,o.blink),lid*8)   // w3-coast: the f_* folk have no lids (no I.blink); they used to throw here and stop the frame
 }
 // r-feel: an arm reaching for a point (a driver's hand to the gear lever, a starter's arms up and down). The shoulder, elbow and wrist are
 // found from the person's own poses (drivers) or moves (people on foot): each is the point the bones either side of it carry to the same
 // place in every frame. Then a two-bone reach in the person's own frame, the hand going with the forearm.
 let SITAT=-9;
 function armJoints(p){
  if(p.arms!==undefined)return p.arms;p.arms=null;
  const B=p.I.bones,W=8*B.length,fr=[];
  if(p.I.poses)for(const a of p.I.poses)fr.push([a,0]);else if(p.moves){const F=floor(p.moves.length/W),k=max(1,floor(F/48));for(let f=0;f<F;f+=k)fr.push([p.moves,f*W])}
  if(fr.length<3)return null;
  const rt=(m,o)=>{let [x,y,z,w]=[m[o],m[o+1],m[o+2],m[o+3]],[dx,dy,dz,dw]=[m[o+4],m[o+5],m[o+6],m[o+7]];const l=hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;dx/=l;dy/=l;dz/=l;dw/=l;
   return [[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],[2*(w*dx-dw*x+y*dz-z*dy),2*(w*dy-dw*y+z*dx-x*dz),2*(w*dz-dw*z+x*dy-y*dx)]]};
  const joint=(a,b)=>{const M=new Float64Array(9),r=[0,0,0];
   for(const [m,o] of fr){const [Ra,ta]=rt(m,o+a*8),[Rb,tb]=rt(m,o+b*8),A=[0,1,2].map(i=>[0,1,2].map(j=>Ra[i*3+j]-Rb[i*3+j])),d=[ta[0]-tb[0],ta[1]-tb[1],ta[2]-tb[2]];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=A[k][i]*A[k][j];M[i*3+j]+=s}for(let i=0;i<3;i++)for(let k=0;k<3;k++)r[i]-=A[k][i]*d[k]}
   const [a0,a1,a2,b0,b1,b2,c0,c1,c2]=M,det=a0*(b1*c2-b2*c1)-a1*(b0*c2-b2*c0)+a2*(b0*c1-b1*c0),tc=a0+b1+c2;if(!(det>1e-5*tc*tc*tc))return null;
   const inv=[(b1*c2-b2*c1),-(a1*c2-a2*c1),(a1*b2-a2*b1),-(b0*c2-b2*c0),(a0*c2-a2*c0),-(a0*b2-a2*b0),(b0*c1-b1*c0),-(a0*c1-a1*c0),(a0*b1-a1*b0)];
   return [0,1,2].map(i=>(inv[i*3]*r[0]+inv[i*3+1]*r[1]+inv[i*3+2]*r[2])/det)};
  const out={};for(const k of 'LR'){const ix=n=>B.indexOf(n+k),j=[['clav','uparm'],['uparm','fore'],['fore','hand']].map(([a,b])=>ix(a)<0||ix(b)<0?null:joint(ix(a),ix(b)));if(j.some(v=>!v))return null;out[k]=j}
  return p.arms=out}
 const rotAt=(c,[x,y,z],a)=>{const k=1-cos(a),e=cos(a),s=sin(a);return mm(tr(c),mm([x*x*k+e,y*x*k+z*s,z*x*k-y*s,0,x*y*k-z*s,y*y*k+e,z*y*k+x*s,0,x*z*k+y*s,y*z*k-x*s,z*z*k+e,0,0,0,0,1],tr(mul(c,-1))))};
 const turnTo=(c,a,b)=>{const ax=cross(a,b),l=hypot(...ax);return l<1e-7?I:rotAt(c,mul(ax,1/l),atan2(l,dot(a,b)))};
 // k 'L' or 'R'; T a point (or T(shoulder,wrist,k) gives it), w how far of the way there, pole which way the elbow points (default: as it is)
 function reachTo(p,k,T,w,pole){
  const J=armJoints(p);if(!J||!(w>0))return;const B=p.I.bones,ix=n=>B.indexOf(n+k),ua=ix('uparm'),fa=ix('fore'),ha=ix('hand');
  const S=carry(ua,J[k][0]),E=carry(fa,J[k][1]),W=carry(ha,J[k][2]),r1=hypot(...sub(E,S)),r2=hypot(...sub(W,E));
  const Tw=lerp(W,typeof T==='function'?T(S,W,k):T,min(1,w)),u0=sub(Tw,S),d=min(max(hypot(...u0),abs(r1-r2)+.01),(r1+r2)*.998),u=unit(u0);
  const sw=unit(sub(W,S)),pl=pole||sub(sub(E,S),mul(sw,dot(sub(E,S),sw))),v=unit(sub(pl,mul(u,dot(pl,u))));
  const a=(r1*r1+d*d-r2*r2)/(2*d),E2=add(S,add(mul(u,a),mul(v,sqrt(max(1e-7,r1*r1-a*a))))),W2=add(S,mul(u,d));
  const G1=turnTo(S,sub(E,S),sub(E2,S)),W1=mv(G1,W).slice(0,3),G2=mm(turnTo(E2,sub(W1,E2),sub(W2,E2)),G1);
  after(ua,quat(G1));const q2=quat(G2);for(const n of ['fore','hand','fing','tip','thumb']){const i=ix(n);if(i>=0)after(i,q2)}
 }
 // the lids slide down in the head's own frame: a shift before the head's turn
 function qblink(p,b){const q=[...BM.subarray(p.head[0]*8,p.head[0]*8+8)],t=mul(p.I.blink,b/2),r=q.slice(0,4),d=q.slice(4),s=qq(r,[...t,0]);return [...r,...d.map((v,i)=>v+s[i])]}
 return {on:Object.values(who).some(p=>p.I.joints),player:true,part,draw,seat,stand,pose,who}
})();
