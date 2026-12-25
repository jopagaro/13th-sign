// ---------- the grounds' air (school-grounds, 23 Dec): what the yard's own world pass cannot draw ----------
// Called once a frame from the yard's scenePass (patch.py's one hook, after the lamps' glow; never in the wet mirror). Built on the processor each frame,
// a few thousand vertices at most, in two programs of its own:
//  - THINGS (opaque, depth-tested): the painted signboards (words from a 2D canvas: the yard's own sheets have no lettering), the school flag on the
//    forecourt pole, rooks circling over the canopy;
//  - SOFT (blended, no depth write): shafts of sun through the redwoods by day, mist low in the trees at the edges, steam from the kitchens.
// Sizes and places are in GS_SIGNS (land.js draws their posts) and below. Lit from the yard's own NOW (sun, ambient, fog).
const GSA={},gsSm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// signs: x, y, z of the board's centre, heading of its face (radians from east), width, height, lines, style (0 green and gilt, 1 cream and black, 2 white enamel)
const GS_SIGNS=[
 {p:[-5.6,-70.5,1.75],h:-PI/2,w:2.6,ht:1.15,t:['REDWOOD ACADEMY','Founded 1887','Visitors please call at the Lodge'],s:0},
 {p:[-14.92,-47.5,1.95],h:0,w:1.7,ht:.62,t:['STUDENT PARKING','Permit holders only'],s:1},
 {p:[-22.2,-45.4,2.05],h:PI/2,w:1.45,ht:.3,t:['ATHLETICS \u00b7 FIELDS'],s:0,post:1},
 {p:[57.6,42.0,1.75],h:PI,w:1.9,ht:.7,t:['SERVICE LANE','Kitchens \u00b7 Deliveries'],s:1},
 {p:[69.0,-11.6,1.75],h:0,w:1.9,ht:.9,t:['REDWOOD ACADEMY','Please drive slowly','10 MPH'],s:2},
 {p:[61.2,-12.9,1.7],h:0,w:1.55,ht:.7,t:['MAIN BUILDING','School Office \u00b7 Visitors'],s:0},
 {p:[-57.8,-.9,1.6],h:0,w:1.5,ht:.55,t:['WHITCOMBE HOUSE','Girls \u00b7 Private'],s:0},
 {p:[3.05,-17.1,2.2],h:PI/2,w:1.15,ht:.25,t:['NORTH HALL'],s:0,post:1},
 {p:[3.05,-17.1,1.9],h:-PI/2,w:1.15,ht:.25,t:['CARROW HOUSE'],s:0,post:1},
 {p:[3.05,-17.1,1.6],h:0,w:1.15,ht:.25,t:['CHAPEL \u00b7 LIBRARY'],s:0,post:1},
 {p:[-41.3,28.1,1.75],h:-PI/2,w:1.0,ht:.34,t:['SERVICE YARD'],s:1},
 {p:[-72.6,-66.4,1.65],h:-PI/2,w:1.7,ht:.6,t:['PLAYING FIELDS','No dogs \u00b7 Keep to the track'],s:1},
 // wayfinding (24 Dec): boards flat on the walls by the quad's doors (wall: no legs, a plain back against the wall), so the way to the classes reads from the quad
 {p:[20.384,-2.55,1.7],h:PI,w:1.0,ht:.6,t:['MAIN','Library \u00b7 Great Hall','Rooms 9\u201312 \u00b7 third floor'],s:0,wall:1},
 {p:[12.52,23.539,1.65],h:-PI/2,w:.72,ht:.42,t:['CHAPEL','To the Long Room'],s:0,wall:1},
 {p:[-18.75,23.539,1.65],h:-PI/2,w:.95,ht:.46,t:['THE LONG ROOM','Up the stair \u00b7 Art \u00b7 Prep'],s:0,wall:1},
 {p:[-2.95,-19.30,2.0],h:PI/2,w:1.0,ht:.44,t:['CAR PARK \u00b7 LODGE GATE','Athletic Building beyond'],s:0,wall:1},
 {p:[-14.984,-40.3,1.8],h:0,w:.9,ht:.4,t:['ATHLETIC BUILDING','The gym'],s:0,wall:1}];
const GS_FLAG={p:[56.8,5.6],top:11.2,w:2.6,ht:1.6};
function gsSignPosts(){for(const g of GS_SIGNS){const [x,y,z]=g.p,c=cos(g.h),s=sin(g.h),e=[-s,c];
  if(g.wall)continue;                                                       // wayfinding: a board on a wall stands on nothing
  if(g.post){if(!gsSignPosts.done)gsSignPosts.done=new Set();const k=x.toFixed(1)+','+y.toFixed(1);if(gsSignPosts.done.has(k))continue;gsSignPosts.done.add(k);
   prism(x,y,.07,.06,0,2.45,8,92);prism(x,y,.09,.0,2.45,2.6,8,92);gsBlock(x-.1,y-.1,x+.1,y+.1,.12,2);continue}
  const b=z-g.ht/2;for(const k of [-1,1]){const px=x+e[0]*k*(g.w/2-.15)-c*.06,py=y+e[1]*k*(g.w/2-.15)-s*.06;box(px-.05,py-.05,0,px+.05,py+.05,b+g.ht+.06,13);gsBlock(px-.06,py-.06,px+.06,py+.06,.12,2)}
  quad([x-e[0]*g.w/2-c*.1,y-e[1]*g.w/2-s*.1,b-.05],[x+e[0]*g.w/2-c*.1,y+e[1]*g.w/2-s*.1,b-.05],[x+e[0]*g.w/2-c*.1,y+e[1]*g.w/2-s*.1,b+g.ht+.05],[x-e[0]*g.w/2-c*.1,y-e[1]*g.w/2-s*.1,b+g.ht+.05],13)}
 // the flagpole: white, on a stone base, a gilt ball
 const [fx,fy]=GS_FLAG.p;prism(fx,fy,.45,.4,0,.35,8,32);prism(fx,fy,.075,.045,.35,GS_FLAG.top,10,92);prism(fx,fy,.1,.1,GS_FLAG.top,GS_FLAG.top+.18,8,59);gsBlock(fx-.45,fy-.45,fx+.45,fy+.45,.15,1)}
GSA.init=function(){
 // the words: one row of a canvas per sign, the flag at the end
 const W=512,rows=[...GS_SIGNS.map(g=>({g,h:Math.round(W*g.ht/g.w)})),{flag:1,h:Math.round(W*GS_FLAG.ht/GS_FLAG.w)}];let Y=0;for(const r of rows){r.y=Y;Y+=r.h+4}
 const cv=document.createElement('canvas');cv.width=W;cv.height=Y;const x=cv.getContext('2d');
 for(const r of rows){const y0=r.y,H=r.h;r.v0=(y0+.5)/Y;r.v1=(y0+H-.5)/Y;if(r.g)Object.assign(r.g,{v0:r.v0,v1:r.v1});else GS_FLAG.v=[r.v0,r.v1];if(!r.g)continue;
  const g=r.g,st=g.s,bg=st===0?'#1e3528':st===1?'#ddd3b8':'#eeeeea',fg=st===0?'#e6cf8a':st===1?'#1c1c1c':'#14213d',B=max(3,H*.05);
  x.fillStyle=bg;x.fillRect(0,y0,W,H);x.strokeStyle=fg;x.lineWidth=B*.7;x.strokeRect(B,y0+B,W-2*B,H-2*B);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  const n=g.t.length,inner=H-4*B;g.t.forEach((s,j)=>{const big=j===0,sz=n===1?inner*.62:big?inner*(n===2?.42:.32):inner*(n===2?.27:.21),yc=n===1?y0+H/2:y0+2*B+inner*(n===2?(big?.33:.76):(big?.2:.2+j*.31+.06));
   x.font=(big?'bold ':'')+Math.round(sz)+'px Georgia, "Times New Roman", serif';x.fillText(s,W/2,yc,W-6*B)});
  const gr=x.createLinearGradient(0,y0+H*.6,0,y0+H);gr.addColorStop(0,'rgba(40,30,20,0)');gr.addColorStop(1,'rgba(40,30,20,.25)');x.fillStyle=gr;x.fillRect(0,y0,W,H)}
 {const r=rows[rows.length-1],y0=r.y,H=r.h;x.fillStyle='#16244a';x.fillRect(0,y0,W,H);x.fillStyle='#b58a3c';x.fillRect(0,y0,W,H*.06);x.fillRect(0,y0+H*.94,W,H*.06);
  x.font='bold '+Math.round(H*.42)+'px Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText('XIII',W/2,y0+H*.56);x.font='bold '+Math.round(H*.1)+'px Georgia, serif';x.fillText('REDWOOD ACADEMY \u00b7 1887',W/2,y0+H*.2)}
GSA.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+11);gl.bindTexture(gl.TEXTURE_2D,GSA.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0);
 // opaque things: position, normal, uv, kind (0 painted board, 1 flag, 2 bird, 3 board's back)
 GSA.thing=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec3 c;uniform mat4 vp;out vec3 w,n;out vec3 u;void main(){w=a;n=b;u=c;gl_Position=vp*vec4(a,1.);}`,
  `in vec3 w,n;in vec3 u;uniform sampler2D tx;uniform vec3 sun,sunC,amb0,amb1,fogC,eye;uniform float fogK,day;out vec4 frag;void main(){vec3 N=normalize(n),V=normalize(eye-w);if(dot(N,V)<0.)N=-N;
   vec3 base=u.z<.5?texture(tx,u.xy).rgb:u.z<1.5?texture(tx,u.xy).rgb*.9:u.z<2.5?vec3(.018,.018,.022):vec3(.12,.09,.06);base=pow(base,vec3(2.2))*(u.z<1.5?.85:1.);
   vec3 l=mix(amb0,amb1,N.z*.5+.5)*1.1+sunC*max(dot(N,sun),0.)*(day>.5?.95:.35);vec3 col=base*l;if(u.z<1.5)col+=base*sunC*pow(max(dot(N,normalize(sun+V)),0.),30.)*.15;
   float d=length(eye-w);frag=vec4(mix(col,fogC,1.-exp(-d*fogK)),1.);}`);
 // soft things: position, uv (across, along), colour and strength, kind (0 shaft, 1 puff)
 GSA.soft=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec3 c;uniform mat4 vp;out vec4 k;out vec3 u;void main(){k=b;u=c;gl_Position=vp*vec4(a,1.);}`,
  `in vec4 k;in vec3 u;uniform float tm;out vec4 frag;float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
   void main(){float a;if(u.z<.5){float x=abs(u.x),y=u.y;a=pow(max(1.-x,0.),1.6)*smoothstep(0.,.22,y)*(1.-smoothstep(.55,1.,y))*(.55+.45*vn(vec2(u.x*3.+k.w*9.,y*4.-tm*.03)));frag=vec4(k.rgb*a,1.);}
   else{float r=length(u.xy);a=(1.-smoothstep(.15,1.,r))*(.55+.45*vn(u.xy*2.3+k.w*17.+vec2(0.,tm*.08)));if(u.z>1.5)a*=smoothstep(-1.,-.2,u.y);frag=vec4(k.rgb,a*k.a);}}`);
 const vao=(n,sizes)=>{const v=gl.createVertexArray(),bf=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,bf);const st=sizes.reduce((p,q)=>p+q,0)*4;let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st,o);o+=s*4});gl.bindVertexArray(null);return {v,bf,n:0}};
 GSA.tv=vao(0,[3,3,3]);GSA.sv=vao(0,[3,4,3]);
 // the shafts: ground points in the gaps at the edge of the canopy, round the grounds; width; a seed. Mist: low banks in the trees at the edges
 let q=4417;const r=()=>(q=(q*16807)%2147483647)/2147483647;GSA.beams=[];GSA.mist=[];
 const spots=[[-48,-30,12],[-52,30,10],[-30,62,10],[20,62,12],[62,30,10],[70,-30,10],[30,-72,10],[-30,-72,10],[0,-110,14],[120,-18,10],[150,8,10],[180,-20,10],[95,-30,8],[-58,-60,10],[-100,-70,14],[-80,40,10],[45,-50,8],[-12,-62,6],[60,-14,6],[-45,-8,8]];
 for(const [cx,cy,R] of spots)for(let i=0;i<3;i++){const a=r()*6.3,d=r()*R;GSA.beams.push({x:cx+cos(a)*d,y:cy+sin(a)*d,w:1.1+r()*2.6,s:r(),k:.55+r()*.6})}
 for(let i=0;i<70;i++){const a=r()*6.3,d=60+r()*70,x=cos(a)*d*1.3,y=-10+sin(a)*d;GSA.mist.push({x,y,z:1.2+r()*3.5,R:9+r()*14,s:r()})}
 for(let i=0;i<34;i++){const x=-140+r()*370,y=-210+r()*12;GSA.mist.push({x:i<12?(r()<.5?-1:1)*(9+r()*14):x,y:i<12?-120-r()*90:y,z:1.5+r()*3,R:10+r()*10,s:r()})}
 for(let i=0;i<14;i++)GSA.mist.push({x:90+r()*150,y:-5.8+(r()<.5?-1:1)*(16+r()*14),z:1.5+r()*3,R:10+r()*10,s:r()});
 GSA.ok=true};
GSA.draw=function(vp,eye,view,mir){if(mir)return;if(!GSA.ok){try{GSA.init()}catch(x){GSA.ok=false;GSA.draw=()=>{};console.warn('grounds air',x);return}}
 const day=NOW.day>.5,sun=MOON,t=clock,fogK=NOW.fogD[0]*1.4+.002,R=[view[0],view[4],view[8]],U=[view[1],view[5],view[9]];
 // ---- opaque things ----
 const T=[],put=(p,nn,u)=>T.push(p[0],p[1],p[2],nn[0],nn[1],nn[2],u[0],u[1],u[2]),Q=(a,b,c,d,nn,ua,ub,uc,ud)=>{put(a,nn,ua);put(b,nn,ub);put(c,nn,uc);put(a,nn,ua);put(c,nn,uc);put(d,nn,ud)};
 for(const g of GS_SIGNS){const c=cos(g.h),s=sin(g.h),e=[-s,c],hw=g.w/2,hh=g.ht/2,v0=g.v0,v1=g.v1,o=.012,po=g.post?hw+.09:0,x=g.p[0]+e[0]*po,y=g.p[1]+e[1]*po,z=g.p[2];
  // front face (facing heading h), words; the back (on posts) words again, mirrored to read right; boards on two legs have a plain back
  const P=(k,dz,f)=>[x+e[0]*k*hw+c*f,y+e[1]*k*hw+s*f,z+dz];
  Q(P(-1,-hh,o),P(1,-hh,o),P(1,hh,o),P(-1,hh,o),[c,s,0],[0,v1,0],[1,v1,0],[1,v0,0],[0,v0,0]);
  if(g.post)Q(P(1,-hh,-o),P(-1,-hh,-o),P(-1,hh,-o),P(1,hh,-o),[-c,-s,0],[0,v1,0],[1,v1,0],[1,v0,0],[0,v0,0]);else Q(P(1,-hh,-o),P(-1,-hh,-o),P(-1,hh,-o),P(1,hh,-o),[-c,-s,0],[0,0,3],[0,0,3],[0,0,3],[0,0,3]);
  for(const k of [-1,1])Q(P(k,-hh,-o),P(k,-hh,o),P(k,hh,o),P(k,hh,-o),[e[0]*k,e[1]*k,0],[0,0,3],[0,0,3],[0,0,3],[0,0,3]);Q(P(-1,hh,-o),P(-1,hh,o),P(1,hh,o),P(1,hh,-o),[0,0,1],[0,0,3],[0,0,3],[0,0,3],[0,0,3])}
 // the flag: flies east-north-east in a light breeze, rippling
 {const F=GS_FLAG,nx=14,ny=6,v0=F.v[0],v1=F.v[1],dir=[.92,.38],P=(i,j)=>{const f=i/nx,g=j/ny,wv=sin(f*5.2-t*3.1+g*.6)*.16*f+sin(f*9.-t*5.3)*.04*f,dn=f*F.w*(1-.06*f);return [F.p[0]+dir[0]*dn-dir[1]*wv,F.p[1]+dir[1]*dn+dir[0]*wv,F.top-.1-g*F.ht-f*f*.25]};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=P(i,j),b=P(i+1,j),c2=P(i+1,j+1),d=P(i,j+1),nn=norm(cross(sub(b,a),sub(d,a))),u=(ii,jj)=>[ii/nx,v0+(v1-v0)*jj/ny,1];Q(a,b,c2,d,nn,u(i,j),u(i+1,j),u(i+1,j+1),u(i,j+1))}}
 // rooks, wheeling over the canopy in two loose rings
 for(let i=0;i<9;i++){const ring=i%2,cx=ring?-20:30,cy=ring?-40:10,rad=38+i*4,sp=(.07+.012*i)*(ring?-1:1),a=t*sp+i*.9,z=44+i*2.5+sin(t*.3+i)*3,x=cx+cos(a)*rad,y=cy+sin(a)*rad,hd=a+(sp>0?PI/2:-PI/2),
   f=[cos(hd),sin(hd),0],sd=[-f[1],f[0],0],fl=sin(t*(6+i*.4)+i*2)*(i%3?1:.15),sz=.55+.1*(i%3),b=[x,y,z];
  const W=k=>[x+sd[0]*k*sz*1.6,y+sd[1]*k*sz*1.6,z+fl*sz*.8],N1=[0,0,1];
  for(const k of [-1,1]){Q(b,[b[0]+f[0]*sz*.3,b[1]+f[1]*sz*.3,z],W(k),[b[0]-f[0]*sz*.25,b[1]-f[1]*sz*.25,z],N1,[0,0,2],[0,0,2],[0,0,2],[0,0,2])}
  Q([b[0]+f[0]*sz*.6,b[1]+f[1]*sz*.6,z],[b[0]+sd[0]*sz*.12,b[1]+sd[1]*sz*.12,z],[b[0]-f[0]*sz*.7,b[1]-f[1]*sz*.7,z],[b[0]-sd[0]*sz*.12,b[1]-sd[1]*sz*.12,z],N1,[0,0,2],[0,0,2],[0,0,2],[0,0,2])}
 const pr=GSA.thing;gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.sun,sun);gl.uniform3fv(pr.u.sunC,NOW.sunC);gl.uniform3fv(pr.u.amb0,NOW.amb0);gl.uniform3fv(pr.u.amb1,NOW.amb1);
 gl.uniform3fv(pr.u.fogC,NOW.fog);gl.uniform3fv(pr.u.eye,eye);gl.uniform1f(pr.u.fogK,fogK);gl.uniform1f(pr.u.day,NOW.day);gl.activeTexture(gl.TEXTURE0+11);gl.bindTexture(gl.TEXTURE_2D,GSA.tex);gl.uniform1i(pr.u.tx,11);gl.activeTexture(gl.TEXTURE0);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(GSA.tv.v);gl.bindBuffer(gl.ARRAY_BUFFER,GSA.tv.bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,T.length/9);
 // ---- soft things ----
 const S=[],sp=(p,k,u)=>S.push(p[0],p[1],p[2],k[0],k[1],k[2],k[3],u[0],u[1],u[2]);
 const fade=p=>exp(-hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2])*fogK*.8);
 // shafts: from the ground point up toward the sun to the canopy (45 m), turned about their own length to face the eye
 if(day&&sun[2]>.05){const top=46/sun[2],sc=NOW.sunC,str=.11;for(const b of GSA.beams){const A=[b.x,b.y,0],B=[b.x+sun[0]*top,b.y+sun[1]*top,46],m=[(A[0]+B[0])/2,(A[1]+B[1])/2,23],ax=norm(sub(B,A)),side=norm(cross(ax,sub(eye,m))),w=b.w,
   g=str*b.k*fade(m)*(.75+.25*sin(t*.11+b.s*20)),k=[sc[0]*g,sc[1]*g*.96,sc[2]*g*.86,b.s];
   const a0=[A[0]-side[0]*w,A[1]-side[1]*w,A[2]-side[2]*w],a1=[A[0]+side[0]*w,A[1]+side[1]*w,A[2]+side[2]*w],b0=[B[0]-side[0]*w*1.4,B[1]-side[1]*w*1.4,B[2]-side[2]*w*1.4],b1=[B[0]+side[0]*w*1.4,B[1]+side[1]*w*1.4,B[2]+side[2]*w*1.4];
   sp(a0,k,[-1,0,0]);sp(a1,k,[1,0,0]);sp(b1,k,[1,1,0]);sp(a0,k,[-1,0,0]);sp(b1,k,[1,1,0]);sp(b0,k,[-1,1,0])}}
 const nBeam=S.length/10;
 // puffs: camera-facing; mist (kind 2: fades into the ground at its foot) and steam (kind 1)
 const puff=(p,col,al,s,kind)=>{const k=[col[0],col[1],col[2],al],rr=s[0],rh=s[1],c=(i,j)=>[p[0]+R[0]*i*rr+U[0]*j*rh,p[1]+R[1]*i*rr+U[1]*j*rh,p[2]+R[2]*i*rr+U[2]*j*rh];
  sp(c(-1,-1),k,[-1,-1,kind]);sp(c(1,-1),k,[1,-1,kind]);sp(c(1,1),k,[1,1,kind]);sp(c(-1,-1),k,[-1,-1,kind]);sp(c(1,1),k,[1,1,kind]);sp(c(-1,1),k,[-1,1,kind])};
 const mc=day?[NOW.fog[0]*1.05,NOW.fog[1]*1.05,NOW.fog[2]*1.08]:[NOW.fog[0]*2.2,NOW.fog[1]*2.2,NOW.fog[2]*2.2],ma=day?.11:.2;
 for(const m of GSA.mist){const dx=m.x-eye[0],dy=m.y-eye[1],d=hypot(dx,dy);if(d<14)continue;const drift=sin(t*.02+m.s*30)*3;puff([m.x+drift,m.y,m.z],mc,ma*gsSm(14,30,d),[m.R,m.R*.32],2)}
 // steam: from the two louvred vents on the kitchens' roof and the kitchen door, rising and spreading
 const stc=day?[.55,.55,.55]:[.16,.15,.15];for(const [vx,vy,vz,n,rate] of [[-20,40.3,7.1,7,.5],[-12,40.3,7.1,7,.5],[-8.3,36.6,2.3,4,.35]])for(let i=0;i<n;i++){const ph=((t*rate*.18+i/n)%1),z=vz+ph*5.5,R2=.4+ph*2.2,dr=ph*2.2;
  puff([vx+dr*.7+sin(t*.4+i)*.3,vy-dr*.3,z],stc,.32*(1-ph)*gsSm(0,.12,ph),[R2,R2],1)}
 const ps=GSA.soft;gl.useProgram(ps.p);gl.uniformMatrix4fv(ps.u.vp,false,vp);gl.uniform1f(ps.u.tm,t);gl.bindVertexArray(GSA.sv.v);gl.bindBuffer(gl.ARRAY_BUFFER,GSA.sv.bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(S),gl.DYNAMIC_DRAW);
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);if(nBeam)gl.drawArrays(gl.TRIANGLES,0,nBeam);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,nBeam,S.length/10-nBeam);
 gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(null)};
