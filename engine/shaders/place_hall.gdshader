shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
uniform vec3 eye;
const float EMIT_K=1.6;
const float AO_K=.5;
uniform float tm;
uniform float day=1.;
uniform sampler2D decor:filter_linear_mipmap,repeat_enable;
uniform sampler2D damask:filter_linear_mipmap,repeat_enable;
uniform sampler2DArray ptex:filter_linear_mipmap,repeat_enable;
const vec4 MO[8]=vec4[8](vec4(-0.800000,39.599998,0.000000,0.000000),vec4(-2.100000,10.400000,0.000000,0.000000),vec4(-2.100000,16.400000,0.000000,0.000000),vec4(6.900000,21.900000,0.000000,0.000000),vec4(6.900000,27.000000,0.000000,0.000000),vec4(-6.100000,3.750000,0.000000,0.000000),vec4(-8.050000,-10.500000,0.000000,0.000000),vec4(-8.050000,-6.450000,0.000000,0.000000));
const vec4 MA[8]=vec4[8](vec4(0.625000,0.067308,0.000000,-0.153846),vec4(-0.201149,0.833333,0.344828,0.000000),vec4(-0.201149,0.833333,0.344828,0.000000),vec4(0.181818,0.909091,-0.400000,0.000000),vec4(-0.181818,0.909091,-0.400000,0.000000),vec4(-0.168067,0.588235,0.357143,0.000000),vec4(-0.181818,0.909091,0.400000,0.000000),vec4(-0.181818,0.909091,0.400000,0.000000));
const vec3 chars[8]=vec3[8](vec3(2.296880,32.551540,0.000000),vec3(-0.949961,19.335800,0.000000),vec3(0.900000,27.665327,0.000000),vec3(4.050180,23.490801,0.000000),vec3(5.902822,26.432732,0.000000),vec3(99.000000,99.000000,99.000000),vec3(3.350000,21.830000,0.000000),vec3(-1.850000,11.000000,0.000000));
#define NM 8
#define NC 8



#define MAPR vec4(0.002930,0.002930,0.243164,0.938477)
#define LYR 3.0
#define MAPK vec4(0.249023,0.002930,0.694336,0.657227)
#define LYK 3.0
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){vec2 g=abs(fract(st*vec2(3.,4.))-.5);m+=(1.-.75*step(.44,max(g.x,g.y)))*smoothstep(1.,.3,st.y)*smoothstep(0.,.05,st.y);}}return m;}

const float GR=-4.3;const vec3 MOON=vec3(-.575,.463,.674);const vec3 FOGC=vec3(.02,.034,.068);
const vec3 BA[10]=vec3[10](vec3(-65.,-2.,GR),vec3(-59.3,13.8,GR),vec3(-52.5,-15.,GR),vec3(-52.5,38.,GR),vec3(30.,4.,GR),vec3(-35.1,37.3,GR),vec3(-23.6,14.6,GR),vec3(-47.9,20.75,GR),vec3(-45.4,69.6,GR),vec3(-15.5,46.,GR));
const vec3 BB[10]=vec3[10](vec3(-52.5,38.,8.9),vec3(-50.9,22.2,20.7),vec3(-8.5,-2.,7.3),vec3(-8.5,46.,4.3),vec3(46.,30.,3.),vec3(-25.9,46.7,8.7),vec3(-13.1,15.25,-3.48),vec3(-37.4,21.4,-3.48),vec3(-39.7,74.9,0.1),vec3(-15.1,75.,-1.7));
const vec4 TR[20]=vec4[20](vec4(-19.5,7.4,23.,3.9),vec4(-42.1,27.8,20.,3.5),vec4(-41.7,7.2,15.,3.1),vec4(-11.5,51.,36.,4.6),vec4(-10.5,59.,31.,4.4),vec4(-11.5,68.,38.,4.8),vec4(-22.5,82.,35.,4.6),vec4(-38.5,84.,24.,4.),vec4(13.,22.5,46.,5.),vec4(16.,28.5,52.,5.4),vec4(12.5,33.,40.,4.6),vec4(19.,18.,48.,5.),vec4(23.,25.,55.,5.6),vec4(15.,38.,44.,4.8),vec4(21.,33.,50.,5.2),vec4(27.,21.,42.,4.6),vec4(17.,12.,47.,5.),vec4(26.,36.,53.,5.4),vec4(-7.,56.,38.,4.4),vec4(11.,61.,45.,5.));
const vec3 LP[11]=vec3[11](vec3(-26.,13.5,3.2),vec3(-35.,13.5,3.2),vec3(-26.,22.5,3.2),vec3(-35.,22.5,3.2),vec3(-17.5,14.95,3.2),vec3(-43.5,21.05,3.2),vec3(-27.45,29.8,3.2),vec3(-33.55,6.2,3.2),vec3(-30.5,60.5,3.2),vec3(-16.3,62.9,3.2),vec3(-16.3,51.2,3.2));
vec3 facade(vec3 p,vec3 nn,int id){if(nn.z>.5)return vec3(.016,.02,.03);float u=abs(nn.x)>.5?p.y:p.x,v=p.z-GR,top=BB[id].z-GR,lit=.3+.7*max(dot(nn,MOON),0.);
 if(id==6||id==7)return vec3(.03,.05,.04)*lit;                                    
 vec3 c=vec3(.10,.046,.036)*(.75+.5*fbm(vec2(u,v)*2.3))*lit*1.25+vec3(.008,.012,.022);
 c=mix(c,vec3(.15,.145,.135)*lit,smoothstep(.12,.04,abs(fract(v/3.6)-.5+.47))+step(top-.5,v));     
 vec2 cp=vec2(u/2.8,v/3.6),ci=floor(cp),f=fract(cp);
 if(v<top-1.1&&!(id==1&&v>11.5)){float hw=.25,ay=f.y;if(ay>.62)hw*=sqrt(max(0.,1.-pow((ay-.62)/.2,2.)));
  if(abs(f.x-.5)<hw&&ay>.2&&ay<.82){float on=step(id==4?.86:.6,h(ci+float(id)*13.));vec3 warm=mix(vec3(1.,.62,.26),vec3(1.,.8,.5),h(ci*3.1))*(.5+.5*h(ci*7.3));
   vec3 wc=on>.5?warm*(.55+.6*smoothstep(.0,.22,abs(f.x-.5)))*(.8+.2*step(ay,.5)):vec3(.02,.03,.055)+vec3(.04,.055,.09)*max(dot(nn,MOON),0.);
   c=mix(wc,vec3(.02,.015,.012),clamp(step(abs(f.x-.5),.014)+step(abs(ay-.5),.012)+step(abs(ay-.66),.01),0.,1.));}
  else if(abs(f.x-.5)<hw+.045&&ay>.16&&ay<.86)c=vec3(.16,.155,.145)*lit;}
 if(id==1&&nn.x>.5){vec2 d=vec2(u-18.,v-16.2)*1.15;float r=length(d);if(r<2.25){float a=atan(d.x,d.y);c=vec3(1.,.86,.58)*.95;
   c*=1.-.8*step(.9,cos(a*12.))*step(1.55,r)*step(r,1.9);vec2 hh=vec2(sin(-.52),cos(-.52)),hm=vec2(sin(-1.05),cos(-1.05));
   float l1=length(d-hh*clamp(dot(d,hh),0.,1.05)),l2=length(d-hm*clamp(dot(d,hm),0.,1.6));c*=1.-.92*max(smoothstep(.1,.06,l1),smoothstep(.07,.04,l2));c=mix(c,vec3(.05,.04,.03),step(2.02,r));}}
 return c;}
vec3 outside(vec3 ro,vec3 rd){rd+=vec3(1e-5);float up=max(rd.z,0.),az=atan(rd.y,rd.x);
 vec3 col=mix(vec3(.06,.09,.175),vec3(.012,.022,.07),pow(up,.5));
 vec3 sd=floor(rd*190.);col+=vec3(.8,.86,1.)*step(.997,h(sd.xy+sd.z*7.3))*smoothstep(.03,.25,rd.z)*.8;
 float md=dot(rd,MOON);col+=vec3(.95,.97,1.)*smoothstep(.99905,.99935,md)*(.82+.18*fbm(rd.xy*60.))+vec3(.2,.27,.42)*pow(max(md,0.),70.)+vec3(.045,.06,.1)*pow(max(md,0.),6.);
 col+=vec3(.035,.045,.07)*smoothstep(.45,.8,fbm(rd.xy/(rd.z+.3)*1.6))*smoothstep(0.,.25,rd.z);
 float hill=.03+.045*fbm(vec2(az*2.5,2.))+.02*fbm(vec2(az*11.,5.));col=mix(vec3(.012,.02,.034),col,smoothstep(hill-.004,hill+.004,rd.z));
 float tH=1e5;
 if(rd.z<-1e-4){float t=(GR-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*t;tH=t;vec3 g=vec3(.016,.036,.028)*(.65+.7*fbm(q*.55))*(1.+.25*fbm(q*4.));
  vec2 c=vec2(-30.5-q.x,18.-q.y),ac=abs(c);float lw=min(min(ac.x-2.4,18.2-ac.x),min(ac.y-2.4,16.4-ac.y));lw=min(lw,length(c)-5.5);if(ac.x<22.&&ac.y<20.)g=mix(vec3(.085,.08,.072)*(.8+.3*fbm(q*5.)),g,smoothstep(-.1,.1,lw));else if(ac.x<15.&&c.y<-28.&&c.y>-57.)g=vec3(.04,.041,.045)*(.8+.3*fbm(q*3.));
  for(int i=0;i<11;i++){float d=length(q-LP[i].xy);g+=(g*5.+vec3(.02,.012,.004))*vec3(1.,.66,.34)*1.5*exp(-d*d*.075);}
  col=mix(g,FOGC,1.-exp(-t*.011));}
 for(int i=0;i<10;i++){vec3 t0=(BA[i]-ro)/rd,t1=(BB[i]-ro)/rd,tn=min(t0,t1),tf=max(t0,t1);float a=max(max(tn.x,tn.y),tn.z),b=min(min(tf.x,tf.y),tf.z);
  if(a>0.&&a<b&&a<tH){tH=a;vec3 nn=vec3(0.);if(tn.x>=tn.y&&tn.x>=tn.z)nn.x=-sign(rd.x);else if(tn.y>=tn.z)nn.y=-sign(rd.y);else nn.z=1.;col=mix(facade(ro+rd*a,nn,i),FOGC,1.-exp(-a*.011));}}
 float rr=dot(rd.xy,rd.xy);
 for(int i=0;i<20;i++){vec4 T=TR[i];float t=dot(T.xy-ro.xy,rd.xy)/rr;if(t>0.&&t<tH){vec2 pp=ro.xy+rd.xy*t-T.xy;float d=length(pp),z=ro.z+rd.z*t-GR,hh=T.z,z0=hh*.24;
   float fz=clamp((z-z0)/(hh-z0),0.,1.),tw=T.w*.15*(1.-.5*z/hh),wd=z<0.||z>hh?0.:z<z0?tw:max(tw*.6,T.w*(1.-fz)*(.62+.75*fbm(vec2(z*1.1,float(i)*3.7))));
   if(d<wd){float rim=smoothstep(.35,1.,d/wd)*max(dot(pp/max(d,1e-3),vec2(-.78,.63)),0.);vec3 tc=(z<z0||d<tw*.6&&z<hh*.5)?vec3(.045,.027,.02)*(.7+.6*fbm(vec2(d*9.+float(i),z*.7)))+vec3(.1,.08,.07)*rim:vec3(.01,.026,.02)*(.6+.8*fbm(vec2(z*2.,d*3.+float(i))))+vec3(.03,.05,.06)*rim;
    col=mix(tc,FOGC,1.-exp(-t*.011));tH=t;}}}
 for(int i=0;i<11;i++){vec3 L=vec3(LP[i].xy,GR+LP[i].z);float t2=dot(L.xy-ro.xy,rd.xy)/rr;if(t2>0.&&t2<tH){float d2=length(ro.xy+rd.xy*t2-L.xy),z=ro.z+rd.z*t2;if(d2<.07&&z<L.z&&z>GR){col=vec3(.012,.012,.014);tH=t2;}}
  float t=dot(L-ro,rd);if(t>0.&&t<tH+.4){float d=length(ro+rd*t-L);col+=vec3(1.,.7,.38)*(1.5*exp(-d*d*10.)+.22*exp(-d*1.7))*exp(-t*.006)*(1.-day);}}
 
 if(day>.5){float y=dot(col,vec3(.3,.5,.2));if(tH>9e4)col=rd.z<hill?vec3(.20,.25,.22):mix(vec3(.86,.84,.76),vec3(.36,.52,.74),pow(up,.55))+vec3(.16)*smoothstep(.42,.75,fbm(rd.xy/(rd.z+.3)*1.6));
  else{vec3 q=mix(vec3(y),col,.42)*vec3(1.14,1.02,.84);q=q*12./(1.+q*13.)+.05;col=mix(q,vec3(.66,.64,.56),1.-exp(-tH*.004));}col*=1.9;}
 return col;}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
void surface(vec3 w_,vec3 n,vec2 uv,int k,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float ao,inout vec3 N){
vec3 w=w_;if(w.y<-.0005)w.z+=3.06;
 vec3 V=normalize(eye-w_);N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;
 if(k==0){float st=smoothstep(.46,.5,abs(fract(al/.16)-.5));base=mix(vec3(.80,.74,.58),vec3(.74,.69,.52),st)*(.93+.1*fbm(vec2(al,w.z)*3.));}
 else if(k==1){vec2 q=vec2(mod(al,.8),w.z-.16);base=wood(vec2(w.z,al),vec3(.40,.215,.105))*(w.z>.16?panel(q,vec2(.8,.84)):1.);gloss=.22;sh=40.;}
 else if(k==2||k==15){float id=floor(w.x/.115),o=h(vec2(float(id),3.))*3.,sg=floor((w.y+o)/1.3);float e=min(fract(w.x/.115),1.-fract(w.x/.115))*.115,e2=min(fract((w.y+o)/1.3),1.-fract((w.y+o)/1.3))*1.3;
  base=wood(vec2(w.y+id*7.3,w.x),vec3(.36,.2,.10))*(.78+.4*h(vec2(float(id),sg)))*(.55+.45*smoothstep(0.,.004,min(e,e2)));gloss=.5;sh=70.;if(k==15)emit=vec3(1.,.66,.30)*.42*pow(uv.y,1.6)*smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x);}
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.055,.15,.105)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.3;sh=50.;}
 else if(k==5){base=vec3(.50,.34,.12);gloss=.95;sh=34.;emit=vec3(.10,.07,.026)*(.5+.5*N.z)+vec3(.2,.14,.06)*pow(1.-max(dot(N,V),0.),3.)*.5;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==7){base=vec3(.78,.74,.66)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==9){vec2 p=vec2(uv.x,1.-uv.y);vec3 sky=outside(w_,normalize(w_-eye));sky+=vec3(.022,.015,.008)*(.6+.4*fbm(p*3.));emit=sky;base=vec3(0.);}
 else if(k==10){base=vec3(.19,.165,.125)*(.85+.25*fbm(w.yz*30.+w.x*20.));gloss=.45;sh=26.;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.22;sh=40.;}
 else if(k==14){base=vec3(.035,.06,.15)*(.85+.3*vn(w.xy*90.+w.z*70.))+vec3(.03,.045,.09)*pow(1.-abs(dot(N,V)),2.);}
 else if(k==16){base=vec3(.80,.77,.70);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);vec3 gls=k==18?vec3(1.,.72,.36)*(.55+.25*vn(uv*vec2(5.,2.))):vec3(.03,.035,.05);emit=mix(gls,vec3(.05,.03,.02),bar);base=vec3(0.);gloss=k==17?.5:0.;}
 else if(k==31||k==33){vec4 R=k==31?MAPR:MAPK;base=texture(ptex,vec3(mix(R.xy,R.zw,uv),k==31?LYR:LYK)).rgb;base=pow(base,vec3(1.25))*(.82+.3*vn(w.xy*140.))*.95;}
 else if(k==39){vec4 R=MAPR;vec2 q=vec2(uv.x,.08+fract(uv.y*.085)*.84);base=pow(texture(ptex,vec3(mix(R.xy,R.zw,q),LYR)).rgb,vec3(1.25))*.95;}
 else if(k==32){float f=abs(dot(N,V));emit=vec3(1.,.76,.44)*(.75+.95*f)*(.82+.3*smoothstep(2.16,2.03,w.z));base=vec3(0.);}
 else if(k==34){float id=floor(uv.x),x=fract(uv.x),p=h(vec2(float(id),3.)),g=h(vec2(float(id),5.)),y=uv.y;
  vec3 c=p<.2?vec3(.30,.13,.055):p<.38?vec3(.23,.045,.035):p<.52?vec3(.05,.10,.07):p<.64?vec3(.045,.06,.12):p<.78?vec3(.36,.24,.12):p<.9?vec3(.13,.07,.045):vec3(.42,.34,.22);c*=.75+.5*h(vec2(float(id),8.));
  base=c*(.75+.4*fbm(vec2(x*3.+id,w.z*26.)))*(.72+.28*smoothstep(0.,.25,x)*smoothstep(1.,.75,x));vec3 au=vec3(.62,.44,.17);float gl=0.;
  if(g>.3){float b=min(min(abs(y-.12),abs(y-.28)),min(abs(y-.62),abs(y-.88)));gl=smoothstep(.009,.004,b);base*=1.-.25*smoothstep(.03,.012,b)*(1.-gl);}
  if(g>.45&&y>.65&&y<.80){vec3 lb=h(vec2(float(id),9.))<.5?vec3(.17,.025,.025):vec3(.03,.03,.035);base=lb;float tx=step(.45,h(floor(vec2(x*9.,y*70.))+id))*step(.16,x)*step(x,.84)*step(.35,fract(y*35.))*step(.67,y)*step(y,.785);gl=max(gl,tx*.8);}
  base=mix(base,au,gl);gloss=.16+.7*gl;sh=30.;base*=smoothstep(-.02,.1,y)*.35+.65;}
 else if(k==35){base=vec3(.46,.39,.28)*(.7+.4*h(floor(w.xy*400.)));}
 else if(k==36){base=vec3(.10,.07,.045);}
 else if(k==37){vec2 q=vec2(abs(N.x)>.5?w.y:w.x,abs(N.z)>.5?w.y:w.z)/vec2(.215,.072);q.x+=.5*floor(q.y);vec2 f=abs(fract(q)-.5);float mo=smoothstep(.45,.49,max(f.x,f.y*1.0-.02));base=mix(vec3(.17,.075,.05)*(.6+.7*h(floor(q))),vec3(.12,.10,.085),mo)*(.35+.65*smoothstep(1.1,.1,w.z));base*=.55+.45*fbm(w.yz*9.);
  emit=vec3(1.,.30,.06)*.16*smoothstep(.75,.05,w.z)*(.85+.15*sin(tm*9.+w.y*3.));}
 else if(k==38){float b=fbm(w.yz*vec2(14.,40.)+w.x*30.);base=vec3(.06,.045,.035)*(.5+b);emit=vec3(1.,.22,.03)*smoothstep(.46,.66,fbm(w.yz*vec2(22.,30.)+vec2(tm*.07,w.x*20.)))*(.9+.25*sin(tm*3.+w.y*20.))*1.5;}
 else if(k==20){base=vec3(.20,.035,.028)*(.8+.4*fbm(w.yz*14.+w.x*9.));gloss=.35;sh=22.;}
 else if(k==21){vec3 q=w*vec3(5.,5.,6.);float v=fbm(q.yz+q.x*1.7+2.*fbm(q.yz*.7+q.x));float vein=smoothstep(.055,.0,abs(v-.46))*.55+smoothstep(.02,0.,abs(fbm(q.yz*1.9+7.+q.x)-.5))*.3;base=mix(vec3(.60,.575,.53)*(.88+.22*v),vec3(.27,.26,.27),vein);gloss=.4;sh=60.;}
 else if(k==22){float hh=1.-uv.y,wx=w.x*37.,e=uv.x-.5;e+=.07*(fbm(vec2(hh*4.-tm*1.7,wx))-.45)*hh*2.;
  float f=fbm(vec2(e*7.+wx,hh*2.2-tm*1.7))+.35*fbm(vec2(e*17.+wx,hh*5.-tm*3.1)),fl=clamp(f*1.55-hh*1.25+.10-1.9*e*e*(1.+hh*2.),0.,1.);fl*=smoothstep(.5,.34,abs(uv.x-.5))*smoothstep(0.,.10,hh);
  vec3 c=vec3(1.,.30,.05)*fl*fl*1.9+vec3(1.,.62,.22)*pow(fl,3.5)*3.2;emit=1.-exp(-c*1.1);base=vec3(0.);}
 else if(k==24){base=pow(texture(damask,vec2(al,w.z)/1.1).rgb,vec3(1.35))*.92;gloss=.05;}
 else if(k==28){base=vec3(.22,.028,.038)*(.82+.3*fbm(vec2(al*9.,w.z*3.)));base+=vec3(.16,.03,.03)*pow(1.-abs(dot(N,V)),2.5);base=mix(base,vec3(.5,.36,.13),step(.05,uv.y)*step(uv.y,.085)+step(.11,uv.y)*step(uv.y,.118));}
 else if(k==29){base=vec3(.025,.02,.02);}
 ao=(.5+.5*smoothstep(0.,.5,w.z))*(.62+.38*smoothstep(0.,.45,3.3-w.z));bool open=(w.x>0.&&w.y>21.&&w.y<29.)||(w.x<0.&&w.y<7.);if(abs(N.z)>.5&&abs(w.x)<1.8&&!open)ao*=.62+.38*smoothstep(0.,.5,1.8-abs(w.x));
 if(k==2||k==31||k==33||k==15){for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.5*smoothstep(.42,.06,d);}
  emit+=base*mix(vec3(.5,.62,1.)*.6,vec3(1.5,1.22,.82)*1.25,day)*moon(w.xy)*step(-.05,w.z);}
 }

vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void vertex(){vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=((place_inv*MODEL_MATRIX)*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));}
void fragment(){
 vec3 base=vec3(.5),emit=vec3(0.),N=vec3(0.,0.,1.);float gloss=0.,sh=24.,ao=1.;
 surface(v_w,v_n,UV,v_k,base,emit,gloss,sh,ao,N);
 ALBEDO=lin(clamp(base,0.,1.));EMISSION=lin(1.-exp(-emit*1.5))*EMIT_K;
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-gloss),.08,1.):.9;
 SPECULAR=gloss>0.?.25+.35*gloss:.2;AO=clamp(ao,0.,1.);AO_LIGHT_AFFECT=AO_K;
}
