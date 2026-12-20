// made by tools/port_altair.py from assets/places/altair/world.frag -- edit the generator, not this file
shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
uniform vec3 HL=vec3(-4.35,0.,.32);
uniform sampler2D decor:source_color,filter_linear_mipmap,repeat_enable;
uniform sampler2D dots:filter_linear,repeat_enable;
uniform sampler2D city:filter_linear_mipmap,repeat_enable;
uniform sampler2D pool:filter_linear;
// emission strength (the room is lit mostly by what glows), the page's cheap mirror, and the pinlight pools
uniform float EMIT_K=1.5;
uniform float REFL_K=1.0;
uniform float POOL_K=1.0;
uniform float AMB_K=1.0;
uniform float FLOOR_R=.1;
#define HT 2.750
#define WF 3.600
#define CF 3.450
#define SF 3.720
#define RZ0 0.950
#define RZ1 2.350
#define ZS 1.300
#define R0A 3.300
#define R0B 8.300
#define R1A 9.200
#define R1B 14.200
const vec2 PO=vec2(-4.6,-4.7),PS=vec2(9.2,26.8);uniform vec3 MD=vec3(.006,.63,0.);
#define COB (vec3(.07,.2,1.)+MD.x*vec3(.04,-.075,0.))



float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}

vec3 recess(float y,float z,float b){float m=max(smoothstep(R0A-b,R0A+b,y)*smoothstep(R0B+b,R0B-b,y),smoothstep(R1A-b,R1A+b,y)*smoothstep(R1B+b,R1B-b,y))*smoothstep(RZ0-b,RZ0+b,z)*smoothstep(RZ1+b,RZ1-b,z);
 float t=clamp((z-RZ0)/(RZ1-RZ0),0.,1.);return (vec3(.5,.66,1.)*1.5*smoothstep(.8,1.,t)+COB*(.1+.45*t*t)+vec3(.35,.5,1.)*.9*smoothstep(.32,.2,t))*m;}

vec3 harbour(vec3 d,float tm){float az=degrees(atan(d.y,d.x)),el=degrees(atan(d.z,length(d.xy)));if(el<-1.&&el>-9.3&&(az>39.5&&az<123.5||az>-24.&&az<12.))az+=.16*sin(el*23.+tm*1.1)*sin(el*9.-tm*.7+az*.8)*smoothstep(-1.,-3.,el);
 vec3 c=texture(city,vec2((az+75.)/240.,(34.-el)/60.)).rgb;c=c*c*1.9+c*.17;c*=.94+.06*sin(tm*3.+az*9.+el*31.)*step(.4,max(c.r,c.b));
 for(int i=0;i<4;i++){float f=float(i);vec2 p=i==0?vec2(79.,8.4):i==1?vec2(101.,8.4):i==2?vec2(127.,21.6):vec2(21.,16.6);c+=vec3(1.,.08,.04)*1.4*smoothstep(.34,.05,length(vec2(az,el)-p))*smoothstep(.2,.9,sin(tm*(i<2?1.6:2.2)+f*1.7));}return c;}

vec3 env(vec3 p,vec3 R,float b){float tc=R.z>.02?(HT-p.z)/R.z:1e9,tw=(R.x>.02&&p.x<WF-.01&&p.y>.02)?(WF-p.x)/R.x:1e9;
 if(tw<tc){vec3 q=p+R*tw;return recess(q.y,q.z,b+.025*tw);}
 if(tc<1e8){vec2 q=p.xy+R.xy*tc;return texture(dots,(q-PO)/PS).rgb*2.5;}return vec3(0.);}
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
void vertex(){vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=((place_inv*MODEL_MATRIX)*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void surface(vec3 w,vec3 n,vec2 uv,int k,float tm,vec3 eye,vec3 V,inout vec3 N,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float alpha,inout float rf,inout float bl){

 
 float al=abs(N.x)>.5?w.y:w.x;vec3 Nr=N;
 float us=floor(uv.x/4.),ut=floor(uv.y/4.);vec2 f=uv-4.*vec2(us,ut)-1.;
 if(k==0){float st=smoothstep(.46,.5,abs(fract(al/.16)-.5));base=mix(vec3(.80,.74,.58),vec3(.74,.69,.52),st)*(.93+.1*fbm(vec2(al,w.z)*3.));}
 else if(k==1){vec2 q=vec2(mod(al,.8),w.z-.16);base=wood(vec2(w.z,al),vec3(.40,.215,.105))*(w.z>.16?panel(q,vec2(.8,.84)):1.);gloss=.22;sh=40.;}
 else if(k==2||k==15){float id=floor(w.x/.115),o=h(vec2(id,3.))*3.,sg=floor((w.y+o)/1.3);float e=min(fract(w.x/.115),1.-fract(w.x/.115))*.115,e2=min(fract((w.y+o)/1.3),1.-fract((w.y+o)/1.3))*1.3;
  base=wood(vec2(w.y+id*7.3,w.x),vec3(.36,.2,.10))*(.78+.4*h(vec2(id,sg)))*(.55+.45*smoothstep(0.,.004,min(e,e2)));gloss=.5;sh=70.;if(k==15)emit=vec3(1.,.66,.30)*.42*pow(uv.y,1.6)*smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x);}
 else if(k==3){float x=abs(w.x);vec2 q=fract(w.xy/.26)-.5;float dm=abs(q.x)+abs(q.y);base=vec3(.045,.07,.16)*(.8+.4*vn(w.xy*90.))*(1.+.55*smoothstep(.34,.3,dm));
  base=mix(base,vec3(.55,.40,.14),smoothstep(.02,.012,abs(x-.64))+smoothstep(.008,.004,abs(x-.70))+.6*smoothstep(.05,.04,dm));base=mix(base,vec3(.30,.05,.07),smoothstep(.02,.015,abs(x-.745)));}
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.055,.15,.105)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.3;sh=50.;}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==7){base=vec3(.78,.74,.66)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==9){vec2 p=vec2(uv.x,1.-uv.y);vec3 sky=mix(vec3(.05,.09,.20),vec3(.015,.03,.09),p.y);float mo=length((p-vec2(.68,.74))*vec2(1.7,2.1)/2.1);sky+=vec3(.9,.95,1.)*smoothstep(.07,.062,mo)+vec3(.25,.33,.5)*exp(-mo*9.);
  sky=mix(sky,vec3(.01,.02,.03),smoothstep(.02,0.,p.y-.22-.16*fbm(vec2(p.x*7.,1.))));vec2 g=abs(fract(p*vec2(3.,4.))-.5);float bar=step(.46,max(g.x,g.y*1.0));emit=mix(sky*1.25,vec3(.06,.035,.02),bar);base=vec3(0.);}
 else if(k==10){base=vec3(.11,.10,.10)*(.6+.4*smoothstep(.2,.5,abs(fract(w.x/.07)-.5)*2.));gloss=.35;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.22;sh=40.;}
 else if(k==14){base=vec3(.05,.08,.19)*(.8+.4*vn(w.xy*60.));gloss=.12;}
 else if(k==16){base=vec3(.80,.77,.70);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);vec3 gls=k==18?vec3(1.,.72,.36)*(.55+.25*vn(uv*vec2(5.,2.))):vec3(.03,.035,.05);emit=mix(gls,vec3(.05,.03,.02),bar);base=vec3(0.);gloss=k==17?.5:0.;}
 else if(k==19){vec2 p=(w.xy-vec2(4.35,25.))/vec2(1.6,2.4);float e=max(abs(p.x),abs(p.y));vec2 q=fract(w.xy/.3)-.5;float dm=abs(q.x)+abs(q.y),md=length(p*vec2(1.,1.5));
  base=vec3(.25,.04,.05)*(.8+.4*vn(w.xy*80.))*(1.+.5*smoothstep(.3,.26,dm));base=mix(base,vec3(.05,.07,.16),smoothstep(.8,.82,e));
  base=mix(base,vec3(.55,.42,.16),clamp(smoothstep(.015,.008,abs(e-.81))+smoothstep(.012,.006,abs(e-.95))+.7*smoothstep(.06,.045,dm),0.,1.));base=mix(base,vec3(.05,.07,.16),smoothstep(.42,.4,md));base=mix(base,vec3(.55,.42,.16),smoothstep(.015,.006,abs(md-.41)));}
 else if(k==20){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);vec2 g=q/.17;g.x+=.5*floor(g.y);float tuft=smoothstep(0.,.22,length(fract(g)-.5));base=vec3(.21,.05,.045)*(.55+.45*tuft)*(.85+.3*fbm(q*9.));gloss=.55;sh=28.;}
 else if(k==21){base=vec3(.66,.63,.58)*(.8+.3*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.25;sh=50.;}
 else if(k==22){float hh=1.-uv.y,f_1=fbm(vec2(uv.x*5.,hh*3.2-tm*2.2))+.5*vn(vec2(uv.x*11.+tm,hh*7.-tm*4.)),fl=smoothstep(0.,.55,f_1*1.25-hh*1.45+.3)*(1.-pow(abs(uv.x-.5)*2.,3.));
  emit=mix(vec3(1.,.22,.03),vec3(1.,.82,.35),fl)*fl*2.4+vec3(.5,.08,.01)*smoothstep(.25,0.,hh);base=vec3(.02);}
 else if(k==23){float r=floor(w.z/.37),fz=fract(w.z/.37),x=al*24.+h(vec2(r,1.))*9.,id=floor(x),fx=fract(x),hh=.6+.3*h(vec2(id,r)),pick=h(vec2(id,r+7.));
  vec3 c=pick<.3?vec3(.06,.09,.2):pick<.55?vec3(.3,.05,.06):pick<.75?vec3(.07,.18,.11):pick<.9?vec3(.5,.38,.2):vec3(.08,.07,.07);
  base=c*(.65+.35*smoothstep(0.,.14,fx)*smoothstep(1.,.86,fx));base=mix(base,vec3(.7,.55,.2),step(.5,h(vec2(id,r+3.)))*smoothstep(.02,.008,abs(fz-.08-hh*.6)));
  if(fz>.08+hh)base=vec3(.03,.02,.015);if(fz<.08)base=wood(vec2(w.z,al),vec3(.37,.20,.10));gloss=.15;}
 else if(k==24){float row=floor(w.z/.42);vec2 q=fract(vec2(al/.3+.5*row,w.z/.42))-.5;float dm=abs(q.x)*1.4+abs(q.y);base=vec3(.06,.15,.105)*(.9+.12*fbm(vec2(al,w.z)*4.))*(1.+.28*smoothstep(.34,.3,dm)-.18*smoothstep(.12,.1,dm));}
 else if(k==28){float f_2=sin(al*42.+2.*sin(w.z*1.3));base=vec3(.30,.045,.06)*(.45+.4*f_2*f_2+.15*fbm(vec2(al*3.,w.z)));base=mix(base,vec3(.6,.45,.16),step(w.z,.2)*step(.15,w.z));gloss=.12;}
 else if(k==29){base=vec3(.025,.02,.02);}
 
 else if(k==31||k==53||k==59||k==61){base=vec3(.013,.014,.019);gloss=.45;sh=200.;rf=.6;   
  if(k==53){float t=clamp((w.z-ZS)/(RZ1-ZS),0.,1.);emit=COB*(1.1*pow(t,11.)+.012*t+.16*exp(-(w.z-ZS)*11.));vec2 g=vec2((w.y-eye.y*.12)/.15,(w.z-eye.z*.1)/.085),c=floor(g),q=fract(g);emit+=vec3(.06,.2,.8)*.42*step(.86,h(c+40.))*smoothstep(0.,.12,q.x)*smoothstep(.62,.5,q.x)*step(.3,q.y)*step(q.y,.72)*(1.-.55*step(abs(q.x-.3),.03))*smoothstep(1.36,1.5,w.z)*smoothstep(2.15,1.9,w.z);rf=0.;gloss=.03;base=vec3(.003,.004,.008);}
  if(k==59){vec2 g=abs(vec2(abs(w.x)-.54,w.z-1.28))-vec2(.44,.94);base*=.35+.65*smoothstep(.002,.008,abs(max(g.x,g.y)));}
  if(k==61){float g=min(min(abs(w.z-.33),abs(w.z-.64)),abs(fract(al/.62)-.5)*.62);base*=.2+.8*smoothstep(.002,.006,g);emit=COB*.05*smoothstep(.5,RZ0,w.z)*step(abs(N.z),.5);}}
 else if(k==33){base=vec3(.006,.007,.01);gloss=2.2;sh=320.;rf=1.7;bl=.03;}                 
 else if(k==34){float lv=us/15.,br=(.07+1.2*lv*lv+.2*lv)*1.75;bool mir=ut>1.5,top=mod(ut,2.)>.5;vec3 tn=mix(vec3(.3,.62,.47),vec3(.97,1.,.85),smoothstep(.15,.9,lv));   
  if(abs(n.z)>.5){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),rim=smoothstep(.12,0.,e),in2=.22*smoothstep(.035,0.,abs(e-.17)),sheen=pow(1.-abs(dot(V,N)),2.);
   emit=top?mix(tn,vec3(1.,.97,.84),.6)*br*(.62+.5*rim+in2+.5*sheen+.14*smoothstep(.3,.9,f.x+f.y-.4)):tn*br*(.1+.45*rim);}
  else{float bnd=sin(f.y*3.14159);bnd*=bnd;emit=mix(tn*vec3(.3,.66,.5),mix(tn,vec3(1.),.12),bnd)*br*(.16+.8*bnd)*(.75+.25*sin(f.x*3.14159));}
  if(mir)emit*=.55;base=vec3(0.);}
 else if(k==35){emit=vec3(1.,.66,.3)*(.7+1.4*f.y);base=vec3(0.);}                           
 else if(k==36){float vz=(w.z-RZ0)/(ZS-RZ0),glow=0.;for(int i=-1;i<2;i++){float c=floor(al/.43)+float(i),o=h(vec2(c,3.));vec2 q=vec2(al-(c+.5+(o-.5)*.7)*.43,(vz-.24-.1*h(vec2(c,8.)))*.34);float s=h(vec2(c,5.));glow+=(.1+s*s)*(.8*exp(-dot(q,q)*230.)+.75*exp(-dot(q,q)*38.));}   
  float body=mix(1.05,.22,smoothstep(.25,.95,vz))*(.55+.6*vn(vec2(al*1.4,2.)))+.5*smoothstep(.12,.0,vz);vec3 bl_=mix(vec3(.06,.17,1.)+MD.x*vec3(.04,-.07,0.),vec3(.34,.37,.6),smoothstep(.3,.9,vz)*.9);emit=bl_*body+vec3(.7,.8,1.)*glow;
  float ln=0.,sh_=1.;for(int i=0;i<3;i++){float s=i==0?.71:i==1?1.13:.53,q=al/s+float(i)*.37,c=floor(q),d=min(fract(q),1.-fract(q))*s;sh_*=.76+.5*h(vec2(c,float(i)+20.));ln+=smoothstep(.0035,.0012,d)*(i==1?1.:.45);}   
  emit=(emit*sh_+mix(vec3(.2,.3,.6),vec3(.45,.8,.75),.5)*ln*.38+vec3(.4,1.,.85)*.35*smoothstep(.965,.985,vz))*(1.+.06*MD.y);base=vec3(0.);}
 else if(k==37){float t=clamp((w.z-RZ0)/(RZ1-RZ0),0.,1.);emit=COB*(.2+.95*t*t)+vec3(.4,.56,1.)*.6*pow(t,9.)+vec3(.2,.35,1.)*.35*exp(-abs(w.z-1.12)*6.);base=vec3(0.);}   
 else if(k==38){base=vec3(.15,.16,.18)*(.85+.3*vn(vec2(al*3.,w.z*160.)));gloss=1.1;sh=50.;rf=.5;}   
 else if(k==39){emit=COB*1.5+vec3(.1,.16,.2);base=vec3(0.);}                                 
 else if(k==40){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float ch=abs(N.z)>.5?1.:.5+.5*smoothstep(0.,.012,abs(fract(w.z/.11)-.5)*.11);base=vec3(.018,.018,.022)*ch*(.8+.4*fbm(q*14.));gloss=.22*ch;sh=26.;}   
 else if(k==41||k==58){vec2 e=abs(fract(w.xy/1.2)-.5);float joint=smoothstep(.4975,.4995,max(e.x,e.y)),v=fbm(w.xy*1.3+7.);                
  base=(vec3(.04,.043,.052)*(.7+.6*v)+vec3(.05,.055,.06)*.5*smoothstep(.62,.66,fbm(w.xy*vec2(2.,7.)+v*3.)))*(1.-.6*joint);gloss=.22;sh=140.;if(k==58){rf=1.;bl=.1;}}
 else if(k==42){base=vec3(.03,.04,.09)*(.55+.9*vn(w.xy*120.));}                              
 else if(k==43){base=vec3(.014,.015,.019);{vec2 q=w.xy*vec2(1.15,2.6);q+=1.1*vec2(vn(w.xy*.8+tm*.03),vn(w.xy*.7+9.-tm*.025));float r=1.-abs(2.*vn(q)-1.),r2=1.-abs(2.*vn(q*1.7+5.)-1.);emit=vec3(.1,.2,.95)*(pow(r,14.)*.34+pow(r2,18.)*.16)*smoothstep(.42,.8,vn(w.xy*vec2(1.3,.9)+31.))*exp(-abs(w.x-1.9)*1.1)*smoothstep(R0A-1.5,R0A+1.,w.y)*smoothstep(R1B+1.5,R1B-1.,w.y);}   
  emit+=texture(dots,(w.xy-PO)/PS).rgb*3.5+COB*.085*exp(-max(WF-w.x,0.)*.5)*smoothstep(R0A-2.5,R0A+1.5,w.y)*smoothstep(R1B+2.5,R1B-1.5,w.y)*(.8+.4*fbm(w.xy*.9))+vec3(.7,.8,1.)*.2*HL.y*exp(-pow((w.x-HL.x-w.y*HL.z)/.5,2.))*smoothstep(6.,.6,w.y)*smoothstep(-.1,.5,w.y)*step(abs(w.x-HL.x*.15),3.2);}
 else if(k==47){vec2 g=vec2(al*11.,w.z*11.),gc=floor(g);float on=step(.74,h(gc))*smoothstep(.34,.1,length(fract(g)-.5-.3*(vec2(h(gc+3.),h(gc+7.))-.5)));   
  emit=vec3(.012,.018,.035)+mix(vec3(1.,.7,.36),vec3(.6,.76,1.),step(.6,h(gc+11.)))*on*.3+vec3(.8,.87,1.)*1.2*HL.y*exp(-pow((w.x-HL.x)/1.1,2.));base=vec3(0.);}
 else if(k==48){base=vec3(0.);gloss=1.;sh=300.;emit=harbour(normalize(w-eye),tm);}                                             
 else if(k==51){emit=vec3(.8,1.,.9)*(.25+.9*us/15.)*(ut>1.5?.45:1.);base=vec3(0.);}           
 else if(k==52){if(n.z>.5)emit=(vec3(.3,.46,1.)*.5*(.4+.8*vn(w.xy*vec2(9.,1.3)))+vec3(.7,.85,1.)*.55*pow(vn(w.xy*vec2(16.,5.)+3.),4.))*smoothstep(4.25,3.72,w.x);else emit=vec3(.72,1.,.9)*.95;base=vec3(0.);gloss=2.;sh=200.;}   
 else if(k==54){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),rim=smoothstep(.2,.03,e),br=.25+.75*us/15.;bool face=abs(n.x)>.5&&abs(w.x)>2.||abs(n.y)>.5&&w.y>17.;      
  vec3 tint=ut<.5?vec3(.66,.8,1.):mix(vec3(.2,.4,1.),vec3(.7,.85,1.),fract(br*7.3));
  float g=face?.07+.6*rim+.8*smoothstep(.78,.97,f.y)+.12*f.y:.8+.3*rim;if(ut<.5)g*=(n.z>.5?2.4:1.)*(.45+.55*smoothstep(1.4,2.3,w.z));
  emit=tint*br*g*(ut<.5?1.05:1.25);base=vec3(.01);gloss=1.;sh=120.;}
 else if(k==56){int pt=int(ut+.5),ty=int(us+.5);float nv=abs(dot(V,N)),sd=dot(normalize(vec3(N.xy,0.)+1e-5),normalize(vec3(V.y,-V.x,0.)+1e-5));   
  vec3 T=ty==0?vec3(.98,.47,.06):ty==1?vec3(1.,.66,.2):ty==2?vec3(.47,.03,.025):ty==3?vec3(.78,.26,.035):ty==4?vec3(.8,.88,.95):ty==5?vec3(.97,.31,.04):vec3(.16,.26,.05);
  float ver=smoothstep(.75,.35,abs(N.z)),s1=smoothstep(.075,.03,abs(sd+.56))*ver,s2=smoothstep(.04,.012,abs(sd-.7))*ver;
  if(pt<=1){float hh=f.y*.2,lit=(ty==2?.7:1.)*(2.8*exp(-hh/.014)+1.*exp(-hh/.06)+.24+.55*smoothstep(.3,.0,abs(sd-.38))*exp(-hh/.13));   
   emit=pow(T,vec3(.35+1.25*nv))*lit*(.3+.7*smoothstep(.04,.3,nv))+T*.45*smoothstep(.12,.0,abs(nv-.36))*exp(-hh/.2)+vec3(1.,.86,.6)*.9*smoothstep(.006,.001,abs(hh-.0065))*nv;
   emit+=vec3(1.,.97,.9)*(1.15*s1*smoothstep(.012,.03,hh)+.4*s2)+vec3(.2,.34,1.)*.16*pow(1.-nv,3.);emit+=vec3(1.,.97,.9)*2.*pow(max(dot(N,normalize(normalize(vec3(-.5,.35,.6))+V)),0.),260.);base=T*.03;gloss=0.;}
  else if(pt==2){float lx=f.x-.5,ly=f.y,sty=us,asp=1.35;vec3 pap=vec3(.93,.87,.72),ink=vec3(.2,.1,.06),sec=vec3(.55,.08,.05);float fw=fwidth(f.y),frame=1.;                       
   if(ty==1){pap=vec3(.95,.42,.1);ink=vec3(.22,.05,.02);sec=vec3(.98,.88,.66);}else if(ty==2){sec=vec3(.62,.12,.06);}else if(ty==3){pap=vec3(.9,.84,.7);ink=vec3(.3,.05,.06);}
   else if(ty==4){pap=vec3(.95,.92,.85);ink=vec3(.14,.12,.14);sec=vec3(.6,.06,.08);}else if(ty==5){pap=vec3(.05,.045,.05);ink=vec3(.85,.62,.26);sec=vec3(.85,.62,.26);}
   else if(ty==6){pap=vec3(.94,.82,.55);ink=vec3(.12,.07,.05);sec=vec3(.1,.07,.06);}else if(ty==7){pap=vec3(.9,.94,.97);ink=vec3(.06,.16,.45);sec=vec3(.1,.3,.8);frame=0.;}
   vec3 c=pap*(.94+.1*vn(f*vec2(160.,120.)));float ed=min(min(f.x,1.-f.x)*asp,min(ly,1.-ly));
   c=mix(c,ink,frame*.85*(smoothstep(.012,.006,abs(ed-.045))+.7*smoothstep(.007,.003,abs(ed-.068))));
   if(ty==1)c=mix(c,sec,smoothstep(.01,.0,abs(ly-.5)-.17));if(ty==2||ty==6)c=mix(c,sec,smoothstep(.01,.0,abs(ly-(ty==2?.5:.56))-.12)*step(.07,ed));
   if(ty==4){vec2 q=vec2(lx*asp,ly-.76);float a=atan(q.y,q.x),r=length(q);c=mix(c,sec,smoothstep(.1,.094,r+.006*sin(a*18.)));c=mix(c,pap,smoothstep(.062,.056,abs(r-.0)-.0)*step(.35,fract(a*.955+.2))*step(.025,r));}
   else if(ty==7){vec2 q=vec2(lx*asp,ly-.66);float r=length(q);c=mix(c,sec,smoothstep(.17,.163,r)*(.35+.65*step(0.,sin(q.y*85.+3.*sin(q.x*14.)))));}
   else{vec2 q=vec2(abs(lx)*asp,ly-.8);float cr=step(q.y,.075)*step(-.085+.9*q.x*q.x*8.,q.y)*step(q.x,.07);c=mix(c,ty==2?sec:ink,cr*(.55+.45*step(.5,fract((q.x+q.y)*26.))));}   
   for(int i=0;i<5;i++){float fi=float(i),y0=i==0?(ty==6?.56:ty==7?.36:.5):.33-.055*fi,sz=i==0?.12:.024,w=i==0?.36:(.34-.07*h(vec2(fi,us)));if(ty==7&&i>0&&i<3)continue;                   
    vec2 q=vec2(lx/(sz*.62)*asp,(ly-y0)/sz+.5);float id=floor(q.x);if(q.y<0.||q.y>1.||abs((id+.5)*sz*.62/asp)>w)continue;float r1=h(vec2(id,us*7.+fi)),r2=h(vec2(id,us*3.+fi+9.));vec2 g=vec2(fract(q.x),q.y);if(r1>.9)continue;
    float on=step(abs(g.x-.2),.09)+step(abs(g.x-.68),.07)*step(.5,r2)+(step(.88,g.y)*step(.35,r1)+step(g.y,.12)*step(r2,.6)+step(abs(g.y-.5),.06)*step(.3,fract(r1*7.)))*step(.11,g.x)*step(g.x,.75);
    vec3 ic=i==0&&(ty==2||ty==6)?pap:ink;c=mix(c,ic,mix(i==0?.45:.28,clamp(on,0.,1.)*(i==0?.95:.75),smoothstep(sz*.3,sz*.12,fw)));}
   float lit=.2+.8*pow(nv,.8);c*=c*.25+.75;base=c*.07;emit=c*vec3(1.04,1.,.92)*(.95*lit+.3*lit*smoothstep(.7,.0,ly))*(.93+.07*sd)+vec3(.12,.2,.5)*c*.12*pow(1.-nv,2.);gloss=.08;sh=20.;if(ty==5)emit+=ink*.6*smoothstep(.4,.9,c.r)*s1;}
  else if(pt==3){vec3 c=ty==0?vec3(.62,.03,.03):ty==1?vec3(.95,.62,.2):ty==2?vec3(.07,.065,.075):ty==3?vec3(.85,.17,.05):vec3(.7,.75,.82);                                
   float rd=step(.5,fract(f.y*9.))*step(f.y,.2);base=c*.35;emit=c*(.07+.42*nv*nv)*(1.-.35*rd)+mix(c,vec3(1.),.3)*(.9*s1+.35*s2)+c*.25*smoothstep(.06,.0,abs(sd-.15))*ver;gloss=.15;sh=70.;}
  else if(pt==4){vec3 c=ty==0?vec3(.52,.33,.17):vec3(.11,.065,.04);c*=.75+.5*fbm(vec2(f.x*9.,w.z*260.));base=c*.7;emit=c*(.16+.35*nv)+vec3(1.,.95,.85)*.35*s1;gloss=.35;sh=40.;}                     
  else if(pt==5){emit=pow(T,vec3(.7+1.6*nv))*(.1+.28*smoothstep(.5,.0,f.y))+T*.55*smoothstep(.16,.0,abs(nv-.3))*(1.-.5*f.y)+vec3(1.,.97,.9)*(1.1*s1+.4*s2)+vec3(.2,.34,1.)*.14*pow(1.-nv,3.);base=T*.02;gloss=.06;sh=260.;}   
  else if(pt==6){emit=T*(.3+.9*smoothstep(.8,1.,f.y));base=vec3(0.);gloss=1.;sh=200.;}
  else if(pt==8){vec3 R=reflect(-V,N);float st=vn(vec2(sd*3.+1.7,w.z*2.));if(ty==2){emit=mix(vec3(.05,.07,.12),vec3(.95,.97,1.)*.75,pow(nv,5.))+COB*.25*(1.-nv);base=vec3(.05);gloss=.3;sh=60.;}else{emit=vec3(.035,.045,.065)+env(w,R,.05)*.8+vec3(.75,1.,.88)*.28*smoothstep(-.1,-.75,R.z)*(.4+.9*st)+COB*.3*smoothstep(.15,.8,R.x)                 
    +vec3(1.,.97,.92)*(1.35*s1+.8*s2+.22*smoothstep(.22,.0,abs(sd-.2))*ver)+vec3(.85,.9,1.)*.35*smoothstep(.6,.95,abs(N.z))*pow(vn(w.xy*9.+N.xy*3.),2.);emit*=.55+.45*smoothstep(.0,.35,nv);base=vec3(.05);gloss=1.1;sh=160.;}if(ty==1){float r=f.y*4.,q=abs(fract(r)-.5),hn=max(4.,floor(r)*6.+6.),ho=smoothstep(.3,.22,length(vec2((fract(f.x*hn)-.5)*r*6.28/hn,q)))*step(.6,r)*step(r,3.3);emit=mix(emit*.7+vec3(.1,.11,.13),vec3(.004,.006,.015),ho);gloss=.3*(1.-ho);base*=1.-ho;}}
  else if(pt==9){vec3 c=ty==0?vec3(.95,.74,.06):vec3(.2,.45,.04);c*=.85+.3*vn(w.xy*420.+w.z*300.);base=c*.8;emit=c*(.12+.34*nv)+vec3(1.,.98,.9)*.35*pow(max(dot(N,normalize(normalize(vec3(-.4,.3,.8))+V)),0.),40.);gloss=.08;sh=45.;}                          
  else if(pt==11){vec3 c=ty==0?vec3(1.,.84,.24):vec3(.6,.82,.22),pith=ty==0?vec3(.98,.94,.74):vec3(.86,.94,.66);float a=abs(fract(f.x*9.)-.5),r=f.y,sg=smoothstep(.44,.49,a+.02/(r+.05)*.5);                              
   c*=.8+.35*vn(vec2(f.x*90.,r*7.));c=mix(c,pith,max(sg,max(smoothstep(.8,.86,r),smoothstep(.13,.07,r))));c=mix(c,ty==0?vec3(.95,.7,.05):vec3(.2,.45,.04),smoothstep(.93,.96,r));base=c*.45;emit=c*.42;gloss=.1;sh=60.;}
  else if(pt==12){vec3 c=vec3(.84,.85,.88)*(.97+.05*vn(w.xy*300.));if(abs(n.z)>.5&&ty==1){c*=1.-.25*smoothstep(.008,.0,abs(f.x-.5))-.16*smoothstep(.008,.0,abs(f.y-.5));c=mix(c,vec3(.1,.2,.6),.8*smoothstep(.004,.001,abs(max(abs(f.x-.5),abs(f.y-.5))-.44)));}else if(abs(n.z)<.5)c*=.55+.45*f.y;base=c*.14;emit=c*.55;}   
  else if(pt==13){base=vec3(.008);emit=vec3(.006,.008,.014)+vec3(.9,.95,1.)*.25*s1;gloss=.02;sh=40.;}
  else{vec3 c=ty==0?vec3(.55,.02,.03):vec3(.42,.46,.08);base=c*.6;emit=c*(.12+.3*nv)+vec3(1.)*.9*pow(max(dot(N,normalize(vec3(-.4,.3,.8)+V)),0.),60.);gloss=1.;sh=120.;}}   
 else if(k==64){base=vec3(.012,.013,.016);gloss=.3;sh=40.;}                                       
 else if(k==62){emit=vec3(.6,1.,.82)*.5;base=vec3(0.);}                                      
 else if(k==63){emit=COB*(.25+.95*smoothstep(CF,SF,w.x))+vec3(.2,.3,.5)*.3*smoothstep(SF-.1,SF,w.x);base=vec3(0.);gloss=1.;sh=80.;}   
 else if(k==65){const vec3 A_=vec3(.84,.5,.2),B_=vec3(-.36,.44,.83);vec2 q=vec2(dot(w,A_),dot(w,B_));float e=.0035,p0=vn(q*210.),c0=fbm(q*vec2(7.,9.)+3.);vec2 g=vec2(vn((q+vec2(e,0.))*210.)-p0,vn((q+vec2(0.,e))*210.)-p0)*.09+vec2(fbm((q+vec2(.02,0.))*vec2(7.,9.)+3.)-c0,fbm((q+vec2(0.,.02))*vec2(7.,9.)+3.)-c0)*.3;
  N=normalize(N+A_*g.x+B_*g.y);float nv=max(dot(V,N),0.);base=vec3(.014,.0145,.018)*(.8+.4*p0);gloss=.85;sh=22.;emit=COB*.028*pow(1.-nv,3.);   
  if(us>.5){base*=1.8;gloss=1.6;sh=60.;}}
 else if(k==66){if(us<.5){vec2 g=f*vec2(36.,14.),c=floor(g),q=abs(fract(g)-.5);float lv=(.12+.88*pow(vn(vec2(c.x*.41+3.,tm*1.9)),1.6))*(.55+.45*MD.y),y=(c.y+.5)/14.,dot_=smoothstep(.4,.26,max(q.x,q.y));   
   emit=(y<lv?mix(COB*1.5,vec3(.7,.86,1.)*1.7,smoothstep(lv-.22,lv,y)):COB*.035)*dot_;}
  else emit=vec3(.2,.34,.9)*(.25+.75*step(abs(f.y-.5),.06+.36*vn(vec2(f.x*22.-tm*1.4,3.))*step(.04,f.x)*step(f.x,.96)));base=vec3(0.);}
 else if(k==67){emit=harbour(normalize(w-eye),tm);base=vec3(0.);gloss=1.;sh=200.;rf=.35;bl=.05;}   
 else if(k==70){vec2 q=vec2(w.y-eye.y*.5,w.z-(eye.z-1.5)*.5);base=vec3(0.);emit=vec3(.002,.004,.012);   
  emit+=vec3(.2,.42,.9)*.35*smoothstep(.006,.0,abs(q.y-1.66))+vec3(.85,.92,1.)*.8*pow(vn(vec2(q.x*70.,q.y*55.)),9.)*smoothstep(1.66,1.67,q.y)*smoothstep(1.77,1.68,q.y)+vec3(1.,.45,.12)*.32*step(.9,h(vec2(floor(q.x*95.),2.)))*step(.2,fract(q.x*95.))*step(fract(q.x*95.),.75)*smoothstep(1.66,1.67,q.y)*smoothstep(1.75,1.74,q.y);
  vec2 g=vec2(q.x/.11,q.y/.07),c=floor(g);g=fract(g);emit+=vec3(.14,.36,1.)*.5*step(.87,h(c+7.))*step(.2,g.x)*step(g.x,.75)*step(.3,g.y)*step(g.y,.7)*smoothstep(1.76,1.8,q.y);}
 else if(k==71){float v=(w.x-WF)/(4.4-WF),cl=.55+.75*vn(vec2(w.y*1.5,v*2.2))*(.6+.6*vn(vec2(w.y*6.,v*3.+4.)));base=vec3(0.);emit=COB*(.75+.4*cl)*smoothstep(-.1,.25,v)+vec3(.62,.75,1.)*1.5*exp(-pow((v-.5)/.2,2.))*cl;}   
 
 else if(k==68){float t=uv.y-1.,nv=abs(dot(normalize(V.xy+1e-4),normalize(n.xy)));base=vec3(0.);emit=vec3(1.,.8,.55)*.05*smoothstep(.3,1.6,length(eye-w))*(uv.x-1.)*pow(nv,2.5)*pow(1.-t,1.7)*smoothstep(0.,.04,t)*(.7+.5*vn(w.xz*3.+tm*.12));}   
 else if(k==32){float nv=max(dot(V,N),0.),F=.03+.97*pow(1.-nv,5.);base=vec3(0.);sh=500.;                                              
  if(ut<.5){gloss=.05;emit=env(w,reflect(-V,N),.05)*F*.45;alpha=.96-.4*F;}else if(ut<1.5){gloss=0.;emit=env(w,reflect(-V,N),.03)*(.012+F*.5)*.5;alpha=.72;}else{gloss=.5;alpha=.95;}}
 else if(k==49){float r=length(f-.5)*2.;emit=vec3(.7,1.,.86)*(.5*smoothstep(.07,0.,abs(r-.82))+.1*smoothstep(1.,.2,r))*(.6+.4*sin(tm*2.6));base=vec3(0.);if(abs(us-MD.z)>.5||r>1.)emit=vec3(0.);}   
 else if(k==55){int pt=int(ut+.5);float nv=abs(dot(V,N)),o=h(vec2(us,5.)),o2=h(vec2(us,8.)),bk=dot(V,normalize(n))<0.?.4:1.,sd=dot(normalize(vec3(N.xy,0.)+1e-5),normalize(vec3(V.y,-V.x,0.)+1e-5));vec3 W=vec3(1.,.985,.97);   
  base=vec3(0.);gloss=.05*bk;sh=260.;float ed=smoothstep(.4,.14,nv),gl1=pow(max(dot(N,normalize(normalize(vec3(-.45,.25,.85))+V)),0.),140.),gl2=pow(max(dot(N,normalize(normalize(vec3(-.5,-.5,.5))+V)),0.),220.);
  float a1=smoothstep(.1,.05,abs(sd+.5+.18*(o-.5))),a2=smoothstep(.035,.01,abs(sd-.66+.14*(o2-.5)));
  if(pt==0){float bw=step(.62,f.y);emit=W*(.7*ed+1.1*smoothstep(.965,.99,f.y)+.7*smoothstep(.04,0.,f.y)+.5*a1*bw*smoothstep(.97,.85,f.y)+.35*smoothstep(.8,1.,nv)*(1.-bw)*step(.05,f.y))*bk+W*2.5*(gl1+gl2)*bk;alpha=1.-.25*ed;}       
  else if(pt==1){float an=f.x*6.2832;emit=W*(.07+1.15*smoothstep(.88,.97,f.y)*(.3+.7*pow(.5+.5*sin(an*2.+o*6.),2.))+1.1*exp(-f.y*f.y*16.)+.3*pow(vn(vec2(f.x*13.,o*9.)),3.));alpha=.85;}                    
  else if(pt==2){emit=W*(1.15*smoothstep(.72,.95,nv)+.8*ed)*(.4+.9*exp(-f.y*5.)+.6*smoothstep(.7,1.,f.y))*bk;alpha=.8;}                                                                                   
  else if(pt==3){float hi=smoothstep(.1,.28,f.y)*smoothstep(.97,.82,f.y);                                                                                                                             
   emit=W*(1.05*ed*(.55+.45*f.y)+1.25*a1*hi*(.6+.4*smoothstep(.45,.6,abs(f.y-.35)))+.6*a2*hi+1.35*smoothstep(.972,.985,f.y)*(.55+.45*abs(sd))+.75*smoothstep(.2,.0,f.y)*(.4+.6*nv)+.4*smoothstep(.16,.04,abs(sd-.12-.2*o))*smoothstep(.5,.12,f.y)+.026)*bk+W*3.*(gl1+gl2)*bk;
   emit+=W*.16*smoothstep(.12,.0,abs(nv-.5))*hi*bk;alpha=1.-.3*smoothstep(.75,.35,nv)*bk;}
  else if(pt==4||pt==5){int ty=int(us+.5);vec3 T=ty==0?vec3(.95,.45,.07):ty==1?vec3(.42,.02,.04):ty==2?vec3(.95,.2,.2):ty==3?vec3(.8,.88,.86):ty==4?vec3(.75,.85,.8):ty==5?vec3(.98,.82,.42):vec3(.95,.62,.14);   
   float d=ty==1?1.:ty==3||ty==4?.16:ty==0||ty==6?.85:.6;if(pt==4){emit=T*d*(.16+.5*smoothstep(.45,.0,f.y)+.3*ed)*bk;alpha=ty==1?.35:1.-.35*d;if(ty==5||ty==6){vec2 q=vec2(f.x*70.,f.y*34.);q.y-=tm*(1.5+h(vec2(floor(q.x),2.)));emit+=T*.8*step(.88,h(floor(q)))*step(.05,f.y)*step(abs(N.z),.6)*smoothstep(.32,.1,length(fract(q)-.5))*bk;}if(ty==6){float fo=smoothstep(.87,.885,f.y+.01*vn(vec2(f.x*30.,1.)));emit=mix(emit*1.6,vec3(.95,.9,.8)*(.25+.5*nv)*bk,fo);alpha=mix(alpha,.1,fo);}}
   else{emit=T*d*(.25+1.1*smoothstep(.82,.98,f.y))+W*.35*smoothstep(.93,.99,f.y);if(ty==6)emit=vec3(.95,.9,.78)*.6;alpha=1.-.6*d;}}
  else if(pt==6){float r=f.y;vec3 T=us<.5?vec3(.8,.84,.9):us<1.5?vec3(1.,.5,.1):vec3(.8,.06,.03);emit=T*(1.1*exp(-r*r*9.)+.9*pow(vn(vec2(f.x*11.,3.+o)),4.)*exp(-r*2.6))*smoothstep(1.,.5,r)*(us>1.5?.6:1.);base=vec3(0.);gloss=0.;}                     
  else if(pt==7){emit=W*(.85*ed+1.2*a1*smoothstep(.7,.3,abs(N.z))+.5*a2+.35*smoothstep(.06,.0,f.y)+.015)*bk+vec3(.6,.75,1.)*.3*exp(-f.y*9.)*bk+W*2.*gl1*bk;alpha=1.-.35*smoothstep(.8,.3,nv)*bk;}                           
  else{vec2 q=abs(f-.5);float e=max(q.x,q.y);emit=W*(.05+.55*smoothstep(.36,.5,e)+.35*pow(vn(f*5.+us),3.))*bk+W*1.5*gl1;alpha=.82;}}                                                                  

 if(rf>0.){float nv=max(dot(V,N),0.);emit+=env(w,reflect(-V,Nr),bl)*(.04+.96*pow(1.-nv,5.))*rf*REFL_K;}
}
void fragment(){
 vec3 cp=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;vec3 eye=vec3(cp.x,-cp.z,cp.y);
 vec3 w=v_w;vec3 V=normalize(eye-w);vec3 N=normalize(v_n);if(dot(V,N)<0.)N=-N;
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,alpha=1.,rf=0.,bl=.06;
 surface(w,v_n,UV,v_k,TIME,eye,V,N,base,emit,gloss,sh,alpha,rf,bl);
 ALBEDO=lin(clamp(base,0.,1.));
 // the pinlight pools (the page's light map from above) and its faint blue lift away from the bar, as light the surface gives back
 float lift=1.+2.6*max(smoothstep(1.2,-1.6,w.x),smoothstep(15.,18.,w.y));
 vec3 lit=texture(pool,(w.xy-PO)/PS).rgb*1.5*max(N.z*.85+.15,0.)*POOL_K+vec3(.010,.014,.030)*lift*AMB_K;
 EMISSION=lin(1.-exp(-(emit+base*lit)*1.5))*EMIT_K;
 vec3 ng=vec3(N.x,N.z,-N.y);NORMAL=normalize((VIEW_MATRIX*place_m*vec4(ng,0.)).xyz);
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-min(gloss,1.)),.04,1.):.9;
 if(v_k==41)ROUGHNESS=FLOOR_R;
 SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.15;
}
