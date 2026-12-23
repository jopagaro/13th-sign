// ---------- Blackwood Mountain: the cutting, two 1936 tunnels, Widow Gorge between them, and the headland over the bay ----------
// The bore's cross-section has one parameter P for each side: 0.25..3.05 is height up the wall, 3.05..10.05 runs round the vault to the crown.
// Kind 40 gets (signed P, s) as its uv and works out position, normal and the light of every lamp per pixel.
const TUN={a:7.45,b:4.45,zc:3.05,rock:[3790,3856],bay:[3858,3910],vent:[3920,3932],hall:[4444,4504],win:[4632,4700]};
const GLSL_TUNNEL=`
float tunT(vec2 p){return texture(road,p).r;}
float tunLine(float x,float w0){float f=fwidth(x);return (1.-smoothstep(w0,w0+f*1.2+.0005,abs(x)))*clamp(w0*2.5/(f+.0001),0.,1.);}
vec3 tunBump(vec3 n,float h,float a){vec3 X=dFdx(w),Y=dFdy(w),r=cross(Y,n),q=cross(n,X);float D=dot(X,r);return normalize(abs(D)*n-sign(D)*a*(dFdx(h)*r+dFdy(h)*q)+1e-9);}
// lamps of the bore at p=(x,s,z), all in road coordinates. st: 0 sodium pairs, 1 white pairs, 2 double tubes on the crown, 3 bulkheads in the bare rock
vec3 tunLamps(vec3 p,vec3 n,vec3 V,float st,float gloss,float shin){
 float sum=0.,g=st==2.||st==3.?8.:10.,i0=floor(p.y/g);
 for(int i=-1;i<2;i++)for(int j=0;j<2;j++){
  float id=i0+float(i),sd=j==0?-1.:1.;vec3 q=vec3(sd*2.7,(id+.5)*g,6.62);
  if(st==2.){q.x=sd*.62;q.z=6.98;q.y+=clamp(p.y-q.y,-2.1,2.1);}
  if(st==3.){if(mod(id,2.)!=float(j))continue;q.x=sd*6.5;q.z=4.6;}
  vec3 d=q-p;float far=abs(d.y);if(far>g*1.3)continue;float r=dot(d,d)+.12;d/=sqrt(r);
  float em=.09+.91*smoothstep(-.12,.5,d.z),nl=max(dot(n,d),0.);if(st==3.)em=.75;em*=smoothstep(g*1.3,g*.8,far);
  vec3 H=normalize(d+V);H-=n*dot(H,n);
  sum+=em*(nl+gloss*exp(-H.y*H.y*shin*2.2-dot(H.xz,H.xz)*shin*.10)*min(r,20.)*.42)/r;}
 return sum*(st==0.?vec3(31.,18.2,7.2):st==3.?vec3(15.,8.4,2.9):st==1.?vec3(17.,19.,19.4):vec3(13.,14.8,15.8));
}
vec3 tunAmb(float st){return st==0.?vec3(.36,.205,.08):st==3.?vec3(.15,.08,.03):st==1.?vec3(.20,.225,.235):vec3(.17,.197,.215);}
void matTunnel(inout vec3 col,inout vec3 alb,inout float soft){
 if(k==40){
  // inside of the bore. co = (extra half width, style, tint). style 5 walkway, 6 kerb face, 7 lay-by asphalt (v.x = x or z there)
  float st=floor(co.y+.5),lm=st,P=abs(v.x),sd=v.x<0.?-1.:1.,s=v.y,dx=co.x;vec3 p,n;
  if(st>=10.){lm=floor(st/10.)-1.;st-=10.*floor(st/10.);}
  float px=fwidth(s)+.0001;
  vec3 wx=dFdx(w),wy=dFdy(w);float D=dFdx(v.y)*dFdy(v.x)-dFdy(v.y)*dFdx(v.x);vec3 T=(wx*dFdy(v.x)-wy*dFdx(v.x))/(abs(D)<1e-9?1e-9:D);T=normalize(vec3(T.xy,0.)+1e-6);vec3 R=vec3(T.y,-T.x,0.);
  vec3 ev=normalize(eye-w),V=vec3(dot(ev,R),dot(ev,T),ev.z),a;float gloss=0.,shin=40.,ao=1.;
  if(st==5.){p=vec3(v.x,s,.25);n=vec3(0.,0.,1.);float t=tunT(v*.31);a=vec3(.36,.35,.33)*(.5+.75*t)*(1.-.5*tunLine(mod(s,2.)-1.,.02));ao=.55+.45*smoothstep(7.3,6.7,P-dx);}
  else if(st==6.){p=vec3(sd*(6.2+dx),s,P);n=vec3(-sd,0.,0.);a=vec3(.42,.4,.36)*(.6+.5*tunT(vec2(s,P)*.4));a=mix(a,step(.5,fract(s*.25))>.5?vec3(.7,.58,.12):vec3(.03),step(.12,P)*.85);}
  else if(st==7.){p=vec3(v.x,s,0.);n=vec3(0.,0.,1.);a=vec3(.12,.12,.125)*(.5+.9*tunT(v*.4));}
  else{
   float th=max(P-3.05,0.)/7.*1.5708,A=7.45+dx;
   p=P<3.05?vec3(sd*(A-.2*(1.-P/3.05)),s,P):vec3(sd*A*cos(th),s,3.05+4.45*sin(th));
   n=P<3.05?vec3(-sd,0.,.03):normalize(vec3(-sd*cos(th)/A,0.,-sin(th)/4.45));
   float big=tunT(vec2(s*.031,P*.07+sd*.3)),fine=tunT(vec2(s*.43,P*.43)),streak=tunT(vec2(s*.37+sd*.2,P*.028)),leak=smoothstep(.62,.8,tunT(vec2(s*.083+sd*.41,P*.011)));
   if(st==3.){
    // bare rock and shotcrete, wire mesh, wet
    vec3 f=facet();n=normalize(vec3(dot(f,R),dot(f,T),f.z));float h=tunT(vec2(s,P)*.11)*1.3+fine*.6+tunT(vec2(s,P)*1.1)*.25;vec3 nb=tunBump(f,h,.5);n=normalize(vec3(dot(nb,R),dot(nb,T),nb.z));
    a=mix(vec3(.25,.22,.19),vec3(.5,.44,.37),big)*(.35+.9*fine)*(.5+.8*tunT(vec2(s,P)*.11));a=mix(a,vec3(.5,.49,.46)*(.6+.5*fine),smoothstep(.56,.62,tunT(vec2(s*.019+.3,P*.05+sd*.2))));
    float m=max(tunLine(fract(s*3.3)-.5,.05),tunLine(fract(P*3.3)-.5,.05))*smoothstep(3.2,3.6,P);a*=1.-.45*m;gloss=.25*streak;shin=18.;
   }else if(P<3.05&&st!=4.){
    if(st==2.){
     // enamelled steel panels, pale grey with an oxblood stripe
     float u=s/2.,pn=h1(floor(u)+sd*7.);a=vec3(.60,.64,.66)*(.86+.16*pn);
     a=mix(a,vec3(.34,.035,.03),step(1.02,P)*step(P,1.5));a=mix(a,vec3(.8,.82,.8),step(1.56,P)*step(P,1.64));a=mix(a,vec3(.07,.09,.1),step(P,.5)+step(2.88,P));
     a*=1.-.75*tunLine(fract(u)*2.-1.,.014+.0)-.0;a*=1.-.6*tunLine(abs(fract(u)-.5)*2.-1.,.016);a*=1.-.5*tunLine(P-2.1,.012);
     n=normalize(n+vec3(0.,(pn-.5)*.035+(tunT(vec2(s*.15,P*.1))-.5)*.05,(h1(floor(u)*3.+sd)-.5)*.03));gloss=.62;shin=90.;
    }else{
     // glazed cream tile in running bond, dark green dado and cap
     vec2 b=vec2(s/.30,(P-.45)/.225);vec2 c=floor(b),f=abs(fract(b)-.5);float r=h2(c+sd*17.),near=clamp(1.-px*5.,0.,1.);
     float gr=near*max(smoothstep(.465,.49,f.x),smoothstep(.455,.485,f.y));
     a=vec3(.80,.73,.55)*(1.+(r-.5)*.22*near);float gn=step(.9,P)*step(P,1.35)+step(2.7,P)*step(P,2.85);a=mix(a,vec3(.035,.16,.10)*(.8+.5*r*near),gn);a=mix(a,vec3(.05,.07,.06),step(P,.45));
     if(h2(c*1.7+3.1)>.992)a=vec3(.36,.34,.29);a*=1.-.34*gr;
     n=normalize(n+near*vec3(0.,(r-.5)*.07,(h2(c+9.)-.5)*.07));gloss=1.*(1.-gr);shin=55.;
    }
    float dirt=.55*exp(-(P-.25)*2.4)+.24*smoothstep(.6,.9,streak)+.16*smoothstep(.5,.8,big);a*=1.-clamp(dirt,0.,.8)*(st==2.?.7:.85);a=mix(a,vec3(.2,.15,.1),leak*.65);gloss*=1.-clamp(dirt,0.,.8);
    ao=mix(.45,1.,smoothstep(3.04,2.45,P));
   }else if(st==2.){
    // cast-iron tubbing: flanges round the ring and along it, bolts, rust below the joints
    float u=s/1.0,y=(P-3.05)/1.0,fu=fract(u),fy=fract(y),n1=clamp(1.-px*1.4,0.,1.),eu=min(fu,1.-fu),ey=min(fy,1.-fy),fl=max(1.-smoothstep(.06,.085,eu),1.-smoothstep(.06,.085,ey))*n1;
    a=mix(vec3(.17,.205,.21),vec3(.25,.29,.29),fl)*(.65+.6*fine);float by=fract(y*4.)-.5,bu=eu-.12;a+=n1*n1*.12*(1.-smoothstep(.02,.035,length(vec2(bu,by*.25))));
    a*=1.-.5*n1*smoothstep(.02,.0,abs(eu-.09))*step(.09,eu);a=mix(a,vec3(.20,.095,.045)*(.6+.7*fine),smoothstep(.55,.8,streak*.8+(1.-ey)*.18)*.75);
    float sl=(fu<.5?1.:-1.)*(1.-smoothstep(.03,.0,abs(eu-.085)))*0.;n=normalize(n+vec3(0.,n1*.9*(smoothstep(.11,.085,eu)-smoothstep(.085,.06,eu))*(fu<.5?1.:-1.),0.)+sl);gloss=.22;shin=24.;
   }else{
    // concrete lining cast ring by ring, board marks, soot over the lamps, lime weeping from the joints
    float u=s/5.,rg=h1(floor(u)+3.),fu=abs(fract(u)-.5)*5.,j=1.-smoothstep(.03,.05+px,2.5-fu);
    a=vec3(.46,.43,.385)*(.82+.25*rg)*(.5+.4*fine+.35*big)*(1.-.12*step(.5,fract(P*2.3+floor(u)*.37))*clamp(1.-px*3.,0.,1.));a*=1.-.65*j;
    a=mix(a,vec3(.62,.6,.54),smoothstep(.6,.82,streak)*smoothstep(1.1,.0,2.5-fu)*.7);a*=1.-.5*smoothstep(.45,.85,tunT(vec2(s*.11,P*.03+.5)));a*=1.-.45*smoothstep(7.,9.4,P);a=mix(a,vec3(.12,.1,.08),leak*.6);
    ao=mix(.62,1.,smoothstep(3.05,3.9,P));
   }
  }
  a*=co.z;
  col=a*ao*(tunLamps(p,n,V,lm,gloss,shin)+tunAmb(lm));
  // blue light of the telephones, green of the exit doors
  float ph=mod(s-3690.+37.5,75.)-37.5,ex=mod(s-3740.+75.,150.)-75.;float no=step(abs(s-3915.),30.)+step(abs(s-4215.),95.)+step(abs(s-4440.),30.)+step(abs(s-4665.),30.),nd=step(abs(s-4490.),40.);if(sd>0.)col+=(1.-min(no,1.))*a*vec3(.12,.42,1.5)*1.5/(1.+(ph*ph+sq(p.z-2.75))*1.3);else col+=(1.-nd)*a*vec3(.08,1.3,.5)*1.3/(1.+(ex*ex+sq(p.z-2.75))*1.1);
  alb=a*.9;col-=alb*lt;soft=.35;
 }else if(k==42){
  // mountain. v = (moonlight reaching here, how far it lies back: 0 cliff, 1 level)
  vec3 f=facet();f=f.z<0.?-f:f;vec3 b=pow(abs(f),vec3(5.));b/=b.x+b.y+b.z;
  #define TRI(o,q) (tunT((o).yz*(q))*b.x+tunT((o).xz*(q))*b.y+tunT((o).xy*(q))*b.z)
  float A=TRI(w,.011),B=TRI(w,.047),C=TRI(w,.21),al=dot(w.xy,vec2(.8,.6)),lz=w.z+al*.16+A*9.,de=length(w-eye);
  float st=tunT(vec2(al*.006,lz*.047)),s2=tunT(vec2(al*.017+.4,lz*.16)),joint=tunT(vec2(al*.075+w.z*.018,lz*.011));
  vec3 M=vec3(-.62,-.42,.66),Mt=normalize(M-f*dot(M,f)+1e-4);
  float rel=(B-TRI(w+Mt*1.5,.047))*2.6+(C-TRI(w+Mt*.35,.21))*1.7*smoothstep(260.,60.,de)+(st-tunT(vec2((al+dot(Mt.xy,vec2(.8,.6))*1.2)*.006,(lz+Mt.z*1.2)*.047)))*2.2;
  float m=clamp(v.x*(.72+rel*1.5)+rel*.12*smoothstep(.0,.2,v.x),0.,1.3);
  vec3 rk=mix(vec3(.115,.125,.15),vec3(.35,.33,.305),smoothstep(.28,.72,st*.65+B*.45))*(.42+1.05*B)*(.5+.95*s2)*(.75+.5*C);
  rk*=1.-.62*smoothstep(.43,.30,joint*.6+st*.4);rk*=.74+.55*smoothstep(.36,.62,tunT(vec2(al*.0035+.2,lz*.083)));rk=mix(rk,rk*vec3(.62,.68,.66),smoothstep(.5,.72,A));
  float lie=v.y+(B-.5)*.55+(A-.5)*.5,vg=smoothstep(.40,.56,lie);
  vec3 br=mix(vec3(.030,.052,.048),vec3(.075,.098,.066),C)*(.6+1.*B)*1.25;
  vec3 c=mix(rk,br,vg)*co;m*=1.-.35*vg;
  col=c*(vec3(.15,.19,.31)*(.6+.5*max(f.z,0.))+m*vec3(.88,1.06,1.42));
  col+=vec3(.5,.62,.85)*.035*(1.-vg)*smoothstep(.62,.8,s2)*m;alb=c*1.5*clamp(.75+rel*1.3,.25,1.7);soft=.85;
 }else if(k==41){
  // conifers on the slopes: moon on one side, dark on the other
  vec4 q=texture(forest,v);if(q.a<.33)discard;vec3 g=vec3(dot(q.rgb,vec3(.3,.5,.2)));float l=dot(g,vec3(.333));
  col=mix(q.rgb,g,.35)*co*(.6+1.1*l)+vec3(.003,.006,.011);alb=q.rgb*1.3;soft=.85;
 }else if(k==43||k==47){
  // board-formed concrete, v = local metres. 43 also carries the portal floodlights
  float t=tunT(v*.17),u=tunT(v*.61+.3),str=tunT(vec2(v.x*.21,v.y*.034)),bd=fract(v.y/.28),r=h1(floor(v.y/.28)*1.7+floor(v.x/4.88)*7.);
  float px=fwidth(v.y)+.0001,nr=clamp(1.-px*4.,0.,1.);vec3 a=vec3(.54,.535,.515)*co*(.72+.32*t)*(.82+.3*u)*(1.-nr*.22*(1.-smoothstep(.0,.06,bd)))*(1.+nr*(r-.5)*.12);
  a*=1.-.22*smoothstep(.56,.86,str)*smoothstep(.3,.7,t+u-.5);a*=1.-.3*smoothstep(.5,.8,tunT(v*.043));
  vec2 pn=vec2(fract(v.x/2.44),fract(v.y/2.24));a*=1.-clamp(1.-fwidth(v.x)*5.,0.,1.)*max(.22*(1.-smoothstep(.004,.012,min(pn.x,1.-pn.x))),.5*(1.-smoothstep(.004,.018,min(pn.y,1.-pn.y))));
  vec2 th=(abs(pn-.5)-vec2(.25,.27))*vec2(2.44,2.24);a*=1.-.6*(1.-smoothstep(.03,.05+px,length(th)));
  vec3 f=facet();float M=max(0.,dot(f,vec3(-.62,-.42,.66)));
  col=a*(vec3(.14,.17,.25)+M*vec3(.34,.40,.54));
  if(k==43){float z=max(v.y,0.),fl=0.;for(int i=0;i<3;i++){float c=i==0?7.4:i==1?11.5:16.5,g=abs(abs(v.x)-c)/(.6+.15*z);fl+=exp(-g*g*1.3)/(1.+sq(z/(i==2?5.:i==1?10.:7.)))*(i==0?.8:1.15);}
   // light from the ground: undersides of mouldings catch it, their tops stay dark
   col+=a*vec3(1.6,.98,.46)*fl*(.75*length(f.xy)+1.5*max(-f.z,0.)+.05)*smoothstep(-.3,.5,z);}
  else a=mix(a,vec3(.05,.07,.045),smoothstep(.58,.78,tunT(vec2(v.x*.09,v.y*.05))+.06)*.8);
  alb=a*1.35;soft=.5;
 }else if(k==45){
  // fan behind a guard: v -1..1
  float r=length(v),an=atan(v.y,v.x);if(r>1.)discard;float bl=smoothstep(.1,.5,sin(an*7.+r*2.4-time*co.z*9.)),gd=max(tunLine(fract(r*6.)-.5,.05),smoothstep(.97,1.,abs(cos(an*4.)))*.8);
  vec3 a=mix(vec3(.02),vec3(.30,.33,.35),bl*step(.24,r)*(.45+.55*r));a=mix(a,vec3(.22),step(r,.24));a=mix(a,vec3(.16,.17,.18),gd*.8);a*=1.-.8*smoothstep(.9,1.,r);col=a*co.x;alb=a*co.y;soft=.4;
 }else if(k==49){
  // far water in the gorge and surf under the cliffs
  float n=tunT(w.xy*.012+vec2(time*.004,0.)),m=tunT(w.xy*.051-vec2(time*.01,0.));col=co*(.6+1.4*smoothstep(.45,.8,n*.6+m*.5));soft=.7;
 }else if(k==48){
  col=co*(.12+1.1*step(.5,fract(time*.9+v.x)));soft=.2; // flashing lens, v.x = phase
 }else if(k==44){
  // galvanised and painted fittings in the bore, lit a little by themselves so they read against the dark
  float t=tunT(w.xy*.5+w.z*.31);col=co*(.10+.06*t);alb=co*(.75+.5*t);soft=.35;
 }else if(k==46){
  // louvres: v metres
  float y=fract(v.y*6.),e=step(.08,fract(v.x*.8));col=co*(.12+.55*y*y)*e;alb=co*(.3+.9*y)*e;soft=.4;
 }
}
void addTunnel(inout vec3 col){
 float d=length(w-eye);
 if(k==110)col=co*exp(-sq(v.x*2.1/(.28+.72*v.y)))*pow(max(1.-v.y,0.),1.4)*smoothstep(4.,18.,d)*(.6+.8*tunT(vec2(w.x+w.y,w.z)*.05+time*.01)); // dusty beam, v.x -1..1, v.y 0 at the lamp
 else if(k==111){float n=tunT(vec2(w.x*.7+w.y*.6,w.z*1.7)*.013+vec2(time*.006,0.)),m=tunT(vec2(w.x-w.y,w.z*2.4)*.031-vec2(time*.012,time*.004));vec2 p=v*2.-1.;col=co*smoothstep(1.,.15,dot(p,p))*smoothstep(.5,1.15,n+m)*smoothstep(5.,30.,d);} // mist
 else if(k==112){ // the fall: strands that part and join, v.x across, v.y metres down
  float n=tunT(vec2(v.x*.9,v.y*.018-time*.22)),m=tunT(vec2(v.x*2.7,v.y*.05-time*.5)),g=tunT(vec2(v.x*7.,v.y*.11-time*.8));
  float e=smoothstep(0.,.22,v.x-.16*n)*smoothstep(1.,.78,v.x+.16*m);col=co*e*(.16+1.5*smoothstep(.42,.85,n*.5+m*.4+g*.2));}
 else if(k==113){vec2 p=v*2.-1.;col=co*exp(-dot(p,p)*3.2)*smoothstep(1.,.6,length(p))*smoothstep(6.,40.,d);} // warm air in a portal mouth
 else col=co*(.3+.7*tunT(w.xy*.1));
}
`;
const tunDX=(s,e)=>s<4200?(e>0?3.3*sm(3858,3867,s)*(1-sm(3901,3910,s)):0):3.4*sm(4444,4451,s)*(1-sm(4497,4504,s));
const tunIn=(s,r)=>s>r[0]&&s<r[1];
// a point of the bore lining. off pushes it outward
function tunP(s,p,off=0){
 const e=sign(p),P=abs(p),d=tunDX(s,e),A=TUN.a+d+off;let x,z;
 if(P<TUN.zc){x=A-.2*(1-P/TUN.zc);z=P}else{const t=(P-TUN.zc)/7*PI/2;x=A*cos(t);z=TUN.zc+(TUN.b+off)*sin(t)}
 return [e*x,z]}
const tunW=(s,p,off)=>{const [x,z]=tunP(s,p,off);return at(s,x,z)};
const tunZ=P=>TUN.zc+TUN.b*sin((P-TUN.zc)/7*PI/2);
// box with its uv in local metres, for kinds 43 and 47
function tunBox(F,u0,v0,z0,u1,v1,z1,c=[1,1,1],k=43){const {q}=K,m=(x,c)=>mul(c,x);
 q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,k,[u0,z1,u1,z0]);
 q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),m(.74,c),k,[u1,z1,u1+v1-v0,z0]);q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),m(.82,c),k,[u0-v1+v0,z1,u0,z0]);
 q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),m(.9,c),k,[u0,z1+v1-v0,u1,z1]);q(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0),m(.55,c),k,[u0,z0,u1,z0+v1-v0])}

// ===== the land =====
const tunMoon=unit([-.62,-.42,.66]);
const tunPoly=(T,t)=>{if(t<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(t<T[i][0]){const a=T[i-1],b=T[i];return mix(a[1],b[1],(t-a[0])/(b[0]-a[0]))}return T[T.length-1][1]};
// rise of a rock face t metres into the hill: cliff, bench, cliff, wooded top
const tunCliff=[[0,0],[5,14],[12,33],[15,36],[23,41],[27,52],[36,78],[41,83],[58,93],[66,108],[92,128],[125,143],[160,148],[240,118],[330,60]];
// Land sheet: columns us, rows vs in frame F, height H(u,v). skip(u,v) leaves cells out. warp(u,v) moves a column so an edge can follow a wall.
function tunLand(F,us,vs,H,{skip=()=>false,warp=(u,v)=>u,rough=1,tint=[1,1,1],lit=1,chunk=14,gain=z=>1}={}){
 const {q4,put}=K,nu=us.length,nv=vs.length,P=[],L=[],o=F(0,0,0),U=sub(F(1,0,0),o),V=sub(F(0,1,0),o),mu=dot(tunMoon,U),mv=dot(tunMoon,V),mh=hypot(mu,mv)||1;
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const du=i&&i<nu-1?min(us[i+1]-us[i],us[i]-us[i-1]):0,dv=j&&j<nv-1?min(vs[j+1]-vs[j],vs[j]-vs[j-1]):0,u0=warp(us[i],vs[j]),fix=u0!==us[i]&&abs(us[i]-u0)>0;
  let u=u0+(hsh(i*3+1,j)-.5)*du*.55*rough,v=vs[j]+(hsh(i,j*3+2)-.5)*dv*.55*rough;const z=H(u,v);
  const e=min(1.6,du*.4+.4),nx=(H(u-e,v)-H(u+e,v))/(2*e),ny=(H(u,v-e)-H(u,v+e))/(2*e),nl=hypot(nx,ny,1);
  let sh=1;if(lit)for(const d of [3,6,10,16,25,38,56,80,115]){const h=H(u+mu/mh*d,v+mv/mh*d),r=z+1+d*tunMoon[2]/mh;sh=min(sh,clamp((r-h)/(d*.16)+.5));if(sh<=0)break}
  let ao=0;for(const [a,b] of [[7,0],[-7,0],[0,7],[0,-7]])ao+=clamp((H(u+a,v+b)-z)/14,-.6,1);
  // steep rock steps in and out with height, so the face has ledges and overhangs instead of a smooth skirt
  const st=sm(1.1,2.6,hypot(nx,ny))*rough,k=((vn(u*.11+v*.05,z*.13)-.5)*5+(vn(u*.33,z*.37+4)-.5)*2)*st,gx=nx/(hypot(nx,ny)||1),gy=ny/(hypot(nx,ny)||1);
  P.push(F(u+gx*k,v+gy*k,z));L.push([clamp((nx*mu+ny*mv+tunMoon[2])/nl)*sh*gain(z),sm(.5,.86,1/nl),1-.5*clamp(ao*.25,-.2,1)])}
 for(let J=0;J<nv-1;J+=chunk)for(let I=0;I<nu-1;I+=chunk){
  for(let j=J;j<min(J+chunk,nv-1);j++)for(let i=I;i<min(I+chunk,nu-1);i++){
   if(skip((us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2))continue;
   const a=j*nu+i+nu,b=a+1,c=b-nu,d=a-nu,g=mul(tint,(L[a][2]+L[b][2]+L[c][2]+L[d][2])*.25*(.9+.2*hsh(i,j)));
   q4(P[a],P[b],P[c],P[d],L[a].slice(0,2),L[b].slice(0,2),L[c].slice(0,2),L[d].slice(0,2),g,42)}
  put()}
}
// conifer on a slope; cards face along the road (ang = heading)
function tunTree(p,h,ang,kind='fir',lit=1,cross=false){const w=h*(kind==='red'?.2:.23),C=CARD[kind],c=mul([.36,.50,.60],lit);
 for(const a of cross?[ang,ang+PI/2]:[ang]){const u=[cos(a)*w,-sin(a)*w,0],b=add(p,[0,0,-.07*h]),t=add(b,[0,0,h]);K.q(sub(t,u),add(t,u),add(b,u),sub(b,u),c,41,C)}}
const tunRow=(a,b,st,gr=1)=>{const r=[a];while(a<b){a=min(b,a+st);st*=gr;r.push(a)}return r};
const tunSeed=(i,n)=>hsh(i*1.37+n*11.1,n*3.7+i*.21);

// ===== the bore =====
const TP=[.25,.9,1.35,2.35,3.05,4,5,6.05,7.15,8.05,9.05,10.05];
const tunNiche=[],tunDoors=[];for(let s=3690;s<4720;s+=75)if((s<4140||s>4290)&&!tunIn(s,[3856,3936])&&!tunIn(s,[4440,4508])&&!tunIn(s,[4625,4706]))tunNiche.push(s);for(let s=3740;s<4720;s+=150)if((s<4140||s>4290)&&!tunIn(s,[4440,4508]))tunDoors.push(s);
function tunStyle(s){if(tunIn(s,TUN.rock))return 3;if(s<3912)return 0;if(s<4200)return 1;if(tunIn(s,TUN.hall))return 1;return 2}
function tunBore(a,b){
 const {q,q4,post,frame,box,lamp,glow,group,put}=K,one=a<4200;
 const cuts=new Set([a,b]);for(let s=ceil4(a);s<b;s+=4)cuts.add(s);
 for(const s of tunNiche)if(s>a&&s<b)for(const d of [-1,1])cuts.add(s+d);for(const s of tunDoors)if(s>a&&s<b)for(const d of [-1.2,1.2])cuts.add(s+d);
 for(const r of [TUN.rock,TUN.bay,TUN.vent,TUN.hall,TUN.win])for(const s of r)if(s>a&&s<b)cuts.add(s);if(one)for(const s of [3867,3901])cuts.add(s);
 const S=[...cuts].sort((x,y)=>x-y),win=s=>tunIn(s,TUN.win)&&(s-TUN.win[0])%8>2;
 if(!one)for(let s=TUN.win[0];s<TUN.win[1];s+=8)S.push(s,s+2);const SS=[...new Set(S)].sort((x,y)=>x-y).filter((s,i,r)=>!i||s-r[i-1]>.05);
 const disp=(s,p)=>{const P=abs(p);return tunIn(s,TUN.rock)&&P>.5?.15+sm(.5,2,P)*(.1+1.15*vn(s*.31+sign(p)*9,P*.75)+.5*hsh(floor(s*2),floor(P*3)+sign(p)*5)):0};
 for(let c0=a;c0<b;c0+=48){
  const c1=min(b,c0+48);
  group({from:c0-460,to:c1+26},()=>{
   for(let i=0;i<SS.length-1;i++){const s=SS[i],t=SS[i+1],m=(s+t)/2;if(m<c0||m>=c1)continue;
    const st=tunStyle(m),lm=st;
    for(const e of [-1,1]){
     const dx=tunDX(m,e),tint=1,rk=st===3,ph=e>0&&tunNiche.some(x=>abs(x-m)<.9),dr=e<0&&tunDoors.some(x=>abs(x-m)<1.1),wn=e>0&&win(m);
     const pts=rk?[.25,.6,1.1,1.7,2.35,3.05,3.6,4.3,5,5.7,6.4,7.2,8,9,10.05]:TP,sub2=rk?[s,(s+t)/2,t]:[s,t];
     for(let n=0;n<sub2.length-1;n++)for(let j=0;j<pts.length-1;j++){const p0=pts[j],p1=pts[j+1],A=sub2[n],B=sub2[n+1];
      if((ph||dr)&&p1<=2.36||wn&&p0>=.9&&p1<=6.1||tunIn(m,TUN.vent)&&p0>=7.15)continue;
      const g=(x,p)=>tunW(x,e*p,disp(x,e*p));q4(g(A,p1),g(B,p1),g(B,p0),g(A,p0),[e*p1,A],[e*p1,B],[e*p0,B],[e*p0,A],[dx,st,tint],40)}
     // walkway, kerb, lay-by floor
     const x0=x=>6.2+tunDX(x,e),x1=x=>7.3+tunDX(x,e),fl=(st+1)*10;
     q4(at(s,e*x0(s),.25),at(t,e*x0(t),.25),at(t,e*x1(t),.25),at(s,e*x1(s),.25),[e*x0(s),s],[e*x0(t),t],[e*x1(t),t],[e*x1(s),s],[dx,fl+5,1],40);
     q4(at(s,e*x0(s),.25),at(t,e*x0(t),.25),at(t,e*x0(t),-.05),at(s,e*x0(s),-.05),[e*.25,s],[e*.25,t],[e*.01,t],[e*.01,s],[dx,fl+6,1],40);
     if(dx>.05)q4(at(s,e*6.15,.004),at(t,e*6.15,.004),at(t,e*(x0(t)+.02),.004),at(s,e*(x0(s)+.02),.004),[e*6.15,s],[e*6.15,t],[e*x0(t),t],[e*x0(s),s],[dx,fl+7,1],40);
     // cable ledge at the springing with two pipes under it
     if(!rk&&!wn){const X=(x,o)=>e*(TUN.a+tunDX(x,e)-o);q(at(s,X(s,.42),3.2),at(t,X(t,.42),3.2),at(t,X(t,.42),3.08),at(s,X(s,.42),3.08),[.34,.35,.35],44);q(at(s,X(s,0),3.08),at(t,X(t,0),3.08),at(t,X(t,.42),3.08),at(s,X(s,.42),3.08),[.1,.1,.1],44);q(at(s,X(s,.42),3.2),at(t,X(t,.42),3.2),at(t,X(t,0),3.2),at(s,X(s,0),3.2),[.2,.2,.2],44);
      for(const [o,z,r,c] of [[.16,3.0,.05,[.5,.5,.48]],[.14,2.89,.035,[.42,.1,.06]]])q(at(s,X(s,o),z+r),at(t,X(t,o),z+r),at(t,X(t,o),z-r),at(s,X(s,o),z-r),c,44)}
     else if(rk)for(const [o,z,r,c] of [[.12,3.3,.07,[.4,.38,.34]],[.12,3.1,.05,[.42,.1,.06]]])q(at(s,e*(7.4-o),z+r),at(t,e*(7.4-o),z+r),at(t,e*(7.4-o),z-r),at(s,e*(7.4-o),z-r),c,44);
    }}
   // rails on the walkway, edge reflectors, lamps
   for(let s=ceil4(c0);s<c1;s+=4)for(const e of [-1,1]){
    const X=x=>e*(6.36+tunDX(x,e)),t=min(s+4,b),c=one?[.62,.5,.16]:[.5,.53,.55];
    if(one||e<0){post(at(s,X(s),.25),at(s,X(s),1.2),.028,c,3,.028,44);for(const [z,r] of [[1.2,.032],[.74,.02]])post(at(s,X(s),z),at(t,X(t),z),r,c,3,r,44)}
    if(s%8===0){const F=frame(s,e*(6.19+tunDX(s,e)));q(F(-e*.02-.05,-.0,.21),F(-e*.02+.05,0,.21),F(-e*.02+.05,0,.09),F(-e*.02-.05,0,.09),e<0?[1.3,.8,.2]:[1,1.05,1.1],7);glow(F(-e*.06,-.05,.16),e<0?[.5,.3,.08]:[.4,.45,.5],.13,110)}
   }
   for(let n=floor(c0/10);(n+.5)*10<c1;n++){const s=(n+.5)*10,st=tunStyle(s);if(s<c0||s<a+1||s>b-1||st===2||st===3)continue;
    if(tunIn(s,[TUN.vent[0]-1,TUN.vent[1]+1]))continue;
    const c=st?[.80,.93,1]:[1,.6,.22],F=frame(s);for(const e of [-1,1]){const x=e*2.7;box(F,x-.24,-.8,6.66,x+.24,.8,6.86,[.2,.2,.19],44);q(F(x-.2,-.74,6.655),F(x+.2,-.74,6.655),F(x+.2,.74,6.655),F(x-.2,.74,6.655),mul(c,st?1.5:1.75),7);q(F(x-.2,-.81,6.82),F(x+.2,-.81,6.82),F(x+.2,-.81,6.66),F(x-.2,-.81,6.66),mul(c,1.1),7);
      for(const v of [-.6,.6])post(F(x,v,6.86),F(x*1.0,v,7.2),.02,[.2,.2,.2],3,.02,44);glow(F(x,-.3,6.6),mul(c,.85),1.25,330);
      q(F(x-1.7,0,6.6),F(x+1.7,0,6.6),F(x+1.7,0,.4),F(x-1.7,0,.4),mul(c,st?.035:.05),110,[-1,0,1,1])}
    lamp(F(0,0,4.2),c,st?1.35:1.6,8.2)}
   if(!one)for(let s=ceil4(c0)+4;s<c1;s+=8){if(tunStyle(s)!==2||s>b-4)continue;const F=frame(s),c=[.86,.95,1];
    for(const x of [-.62,.62]){box(F,x-.16,-2.1,7.04,x+.16,2.1,7.16,[.3,.32,.33],44);q(F(x-.12,-2.05,7.03),F(x+.12,-2.05,7.03),F(x+.12,2.05,7.03),F(x-.12,2.05,7.03),mul(c,1.7),7,[.35,.35,.65,.65]);q(F(x-.12,-2.12,7.16),F(x+.12,-2.12,7.16),F(x+.12,-2.12,7.0),F(x-.12,-2.12,7.0),mul(c,1.6),7);for(const v of [-1.8,.4])glow(F(x,v,6.96),mul(c,.6),.95,320)}
    for(const v of [-1.8,1.8])post(F(0,v,7.12),F(0,v,7.5),.03,[.2,.2,.2],3,.03,44);q(F(-2.6,0,7),F(2.6,0,7),F(2.6,0,.6),F(-2.6,0,.6),mul(c,.022),110,[-1,0,1,1]);
    lamp(F(0,0,4.2),c,1.35,7.6)}
   if(!one)for(let s=ceil4(c0);s<c1;s+=8)if(tunStyle(s)===2&&s>a+6&&s<b-4&&s%8===0&&!tunIn(s,TUN.win)){// deep steel ribs
    for(const e of [-1,1])for(let j=4;j<11;j++){const p0=TP[j]*e,p1=TP[j+1]*e,c=[.23,.3,.31],g=(v,p,o)=>tunW(s+v,p,o);q(g(-.14,p0,-.3),g(-.14,p1,-.3),g(-.14,p1,.02),g(-.14,p0,.02),c,44);q(g(-.14,p0,-.3),g(-.14,p1,-.3),g(.14,p1,-.3),g(.14,p0,-.3),mul(c,1.3),44)}}
  })}
}
const ceil4=s=>Math.ceil(s/4)*4;
// seven-bar figures made of strips: height and distance plates
function tunNum(F,u,v,z,h,str,c,k=7){const w=h*.5,t=h*.13,B={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abfgcd','-':'g','"':'f',"'":'f'};
 for(const ch of str){for(const s of B[ch]||''){const [x0,z0,x1,z1]={a:[0,h-t,w,h],b:[w-t,h/2,w,h],c:[w-t,0,w,h/2],d:[0,0,w,t],e:[0,0,t,h/2],f:[0,h/2,t,h],g:[0,h/2-t/2,w,h/2+t/2]}[s];K.q(F(u+x0,v,z+z1),F(u+x1,v,z+z1),F(u+x1,v,z+z0),F(u+x0,v,z+z0),c,k,[.35,.35,.65,.65])}u+=w*(ch==="'"||ch==='"'?.5:1.5)}}
// lane signal over each lane: arrow for ours, cross for theirs
function tunSignals(F,z=6.1,v=-.35){const {box,post,glow}=K;for(const e of [-1,1]){const x=e*3.1;box(F,x-.55,v-.18,z-.55,x+.55,v+.12,z+.55,[.04,.045,.05],44);box(F,x-.62,v-.5,z+.55,x+.62,v+.12,z+.62,[.06,.065,.07],44);const c=e>0?[.1,1.5,.5]:[1.6,.08,.05],p=(a,b,r)=>post(F(x+a[0],v-.2,z+a[1]),F(x+b[0],v-.2,z+b[1]),.055,c,4,.055,7);
 if(e>0){p([0,.36],[0,-.36]);p([0,-.36],[-.27,-.06]);p([0,-.36],[.27,-.06])}else{p([-.3,.3],[.3,-.3]);p([.3,.3],[-.3,-.3])}glow(F(x,v-.3,z),mul(c,.55),1.1,300);for(const u of [-.4,.4])post(F(x+u,v,z+.6),F(x+u,v+.2,z+1.6),.025,[.15,.15,.15],3,.025,44)}}

// ===== portals =====
// point on the arch, off metres outside the bore
const tunArc=(p,off)=>{const e=sign(p)||1,P=abs(p),A=TUN.a+off;if(P<=TUN.zc)return [e*A,P];const t=(P-TUN.zc)/7*PI/2;return [e*A*cos(t),TUN.zc+(TUN.b+off)*sin(t)]};
const tunArcZ=(u,off)=>abs(u)>=TUN.a+off?0:TUN.zc+(TUN.b+off)*sqrt(1-(u/(TUN.a+off))**2);
function tunRing(F,o0,o1,v0,v1,c,n=26,kind=43,wedge=0){// face of an arch ring at depth v0, with its inner side running back to v1
 const {q4}=K,Q=10.05,pts=[];for(let i=0;i<=n;i++)pts.push(-Q+2*Q*i/n);
 const T=i=>{const x=-1+2*i/n,s=sign(x)||1,a=min(abs(x),.99999);return a>.82?s*(TUN.zc*(1-a)/.18):s*(TUN.zc+(1-a/.82)*7)};// legs then vault
 for(let i=0;i<n;i++){let a=T(i),b=T(i+1);if(i===n/2)a=1e-6+10.05;if(i===n/2-1)b=-10.05;
  const g=wedge?.03:0,A=tunArc(a,o1),B=tunArc(b,o1),C=tunArc(b,o0),D=tunArc(a,o0),cl=wedge?mul(c,.84+.3*hsh(i,wedge)):c,v=wedge&&i%2?v0-.07:v0,W=p=>F(p[0],v,p[1]);
  const A1=lerp(A,B,g),B1=lerp(A,B,1-g),C1=lerp(D,C,1-g),D1=lerp(D,C,g);q4(W(A1),W(B1),W(C1),W(D1),A1,B1,C1,D1,cl,kind);
  const I=p=>F(p[0],v1,p[1]);q4(W(D1),W(C1),I(C1),I(D1),D1,C1,[C1[0],C1[1]+1],[D1[0],D1[1]+1],mul(cl,.42),kind);
  if(wedge){q4(W(A1),W(B1),I(B1),I(A1),A1,B1,B1,A1,mul(cl,.8),kind)}}}
function tunFlood(F,u,v,c=[1,.6,.24],r=1.25){const {box,q,glow}=K;box(F,u-.32,v-.2,0,u+.32,v+.2,.32,[.1,.1,.1],44);q(F(u-.27,v-.14,.4),F(u+.27,v-.14,.4),F(u+.27,v+.2,.34),F(u-.27,v+.2,.34),mul(c,1.7),7);glow(F(u,v,.5),c,r,320)}
// 1: board-formed concrete, pylons with lantern strips, splayed hood. Outside is always -v in F
function tunPortalDeco(F,row){
 const {q,box,post,lamp,glow}=K,c=[1,.985,.95],W=9.7,top=u=>abs(u)<4.95?15.9:abs(u)<6.6?14.9:13.9;
 // splayed hood: four rings, each further out than the last
 tunRing(F,0,.45,-.1,.6,mul(c,.5));tunRing(F,.45,.9,-.8,-.1,mul(c,.85));tunRing(F,.9,1.4,-1.5,-.8,mul(c,.62));tunRing(F,1.4,2.35,-2.1,.0,mul(c,1.22),34,43,3);
 tunBox(F,-.62,-2.4,TUN.zc+TUN.b+1.25,.62,0,TUN.zc+TUN.b+3.1,mul(c,1.15));tunBox(F,-.4,-2.55,TUN.zc+TUN.b+1.6,.4,-2.3,TUN.zc+TUN.b+2.8,mul(c,1.05));
 // head wall in strips from the arch to the parapet
 const cols=[-W,-8.9,-8,-7.2,-6.6,-5.6,-4.95,-4,-3,-2,-1,0,1,2,3,4,4.95,5.6,6.6,7.2,8,8.9,W];
 for(let i=0;i<cols.length-1;i++){const a=cols[i],b=cols[i+1],m=(a+b)/2,h=top(m),za=tunArcZ(a,1.5),zb=tunArcZ(b,1.5);K.q4(F(a,0,h),F(b,0,h),F(b,0,zb),F(a,0,za),[a,h],[b,h],[b,zb],[a,za],c,43);}
 for(const [a,b,h] of [[-4.95,4.95,15.9],[-6.6,-4.95,14.9],[4.95,6.6,14.9],[-W,-6.6,13.9],[6.6,W,13.9]]){tunBox(F,a-.12,-.42,h,b+.12,1.6,h+.34,mul(c,1.12));tunBox(F,a,-.16,h-.5,b,0,h-.28,c)}
 // fluting either side of the name
 for(const e of [-1,1])for(let i=0;i<6;i++){const u=e*(5.35+i*.72);tunBox(F,u-.17,-.22,10.9,u+.17,0,13.2,mul(c,1.05))}
 // the name in a moulded frame, two hooded lamps
 tunBox(F,-5,-.5,12.95,5,0,13.25,mul(c,1.1));tunBox(F,-5,-.5,10.55,5,0,10.85,mul(c,1.1));for(const e of [-1,1])tunBox(F,e*4.75-.25,-.46,10.85,e*4.75+.25,0,12.95,c);
 q(F(-4.5,-.2,12.93),F(4.5,-.2,12.93),F(4.5,-.2,10.87),F(-4.5,-.2,10.87),[1.05,.9,.66],6,rowUV(row));
 for(const u of [-2.9,0,2.9]){post(F(u,-.3,13.3),F(u,-1.5,13.75),.035,[.1,.1,.1],4,.035,44);post(F(u,-1.5,13.8),F(u,-1.35,13.55),.1,[.1,.1,.1],6,.22,44);post(F(u,-1.35,13.55),F(u,-1.33,13.5),.15,[1.5,1.15,.7],6,.15,7);lamp(F(u,-1.6,12.6),[1,.78,.45],1.1,4.5);glow(F(u,-1.45,13.45),WARM,.55,240)}
 // pylons in three setbacks, each with a strip of lit glass behind fins
 for(const e of [-1,1]){const U=(a,b)=>e>0?[a,b]:[-b,-a],bx=(a,b,v0,z0,z1,cc=c)=>{const [x,y]=U(a,b);tunBox(F,x,v0,z0,y,1.5,z1,cc)};
  bx(9.0,14.2,-3.5,-.6,1.3,mul(c,.95));bx(9.25,13.95,-3.2,1.3,3.0);bx(9.55,13.6,-2.8,3.0,14.6);bx(9.95,13.2,-2.45,14.6,17.0);bx(10.4,12.75,-2.05,17.0,18.7);
  for(const [a,b,v,z,h] of [[9.4,13.8,-2.98,14.45,.3],[9.85,13.3,-2.58,16.85,.25],[10.3,12.85,-2.15,18.6,.22]])bx(a,b,v,z,z+h,mul(c,1.15));
  for(const a of [9.85,10.45,12.35,12.95])bx(a,a+.3,-3.0,3.4,13.6,mul(c,1.08));
  const m=e*11.575;for(let z=4.2;z<12.8;z+=.95)q(F(m-.42,-2.9,z+.86),F(m+.42,-2.9,z+.86),F(m+.42,-2.9,z),F(m-.42,-2.9,z),mul([1.5,.98,.44],.75+.25*hsh(z,e)),7,[.2,.2,.8,.8]);for(const u of [-.5,-.17,.17,.5])tunBox(F,m+u-.05,-3.12,3.9,m+u+.05,-2.8,13.2,mul(c,.8));
  tunBox(F,m-.75,-3.15,13.1,m+.75,-2.8,13.5,mul(c,1.1));tunBox(F,m-.75,-3.15,3.5,m+.75,-2.8,3.95,mul(c,1.1));for(const z of [5.4,8.4,11.4])glow(F(m,-3.2,z),[.8,.48,.2],1.5,360);lamp(F(m,-5.2,8),[1,.62,.28],.7,9);
  post(F(m,-.6,18.8),F(m,-.6,19.6),.5,[1.5,1.05,.5],8,.36,7);post(F(m,-.6,19.6),F(m,-.6,20.0),.62,[.3,.28,.25],8,.1,44);glow(F(m,-.9,19.2),WARM,2.4,520);
  tunFlood(F,e*7.15,-3.4);tunFlood(F,e*11.5,-4.4,[1,.6,.24],1.5);}
 tunSignals(F,6.15,-.5);
 // clearance bar on chains and its plate
 for(let i=0;i<14;i++)q(F(-5.6+i*.8,-2.25,5.5),F(-4.8+i*.8,-2.25,5.5),F(-4.8+i*.8,-2.25,5.22),F(-5.6+i*.8,-2.25,5.22),i%2?[.9,.66,.1]:[.04,.04,.04],44);
 for(const u of [-5,0,5])post(F(u,-2.25,5.5),F(u,-2.1,tunArcZ(u,1.4)),.02,[.2,.2,.2],3,.02,44);
 q(F(-1.1,-2.3,5.95),F(1.1,-2.3,5.95),F(1.1,-2.3,5.1),F(-1.1,-2.3,5.1),[1.0,.74,.14],7,[.3,.3,.7,.7]);tunNum(F,-.72,-2.33,5.27,.5,"14'6",[.03,.03,.03],20);
 for(const u of [-5.5,-2,2,5.5])lamp(F(u,-5,3.6),[1,.6,.24],.26,12);
}
// 2: granite face leaning on the rock, long radiating stones, octagonal lanterns. Outside is -v
function tunPortalStone(F,row){
 const {q,box,post,lamp,glow,q4}=K,c=[.46,.45,.43],W=13.6,top=u=>13.2+(abs(u)<6?2.0:0),lean=z=>-.9+z*.065;
 const cols=[];for(let u=-W;u<=W+.01;u+=W/13)cols.push(u);
 for(let i=0;i<cols.length-1;i++){const a=cols[i],b=cols[i+1],h=top((a+b)/2),za=tunArcZ(a,1.6),zb=tunArcZ(b,1.6);for(let j=0;j<3;j++){const A=mix(za,h,j/3),A1=mix(za,h,(j+1)/3),B=mix(zb,h,j/3),B1=mix(zb,h,(j+1)/3);q4(F(a,lean(A1),A1),F(b,lean(B1),B1),F(b,lean(B),B),F(a,lean(A),A),[a,A1],[b,B1],[b,B],[a,A],c,18)}}
 // two orders: a plain inner ring and long wedges outside it, every other one longer
 tunRing(F,0,.45,-1.0,.6,mul(c,.8),26,5);
 const n=31;for(let i=0;i<n;i++){const x=j=>{const y=-1+2*j/n,a=abs(y),s=sign(y)||1;return a>.8?s*(TUN.zc*(1-a)/.2):s*(TUN.zc+(1-a/.8)*7)},p=x(i+.04),r=x(i+.96),mid=i===15,o=mid?3.0:i%2?1.75:2.35,cl=mul(c,(mid?1.25:.95)+.3*(hsh(i,71)-.5)),v=mid?-1.75:-1.45;
  if(mid)for(const s of [0]){}const P0=tunArc(p,.45),P1=tunArc(r,.45),Q0=tunArc(p,o),Q1=tunArc(r,o);if(mid){P0[0]=-.42;P1[0]=.42;Q0[0]=-.62;Q1[0]=.62;P0[1]=P1[1]=7.9;Q0[1]=Q1[1]=10.7}
  const g=(u,w)=>F(u[0],w,u[1]);q4(g(Q0,v),g(Q1,v),g(P1,v),g(P0,v),[.03,.28],[.56,.28],[.56,.03],[.03,.03],cl,18);q4(g(Q0,v),g(Q1,v),g(Q1,0),g(Q0,0),[0,0],[.5,0],[.5,1],[0,1],mul(cl,1.1),18);q4(g(P0,v),g(Q0,v),g(Q0,0),g(P0,0),[0,0],[.5,0],[.5,1],[0,1],mul(cl,.55),18);q4(g(P1,v),g(Q1,v),g(Q1,0),g(P1,0),[0,0],[.5,0],[.5,1],[0,1],mul(cl,.55),18);q4(g(P0,v),g(P1,v),g(P1,-.4),g(P0,-.4),[0,0],[.5,0],[.5,1],[0,1],mul(cl,.5),18)}
 // corbelled cornice, crenellated ends, stepped middle
 for(const [a,b,h] of [[-6,6,15.2],[-W,-6,13.2],[6,W,13.2]]){box(F,a-.15,-1,h,b+.15,1.4,h+.5,mul(c,1.2),18,[a,.31,b,0]);for(let u=a+.4;u<b-.2;u+=.95)box(F,u,-.55,h-.55,u+.45,.2,h,c,18,[0,.3,.5,0])}
 for(const e of [-1,1]){for(let i=0;i<4;i++){const u=e*(7+i*1.9);box(F,u-.55,-.7,13.7,u+.55,.6,14.8,c,18,[0,1.2,1.1,0])}
  // buttress with an iron lantern on it
  box(F,e*11.6-1.5,-3.6,-.6,e*11.6+1.5,.4,4.2,c,18,[0,4.8,3,0]);box(F,e*11.6-1.15,-2.6,4.2,e*11.6+1.15,.4,9.6,c,18,[0,5.4,2.3,0]);q(F(e*11.6-1.15,-.3,11.6),F(e*11.6+1.15,-.3,11.6),F(e*11.6+1.15,-2.6,9.6),F(e*11.6-1.15,-2.6,9.6),mul(c,1.2),18,[0,3,2.3,0]);box(F,e*11.6-1.65,-3.75,4.2,e*11.6+1.65,-2.4,4.5,mul(c,1.2),18,[0,.3,3.3,0]);
  const o=F(e*11.6,-3.2,0),L=(a,r,z)=>add(o,[cos(a)*r,sin(a)*r,z]);post(L(0,0,4.5),L(0,0,5.0),.3,[.05,.055,.055],8,.16,44);post(L(0,0,5),L(0,0,6.3),.26,[1.5,1.15,.66],8,.42,7);for(let i=0;i<8;i++)post(L(i*PI/4,.27,5),L(i*PI/4,.44,6.3),.02,[.04,.04,.04],3,.02,44);post(L(0,0,6.3),L(0,0,7.0),.56,[.06,.065,.065],8,.04,44);glow(L(0,0,5.7),WARM,2.5,420);lamp(L(0,0,5.6),[1,.64,.30],.95,9.5);lamp(F(e*9.6,-3.4,6.5),[1,.64,.30],.5,8);
  // iron gate leaves folded back
  for(let j=0;j<9;j++)post(F(e*(8.0+j*.22),-1.5-.1*j,.1),F(e*(8.0+j*.22),-1.5-.1*j,3.4),.03,[.05,.055,.055],3,.03,44);}
 q(F(-4.6,-1.12,14.85),F(4.6,-1.12,14.85),F(4.6,-1.12,12.8),F(-4.6,-1.12,12.8),[.95,.88,.72],6,rowUV(row));box(F,-4.95,-1.1,12.5,4.95,.1,12.8,mul(c,1.15),18,[0,.3,10,0]);for(const u of [-3,0,3]){lamp(F(u,-3,13.4),[1,.85,.6],.9,5);post(F(u,-1,12.5),F(u,-2,12.35),.03,[.06,.06,.06],3,.03,44);post(F(u,-2,12.35),F(u,-1.9,12.55),.2,[1.4,1.1,.7],6,.08,7);glow(F(u,-2,12.6),WARM,.5,220)}
 tunSignals(F,6.15,-1.2);for(const u of [-4,0,4])lamp(F(u,-4.2,3.6),[.9,.95,1],.15,10);
}
// warm or white air standing in the mouth
const tunMouth=(F,c,v=-.3)=>K.q(F(-9,v,8.6),F(9,v,8.6),F(9,v,-1.2),F(-9,v,-1.2),c,113);

// ===== fittings in the bores =====
function tunFittings(){
 const {q,q4,post,box,frame,lamp,glow,group,tri}=K;
 const near=(s,fn)=>group({from:s-330,to:s+18},()=>fn(frame(s)));
 // telephone niches on the right, escape doors on the left: cut back into the wall
 for(const s of tunNiche)near(s,F=>{const x=7.4,d=8.35,g=[.34,.33,.3],y=[.75,.52,.1];
  q(F(d,-1,2.35),F(d,1,2.35),F(d,1,.25),F(d,-1,.25),[.2,.24,.3],5,[0,0,1,1]);q(F(x,-1,2.35),F(d,-1,2.35),F(d,-1,.25),F(x,-1,.25),g,5);q(F(d,1,2.35),F(x,1,2.35),F(x,1,.25),F(d,1,.25),g,5);q(F(x-.1,-1,2.35),F(x-.1,1,2.35),F(d,1,2.35),F(d,-1,2.35),mul(g,.5),5);q(F(x-.2,-1,.25),F(x-.2,1,.25),F(d,1,.25),F(d,-1,.25),mul(g,.6),5);
  for(const v of [-1.08,1.0])box(F,x-.16,v,.25,x+.1,v+.1,2.5,y,44);box(F,x-.16,-1.08,2.42,x+.1,1.1,2.56,y,44);
  box(F,d-.3,-.3,1.15,d,.3,1.95,[.9,.36,.06],44);q(F(d-.31,-.18,1.8),F(d-.31,.18,1.8),F(d-.31,.18,1.5),F(d-.31,-.18,1.5),[1.1,1.1,1],7);
  box(F,x-.62,-.55,2.66,x-.02,.55,3.0,[.05,.07,.12],44);q(F(x-.64,-.62,3.0),F(x-.02,-.62,3.0),F(x-.02,-.62,2.64),F(x-.64,-.62,2.64),[.3,.7,1.8],7,[.2,.2,.8,.8]);q(F(x-.65,-.55,2.98),F(x-.65,.55,2.98),F(x-.65,.55,2.68),F(x-.65,-.55,2.68),[.25,.62,1.6],7,[.2,.2,.8,.8]);
  glow(F(x-.5,-.8,2.8),[.16,.42,1],1.5,300);lamp(F(x-.8,0,2.4),[.2,.5,1.3],1.4,5.5)});
 for(const s of tunDoors)near(s,F=>{const x=-7.4,d=-8.1,g=[.34,.33,.3];
  q(F(d,1.2,2.35),F(d,-1.2,2.35),F(d,-1.2,.25),F(d,1.2,.25),[.07,.26,.17],8,[0,0,1,1]);for(const [v,w] of [[-.03,.06],[-1.14,.12],[1.02,.12]])box(F,d,v,.25,d+.06,v+w,2.35,[.05,.16,.1],44);for(const v of [-.16,.1])box(F,d,v,1.2,d+.12,v+.06,1.5,[.6,.6,.55],44);
  q(F(d,-1.2,2.35),F(x,-1.2,2.35),F(x,-1.2,.25),F(d,-1.2,.25),g,5);q(F(x,1.2,2.35),F(d,1.2,2.35),F(d,1.2,.25),F(x,1.2,.25),g,5);q(F(d,-1.2,2.35),F(d,1.2,2.35),F(x+.1,1.2,2.35),F(x+.1,-1.2,2.35),mul(g,.5),5);q(F(x+.2,-1.2,.25),F(x+.2,1.2,.25),F(d,1.2,.25),F(d,-1.2,.25),mul(g,.6),5);
  for(const v of [-1.34,1.2])box(F,x-.05,v,.25,x+.18,v+.14,2.55,[.8,.78,.7],44);box(F,x-.05,-1.34,2.4,x+.18,1.34,2.56,[.8,.78,.7],44);
  box(F,x+.02,-.7,2.66,x+.6,.7,3.05,[.03,.1,.06],44);q(F(x+.02,-.72,3.03),F(x+.62,-.72,3.03),F(x+.62,-.72,2.68),F(x+.02,-.72,2.68),[.1,1.35,.5],7,[.2,.2,.8,.8]);q(F(x+.62,.7,3.03),F(x+.62,-.7,3.03),F(x+.62,-.7,2.68),F(x+.62,.7,2.68),[.1,1.35,.5],7,[.2,.2,.8,.8]);
  glow(F(x+.5,-.9,2.85),[.1,.9,.38],1.5,300);lamp(F(x+.9,0,2.4),[.14,1.2,.5],1.3,5.5)});
 // jet fans hung in pairs
 for(const s of [3680,3750,3960,4030,4096,4336,4400,4560,4612])near(s,()=>{for(const e of [-1,1]){const x=e*1.0,z=s<4200?6.35:5.98,r=.52,F=frame(s),A=F(x,-1.9,z),B=F(x,1.9,z),c=s<4200?[.42,.44,.43]:[.3,.36,.4];
   post(F(x,-1.9,z),F(x,-1.2,z),r+.1,c,10,r,44);post(F(x,-1.2,z),F(x,1.2,z),r,mul(c,.85),10,r,44);post(F(x,1.2,z),B,r,c,10,r+.1,44);for(const v of [-1.2,-.4,.4,1.2])post(F(x,v-.04,z),F(x,v+.04,z),r+.05,mul(c,1.25),10,r+.05,44);
   q(F(x-r,-1.92,z+r),F(x+r,-1.92,z+r),F(x+r,-1.92,z-r),F(x-r,-1.92,z-r),[.5,1.1,e*1.5],45,[-1,1,1,-1]);for(const v of [-.9,.9])for(const u of [-.3,.3])post(F(x+u,v,z+.4),F(x+u*1.6,v,7.4),.03,[.2,.2,.2],3,.03,44)}});
 // collars where the lining changes
 for(const [s,w] of [[3790,1],[3856,1],[3912,.6],[4440,.9],[4504,.9],[4628,.8],[4704,.8],[3638,.8],[4132,.8],[4298,.8]])group({from:s-420,to:s+20},()=>{
  for(const e of [-1,1])for(let j=0;j<11;j++){const a=TP[j]*e,b=TP[j+1]*e,g=(v,p,o)=>{const [x,z]=tunArc(p,o);return at(s+v,x,z)},c=[.42,.4,.37];q(g(-w/2,a,-.34),g(-w/2,b,-.34),g(-w/2,b,4),g(-w/2,a,4),c,44);q(g(-w/2,a,-.34),g(-w/2,b,-.34),g(w/2,b,-.34),g(w/2,a,-.34),mul(c,.8),44);q(g(w/2,b,-.34),g(w/2,a,-.34),g(w/2,a,4),g(w/2,b,4),mul(c,.6),44);
   if(j>2)q(g(-w/2-.02,a,-.34),g(-w/2-.02,b,-.34),g(-w/2-.02,b,-.16),g(-w/2-.02,a,-.16),j%2?[.95,.7,.1]:[.03,.03,.03],44)}});
 // rock section: bulkhead lamps on the walls, bolts with plates, drip pipe
 group({from:3400,to:3880},()=>{
  for(let n=floor(3790/8);(n+.5)*8<3856;n++){const s=(n+.5)*8;if(s<3792)continue;const e=n%2?1:-1,F=frame(s),x=e*6.95;post(F(e*7.9,0,4.75),F(x,0,4.75),.05,[.2,.2,.2],4,.05,44);post(F(x,-.28,4.6),F(x,.28,4.6),.2,[1.7,1.1,.45],6,.2,7);post(F(x+e*.12,-.34,4.72),F(x+e*.12,.34,4.72),.24,[.12,.12,.12],6,.24,44);glow(F(x-e*.2,-.3,4.6),[1,.62,.26],1.5,330);lamp(F(x-e*2.4,0,3.4),[1,.62,.26],1.5,11);
   q(F(x-2.2,0,4.6),F(x+2.2,0,4.6),F(x+2.2,0,.3),F(x-2.2,0,.3),[.05,.03,.012],110,[-1,0,1,1])}
  for(let i=0;i<110;i++){const e=i%2?1:-1,s=3792+hsh(i,81)*62,p=e*(1.2+hsh(i,82)*8.6),a=tunW(s,p,.25),b=tunW(s,p,-.02);post(a,b,.035,[.5,.36,.25],3,.035,44);const c=tunW(s,p,.06),r=at(s+.13,0,0),o=at(s,0,0),f=sub(r,o),u=unit(cross(unit(sub(a,b)),unit(f)));q(add(sub(c,f),mul(u,.13)),add(add(c,f),mul(u,.13)),sub(add(c,f),mul(u,.13)),sub(sub(c,f),mul(u,.13)),[.45,.34,.26],44)}});
 // lay-by: service truck with its beacon, cones, telephone pillar, arrow board
 group({from:3560,to:3935},()=>{
  PARKED.push({mesh:'suv',paint:[.75,.42,.05],s:3886,x:8.2,turn:0});const F=frame(3886,8.2);post(F(-.45,.1,1.78),F(.45,.1,1.78),.07,[1.8,.9,.1],6,.07,7);glow(F(0,-.2,1.95),[1,.5,.06],1.6,280);lamp(F(0,-1,2.6),[1,.5,.1],1.3,7);
  for(const [s,x] of [[3868,6.5],[3871,7.1],[3874,7.7],[3879,6.45]]){const C=frame(s,x);box(C,-.2,-.2,0,.2,.2,.05,[.5,.16,.03],44);post(C(0,0,.05),C(0,0,.75),.15,[1,.3,.05],7,.03,44);post(C(0,0,.36),C(0,0,.52),.1,[1.1,1.1,1],7,.066,7)}
  q(at(3866,6.28,.012),at(3902,6.28,.012),at(3902,6.42,.012),at(3866,6.42,.012),[.6,.6,.56],7,[.4,.4,.6,.6]);
  {const G=frame(3904.5,8.4);box(G,-1.1,0,1.2,1.1,.12,2.5,[.06,.06,.06],44);for(let i=0;i<5;i++)for(const s of [-1,1])post(G(.75-i*.38,-.03,1.85),G(1.0-i*.38,-.03,1.85+s*.4),.05,[1.7,.95,.12],4,.05,7);glow(G(0,-.2,1.85),[1,.55,.1],1.5,260);for(const u of [-.9,.9])post(G(u,.06,0),G(u,.06,1.2),.05,[.2,.2,.2],4,.05,44);lamp(G(0,-1.6,1.8),[1,.55,.1],1,6)}
  {const G=frame(3895,10.35);box(G,-.35,-.5,.25,.25,.5,2.2,[.08,.2,.5],44);q(G(-.36,-.4,2.1),G(-.36,.4,2.1),G(-.36,.4,1.6),G(-.36,-.4,1.6),[.5,.85,1.6],7);glow(G(-.5,0,1.9),[.25,.5,1],1.2,200)}});
 // ventilation shaft: a square well 24 m up, bars across it, the big fan and cold light above
 {const [a,b]=TUN.vent,w=3.32,z0=tunZ(7.15),c=[.42,.42,.42];group({from:a-320,to:b+14},()=>{
  const H=z0+20;for(let i=0;i<3;i++)for(const e of [-1,1]){const s=mix(a,b,i/3),t=mix(a,b,(i+1)/3);for(let j=0;j<5;j++){const z=mix(z0-.1,H,j/5),y=mix(z0-.1,H,(j+1)/5);q(at(s,e*w,y),at(t,e*w,y),at(t,e*w,z),at(s,e*w,z),c,47,[s,y,t,z])}}
  for(const [s,f] of [[a,1],[b,.8]])for(let j=0;j<5;j++){const z=j?mix(z0-.1,H,j/5):z0-.3,y=mix(z0-.1,H,(j+1)/5);for(let i=0;i<2;i++)q(at(s,(i-1)*w,y),at(s,i*w,y),at(s,i*w,z),at(s,(i-1)*w,z),mul(c,f),47,[i*w,y,i*w+w,z])}
  for(const s of [a,b])q(at(s,-w,tunZ(10.05)+.2),at(s,w,tunZ(10.05)+.2),at(s,w,z0-.25),at(s,-w,z0-.25),[.4,.4,.4],46,[0,2,6,0]);
  for(let i=0;i<=12;i++){const s=mix(a,b,i/12);box(frame(s),-w,-.04,z0+.0,w,.04,z0+.28,[.3,.31,.32],44)}for(let i=-2;i<=2;i++)q(at(a,i*1.1,z0+.3),at(b,i*1.1,z0+.3),at(b,i*1.1,z0+.02),at(a,i*1.1,z0+.02),[.34,.35,.36],44);
  const F=frame((a+b)/2);q(F(-3.2,-3.2,z0+11),F(3.2,-3.2,z0+11),F(3.2,3.2,z0+11),F(-3.2,3.2,z0+11),[1.5,.5,.35],45,[-1,1,1,-1]);q(F(-3.3,-5.9,z0+15),F(3.3,-5.9,z0+15),F(3.3,5.9,z0+15),F(-3.3,5.9,z0+15),[.75,.95,1.2],7,[.2,.2,.8,.8]);
  for(const v of [-4,0,4])for(const z of [1.5,6,10])lamp(F(0,v,z0+z),[.72,.88,1],1.6,8);lamp(F(0,0,5),[.72,.88,1],1.5,11);
  for(const v of [-4,-1.4,1.4,4])q(F(-3.1,v,z0+6),F(3.1,v,z0+6),F(4.6,v,.2),F(-4.6,v,.2),[.034,.042,.052],110,[-1,0,1,1]);glow(F(0,0,z0+.6),[.5,.62,.8],3.2,260)})}
 // the hall in the second bore: an arcade either side of the road and lit aisles behind it
 {const [a,b]=TUN.hall;group({from:a-420,to:b+20},()=>{const c=[.27,.265,.245],x=6.95;
  for(const e of [-1,1]){for(let s=a+7;s<b-3;s+=6.5){const F=frame(s,e*x);const U=(z,y,r,r2,c)=>post(F(0,0,z),F(0,0,y),r,c,8,r2,5);U(0,.5,.72,.66,mul(c,.7));U(.5,.6,.66,.5,mul(c,.9));U(.6,4.0,.46,.40,c);U(4.0,4.5,.40,.78,mul(c,1.15));box(F,-.8,-.8,4.5,.8,.8,4.68,mul(c,1.2),5);U(1.15,1.5,.475,.472,[.05,.19,.14]);U(1.6,1.68,.475,.472,[.05,.19,.14]);U(3.78,3.88,.46,.46,mul(c,1.25));
    glow(F(-e*.55,-.6,3.6),[.6,.9,.8],.5,200);post(F(-e*.5,0,3.4),F(-e*.5,0,3.8),.09,[1.1,1.5,1.35],5,.09,7);lamp(F(e*1.9,3.2,3.2),[.55,1,.85],1.0,7)}
   for(let s=a+7;s<b-9;s+=6.5)for(let i=0;i<6;i++){const u=i/6,v=(i+1)/6,A=t=>4.6+1.0*sqrt(1-(2*t-1)**2),p=s+6.5*u,r=s+6.5*v;q4(at(p,e*(x-.4),6.5),at(r,e*(x-.4),6.5),at(r,e*(x-.4),A(v)),at(p,e*(x-.4),A(u)),[p,6.5],[r,6.5],[r,A(v)],[p,A(u)],mul(c,3.4),47);q(at(p,e*(x-.4),A(u)),at(r,e*(x-.4),A(v)),at(r,e*(x+.5),A(v)),at(p,e*(x+.5),A(u)),mul(c,2),47)}
   q(at(a+6,e*(x-.45),6.62),at(b-2,e*(x-.45),6.62),at(b-2,e*(x-.45),6.4),at(a+6,e*(x-.45),6.4),mul(c,1.2),5)}
  })}
 // gallery: windows in the cliff on the bay side
 {const [a,b]=TUN.win;group({from:a-330,to:b+24},()=>{const c=[.5,.49,.46],P1=6.05;
  for(let s=a;s<b;s+=8){const t=min(s+8,b);if(s+2<b){const g=(x,p,o)=>tunW(x,p,o),PP=[.9,1.35,2.35,3.05,4,5,P1];for(let j=0;j<6;j++)for(const [x,f] of [[s+2,1],[t,.7]])q(g(x,PP[j],0),g(x,PP[j+1],0),g(x,PP[j+1],1.3),g(x,PP[j],1.3),mul(c,f),47,[0,PP[j],1.3,PP[j+1]]);
    q(g(s+2,.9,0),g(t,.9,0),g(t,.9,1.4),g(s+2,.9,1.4),c,47,[s,0,s+6,1.4]);q(g(s+2,P1,0),g(t,P1,0),g(t,P1,1.4),g(s+2,P1,1.4),mul(c,.5),47,[s,0,s+6,1.4]);for(const z of [1.25,1.6])post(at(s+2,7.9,z),at(t,7.9,z),.035,[.4,.42,.43],4,.035,44)}
   q(tunW(s,.9,1.3),tunW(min(s+2,b),.9,1.3),tunW(min(s+2,b),P1,1.3),tunW(s,P1,1.3),c,47)}
  for(let s=a+5;s<b;s+=8)lamp(at(s,9.2,3.6),[.5,.65,1],.8,7)})}
 // direction sign hung before the way out
 near(4560,()=>{const F=frame(4590);box(F,-3.4,0,5.35,3.4,.14,6.88,[.1,.12,.12],44);q(F(-3.35,-.03,6.85),F(3.35,-.03,6.85),F(3.35,-.03,5.38),F(-3.35,-.03,5.38),[1.1,1.15,1.1],6,rowUV(4));lamp(F(0,-2,6),[1,1,.95],.9,5)});
}

// ===== 1: the mountain and its cutting =====
const tunWallX=v=>mix(10.6,14,sm(-8,-92,v)),tunWallH=v=>mix(10.8,1.6,sm(-6,-96,v));
function tunBlackwood(){
 const {q,q4,post,frame,frameAt,box,lamp,glow,group,put}=K,o=at(A.t1a),hd=heading(A.t1a),F=frameAt(o,hd);
 const valley=a=>58*(1-exp(-max(0,a-9)*.62/58));
 const H=(u,v)=>{const a=abs(u),e=u<0?-1:1,xw=tunWallX(min(v,0));let b=valley(a);
  if(v<0)b+=(tunWallH(v)+.2-valley(xw))*exp(-max(0,a-xw)/40)*sm(-100,-60,v);else b=mix(13.2,b,sm(12,34,a));
  const foot=3-27*sm(12,42,a)-.0031*max(0,a-40)**2+(vn(u*.03+5,2)-.5)*18*sm(16,50,a),gl=abs(2*vn(u*.027+v*.004+(e>0?3:0),7)-1);
  let t=v-foot;t-=20*(1-gl)**3*sm(14,45,a);t+=(vn(u*.06,v*.025+3)-.5)*15*sm(3,20,t)+(vn(u*.16+2,v*.1)-.5)*5*sm(1,10,t);
  const peak=tunPoly([[-260,.45],[-170,.74],[-95,1.12],[-55,1.16],[-20,.92],[12,.66],[45,.52],[90,.56],[150,.42],[260,.3]],u)+(vn(u*.019,1.5)-.5)*.16,dip=(vn(u*.04+3,v*.03)-.5)*9*sm(6,30,t);
  return b+tunPoly(tunCliff,t)*peak+dip+(vn(u*.21,v*.21)-.5)*1.6*sm(14,24,a)};
 const G=(u,v)=>{const p=F(u,v,0),d=hypot(u,max(0,v+154));if(v<-44&&d<135){const g=ground(p[0],p[1])-o[2];if(g>-200)return mix(g-1.5*(1-sm(98,119,d)),H(u,v),sm(112,134,d))}return H(u,v)};
 // grid that keeps to the wall line
 const off=[0,1.4,3,5,7.4,10,13,16.2,19.6,23,26.5,30.2,34,38,42,46.5,51.5,57,63,70,78,87,97,108,121,136,153,172,194,220,250],us=[...off.map(x=>-x-10.6).reverse(),-7,-3.5,0,3.5,7,...off.map(x=>x+10.6)];
 const vs=[-205,-185,-165,-147,-130,-115,-102,-90,-80,-71,-63,-56,-50,-44.5,-39.5,-35,-31,-27,-23.5,-20,-17,-14,-11,-8,-5,-2.2,.6,3,5.4,7.8,10.2,12.6,15,17.6,20.4,23.4,26.6,30,33.6,37.4,41.4,45.6,50,55,61,68,76,85,95,106,118,132,150,172,200,235];
 const warp=(u,v)=>abs(u)<10.5?u:sign(u)*(abs(u)-10.6+tunWallX(min(v,0)));
 group({from:3040,to:3636,far:620},()=>{
  tunLand(F,us,vs,G,{warp,gain:z=>mix(.42,1.62,sm(16,62,z)),skip:(u,v)=>v<.6&&abs(u)<10.6||v<-47&&hypot(u,max(0,v+154))<84});
  // woods on the benches, thin on the faces, a row along the crest
  for(let i=0;i<1500;i++){if(i%120===0)put();const u=(tunSeed(i,1)*2-1)*205,v=-100+tunSeed(i,2)*250,z=G(u,v),n=hypot(G(u+2,v)-z,G(u,v+2)-z)/2,d=hypot(u,max(0,v+154));
   if(abs(u)<tunWallX(min(v,0))+3&&v<0||d<104||v>0&&abs(u)<15&&v<7)continue;if(n>1.15&&tunSeed(i,3)>.16||n>2.3)continue;
   const l=max(.12,clamp(.5+.5*(G(u-5,v-3)<z+2)));tunTree(F(u,v,z),(v<45?8:10)+tunSeed(i,4)*(n>1.1?6:15),hd+(tunSeed(i,5)-.5)*.5,tunSeed(i,6)<.3?'red':'fir',(.55+.7*l*tunSeed(i,7))*(v>60?1.1:1),v<10&&abs(u)<40)}
  // brush on ledges just over the portal
  for(let i=0;i<150;i++){const u=(tunSeed(i,11)*2-1)*60,v=-40+tunSeed(i,12)*80;if(v<2&&abs(u)<tunWallX(min(v,0))+1||abs(u)<14&&v<4)continue;const p=F(u,v,G(u,v)-.5),w=1.1+tunSeed(i,13)*1.8,c=cos(hd)*w,s=-sin(hd)*w;q(add(p,[-c,-s,w*1.1]),add(p,[c,s,w*1.1]),add(p,[c,s,0]),add(p,[-c,-s,0]),mul([.34,.46,.42],.5+.7*tunSeed(i,14)),41,CARD.fern)}
 });
 // the range behind it, pale in the haze
 group({from:3040,to:3640,far:1400,flat:1},()=>{for(const [v,h,c,f,w] of [[420,215,[.075,.092,.15],.0052,620],[330,172,[.055,.07,.12],.0075,520]])for(let u=-w;u<w;u+=13){const y=x=>h*(.45+.75*vn(x*f+v,4)+.16*vn(x*f*5,v))*(1-.5*sm(150,w,abs(x)))+7*abs(vn(x*.32,v)-.5);q(F(u,v,y(u)),F(u+13,v,y(u+13)),F(u+13,v,20),F(u,v,20),c,20)}});
 // retaining walls: board-formed concrete on the right, rock-faced on a plinth on the left, piers and coping
 group({from:3120,to:3636},()=>{
  for(const e of [-1,1]){const X=v=>e*tunWallX(v),Z=v=>tunWallH(v),step=4;
   for(let v=-64;v<-3;v+=step){const b=min(v+step,-2.4),lt=[1,1,1],m=-.5;
    for(const [f,g] of [[0,.5],[.5,1]]){const z=(t,y)=>mix(m,Z(t),y);q4(F(X(v),v,z(v,g)),F(X(b),b,z(b,g)),F(X(b),b,z(b,f)),F(X(v),v,z(v,f)),[v,z(v,g)],[b,z(b,g)],[b,z(b,f)],[v,z(v,f)],lt,47)}
    const T=(t,x,z)=>F(X(t)+e*x,t,Z(t)+z);q(T(v,-.14,.3),T(b,-.14,.3),T(b,.6,.3),T(v,.6,.3),[1.1,1.1,1.1],47,[v,0,b,.7]);q(T(v,-.14,.3),T(b,-.14,.3),T(b,-.14,-.04),T(v,-.14,-.04),[1.15,1.15,1.15],47,[v,.3,b,0]);
    const M=(t,x,z)=>F(X(t)+e*x,t,Z(t)*.62+z);q(M(v,-.16,.16),M(b,-.16,.16),M(b,-.16,-.16),M(v,-.16,-.16),[1.15,1.15,1.15],47,[v,.3,b,0]);q(M(v,-.16,-.16),M(b,-.16,-.16),M(b,0,-.2),M(v,0,-.2),[.4,.4,.4],47,[v,0,b,.2]);q(M(v,0,.22),M(b,0,.22),M(b,-.16,.16),M(v,-.16,.16),[1.2,1.2,1.2],47,[v,0,b,.2]);
    // fill behind the coping down to whatever land is there
    const B=t=>{const u=X(t)+e*3.4,p=F(u,t,0);p[2]=o[2]+(t<-46?min(G(u,t)+1.1,Z(t)+2.5):G(u,t));return p};q(T(v,.6,.28),T(b,.6,.28),B(b),B(v),[.8,.95,.85],14);
    // floor of the cutting: gutter, gravel
    q(F(e*6.2,v,-.015),F(e*6.2,b,-.015),F(X(b),b,-.09),F(X(v),v,-.09),[.16,.15,.135],5,[0,v*.3,1.4,b*.3])}
   for(let v=-64;v<-24;v+=4){const g=(t,j)=>{const x=mix(7.5,tunWallX(t)+.3,j/3),p=F(e*x,t,0),h=ground(p[0],p[1])-o[2],k=1-sm(-50,-26,t);p[2]=o[2]+(j?max(-.12,(h+.22)*k+(vn(t*.3,j+e)-.5)*.5*k)-.04:-.08);return p};for(let j=0;j<3;j++)q(g(v,j+1),g(v+4,j+1),g(v+4,j),g(v,j),[.82,.9,.86],14)}
   for(let i=0;i<26;i++){const v=-62+i*1.5+hsh(i,e+61),x=8.4+hsh(i,e+62)*3.2,p=F(e*x,v,0),w=.7+hsh(i,e+63)*.8,c=cos(hd)*w,s=-sin(hd)*w;p[2]=o[2]+max(-.1,(ground(p[0],p[1])-o[2]+.1)*(1-sm(-50,-26,v)))-.12;q(add(p,[-c,-s,w*1.15]),add(p,[c,s,w*1.15]),add(p,[c,s,0]),add(p,[-c,-s,0]),mul([.5,.63,.6],.6+.5*hsh(i,e+64)),2,CARD.fern)}
   for(let v=-64;v<-6;v+=14){const z=Z(v),x=X(v),d=.42;tunBox((a,b,c)=>F(x+a,v+b,c),-d,-.42,-.5,d,.42,z+.1,[1.04,1.04,1.04],47);tunBox((a,b,c)=>F(x+a,v+b,c),-d-.12,-.55,z+.1,d+.12,.55,z+.5,[1.2,1.2,1.2],47);
    post(F(x-e*.02,v+3,.9),F(x-e*.3,v+3,.86),.07,[.2,.2,.2],5,.07,44)}
   // bollard lights down both sides of the cutting, closer together toward the portal
   for(let v=-88;v<-8;v+=16){const C=(a,b,c)=>F(X(v)-e*1.1+a,v+b,c);post(C(0,0,-.1),C(0,0,.95),.11,[.12,.12,.12],6,.11,44);post(C(0,0,.95),C(0,0,1.22),.11,[1.6,1.0,.42],6,.11,7);post(C(0,0,1.22),C(0,0,1.32),.17,[.1,.1,.1],6,.05,44);glow(C(-e*.1,-.1,1.1),ORANGE,.9,260);lamp(C(-e*.5,0,1.5),ORANGE,1.15,8.5)}}
  tunPortalDeco(F,7);tunMouth(F,[.34,.17,.055]);tunMouth(F,[.16,.08,.028],-7);
  for(const u of [-11,0,11]){lamp(F(u,-7,18),[1,.58,.24],.42,32);}
  for(const e of [-1,1]){tunFlood((a,b,c)=>F(a,b,c+14.3),e*6,.7,[1,.62,.28],1.2)}
  // chain-link fence on top of the walls by the portal
  for(const e of [-1,1])for(let v=-44;v<-6;v+=4){const C=(t,z)=>F(e*(tunWallX(t)+.5),t,tunWallH(t)+z);post(C(v,.2),C(v,1.7),.035,[.3,.32,.33],3,.035,44);post(C(v,1.7),C(v+4,1.7),.025,[.3,.32,.33],3,.025,44);post(C(v,.9),C(v+4,.9),.015,[.25,.26,.27],3,.015,44)}
 });
 tunRockCut();tunRoadside();
 // low mist in the cutting and across the face
 group({from:3200,to:3630,flat:1},()=>{for(const [v,u,w,z,h,c] of [[-30,0,60,-2,16,.06],[-6,-55,80,16,34,.10],[-4,60,90,18,36,.10],[26,-30,130,56,40,.08],[-70,0,50,-2,10,.04]])q(F(u-w,v,z+h),F(u+w,v,z+h),F(u+w,v,z),F(u-w,v,z),[c*.75,c*.95,c*1.35],111)});
}

// rock shouldering up to the road before the walls begin, with young firs and boulders on the banks
function tunRockCut(){
 const {q,q4,group}=K,a=3470,b=3564;
 group({from:3150,to:3636},()=>{for(const e of [-1,1]){
  const hd=heading(3520),G=(s,x)=>{const p=at(s,x);p[2]=ground(p[0],p[1]);return p},top=s=>(e>0?5.2:7)*sm(a,a+34,s)*(1-.75*sm(b-16,b,s))*(.65+.75*vn(s*.09,e*4+7));
  const P=(s,j)=>{const t=j/7,h=top(s),n=(vn(s*.21+e*5,j*.8)-.5)*2.6+(vn(s*.6,j*1.7+e)-.5)*1.2,x=mix(11.2,9.4,sm(a,a+50,s))+(j?n*.7+t*t*2.8:0);return at(s+(j?(hsh(floor(s*2),j+e*9)-.5)*1.2:0),e*max(8.4,x),t*h-.25)};
  for(let s=a;s<b;s+=2.5){for(let j=0;j<7;j++){const l=(t,j)=>[.05+.30*sm(0,7,j)*vn(t*.2+e,j*.6),j>6?.45:j*.02];q4(P(s,j),P(s+2.5,j),P(s+2.5,j+1),P(s,j+1),l(s,j),l(s+2.5,j),l(s+2.5,j+1),l(s,j+1),[.62,.62,.64],42)}const o=G(s,e*18.5),o2=G(s+2.5,e*18.5);o[2]-=.3;o2[2]-=.3;q(P(s,7),P(s+2.5,7),o2,o,[.85,.95,.88],14);
   if(hsh(s,e+31)<.55){const p=P(s,7),w=.8+hsh(s,32)*.7,c=cos(hd)*w,z=-sin(hd)*w;p[2]-=.2;q(add(p,[-c,-z,w*1.15]),add(p,[c,z,w*1.15]),add(p,[c,z,0]),add(p,[-c,-z,0]),mul([.5,.63,.6],.7+.4*hsh(s,33)),2,CARD.fern)}}
  for(let i=0;i<95;i++){const s=3436+hsh(i,e+41)*128,x=13.5+hsh(i,e+42)**1.3*24,p=G(s,e*x);if(gNear<12.5)continue;const h=3.2+hsh(i,e+43)*7;treeCard(p[0],p[1],p[2]-.5,h,'fir',mul([.41,.53,.58],.75+.5*hsh(i,44)),h>6,-hd)}
 }})
}
// boulder half sunk in the ground
function tunRock(p,r,n,h=.75,tint=[.62,.62,.64]){const {q4}=K,N=8,M=3,V=[],L=[];
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=(i%N)/N*TAU+hsh(n,3)*6,b=j/M*PI/2,R=r*(.72+.5*hsh(i%N+n*7,j*(j<M?1:0)))*(j===M?.55:1),d=[cos(a)*cos(b),sin(a)*cos(b),sin(b)];V.push(add(p,[d[0]*R*1.15,d[1]*R,d[2]*R*h-r*.22]));L.push([clamp(dot(d,tunMoon))*.42+.04,d[2]>.8?.28:0])}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=b+N+1,d=a+N+1;q4(V[d],V[c],V[b],V[a],L[d],L[c],L[b],L[a],tint,42)}}
const tunCard=(p,w,h,hd,c,uv=CARD.fern,k=2)=>{const a=cos(hd)*w,b=-sin(hd)*w;K.q(add(p,[-a,-b,h]),add(p,[a,b,h]),add(p,[a,b,0]),add(p,[-a,-b,0]),c,k,uv)};
// five by seven dot letters for the message board
function tunText(F,u,v,z,t,d,c){for(const ch of t){if(ch===' '){u+=d*4;continue}
 const R={T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],N:[17,25,25,21,19,19,17],E:[31,16,16,30,16,16,31],L:[16,16,16,16,16,16,31],I:[14,4,4,4,4,4,14],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],S:[15,16,16,14,1,1,30],O:[14,17,17,17,17,17,14]}[ch];
 for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(R[j]>>(4-i)&1){const x=u+i*d,y=z-j*d,r=d*.42;K.q(F(x-r,v,y+r),F(x+r,v,y+r),F(x+r,v,y-r),F(x-r,v,y-r),c,7,[.25,.25,.75,.75])}u+=d*6}}
// the last stretch before the portal: boulders, brush, gutters, a message board, a maintenance hut
function tunRoadside(){
 const {q,post,box,frame,frameAt,lamp,glow,group}=K,hd=heading(3500),G=(s,x)=>{const p=at(s,x),z0=p[2],v=s-A.t1a,e=sign(x);p[2]=ground(p[0],p[1]);if(v>-50)p[2]=z0+max(-.1,(p[2]-z0)*(1-sm(-50,-26,v)));return p};
 group({from:3150,to:3636},()=>{
  for(const e of [-1,1]){
   for(let i=0;i<30;i++){const near=i<13,s=near?3438+i*2.9+hsh(i,e+71)*2:3548+(i-13)*2.75+hsh(i,e+71)*2,r=.45+hsh(i,e+72)**2*1.75,x=8.1+r+hsh(i,e+73)*(near?7:2.2);if(near&&e<0&&s>3458&&s<3470||near&&e>0&&s>3452&&s<3464&&x<14||s>3606)continue;tunRock(G(s,e*x),r,i+e*40)}
   for(let i=0;i<120;i++){const s=3437+i*1.36+hsh(i,e+75),x=7.9+hsh(i,e+76)**1.5*(s>3545?3.4:11);if(e<0&&s>3447&&s<3471&&x>8.2&&x<15.5)continue;const p=G(s,e*x),w=.6+hsh(i,e+77)*1.0,b=hsh(i,e+78);p[2]-=.15;
    if(b<.62)tunCard(p,w,w*1.15,hd+(b-.3),mul([.5,.63,.6],.55+.5*hsh(i,79)));else if(b<.9||x<9.5)tunCard(p,w*1.35,w*1.5,hd+(b-.75)*2,mul([.36,.47,.38],.6+.5*hsh(i,79)),[.60,.12,.89,.56]);else treeCard(p[0],p[1],p[2]-.3,2.8+hsh(i,80)*4.5,'fir',mul([.41,.53,.58],.8+.4*hsh(i,79)),false,-hd)}
   // concrete gutter with water in it, grates
   for(let s=3440;s<3614;s+=4){const t=s+4,Y=(s,x,z)=>at(s,e*x,z),c=[1.0,1.0,.95];q(Y(s,6.62,.1),Y(t,6.62,.1),Y(t,6.78,.12),Y(s,6.78,.12),c,47,[s,0,t,.2]);q(Y(s,6.62,.1),Y(t,6.62,.1),Y(t,6.58,-.1),Y(s,6.58,-.1),c,47,[s,.2,t,0]);q(Y(s,6.78,.12),Y(t,6.78,.12),Y(t,7.3,.0),Y(s,7.3,.0),[.035,.045,.06],e>0||s%12?0:5);q(Y(s,7.22,.2),Y(t,7.22,.2),Y(t,7.22,-.05),Y(s,7.22,-.05),mul(c,.9),47,[s,.2,t,0]);q(Y(s,7.22,.2),Y(t,7.22,.2),Y(t,7.46,.2),Y(s,7.46,.2),mul(c,1.15),47,[s,0,t,.3]);
    if(s%24===0){const F=frame(s,e*7.0);for(let i=0;i<6;i++)box(F,-.24,i*.16,.1,.24,i*.16+.08,.16,[.25,.26,.27],44)}}}
  // message board on the right, two flashing lamps over it
  {const F=frame(3458,9.9),a=[1.7,.92,.16];for(const u of [-1.7,1.7]){post(F(u,.1,-.5),F(u,.1,5.1),.11,STEEL,6);post(F(u,.1,-.3),F(u,.1,.5),.24,[.4,.4,.38],6,.2,5)}
   box(F,-2.6,-.16,2.75,2.6,.2,5.0,[.045,.05,.05],44);for(const [x0,x1,z0,z1] of [[-2.68,2.68,4.95,5.05],[-2.68,2.68,2.68,2.78],[-2.68,-2.58,2.7,5.02],[2.58,2.68,2.7,5.02]])box(F,x0,-.3,z0,x1,.2,z1,[.3,.32,.33],44);
   tunText(F,-1.6,-.19,4.72,'TUNNEL',.094,a);tunText(F,-2.15,-.19,3.72,'LIGHTS ON',.083,a);
   for(const [u,ph] of [[-2.2,0],[2.2,.5]]){post(F(u,0,5.05),F(u,0,5.2),.06,ASH,4);box(F,u-.24,-.1,5.15,u+.24,.14,5.62,[.05,.05,.05],44);q(F(u-.19,-.12,5.58),F(u+.19,-.12,5.58),F(u+.19,-.12,5.2),F(u-.19,-.12,5.2),[1.9,1.0,.16],48,[ph,0,ph,1]);glow(F(u,-.2,5.4),[.75,.4,.07],.8,300)}
   glow(F(0,-.3,4),[.5,.27,.05],2.3,280);lamp(F(0,-2.6,2.6),[1,.6,.15],1.1,7);}
  // maintenance hut on the left: open lit door toward the traffic, window, bulkhead lamp, drums, cabinet
  {const F=frame(3461,-11.3),w=[1.05,1.02,.95],z0=-.4,H=3.0;
   const wall=(a,b,c,d,u0,u1,f)=>q(a,b,c,d,mul(w,f),47,[u0,H,u1,z0]);
   wall(F(-2.1,0,H),F(-.75,0,H),F(-.75,0,z0),F(-2.1,0,z0),0,1.35,1);wall(F(.45,0,H),F(2.1,0,H),F(2.1,0,z0),F(.45,0,z0),2.5,4.2,1);q(F(-.75,0,H),F(.45,0,H),F(.45,0,2.25),F(-.75,0,2.25),w,47,[1.35,3,2.5,2.25]);
   wall(F(2.1,0,H),F(2.1,5.2,H),F(2.1,5.2,z0),F(2.1,0,z0),0,5.2,.85);wall(F(-2.1,5.2,H),F(-2.1,0,H),F(-2.1,0,z0),F(-2.1,5.2,z0),0,5.2,.7);
   // what is seen through the door: lit room, shelf, board
   q(F(-.75,1.5,2.25),F(.45,1.5,2.25),F(.45,1.5,.05),F(-.75,1.5,.05),[1.25,.86,.45],7,[.15,.1,.85,.9]);q(F(-.75,0,.06),F(.45,0,.06),F(.45,1.5,.06),F(-.75,1.5,.06),[.5,.34,.18],5);q(F(-.75,1.5,2.25),F(-.75,0,2.25),F(-.75,0,.05),F(-.75,1.5,.05),[.62,.42,.22],5);q(F(.45,0,2.25),F(.45,1.5,2.25),F(.45,1.5,.05),F(.45,0,.05),[.75,.5,.26],5);
   for(const z of [1.0,1.55])box(F,-.1,1.2,z,.45,1.5,z+.05,[.25,.15,.08],44);for(let i=0;i<4;i++)box(F,-.05+i*.12,1.25,1.05,.04+i*.12,1.4,1.2+hsh(i,4)*.22,[[.5,.1,.06],[.1,.2,.35],[.5,.4,.1],[.3,.3,.3]][i],44);
   for(const [a,b,z,y] of [[-.85,-.75,0,2.35],[.45,.55,0,2.35],[-.85,.55,2.25,2.37]])box(F,a,-.06,z,b,.06,y,[.16,.2,.17],44);{const a=F(.5,-.02,2.22),b=F(1.35,-.8,2.22);q(a,b,sub(b,[0,0,2.15]),sub(a,[0,0,2.15]),[.12,.27,.2],44)}
   q(F(2.12,1.6,2.2),F(2.12,3.2,2.2),F(2.12,3.2,1.2),F(2.12,1.6,1.2),[1.2,.8,.4],7,[.2,.2,.8,.8]);for(const v of [1.6,2.4,3.2])box(F,2.1,v-.04,1.15,2.18,v+.04,2.25,[.14,.18,.15],44);for(const z of [1.15,1.7,2.2])box(F,2.1,1.56,z-.03,2.18,3.24,z+.03,[.14,.18,.15],44);
   q(F(-2.6,-.75,3.0),F(2.6,-.75,3.0),F(2.6,5.8,3.55),F(-2.6,5.8,3.55),[.17,.2,.2],8,[0,0,5,6]);q(F(-2.6,-.75,3.12),F(2.6,-.75,3.12),F(2.6,-.75,2.94),F(-2.6,-.75,2.94),[.4,.42,.4],44);q(F(2.6,-.75,3.12),F(2.6,5.8,3.67),F(2.6,5.8,3.45),F(2.6,-.75,2.94),[.3,.32,.3],44);
   post(F(-.15,-.1,2.72),F(-.15,-.3,2.68),.12,[1.6,1.15,.6],6,.09,7);glow(F(-.15,-.4,2.66),WARM,1.7,340);lamp(F(-.15,-1.5,2.3),[1,.68,.34],1.0,9);lamp(F(3.6,2.4,1.8),[1,.68,.34],.7,6);glow(F(-.15,-.1,1.3),[.7,.46,.2],2.0,260);
   for(const [u,v,c] of [[1.55,-.55,[.45,.12,.05]],[-1.5,-.6,[.12,.2,.28]],[-1.9,-1.25,[.45,.12,.05]]]){post(F(u,v,-.1),F(u,v,.85),.3,c,8,.3,44);post(F(u,v,.83),F(u,v,.86),.3,mul(c,1.4),8,.02,44)}
   q(F(-2.9,-2.6,-.02),F(4.1,-2.6,-.02),F(4.1,5.6,.02),F(-2.9,5.6,.02),[.75,.74,.7],47,[0,0,7,8.2])}
  // beacon on a post on the left near the walls
  {const F=frame(3545,-7.9);post(F(0,0,-.5),F(0,0,3.9),.06,STEEL,5);box(F,-.2,-.12,3.2,.2,.1,3.62,[.05,.05,.05],44);q(F(-.16,-.14,3.58),F(.16,-.14,3.58),F(.16,-.14,3.24),F(-.16,-.14,3.24),[1.9,1.0,.16],48,[.25,0,.25,1]);glow(F(0,-.2,3.42),[.8,.42,.08],.9,300);lamp(F(0,-1.6,2.8),WARM,.7,4.5)}
 })}
// ===== 2: Widow Gorge =====
function tunGorge(){
 const {q,q4,post,frame,frameAt,box,lamp,glow,group,put}=K,sm0=(A.t1b+A.t2a)/2,o=at(sm0),hd=heading(sm0),F=frameAt(o,hd),L=65;
 const prof=[[0,-47],[9,-46],[17,-40],[26,-30],[38,-24],[47,-11],[56,-3],[62,5],[67,21],[72,34],[78,38],[84,56],[93,66],[104,86],[130,104],[175,120],[260,118]];
 const fall=u=>exp(-(((u+31)/7)**2));// the notch the water has cut
 const H=(u,v)=>{const a=abs(u),n=v>0?1:0;let w=abs(v);w+=(vn(u*.045+n*9,3)-.5)*22*sm(14,46,a)+(vn(u*.13+n*5,v*.05)-.5)*8*sm(13,26,a);
  w-=n?fall(u)*13*sm(30,60,w):0;const side=u>0?1-.62*sm(30,300,u):1+.35*sm(40,200,-u);
  let h=tunPoly(prof,w);h=h>0?h*side:h;h+=u>0?-.10*u*(1-sm(30,90,w)):.30*max(0,-u-20)*(1-sm(30,95,w))+sm(90,220,-u)*60;
  h+=(vn(u*.05,v*.05+n*4)-.5)*9*sm(13,30,a)+(vn(u*.2,v*.2)-.5)*2.4*sm(12,22,a);
  const c=1-sm(12.5,19,a);if(c>0){const y=abs(v)<L+.15?min(h,-3.2-2.2*sm(L-1,L-14,abs(v))):max(h,13.3);h=mix(h,y,c)}return h};
 const us=[...tunRow(16,250,3.2,1.09).map(x=>-x).reverse(),-12.8,-8,-3,3,8,12.8,...tunRow(16,320,3.6,1.105)];
 const half=tunRow(2,62,4.2).concat([64.9,65.4,68,70.8,73.6,76.5,79.5,83,87,92,98,106,116,130,150,178,215]);
 group({from:3880,to:4296,far:520},()=>{
  tunLand(F,us,[-1.5,...half],H,{skip:(u,v)=>abs(u)<12.9&&v>64&&v<65.4});
  for(let i=0;i<620;i++){if(i%120===0)put();const u=-190+tunSeed(i,21)*430,v=8+tunSeed(i,22)*165,z=H(u,v),n=hypot(H(u+2,v)-z,H(u,v+2)-z)/2;if(abs(u)<16||abs(u+31)<9&&v<100||n>1.5&&tunSeed(i,23)>.2||n>2.6)continue;tunTree(F(u,v,z),7+tunSeed(i,24)*13,hd+(tunSeed(i,25)-.5)*.5,tunSeed(i,26)<.3?'red':'fir',.6+.6*tunSeed(i,27))}
  for(let i=0;i<80;i++){const u=(tunSeed(i,31)*2-1)*60,v=55+tunSeed(i,32)*40;if(abs(u)<15)continue;const p=F(u,v,H(u,v)-.4),w=1+tunSeed(i,33)*1.7,c=cos(hd)*w,s=-sin(hd)*w;q(add(p,[-c,-s,w*1.1]),add(p,[c,s,w*1.1]),add(p,[c,s,0]),add(p,[-c,-s,0]),mul([.34,.46,.42],.5+.7*tunSeed(i,34)),41,CARD.fern)}
 });
 group({from:4110,to:4330,far:420},()=>{const r=[...half].reverse().filter((x,i)=>i%2===0||x>60).map(x=>-x);tunLand(F,us.filter((x,i)=>i%2===0||abs(x)<20),[...r,1.5],H,{skip:(u,v)=>abs(u)<12.9&&v<-64&&v>-65.4});
  for(let i=0;i<120;i++){const u=-150+tunSeed(i,41)*330,v=-20-tunSeed(i,42)*130,z=H(u,v),n=hypot(H(u+2,v)-z,H(u,v+2)-z)/2;if(abs(u)<17||n>1.6)continue;tunTree(F(u,v,z),7+tunSeed(i,44)*12,hd,tunSeed(i,46)<.3?'red':'fir',.6+.5*tunSeed(i,47))}});
 group({from:3880,to:4300,far:1600,flat:1},()=>{
  // down the gorge to the right: ridges one behind another, the bay and the lights on its far side
  for(const [d,h,c,f,gap] of [[900,120,[.085,.1,.165],.004,.75],[560,135,[.06,.076,.13],.007,.8],[400,128,[.045,.058,.1],.011,.85]])for(let v=-d*1.1;v<d*1.1;v+=16){const y=x=>h*(.3+.8*vn(x*f+d,6)+.12*vn(x*f*6,d))*(1-gap*exp(-(((x-d*.1)/(d*.24))**2)))-18;q(F(d,v,y(v)),F(d,v+16,y(v+16)),F(d,v+16,-90),F(d,v,-90),c,20)}
  q(F(1100,-300,-36),F(1100,420,-36),F(330,170,-58),F(330,-110,-58),[.05,.07,.12],49);for(let i=0;i<60;i++)glow(F(1000+hsh(i,91)*120,-190+hsh(i,92)*560,-30+hsh(i,93)*hsh(i,94)*40),hsh(i,95)<.7?[.8,.5,.22]:[.5,.62,.8],2.4,1800);
  for(const [v,h,c] of [[330,190,[.06,.075,.125]]])for(let u=-420;u<420;u+=13){const y=x=>h*(.5+.65*vn(x*.008+2,4)+.14*vn(x*.04,9))*(1-.6*sm(60,400,x));q(F(u,v,y(u)),F(u+13,v,y(u+13)),F(u+13,v,20),F(u,v,20),c,20)}
 });
 group({from:3880,to:4306},()=>{
  // viaduct: solid parapets in panels, piers with lamps, two open arches and their columns below
  for(const e of [-1,1]){
   for(let s=A.t1b-1;s<A.t2a+1;s+=3){const t=min(s+3,A.t2a+1),x=6.95,Y=(s,x,z)=>at(s,e*x,z);q(Y(s,6.2,-.015),Y(t,6.2,-.015),Y(t,6.4,.2),Y(s,6.4,.2),[1,1,1],47,[s,.3,t,0]);q(Y(s,6.4,.2),Y(t,6.4,.2),Y(t,x,.2),Y(s,x,.2),[1.05,1.05,1],47,[s,0,t,.6]);
    q(Y(s,x,1.0),Y(t,x,1.0),Y(t,x,.2),Y(s,x,.2),[1,1,1],47,[s,1,t,.2]);q(Y(s,x-.06,1.16),Y(t,x-.06,1.16),Y(t,x-.06,1),Y(s,x-.06,1),[1.15,1.15,1.1],47,[s,1.2,t,1]);q(Y(s,x-.06,1.16),Y(t,x-.06,1.16),Y(t,x+.46,1.16),Y(s,x+.46,1.16),[1.2,1.2,1.15],47,[s,0,t,.5]);q(Y(s,x+.4,1.16),Y(t,x+.4,1.16),Y(t,x+.4,-1.7),Y(s,x+.4,-1.7),[.9,.9,.9],47,[s,1.2,t,-1.7]);q(Y(s,x-.02,.82),Y(s+2.1,x-.02,.82),Y(s+2.1,x-.02,.4),Y(s,x-.02,.4),[.6,.6,.6],47,[s,.8,s+2,.4])}
   for(let i=0;i<=8;i++){const s=A.t1b+i*(A.t2a-A.t1b)/8,G=frame(s,e*7.15);tunBox(G,-.42,-.42,-1.7,.42,.42,1.5,[1.1,1.1,1.05],47);tunBox(G,-.52,-.52,1.5,.52,.52,1.72,[1.25,1.25,1.2],47);if(i>0&&i<8&&(i%2===(e>0?1:0)))lantern((a,b,c)=>G(a,b,c+1.7),0,0,3.2,1.25,16)}
   const N=26;for(let i=0;i<N;i++){const s=v=>mix(-56,56,v/N),z=v=>-4.4-30*((v/N*2-1)**2),a=s(i),b=s(i+1),x=e*4.6;for(const d of [-.9,.9])q4(F(x+d,a,z(i)+.2),F(x+d,b,z(i+1)+.2),F(x+d,b,z(i+1)-1.5),F(x+d,a,z(i)-1.5),[a,z(i)],[b,z(i+1)],[b,z(i+1)-1.5],[a,z(i)-1.5],[1,1,1],47);q(F(x-.9,a,z(i)-1.5),F(x+.9,a,z(i)-1.5),F(x+.9,b,z(i+1)-1.5),F(x-.9,b,z(i+1)-1.5),[.6,.6,.6],47,[0,a,1.8,b]);if(i%2===0&&z(i)<-7)tunBox((u,v,w)=>F(x+u,a+v,w),-.6,-.5,z(i),.6,.5,-1.6,[1,1,1],47)}}
  q(F(-7.3,-L,-1.7),F(7.3,-L,-1.7),F(7.3,L,-1.7),F(-7.3,L,-1.7),[.4,.4,.4],47,[-7,-L,7,L]);
 });
 const back=frameAt(at(A.t1b),heading(A.t1b)+PI);
 group({from:4090,to:4300},()=>{tunPortalDeco(back,7)});
 const P2=frame(A.t2a);
 group({from:3880,to:4296},()=>{tunPortalStone(P2,10);tunMouth(P2,[.11,.14,.16]);for(const u of [-11,11])lamp(P2(u,-8,17),[1,.7,.4],.55,30);
  for(const e of [-1,1]){const x=e*14.6;tunBox(P2,min(x-1.2,x+1.2),-6,-9,max(x-1.2,x+1.2),1,11,[.9,.9,.88],47)}});
 // the fall, its spray, and cold light on it
 group({from:3900,to:4290},()=>{
  const pts=[];for(let v=104;v>14;v-=3.4){const z=H(-31,v);pts.push([v-1.6,z+.9])}let y=0;
  for(let i=0;i<pts.length-1;i++){const [v,z]=pts[i],[r,t]=pts[i+1],d=hypot(v-r,z-t),w=2.3+i*.13;for(const [g,c,ph] of [[1,.26,0],[.62,.28,7.3],[1.6,.12,3.1]])q(F(-31-w*g,v-g*.3,z),F(-31+w*g,v-g*.3,z),F(-31+w*g,r-g*.3,t),F(-31-w*g,r-g*.3,t),mul([.62,.78,1],c),112,[0,y+ph*9,1,y+d+ph*9]);y+=d}
  for(const [v,z,w,h,c] of [[46,-26,17,30,.16],[30,-46,26,30,.17],[12,-50,48,26,.1],[66,8,12,24,.1]])q(F(-31-w,v,z+h),F(-31+w,v,z+h),F(-31+w,v,z),F(-31-w,v,z),[c*.7,c*.88,c*1.1],111);
  for(const [u,v,w,z,h,c] of [[-24,34,20,-20,30,[.16,.15,.13]],[-21,24,17,-14,23,[.42,.27,.12]],[-18,12,14,-10,18,[.40,.245,.10]],[-30,44,22,-16,36,[.09,.12,.17]],[-16,-4,12,-9,15,[.28,.17,.07]]])for(const k of [0,1])q(F(u-w,v+k*3,z+h),F(u+w,v+k*3,z+h),F(u+w,v+k*3,z),F(u-w,v+k*3,z),mul(c,.17-.07*k),111);
  glow(F(-27,30,-4),[.10,.09,.075],14,240);
  lamp(F(-31,40,10),[.5,.7,1],1.5,42);lamp(F(-31,52,40),[.5,.7,1],1.1,34);
  for(const [u,v,w,z,h,c] of [[60,10,90,-44,38,.08],[150,0,120,-60,40,.09],[-110,20,60,-30,50,.06],[0,70,110,52,34,.045]])q(F(u-w,v,z+h),F(u+w,v,z+h),F(u+w,v,z),F(u-w,v,z),[c*.75,c*.92,c*1.25],111)});
}

// ===== 3: the way out and the headland =====
function tunHeadland(){
 const {q,q4,post,frame,frameAt,box,lamp,glow,group,put}=K,s0=A.t2b,P=frameAt(at(s0),heading(s0)+PI),sea=s=>seaZ-height(s);
 // sheets are laid out in road coordinates: u = distance right of the road, v = s
 const R=(u,v,z)=>at(v,u,z),edge=s=>paved(s)+1.5;
 const sh=(T,t)=>tunPoly(T,t);
 // seaward of the road on the right
 const HR=(x,s)=>{const b=sea(s),n=(vn(s*.05,x*.02+3)-.5)*16+(vn(s*.14,x*.05)-.5)*7,w=mix(30,19,sm(4800,4880,s));let t=(x-edge(s)-mix(1.5,5,sm(4735,4790,s))+n*sm(9,20,x))/w;
  let z=sh([[0,-.35],[.12,-3],[.3,-13],[.42,-16],[.62,-28],[.8,-33],[1.05,b-.2],[1.4,b-5],[3,b-14]],t);z=x<12?min(z,-.35):z;
  const up=1-sm(4590,4630,s);z=mix(z,14+x*.2,up*(1-sm(20,90,x)));const end=sm(4876,4903,s+(vn(x*.1,2)-.5)*14*sm(10,20,x));return mix(z,min(z,b-6),end)};
 const HL=(x,s)=>{const a=-x,b=sea(s),n=(vn(s*.05+7,x*.03)-.5)*20+(vn(s*.13,x*.06+2)-.5)*7;
  // cut wall by the portal, dying away into the top of the headland
  const up=(1-sm(4738,4800,s)),t=a-edge(s)-1.2-10*sm(4745,4790,s)+((vn(s*.11,a*.08+6)-.5)*9+(vn(s*.31,a*.2)-.5)*4)*sm(1,6,a-edge(s));let z=-.35+up*sh([[0,0],[2,7],[6,20],[9,23],[16,40],[30,58],[60,84],[120,92]],t+n*.3*sm(3,12,t))+(1-up)*(sm(2,16,t)*2.6+(vn(s*.06,x*.06)-.5)*3*sm(4,14,t));
  const far=mix(120,66,sm(4730,4860,s)),c=sm(far-30+n,far+14+n,a);z=mix(z,b-6,c);const end=sm(4874,4904,s+(vn(x*.1,5)-.5)*18*sm(10,20,a));return mix(z,min(z,b-6),end)};
 // the hill over the tunnel
 const HT=(x,s)=>{const t=s0+3-s+((vn(x*.06,3)-.5)*14*sm(8,24,abs(x))+(vn(x*.17,s*.09)-.5)*9)*sm(s0+1,s0-9,s);if(s>s0+.2)return abs(x)<9.4?13.2:mix(-3,sea(s)-8,sm(50,110,abs(x)));let z=13.2+sh(tunCliff,max(0,t))*(.86-.4*sm(0,120,x)+(vn(x*.02,8)-.5)*.3)+(vn(x*.06,s*.05)-.5)*8*sm(4,20,t);
  const e=sm(4600,4628,s);if(x>0)z=mix(z,min(z,9.4+max(0,8.6-x)*5.5+(1-sm(4700,4722,s))*0),e);return mix(z,sea(s)-6,sm(130,186,-x))};
 const xs=[7.7,9,10.8,13,15.6,18.4,21.4,24.6,28,31.5,35.2,39,43,48,55,66,85,120];
 const opt={lit:1,rough:.9,tint:[1.75,1.75,1.75],gain:z=>1.25};
 group({from:4540,to:5500,far:1300,bay:1},()=>{
  const ss=tunRow(4596,4916,6);
  tunLand(R,xs,ss,HR,{...opt,warp:(u,v)=>u-7.7+edge(v)-.6,chunk:18});
  const xl=[7.7,8.8,10,11.4,13,14.8,16.8,19,21.4,24.2,27.4,31,35.2,40,46,54,64,78,98,125,160].map(x=>-x).reverse();tunLand(R,xl,[...tunRow(4718.6,4790,3.4),...tunRow(4795,4916,6)],HL,{...opt,warp:(u,v)=>u+7.7-edge(v)+.6,chunk:18});
  tunLand(R,[-190,-150,-118,-92,-72,-56,-44,-34,-26,-19,-13,-9,-5,0,4,7.2,9.2],[4560,4580,4598,4612,4624,4634,4643,4651,4658,4665,4671,4677,4682,4687,4692,4697,4701,4705,4709,4713,4717,4719.9,4720.4],HT,{...opt,chunk:18});
  // headland top under the road and its nose, below the deck
  for(let s=4716;s<4884;s+=6){const z=-.4,t=s+6;q(R(-edge(s)-.4,s,z),R(-edge(t)-.4,t,z),R(edge(t)+.4,t,z),R(edge(s)+.4,s,z),[.8,.85,.8],14)}
  for(let i=0;i<5;i++){const a=4884+i*3.4,z=i=>mix(-.4,sea(4884)-3,sm(0,5,i)),x=10;for(let j=-2;j<2;j++)q(R(j*x/2,a,z(i)),R(j*x/2+x/2,a,z(i)),R(j*x/2+x/2,a+3.4,z(i+1)),R(j*x/2,a+3.4,z(i+1)),[.9,.9,.9],10)}
 });
 group({from:4540,to:5500,far:900,bay:1},()=>{
  for(let i=0;i<330;i++){if(i%110===0)put();const top=i<170,s=top?4570+tunSeed(i,51)*146:4724+tunSeed(i,51)*146,x=top?-170+tunSeed(i,52)*172:-14-tunSeed(i,52)*90,Q=top?HT:HL,z=Q(x,s),n=hypot(Q(x+2,s)-z,Q(x,s+2)-z)/2;if(n>1.3||z<-6||!top&&s>4752&&x>-24)continue;tunTree(R(x,s,z),7+tunSeed(i,54)*(top?13:6),heading(4780)+(tunSeed(i,55)-.5)*.6,'fir',.6+.5*tunSeed(i,57))}
 });
 // wind-bent cypress on the edge of the land
 const cypress=(s,x,h,k)=>{const b=R(x,s,(x>0?HR(x,s):HL(x,s))-.4),lean=[.28*h,.10*h,0],t=add(add(b,lean),[0,0,h*.7]);post(b,lerp(b,t,.55),.34,[.2,.17,.15],6,.22,3);post(lerp(b,t,.55),t,.22,[.2,.17,.15],5,.1,3);
  for(let i=0;i<9;i++){const p=add(lerp(b,t,.55+.5*hsh(i,k)),[(hsh(i,k+1)-.25)*h*.55,(hsh(i,k+2)-.4)*h*.5,h*(.08+.2*hsh(i,k+3))]),w=h*(.26+.16*hsh(i,k+4)),y=w*.62,a=heading(s)+(hsh(i,k+5)-.5)*1.5,u=[cos(a)*w,-sin(a)*w,0];q(add(sub(p,u),[0,0,y*.6]),add(add(p,u),[0,0,y*.75]),add(add(p,u),[0,0,-y*.35]),add(sub(p,u),[0,0,-y*.5]),mul([.26,.36,.36],.6+.7*hsh(i,k+6)),41,[.66,.2,.86,.5])}};
 group({from:4540,to:5300,far:700,bay:1},()=>{for(const [s,x,h] of [[4768,-17,7.5],[4772,-27,8.5],[4812,-20,6.5],[4815,-24,8],[4838,-18,7],[4858,-27,8.5],[4864,15.5,6],[4836,17,5.5],[4790,14.5,5]])cypress(s,x,h,s)});
 group({from:4480,to:4960},()=>{
  // edge of the shelf: stone parapet both sides, kerb, lamps
  for(const e of [-1,1])for(let s=e>0?4723:4726;s<4878;s+=3){if(e<0&&s>=4780&&s<4804)continue;const t=s+3,x=s=>paved(s)+.75,Y=(s,d,z)=>at(s,e*(x(s)+d),z),c=[.52,.49,.45];
   q(at(s,e*paved(s),-.02),at(t,e*paved(t),-.02),Y(t,-.55,.16),Y(s,-.55,.16),[.34,.33,.31],5);q(Y(s,-.55,.16),Y(t,-.55,.16),Y(t,0,.16),Y(s,0,.16),[.3,.3,.28],5);
   q(Y(s,0,.95),Y(t,0,.95),Y(t,0,.1),Y(s,0,.1),c,18,[s,.95,t,.1]);q(Y(s,-.07,1.08),Y(t,-.07,1.08),Y(t,.5,1.08),Y(s,.5,1.08),mul(c,1.2),18,[s,0,t,.28]);q(Y(s,-.07,1.08),Y(t,-.07,1.08),Y(t,-.07,.95),Y(s,-.07,.95),mul(c,1.2),18,[s,.3,t,.16]);q(Y(s,.45,1.0),Y(t,.45,1.0),Y(t,.45,-1.2),Y(s,.45,-1.2),mul(c,.8),18,[s,1,t,-1.2]);
   if((s-(e>0?4723:4726))%15===0)box(frame(s,e*(x(s)+.22)),-.36,-.36,-.6,.36,.36,1.4,mul(c,1.1),18,[0,2,.7,0])}
  for(let i=0;i<6;i++){const s=i===2?4777:4738+i*26,e=i%2?1:-1;roadLamp(s,e,paved(s)+.95,7.8,ORANGE,2.2,1.35)}
 });
 group({from:4540,to:5300,bay:1},()=>{tunPortalDeco(P,10);for(const u of [-11,11])lamp(P(u,-8,17),[1,.6,.26],.6,32)});
 group({from:4480,to:4730},()=>tunMouth(P,[.05,.07,.12],-1));
 tunOverlook(HL,HR,HT,sea);
 // surf along the foot of the cliffs
 group({from:4540,to:5500,far:900,flat:1},()=>{for(let s=4640;s<4900;s+=7){const X=(H,e,s)=>{let x=12;while(x<140&&H(e*x,s)>sea(s)+.2)x+=1.5;return e*x};for(const [H,e] of [[HR,1],[HL,-1]]){if(e<0&&s<4724)continue;const a=X(H,e,s),b=X(H,e,s+7);if(abs(a)>138||abs(b)>138)continue;q(at(s,a-e*1.5,sea(s)+.35),at(s+7,b-e*1.5,sea(s+7)+.35),at(s+7,b+e*3.5,sea(s+7)+.15),at(s,a+e*3.5,sea(s)+.15),[.07,.085,.11],114)}}});
}
// Inside the bend: a paved overlook with a wayside shrine, a lit path out along the land, steps down the cliff, houses on the hill
function tunOverlook(HL,HR,HT,sea){
 const {q,post,box,frame,frameAt,lamp,glow,group,tri}=K,st=[.5,.47,.42];
 group({from:4480,to:5000,bay:1},()=>{
  const a=4780,b=4804,W=s=>9+9.2*sm(a-1,a+5,s)*(1-sm(b-5,b+1,s)),Y=(s,x,z)=>at(s,-x,z);
  for(let s=a;s<b;s+=3){const t=s+3;q(Y(s,W(s),.06),Y(t,W(t),.06),Y(t,paved(t),.0),Y(s,paved(s),.0),[.2,.205,.21],18,[s*.7,W(s)*.7,t*.7,paved(t)*.7]);q(Y(s,W(s),.85),Y(t,W(t),.85),Y(t,W(t),0),Y(s,W(s),0),st,18,[s,.85,t,0]);q(Y(s,W(s)+.45,.97),Y(t,W(t)+.45,.97),Y(t,W(t)-.06,.97),Y(s,W(s)-.06,.97),mul(st,1.25),18,[s,0,t,.28]);q(Y(s,W(s)-.06,.97),Y(t,W(t)-.06,.97),Y(t,W(t)-.06,.84),Y(s,W(s)-.06,.84),mul(st,1.2),18,[s,.3,t,.16]);q(Y(s,W(s)+.45,.97),Y(t,W(t)+.45,.97),Y(t,W(t)+.45,-2),Y(s,W(s)+.45,-2),mul(st,.8),18,[s,1,t,-2])}
  for(const s of [a-.2,b+.2]){const F=frame(s,-paved(s)-1);box(F,-.45,-.45,-.5,.45,.45,1.5,mul(st,1.1),18,[0,2,.9,0]);box(F,-.55,-.55,1.5,.55,.55,1.66,mul(st,1.3),18,[0,.2,1.1,0]);lantern((u,v,z)=>F(u,v,z+1.6),0,0,.9,.22,8)}
  // the shrine: plinth, two piers, pointed niche with a gold ground, robed figure, gabled roof, candles on the steps
  const S=frameAt(at(4797,-14.2,.06),heading(4797)-.75),c=mul([.46,.46,.45],1);
  for(const [w,d,z0,z1] of [[1.9,1.5,0,.22],[1.6,1.2,.22,.44]])box(S,-w,-d,z0,w,1.1,z1,mul(st,1.1),18,[0,.3,3,0]);box(S,-1.25,-.7,.44,1.25,.9,1.25,c,18,[0,.8,2.5,0]);box(S,-1.35,-.8,1.25,1.35,1,1.38,mul(c,1.2),18,[0,.2,2.7,0]);
  for(const e of [-1,1])box(S,e*.95-.28,-.6,1.38,e*.95+.28,.9,3.1,c,18,[0,1.7,.56,0]);q(S(-.7,.45,3.3),S(.7,.45,3.3),S(.7,.45,1.38),S(-.7,.45,1.38),[1.15,.74,.28],7,[.12,.1,.88,.95]);for(const e of [-1,1])q(S(e*.67,-.6,3.1),S(e*.67,.45,3.1),S(e*.67,.45,1.38),S(e*.67,-.6,1.38),[.7,.45,.2],5);
  K.tri(S(-.67,-.58,2.5),S(-.67,-.58,3.2),S(0,-.58,3.2),[0,0],[0,.7],[.7,.7],c,18);K.tri(S(.67,-.58,2.5),S(.67,-.58,3.2),S(0,-.58,3.2),[0,0],[0,.7],[.7,.7],c,18);
  K.tri(S(-1.25,-.6,3.1),S(1.25,-.6,3.1),S(0,-.6,4.35),[0,0],[2.5,0],[1.25,1.25],c,18);for(const e of [-1,1]){q(S(e*1.55,-.85,2.95),S(e*1.55,1.1,2.95),S(0,1.1,4.5),S(0,-.85,4.5),[.16,.15,.17],18,[0,0,2,2]);q(S(e*1.55,-.85,2.95),S(0,-.85,4.5),S(0,-.85,4.34),S(e*1.55,-.85,2.79),mul(c,1.2),5)}
  post(S(0,-.7,4.45),S(0,-.7,5.15),.05,[.6,.48,.25],4,.05,44);post(S(-.22,-.7,4.93),S(.22,-.7,4.93),.05,[.6,.48,.25],4,.05,44);
  post(S(0,.05,1.38),S(0,.05,2.3),.30,[.62,.66,.74],8,.17,5);post(S(0,.05,2.3),S(0,.05,2.5),.2,[.62,.66,.74],8,.1,5);post(S(0,.05,2.48),S(0,.05,2.78),.13,[.75,.72,.66],7,.1,5);for(const e of [-1,1])post(S(e*.16,.02,2.3),S(e*.04,-.2,2.0),.07,[.62,.66,.74],5,.05,5);
  for(let i=0;i<22;i++){const u=-1.35+hsh(i,101)*2.7,l=i%3,v=[-1.35,-1.05,-.45][l]+hsh(i,102)*.12,z=[.22,.44,1.38][l],h=.1+hsh(i,103)*.16;if(l===2&&abs(u)<.6)continue;post(S(u,v,z),S(u,v,z+h),.045,[1.0,.45,.2],5,.045,7);post(S(u,v,z+h),S(u,v,z+h+.1),.026,[1.9,1.3,.5],4,.004,7);if(i%2)glow(S(u,v-.02,z+h+.06),[.8,.46,.16],.42,170)}
  for(const [u,c1] of [[-1.05,[.75,.12,.16]],[1.0,[.8,.6,.2]],[.75,[.7,.3,.5]]])for(let j=0;j<5;j++)post(S(u+hsh(j,u)*.3,-.95+hsh(j,9)*.2,.44),S(u+hsh(j,u)*.5-.1,-1+hsh(j,9)*.3,.85),.015,[.08,.2,.07],3,.07+.04*hsh(j,3),44);
  glow(S(0,-.4,2.2),[1,.62,.24],3.0,420);lamp(S(0,-2.6,1.7),[1,.6,.25],.42,8);
  // bench, telescope, the car of someone who stopped
  {const F=frame(4787,-15.2);box(F,-1.1,-.3,.42,1.1,.25,.52,[.26,.17,.1],44);for(const u of [-.8,.8])box(F,u-.1,-.25,.0,u+.1,.2,.42,st,18);const T=frame(4790.5,-16.4);post(T(0,0,0),T(0,0,1.15),.08,[.2,.27,.3],7,.06);post(T(.35,0,1.3),T(-.4,0,1.42),.14,[.25,.34,.38],8,.18);}
  lantern(frame(4783.5,-13.6),0,0,3.4,.42,11);lantern(frame(4802,-11.2),0,0,3.4,.34,10);
  // uplights on the rock face by the portal
  for(const [s,x] of [[4733,-9.6],[4748,-10.8]]){const F=frame(s,x);tunFlood(F,0,0,[1,.7,.4],.7);lamp(F(-.5,0,1.8),[1,.66,.34],.4,12)}
 });
 const onL=(s,x)=>{const p=at(s,x);return [p[0],p[1],p[2]+HL(x,s)]},bol=(p,I=1)=>{post(sub(p,[0,0,.3]),add(p,[0,0,.8]),.08,ASH,5,.07,44);post(add(p,[0,0,.8]),add(p,[0,0,1.05]),.1,[1.6,1.05,.5],6,.1,7);glow(add(p,[0,0,.95]),WARM,1.3,700);if(I)lamp(add(p,[0,0,1.3]),[1,.68,.36],I,9)};
 group({from:4480,to:5500,far:1000,bay:1},()=>{
  // path along the top from the overlook to the point
  const way=[];for(let i=0;i<=22;i++){const t=i/22,s=mix(4803,4866,t),x=-mix(16,46,sm(0,1,t))-4*sin(t*9);way.push([s,x])}
  for(let i=0;i<22;i++){const [s,x]=way[i],[t,y]=way[i+1],f=(s,x)=>add(onL(s,x),[0,0,.16]);q(f(s,x-.9),f(t,y-.9),f(t,y+.9),f(s,x+.9),[.5,.47,.42],18,[s,0,t,1.8]);if(i%3===1)bol(f(s,x+1.2),1.2)}
  // steps down the cliff in flights, a lamp at every turn, landing stage at the bottom
  let prev=null;const run=[];for(let k=0;k<5;k++)for(let i=0;i<=5;i++){if(k&&!i)continue;const t=i/5,s=k%2?mix(4834,4862,t):mix(4862,4834,t);let x=-40;const want=mix(.6,sea(4850)+1.2,(k+t)/5);while(x>-125&&HL(x,s)>want)x-=1;const p=at(s,x-1.6);p[2]=height(s)+want;run.push([p,i===5||!i])}
  for(const [p,turn] of run){if(prev){const d=sub(p,prev),n=unit([d[1],-d[0],0]),w=mul(n,.75),z=[0,0,.95];q(add(prev,w),add(p,w),sub(p,w),sub(prev,w),[.55,.5,.43],18,[0,0,hypot(...d),1.5]);q(add(prev,w),add(p,w),add(add(p,w),[0,0,-1.1]),add(add(prev,w),[0,0,-1.1]),[.4,.37,.33],18,[0,0,hypot(...d),1.1]);q(sub(prev,w),sub(p,w),add(sub(p,w),[0,0,-1.1]),add(sub(prev,w),[0,0,-1.1]),[.4,.37,.33],18,[0,0,hypot(...d),1.1]);for(const g of [w,mul(w,-1)])post(add(add(prev,g),z),add(add(p,g),z),.035,[.4,.42,.42],3,.035,44)}bol(p,turn?1.5:.8);prev=p}
  if(prev){const F=frameAt([prev[0],prev[1],seaZ+.9],heading(4860)-PI/2);box(F,-1.4,-1,-.25,1.4,11,0,[.3,.22,.15],8);for(const v of [2,6,10.5])for(const u of [-1.4,1.4])post(F(u,v,-3),F(u,v,1),.14,[.2,.15,.1],5);bol(F(1.3,10.6,0),1.6);bol(F(-1.3,4,0),1)}
  // houses wherever the hill has a shelf for one
  const sites=[];for(let i=0;i<6000&&sites.length<10;i++){const top=i%3,s=top?4600+tunSeed(i,111)*112:4726+tunSeed(i,111)*36,x=top?-118+tunSeed(i,112)*104:-95+tunSeed(i,112)*62,H=top?HT:HL,z=H(x,s);if(z<15||z>135)continue;const g=max(abs(H(x+4,s)-z),abs(H(x-4,s)-z),abs(H(x,s+4)-z),abs(H(x,s-4)-z));if(g>5||z-H(x,s+13)<5&&z-H(x,s+20)<9)continue;if(sites.some(p=>hypot(p[0]-s,p[1]-x)<17))continue;sites.push([s,x,z])}
  sites.forEach(([s,x,z],i)=>{const p=at(s,x);p[2]+=z+2;const F=frameAt(p,heading(4760)+PI+(hsh(i,121)-.5)*.9),w=3.6+hsh(i,122)*2,d=3.6,h=3+(i%2)*2.6,c=mul([.25,.235,.22],.7+.5*hsh(i,123));box(F,-w-.3,-d-1.6,-9,w+.3,d+.2,.1,[.2,.2,.21],18,[0,9,9,0]);box(F,-w,-d,0,w,d,h,c,5);
   for(const e of [-1,1])q(F(-w-.5,e*(d+.6),h-.2),F(w+.5,e*(d+.6),h-.2),F(w+.5,0,h+2.4),F(-w-.5,0,h+2.4),[.11,.12,.15],18,[0,0,8,4]);for(const e of [-1,1])tri(F(e*w,-d,h),F(e*w,d,h),F(e*w,0,h+2.2),[0,0],[1,0],[.5,1],c,5);
   for(let f=0;f<1+i%2;f++)for(let k=0;k<3;k++)if(hsh(i*5+k,f+124)<.85){const u=mix(-w+1.1,w-1.1,k/2),g=.85+.5*hsh(k,i);q(F(u-.75,-d-.05,f*2.7+2.4),F(u+.75,-d-.05,f*2.7+2.4),F(u+.75,-d-.05,f*2.7+.7),F(u-.75,-d-.05,f*2.7+.7),mul([1.6,1.0,.46],g),7,[.2,.2,.8,.8]);glow(F(u,-d-.4,f*2.7+1.6),mul([.8,.5,.22],g),3.4,1600)}
   lamp(F(0,-d-3,2.4),[1,.66,.34],.4,11);box(F,w*.4,-.4,h,w*.4+.8,.4,h+3.1,[.3,.2,.16],5)})
 })}
// (polish, fix-satday) Saturday's coast road (routes/cancer/bridge.js, Cancer v2) passes under the north side span, between the north tower in the water
// and the anchorage on Ascension Head: seen from the deck, a strip of shore with a two-lane road, a stone guard wall on the sea side and a couple of
// sodium lamps where it goes under the bridge. Left (x<0) it runs back along the bay shore toward Ellery Cove; right it climbs onto the Big Sur cliffs.
// Laid out in one fixed frame at s 4980 (Cancer's u = 0, under the side span): x across the bridge, s along it, z over the sea.
function tunCoastRoad(){
 const {q,post,lamp,glow,group,put}=K,s0=4980,o=at(s0),F0=K.frameAt([o[0],o[1],0],heading(s0)),R=(x,s,z)=>F0(x,s-s0,z);
 const lin=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const [a,p]=T[i-1],[b,r]=T[i],t=(x-a)/(b-a);return p+(r-p)*(t*t*(3-2*t))}return T[T.length-1][1]};
 // Cancer's road at the bridge, as [x, metres inland of the bridge's u = 0] and [x, height over the sea]
 const UR=[[-1100,252],[-1076,245],[-999,223],[-532,58],[-149,-8],[0,0],[150,0],[438,40],[629,73],[921,83],[1100,90]],ER=[[-1100,5.5],[-532,5.8],[-149,6.7],[0,6.8],[150,7.6],[438,28.9],[629,34.9],[921,18.6],[1100,12]];
 const sr=x=>s0-lin(UR,x),er=x=>seaZ+lin(ER,x),ends=x=>sm(-760,-640,x)*(1-sm(640,760,x));
 const H=(x,s)=>{const d=s-sr(x),e=er(x),n=(vn(x*.03,s*.03)-.5)*6+(vn(x*.11+3,s*.11)-.5)*2;let z;
  if(d>8)z=mix(e-1,seaZ-4,sm(8,40,d+n*.6));
  else if(d>-8)z=e-.3;
  else{const b=-d-8;z=e+min(7,b*.3)+n*.6*sm(0,12,b);z=mix(z,seaZ-3,sm(24,80,b+n*2))}   // a narrow rocky shelf: the land behind it is Cancer's, out of this view
  return mix(seaZ-6,z,ends(x))};
 const xs=[],ss=[];for(let x=-780;x<=780;x+=12)xs.push(x);for(let s=4800;s<=5030;s+=5)ss.push(s);
 group({from:4480,to:5600,far:2600,bay:1},()=>tunLand(R,xs,ss,H,{lit:1,rough:.35,tint:[.55,.55,.55],gain:z=>.8,chunk:16,skip:(x,s)=>H(x,s)<seaZ-3.5&&H(x-12,s)<seaZ-3.5&&H(x+12,s)<seaZ-3.5}));
 group({from:4480,to:5600,far:2200,flat:1,bay:1},()=>{
  // the road: dark asphalt with white edge lines
  for(let x=-680;x<680;x+=8){const a=x,b=x+8,P=(x,d,dz=0)=>R(x,sr(x)+d,er(x)+dz);
   q(P(a,-3.9,.04),P(b,-3.9,.04),P(b,3.9,.04),P(a,3.9,.04),[.075,.075,.08],5,[0,0,1,1]);
   for(const e of [-3.4,3.4])q(P(a,e-.08,.07),P(b,e-.08,.07),P(b,e+.08,.07),P(a,e+.08,.07),[.55,.55,.52],5,[0,0,1,1]);
   if(x%200===0)put()}
  // the guard wall on the sea side: Big Sur stone, as Cancer's
  const c=[.52,.49,.45];for(let x=-620;x<620;x+=6){const a=x,b=x+6,P=(x,dz)=>R(x,sr(x)+4.9,er(x)+dz),Pi=(x,dz)=>R(x,sr(x)+4.5,er(x)+dz);
   q(Pi(a,.9),Pi(b,.9),Pi(b,0),Pi(a,0),c,18,[a,.9,b,0]);q(Pi(a,.9),Pi(b,.9),P(b,.9),P(a,.9),mul(c,1.2),18,[a,0,b,.4]);q(P(b,.9),P(a,.9),P(a,-1.2),P(b,-1.2),mul(c,.8),18,[a,.9,b,-1.2])}
 });
 // two sodium lamps where it passes under the bridge
 group({from:4480,to:5600,far:2600},()=>{for(const x of [-80,95]){const b=R(x,sr(x)-5.2,er(x)),t=R(x,sr(x)-5.2,er(x)+8),h=R(x,sr(x)-3.4,er(x)+8);
  post(b,t,.12,ASH,6,.08,5);post(t,h,.06,ASH,4,.05,5);post(add(h,[0,0,-.15]),add(h,[0,0,.05]),.28,[1.5,1.0,.45],6,.2,7);glow(add(h,[0,0,-.3]),ORANGE,2.6,4000);lamp(add(h,[0,0,-.6]),[1,.62,.28],.9,22)}});
}
function buildTunnels(){tunBlackwood();tunBore(A.t1a,A.t1b);tunGorge();tunBore(A.t2a,A.t2b);tunFittings();tunHeadland();tunCoastRoad()}
