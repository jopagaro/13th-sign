shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_lambert,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
uniform mat4 hole_inv0 = mat4(1.0);
uniform vec4 hole_box0 = vec4(1.,-1.,1.,-1.);
uniform mat4 hole_inv1 = mat4(1.0);
uniform vec4 hole_box1 = vec4(1.,-1.,1.,-1.);
uniform vec2 hole_z0 = vec2(-1e6,1e6);
uniform vec2 hole_z1 = vec2(-1e6,1e6);
varying vec3 v_true;
varying vec3 vw;varying vec2 vv;varying vec3 vco;varying vec3 vlt;varying flat int vk;varying vec3 veye;


uniform sampler2D t_road : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_forest : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_bark : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_academy : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_signs : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_hall : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_city : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_refl : hint_default_black;
uniform sampler2D t_wref : hint_default_black;
uniform vec3 hp;uniform vec3 hd;uniform vec2 res=vec2(1600.,900.);uniform vec4 mir=vec4(0.,0.,1.,-1e9);uniform vec4 car;uniform vec4 bike;uniform vec4 air;uniform float brake;uniform float time;

const float CITYZ=-243.13,SEAZ=-247.33;
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float h1(float n){return fract(sin(n*91.17)*4375.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
vec3 facet(vec3 w,vec3 eye){vec3 n=normalize(cross(dFdx(w),dFdy(w)));return dot(n,eye-w)<0.?-n:n;}

vec3 wetMirror(float rough,float jitter){return vec3(0.);}
float fresnel(vec3 n,vec3 w,vec3 eye){return pow(1.-clamp(dot(normalize(eye-w),n),0.,1.),3.);}

float tunT(vec2 p){return texture(t_road,p).r;}
float tunLine(float x,float w0){float f=fwidth(x);return (1.-smoothstep(w0,w0+f*1.2+.0005,abs(x)))*clamp(w0*2.5/(f+.0001),0.,1.);}
vec3 tunBump(vec3 n,float h,float a,vec3 w){vec3 X=dFdx(w),Y=dFdy(w),r=cross(Y,n),q=cross(n,X);float D=dot(X,r);return normalize(abs(D)*n-sign(D)*a*(dFdx(h)*r+dFdy(h)*q)+1e-9);}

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
void matTunnel(inout vec3 col,inout vec3 alb,inout float soft,vec3 w,vec3 eye,int k,vec2 v,vec3 co,vec3 lt){
 if(k==40){
  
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
    
    vec3 f=facet(w,eye);n=normalize(vec3(dot(f,R),dot(f,T),f.z));float h=tunT(vec2(s,P)*.11)*1.3+fine*.6+tunT(vec2(s,P)*1.1)*.25;vec3 nb=tunBump(f,h,.5,w);n=normalize(vec3(dot(nb,R),dot(nb,T),nb.z));
    a=mix(vec3(.25,.22,.19),vec3(.5,.44,.37),big)*(.35+.9*fine)*(.5+.8*tunT(vec2(s,P)*.11));a=mix(a,vec3(.5,.49,.46)*(.6+.5*fine),smoothstep(.56,.62,tunT(vec2(s*.019+.3,P*.05+sd*.2))));
    float m=max(tunLine(fract(s*3.3)-.5,.05),tunLine(fract(P*3.3)-.5,.05))*smoothstep(3.2,3.6,P);a*=1.-.45*m;gloss=.25*streak;shin=18.;
   }else if(P<3.05&&st!=4.){
    if(st==2.){
     
     float u=s/2.,pn=h1(floor(u)+sd*7.);a=vec3(.60,.64,.66)*(.86+.16*pn);
     a=mix(a,vec3(.34,.035,.03),step(1.02,P)*step(P,1.5));a=mix(a,vec3(.8,.82,.8),step(1.56,P)*step(P,1.64));a=mix(a,vec3(.07,.09,.1),step(P,.5)+step(2.88,P));
     a*=1.-.75*tunLine(fract(u)*2.-1.,.014+.0)-.0;a*=1.-.6*tunLine(abs(fract(u)-.5)*2.-1.,.016);a*=1.-.5*tunLine(P-2.1,.012);
     n=normalize(n+vec3(0.,(pn-.5)*.035+(tunT(vec2(s*.15,P*.1))-.5)*.05,(h1(floor(u)*3.+sd)-.5)*.03));gloss=.62;shin=90.;
    }else{
     
     vec2 b=vec2(s/.30,(P-.45)/.225);vec2 c=floor(b),f=abs(fract(b)-.5);float r=h2(c+sd*17.),near=clamp(1.-px*5.,0.,1.);
     float gr=near*max(smoothstep(.465,.49,f.x),smoothstep(.455,.485,f.y));
     a=vec3(.80,.73,.55)*(1.+(r-.5)*.22*near);float gn=step(.9,P)*step(P,1.35)+step(2.7,P)*step(P,2.85);a=mix(a,vec3(.035,.16,.10)*(.8+.5*r*near),gn);a=mix(a,vec3(.05,.07,.06),step(P,.45));
     if(h2(c*1.7+3.1)>.992)a=vec3(.36,.34,.29);a*=1.-.34*gr;
     n=normalize(n+near*vec3(0.,(r-.5)*.07,(h2(c+9.)-.5)*.07));gloss=1.*(1.-gr);shin=55.;
    }
    float dirt=.55*exp(-(P-.25)*2.4)+.24*smoothstep(.6,.9,streak)+.16*smoothstep(.5,.8,big);a*=1.-clamp(dirt,0.,.8)*(st==2.?.7:.85);a=mix(a,vec3(.2,.15,.1),leak*.65);gloss*=1.-clamp(dirt,0.,.8);
    ao=mix(.45,1.,smoothstep(3.04,2.45,P));
   }else if(st==2.){
    
    float u=s/1.0,y=(P-3.05)/1.0,fu=fract(u),fy=fract(y),n1=clamp(1.-px*1.4,0.,1.),eu=min(fu,1.-fu),ey=min(fy,1.-fy),fl=max(1.-smoothstep(.06,.085,eu),1.-smoothstep(.06,.085,ey))*n1;
    a=mix(vec3(.17,.205,.21),vec3(.25,.29,.29),fl)*(.65+.6*fine);float by=fract(y*4.)-.5,bu=eu-.12;a+=n1*n1*.12*(1.-smoothstep(.02,.035,length(vec2(bu,by*.25))));
    a*=1.-.5*n1*smoothstep(.02,.0,abs(eu-.09))*step(.09,eu);a=mix(a,vec3(.20,.095,.045)*(.6+.7*fine),smoothstep(.55,.8,streak*.8+(1.-ey)*.18)*.75);
    float sl=(fu<.5?1.:-1.)*(1.-smoothstep(.03,.0,abs(eu-.085)))*0.;n=normalize(n+vec3(0.,n1*.9*(smoothstep(.11,.085,eu)-smoothstep(.085,.06,eu))*(fu<.5?1.:-1.),0.)+sl);gloss=.22;shin=24.;
   }else{
    
    float u=s/5.,rg=h1(floor(u)+3.),fu=abs(fract(u)-.5)*5.,j=1.-smoothstep(.03,.05+px,2.5-fu);
    a=vec3(.46,.43,.385)*(.82+.25*rg)*(.5+.4*fine+.35*big)*(1.-.12*step(.5,fract(P*2.3+floor(u)*.37))*clamp(1.-px*3.,0.,1.));a*=1.-.65*j;
    a=mix(a,vec3(.62,.6,.54),smoothstep(.6,.82,streak)*smoothstep(1.1,.0,2.5-fu)*.7);a*=1.-.5*smoothstep(.45,.85,tunT(vec2(s*.11,P*.03+.5)));a*=1.-.45*smoothstep(7.,9.4,P);a=mix(a,vec3(.12,.1,.08),leak*.6);
    ao=mix(.62,1.,smoothstep(3.05,3.9,P));
   }
  }
  a*=co.z;
  col=a*ao*(tunLamps(p,n,V,lm,gloss,shin)+tunAmb(lm));
  
  float ph=mod(s-3690.+37.5,75.)-37.5,ex=mod(s-3740.+75.,150.)-75.;float no=step(abs(s-3915.),30.)+step(abs(s-4215.),95.)+step(abs(s-4440.),30.)+step(abs(s-4665.),30.),nd=step(abs(s-4490.),40.);if(sd>0.)col+=(1.-min(no,1.))*a*vec3(.12,.42,1.5)*1.5/(1.+(ph*ph+sq(p.z-2.75))*1.3);else col+=(1.-nd)*a*vec3(.08,1.3,.5)*1.3/(1.+(ex*ex+sq(p.z-2.75))*1.1);
  alb=a*.9;col-=alb*lt;soft=.35;
 }else if(k==42){
  
  vec3 f=facet(w,eye);f=f.z<0.?-f:f;vec3 b=pow(abs(f),vec3(5.));b/=b.x+b.y+b.z;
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
  
  vec4 q=texture(t_forest,v);if(q.a<.33)discard;vec3 g=vec3(dot(q.rgb,vec3(.3,.5,.2)));float l=dot(g,vec3(.333));
  col=mix(q.rgb,g,.35)*co*(.6+1.1*l)+vec3(.003,.006,.011);alb=q.rgb*1.3;soft=.85;
 }else if(k==43||k==47){
  
  float t=tunT(v*.17),u=tunT(v*.61+.3),str=tunT(vec2(v.x*.21,v.y*.034)),bd=fract(v.y/.28),r=h1(floor(v.y/.28)*1.7+floor(v.x/4.88)*7.);
  float px=fwidth(v.y)+.0001,nr=clamp(1.-px*4.,0.,1.);vec3 a=vec3(.54,.535,.515)*co*(.72+.32*t)*(.82+.3*u)*(1.-nr*.22*(1.-smoothstep(.0,.06,bd)))*(1.+nr*(r-.5)*.12);
  a*=1.-.22*smoothstep(.56,.86,str)*smoothstep(.3,.7,t+u-.5);a*=1.-.3*smoothstep(.5,.8,tunT(v*.043));
  vec2 pn=vec2(fract(v.x/2.44),fract(v.y/2.24));a*=1.-clamp(1.-fwidth(v.x)*5.,0.,1.)*max(.22*(1.-smoothstep(.004,.012,min(pn.x,1.-pn.x))),.5*(1.-smoothstep(.004,.018,min(pn.y,1.-pn.y))));
  vec2 th=(abs(pn-.5)-vec2(.25,.27))*vec2(2.44,2.24);a*=1.-.6*(1.-smoothstep(.03,.05+px,length(th)));
  vec3 f=facet(w,eye);float M=max(0.,dot(f,vec3(-.62,-.42,.66)));
  col=a*(vec3(.14,.17,.25)+M*vec3(.34,.40,.54));
  if(k==43){float z=max(v.y,0.),fl=0.;for(int i=0;i<3;i++){float c=i==0?7.4:i==1?11.5:16.5,g=abs(abs(v.x)-c)/(.6+.15*z);fl+=exp(-g*g*1.3)/(1.+sq(z/(i==2?5.:i==1?10.:7.)))*(i==0?.8:1.15);}
   
   col+=a*vec3(1.6,.98,.46)*fl*(.75*length(f.xy)+1.5*max(-f.z,0.)+.05)*smoothstep(-.3,.5,z);}
  else a=mix(a,vec3(.05,.07,.045),smoothstep(.58,.78,tunT(vec2(v.x*.09,v.y*.05))+.06)*.8);
  alb=a*1.35;soft=.5;
 }else if(k==45){
  
  float r=length(v),an=atan(v.y,v.x);if(r>1.)discard;float bl=smoothstep(.1,.5,sin(an*7.+r*2.4-time*co.z*9.)),gd=max(tunLine(fract(r*6.)-.5,.05),smoothstep(.97,1.,abs(cos(an*4.)))*.8);
  vec3 a=mix(vec3(.02),vec3(.30,.33,.35),bl*step(.24,r)*(.45+.55*r));a=mix(a,vec3(.22),step(r,.24));a=mix(a,vec3(.16,.17,.18),gd*.8);a*=1.-.8*smoothstep(.9,1.,r);col=a*co.x;alb=a*co.y;soft=.4;
 }else if(k==49){
  
  float n=tunT(w.xy*.012+vec2(time*.004,0.)),m=tunT(w.xy*.051-vec2(time*.01,0.));col=co*(.6+1.4*smoothstep(.45,.8,n*.6+m*.5));soft=.7;
 }else if(k==48){
  col=co*(.12+1.1*step(.5,fract(time*.9+v.x)));soft=.2; 
 }else if(k==44){
  
  float t=tunT(w.xy*.5+w.z*.31);col=co*(.10+.06*t);alb=co*(.75+.5*t);soft=.35;
 }else if(k==46){
  
  float y=fract(v.y*6.),e=step(.08,fract(v.x*.8));col=co*(.12+.55*y*y)*e;alb=co*(.3+.9*y)*e;soft=.4;
 }
}
void addTunnel(inout vec3 col,vec3 w,vec3 eye,int k,vec2 v,vec3 co){
 float d=length(w-eye);
 if(k==110)col=co*exp(-sq(v.x*2.1/(.28+.72*v.y)))*pow(max(1.-v.y,0.),1.4)*smoothstep(4.,18.,d)*(.6+.8*tunT(vec2(w.x+w.y,w.z)*.05+time*.01)); 
 else if(k==111){float n=tunT(vec2(w.x*.7+w.y*.6,w.z*1.7)*.013+vec2(time*.006,0.)),m=tunT(vec2(w.x-w.y,w.z*2.4)*.031-vec2(time*.012,time*.004));vec2 p=v*2.-1.;col=co*smoothstep(1.,.15,dot(p,p))*smoothstep(.5,1.15,n+m)*smoothstep(5.,30.,d);} 
 else if(k==112){ 
  float n=tunT(vec2(v.x*.9,v.y*.018-time*.22)),m=tunT(vec2(v.x*2.7,v.y*.05-time*.5)),g=tunT(vec2(v.x*7.,v.y*.11-time*.8));
  float e=smoothstep(0.,.22,v.x-.16*n)*smoothstep(1.,.78,v.x+.16*m);col=co*e*(.16+1.5*smoothstep(.42,.85,n*.5+m*.4+g*.2));}
 else if(k==113){vec2 p=v*2.-1.;col=co*exp(-dot(p,p)*3.2)*smoothstep(1.,.6,length(p))*smoothstep(6.,40.,d);} 
 else col=co*(.3+.7*tunT(w.xy*.1));
}


const float BDZ=-203.24,BY0=3612.96;
float bT(vec2 p){return (texture(t_road,p).r-.69)*4.;}
float bTl(vec2 p,float l){return (textureLod(t_road,p,l).r-.69)*6.;}

float bLine(float d,float h,float f){return clamp((h+f*.5-abs(d))/f,0.,1.)*min(1.,2.*h/f);}
float bRep(float x,float p){return (fract(x/p+.5)-.5)*p;}
float bLv(float h,float l){return h<0.?0.:exp(-h/l)*smoothstep(-.6,3.2,h);}

float bFlood(float z){return .95*bLv(z+36.,15.)*step(z,-.5)+.7*bLv(z,25.)+.85*bLv(z-36.3,19.)+.84*bLv(z-68.3,19.)+.86*bLv(z-100.3,18.)+1.1*bLv(z-130.3,14.);}
vec3 bSteel(vec2 m,float z,vec3 n,vec3 c,out vec3 al){
 float f=max(fwidth(m.x)+fwidth(m.y),.002),ff=smoothstep(.5,.08,f);
 float g=1.+.16*bT(m*.19)+.14*bT(vec2(m.x*.31,m.y*.017));
 float seam=max(bLine(bRep(m.y,3.1),.03,f),.6*bLine(bRep(m.x,2.6),.02,f));
 vec2 r=vec2(bRep(m.x,.3),abs(bRep(m.y,3.1))-.17);float riv=smoothstep(.065,.03,length(r))*smoothstep(.12,.03,f);
 vec3 a=c*vec3(.84,.29,.15)*g*(1.-.62*seam*ff)*(1.+.4*riv)*(.93+.14*h2(floor(vec2(m.x/2.6+.5,m.y/3.1+.5))));
 float side=n.z<-.45?1.35:n.z>.5?.22:.5+.5*abs(n.y);
 float hot=1.+.22*cos(m.x*2.4)*exp(-max(mod(z,32.),0.)/7.);
 vec3 tint=mix(vec3(1.22,.95,.62),vec3(1.1,1.,.86),smoothstep(0.,120.,z));
 al=a*1.3;return a*(vec3(.085,.105,.17)+.07*max(0.,dot(n,vec3(-.33,-.6,.73)))*vec3(.8,.9,1.2)+bFlood(z)*side*hot*tint*.92);}
vec3 bConc(vec2 m,vec3 c,out vec3 al,vec3 w){
 float f=max(fwidth(m.x)+fwidth(m.y),.002),ff=smoothstep(.45,.06,f);
 float g=1.+.2*bT(m*.17)+.18*bT(vec2(m.x*.23,m.y*.021))+.08*bT(m*1.1)*ff;
 float seam=max(bLine(bRep(m.y,1.5),.022,f),.7*bLine(bRep(m.x,3.),.02,f));
 vec2 h=vec2(abs(bRep(m.x,3.))-.75,abs(bRep(m.y,1.5))-.375);float hole=smoothstep(.034,.018,length(h))*smoothstep(.1,.02,f);
 vec3 a=c*g*(1.-.42*seam*ff)*(1.-.6*hole);
 float wet=1.-smoothstep(SEAZ+.9,SEAZ+2.4+.5*bT(vec2(m.x*.06,.3)),w.z);a=mix(a,vec3(.06,.07,.055),wet*.85);al=a*1.35;return a*vec3(.13,.16,.24);}
void matBridge(inout vec3 col,inout vec3 alb,inout float soft,vec3 w,vec3 eye,int k,vec2 v,vec3 co,vec4 fragc){
 vec3 n=k==57||k==58?vec3(0.,0.,1.):facet(w,eye);soft=.75;
 if(k==50){col=bSteel(v,w.z-BDZ,n,co,alb);}
 else if(k==51){ 
  float g=1.+.2*bT(vec2(w.x+w.y,w.z)*.23);vec3 a=co*g;float moon=max(0.,dot(n,vec3(-.33,-.6,.73)));
  col=a*(vec3(.1,.125,.2)+moon*vec3(.12,.15,.23));alb=a*1.4;}
 else if(k==52){col=bConc(v,co,alb,w);}
 else if(k==53){col=bConc(v,co,alb,w);float side=n.z<-.45?1.3:n.z>.5?.2:.55+.45*abs(n.y);
  col+=alb*.8*side*vec3(1.25,.93,.6)*(.8*bLv(v.y,11.)+.16*exp(-max(v.y,0.)/26.))*(1.+.28*cos(v.x*1.9)*exp(-v.y/5.));}
 else if(k==54){ 
  float z=w.z-BDZ;vec3 st=bSteel(vec2(w.x+w.y,w.z),z,n,co,alb);vec2 p=vec2(fract(v.x)-.5,v.y);float f=max(fwidth(v.x),.004),fy=max(fwidth(v.y),.004);
  float hw=.29*(1.-pow(clamp((p.y-.5)/.36,0.,1.),1.8));float in0=smoothstep(f,-f,abs(p.x)-hw)*smoothstep(.11-fy,.11+fy,p.y)*step(p.y,.87);
  float rim=smoothstep(f,-f,abs(p.x)-hw*1.28-.02)*smoothstep(.06-fy,.06+fy,p.y)*step(p.y,.93);
  float mul1=1.-.75*bLine(p.x,.018,f);vec3 glow=vec3(1.5,.96,.46)*(.62+.6*smoothstep(.9,.1,p.y))*mul1;
  col=mix(st*(1.+.5*(rim-in0)),glow,in0);alb*=1.-in0;soft=mix(.75,.15,in0);}
 else if(k==55){ 
  float T=floor(v.x);vec2 p=vec2(fract(v.x),v.y);float f=max(fwidth(v.x),fwidth(v.y));float on=0.;vec3 c=vec3(0.);
  if(T<.5){vec2 q=p-.5;on=max(smoothstep(.085+f,.085-f,abs(q.x))*step(-.06,q.y)*step(q.y,.36),smoothstep(f,-f,abs(q.x)-(q.y+.37)*.95)*step(q.y,-.04));c=vec3(.15,1.5,.62);}
  else if(T<1.5){vec2 q=p-.5;on=smoothstep(.075+f,.075-f,min(abs(q.x-q.y),abs(q.x+q.y))*.8)*step(max(abs(q.x),abs(q.y)),.31);c=vec3(1.6,.12,.05);}
  else if(T<2.5){float x=p.x*5.,ph=fract(x-abs(p.y-.5)*.9+.25*0.);float cell=floor(x+abs(p.y-.5)*.9);float y=abs(p.y-.5);
   float u=fract(x+y*1.1);on=smoothstep(f*5.,-f*5.,abs(u-.45)-.17)*step(y,.4);float run=fract(time*1.15-floor(x+y*1.1)*.2);c=vec3(1.7,.86,.12)*(.25+.95*step(run,.45));}
  else{float r=p.x,a=fract(r*3.-time*.55+v.y*0.);on=.35+.65*step(.5,fract(r*22.));c=mix(vec3(1.4,.25,.7),vec3(.3,.8,1.5),smoothstep(.2,.8,a))*(.7+1.1*a);}
  float dots=T<2.5?mix(1.,.5+.8*step(length(fract(p*vec2(T>1.5?70.:20.,20.))-.5),.42),smoothstep(.04,.01,f)):1.;
  col=vec3(.012,.013,.016)+c*on*dots;alb=vec3(.02);soft=.2;}
 else if(k==56){ 
  if(v.x>=100.){vec2 p=vec2(v.x-100.,v.y);float s=sin(p.x*9.-time*5.+p.y*1.6);vec3 a=mix(vec3(.75,.7,.6),vec3(.05,.1,.3),step(.5,p.y));float st=length((p-vec2(.4,.5))*vec2(1.5,1.));a=mix(a,vec3(.85,.62,.2),step(st,.2));
   col=a*(.4+.2*s);alb=a*(1.1+.4*s);}
  else{vec2 c=floor(v),p=fract(v);float r=h2(c+3.),f=max(fwidth(v.x),fwidth(v.y));vec3 a=r<.22?vec3(.34,.09,.06):r<.42?vec3(.07,.15,.3):r<.56?vec3(.07,.24,.19):r<.7?vec3(.44,.22,.06):r<.84?vec3(.36,.37,.38):vec3(.2,.2,.24);
   float e=smoothstep(0.,.03+f,p.x)*smoothstep(1.,.97-f,p.x)*smoothstep(0.,.05+f,p.y)*smoothstep(1.,.95-f,p.y);
   a*=(.7+.5*h2(c+9.))*(.35+.65*e)*(1.+.22*sin(p.x*150.)*smoothstep(.02,.004,f));col=a*vec3(.16,.19,.28);alb=a*1.6;}}
 else if(k==57){
  
  float d=length(w-eye);vec3 V=(eye-w)/d;vec2 P=w.xy;float t=time;
  float sw=bTl(P*.0021+vec2(t*.0011,t*.0007),1.)+.7*bTl(P.yx*.0047-vec2(t*.0016,t*.001),1.);
  float lo=log2(max(d,60.)*.92),far1=smoothstep(250.,1500.,d);
  float r1=bTl(vec2(P.x*.009,P.y*.017)+vec2(t*.006,t*.004),max(0.,lo-5.3)),r2=bTl(vec2(P.x*.031,P.y*.047)-vec2(t*.011,-t*.013),max(1.5,lo-3.9)),r3=bTl(vec2(P.x*.06,P.y*.15)+vec2(t*.02,t*.012),max(1.6,lo-3.))*.75*smoothstep(1300.,250.,d);
  float rp=(r1*.5+r2*.6+r3*.35)*mix(1.,.8,far1);
  vec2 p=fragc.xy/res;float hz=clamp(1.-V.z*3.2,0.,1.);p.x+=(r2*.0035+r1*.0022);p.y+=rp*.018+sw*.006;
  vec3 s=vec3(0.),mx=vec3(0.);float W=0.;
  for(int i=0;i<13;i++){float o=(float(i)-6.)/6.,g=exp(-o*o*1.9);vec2 q=vec2(p.x+r1*.0025*o,p.y+o*(.105+.03*r2)+.014*r2*o);vec3 c=textureLod(t_wref,clamp(q,.002,.998),1.3+abs(o)*1.3).rgb;s+=c*g;W+=g;mx=max(mx,c*(g*.75+.25));}
  s/=W;
  
  float l=dot(mx,vec3(.4,.45,.15));s=s*.6+max(mx-vec3(.15,.19,.34),0.)*1.7*smoothstep(.12,.36,l)*clamp(.75+.8*rp,.12,1.6);
  float F=.24+.76*pow(1.-clamp(V.z,0.,1.),4.);
  float chop=1.+.34*rp+.16*sw;
  vec3 deep=vec3(.008,.016,.034)*(1.+.5*sw*.5);
  col=deep+s*F*max(chop,.15);
  
  const vec3 M=vec3(.4636,.8363,.29);vec3 H=normalize(V+M);vec2 sl=H.xy/max(H.z,.05);vec2 mh=normalize(M.xy);float al=dot(sl,mh),ac=dot(sl,vec2(mh.y,-mh.x));
  float path=exp(-ac*ac*420.-al*al*11.);float sp=smoothstep(.15,1.5,r2*.9+r3*1.1+r1*.5+.25),sp2=smoothstep(-.6,1.6,r1+r2);
  col+=vec3(.78,.8,.86)*path*(sp*1.15+sp2*.16);
  col+=vec3(.05,.07,.12)*smoothstep(.9,2.2,r1+r2*.8+r3*.7)*.6;
  alb=vec3(0.);soft=.62;}
 else if(k==58){ 
  float f=max(fwidth(v.x),.3),up1=step(.5,v.y),x=v.x-time*(up1>.5?21.:-18.),c=floor(x/31.),h=h2(vec2(c,up1)),q=(fract(x/31.)-.2-.6*h)*31.,a=step(.38,h2(vec2(c,up1+7.)));
  float dot1=clamp(1.-abs(q)/(1.1+f*.8),0.,1.);col=vec3(.02,.022,.03)+mix(vec3(1.5,.1,.05),vec3(1.5,1.35,1.),up1)*a*dot1*min(1.,2.2/f+.35);alb=vec3(0.);soft=.15;}
 else if(k==59){ 
  vec2 c=floor(v),p=fract(v);float f=max(fwidth(v.x),.004),fy=max(fwidth(v.y),.004);float ar=p.y>.6?sqrt(max(0.,1.-pow((p.y-.6)/.27,2.))):1.;
  if(v.y>199.){ar=step(p.y,.74)*.62;}float hw=.31*ar,in0=smoothstep(f,-f,abs(p.x-.5)-hw)*smoothstep(.12-fy,.12+fy,p.y)*step(p.y,.87);
  float bar=1.-.65*max(max(bLine(p.x-.5,.018,f),bLine(abs(p.x-.5)-.16,.012,f)),bLine(bRep(p.y,.19),.014,fy));
  float rim=smoothstep(f,-f,abs(p.x-.5)-hw-.06)*smoothstep(.07-fy,.07+fy,p.y)*step(p.y,.93);
  float g=1.+.18*bT(vec2(w.x+w.y,w.z)*.15);vec3 a=co*g*(1.+.25*(rim-in0))*(1.-.3*smoothstep(.96,1.,p.x));
  float lit=h2(c+vec2(1.,5.));vec3 wn=mix(vec3(1.15,.68,.28),vec3(1.1,.86,.52),h2(c+2.))*(lit<.82?.75+.4*lit:.06)*(.75+.5*p.y);
  col=mix(a*vec3(.2,.2,.26),wn*bar,in0);alb=a*1.35*(1.-in0*.8);soft=mix(.75,.35,in0);}
}
void addBridge(inout vec3 col,vec3 w,vec3 eye,int k,vec2 v,vec3 co){
 if(k==120){ 
  float a=bTl(w.xy*.0013+vec2(time*.0009,time*.0004),3.),b=bTl(w.yx*.0037-vec2(time*.0016,0.),4.),c=bTl(w.xy*.0123+vec2(0.,time*.003),4.5),d=length(w-eye);
  float e=smoothstep(0.,.42,v.x)*smoothstep(1.,.58,v.x)*smoothstep(0.,.4,v.y)*smoothstep(1.,.6,v.y);
  float dens=smoothstep(-.8,1.5,a*1.1+b*.8+c*.45+e*1.5-.95)*e;
  
  float gl1=exp(-length(w.xy-vec2(533.5,BY0+250.))/75.)+exp(-length(w.xy-vec2(533.5,BY0+1000.))/75.),gl2=exp(-abs(w.x-533.5)/60.);
  col=(co*(.75+.35*c)+vec3(.2,.125,.06)*gl1+vec3(.03,.018,.008)*gl2)*dens*smoothstep(20.,160.,d);
 }else if(k==121){vec2 p=fract(v)-.5;float h=dot(p,p)*4.,ph=floor(v.x)*.37,b=pow(.5+.5*cos((time*.62+ph)*6.283),6.);col=co*(.12+b)*(exp(-h*26.)+.22*exp(-h*7.))*smoothstep(1.,.5,h);}
 else if(k==122){ 
  float f=max(fwidth(v.x),.002),fy=max(fwidth(v.y),.002);float b=bLine(bRep(v.x,.156),.014,f),post=bLine(bRep(v.x,3.125),.045,f),r=bLine(v.y-.12,.03,fy)+bLine(v.y-.82,.022,fy);
  float hoop=bLine(length(vec2(bRep(v.x,3.125),(v.y-.47)*1.1))-.3,.02,max(f,fy*1.1));
  float lamp1=abs(fract((v.x-12.5)/37.5+.5)-.5)*37.5;col=co*clamp(b+post+r+hoop,0.,1.)*(.3+1.1*exp(-lamp1/7.));}
 else if(k==123){ 
  float f=max(fwidth(v.x),.002);float c=bLine(v.x-.25,.07,f)+bLine(v.x-.75,.07,f);float d=length(w-eye);col=co*c*smoothstep(50.,120.,d);}
 else if(k==124){col=co*exp(-sq(v.x*2.1))*pow(max(0.,1.-v.y),2.2)*smoothstep(0.,.05,v.y)*smoothstep(4.,40.,length(w-eye));} 
 else if(k==125){ 
  float a=bT(w.xy*.06+vec2(time*.02,0.)),b=bT(w.yx*.021);float e=exp(-sq((abs(v.x)-.72)*5.))*.9+exp(-sq(v.x*2.6))*.55;col=co*e*pow(1.-v.y,1.3)*smoothstep(1.,.82,abs(v.x))*smoothstep(-.6,1.2,a+b+.35)*smoothstep(0.,.03,v.y);}
 else if(k==126){vec2 p=v-.5;float h=dot(p,p)*4.,a=bTl(vec2(w.x*.02,w.y*.034)+time*.008,1.5);col=co*exp(-h*5.)*smoothstep(1.,.6,h)*max(0.,.8+.5*a);} 
 else if(k==127){ 
  float a=abs(fract(floor(v.x)/40.-time*.11+.5)-.5),y=fract(v.x)-.5;col=co*exp(-sq(a*34.))*exp(-y*y*22.)*smoothstep(.5,.4,abs(y))*pow(1.-v.y,1.8);}
 else if(k==128){float f=max(fwidth(v.x),.002);col=co*bLine(v.x-.5,.12,f)*smoothstep(8.,40.,length(w-eye));} 
}


const vec3 SOD=vec3(1.,.55,.2);
float cB(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
vec3 cTone(float r){return r<.50?vec3(1.,.66,.33):r<.68?vec3(1.,.83,.56):r<.84?vec3(.78,.93,1.):r<.93?vec3(.74,1.,.82):r<.975?vec3(.42,.58,1.):vec3(1.,.38,.46);}
vec3 cAmb(float z,vec3 n){float s=.62+.38*dot(n,vec3(-.45,-.75,.48));return vec3(.085,.105,.18)*s+SOD*(.5*exp(-z/6.5)+.15*exp(-z/34.))*(n.z<-.5?1.5:1.);}
vec4 cTex(float row,float ty,vec2 f,vec2 gx,vec2 gy){f=clamp(f,.008,.992);vec2 s=vec2(.125,.05);return textureGrad(t_city,vec2((ty+f.x)*.125,row*.8+f.y*.05),gx*s,gy*s);}

vec3 cFar(vec2 c,float n,float sd,float occ){float S=exp2(n);vec2 g=floor(c/S),q=fract(c/S);float r=h2(g+vec2(sd*1.7,n*3.1)),r2=h2(g.yx*1.3+sd*2.3+n),fl=h2(vec2(g.y*.7,sd*3.1+n));
 float on=max(step(1.-occ,r),step(.93,fl)*step(.2,r2))*step(.1,fl);vec2 m=smoothstep(0.,.24,q)*smoothstep(1.,.76,q);return cTone(fract(r2*7.3+sd*.37))*on*(.25+1.3*r2*r2)*m.x*m.y;}

vec3 cEnv(vec3 r){vec3 e=mix(vec3(.30,.165,.085),vec3(.05,.07,.14),smoothstep(-.02,.42,r.z));vec2 q=vec2(atan(r.x,r.y)*26.,r.z*44.+sin(atan(r.x,r.y)*9.)*3.),f=fract(q);float h=h2(floor(q)),a=step(.80,h)*cB(f.x,.2,.8,.1)*cB(f.y,.25,.75,.12)*smoothstep(.75,.2,r.z)*step(0.,r.z);return e+cTone(fract(h*13.))*a*.5;}
void cWall(int st,inout vec3 col,inout vec3 alb,inout float soft,vec3 w,vec3 eye,vec2 v,vec3 co){
 float sd=floor(v.x/512.);vec2 p=vec2(v.x-sd*512.-8.,v.y);vec3 V=w-eye;float d=length(V);V/=d;vec3 n=facet(w,eye),T=vec3(-n.y,n.x,0.);
 float dn=max(dot(V,-n),.03),z=w.z-CITYZ;vec2 sl=vec2(dot(V,T),V.z)/dn;float a=h1(sd+.3),b=h1(sd+7.7),c=h1(sd+3.1);
 vec2 B=st==60?vec2(3.2,3.6):st==61?vec2(2.8,3.3):st==62||st==65?vec2(1.5,3.9):st==63?vec2(1.6,3.8):vec2(2.4,3.6);
 vec4 R=st==60?(a<.4?vec4(.85,2.35,.75,2.85):a<.7?vec4(.55,2.65,.7,2.8):vec4(1.,2.2,.5,3.05)):st==61?(a<.5?vec4(.75,2.05,.8,2.6):vec4(.5,2.3,.85,2.65)):st==62||st==65?vec4(.04,1.46,.9,3.82):st==63?vec4(.03,1.57,1.15,3.2):vec4(.5,1.9,.75,3.3);
 vec2 fw=fwidth(p),cl=p/B,id=floor(cl),q=(cl-id)*B;float lod=max(fw.x/B.x,fw.y/B.y),near=1.-smoothstep(.2,.42,lod);
 
 float t=texture(t_road,p*.11+sd*.3).r,rain=texture(t_road,vec2(p.x*.31,p.y*.018)).r;vec3 wl=co*(.55+.55*t)*(.62+.5*rain);
 float joint=1.;
 if(st==61){vec2 k=vec2(p.x/.24+.5*floor(p.y/.08),p.y/.08),f=fract(k);float fd=1.-smoothstep(.2,.8,fwidth(k.y));joint=1.-.4*fd*(1.-cB(f.x,.06,.94,.05)*cB(f.y,.12,.88,.08));wl*=mix(1.,.75+.5*h2(floor(k)),fd);}
 else if(st==60){vec2 k=vec2(p.x/1.07+.5*floor(p.y/.6),p.y/.6),f=fract(k);float fd=1.-smoothstep(.06,.25,fwidth(k.y));joint=1.-.35*fd*(1.-cB(f.x,.02,.98,.015)*cB(f.y,.03,.97,.02));wl*=mix(1.,.86+.28*h2(floor(k)),fd);}
 else if(st==64){wl*=.8+.35*step(.45,abs(q.x-1.2)/1.2*1.)+.12*step(.92,fract(q.x*3.));if(abs(q.x-1.2)<.72)wl*=b<.5?.42:.62;}
 else if(st==63)wl*=.85+.15*step(.2,fract(p.x/1.6)*1.6);
 else wl*=.6;
 wl*=joint;vec3 L=cAmb(z,n);
 
 float dep=st==60?.34:st==61?.26:st==64?.4:st==63?.16:.05;vec2 g=q+clamp(sl*dep,-3.,3.);vec2 aa=fw*.7+.004;
 float top=R.w;if(st==60&&c>.62&&a>.7){float h=(q.x-1.6)/.6;top-=.6*(1.-sqrt(max(0.,1.-h*h)));}
 float open=cB(q.x,R.x,R.y,aa.x)*cB(q.y,R.z,top,aa.y),pane=cB(g.x,R.x,R.y,aa.x)*cB(g.y,R.z,top,aa.y);
 
 if(st<62){float sill=cB(q.x,R.x-.14,R.y+.14,aa.x)*(cB(q.y,R.z-.16,R.z,aa.y)+.6*cB(q.y,R.w,R.w+.26,aa.y));wl=mix(wl,(st==61?vec3(.34,.31,.27):co*1.3),sill*(st==61?.9:.7)*near);}
 vec3 wallc=wl*L;
 
 float kr=st==60||st==61?1.:st==64?2.:4.;vec2 rid=vec2(floor(id.x/kr),id.y);float r1=h2(rid+sd*3.7),r2=h2(rid.yx*1.7+sd*1.9),r3=h2(id+sd*.71),fl=h2(vec2(id.y*.7+3.,sd*3.1));
 float occ=.2+.42*b;bool on=(r1>1.-occ||fl>.94&&r2>.15)&&fl>.1;
 vec3 tone=st==65?vec3(.22,.32,.6):cTone(fract(r2*7.3+sd*.37));float br=.35+1.1*r1*r2+.25*step(.94,fl);
 vec2 rs=vec2(kr*B.x,B.y-.35),rp=vec2(g.x+mod(id.x,kr)*B.x,g.y);float D=5.;
 vec2 tt=vec2(sl.x>0.?(rs.x-rp.x)/sl.x:rp.x/max(-sl.x,1e-3),sl.y>0.?(rs.y-rp.y)/sl.y:rp.y/max(-sl.y,1e-3));float th=clamp(min(tt.x,tt.y),0.,D);vec2 h=rp+sl*th;
 vec3 rm;float hgt=clamp(h.y/rs.y,0.,1.);
 if(th==tt.y&&sl.y>0.){float pan=cB(fract(h.x/1.6),.2,.8,.06)*cB(fract(th/1.7),.25,.6,.06);rm=tone*(.5+2.3*pan*(kr>1.5?1.:.35)+1.3*(kr>1.5?0.:exp(-12.*dot(vec2(h.x-rs.x*.5,th-2.),vec2(h.x-rs.x*.5,th-2.)))));}
 else if(th==tt.y)rm=tone*.18;
 else{rm=tone*mix(.42,.95,hgt)*(th==D?1.:.7);float fu=step(hgt,.22+.3*h2(floor(vec2(h.x*1.1+th*.9,3.))+rid))*.72;rm*=1.-fu;rm*=1.-.5*cB(fract(h.x*.6+r3),.2,.62,.02)*cB(hgt,.5,.78,.02)*step(.4,r2);}
 rm*=br*(1.-.07*th);
 
 float wx=(g.x-R.x)/(R.y-R.x),wy=(g.y-R.z)/(R.w-R.z);
 if(st<62){if(r3<.36){float o=.1+.28*h1(r3*91.);float cu=1.-cB(wx,o,1.-o,.02);rm=mix(rm,tone*br*vec3(.75,.55,.42)*(.55+.25*sin(wx*70.)),cu);}else if(r3<.62){float o=.25+.65*h1(r3*57.);rm=mix(rm,tone*br*.62,step(o,wy));}if(fract(r3*31.)<.06)rm=vec3(.25,.45,1.)*(.5+.4*sin(time*7.+r1*40.)*sin(time*3.1+r2*9.));}
 else if(r3<.4){float o=.35+.6*h1(r3*57.);rm=mix(rm,tone*br*.5*(.8+.2*step(.5,fract(wy*18.))),step(o,wy)*.85);}
 vec3 Rf=reflect(V,n);float F=(st==62||st==65?.13:.05)+.85*pow(1.-min(dn,1.),4.);
 vec3 gl=vec3(.008,.012,.02)+(st==65?vec3(.0,.004,.014):vec3(0.));if(on&&st!=65||st==65&&r1>.95)gl+=rm*(st==62?.8:st==65?.5:.95);
 gl+=cEnv(Rf)*F*(st==65?vec3(.5,.7,1.2):vec3(1.));
 
 float bar=0.;if(st<62){bar=max(cB(wy,.47,.53,aa.y*.5),a>.4&&st==60||a>.5&&st==61?cB(wx,.46,.54,aa.x*.5):0.);bar=max(bar,1.-cB(wx,.05,.95,.01)*cB(wy,.035,.965,.01));}
 else if(st==64)bar=cB(wx,.47,.53,aa.x);else bar=1.-cB(q.x,.05,B.x-.05,aa.x);
 gl=mix(gl,(st<62?(b<.5?vec3(.5,.47,.4):vec3(.06,.08,.08)):vec3(.14,.15,.17))*L*(st<62?1.:1.2),bar*near);
 if(st==62||st==65){wallc=wl*L*.6+cEnv(Rf)*F*.8;}
 vec3 fine=mix(wallc,mix(wl*L*.42,gl,pane),open);
 
 float l2=log2(max(lod*2.3,1.)),i0=floor(l2);vec2 fc=st==62||st==65?cl*vec2(.5,1.):cl;vec3 ff=mix(cFar(fc,i0,sd,occ+.04),cFar(fc,i0+1.,sd,occ+.04),l2-i0);
 if(st==65)ff*=vec3(.12,.16,.3);vec3 coarse=wl*L*.62+ff*(.85+.5*b)+cEnv(Rf)*F*.35;
 coarse+=ff*smoothstep(350.,1500.,d)*.75;col=mix(coarse,fine,near);alb=wl*1.25*(1.-open*.85*near);soft=.72;
}
void cShop(inout vec3 col,inout vec3 alb,inout float soft,vec3 w,vec3 eye,vec2 v,vec3 co){
 float hc=floor(co.g/64.);vec2 S=vec2(co.r,co.g-64.*hc);hc*=.00306796158;float ty=floor(co.b),bri=fract(co.b)*2.;vec3 V=normalize(w-eye),T=vec3(cos(hc),sin(hc),0.),n=vec3(T.y,-T.x,0.);float dn=max(dot(V,-n),.03);vec2 sl=vec2(dot(V,T),V.z)/dn,p=v,gx=dFdx(v),gy=dFdy(v);
 float row=ty>9.5?6.:ty;vec3 li=ty==1.||ty==2.?vec3(1.,.60,.28):ty==4.?vec3(.62,.84,1.2):ty==5.?vec3(.95,1.02,.95):ty==6.||ty==7.?vec3(1.,.80,.52):vec3(1.,.86,.64);
 if(ty>8.5&&ty<9.5){row=floor(h1(S.x*7.)*4.)+2.;li=vec3(.20,.23,.34);}
 bool lo=ty==6.||ty==7.||ty>9.5;if(ty>9.5)li=ty<10.5?vec3(.86,.96,1.12):ty<11.5?vec3(.10,.13,.20):vec3(1.05,.95,.74);
 float D=ty>11.5?15.:lo?9.:5.2,dd=ty>9.5?2.6:lo?3.2:ty==2.?1.6:.9;vec2 qb=v+sl*D,qe=v+sl*dd,bx=dFdx(qb),by=dFdy(qb),ex=dFdx(qe),ey=dFdy(qe);
 vec2 tt=vec2(sl.x>0.?(S.x-p.x)/sl.x:p.x/max(-sl.x,1e-3),sl.y>0.?(S.y-p.y)/sl.y:p.y/max(-sl.y,1e-3));float th=clamp(min(tt.x,tt.y),0.,D);vec2 h=p+sl*th;float u=S.y*2.;vec3 c;
 if(th==tt.y&&sl.y>0.){vec2 k=vec2(h.x/1.5,th/1.5),f=fract(k)-.5;float fd=1.-smoothstep(.2,.6,fwidth(p.x));c=li*(.34+fd*3.2*smoothstep(.16,.05,length(f))+.25*(1.-fd));}
 else if(th==tt.y){vec2 k=floor(vec2(h.x,th)/.7);c=li*(.16+.1*mod(k.x+k.y,2.));}
 else{float al=th==D?h.x:th+h.x*.37;c=cTex(.875,row,vec2(fract(al/u),1.-h.y/S.y),bx/u,by/S.y).rgb*li*(th==D?1.:.62)*(.55+.6*smoothstep(0.,.9,h.y/S.y));}
 if(ty==10.){c=li*(th==D?.82:.6)*(.62+.45*h.y/S.y)*(1.-.12*step(.94,fract(h.x/2.3)));vec2 m=p+sl*dd-vec2(S.x*.5,.55);if(abs(m.x)<1.9&&abs(m.y)<.55)c=li*(m.y>.4?.2:.5);}
 c*=1.15-.06*th;
 
 float H=ty>9.5?3.2:lo?S.y*.8:2.1,W=H*2.;vec2 e=p+sl*dd;if(e.x>0.&&e.x<S.x&&e.y>0.&&e.y<H){vec4 t=cTex(.8125,row,vec2(fract(e.x/W),1.-e.y/H),ex/W,ey/H);if(ty==10.)t.a=0.;c=mix(c,t.rgb*li*1.05,smoothstep(.3,.7,t.a)*(1.-smoothstep(.12,.3,length(ex)/W+length(ey)/W)));}
 if(ty==11.){vec2 m=e-vec2(S.x*.5,1.5);c+=vec3(1.,.72,.34)*exp(-dot(m,m)*.5)*1.2;}
 float F=.05+.8*pow(1.-min(dn,1.),4.);col=c*bri*1.1+cEnv(reflect(V,n))*F*.8;
 
 float mu=S.x>3.2?abs(fract(p.x/(S.x/floor(S.x/1.7)))-.5)*2.:abs(p.x/S.x-.5)*2.,fx=fwidth(p.x);float fr=max(smoothstep(.955-fx,.975,mu),max(smoothstep(.07+gy.y,.05,p.y),cB(p.y,S.y-.72,S.y-.66,.01)));col=mix(col,vec3(.03,.03,.035)+SOD*.03,fr*.9);alb=vec3(.02);soft=.4;
}
void matCity(inout vec3 col,inout vec3 alb,inout float soft,vec3 w,vec3 eye,int k,vec2 v,vec3 co,vec3 lt,vec4 fragc){
 float z=w.z-CITYZ;
 if(k<66)cWall(k,col,alb,soft,w,eye,v,co);
 else if(k==67)cShop(col,alb,soft,w,eye,v,co);
 else if(k==66){vec4 t=texture(t_city,v,-.6);if(t.a<.45)discard;col=t.rgb*co;alb=t.rgb*min(co,vec3(1.))*.5;soft=.5;}
 else if(k==68||k==69){
  float t=texture(t_road,w.xy*.134).r,g=texture(t_road,w.xy*.79).r,pud=smoothstep(.5,.72,t*.8+g*.2),near=1.-smoothstep(.06,.3,fwidth(v.y));vec3 a;
  if(k==68){vec2 p=v/vec2(1.2,.9);p.x+=.5*floor(p.y);vec2 f=fract(p);float j=1.-.5*near*(1.-cB(f.x,.012,.988,.012)*cB(f.y,.016,.984,.016));a=co*(.6+.55*t)*(.82+.36*h2(floor(p))*near)*j;}
  else{a=co*(.62+.5*t)*(.75+.25*g);float pw=fwidth(v.x);a=mix(a,vec3(.75,.5,.14),(1.-smoothstep(.05,.07+pw,abs(abs(v.x)-.13)))*.8*step(2.,fract(v.y*.02)*50.));a*=1.-.4*smoothstep(6.4,7.9,abs(v.x));}
  float F=.06+.9*fresnel(vec3(0.,0.,1.),w,eye);col=a*cAmb(0.,vec3(0.,0.,1.))*.9;alb=a*(1.35-.4*pud);
  if(0.<.5)col+=wetMirror(clamp((k==68?1.15:1.)-pud*1.1,0.,1.),(t-.5)*2.+g-.5)*F*(k==68?.35+.75*pud:.6+.9*pud);soft=.6;}
 else if(k==70){vec3 n=facet(w,eye);float t=texture(t_road,vec2(w.x+w.y,w.z)*.21).r,r=texture(t_road,vec2((w.x-w.y)*.4,w.z*.03)).r;vec3 a=co*(.62+.5*t)*(.7+.4*r);col=a*cAmb(z,n)*(n.z>.5?.6:1.);alb=a*1.5;soft=.72;}
 else if(k==71||k==79){vec3 n=facet(w,eye),R=reflect(normalize(w-eye),n);float rb=k==79?.65+.5*smoothstep(.1,.0,abs(fract(v.x*1.6)-.5)-.4)*(1.-smoothstep(.1,.4,fwidth(v.x*1.6))):1.;col=co*rb*cAmb(z,n)*1.2+cEnv(R)*(.05+.3*pow(1.-abs(dot(n,normalize(eye-w))),3.));alb=co*rb*1.3;soft=.72;}
 else if(k==72){float s=step(.5,fract(v.x*.9));vec3 a=mix(co,mix(co,vec3(.8,.75,.64),.85),s);col=a*(cAmb(z,facet(w,eye))*1.2+vec3(.5,.34,.18)*smoothstep(1.,.2,v.y)*.55);alb=a;soft=.5;}
 else if(k==73){vec4 t=texture(t_city,v,-.5);if(t.a<.4)discard;col=t.rgb*co*(cAmb(z+2.,vec3(0.,0.,1.))*1.6);alb=t.rgb*co*.75;soft=.6;}
 else if(k==75){float f=fwidth(v.x),id=floor(v.x);vec2 q=vec2(fract(v.x)-.5,v.y-.5);float on=.22+1.5*step(fract((id-floor(time*9.))/3.),.4),m=smoothstep(.2,.05,dot(q,q));col=co*.1+mix(vec3(1.5,.92,.4)*on*m,vec3(1.,.6,.26)*.42,smoothstep(.3,.8,f));soft=.3;}
 else if(k==77){float t=texture(t_road,vec2(w.x+w.y,w.z)*.08).r;vec3 n=facet(w,eye);col=co*(.6+.6*t)*mix(1.7,.35,clamp(v.y,0.,1.))*(1.+.35*smoothstep(400.,1600.,length(w-eye)))*(.6+.4*abs(dot(n,vec3(.5,-.86,0.))))*(.85+.25*step(.12,abs(fract(v.x)-.5)))+co*cAmb(z,n)*.5;soft=.6;}
 else if(k==78){float t=texture(t_road,w.xy*.08).r;col=co*(.5+.6*t)*(vec3(.09,.11,.17)+SOD*.05);alb=co*t*1.6;soft=.8;}
 else if(k==80){vec2 q=vec2(v.x/.14,v.y);float f=fwidth(q.x),on=f>.7?step(h2(floor(fragc.xy)),.28):step(abs(fract(q.x)-.5),.13+f*.3);if(on<.5&&v.y>.07&&v.y<.93)discard;col=co*cAmb(z,vec3(0.,0.,0.));alb=co;soft=.6;}
 else if(k==81){vec3 n=facet(w,eye),V=normalize(w-eye);float F=.2+.75*pow(1.-abs(dot(n,V)),3.);col=co+cEnv(reflect(V,n))*F;soft=.5;}
 else if(k==84){vec2 p=vec2(v.x,v.y);float t=texture(t_road,p*.09).r,m=texture(t_road,p*.21+t*.4).r,ve=smoothstep(.03,.0,abs(m-.5))*.5;vec2 f=fract(p/vec2(2.2,1.1));float j=cB(f.x,.006,.994,.006)*cB(f.y,.01,.99,.01);vec3 n=facet(w,eye),V=normalize(w-eye);vec3 a=(vec3(.02,.022,.03)+ve*vec3(.06,.07,.1))*(.4+.6*j);col=a*1.2+cEnv(reflect(V,n))*(.035+.4*pow(1.-abs(dot(n,V)),4.))*vec3(.62,.72,1.);alb=a*1.1+vec3(.008);soft=.5;}
 else if(k==82){
  float ty=co.b,t=texture(t_road,w.xy*.05).r,g=texture(t_road,w.xy*.41).r;vec2 p=v,r=p-(floor(p/30.)+.5)*30.;vec3 V=normalize(w-eye),lc=mix(vec3(1.35,.70,.26),vec3(.86,.97,1.1),co.g),a=vec3(co.r)*(.45+.6*t+.3*g);float fw=fwidth(p.x)+fwidth(p.y),ln=1.-smoothstep(.2,1.2,fw);
  if(ty>.5&&ty<1.5||ty>3.5&&ty<4.5){float W=ty<2.?2.7:4.,y=mod(p.y,18.),x=abs(fract(p.x/W)-.5)*W;a=mix(a,vec3(.42),step(W*.5-.1,x)*(step(y,5.2)+step(12.8,y))*mix(.35,1.,ln));}
  else if(ty>1.5&&ty<2.5){a*=vec3(.85,.72,.6);float y=mod(p.y,5.)-2.5;a*=1.-.45*step(abs(y),1.3)*step(.5,fract(p.x/.65))*ln;a=mix(a,vec3(.75,.8,.9),(1.-smoothstep(.06,.1+fw*.6,abs(abs(y)-.72)))*.8);}
  else if(ty>2.5&&ty<3.5){float y=abs(mod(p.y+20.,40.)-20.);a=mix(a,vec3(.7,.5,.16),(1.-smoothstep(.08,.16+fw*.5,abs(y-.2)))*.8);a=mix(a,vec3(.34),step(6.4,y)*step(y,6.8));}
  float pool=ty>4.5?1.2:exp(-dot(r,r)/150.)*1.9+.65;col=a*(lc*pool+vec3(.07,.09,.16));
  vec3 R=reflect(V,vec3(0.,0.,1.));vec2 q=p+R.xy*(9./max(R.z,.04)),e=q-(floor(q/30.)+.5)*30.,d=normalize(R.xy+1e-5);float al=dot(e,d),ac=dot(e,vec2(-d.y,d.x));col+=lc*exp(-ac*ac/1.6)*exp(-al*al/110.)*(.12+.88*pow(1.-R.z,3.))*smoothstep(.35,.65,t*.8+g*.25)*.75;alb=a;soft=.6;}
 else if(k==83){
  float t=texture(t_road,w.xy*.08).r;vec2 id=floor(v/vec2(9.,8.)),q=v-id*vec2(9.,8.);float f=fwidth(v.x)+.02,rib=1.-.25*step(.8,fract(v.x*1.2))*(1.-smoothstep(.2,.8,f*1.2)),h=h2(id),in1=cB(q.x,3.,6.,f)*cB(q.y,1.6,6.4,f)*step(.3,h);col=co*(.5+.6*t)*rib*(vec3(.12,.14,.22)+SOD*.22);
  vec3 sk=(h>.8?vec3(.7,.9,1.1):vec3(1.15,.82,.46))*(.35+.75*fract(h*7.))*(1.-.5*cB(q.y,3.9,4.1,f));col=mix(col,sk,in1);alb=co*t;soft=.5;}
 else if(k==85){vec2 q=vec2(fract(v.x-time*.045),v.y),g=fract(vec2(v.x*112.,v.y*16.))-.5;float f=fwidth(v.x*112.);vec3 c=textureGrad(t_city,(vec2(1825.,1985.)+vec2(q.x*222.,(step(.5,fract((v.x-time*.045)*.5))+q.y)*31.))/vec2(2048.,2560.),dFdx(v*.1),dFdy(v*.02)).rgb;col=c*2.*mix(smoothstep(.5,.2,length(g))*1.6,.75,smoothstep(.3,.9,f))+vec3(.012,.01,.012);soft=.2;}
 else if(k==86){
  vec3 n=facet(w,eye);bool tp=n.z>.5;vec2 C=tp?vec2(12.2,2.5):abs(n.y)>.5?vec2(12.2,2.6):vec2(2.5,2.6),id=floor(v/C),q=v-id*C;float h=h2(id+floor(w.z*.385)*3.+floor(w.yx*vec2(.4,.082)).x*.7),f=fwidth(v.x);vec3 a=h<.22?vec3(.34,.08,.04):h<.42?vec3(.05,.14,.28):h<.56?vec3(.07,.22,.17):h<.70?vec3(.42,.24,.05):h<.84?vec3(.30,.31,.32):vec3(.25,.11,.08);
  a*=1.-.35*step(.5,fract(v.x*3.))*(1.-smoothstep(.1,.35,f));float ed=cB(q.x,.12,C.x-.12,f)*cB(q.y,.08,C.y-.08,fwidth(v.y));a*=mix(.35,1.,ed);col=a*(vec3(.75,.85,.95)*(tp?.75:.5+.25*abs(n.x))+SOD*.25*exp(-z/8.));alb=a*1.2;soft=.6;}
 else if(k==87){
  float t=texture(t_road,w.xy*.134).r,g=texture(t_road,w.xy*.79).r,pud=smoothstep(.48,.68,t*.8+g*.2),near=1.-smoothstep(.05,.3,fwidth(v.y));vec2 c=v-vec2(8522.,27.);float rr=length(c),walk=step(abs(c.x),5.)*step(9.,rr);vec2 p=v/1.2;p.x+=.5*floor(p.y);
  vec2 f=fract(p),B=abs(fract(vec2(v.x-8522.,v.y-27.)/12.+.5)-.5)*12.;float j=1.-.45*near*(1.-cB(f.x,.012,.988,.012)*cB(f.y,.016,.984,.016)),band=max(step(5.4,B.x),step(5.4,B.y)),dia=step(B.x+B.y,3.4);
  vec3 a=mix(vec3(.20,.185,.165),vec3(.36,.335,.29),dia);a=mix(a,vec3(.085,.09,.105),band);if(rr<17.)a=mix(vec3(.10,.105,.12),vec3(.40,.36,.30),step(.5,fract(rr/3.4)))*(.85+.3*step(.5,fract(atan(c.y,c.x)*3.8197)));a=mix(a,vec3(.42,.39,.34),walk*step(17.,rr));a*=(.6+.55*t)*(.85+.3*h2(floor(p))*near)*j;
  col=a*cAmb(0.,vec3(0.,0.,1.))*1.1;alb=a*(1.4-.4*pud);vec2 s=vec2(abs(c.x)-5.2,mod(v.y,2.4)-1.2);float st=step(17.,rr)*exp(-dot(s,s)*9.)*1.7;s=vec2(rr-8.6,(fract(atan(c.y,c.x)*3.8197)-.5)*2.2);st+=exp(-dot(s,s)*9.)*1.5;col+=vec3(1.,.72,.36)*st;
  if(0.<.5)col+=wetMirror(clamp(1.05-pud*1.1,0.,1.),(t-.5)*2.+g-.5)*(.06+.9*fresnel(vec3(0.,0.,1.),w,eye))*(.55+.8*pud);soft=.6;}
 else if(k==88){
  bool pl=v.y>50.;vec2 p=vec2(v.x,v.y-(pl?100.:0.));float id=floor(p.x/6.),x=p.x-id*6.,f=fwidth(p.x)+.01,h=h1(id*.37+co.r*9.),t=texture(t_road,p*.06).r;vec3 a=co*(.55+.6*t)*(1.-.22*step(.5,fract(p.x*1.6))*(1.-smoothstep(.2,.6,f*1.6)));vec3 L=vec3(.07,.085,.14)+SOD*.28*exp(-p.y/9.);
  float s=pl?0.:exp(-sq(x-3.)/(1.5+sq(5.4-p.y)*.5))*smoothstep(5.7,5.2,p.y)*(.25+.75*exp(-(5.4-p.y)*.22));col=a*(L+vec3(1.5,.95,.48)*s*1.5);
  if(!pl){float d=cB(x,1.2,4.8,f)*cB(p.y,.9,4.5,f);vec3 o=h>.45?vec3(1.15,.82,.42)*(.55+.45*smoothstep(.9,4.5,p.y))*(1.-.55*step(p.y,1.+2.*h1(floor(x*1.3)+id))):vec3(.16)*(.7+.3*step(.5,fract(p.y*2.)))*(L*2.+vec3(1.5,.95,.5)*s);col=mix(col,o,d);col+=vec3(1.6,1.1,.6)*cB(x,2.7,3.3,f)*cB(p.y,5.1,5.4,f);}
  alb=a;soft=.6;}
 else if(k==89){float f=fwidth(v.x),x=fract(v.x/1.5),c=mod(v.x,22.);float o=mix(cB(x,.1,.9,.05+f),.8,smoothstep(.4,1.2,f)),h=h1(floor(v.x/1.5)*.61);col=mix(vec3(.02),co*(.75+.35*h)*(1.-.5*step(.6,h)*step(v.y,.55)),o*step(.5,c));soft=.4;}
 else if(k==76){float a=texture(t_road,w.xy*.3+time*.03).r,b=texture(t_road,w.yx*.5-time*.04).r;col=vec3(.05,.30,.34)*(.6+.9*a*b*2.)+vec3(.5,.95,1.)*smoothstep(.62,.8,a*.6+b*.55)*.6;if(0.<.5)col+=wetMirror(.5,(a-b)*3.)*.35;soft=.5;}
 else {col=co*cAmb(z,facet(w,eye));alb=co;}
 alb/=1.+.55*dot(lt,vec3(.45,.4,.15));
 
 float d=length(w-eye);if(k!=66&&k!=67&&k!=85)col=mix(col,vec3(.29,.155,.085),(1.-exp(-d/1250.))*exp(-max(z,0.)/60.)*.85);
}
void addCity(inout vec3 col,vec3 w,vec3 eye,int k,vec2 v,vec3 co){
 if(k==130)col=texture(t_city,v,-.5).rgb*co;
 else if(k==131){float s=floor(dot(co,vec3(97.,31.,57.))),q=floor(time*11.),f=h1(q*.37+s);float bad=step(.62,h1(floor(time*.45+s)+s));col=texture(t_city,v,-.5).rgb*co*(1.-bad*step(.45,f)*.85);}
 else if(k==132){float t=time*.11,a=texture(t_road,vec2(v.x*.42+w.x*.02,v.y*.5+t)).r,b=texture(t_road,vec2(v.x*.9-t*.4+w.y*.02,v.y*1.1+t*2.1)).r;float W=.16+.34*(1.-v.y),x=abs(v.x-.5+.12*(1.-v.y)*sin(time*.7+w.x+v.y*3.));col=co*smoothstep(W,W*.15,x)*smoothstep(0.,.5,v.y)*smoothstep(1.,.9,v.y)*smoothstep(.62,1.35,a+b*.8)*smoothstep(1.5,7.,length(w-eye));}
 else if(k==133)col=co*pow(clamp(v.y,0.,1.),2.2)*smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x)*(.7+.6*texture(t_road,vec2(w.x+w.y,w.z*2.)*.002).r)*smoothstep(20.,120.,length(w-eye));
 else if(k==134){vec2 p=v-.5;col=co*smoothstep(.25,0.,dot(p,p))*(.12+.88*smoothstep(.2,.95,sin(time*2.4+floor(w.x*.03)*2.1)));}
 else if(k==135)col=co*exp(-sq(v.x*2.1))*pow(1.-v.y,1.6)*smoothstep(3.,16.,length(w-eye));
 else if(k==139)col=co*pow(clamp(v.y,0.,1.),1.6)*exp(-sq((v.x-.5)*3.6))*smoothstep(0.,.03,1.-v.y+.02)*smoothstep(35.,170.,length(w.xy-eye.xy));
 else if(k==137){float n=texture(t_road,vec2(v.x*.5+w.x*.1,v.y*.35+time*.9)).r,x=abs(v.x-.5)*2.;col=co*smoothstep(1.,.0,x/(.25+.75*(1.-v.y)))*(.35+1.1*n)*smoothstep(0.,.12,v.y);}
 else if(k==138){float n=texture(t_road,vec2(w.x+w.y,w.z)*.13).r,y=1.-v.y,W=.10+.36*sqrt(y);col=co*exp(-sq((v.x-.5)/W)*1.3)*pow(v.y,1.7)*smoothstep(0.,.03,y)*(.55+.75*n);}
 else if(k==136){float f=fwidth(v.x);vec2 q=vec2(fract(v.x)-.5,(v.y-.5)*1.);float r=h1(floor(v.x)+floor(co.r*37.));vec3 c=co.g<.3?(r<.25?vec3(1.,.3,.2):r<.5?vec3(1.,.75,.3):r<.75?vec3(.3,.8,1.):vec3(.5,1.,.45)):co;float m=exp(-dot(q,q)*60.)*1.6+exp(-dot(q,q)*9.)*.22;col=c*mix(m,.18*exp(-q.y*q.y*20.),smoothstep(.35,1.,f))*smoothstep(.5,.4,abs(q.y));}
}


void vertex(){v_true=((MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vec3 c=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;veye=vec3(c.x,-c.z,c.y);vv=UV;vco=COLOR.rgb;
 float L=UV2.y;vec3 e=vec3(floor(L/65536.),mod(floor(L/256.),256.),mod(L,256.))/255.;vlt=e*e*3.;vk=int(UV2.x+.5);}
void webmain(vec3 w,vec3 eye,vec2 v,vec3 co,vec3 lt,int k,vec4 fragc,inout vec3 OUTC,inout float OUTF,inout vec3 ALB,inout int MODE){

if(0.>.5&&dot(mir.xyz,w)<mir.w+(0.>1.5?0.:.04))discard;
float d=length(w-eye);
vec3 col=co,alb=vec3(0.);float soft=1.,mist=1.;
if(k==1){
 float x=v.x,y=v.y,u=texture(t_road,v*.134).r,grain=texture(t_road,v*.79).r,b=texture(t_road,vec2(x*.852,y*.064)).r;
 float wtr=max(0.,(u*.78+grain*.22-.53)*3.),rou=.40+.61*u+.22*grain+.18*b;
 float under=step(3620.,y)*step(y,4150.)+step(4280.,y)*step(y,4720.),wd=smoothstep(4745.,4875.,y),br=step(4880.,y)*step(y,6170.),city=step(6200.,y);
 vec2 D=vec2(x-car.x,y-car.y),E_=vec2(x-bike.x,y-bike.y);
 vec3 a=mix(mix(vec3(.132,.158,.204),vec3(.18,.183,.19),under),vec3(.125,.135,.165),city);
 float hw=mix(4.76,6.75,wd),pw=max(.012,fwidth(x)),on=smoothstep(9.,16.,y)*(1.-co.b);
 a*=1.-.49*smoothstep(hw-.16,hw+1.7,abs(x))*(1.-city*.7);
 float paint=1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123)),line=1.-smoothstep(.06-pw*.4,.071+pw,abs(abs(x)-hw));
 float broken=wd*step(mod(y,12.),4.)*(1.-smoothstep(.055,.085+pw,abs(abs(x)-3.37)));
 a=mix(a,vec3(.9,.60,.161),paint*on*.83);a=mix(a,vec3(.61,.66,.68),on*max(line*(1.-city*.6),broken));
 
 float zeb=co.g*step(.5,fract(x*.8333))*step(abs(x),6.9);a=mix(a,vec3(.64,.67,.68),zeb*(.55+.45*grain));
 
 float rail=step(6740.,y)*step(y,7700.)*(1.-smoothstep(.035,.05+pw,abs(abs(abs(x)-1.72)-.72)));a=mix(a,vec3(.3,.33,.38),rail);
 float seam=br*smoothstep(17.82,17.97,mod(y,18.));a*=1.-.5*seam;
 
 if(city>.5){vec2 c=vec2(floor(x/3.37),floor(y/23.));float r=h2(c);a*=.86+.22*step(.5,r)*step(fract(y/23.),.3+.6*r)*(1.-paint);vec2 m=vec2(fract(x/3.37+.5)-.5,(fract(y/57.+floor(x/3.37)*.37)-.5)*16.9);a*=1.-.45*smoothstep(.15,.14,length(m))*(.6+.4*step(.5,fract(m.x*22.)));}
 float lanes=exp(-sq((abs(abs(x)-mix(2.34,1.72,wd))-.87)/.34))*.1;
 col=a*(rou-lanes)*(.73+.27*grain);
 alb=a*rou*1.25;
 float wet=(.5+wtr*1.1)*(1.-.62*under);
 vec3 n=vec3(0.,0.,1.);float F=.07+.9*fresnel(n,w,eye);
 col+=wetMirror(clamp(1.-wtr*1.5-.25*under,0.,1.),(u-.5)*2.+(grain-.5))*F*wet*1.15;
 float reflectance=.31+wtr*.79;
 D.x-=car.z*D.y;E_.x-=bike.z*E_.y;
 col+=vec3(1.,.929,.736)*cone(D)*0.*(.13+.31*u+.19*wtr);
 col+=vec3(.82,.9,1.)*cone(E_)*0.*(.19+.24*u);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*reflectance;
 col+=vec3(1.,.055,.03)*exp(-sq(E_.x*3.)-sq((E_.y+1.5)/2.3))*0.*reflectance;
 float sh=(1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.)))*(1.-.90*exp(-sq(E_.x/.49)-sq(E_.y/1.43))*0.);col*=sh;alb*=sh;
 soft=0.;
}else if(k==2||k==22){vec4 q=texture(t_forest,v);if(q.a<.33)discard;
 
 if(k==22&&abs(v.x-.2325)<.034&&q.r>q.g*1.08)discard;
 col=q.rgb*(co*1.25+vec3(.10,.17,.25))+vec3(.005,.011,.018);alb=q.rgb*1.7;}
else if(k==3){float t=texture(t_bark,v).r;vec3 n=facet(w,eye);col=co*t*(.62+vec3(.3,.42,.66)*max(0.,dot(n,vec3(-.46,-.7,.45))));alb=co*t*2.2;}
else if(k==4)col=texture(t_academy,v).rgb*co;
else if(k==5){float t=.47+.6*texture(t_road,v).r;col=co*t;alb=co*t*1.6;}
else if(k==6){col=texture(t_signs,v).rgb*co;alb=col*.8;}
else if(k==7){vec2 p=v-.5;col=co*(.45+exp(-dot(p,p)*8.)*.65);}
else if(k==8){float t=(.69+.33*texture(t_road,v).r)*(.72+.28*abs(cos(w.y*.524)));col=co*t;alb=co*t*1.5;}
else if(k==9){vec3 t=texture(t_hall,v).rgb;col=t*co+vec3(.022,.025,.054);alb=t*.6;}
else if(k==10||k==14){
 
 vec3 nn=facet(w,eye);nn=nn.z<0.?-nn:nn;vec2 p=nn.z>.82?w.xy:abs(nn.x)>abs(nn.y)?w.yz:w.xz;
 float a=texture(t_road,w.xy*.045).r,s2=texture(t_bark,vec2(p.y,p.x)*.09).r,t3=texture(t_road,p*.23).r,t4=texture(t_road,p*.047).r,t5=texture(t_road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 nn=normalize(nn+(vec3(t3,t5,t4)-.5)*(k==10?.8:.5));
 float moss=smoothstep(.46,.66,vn2(w.xy*.33)*.6+t3*.5),lit=vn2(w.xy*2.3);
 vec3 duff=mix(vec3(.105,.085,.062),vec3(.062,.118,.07),moss)*(.5+.9*t3)*(.72+.5*lit)*(.75+.5*a);
 vec3 al=mix(rock,duff,k==10?0.:smoothstep(.56,.74,nn.z+(a-.5)*.34))*co;
 float moon=dot(nn,vec3(-.33,-.6,.73));moon=k==10?clamp(.42+.24*moon+(t3-.5)*.55+(t4-.5)*.6,.12,1.):max(0.,moon);
 col=al*(vec3(.36,.44,.62)+moon*vec3(.62,.74,1.02))+vec3(.007,.012,.021);alb=al*1.9;
}else if(k==15){vec4 q=texture(t_forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.008,.014);alb=q.rgb;}
else if(k==16){
 
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(t_road,p*.27).r,st=texture(t_road,vec2(p.x*.8,p.y*.045)).r;
 float t=(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*st);col=co*t*.62;alb=co*t*1.5;
}else if(k==17){vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));}
else if(k==18){
 
 vec2 p=vec2(v.x/.62+.5*floor(v.y/.31),v.y/.31),f=fract(p);float r=h2(floor(p)),t=texture(t_road,v*.7).r,j=smoothstep(.0,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(.0,.12,f.y)*smoothstep(1.,.88,f.y);
 vec3 a=co*(.62+.5*r)*(.55+.75*t)*(.45+.55*j);col=a*.5;alb=a*1.4;
}else if(k==19){
 
 float t=texture(t_road,w.xy*.31).r,u=texture(t_road,w.xy*.043).r,st=step(.5,fract(v.x*.5))*.12;float wr=vn2(w.xy*.12);vec3 a=co*(.5+.7*t)*(.7+.6*u)*(1.-st)*(.75+.5*vn2(w.xy*3.1));a=mix(a,a*vec3(1.5,1.15,.7),smoothstep(.55,.8,wr)*.5);col=a*vec3(.95,1.08,1.3);alb=a*1.9;
}else if(k==21){
 
 vec2 g=v/vec2(7.,6.2),c=floor(g),f=fract(g),fw=fwidth(g);float m=max(fw.x,fw.y),r=h2(c+floor(co.b*977.)),on=step(.52,r)*step(.18,f.x)*step(f.x,.86)*step(.2,f.y)*step(f.y,.8);
 float dk=step(.34,h2(vec2(c.y,floor(co.b*977.))));vec3 tint=mix(vec3(1.,.66,.32),vec3(.66,.82,1.),step(.74,h2(c.yx+3.)));
 float avg=.2*dk;on=mix(on*dk*(.45+.9*h2(c+9.)),avg,smoothstep(.55,1.3,m));
 col=co*(.6+.5*smoothstep(0.,90.,v.y))+tint*on*1.5+vec3(.42,.21,.085)*exp(-v.y/16.);soft=0.;
}else if(k==23){
 
 vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y),dd=length(e),shore=clamp(1.-(200.-v.y)/1500.,0.,1.);
 float st=vn2(vec2(az*150.,dd*.004))*.7+vn2(vec2(az*390.,dd*.009))*.4;st=pow(st,2.6)*.8;
 float town=exp(-sq((v.x-120.)/620.)),rip=.75+.5*vn2(vec2(az*60.,log(dd)*70.));
 float lane=vn2(w.xy*vec2(.0021,.0052)+time*.004)*.6+vn2(w.xy*vec2(.009,.017))*.4;
 col=mix(vec3(.030,.044,.083),vec3(.062,.085,.150),smoothstep(.3,.75,lane))*(.85+.4*shore);
 col+=mix(vec3(1.,.55,.22),vec3(.6,.75,1.),step(.72,vn2(vec2(az*170.,3.))))*st*rip*shore*shore*(.14+.95*town)*1.35;
 col+=vec3(.20,.24,.34)*smoothstep(.955,1.,h2(floor(vec2(az*700.,log(dd)*420.))))*(.12+.3*shore)*smoothstep(3600.,900.,dd);
 col=mix(col,air.rgb*1.15,.75*(1.-smoothstep(330.,900.,dd)));soft=0.;
}else if(k==24){
 
 float dd=length(w-eye);vec3 n=facet(w,eye);vec2 p=w.xy*.035;float t=vn2(p)*.5+vn2(p*2.7)*.3+vn2(p*6.1)*.2,ml=max(0.,dot(n,normalize(vec3(-.5,-.75,.55))));
 t=mix(t,.5,smoothstep(1200.,3200.,dd));
 col=co*(.45+.85*t)*(.5+1.1*ml);float hz=smoothstep(900.,6800.,dd),ms=(1.-smoothstep(250.,900.,dd))*.92;
 col=mix(col,vec3(.062,.080,.142),smoothstep(500.,2300.,dd)*.62);col=mix(col,vec3(.085,.105,.185),hz*.72);col=mix(col,air.rgb*1.04,ms);
 col=mix(col,vec3(.25,.155,.115),.34*exp(-max(0.,w.z+250.)/110.)*smoothstep(1800.,3000.,dd));soft=0.;
}else if(k==25){
 
 float a=texture(t_road,w.xy*.11).r,g2=texture(t_road,w.xy*.9).r,s3=vn2(w.xy*.16)*.65+vn2(w.xy*.5)*.35,pud=smoothstep(.56,.64,s3),dm=smoothstep(.40,.58,s3);
 vec3 al=co*(.45+.75*g2)*(.6+.7*a)*(1.-.45*dm);col=al*.55;alb=al*1.7*(1.-.6*pud);
 col+=wetMirror(1.-pud,(g2-.5)*2.)*(.08+.8*fresnel(vec3(0.,0.,1.),w,eye))*(.25+1.1*pud);
}else if(k==26){
 
 vec2 p=vec2(w.x+w.y,w.z*1.3);float g=vn2(p*9.)*.5+vn2(p*23.)*.5,o=vn2(p*1.9);vec3 a=co*(.35+1.1*g)*(.6+.7*o);col=a*vec3(.9,1.05,1.25)*(.7+.5*max(0.,facet(w,eye).z));alb=a*2.1;
}else if(k==20){col=co;soft=.35;} 
else if(k>=40&&k<50){matTunnel(col,alb,soft,w,eye,k,v,co,lt);}
else if(k>=50&&k<60){matBridge(col,alb,soft,w,eye,k,v,co,fragc);}
else if(k>=60&&k<90){matCity(col,alb,soft,w,eye,k,v,co,lt,fragc);}
else if(k==100||k==108){vec2 p=v-.5;col=co*smoothstep(.25,0.,dot(p,p));} 
else if(k==101){ 
 float n=texture(t_road,vec2(w.x+w.y,w.z*2.)*.011+vec2(time*.004,0.)).r,m=texture(t_road,vec2(w.x-w.y,w.z*3.)*.027-vec2(time*.009,0.)).r;
 col=co*smoothstep(0.,.4,v.x)*smoothstep(1.,.6,v.x)*smoothstep(0.,.35,v.y)*smoothstep(1.,.3,v.y)*smoothstep(.55,1.25,n+m)*smoothstep(3.,22.,d);
}else if(k==102||k==109){ 
 col=co*exp(-sq(v.x*1.9))*sq(1.-v.y)*smoothstep(2.,14.,d);
}else if(k==103){ 
 float n=texture(t_road,vec2(v.x*1.7,v.y*.35-time*.35)).r,m=texture(t_road,vec2(v.x*5.,v.y*.9-time*.6)).r;col=co*smoothstep(.35,.95,n*.7+m*.5)*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);
}
else if(k>=110&&k<120){addTunnel(col,w,eye,k,v,co);}
else if(k>=120&&k<130){addBridge(col,w,eye,k,v,co);}
else if(k>=130){addCity(col,w,eye,k,v,co);}
if(k<100&&k!=7&&k!=17){
 col+=alb*lt;
 if(k!=1){vec3 H=w-hp;float hl=length(H),ca=dot(H,hd)/hl;
  bool lf=k==2||k==15||k==22;vec3 n=lf?vec3(0.):facet(w,eye);float nd=lf?.62:.2+.8*abs(dot(n,H/hl));
  col+=alb*vec3(1.,.93,.76)*0.*nd*(smoothstep(.80,.985,ca)+.16*smoothstep(.45,.9,ca))*(lf||k==3?2.3:1.6)/(1.+hl*hl*.0016)*smoothstep(1.5,4.,hl);}
}
float far=air.a,near=smoothstep(7.,far,d),deep=1.-exp(-d/(far*1.25));
float fog=mix(deep*.35,max(near,0.),soft);
if(k==1)fog=near;if(k==20||k==21||k==23||k==24)fog=0.;
if(k==14||k==15||k==10)fog=mix(near,deep,.55);
if(k==7||k==17)fog*=.55;
if(k>=40&&k<100)fog=mix(deep*.3,deep,soft);
if(k==4||k==9)fog=.043;
if((k==2||k==3||k==22)&&d>far-12.){if(d>far+8.)discard;fog=mix(fog,1.,smoothstep(far-12.,far+8.,d));}
if(k==1){col*=1.-.5*smoothstep(8770.,8885.,v.y);float m=max(col.r,max(col.g,col.b));col*=m>.5?(.5+(m-.5)/(1.+(m-.5)*2.1))/m:1.;}
if(k>=100){OUTC=col*(k==108||k==109?1.:1.-fog*.9);MODE=1;return;}
OUTC=mix(col,air.rgb,fog*.92);OUTF=fog;
ALB=alb;}
void fragment(){{vec3 h0=(hole_inv0*vec4(v_true,1.)).xyz;vec3 h1=(hole_inv1*vec4(v_true,1.)).xyz;
 if(h0.x>hole_box0.x&&h0.x<hole_box0.y&&-h0.z>hole_box0.z&&-h0.z<hole_box0.w&&h0.y>hole_z0.x&&h0.y<hole_z0.y)discard;
 if(h1.x>hole_box1.x&&h1.x<hole_box1.y&&-h1.z>hole_box1.z&&-h1.z<hole_box1.w&&h1.y>hole_z1.x&&h1.y<hole_z1.y)discard;}
vec3 w=vw;vec3 eye=veye;vec2 v=vv;vec3 co=vco;vec3 lt=vlt;int k=vk;vec4 fragc=FRAGCOORD;vec3 OUTC=vec3(0.);float OUTF=0.;vec3 alb=vec3(0.);int MODE=0;
webmain(w,eye,v,co,lt,k,fragc,OUTC,OUTF,alb,MODE);
if(MODE==1){ALBEDO=vec3(0.);EMISSION=pow(max(OUTC,vec3(0.)),vec3(2.2));}else{
 vec3 nn=facet(w,eye);vec3 ng=vec3(nn.x,nn.z,-nn.y);NORMAL=normalize((VIEW_MATRIX*place_m*vec4(ng,0.)).xyz);
 ALBEDO=pow(max(alb,vec3(0.)),vec3(2.2))*.35*(1.-OUTF);
 EMISSION=pow(max(OUTC,vec3(0.)),vec3(2.2));
 ROUGHNESS=(k==1||k==68)?.045:.85;SPECULAR=(k==1||k==68)?.75:.2;METALLIC=0.;
}
}