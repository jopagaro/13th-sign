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
#define fogd vec4(12.,air.a,0.,3600.)
uniform sampler2D t_road : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_forest : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_bark : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_signs : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_hall : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec3 hp = vec3(0.,0.,-1e5);
uniform vec3 hdir = vec3(0.,0.,1.);
uniform vec3 amb = vec3(.62,.68,.88);





float h1(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.7);}
float sq(float a){return a*a;}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
vec3 bricks(vec2 p,vec3 c){float f=max(fwidth(p.x),fwidth(p.y)),r=floor(p.y/.085);vec2 q=vec2(fract(p.x/.24+mod(r,2.)*.5),fract(p.y/.085));
 float m=max(step(.93,q.x),step(.86,q.y)),a=h1(vec2(floor(p.x/.24+mod(r,2.)*.5),r));
 return c*mix(1.,mix(.72+.5*a,1.55,m*.75),1.-smoothstep(.02,.07,f))*(.62+.62*texture(t_road,p*.11).r);}

void vertex(){v_true=((MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vv=UV;vco=CUSTOM0.rgb;vx=CUSTOM0.a;vlt=CUSTOM1.rgb;vk=int(UV2.x+.5);vnn=vec3(NORMAL.x,-NORMAL.z,NORMAL.y);}
void webmain(vec3 w,vec2 v,vec3 co,int k,vec3 eye,vec4 fragc,vec3 lt,inout vec3 OUTC){

float d=length(w-eye);
vec3 col=co,V=(eye-w)/d,N=normalize(cross(dFdx(w),dFdy(w))+vec3(1e-7));if(dot(N,V)<0.)N=-N;
if(k==2||k==15)N=normalize(vec3(V.xy*.6,.7));

vec3 LT=vec3(0.),SP=vec3(0.);
float grain=texture(t_road,(k==1?v:w.xy)*.79).r,grit=texture(t_road,(k==1?v:w.xy)*.134).r;
if(k<11||k==14||k>15){
 vec3 wet=normalize(vec3((grain-.5)*.05,(grit-.5)*.05,1.));
 LT=lt;
}

vec3 HD=w-hp;float hy=dot(HD,hdir),hr=length(HD-hdir*hy);
float HL=1.*smoothstep(.6,7.,hy)*exp(-sq(hr/(1.3+.24*hy)))*(1.-smoothstep(34.,125.,hy))*1.45*(.35+.65*smoothstep(7.,1.,HD.z-.05*hy));
vec3 hc=vec3(1.,.9,.7);
float moon=.62+.3*N.z+.3*max(0.,dot(N,vec3(-.44,.35,.82)));
vec3 lightv=amb*moon+LT+hc*HL*(k==2||k==15?.9:max(.12,-dot(N,hdir)*.8+.25));
bool done=false;
if(k==1){
 float x=v.x,y=v.y,L=co.r,W=co.b;
 float u=grit,b=texture(t_road,vec2(x*.852,y*.064)).r;
 float st=1.-smoothstep(500.,560.,y),br=smoothstep(1082.000,1096.000,y)*(1.-smoothstep(2164.000,2178.000,y));
 float tn=step(2480.000,y)*step(y,2760.000)+step(2850.000,y)*step(y,3050.000);
 float dr=smoothstep(5472.,5486.,y),ln=smoothstep(5846.,5856.,y);
 float wtr=max(.0,(u*.78+grain*.22-.53)*3.)*(1.-.85*tn);
 float rou=.40+.61*u+.22*grain+.18*b;
 vec2 D=vec2(x-car.x,y-car.y);
 float refl=(.31+wtr*.79)*(1.-.6*tn);
 vec3 alb=mix(vec3(.132,.158,.204),vec3(.18,.183,.19),tn);
 alb*=1.-.49*smoothstep(L+.1,W,abs(x))*(1.-st);
 float width=max(.012,fwidth(x)),ax=abs(x);
 float yel=(1.-smoothstep(.052-width*.4,.061+width,abs(ax-.123)))*(1.-dr);
 float line=(1.-smoothstep(.06-width*.4,.071+width,abs(ax-L-.15)))*(1.-st)*(1.-dr);
 float broken=br*step(mod(y,9.),3.)*(1.-smoothstep(.05,.08+width,abs(ax-3.75)));
 float wear=.45+.65*smoothstep(.3,.62,u*.6+b*.4);
 alb=mix(alb,vec3(.9,.60,.161),yel*.83*wear);
 alb=mix(alb,vec3(.61,.66,.68),max(line,broken)*wear);
 
 float gut=st*smoothstep(W-.5,W-.42,ax);alb*=1.-.35*gut;
 float patchy=st*step(.62,h1(vec2(floor((x+2.)/2.8),floor(y/17.))))*step(.12,h1(vec2(floor(y/17.),3.)));alb*=1.-.3*patchy;
 float seam=st*smoothstep(.1,.0,abs(x-3.1-.14*sin(y*.21)))*.5+(1.-st)*br*smoothstep(17.86,17.99,mod(y,18.))*.8;alb*=1.-.45*seam;
 vec2 mh=vec2(x-1.9,mod(y+9.,61.)-30.);float mr=length(mh);alb=mix(alb,vec3(.06,.065,.075)*(1.+.6*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.))),st*smoothstep(.47,.44,mr));
 float stop=step(abs(abs(y-262.)-11.5),.22)*step(0.,-x*sign(y-262.))+step(abs(abs(y-470.)-9.),.22)*step(0.,-x*sign(y-470.));alb=mix(alb,vec3(.6,.62,.64),stop*wear*step(ax,W-.4));
 float zeb=step(abs(abs(y-262.)-14.2),1.1)*step(.5,fract(x*.72));alb=mix(alb,vec3(.58,.6,.62),zeb*wear*step(ax,W-.3));
 float rx=y-352.-x*.16,rail=smoothstep(.05,.03,abs(abs(abs(rx)-2.1)-.72))*st;alb=mix(alb,vec3(.05,.052,.06),st*smoothstep(3.6,3.4,abs(rx))*.6);
 
 float pass=smoothstep(3070.,3110.,y)*(1.-dr),lv=texture(t_bark,vec2(x*.31,y*.21)).r*texture(t_road,v*.41).r;
 alb=mix(alb,vec3(.16,.085,.045),pass*smoothstep(.3,.42,lv)*smoothstep(L-2.2,W-.2,ax)*.8);
 vec2 sv=vec2(x/.17,y/.11);sv.x+=mod(floor(sv.y),2.)*.5;float sf=max(fwidth(sv.x),fwidth(sv.y));
 vec2 sf2=fract(sv);float joint=max(smoothstep(.86,.95,sf2.x),smoothstep(.82,.95,sf2.y))*(1.-smoothstep(.3,.9,sf));
 alb=mix(alb,vec3(.15,.145,.15)*(.65+.7*h1(floor(sv))*(1.-smoothstep(.3,.9,sf))),ln);alb*=1.-.6*joint*ln;
 alb=mix(alb,vec3(.1,.105,.115),dr*(1.-ln)*.5);
 float lanes=exp(-sq((abs(ax-L*.5)-.87)/.34))*.1*(1.-ln);
 vec3 a2=amb*1.18;
 col=alb*(rou-lanes)*(.73+.27*grain)*(a2+LT*1.7)+SP*refl*1.5;
 col+=tn*vec3(.83,.46,.17)*(.2+.2*exp(-sq((mod(y+6.,12.)-6.)*.36)))*(.5+refl);
 col+=vec3(.78,.86,1.)*rail*.2*(amb+LT);
 col+=vec3(.06,.08,.12)*refl*amb*(.4+br);
 D.x-=car.z*D.y;
 col+=vec3(1.,.929,.736)*cone(D)*1.*(.13+.31*u+.19*wtr)*(1.+.6*(yel+line)*wear);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*refl;
 col*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 done=true;
}else if(k==2){
 vec4 q=texture(t_forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==3){col=co*texture(t_bark,v).r*1.25;}
else if(k==5){col=co*(.47+.6*texture(t_road,v).r);}
else if(k==6){col=texture(t_signs,v).rgb*co*(.32*amb+LT*.8+hc*HL*1.5);done=true;}
else if(k==7){vec2 p=v-.5;float h=dot(p,p);col=co*(.45+exp(-h*8.)*.65);done=true;}
else if(k==8){col=co*(.69+.33*texture(t_road,v).r);}
else if(k==9){col=texture(t_signs,v).rgb*co;done=true;}
else if(k==11){
 
 vec2 u=fract(v),id=floor(v);float noisev=h1(id),n2=fract(noisev*17.3);
 float panes=step(.15,u.x)*step(u.x,.87)*step(.17,u.y)*step(u.y,.73);
 float level=step(.88,fract(sin(id.y*7.31+floor(v.x/14.)*3.7)*91.7));
 float on=max(step(.86,noisev),level*step(.35,noisev));
 vec3 lamp=mix(vec3(.96,.63,.27),vec3(.5,.68,.9),step(.6,n2))*(.45+.75*fract(noisev*7.));
 float shimmer=1.-smoothstep(.2,1.,fwidth(v.x)+fwidth(v.y));
 col=co*(.5+.2*step(.75,u.y))*(.6-.3*N.x)+mix(vec3(.04,.032,.026)*(1.+2.2*smoothstep(3500.,4600.,fogd.w)),on*lamp*panes,shimmer);done=true;
}else if(k==12){
 
 vec2 e=w.xy-eye.xy;float az=atan(e.y,e.x);
 float n=texture(t_road,w.xy*.032+vec2(.0,time*.002)).r,m=texture(t_road,vec2(w.y*.011,w.x*.074)).r,f=texture(t_road,vec2(w.y*.21,w.x*.9)).r;
 float cell=az*43.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.45,h);
 float brk=smoothstep(.42,.8,m*.55+f*.6+.16*sin(w.x*.35+n*9.));
 float ahead=smoothstep(-.1,.7,e.x/d)*smoothstep(-1300.,-420.,w.x);
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.8,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m+.08*sin(w.x*.28+w.y*1.22+n*4.1)*exp(-d/160.));
 col+=lampc*colm*brk*ahead*.6+vec3(.26,.15,.06)*ahead*(.3+.5*m)*smoothstep(-1000.,-330.,w.x);done=true;
}else if(k==14){
 
 vec2 p=N.z>.82?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;
 float a=texture(t_road,w.xy*.045).r,s2=texture(t_bark,vec2(p.y,p.x)*.09).r,t3=texture(t_road,p*.23).r,t4=texture(t_road,p*.047).r,t5=texture(t_road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 vec3 duff=mix(vec3(.07,.085,.06),vec3(.14,.1,.068),smoothstep(.38,.6,a*.5+t3*.5))*(.45+.7*t3+.35*t5);
 col=mix(rock,duff,smoothstep(.56,.74,N.z+(a-.5)*.34))*co;
}else if(k==15){
 vec4 q=texture(t_forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==16){
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(t_road,p*.27).r,s3=texture(t_road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*s3);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));done=true;
}else if(k==18){
 
 vec3 q=texture(t_hall,v).rgb;float gl=smoothstep(.1,.42,q.r-q.b*1.35)*smoothstep(.3,.5,q.r);
 vec3 dark=mix(q,vec3(.035,.05,.085)*(.6+q.g),gl);col=mix(dark,q,step(.95,co.b))*min(co,vec3(.94));
 col+=q*vec3(1.,.62,.32)*.34*exp(-max(0.,w.z-260.)*.16)*(1.-gl);
 if(co.b>=.95){col=q*(lightv+.4)+q*gl*1.15;done=true;}
}else if(k==20){
 
 vec2 B=vec2(4.4,4.3),u=fract(v/B),id=floor(v/B);float r=h1(id+floor(co.r*91.));
 col=bricks(v,co);float f=max(fwidth(v.x),fwidth(v.y));
 float in1=step(.17,u.x)*step(u.x,.83)*step(.26,u.y)*step(u.y,.82),sill=step(.14,u.x)*step(u.x,.86)*step(.21,u.y)*step(u.y,.26),pier=step(u.x,.07)+step(.93,u.x);
 col*=1.+.25*pier;col=mix(col,vec3(.3,.29,.28)*(.6+.5*grit),sill);
 vec2 g=fract(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.)),gi=floor(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.));float bar=max(step(.9,g.x),step(.88,g.y))*(1.-smoothstep(.05,.16,f));
 float q=h1(gi+id*7.);vec3 gls=mix(vec3(.03,.04,.06),vec3(.07,.09,.1),q)*(.7+.8*step(.86,q));
 float on=step(.9,r);vec3 em=on*mix(vec3(.75,.5,.2),vec3(.35,.55,.55),step(.95,r))*(.35+.5*q)*(1.-.5*u.y);
 col=mix(col,mix(gls,vec3(.05,.052,.055),bar),in1);col=col*lightv+em*in1*(1.-bar)*.8;done=true;
}else if(k==21){
 float f=fwidth(v.x),r=mix(.5+.5*sin(v.x*28.),.5,smoothstep(.04,.14,f)),rust=smoothstep(.45,.72,texture(t_road,vec2(v.x*.21,v.y*.05)).r+.22*texture(t_road,v*.3).r-.12);
 col=mix(co,vec3(.24,.11,.06),rust*.7)*(.55+.6*r)*(.7+.4*grit);col*=1.-.4*step(fract(v.y/2.6),.02);
}else if(k==22){
 float f=fwidth(v.y),r=mix(fract(v.y*6.),.5,smoothstep(.03,.1,f));col=co*(.5+.6*r)*(.75+.4*texture(t_road,v*.4).r);
}else if(k==23){
 
 vec2 t=v/.16,q=fract(t);float f=max(fwidth(t.x),fwidth(t.y)),j=max(step(.92,q.x),step(.92,q.y))*(1.-smoothstep(.2,.7,f));
 float s3=texture(t_road,vec2(v.x*.06,v.y*.5)).r,s4=texture(t_road,v*.19).r;
 vec3 tile=mix(vec3(.6,.58,.5),vec3(.1,.22,.17),step(1.02,v.y)*step(v.y,1.36));tile*=(.8+.35*h1(floor(t)))*(1.-.5*j);
 col=mix(tile,vec3(.17,.155,.135),clamp(smoothstep(2.3,3.6,v.y)+.75*smoothstep(.5,.8,s3*.7+s4*.4),0.,.9))*(.62+.6*s4)*co;
 col*=vec3(1.25,.74,.34)*(.42+1.5*exp(-sq((mod(v.x+6.,12.)-6.)*.3)-sq((v.y-4.6)*.36)));done=true;
 vec3 h=V;col+=.03*LT*pow(max(0.,1.-abs(dot(N,V))),3.)*(1.-smoothstep(2.2,2.8,v.y))*8.;
}else if(k==25){
 vec2 t=vec2(v.x+v.y,v.x-v.y)*9.;float f=max(fwidth(t.x),fwidth(t.y)),m=min(abs(fract(t.x)-.5),abs(fract(t.y)-.5));
 if(f<.5?m>.07+f*.35:h1(floor(fragc.xy))>.22)discard;col=co;
}else if(k==27){
 
 float r=floor(v.y/.42),o=h1(vec2(r,2.))*.8;vec2 q=vec2(fract(v.x/.92+o),fract(v.y/.42));float f=max(fwidth(v.x),fwidth(v.y)*2.);
 float j=max(smoothstep(.95,.985,q.x),smoothstep(.9,.97,q.y))*(1.-smoothstep(.05,.2,f)),a=h1(vec2(floor(v.x/.92+o),r));
 col=co*(.72+.45*a)*(.6+.65*texture(t_road,v*.37).r)*(1.-.55*j);col=mix(col,vec3(.07,.1,.055),smoothstep(.45,.75,texture(t_road,v*.13).r)*.55);
}else if(k==28){
 
 float n=texture(t_road,w.xy*.21).r;col=co*(.5+.6*n)*(.75+.5*grain);
 vec2 t=fract(v/1.6);float f=max(fwidth(v.x),fwidth(v.y));col*=1.-.35*max(step(.975,t.x),step(.975,t.y))*(1.-smoothstep(.02,.09,f))*step(co.g,co.r*1.2);
 col=col*lightv+SP*.35*step(co.g,co.r*1.35);done=true;
}else if(k==29){col=bricks(v,co);}
else if(k==31){
 
 vec2 t=v*vec2(1.6,3.2);t.x+=mod(floor(t.y),2.)*.5;float f=max(fwidth(t.x),fwidth(t.y));col=co*(.7+.5*grit)*(1.+(.35*h1(floor(t))-.17-.4*step(.86,fract(t.y)))*(1.-smoothstep(.3,.9,f)));
}else if(k==30){
 
 float f=max(fwidth(v.x),fwidth(v.y));vec2 t=fract(v/vec2(2.4,3.2));col=co*(.8+.3*grit)*(1.-.3*max(step(.965,t.x),step(.97,t.y))*(1.-smoothstep(.03,.16,f)));
}
if(!done)col*=lightv;
float fog=smoothstep(fogd.x,fogd.y,d)*.94;
if(k==7||k==9)fog*=.6;
if(k>=11&&k<=13||k==17||k==30)fog=smoothstep(120.,fogd.w,d)*.86;
if(k==14)fog=mix(fog,smoothstep(30.,fogd.w*.42,d)*.95,.72);
if(k==15)fog=mix(fog,smoothstep(24.,fogd.w*.4,d)*.95,.72);
if(k==17)fog*=.45;

if(k!=1&&k!=7&&k!=9&&k!=17&&k!=30&&k!=11&&k!=12&&k!=13)fog=max(fog,fogd.z*smoothstep(2.,-16.,w.z-eye.z+3.)*smoothstep(26.,130.,d));
OUTC=mix(col,fogc,fog);
}
void fragment(){{vec3 h0=(hole_inv0*vec4(v_true,1.)).xyz;vec3 h1=(hole_inv1*vec4(v_true,1.)).xyz;
 if(h0.x>hole_box0.x&&h0.x<hole_box0.y&&-h0.z>hole_box0.z&&-h0.z<hole_box0.w&&h0.y>hole_z0.x&&h0.y<hole_z0.y)discard;
 if(h1.x>hole_box1.x&&h1.x<hole_box1.y&&-h1.z>hole_box1.z&&-h1.z<hole_box1.w&&h1.y>hole_z1.x&&h1.y<hole_z1.y)discard;}
 vec3 c_=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;vec3 eye_=vec3(c_.x,-c_.z,c_.y);vec3 OUTC=vec3(0.);
 webmain(vw,vv,vco,vk,eye_,FRAGCOORD,vlt,OUTC);
 ALBEDO=pow(max(OUTC,vec3(0.)),vec3(2.2));
}