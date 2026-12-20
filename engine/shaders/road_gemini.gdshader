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
varying vec3 vw;varying vec2 vv;varying vec3 vco;varying flat int vk;varying float vx;varying vec3 vlt;varying vec3 vnn;varying flat float vx2;
uniform vec4 air = vec4(.07,.08,.12,300.);
uniform vec4 car;
uniform vec4 bike = vec4(0.,-1e4,0.,0.);
uniform float brake;
uniform float time;
uniform sampler2D t_road : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_bark : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_signs : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_mirror : hint_default_black;
uniform vec3 carP = vec3(0.,0.,-1e5);
uniform vec3 carD = vec3(0.,1.,0.);
uniform vec4 view = vec4(0.);
uniform float plane = -999.;
uniform float rider;






float sq(float a){return a*a;}


vec3 haze(vec3 d,vec3 airk){
 vec2 f=d.xy/(length(d.xy)+1e-4);
 vec3 c=mix(vec3(.075,.092,.138),vec3(.175,.118,.082),airk.x);
 c=mix(c,vec3(.10,.142,.205),airk.y);
 c+=vec3(.12,.062,.024)*exp((dot(f,vec2(.638,-.770))-1.)*3.2)*(1.-.4*airk.y); 
 c+=vec3(.16,.066,.02)*airk.z*exp((dot(f,vec2(-.8,-.6))-1.)*5.);          
 return c*(1.-.55*smoothstep(0.,.5,d.z));}
float halfW(float s){float w=5.1;w+=1.2*smoothstep(470.,545.,s);w+=-1.2*smoothstep(1165.,1192.,s);w+=-0.5*smoothstep(1322.,1342.,s);w+=0.5*smoothstep(1506.,1534.,s);w+=0.3*smoothstep(2268.,2300.,s);w+=0.3*smoothstep(2790.,2830.,s);w+=-0.3*smoothstep(3190.,3215.,s);w+=-0.55*smoothstep(3418.,3440.,s);w+=0.55*smoothstep(3488.,3512.,s);return w;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

float lines(float x,float p,float r){float f=fwidth(x),d=abs(fract(x/p+.5)-.5)*p;return mix(1.-smoothstep(r-f*.5,r+f*.75+.0005,d),min(1.,2.*r/p),smoothstep(p*.35,p*.9,f));}
float noise(vec2 p){return texture(t_road,p).r;}

void lamps(vec3 p,vec3 N,vec3 V,vec3 R,float wet,out vec3 dif,out vec3 spc,vec3 lt){dif=lt;spc=vec3(0.);}
float brickT(vec2 m,out float id){
 float row=floor(m.y/.092);float x=m.x+mod(row,2.)*.13;vec2 c=vec2(floor(x/.26),row);id=h21(c);
 float j=max(lines(m.y,.092,.007),lines(x,.26,.006));return j;
}

void vertex(){v_true=((MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vv=UV;vco=CUSTOM0.rgb;vx=CUSTOM0.a;vlt=CUSTOM1.rgb;vx2=CUSTOM1.a;vk=int(UV2.x+.5);vnn=vec3(NORMAL.x,-NORMAL.z,NORMAL.y);}
void webmain(vec3 w,vec2 v,vec3 co,int k,vec3 eye,vec4 fragc,vec3 nn,vec3 lt,vec3 airk,inout vec3 OUTC){

 if(plane>-900.&&w.z<plane+.03)discard;
 vec3 toE=eye-w;float d=length(toE);vec3 V=toE/d;
 vec3 N=normalize(nn);if(dot(V,N)<0.)N=-N;
 vec3 alb=co,em=vec3(0.);float wet=0.,shine=0.,ao=1.;bool isRoad=false;vec3 refl=vec3(0.);
 vec2 px=fragc.xy*view.xy;
 if(k==1){
  isRoad=true;
  float x=v.x,y=v.y,ax=abs(x),H=halfW(y),face=H+1.02;
  float u=noise(v*.134),g=noise(v*.79),b=noise(vec2(x*.852,y*.064)),big=noise(vec2(x*.031+.3,y*.017));
  float fw=max(fwidth(x),fwidth(y));
  float cob=max(1.-smoothstep(206.,207.,y),smoothstep(3812.,3813.,y));
  float conc=smoothstep(548.,548.6,y)*(1.-smoothstep(1184.,1184.6,y));
  float deck=step(3444.,y)*step(y,3484.);
  float dry=smoothstep(1992.,2002.,y)*(1.-smoothstep(2232.,2242.,y));
  float pud=max(0.,(u*.78+g*.22-.53)*3.);
  
  float pool=smoothstep(.56,.70,big*.62+noise(v*vec2(.083,.047))*.42+.07*smoothstep(H-.6,H+.8,ax)+.05*cob);
  pool*=1.-.93*dry;pool*=1.-deck;
  vec3 asphalt=vec3(.125,.137,.158)*(.72+.5*u)*(.8+.3*b);
  
  vec2 pc=vec2(floor((x+9.)/3.1),floor(y/7.3));float ph=h21(pc+3.7);vec2 pf=vec2(fract((x+9.)/3.1)*3.1,fract(y/7.3)*7.3);
  float ins=step(.8,ph)*step(.25,pf.x)*step(pf.x,2.6)*step(.5,pf.y)*step(pf.y,3.+3.6*fract(ph*31.));
  float edge=min(min(pf.x-.25,2.6-pf.x),min(pf.y-.5,3.+3.6*fract(ph*31.)-pf.y));
  asphalt*=1.-.34*ins;asphalt*=1.-.55*ins*(1.-smoothstep(.04,.09+fw,edge));
  float crack=smoothstep(.0,.018+fw*.5,abs(noise(v*.061+.17)-.5));asphalt*=.72+.28*crack;
  
  float cr=floor(y/.17),cx=x+mod(cr,2.)*.12;vec2 ci=vec2(floor(cx/.24),cr);float ch=h21(ci);
  float cj=max(lines(y,.17,.012),lines(cx,.24,.012));
  vec3 sett=mix(vec3(.128,.12,.118),vec3(.19,.176,.168),ch)*(.7+.5*u)*(1.-.62*cj);
  vec3 slab=vec3(.205,.205,.2)*(.68+.42*u)*(.82+.24*b);
  slab*=1.-.5*max(lines(y,6.,.016),lines(x-1.85,3.7,.014));slab*=1.-.28*exp(-sq((abs(ax-3.7)-.9)/.5));
  vec3 grate=vec3(.2,.215,.235)*(1.-.75*max(0.,1.-lines(x,.11,.012)-lines(y,.36,.018)));grate*=.75+.4*u;
  alb=mix(mix(asphalt,sett,cob),slab,conc);
  
  float tarP=cob*step(.86,h21(vec2(floor((x+9.)/2.6),floor(y/5.1))+9.1));alb=mix(alb,asphalt*.8,tarP);
  alb=mix(alb,grate,deck);
  alb*=1.-.3*exp(-sq((abs(ax-2.6)-.86)/.36))*(1.-cob);
  
  float tram=max(step(3745.,y),1.-step(236.,y))*(1.-tarP*.0);
  float tr1=abs(abs(ax-2.5)-.72),railm=0.;
  float bed=1.-smoothstep(1.16,1.18+fw,abs(ax-2.5));
  alb=mix(alb,mix(alb,vec3(.15,.15,.152)*(.7+.5*u),.6)*(1.-.4*lines(y,2.2,.012)),bed*tram*cob);
  float rl=1.-smoothstep(.034,.04+fw,tr1),gr=1.-smoothstep(.06,.07+fw,abs(tr1-.075));
  alb*=1.-.8*gr*tram;alb=mix(alb,vec3(.34,.33,.32),rl*tram);railm=rl*tram;
  
  for(int i=0;i<2;i++){float yc=y-(i==0?1300.:1862.);float bd=1.-smoothstep(3.75,3.78+fw,abs(yc));
   float ty=abs(abs(abs(yc)-2.1)-.72);
   alb=mix(alb,vec3(.085,.083,.08)*(.7+.6*g)*(1.-.5*lines(x,1.8,.02))*(1.-.2*lines(yc,.16,.03)),bd);
   float q=1.-smoothstep(.036,.044+fw,ty);alb=mix(alb,vec3(.4,.39,.37),q*bd);alb*=1.-.75*bd*(1.-smoothstep(.05,.07+fw,abs(ty-.085)));railm=max(railm,q*bd);pool*=1.-.8*bd;}
  
  float wear=smoothstep(.30,.52,u*.6+b*.4)*.8+.14,pnt=0.,yel=0.;
  float crossv=0.;for(int i=0;i<2;i++){float yc=abs(y-(i==0?1300.:1862.));crossv=max(crossv,1.-step(6.5,yc));pnt=max(pnt,(1.-smoothstep(.22,.25+fw,abs(yc-7.4))));}
  float ln=1.-smoothstep(.055-fw*.3,.06+fw,abs(ax-(H+.46)));
  float dash=step(mod(y,12.),4.);float wide=smoothstep(5.8,6.2,H);
  yel=(1.-smoothstep(.052-fw*.3,.06+fw,abs(ax-.13)))*(1.-cob)*(1.-crossv);
  pnt=max(pnt,max(ln*(1.-cob),(1.-smoothstep(.05,.06+fw,abs(ax-3.55)))*dash*wide)*(1.-crossv));
  alb=mix(alb,vec3(.62,.63,.6),pnt*wear);alb=mix(alb,vec3(.66,.43,.07),yel*wear);
  
  float fl=step(abs(y-1.5),1.5)+step(4030.5,y)*0.;alb=mix(alb,mix(vec3(.04),vec3(.5),step(1.,mod(floor(x/.5)+floor(y/.5),2.))),fl*wear*.8);
  float gut=smoothstep(face-.5,face-.05,ax);alb*=1.-.45*gut;
  wet=clamp(.30+pud*.55+.15*gut,0.,1.)*(1.-.72*dry);wet=mix(wet,1.,pool);alb*=1.-.35*pool;wet=mix(wet,.55,railm);
  ao=1.-.45*smoothstep(face-.9,face,ax);
  
  float dy=mod(y-car.y+6048.,4032.)-2016.;
  vec2 D=vec2(x-car.x,dy);D.x-=car.z*D.y;
  
  float cone=smoothstep(1.6,3.3,D.y)*(1.-smoothstep(9.,40.,D.y))*exp(-sq(D.x/(1.95+.17*D.y)));
  em+=mix(vec3(1.,.929,.736),vec3(.86,.93,1.),rider)*cone*1.*(.11+.27*u+.2*wet)*(.55+2.4*dot(alb,vec3(.6)));
  if(rider>.5){em+=vec3(1.,.05,.025)*exp(-sq(D.x*3.)-sq((D.y+1.5)/2.3))*(.4+brake*.5)*(.3+.7*wet);ao*=1.-.90*exp(-sq(D.x/.49)-sq(D.y/1.43));}
  else{em+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.28+brake*.56)*(.3+.7*wet);ao*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));}
  float rip=(1.-pool)*.055+.004;vec2 nz=vec2(noise(w.xy*.53+.1)-.5,noise(w.xy*.47+.6)-.5);nz+=(vec2(ch,fract(ch*7.))-.5)*.9*cob*(1.-pool)*(1.-smoothstep(.02,.1,fw));
  N=normalize(vec3(nz*rip*2.2,1.));
  float fr=.06+.94*pow(1.-max(0.,V.z),4.);
  if(view.z>.5){
   vec2 of=vec2(nz.x*.05,nz.y*.10)*(1.-.8*pool)*clamp(14./d,.15,1.);float lod=mix(4.2,.6,pool);vec3 s=vec3(0.);float tw=0.;
   for(int i=0;i<6;i++){float t=(float(i)-2.5)*mix(.030,.004,pool);float ww=1.-abs(t)*9.;s+=textureLod(t_mirror,px+of+vec2(0.,t),lod).rgb*ww;tw+=ww;}
   refl=s/tw*fr*mix(.55*wet,1.15,pool);
  }
 }else if(k==2){
  float u=noise(w.xy*.061),g=noise(w.xy*.37),f=noise(w.xy*1.3);
  alb=co*(.45+.7*u)*(.7+.35*g)*(.85+.2*f);alb*=1.-.35*lines(w.x,7.5,.02)*step(.35,u)-.2*lines(w.y,7.5,.02);
  wet=.25+.75*smoothstep(.5,.62,u);alb*=1.-.4*wet;N=normalize(vec3((g-.5)*.05,(f-.5)*.05,1.));
 }else if(k==3){
  float id,j=brickT(v,id);float soot=noise(vec2(v.x*.06,v.y*.11+.3)),st=texture(t_bark,vec2(v.x*.05,v.y*.018)).r,g=noise(v*.9);
  float far=smoothstep(14.,50.,d);
  alb=co*mix(.72+.62*id,1.,far*.8)*(.55+.75*soot)*(.8+.3*g)*(.72+.42*st);
  alb=mix(alb,vec3(.15,.145,.14)*(.6+.6*soot),j*.6);
  alb=mix(alb,vec3(.34,.33,.31),smoothstep(.62,.75,noise(v*.11+.5))*.10);
  shine=.10;
 }else if(k==4){
  float a=noise(v*.21),st=texture(t_bark,vec2(v.x*.11,v.y*.03)).r,g=noise(v*1.1);
  alb=co*(.5+.55*a)*(.62+.52*st)*(.85+.22*g)*(1.-.35*max(lines(v.y,1.22,.01),lines(v.x,2.44,.01)));
  float ho=length(fract(v/vec2(1.22,.61))-.5)*.0;alb*=1.-ho;shine=.08;
 }else if(k==5){
  float f=fwidth(v.x),s=sin(v.x*31.4159);float fade=1.-smoothstep(.03,.14,f);
  vec3 T=normalize(cross(abs(N.z)>.7?vec3(1.,0.,0.):vec3(0.,0.,1.),N));
  N=normalize(N+T*cos(v.x*31.4159)*.75*fade);
  float r=texture(t_bark,vec2(v.x*.07,v.y*.03+.2)).r,g=noise(v*.17);
  alb=co*(.6+.5*g)*(1.-.18*(s*.5+.5)*fade);float rust=smoothstep(.52,.8,r*.6+g*.45);alb=mix(alb,vec3(.13,.055,.025)*(.6+.8*g),rust*.6);
  alb*=1.-.4*lines(v.y,2.7,.012);shine=.22;
 }else if(k==6||k==14){
  vec4 q=texture(t_signs,v);if(q.a<.35)discard;vec3 c=q.rgb*q.rgb/max(q.a,.5);
  if(k==14){em=c*co*3.2;alb=c*.2;}else{alb=c*co*(.75+.35*noise(w.xy*.3+w.z*.2));shine=.12;}
 }else if(k==7){em=co*4.;alb=vec3(.05);
 }else if(k==8){
  float a=noise(vec2(w.x+w.y,w.z)*.31),st=texture(t_bark,vec2((w.x+w.y)*.16,w.z*.05)).r;alb=co*(.68+.4*a)*(.74+.36*st);shine=.3;
 }else if(k==9){
  
  vec2 u=v,fp=fract(u);vec2 id=floor(u),bay=floor(u/vec2(6.,64.));float n=h21(id+.5),m=h21(bay+co.rg*41.);
  float mull=max(lines(u.x,1.,.07),lines(u.y,1.,.06)),big=max(lines(u.x,3.,.10),0.);
  float on=step(1.-co.b,m);float dirt=noise(u*.31)*.7+noise(u*1.7)*.3;
  vec3 lampc=mix(vec3(1.,.62,.26),vec3(.62,.86,1.),step(.62,fract(m*9.7)));
  vec3 gl=vec3(.018,.022,.028)*(.6+n);gl*=step(.07,n);
  em=on*lampc*(.18+.62*smoothstep(0.,6.,mod(u.y,8.))*dirt)*(.45+.55*fract(m*5.3))*step(.06,n)*(1.-mull)*(1.-big)*(.7+.5*n);
  alb=mix(gl,vec3(.05,.055,.06),max(mull,big));shine=.75*(1.-mull)*step(.07,n);N=normalize(N+(vec3(n,fract(n*7.),fract(n*13.))-.5)*.05);
 }else if(k==10){
  vec2 u=fract(v),id=floor(v);float n=h21(id*.73+1.1),pane=step(.16,u.x)*step(u.x,.86)*step(.2,u.y)*step(u.y,.74);
  float lv=step(.82,h21(vec2(id.y,floor(v.x/11.)))),on=max(step(.8,n),lv*step(.25,n)),sh=1.-smoothstep(.25,1.1,fwidth(v.x)+fwidth(v.y));
  em=mix(vec3(.11,.082,.05)*(.4+lv),on*mix(vec3(1.,.66,.3),vec3(.6,.78,1.),step(.6,fract(n*23.)))*(.3+.7*fract(n*7.))*pane,sh);alb=co;
 }else if(k==11){
  vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y);
  float n=noise(w.xy*.032+time*vec2(.004,.006)),m=noise(vec2(w.x*.021,w.y*.074)-time*.01),f=noise(w.xy*.31+time*vec2(.03,-.02));
  N=normalize(vec3((m-.5)*.18+(f-.5)*.12,(n-.5)*.18+(f-.5)*.1,1.));alb=vec3(.012,.018,.024);wet=.75;
  vec3 R=reflect(-V,N);em=haze(normalize(vec3(R.xy,abs(R.z))),airk)*.75*(.6+.6*f);
 }else if(k==12){alb=co;
 }else if(k==13){
  
  vec2 u=vec2(v.x+v.y,v.x-v.y)*7.1;float f=max(fwidth(u.x),fwidth(u.y));
  float m=max(1.-smoothstep(.07,.07+f,abs(fract(u.x)-.5)),1.-smoothstep(.07,.07+f,abs(fract(u.y)-.5)));
  float veil=.30;float h=h21(floor(fragc.xy));float a=mix(m,step(h,veil),smoothstep(.22,.6,f));if(a<.5)discard;alb=co;shine=.4;
 }else if(k==15){
  
  float f=fwidth(v.x),q=fract(v.x/.28),fade=1.-smoothstep(.04,.2,f);
  float sl=smoothstep(.0,.12,q)-smoothstep(.36,.48,q)*1.,dn=(step(.0,q)*step(q,.12)-step(.36,q)*step(q,.48))*fade;
  vec3 T=normalize(cross(vec3(0.,0.,1.),N)+vec3(1e-4));N=normalize(N+T*dn*.85);
  float r=texture(t_bark,vec2(v.x*.08,v.y*.06)).r,g=noise(v*.23),b=noise(v*.07);
  alb=co*(.55+.35*g+.35*b)*(1.-.28*(1.-sl)*fade);alb=mix(alb,vec3(.14,.06,.028)*(.5+g),smoothstep(.6,.86,r*.6+g*.42));shine=.2;
 }else if(k==16){
  float g=noise(w.xy*1.7),u=noise(w.xy*.12),h=h21(floor(w.xy*9.));float f=1.-smoothstep(.03,.12,fwidth(w.x)+fwidth(w.y));
  alb=co*(.5+.55*g)*(.7+.5*u)*(1.-.45*f*h);N=normalize(N+vec3(g-.5,u-.5,0.)*.7*f);
 }else if(k==18){
  if(lines(v.x,.09,.016)+lines(v.y,.4,.02)<.3&&fwidth(v.x)<.05)discard;alb=co;shine=.3;
 }else if(k==19){
  float s=step(.5,fract((v.x+v.y)*.72));alb=mix(vec3(.03),vec3(.62,.42,.03),s)*(.6+.5*noise(v*.4));shine=.15;
 }
 vec3 dif,spc,R=reflect(-V,N);
 lamps(w,N,V,R,isRoad||k==2||k==11?wet:(shine>.35?.25:0.),dif,spc,lt);
 
 if(!isRoad&&abs(nn.z)>.9&&w.z<carP.z){vec2 a=w.xy-carP.xy,f=normalize(carD.xy),D=vec2(dot(a,vec2(f.y,-f.x)),dot(a,f));em+=alb*vec3(1.,.95,.86)*smoothstep(1.6,3.3,D.y)*(1.-smoothstep(9.,40.,D.y))*exp(-sq(D.x/(1.95+.17*D.y)))*1.*1.5;}
 vec3 hl=w-carP;float hd=length(hl);vec3 hn=hl/hd;float beam=smoothstep(.83,.985,dot(hn,carD))*1./(1.+hd*hd*.006)*(1.-smoothstep(35.,75.,hd));
 if(!isRoad)dif+=vec3(1.,.9,.7)*beam*1.5*(max(0.,dot(N,-hn))*.85+.15);
 vec3 amb=mix(vec3(.25,.31,.44),vec3(.40,.32,.27),airk.x*.6)*(.62+.38*N.z)+haze(N,airk)*1.1;
 vec3 col=(alb*(dif+amb))*ao+em*(isRoad?1.:1.);
 if(isRoad)col+=(refl+spc*(.10+.55*wet)*.42*pow(1.-max(0.,V.z),1.5))*ao;
 else if(k==2||k==11)col+=spc*wet*.5*pow(1.-max(0.,V.z),1.5)+(k==2?haze(vec3(R.xy,abs(R.z)),airk)*wet*.35:vec3(0.));
 else if(shine>0.){col+=shine*(spc*.5+haze(R,airk)*.5*pow(1.-max(0.,dot(N,V)),2.)+dif*pow(max(0.,dot(R,vec3(0.,0.,1.))),6.)*.10);}
 float fg=1.-exp(-pow(d/235.,1.25));fg*=mix(1.,.62,smoothstep(8.,60.,w.z));if(k==12||k==10)fg=min(fg,.86);if(k==7||k==14||k==10)fg*=.75;if(isRoad)fg*=.9;
 col=mix(col,haze(-V,airk),fg);
 OUTC=col/(1.+max(0.,max(col.r,max(col.g,col.b))-.75)*.55);
}
void fragment(){{vec3 h0=(hole_inv0*vec4(v_true,1.)).xyz;vec3 h1=(hole_inv1*vec4(v_true,1.)).xyz;
 if(h0.x>hole_box0.x&&h0.x<hole_box0.y&&-h0.z>hole_box0.z&&-h0.z<hole_box0.w&&h0.y>hole_z0.x&&h0.y<hole_z0.y)discard;
 if(h1.x>hole_box1.x&&h1.x<hole_box1.y&&-h1.z>hole_box1.z&&-h1.z<hole_box1.w&&h1.y>hole_z1.x&&h1.y<hole_z1.y)discard;}
 vec3 c_=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;vec3 eye_=vec3(c_.x,-c_.z,c_.y);vec3 OUTC=vec3(0.);
 webmain(vw,vv,vco,vk,eye_,FRAGCOORD,vnn,vlt,vec3(floor(vx2/65536.),mod(floor(vx2/256.),256.),mod(vx2,256.))/255.,OUTC);
 ALBEDO=pow(max(OUTC,vec3(0.)),vec3(2.2));
}