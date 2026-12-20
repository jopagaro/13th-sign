shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;varying float v_ao;varying vec3 v_par;
uniform vec3 eye;uniform vec2 res=vec2(1600.,900.);
#define NL 40
#define GW 34
#define GH 62

uniform sampler2D decor;uniform sampler2D leaf;uniform sampler2D refl;uniform sampler2D lmap;uniform vec2 hands;uniform float mir;uniform float baked;uniform float wetK;uniform float winK;

float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform sampler2D nz;

float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(nz,(i+f+.5)/256.,0.).r;}
float vnx(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1+7.)+.125*vn(p*4.3+3.)+.0625*vn(p*8.7);}uniform vec3 MOON;uniform vec3 MOONC;uniform vec3 ZEN;uniform vec3 HOR;uniform float day;
vec3 daysky(vec3 rd,float fine){float up=max(rd.z,0.),md=max(dot(rd,MOON),0.);vec3 c=mix(HOR,ZEN,pow(up,.55));c+=MOONC*(.20*pow(md,7.)+.40*pow(md,80.))*vec3(.75,.65,.5);
 vec2 q=rd.xy/(up+.16)*.9;float a=fbm(q*vec2(.9,1.7)+vec2(7.,2.)),cl=smoothstep(.46,.80,a)*smoothstep(.02,.22,rd.z);c=mix(c,HOR*1.12+MOONC*.22*pow(md,4.),cl*.55);
 if(fine>.5)c+=MOONC*3.*smoothstep(.9993,.9997,dot(rd,MOON));return c;}
vec3 sky(vec3 rd,float fine){if(day>.5)return daysky(rd,fine);float up=max(rd.z,0.);vec3 c=mix(vec3(.066,.094,.175),vec3(.010,.019,.062),pow(up,.5));float md=max(dot(rd,MOON),0.);
 c+=vec3(.16,.22,.36)*pow(md,60.)*.8+vec3(.05,.068,.11)*pow(md,5.);
 vec2 q=rd.xy/(up+.22)*1.3;float cl=smoothstep(.42,.78,fbm(q+vec2(3.,1.)));c=mix(c,vec3(.055,.075,.125)+vec3(.16,.2,.3)*pow(md,9.),cl*.75*smoothstep(.0,.2,rd.z));
 if(fine>.5){vec3 sd=floor(rd*430.);float s=h(sd.xy+sd.z*7.3);c+=vec3(.8,.87,1.)*step(.9985,s)*(.35+.65*h(sd.yz))*smoothstep(.06,.3,rd.z)*(1.-cl)*.9;
  float m=smoothstep(.99937,.99952,dot(rd,MOON));c=mix(c,vec3(1.5,1.56,1.62)*(.74+.34*fbm(rd.xy*55.+2.)),m*(1.-.45*cl));}
 return c;}uniform vec4 spot;uniform vec3 who;uniform vec4 whob;uniform float lampK;uniform vec3 AMB0;uniform vec3 AMB1;uniform vec3 FOGC;uniform vec3 FOGG;uniform vec3 FOGD;



ivec2 cellAt(vec2 p){return clamp(ivec2(floor((p-vec2(-25.5,-66.))/1.5)),ivec2(0),ivec2(GW-1,GH-1));}

uniform vec4 cabin; 

uniform float tm;



vec3 bump(vec3 N,float b,vec3 w){vec3 dx=dFdx(w),dy=dFdy(w),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(b)*r1+dFdy(b)*r2);return normalize(abs(det)*N-g);}

uniform sampler2DArray surf;uniform float surfK[6];
vec3 photo(vec2 p,float l){return texture(surf,vec3(p.x,-p.y,l)).rgb;}

vec3 brick(vec2 p,out float hh,float fw){vec2 q=p/1.085;vec3 c=photo(q,0.);hh=.006*smoothstep(.04,.22,c.r-c.b)*(1.-smoothstep(.012,.05,fw));
 float big=fbm(p*.45+4.),soot=fbm(p*vec2(1.3,.35)+31.);vec3 d=photo(q*.31+.37,0.);c*=.80+.45*dot(d,vec3(.6));c*=surfK[0]*(.74+.50*big);return mix(c,c*vec3(.70,.72,.76),smoothstep(.52,.78,soot)*.6);}

vec3 ashlar(vec2 p,out float hh,float fw){vec2 q=p/1.35;vec3 c=photo(q,1.);hh=.005*dot(c,vec3(.333))*(1.-smoothstep(.02,.07,fw));vec2 id=vec2(floor(q.x*2.+h(vec2(floor(q.y*5.),3.))),floor(q.y*5.));float far=smoothstep(.03,.12,fw);
 return c*surfK[1]*mix(.86+.26*h(id),.99,far)*(.74+.5*fbm(p*2.6));}
vec3 oak(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*30.));return c*(.6+.55*g+.08*sin(p.y*80.+g*9.));}

vec3 room(vec2 p,float W,float H,float sd,vec3 r){float a=h(vec2(sd,1.)),b=h(vec2(sd,2.)),c=h(vec2(sd,5.));vec3 lo=vec3(-.8-1.2*a,-.95,0.),hi=vec3(W+.8+1.2*b,H+.75,3.2+1.4*c);
 vec3 o=vec3(p,0.),tt=max((lo-o)/r,(hi-o)/r);tt.z=(hi.z)/r.z;float t=min(tt.x,min(tt.y,tt.z));vec3 q=o+r*t;vec3 lampP=vec3(W*(.2+.6*c),hi.y-.5,hi.z*.5);
 vec3 wallc=c<.34?vec3(.62,.50,.33):c<.67?vec3(.34,.44,.33):vec3(.56,.40,.30),col;
 if(t==tt.z){col=wallc;vec2 g=q.xy;if(b>.45){float sh=step(.12,fract(g.y/.38));vec2 bi=vec2(floor(g.x/.055+h(vec2(floor(g.y/.38),sd))*9.),floor(g.y/.38));if(g.y<H*.72&&g.x>W*.1)col=mix(vec3(.16,.08,.04),mix(vec3(.35,.12,.08),vec3(.12,.2,.2),h(bi))*(.6+.8*h(bi+4.)),sh*step(fract(g.y/.38),.62+.3*h(bi+2.)));}
  else{vec2 u=abs(g-vec2(W*.55,H*.55))-vec2(.36,.26);float f=max(u.x,u.y);col=mix(f<0.?vec3(.16,.22,.2)+.2*vn(g*9.):vec3(.5,.36,.14),col,step(.05,f));}}
 else if(t==tt.y)col=q.y>0.?vec3(.8,.72,.6):vec3(.3,.16,.08);else col=wallc*.75;
 float d=distance(q,lampP);col*=vec3(1.,.70,.38)*(.25+2.6/(1.+d*d*.9));
 float dl=length(cross(lampP-o,r));float tl=dot(lampP-o,r);if(tl<t)col+=vec3(1.,.74,.4)*(1.6*smoothstep(.2,.16,dl)+.35*exp(-dl*3.));
 float cw=W*(.10+.16*a),e=min(p.x,W-p.x);if(e<cw&&a>.25){float f=.5+.5*sin(p.x*70.+sin(p.y*2.)*1.5);vec3 cc=b<.4?vec3(.5,.09,.07):b<.7?vec3(.12,.24,.16):vec3(.5,.38,.2);col=cc*(.35+.55*f)*vec3(1.,.72,.42)*1.1;}
 if(a<.22){float bl=H*.42;if(p.y>bl)col=vec3(.95,.66,.34)*(.75+.12*sin(p.y*6.))*(.85+.15*smoothstep(0.,.02,p.y-bl));}
 return col*(.72+.5*b);}

float lead(vec2 p,float s,float fw){vec2 q=vec2(p.x+p.y*.62,p.x-p.y*.62)/s;vec2 g=abs(fract(q)-.5);return smoothstep(.5-.045,.5-.02,max(g.x,g.y))*(1.-smoothstep(.02,.06,fw));}

void surface(vec3 w,vec3 n,vec2 uv,float ao,vec3 par,int k,vec4 fragc,inout vec3 o_base,inout vec3 o_emit,inout float o_gloss,inout float o_sh,inout float o_wet,inout float o_rough,inout vec3 o_N,inout float o_trans,inout float o_shade,inout float o_hh,inout bool o_ground){float al;

 if(mir>.5&&w.z<.012)discard;
 vec3 V=normalize(eye-w),N=normalize(n);bool back=dot(V,N)<0.;if(back)N=-N;
 al=abs(N.x)>abs(N.y)?w.y:w.x;vec3 T=normalize(cross(vec3(0.,0.,1.),abs(N.z)>.98?vec3(0.,-1.,0.):N));float fw=length(fwidth(w));
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,hh=0.,shade=1.,wet=0.,wrap=.12,trans=0.,rough=3.;vec3 G=N;bool ground=false,lawn=false;vec2 wall=vec2(al,w.z);
 vec4 pic=texture(decor,uv),lf=texture(leaf,uv);
 if(k==42||k==47||k==48||k==60){float a=lf.a;if(k==42)a*=1.15+.25*min(fw*30.,2.);if(a<.42)discard;}
 if(k==9&&pic.a<.5)discard;
 if(k==30){base=brick(wall,hh,fw);N=bump(N,hh,w);float g=smoothstep(1.6,0.,w.z);base*=mix(vec3(1.),vec3(.62,.70,.60),g*.7);}
 else if(k==32||k==55){if(abs(N.z)>.6){base=vec3(.48,.45,.39)*(.7+.5*fbm(w.xy*3.));hh=.002*vn(w.xy*40.);wet=.12;}else base=ashlar(abs(N.x)>.3&&abs(N.y)>.3?vec2(atan(N.y,N.x)*1.2,w.z):wall,hh,fw);
  if(k==55){base*=vec3(1.1,1.04,.95);}float st=smoothstep(.55,.8,fbm(vec2(al*3.1,w.z*.35)));base*=1.-.32*st;base=mix(base,vec3(.12,.15,.08)*(.7+.6*vn(w.xy*9.+w.z*7.)),.55*smoothstep(1.1,0.,w.z)*smoothstep(.35,.6,fbm(wall*1.9)));N=bump(N,hh+.002*vnx(wall*26.)*(1.-smoothstep(.01,.04,fw)),w);}
 else if(k==31){ground=true;vec2 q=abs(w.xy);float r=length(q),lw=min(min(q.x-2.4,18.2-q.x),min(q.y-2.4,16.4-q.y));lw=min(lw,r-5.5);
  if(lw>.16){lawn=true;float mow=smoothstep(.47,.53,abs(fract(w.x/4.4)-.5)*2.);float f=fbm(w.xy*1.3);vec2 gp=w.xy*.62;vec3 c=photo(gp,3.),c2=photo(gp.yx*1.37+.21,3.);float b=dot(c,vec3(.333))*1.7;c=mix(c,c2,smoothstep(.4,.6,vn(w.xy*.8)));base=c*surfK[3]*(.62+.75*f)*(.88+.24*mow);
   float dd=length(w.xy-vec2(-11.,10.6));dd=min(dd,min(length(w.xy-vec2(11.6,-9.8)),length(w.xy-vec2(11.2,10.8))));vec3 lv=photo(w.xy*.55,4.)*surfK[4];
   float lf_=max(smoothstep(6.5,2.,dd+fbm(w.xy*1.1)*3.),smoothstep(.60,.74,fbm(w.xy*.6+9.))*.8);lf_=max(lf_,smoothstep(1.0,.0,lw+fbm(w.xy*2.3)*1.2-.35)*.7);base=mix(base,lv*vec3(1.15,1.,.8),lf_*.85);
   
   vec2 wp=q-vec2(2.4);float tr=abs(wp.x+wp.y-5.6+.5*(fbm(w.xy*.9)-.5)),wear=smoothstep(.55,.1,tr)*smoothstep(.25,.6,fbm(w.xy*1.9)+.25)*step(0.,w.x*w.y);base=mix(base,vec3(.115,.085,.055)*(.6+.7*fbm(w.xy*7.)),wear*.75);
   base=mix(vec3(.12,.062,.034)*(.5+.9*vn(w.xy*23.)),base,smoothstep(.5,1.6,dd+fbm(w.xy*2.)*.8));hh=.02*b*(1.-smoothstep(.01,.05,fw));N=bump(N,hh,w);gloss=.10;sh=9.;wet=.0;}
  else if(lw>0.){base=vec3(.33,.31,.27)*(.6+.6*fbm(w.xy*4.));float u=q.x-2.4<.2||18.2-q.x<.2?w.y:r-5.5<.2?atan(w.y,w.x)*5.5:w.x;float jj=abs(fract(u/.9)-.5);base*=.55+.45*smoothstep(.5,.485,jj);wet=.35;hh=.012*smoothstep(0.,.03,lw)*smoothstep(.16,.13,lw);N=bump(N,hh,w);}
  else{
   vec2 p;float cw=.78,row,u;if(r<5.5){row=floor(r/.62);cw=.62;p.y=fract(r/.62);float nn=max(4.,floor(6.2832*(row+.5)*.62/.85));u=(atan(w.y,w.x)/6.2832+.5)*nn+h(vec2(row,8.));p.x=fract(u);u=mod(floor(u),nn);float jx=min(p.x,1.-p.x)*.85,jy=min(p.y,1.-p.y)*.62;p=vec2(jx,jy);}
   else{row=floor(w.y/cw);float ln=.75+.5*h(vec2(row,1.));u=w.x/ln+h(vec2(row,4.))*5.;p=vec2(min(fract(u),1.-fract(u))*ln,min(fract(w.y/cw),1.-fract(w.y/cw))*cw);u=floor(u);}
   float j=min(p.x,p.y),id=h(vec2(u,row)),far=smoothstep(.02,.09,fw),m=mix(smoothstep(.002,.010,j),.95,far);base=mix(vec3(.30,.275,.24),vec3(.42,.40,.36),id)*(.76+.45*fbm(w.xy*3.3+id*9.));base=mix(vec3(.10,.105,.07),base,m);
   float pud=wetK*smoothstep(.50,.62,fbm(w.xy*.55+21.)+.07*(id-.5)-.12*(1.-m));wet=mix(.42+.2*id,1.,pud);base*=mix(.82,.5,pud);rough=mix(3.4,.4,pud);hh=(m*.006+.003*vnx(w.xy*17.))*(1.-pud*.93);N=bump(N,hh,w);}}
 else if(k==54){ground=true;vec2 q=mat2(vec2(.7071,-.7071),vec2(.7071,.7071))*w.xy/.42;float c=mod(floor(q.x)+floor(q.y),2.);vec2 f=min(fract(q),1.-fract(q));base=mix(vec3(.20,.075,.05),vec3(.46,.40,.30),c)*(.75+.5*fbm(w.xy*4.))*(.6+.4*smoothstep(.0,.02,min(f.x,f.y)));float bd=step(min(abs(w.y-20.55),abs(w.y-23.6)),.24);base=mix(base,vec3(.40,.37,.32)*(.8+.3*fbm(w.xy*5.)),bd);wet=.30+.12*vn(w.xy*3.);rough=3.2;N=bump(N,.0012*vnx(w.xy*8.),w);}
 else if(k==35){ground=true;float row=floor(w.y/.13);vec2 q=vec2(w.x/.21+mod(row,2.)*.5,w.y/.13),f=abs(fract(q)-.5);float m=smoothstep(.5,.38,max(f.x*1.05,f.y*1.15));base=vec3(.25,.235,.22)*(.65+.6*h(floor(q)))*(.5+.5*m);wet=.5;rough=3.;hh=.014*m*(1.-smoothstep(.02,.06,fw));N=bump(N,hh,w);}
 else if(k==34){ground=true;float g=vn(w.xy*95.)*.5+vn(w.xy*43.)*.5;base=vec3(.205,.20,.20)*(.6+.7*g)*(.75+.5*fbm(w.xy*.6));float pud=wetK*smoothstep(.50,.60,fbm(w.xy*.42+5.)+.02*g);
  float crack=smoothstep(.012,.0,abs(fbm(w.xy*.8+31.)-.42))*(1.-smoothstep(.01,.05,fw));crack*=smoothstep(.52,.68,fbm(w.xy*.23+71.));base*=1.-.4*crack;
  if(w.y>-49.8||w.x<0.){float b=abs(w.x);float ln=step(8.6,b)*step(b,13.7)*smoothstep(.06,.045,abs(abs(fract((w.y+1.9+(w.x>0.?-.7:0.))/3.7)-.5)-.5)*3.7);base=mix(base,vec3(.55,.54,.50)*(.5+.6*smoothstep(.25,.6,fbm(w.xy*7.))),ln*.8*step(w.y,-31.)*step(-56.5,w.y));}
  if(abs(w.x)>13.95){base=vec3(.10,.062,.038)*(.5+.9*vn(w.xy*21.));pud=0.;wet=0.;}else{wet=mix(.42,1.,pud);rough=mix(3.8,.5,pud);base*=mix(.85,.55,pud);}hh=.004*g*(1.-pud)*(1.-smoothstep(.008,.03,fw));N=bump(N,hh,w);}
 else if(k==51){ground=true;base=photo(w.xy*.45,4.)*surfK[4]*.62*(.6+.7*fbm(w.xy*.6));}
 else if(k==36){vec2 q=vec2(uv.x,-uv.y)/2.2;vec3 c=photo(q,2.);base=c*surfK[2]*(.72+.55*fbm(uv*.9))*(.85+.3*vn(uv*.31+3.));base=mix(base,vec3(.11,.125,.05),.45*smoothstep(.56,.75,fbm(uv*vec2(.7,.5)+11.)));gloss=.30;sh=26.;hh=.010*dot(c,vec3(.333))*(1.-smoothstep(.02,.08,fw));N=bump(N,hh,w);}
 else if(k==37){vec2 d=(uv-.5)*2.;float r=length(d);if(r>1.)discard;vec3 c=texture(decor,(vec2(1.,3.)+.5+d*.4844)/4.).rgb;
  vec2 p=vec2(d.x,-d.y),hd=vec2(sin(hands.x),cos(hands.x)),md=vec2(sin(hands.y),cos(hands.y));float ha=dot(p,hd),hb=abs(p.x*hd.y-p.y*hd.x),ma=dot(p,md),mb=abs(p.x*md.y-p.y*md.x),e=.004+fw*.3;
  float hw=.022+.05*smoothstep(.14,0.,abs(ha-.42))*step(.28,ha)+.016*step(ha,-.08),mw=.017+.016*smoothstep(.12,0.,abs(ma-.60))+.012*step(ma,-.12);
  float ink=max(max(smoothstep(hw+e,hw-e,hb)*step(-.2,ha)*step(ha,.56),smoothstep(mw+e,mw-e,mb)*step(-.26,ma)*step(ma,.86)),smoothstep(.075+e,.075-e,r));c*=1.-.94*ink;
  emit=c*vec3(1.22,1.02,.74)*(1.12-.35*r*r)*1.15*(1.-day)+.05*c*day;base=c*day*.50;gloss=.1*day;sh=40.;}
 else if(k==38||k==39||k==53){float W=par.x,S=par.y,ax=abs(uv.x),y=uv.y,cc=.25*W,R=W*.5+cc;float out_=y<S?W*.5-ax:R-length(vec2(ax+cc,y-S));if(out_<0.)discard;
  float n_=W>2.8?3.:W>1.2?2.:1.,lw=W/n_,lx=mod(uv.x+W*.5,lw)-lw*.5,s2=S-(n_>1.?lw*.30:0.),r2=lw*.75,lan=y<s2?lw*.5-abs(lx):r2-length(vec2(abs(lx)+lw*.25,y-s2));float op=n_>1.?min(lan-.055,out_-.05):out_-.03;
  if(n_>1.){float cy=S+W*.36,rr=W*(n_>2.?.23:.21);vec2 cq=vec2(uv.x,y-cy);float an=atan(cq.y,cq.x),ro=rr*(.80+.2*abs(cos(an*2.)))-length(cq);op=max(op,min(ro-.02,out_-.05));if(n_>2.){for(float s=-1.;s<2.;s+=2.){vec2 c2=vec2(uv.x-s*W*.27,y-S-W*.10);op=max(op,min(W*.10-length(c2),out_-.05));}}}
  float tr=smoothstep(1.2,1.16,y)*smoothstep(1.06,1.1,y);if(k!=53&&y<S)op=mix(op,-.01,step(abs(fract(y/1.6)-.06),.028));
  if(op<0.){base=vec3(.50,.465,.40)*(.7+.4*fbm(wall*5.))*(.75+.25*smoothstep(-.06,-.01,op));N=normalize(N+T*.5*sign(lx)*smoothstep(-.04,.0,op));}
  else if(k==53){float f=fract(y/.22);base=vec3(.10,.10,.11)*(.25+.9*f);}
  else{vec3 r=-V;vec2 q=uv+vec2(dot(r,T),r.z)/max(dot(r,-N),.2)*.1;float ld=max(lead(q,.15,fw),smoothstep(.03,.01,op)),id=h(floor(vec2(q.x+q.y*.62,q.x-q.y*.62)/.15)+par.z);
   if(k==38){float g=.55+.45*smoothstep(0.,S*.9,y)*smoothstep(1.4*S,.5*S,y);vec3 c=mix(vec3(1.,.66,.30),vec3(1.,.82,.52),id);float bd=smoothstep(.13,.11,op);c=mix(c,mix(vec3(.9,.16,.08),vec3(.12,.28,.8),step(.5,h(vec2(floor(y/.3),par.z)))),bd*.6);float sh2=step(.93,h(floor(vec2(q.x+q.y*.62,q.x-q.y*.62)/.15)*3.+1.));c=mix(c,vec3(.8,.2,.1),sh2*.6);emit=c*(.5+.55*g)*(.72+.3*vn(q*2.+par.z))*(1.-.88*ld)*winK;base=vec3(.02);if(day>.5){vec3 rf=reflect(-V,normalize(N+.06*(vec3(id,h(vec2(id,3.)),.5)-.5)));emit+=sky(rf,0.)*(.10+.5*pow(1.-max(dot(V,N),0.),3.))*smoothstep(-.1,.4,rf.z)*(1.-.7*ld);gloss=.5;sh=70.;}}
   else{base=vec3(.02);vec3 rf=reflect(-V,normalize(N+.05*(vec3(id,h(vec2(id,3.)),.5)-.5)));emit=(sky(rf,0.)*(.35+.65*pow(1.-max(dot(V,N),0.),2.))*(day>.5?.55*smoothstep(-.15,.45,rf.z):1.)+vec3(.012,.012,.016))*(1.-.7*ld);gloss=.6;sh=60.;}}}
 else if(k==40){float r=length(uv)*1.02,a=atan(uv.x,uv.y);if(r>1.)discard;float p=13.,s=a/6.28318*p,f=abs(fract(s)-.5),id=floor(s);float st=step(r,.2)*step(.165,r)+step(.2,r)*step(r,.62)*step(.5-.032/r,f+.0)+step(abs(r-.64),.03)+step(.66,r)*smoothstep(.0,.02,length(vec2((fract(s+.5)-.5)*r*6.28318/p,r-.81))-.135)+step(.97,r);st=clamp(st,0.,1.);
  vec3 c=r<.2?vec3(1.,.72,.25):r<.64?mix(vec3(.10,.22,.85),vec3(.85,.10,.08),mod(id+13.,2.)*.0+step(.45,h(vec2(id,2.)))):mix(vec3(.95,.5,.12),vec3(.12,.5,.4),step(.5,h(vec2(floor(s+.5),5.))));c=mix(c,vec3(1.,.8,.4),smoothstep(.06,.03,abs(r-.42))*.8);float ld=step(.46,abs(fract(r*9.+id*.3)-.5))*.5+lead(uv*2.1,.22,fw)*.5;
  emit=mix(c*(.75+.5*vn(uv*7.))*.95*(1.-ld)*mix(1.,.16,day),vec3(0.),st);base=st*vec3(.5,.465,.40);}
 else if(k==41){float a=dot(w.xy,T.xy)*1.1+atan(N.y,N.x)*.55;vec3 c=photo(vec2(a*1.1,w.z*.42),5.);float g=dot(c,vec3(.4,.35,.25));base=mix(c*surfK[5],vec3(.16,.10,.07)*g*1.9,.45);base*=.55+1.0*smoothstep(.12,.55,g);hh=.06*g*(1.-smoothstep(.02,.1,fw));N=bump(N,hh,w);base*=smoothstep(-.2,1.4,w.z)*.5+.5;base*=1.+.7*day;}
 else if(k==42){base=mix(vec3(.018,.036,.022),lf.rgb*vec3(.42,.52,.34),.75)*(.75+.5*vn(w.xy*.9+w.z));trans=.5;wrap=.45;shade=ao;}
 else if(k==47){base=mix(lf.rgb*vec3(.40,.50,.28),lf.gbr*vec3(.62,.30,.30),.75*smoothstep(.55,.72,fbm(wall*.8+3.)));gloss=.16;sh=16.;wrap=.3;N=normalize(N+.55*(vec3(vn(wall*17.),vn(wall*17.+9.),.6)-.5));}
 else if(k==48){float f=fbm(w.xy*1.3);base=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.35+lf.g*2.1);ground=true;N=G=vec3(0.,0.,1.);}
 else if(k==43){vec2 q=abs(N.z)>.6?w.xy:vec2(dot(w.xy,T.xy),w.z);float lv=0.,m1=0.;for(int i=0;i<2;i++){vec2 p=q*(i==0?23.:37.)+float(i)*7.3,id=floor(p);float best=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=id+vec2(float(x),float(y)),c=p-g-vec2(h(g),h(g+31.))*.8-.1;float an=h(g+7.)*6.28;c=mat2(vec2(cos(an),sin(an)),vec2(-sin(an),cos(an)))*c;float l=(1.-smoothstep(.35,.62,length(c*vec2(1.,1.75))))*(.35+.65*h(g+3.));best=max(best,l);}lv=max(lv,best*(i==0?1.:.75));}float fr=smoothstep(.02,.07,fw);lv=mix(lv,.5+.25*(vn(q*9.)-.5),fr);base=mix(vec3(.008,.019,.009),vec3(.060,.112,.040),lv)*(.75+.5*fbm(q*2.1));hh=.022*lv*(1.-smoothstep(.015,.06,fw));N=bump(N,hh,w);gloss=.12;sh=14.;wrap=.25;shade=.55+.45*smoothstep(0.,.7,w.z);}
 else if(k==44){base=vec3(.022,.023,.026);gloss=.55;sh=22.;}
 else if(k==50){base=vec3(.30,.205,.085)*(.8+.4*fbm(w.xy*9.+w.z*5.));base=mix(base,vec3(.10,.24,.19),.55*smoothstep(.45,.7,fbm(w.xy*5.+w.z*4.)));gloss=.9;sh=26.;}
 else if(k==6){vec2 g=uv-vec2(.5,.55);emit=mix(vec3(1.,.52,.18)*.95,vec3(1.,.80,.48)*5.2,exp(-dot(g,g)*11.))*lampK;base=vec3(.46,.45,.42)*(1.-lampK);gloss=.5*(1.-lampK);sh=60.;}
 else if(k==8||k==9){base=pic.rgb*(k==9?1.:.92);gloss=.15;if(k==9){base=mix(base,vec3(.5,.36,.13),.35);}}
 else if(k==13){base=oak(abs(N.z)>.5?w.yx:vec2(w.z,al),vec3(.22,.13,.07));gloss=.16;sh=30.;}
 else if(k==49){float W=par.x,S=par.y,ax=abs(uv.x),y=uv.y,cc=.25*W,R=W*.5+cc;float o=y<S?W*.5-ax:R-length(vec2(ax+cc,y-S));if(o<0.)discard;float pl=fract(uv.x/.16),e=min(pl,1.-pl)*.16;base=oak(vec2(uv.y,uv.x),vec3(.20,.105,.052))*(.45+.55*smoothstep(0.,.008,e));
  if(W>1.8)base*=smoothstep(.004,.012,ax);float str=0.;for(float i=0.;i<3.;i++){float yy=.45+i*(S*.46);float b=.035+.03*smoothstep(W*.25,W*.5,ax);str=max(str,smoothstep(b,b-.008,abs(y-yy)));vec2 s=vec2(fract(uv.x/.16)-.5,(y-yy)/.16);str=max(str,0.);base=mix(base,vec3(.06),0.*s.x);}
  base=mix(base,vec3(.028,.027,.028),str);float rg=abs(length(vec2(ax-.14,y-1.12))-.065);base=mix(base,vec3(.09,.075,.05),smoothstep(.016,.010,rg));gloss=mix(.14,.5,str);sh=30.;hh=.006*smoothstep(0.,.02,e)+.004*str;N=bump(N,hh*(1.-smoothstep(.008,.03,fw)),w);shade=.5+.5*smoothstep(0.,.25,o);}
 else if(k==59){base=vec3(.46,.31,.10)*(.85+.3*vn(wall*6.));gloss=.7;sh=34.;}
 else if(k==60){base=lf.rgb*(.55+.5*par.x)*mix(.62,1.,day);ground=true;N=G=vec3(0.,0.,1.);}
 else if(k==61){base=vec3(.42,.43,.45);gloss=.8;sh=50.;}
 else if(k==62){base=vec3(.030,.030,.032);gloss=.1;}
 else if(k==63){base=par.x<.5?vec3(.07,.11,.22):vec3(.05,.15,.09);gloss=.5;sh=50.;}
 else if(k==57){base=vec3(.62,.59,.52)*(.85+.2*vn(wall*9.));gloss=.12;}
 else if(k==58){base=vec3(.20,.16,.11);emit=vec3(.12,.085,.045)*mix(1.,.8,day)*exp(-.25*abs(w.z-2.2));}
 else if(k==52){base=vec3(.50,.46,.39)*(.8+.3*fbm(w.xy*1.7));}
 else if(k==45||k==46){float W=par.x,H=par.y;vec3 r=normalize(w-eye);vec3 rr=vec3(dot(r,T),r.z,max(dot(r,-N),.12));vec2 p=uv,q=uv+rr.xy/rr.z*.14;bool rev=q.x<0.||q.x>W||q.y<0.||q.y>H;
  float nl=max(1.,floor(W/.56+.5)),mx=abs(fract(q.x/W*nl+.5)-.5)*W/nl;
  if(rev){base=vec3(.46,.43,.37)*(.7+.4*fbm(wall*5.))*.55;if(k==46)emit=vec3(.10,.065,.03);}
  else{float ld=par.z<0.?0.:max(lead(q,.145,fw),smoothstep(.062,.05,mx)*.9);float id=h(floor(vec2(q.x+q.y*.62,q.x-q.y*.62)/.145));vec3 rf=reflect(-V,normalize(N+.035*(vec3(id,h(vec2(id,3.)),.5)-.5)));float fr=.08+.6*pow(1.-max(dot(V,N),0.),3.);base=vec3(.02);
   vec3 rs=sky(rf,0.);if(day>.5)rs=mix(vec3(.10,.10,.09),rs,smoothstep(-.1,.35,rf.z+.06*vn(q*3.)));if(k==46)emit=room(q,W,H,abs(par.z),rr)*(.9+.12*id)*(1.-.86*ld)*winK+rs*fr*mix(.5,1.,day);else emit=(rs*(.30*mix(1.,.5,day)+fr)+vec3(.010,.010,.014))*(1.-.7*ld);if(k==45||day>.5){gloss=.5;sh=70.;}}}
 wet*=wetK;if(day>.5){if(k==31)base*=lawn?2.7:1.22;else if(k==42)base*=vec3(2.15,1.95,1.75);else if(k==43)base*=2.3;else if(k==48)base*=1.75;else if(k==47)base*=1.45;else if(k==51)base*=2.2;}
 
 
o_base=base;o_emit=emit;o_gloss=gloss;o_sh=sh;o_wet=wet;o_rough=rough;o_N=N;o_trans=trans;o_shade=shade;o_hh=hh;o_ground=ground;}
void vertex(){vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=((place_inv*MODEL_MATRIX)*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.001));v_ao=clamp((UV2.x-float(v_k))/.99,0.,1.);float P=UV2.y;float zq=mod(P,1024.);P=floor(P/1024.);v_par=vec3(floor(P/128.)/50.,mod(P,128.)/50.,(zq-512.)/10.);}
void fragment(){
 vec3 c=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;
 vec3 base=vec3(.5),emit=vec3(0.),N=vec3(0.,0.,1.);float gloss=0.,sh=24.,wet=0.,rough=3.,trans=0.,shade=1.,hh=0.;bool ground=false;
 surface(v_w,v_n,UV,v_ao,v_par,v_k,FRAGCOORD,base,emit,gloss,sh,wet,rough,N,trans,shade,hh,ground);
 vec3 ng=vec3(N.x,N.z,-N.y);NORMAL=normalize((VIEW_MATRIX*place_m*vec4(ng,0.)).xyz);
 ALBEDO=clamp(base,0.,1.);EMISSION=emit;
 float r=gloss>0.?sqrt(2./(sh+2.)):.88;r=mix(r,.06+.05*rough,clamp(wet,0.,1.));
 ROUGHNESS=clamp(r,.03,1.);SPECULAR=gloss>0.||wet>.05?.5:.3;AO=clamp(v_ao,0.,1.)*shade;AO_LIGHT_AFFECT=.6;
 if(trans>0.){BACKLIGHT=base*trans;}
}
