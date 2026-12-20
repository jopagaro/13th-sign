shader_type spatial;
render_mode unshaded,blend_mix,cull_disabled,depth_draw_opaque,fog_disabled,shadows_disabled;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
uniform mat4 hole_inv0 = mat4(1.0);
uniform vec4 hole_box0 = vec4(1.,-1.,1.,-1.);
uniform mat4 hole_inv1 = mat4(1.0);
uniform vec4 hole_box1 = vec4(1.,-1.,1.,-1.);
uniform vec2 hole_z0 = vec2(-1e6,1e6);
uniform vec2 hole_z1 = vec2(-1e6,1e6);
varying vec3 v_true;
varying vec3 vw;varying vec2 vv;varying vec3 vco;varying flat int vk;varying float vx;varying vec3 vlt;varying vec3 vnn;
uniform vec4 air = vec4(.07,.08,.12,300.);
uniform vec4 car;
uniform vec4 bike = vec4(0.,-1e4,0.,0.);
uniform float brake;
uniform float time;
#define fogc (air.rgb)
#define far (air.a)
uniform sampler2D t_road : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_forest : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_sig : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_mirA : hint_default_black;
uniform sampler2D t_mirB : hint_default_black;
uniform sampler2DArray t_walls : filter_linear_mipmap_anisotropic, repeat_enable;
uniform float sph[5];
uniform float bell;
uniform vec2 res = vec2(1280.,720.);
uniform float refl;





const float IX[5]=float[5](45.,235.,450.,610.,800.);
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
float kerbW(float y){return 5.9-smoothstep(890.,940.,y)+smoothstep(1490.,1540.,y)-.7*smoothstep(1840.,1870.,y)+.7*smoothstep(2090.,2120.,y)+2.*(smoothstep(2872.,2896.,y)-smoothstep(2996.,3020.,y));}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}

vec3 room(vec2 q,vec2 sz,float kind,vec3 r,out float glow){
 int ty=int(floor(kind)),stock=-1;if(ty>=100){stock=ty-100;ty=3;if(stock==10||stock==2)ty=4;if(stock==7)ty=6;}
 float sd=fract(kind)*37.,fw=fwidth(q.x)+fwidth(q.y);
 vec2 id=floor(q),f=fract(q),p=f*sz;
 float h1=hash(id+sd),h2=fract(h1*17.31),h3=fract(h1*91.7),h4=fract(h1*313.3),lvl=hash(vec2(id.y*3.1+sd,7.7));
 float on=ty==0?0.:ty==1?max(step(.86,h1),step(.64,lvl)*step(.22,h1)):ty==2?step(.6,h1):ty==8?step(.93,h1):1.;
 vec3 lamp=ty==1?mix(vec3(1.,.83,.58),vec3(.72,.88,1.),step(.45,fract(sd*3.3)))*(.5+.4*h2):ty==2?mix(vec3(1.,.66,.32),vec3(1.,.82,.56),h2)*(.4+.6*h3):ty==3?mix(vec3(1.,.87,.64),vec3(.93,.95,1.),step(.62,h2))*1.05:ty==4?vec3(1.,.8,.58)*1.1:ty==5?vec3(1.,.74,.4):ty==6?mix(vec3(1.,.16,.3),vec3(.3,.35,1.),step(.6,h2))*.6:ty==8?vec3(.2,.38,1.)*.5:vec3(1.,.7,.38)*.8;
 vec3 glass=vec3(.012,.015,.024)+vec3(.05,.06,.09)*pow(1.-clamp(r.z,0.,1.),3.);
 lamp*=ty>=3&&ty!=6&&ty!=8?2.3:1.75;vec3 mean=mix(glass,lamp*.4,on);glow=on;
 if(on<.5)return glass*(1.+.8*h2);
 float dep=ty>=3?3.4:ty==1?5.5:3.6,ext=ty>=3?1.1:.6;r.z=max(r.z,.04);
 vec2 lo=vec2(-ext,ty>=3?-.5:-.4),hi=vec2(sz.x+ext,sz.y+(stock>=0?.06:ty>=3?.5:.9));
 float tx=(r.x>0.?hi.x-p.x:lo.x-p.x)/(abs(r.x)<.001?.001:r.x),td=(r.y>0.?hi.y-p.y:lo.y-p.y)/(abs(r.y)<.001?.001:r.y),tz=dep/r.z,t=min(tx,min(td,tz));
 vec3 H=vec3(p,0.)+r*t;vec3 c;
 vec3 paper=mix(vec3(.62,.54,.42),mix(vec3(.5,.28,.24),vec3(.34,.42,.4),h3),h2*step(1.5,float(ty)));
 if(t==tz){
  c=paper*(.82+.18*step(.5,fract(H.x*1.4)));
  
  float up_=hi.y-H.y;vec2 g=vec2(fract(H.x*(.5+.3*h2)+h3),up_);
  if(ty>=3){float f_=step(.18,g.x)*step(g.x,.82)*step(1.25+.3*h4,g.y)*step(g.y,2.05+.3*h4),inn=step(.24,g.x)*step(g.x,.76)*step(1.34+.3*h4,g.y)*step(g.y,1.96+.3*h4);
   c=mix(c,mix(vec3(.12,.07,.04),.3+.16*cos(vec3(0.,.9,1.9)+6.3*hash(vec2(floor(H.x*(.5+.3*h2)+h3),h1)))+.12*sin(H.x*9.)*sin(H.y*7.),inn),f_);c*=1.-.45*step(up_,.95);c*=1.-.5*step(abs(up_-.97),.035);}
 }
 else if(t==td)c=r.y<0.?vec3(.42)+2.2*smoothstep(.5,.3,abs(fract(H.x*.55)-.5))*step(abs(H.z-dep*.5),.35):vec3(.24,.18,.14);
 else c=paper*.7;
 vec3 L=vec3(sz.x*.5,lo.y+.3,dep*.5)-H;float li=.28+1.15/(1.+.5*dot(L,L));
 c*=li;
 
 float ts=dep*(stock>=0?.2+.1*h4:.34+.2*h4)/r.z;
 if(ts<t){vec2 s=p+r.xy*ts;float hh=stock>=0?min(sz.y*.94,2.7):min(hi.y-lo.y-.5,2.35),sx=s.x/hh+h3*3.,row=floor(sx);vec2 uv=vec2(fract(sx),1.-(hi.y-s.y)/hh);
  if(uv.y>0.&&uv.y<1.&&(ty>=3||hash(vec2(row,h1))>.35)){float idx=stock>=0?float(stock):ty==3?(h2>.55?1.:0.):ty==4?2.:ty==1?3.:ty==2?4.:ty==7?5.:ty==5?6.:7.;
   vec4 g=textureLod(t_sig,vec2((mod(idx,8.)+uv.x*.98+.01)/8.,(clamp(uv.y,.02,.99)+floor(idx/8.))*.0625),clamp(fw*28.-1.,0.,4.));if(g.a>.5){c=mix(vec3(dot(g.rgb,vec3(.33,.5,.17))),g.rgb,.72);c=c*(.12+.42*c)*(.6+.5*li);}}}
 c*=lamp*1.15;
 
 if(ty==4||ty>=5&&ty<8||stock==14||stock==8){float tp=.9/r.z;if(tp<t){vec2 s=p+r.xy*tp;float gx=1.25,xx=(fract(s.x/gx+h3)-.5)*gx,yy=s.y-(hi.y-2.45);
  float cord=step(abs(xx),.012)*step(yy,0.),sh=length(vec2(xx,max(yy,-.02)*1.5));c=mix(c,vec3(.03),cord);if(yy>-.02&&sh<.17)c=lamp*1.5;c+=lamp*.35*exp(-dot(vec2(xx,yy),vec2(xx,yy))*9.);}}
 if(ty==2){float w=sz.x*(.14+.3*h3),e=min(p.x,sz.x-p.x);if(e<w)c=lamp*mix(vec3(.5,.42,.34),vec3(.42,.16,.14),step(.6,h4))*(.5+.35*sin(p.x*38.)*clamp(1.-fw*9.,0.,1.));if(h4>.72&&p.y<sz.y*.5)c=lamp*vec3(.62,.52,.4);}
 if(ty==1&&h3>.6&&p.y<sz.y*(h3-.35)){float b=step(.3,fract(p.y*15.));c=mix(c*.5,lamp*.5,mix(.7,b,clamp(1.-fw*12.,0.,1.)));}
 float bar=ty==2?min(abs(p.x-sz.x*.5),abs(p.y-sz.y*.48)):ty==5||ty==1?min(abs(fract(p.x/1.05+.5)-.5)*1.05,abs(p.y-min(sz.y*.72,2.4))):ty==4?abs(p.y-sz.y*.8):9.;
 c=mix(c,vec3(.02),(1.-smoothstep(.025,.04+fw*.5,bar))*clamp(1.2-fw*2.,0.,1.));
 return mix(c,mean,clamp(fw*2.2-.35,0.,1.));
}
vec3 signal(int i){float p=sph[i];return p<8.?vec3(.1,1.,.45):p<10.?vec3(1.,.62,.08):vec3(1.,.07,.04);}
float puddle(vec2 p){return max(0.,(texture(t_road,p*.134).r*.78+texture(t_road,p*.79).r*.22-.53)*3.);}


vec3 wetLook(float wtr,float grain,float d,vec3 w,vec3 eye,vec4 fragc){
 float ct=clamp((eye.z-w.z)/d,0.,1.),fr=.035+.965*pow(1.-ct,4.6),near_=clamp(13./d,.12,1.3);
 vec2 n=vec2(texture(t_road,w.xy*.83).r,texture(t_road,w.xy*.47+.37).r)-.5,m=vec2(texture(t_road,w.xy*2.9).r,texture(t_road,w.xy*2.3+.61).r)-.5;
 vec2 sc=fragc.xy/res,o=(n*vec2(.05,.17)+m*vec2(.035,.12))*near_;
 float pud=smoothstep(.12,.75,wtr)*exp(-d*d/2600.);
 vec3 a=texture(t_mirA,sc+o*.3).rgb,b=texture(t_mirB,sc+o).rgb;
 float brk=.35+1.15*smoothstep(.2,.8,grain+m.x*.6);
 return mix(b*brk*(.3+.5*wtr),a*(.75+.25*brk),pud)*fr*(.75+.5*wtr);}

void vertex(){v_true=((MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vv=UV;vco=CUSTOM0.rgb;vx=CUSTOM0.a;vlt=CUSTOM1.rgb;vk=int(UV2.x+.5);vnn=vec3(NORMAL.x,-NORMAL.z,NORMAL.y);}
void webmain(vec3 w,vec2 v,vec3 co,int k,vec3 eye,vec4 fragc,vec3 rel,int lf,float hz,inout vec3 OUTC){

if(refl>0.&&hz<-.04)discard;
float d=length(w-eye);
vec3 col=co,em=vec3(0.);
if(k==1){
 float x=v.x,y=v.y,kw=kerbW(y);
 float u=texture(t_road,w.xy*.134).r,grain=texture(t_road,w.xy*.79).r,b=texture(t_road,vec2(x*.852,y*.064)).r;
 float zOld=smoothstep(880.,930.,y)*(1.-smoothstep(1500.,1545.,y));
 float zFw=smoothstep(1552.,1566.,y)*(1.-smoothstep(1792.,1806.,y));
 float zBr=smoothstep(1898.,1900.,y)*(1.-smoothstep(2060.,2062.,y));
 float zIn=smoothstep(2080.,2110.,y),zDt=1.-smoothstep(880.,930.,y);
 float inter=0.,cw=0.,stopb=0.;vec3 wash=vec3(0.);
 for(int i=0;i<5;i++){float dy=y-IX[i];inter=max(inter,1.-smoothstep(7.,7.5,abs(dy)));
  cw=max(cw,1.-smoothstep(1.35,1.45,abs(abs(dy)-9.7)));
  stopb=max(stopb,(1.-smoothstep(.2,.28,abs(dy+12.8)))*step(.3,x));
  wash+=signal(i)*exp(-sq((dy+15.)/11.));}
 float gut=smoothstep(kw-1.15,kw-.1,abs(x))*(1.-inter);
 float wtr=max(max(0.,(u*.78+grain*.22-.53)*3.)*(1.-.85*zFw),gut*(.25+.7*u));
 float drip=zFw*smoothstep(.71,.8,texture(t_road,w.xy*.05).r);wtr=max(wtr,drip);
 float rou=.40+.61*u+.22*grain+.18*b;
 float reflectance=.31+wtr*.79;
 vec3 albedo=mix(vec3(.128,.15,.192),vec3(.152,.147,.15),max(zOld*.7,zIn));
 albedo=mix(albedo,vec3(.2,.19,.18),zFw*.6);
 
 float patchn=texture(t_road,vec2(x*.07+3.,y*.021)).r;albedo*=1.-.22*(zOld+zIn)*smoothstep(.55,.6,patchn);
 albedo*=1.-.3*gut;
 float wd=max(.012,fwidth(x)),wy=max(.012,fwidth(y));
 float paint=1.-smoothstep(.052-wd*.4,.061+wd,abs(abs(x)-.123));
 float dash=step(mod(y,9.),3.2)*(1.-smoothstep(.05,.07+wd,abs(abs(x)-2.95)))*zDt;
 float edge=(1.-smoothstep(.05,.07+wd,abs(abs(x)-(kw-1.05))))*zIn*step(.52,patchn*.6+grain*.5);
 float zebra=cw*step(.46,fract(x/1.3+.27))*step(abs(x),kw-.3);
 float inX=step(abs(x),kw);
 float wear=.45+.55*smoothstep(.2,.7,grain+u*.4);
 float pave=1.-inter;
 albedo=mix(albedo,vec3(.86,.58,.16),paint*pave*(1.-zBr)*(1.-.55*zIn)*wear*.85*inX);
 albedo=mix(albedo,vec3(.62,.66,.68),max(max(dash*pave,zebra),max(stopb*inX,edge*pave*(1.-step(0.,x)*step(2899.,y)*step(y,2985.))))*wear);
 
 albedo=mix(albedo,vec3(.8,.55,.16),inter*step(kw+2.,abs(x))*(1.-smoothstep(.07,.1+wy,abs(y-IX[0])))*0.);
 
 vec2 mh=vec2(x-1.35,mod(y+11.,58.)-29.);float md=length(mh);
 float cover=(1.-smoothstep(.4,.43,md))*(1.-zBr);
 albedo=mix(albedo,vec3(.1,.1,.11)*(.7+.5*step(.5,fract(mh.x*6.))*step(.5,fract(mh.y*6.))),cover);
 albedo*=1.-.5*(1.-smoothstep(.02,.05,abs(md-.44)))*(1.-zBr);
 
 float gx=abs(fract(x*3.)-.5),gy=abs(fract(y*3.)-.5),gf=clamp(1.-fwidth(y)*4.,0.,1.);
 float grate=mix(.55,max(smoothstep(.36,.42,gx),smoothstep(.36,.42,gy)),gf);
 vec3 steel=vec3(.2,.215,.24)*(.35+.9*grate)*(.8+.3*grain);
 steel*=1.-.6*(1.-smoothstep(.0,.16,abs(y-1980.+.25*sign(sin(x*4.)))));
 steel=mix(steel,vec3(.3,.31,.33)*(.7+.4*grain),step(1.,mod(floor((abs(x)+.2)/2.4),2.))*.0+(1.-smoothstep(.2,.26,abs(mod(y,12.)-6.)))*.6);
 albedo=mix(albedo,steel,zBr);reflectance=mix(reflectance,.5,zBr);
 
 float ry=y-2330.-x*.28;
 float plank=1.-smoothstep(1.5,1.56,abs(ry));
 albedo=mix(albedo,vec3(.17,.14,.12)*(.6+.5*step(.12,fract(x*1.6)))*(.7+.5*grain),plank*inX);
 albedo=mix(albedo,vec3(.5,.52,.56),(1.-smoothstep(.035,.05+wy,abs(abs(ry)-.72)))*inX);
 col=albedo*rou*(.73+.27*grain);
 
 float st=mod(y+18.,36.)-18.,ax=abs(x)-kw;
 vec3 lc=mix(mix(vec3(1.,.8,.52),vec3(1.,.64,.3),zOld),vec3(.72,.86,1.),smoothstep(1840.,1880.,y));
 float on36=(1.-smoothstep(1530.,1560.,y)+smoothstep(1800.,1830.,y))*(1.-zIn)*(.75+.25*zDt);
 col+=lc*on36*(.15*spot(vec2((ax+1.9)*.72,st*.47),.108)+.5*reflectance*exp(-sq((ax+1.45)*1.47)-sq(st/10.)));
 float s24=mod(y+12.,24.)-12.;
 col+=vec3(1.,.58,.22)*zFw*(.22*spot(vec2((abs(x)-3.)*.5,s24*.4),.2)+.22*reflectance*exp(-sq((abs(x)-3.)*.8)-sq(s24/7.)));
 float s72=mod(y+36.,72.)-36.;
 col+=vec3(1.,.55,.18)*zIn*(.27*spot(vec2((x-kw+2.6)*.36,s72*.27),.12)+.62*reflectance*exp(-sq((x-kw+1.7)*1.1)-sq(s72/13.)));
 
 col+=co*(albedo*rou*1.7+reflectance*.07);
 col+=wash*reflectance*.085*inX;
 if(refl<=0.)col+=wetLook(wtr,grain,d,w,eye,fragc)*(1.-.5*zBr);
 vec2 D=vec2(x-car.x,y-car.y),E_=vec2(x-bike.x,y-bike.y);
 D.x-=car.z*D.y;E_.x-=bike.z*E_.y;
 col+=vec3(1.,.929,.736)*cone(D)*1.*(.13+.31*u+.19*wtr);
 col+=vec3(1.,.929,.736)*cone(E_)*bike.w*(.11+.27*u+.16*wtr);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*reflectance;
 col+=vec3(.93,.034,.009)*exp(-sq((abs(E_.x)-.6)*2.7)-sq((E_.y+3.)/3.7))*.4*bike.w*reflectance;
 col*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 col*=1.-.90*exp(-pow(abs(E_.x)/1.08,4.)-pow(abs(E_.y)/2.39,4.))*bike.w;
}else if(k==2){
 vec4 q=texture(t_forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.009,.015);
}else if(k==5){col=co*(.47+.6*texture(t_road,v).r);}
else if(k==6){vec4 q=texture(t_sig,v);if(q.a<.5)discard;col=q.rgb*co;}
else if(k==7){vec2 p=v-.5;float h=dot(p,p);col=co*(.45+exp(-h*8.)*.65);em=col;}
else if(k==8){col=co*(.69+.33*texture(t_road,v).r);}
else if(k==11){
 
 vec2 u=fract(v),id=floor(v);float noisev=fract(sin(dot(id,vec2(41.63,12.93)))*3864.),n2=fract(noisev*17.3);
 float panes=step(.15,u.x)*step(u.x,.87)*step(.17,u.y)*step(u.y,.73);
 float level=step(.8,fract(sin(id.y*7.31+floor(v.x/14.)*3.7)*91.7));
 float on=max(step(.74,noisev),level*step(.3,noisev));
 vec3 lamp=mix(vec3(.96,.63,.27),vec3(.5,.68,.9),step(.6,n2))*(.45+.75*fract(noisev*7.));
 float shimmer=1.-smoothstep(.2,1.,fwidth(v.x)+fwidth(v.y));
 col=co*(.72+.28*step(.75,u.y))+mix(vec3(.105,.085,.062),on*lamp*panes,shimmer);col*=vec3(.737,.726,.723);
}else if(k==12){
 
 vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y);
 float n=texture(t_road,w.xy*.05+vec2(.0,time*.004)).r,m=texture(t_road,vec2(w.x*.02,w.y*.09)+vec2(time*.003,0.)).r,f=texture(t_road,vec2(w.x*.31,w.y*.9)).r;
 float cell=az*37.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.4,h);
 float brk=smoothstep(.4,.8,m*.55+f*.6+.16*sin(w.y*.6+n*9.+time*.7));
 float reach=smoothstep(12.,90.,d)*(1.-.5*smoothstep(260.,500.,d));
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.8,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m);
 col+=lampc*colm*brk*reach*.55;
 col+=vec3(.2,.12,.05)*smoothstep(60.,300.,d)*(.3+.7*m);
}else if(k==16){
 
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(t_road,p*.27).r,s2=texture(t_road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*s2);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));em=col;
}else if(k==18){
 
 float u=texture(t_road,w.xy*.21).r,g=texture(t_road,w.xy*1.1).r;
 vec2 pv=v/1.52;float fw=fwidth(pv.x)+fwidth(pv.y);
 float joint=max(smoothstep(.465,.49,abs(fract(pv.x)-.5)),smoothstep(.465,.49,abs(fract(pv.y)-.5)))*clamp(1.-fw*3.,0.,1.);
 vec3 alb=vec3(.2,.195,.2)*(.55+.62*u)*(.8+.32*g)*(1.-.4*joint);
 float wet=smoothstep(.5,.75,u+joint*.2);
 col=alb*co+co*wet*.045;if(refl<=0.)col+=wetLook(wet*.35,g,d,w,eye,fragc)*.4;
}else if(k==26||k==27){
 vec3 V=normalize(rel),N=normalize(cross(dFdx(rel),dFdy(rel)));if(dot(N,V)>0.)N=-N;N=normalize(vec3(N.xy,0.)+1e-5);
 vec3 T=vec3(-N.y,N.x,0.),rr=vec3(dot(V,T),-V.z,-dot(V,N));float kind=co.r,glow;vec2 sz=co.gb,q=v;bool open=kind>=10.&&kind<100.;if(open)kind-=10.;
 if(k==27){
  vec2 f=fract(v);float fw=fwidth(v.x)+fwidth(v.y);vec2 m=vec2(.17,.2);
  float in_=step(m.x,f.x)*step(f.x,1.-m.x)*step(m.y*.8,f.y)*step(f.y,1.-m.y*1.4);
  if(open&&in_<.5)discard;
  vec2 g=(f-vec2(m.x,m.y*.8))/vec2(1.-2.*m.x,1.-m.y*2.2);
  q=floor(v)+clamp(g,.001,.999);
  col=room(q,sz*vec2(1.-2.*m.x,1.-m.y*2.2),kind,rr,glow);
  float st=fract(kind)*5.;vec3 face=st<1.?vec3(.05,.052,.062):st<2.?vec3(.072,.062,.055):st<3.?vec3(.04,.048,.066):st<4.?vec3(.062,.052,.05):vec3(.05,.056,.06);
  if(int(kind)==8)face=vec3(.012,.014,.022);
  face*=(.75+.35*step(.5,f.y))*(.8+.4*texture(t_road,w.xy*.02+w.z*.013).r);
  
  if(!open)col=mix(face,col,mix(in_,.5,clamp(fw*1.4-.5,0.,1.)));
 }else col=room(v,sz,kind,rr,glow);
 em=k==26?min(co.r,1.)*glow*(int(co.r)==6?vec3(.5,.1,.2):int(co.r)==5?vec3(.75,.52,.28):vec3(.7,.6,.46)):vec3(0.);
}else if(k==28){
 
 vec2 f=fract(v)-.5;float n=floor(v.x+v.y+.01),fw=fwidth(v.x)+fwidth(v.y),c=mod(n-floor(time*7.),3.);
 float on=c<.5?1.5:.45,b=exp(-dot(f,f)*14.);col=co*mix(b*on+.09,.42,clamp(fw*1.5-.4,0.,1.));em=col;
}else if(k==30){
 
 vec2 q=v-.5;float h=dot(q,q);if(h>.25)discard;float on=bell*step(.5,fract(time*.95+co.r));col=vec3(1.,.07,.03)*(.07+on*(.7+1.3*exp(-h*9.)));
}else if(k==29){
 
 float r=abs(fract(v.y)-.5)*2.,fw=fwidth(v.y);col=co*mix(.8,.5+.6*r,clamp(1.-fw*1.5,0.,1.))*(.65+.5*texture(t_road,vec2(w.x+w.y,w.z)*.17).r);
}else if(k>=40){
 vec3 t=texture(t_walls,vec3(v,float(k-40))).rgb;vec2 g=vec2(w.x+w.y,w.z);
 float big=texture(t_road,g*.031).r,run=texture(t_road,vec2(g.x*.23,g.y*.012)).r;
 t*=.62+.75*big;t*=.8+.35*run;
 col=t*t*1.35*co+t*co*.18;
}else if(k==22){vec4 q=texture(t_sig,v);if(q.a<.5)discard;col=q.rgb*co;em=col;}
else if(k==23){
 
 float id=floor(co.r+.5),p=sph[int(co.b*8.+.5)];
 float stt=p<8.?2.:p<10.?1.:0.;if(id>2.5){id-=3.;stt=p<10.?0.:p<16.?2.:1.;}
 vec3 lens=id<.5?vec3(1.,.07,.04):id<1.5?vec3(1.,.62,.08):vec3(.1,1.,.45);
 vec2 q=v-.5;float h=dot(q,q);if(h>.25)discard;
 float on=1.-step(.5,abs(id-stt));
 col=lens*(.05+on*(.6+1.3*exp(-h*9.)));em=col*on;
}else if(k==24){
 
 vec2 p=v*16.;float fw=fwidth(p.x)+fwidth(p.y);
 float a=min(abs(fract(p.x+p.y)-.5),abs(fract(p.x-p.y)-.5));
 if(fw<.55){if(a>.075+fw*.35)discard;}
 else if(mod(floor(fragc.x)+2.*floor(fragc.y),5.)>.5)discard;
 col=co;
}else if(k==25){
 
 float r=abs(fract(v.x)-.5)*2.,fw=fwidth(v.x);
 col=co*mix(.8,.55+.5*r,clamp(1.-fw*1.5,0.,1.))*(.7+.45*texture(t_road,vec2(w.x+w.y,w.z)*.11).r);
}
float fog=smoothstep(7.,far,d);if((lf==1||lf==2)&&bell>0.)fog=mix(fog,smoothstep(50.,far*2.6,d)*.8,bell);
if(k==11||k==13||k==27)fog=smoothstep(60.,far*4.2,d)*.86;
if(k==12)fog=smoothstep(30.,far*2.4,d)*.8;
if(k==17||k==7||k==22||k==23||k==28)fog*=.5;if(k==26)fog*=.8;
if(k==2&&d>far-10.){if(d>far+6.)discard;fog=mix(fog,1.,smoothstep(far-10.,far+6.,d));}
if(k!=1&&k!=7&&k!=17&&k!=22&&k!=23&&k<11||k==18||k==24||k==25||k==29||k>=40)col+=vec3(.15,.11,.065)*exp(-sq((d-10.)/10.))*max(.0,1.-abs(w.z-eye.z)*.45)*.2*1.;
OUTC=mix(col,fogc,fog*.94);
}
void fragment(){{vec3 h0=(hole_inv0*vec4(v_true,1.)).xyz;vec3 h1=(hole_inv1*vec4(v_true,1.)).xyz;
 if(h0.x>hole_box0.x&&h0.x<hole_box0.y&&-h0.z>hole_box0.z&&-h0.z<hole_box0.w&&h0.y>hole_z0.x&&h0.y<hole_z0.y)discard;
 if(h1.x>hole_box1.x&&h1.x<hole_box1.y&&-h1.z>hole_box1.z&&-h1.z<hole_box1.w&&h1.y>hole_z1.x&&h1.y<hole_z1.y)discard;}
 vec3 c_=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;vec3 eye_=vec3(c_.x,-c_.z,c_.y);vec3 OUTC=vec3(0.);
 webmain(vw,vv,vco,vk,eye_,FRAGCOORD,vw-eye_,0,vx,OUTC);
 ALBEDO=pow(max(OUTC,vec3(0.)),vec3(2.2));
}