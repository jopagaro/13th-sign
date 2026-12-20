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
uniform sampler2D t_road : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_forest : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_bark : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_bay : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_signs : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_mirror : hint_default_black;
uniform sampler2DArray t_fac : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec4 plane;
uniform vec4 res = vec4(.00078125,.00138889,0.,0.);
uniform float flip;





float sq(float a){return a*a;}
float h1(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.13);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(12.,46.,y))*exp(-sq(d.x/(1.95+.17*y)));}

vec3 night(vec3 d,float lod){
 float z=max(d.z,0.),az=atan(d.x,d.y)/6.28318+.53;
 float u=abs(fract(az)*2.-1.)*.8+.02;
 vec3 c=textureLod(t_bay,vec2(u,max(.015,.275-.36*z)),lod).rgb;
 c=mix(c*c*1.15,c*.5,.45);
 float city=.35+.65*clamp(-d.x*.8+.35,0.,1.);
 vec3 low=vec3(.050,.062,.112)+vec3(.200,.112,.060)*city;
 c=mix(c*1.05,low,exp(-z*(5.2)));
 float m=dot(d,vec3(.760,.556,.337)),cl=clamp(1.25-c.b*2.4,.35,1.);
 return c+vec3(.80,.86,1.)*(smoothstep(.99987,.99994,m)*1.25+pow(max(m,0.),2600.)*.40+pow(max(m,0.),220.)*.16+pow(max(m,0.),24.)*.05)*cl;
}

vec3 glass(float spread,float lod,vec2 off,vec4 fragc){
 vec2 uv=fragc.xy*res.xy+off;vec3 c=vec3(0.);
 c+=textureLod(t_mirror,uv,lod).rgb*.30;
 c+=textureLod(t_mirror,uv+vec2(0.,spread),lod+.6).rgb*.21+textureLod(t_mirror,uv-vec2(0.,spread),lod+.6).rgb*.21;
 c+=textureLod(t_mirror,uv+vec2(0.,spread*2.6),lod+1.4).rgb*.14+textureLod(t_mirror,uv-vec2(0.,spread*2.6),lod+1.4).rgb*.14;
 return c;
}

void vertex(){v_true=((MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vv=UV;vco=CUSTOM0.rgb;vx=CUSTOM0.a;vlt=CUSTOM1.rgb;vk=int(UV2.x+.5);vnn=vec3(NORMAL.x,-NORMAL.z,NORMAL.y);}
void webmain(vec3 w,vec2 v,vec3 co,int k,vec3 eye,vec4 fragc,float airf,inout vec3 OUTC){

if(flip>0.&&dot(w,plane.xyz)+plane.w<.015)discard;
vec3 V=w-eye;float d=length(V);V/=d;
vec3 col=co;float emi=0.;
if(k==1||k==10||k==13){
 
 float x=v.x,y=v.y;
 float u=texture(t_road,w.xy*.134).r,grain=texture(t_road,w.xy*.79).r,b=texture(t_road,vec2(x*.75,y*.05)).r;
 float big=texture(t_road,w.xy*.021).r;
 float under=smoothstep(338.,352.,y)*(1.-smoothstep(618.,640.,y));
 float fine=1.-smoothstep(.05,.3,fwidth(x)+fwidth(y)*.2);
 float dry=under*.82*step(abs(x),10.);
 vec3 alb;float rails=0.;float puddle=smoothstep(.50,.66,big*.55+u*.5)*(1.-dry);
 float wet=mix(.36,1.,puddle);
 float wd=max(.012,fwidth(x)),wy=max(.02,fwidth(y));
 if(k==1){
  float ax=abs(x);
  alb=vec3(.118,.122,.135)*(.45+.62*u+.2*grain);
  alb*=1.-.2*smoothstep(.55,.62,texture(t_road,vec2(x*.06+3.,y*.013)).r);
  float lane=abs(fract(x/3.5+.5)-.5)*3.5; 
  alb*=1.-.16*exp(-sq((abs(lane-1.75)-.82)/.3));
  
  float seam=abs(x+1.9+.12*sin(y*.21)+.05*sin(y*1.3));alb*=1.-.42*(1.-smoothstep(.012,.03+wd,seam))*step(.4,h1(vec2(floor(y/37.),3.)));
  alb*=1.-.35*(1.-smoothstep(.012,.03+wy,abs(mod(y+x*.02,23.)-11.)))*step(.5,h1(vec2(floor(y/23.),5.)));
  vec2 cut=vec2(x-2.2,mod(y,131.)-60.);alb*=1.-.22*step(abs(cut.x),1.1)*step(abs(cut.y),4.2);
  float wear=.5+.5*smoothstep(.2,.62,grain*.7+u*.4);
  float jn=min(min(abs(y-110.),abs(y-1170.)),min(abs(y-1645.),min(abs(y-2180.),abs(y-2965.))));
  float open=smoothstep(8.,8.4,jn);
  float dash=step(mod(y,12.),3.6)*(1.-smoothstep(.05,.065+wd,lane))*step(ax,5.)*smoothstep(26.,26.5,jn);
  dash=max(dash,(1.-smoothstep(.05,.065+wd,lane))*step(ax,5.)*(1.-step(26.5,jn))*step(13.,jn));
  float el=(1.-smoothstep(.06,.075+wd,abs(x+6.55)))*open,er=(1.-smoothstep(.06,.075+wd,abs(x-6.55)))*open;
  float cw=(1.-smoothstep(1.6,1.7,abs(jn-10.2)))*step(fract(x/1.2),.5)*step(ax,6.9);
  float stopb=(1.-smoothstep(.22,.28+wy,abs(jn-13.4)))*step(ax,6.9);
  float tick=(1.-smoothstep(.05,.07+wy,abs(mod(y,6.)-3.)))*step(7.,ax);
  float paintw=max(max(max(dash,er),max(cw,stopb)),tick*.8);
  
  float tk=(1.-smoothstep(176.,190.,y))*step(.30,h1(vec2(floor(y/19.),8.))+.5*step(y,46.));
  if(tk>0.){float gx=abs(ax-1.75),f=clamp(1.-wd*9.,0.,1.),rl=(1.-smoothstep(.032,.04+wd,abs(gx-.72)))*mix(.45,1.,f),gr=1.-smoothstep(.05,.07+wd,abs(gx-.63)),bed=1.-smoothstep(.99,1.01+wd,gx);
   float setts=f*max(smoothstep(.44,.5,abs(fract(y/.24)-.5)),smoothstep(.44,.5,abs(fract(gx/.14+.5*step(1.,mod(floor(y/.24),2.)))-.5)));
   alb=mix(alb,vec3(.085,.078,.074)*(.6+.6*u+.2*grain)*(1.-.5*setts),bed*tk*.9);alb=mix(alb,vec3(.012),gr*tk);alb=mix(alb,vec3(.26,.26,.28),rl*tk);rails=rl*tk;}
  alb=mix(alb,vec3(.72,.46,.10)*.8,el*wear*.95);
  alb=mix(alb,vec3(.56,.57,.56),paintw*wear);
  
  float ay=mod(y,310.)-150.,axl=x-5.25*sign(x);float arrow=(step(abs(axl),.09)*step(abs(ay),1.4)+step(abs(axl),(2.4-ay)*.45)*step(1.2,ay)*step(ay,2.4))*step(3.5,ax)*step(ax,6.9);
  alb=mix(alb,vec3(.5),clamp(arrow,0.,1.)*wear);
  float fin=step(4000.-1.2,y)*step(y,4000.+1.2);alb=mix(alb,vec3(.62)*step(1.,mod(floor(x/.6)+floor(y/.6),2.))+.02,fin*step(ax,7.));
  vec2 mh=vec2(x-1.2,mod(y+11.,62.)-31.);float md=length(mh);
  float cover=1.-smoothstep(.40,.42,md);
  alb=mix(alb,vec3(.085)*(.6+.8*step(.5,fract(mh.x*6.))*step(.5,fract(mh.y*6.))),cover*fine);alb*=1.-.5*fine*(1.-smoothstep(.02,.05,abs(md-.44)));
  
  vec2 dr=vec2(ax-6.82,mod(y+7.,44.)-22.);float dg=step(abs(dr.x),.16)*step(abs(dr.y),.45);alb*=1.-dg*(.4+.5*step(.5,fract(dr.y*9.)));
  wet=max(wet,smoothstep(6.1,6.9,ax)*(.45+.4*u)*(1.-dry)*step(ax,7.2));wet*=1.-.25*paintw;wet=mix(wet,1.,rails);
 }else if(k==10){
  vec2 pv=vec2(x,y)/vec2(1.2,.6);pv.x+=.5*step(1.,mod(floor(pv.y),2.));
  float fw=clamp(1.-(fwidth(pv.x)+fwidth(pv.y))*1.3,0.,1.);
  float joint=max(smoothstep(.47,.49,abs(fract(pv.x)-.5)),smoothstep(.45,.48,abs(fract(pv.y)-.5)))*fw;
  alb=vec3(.16,.152,.145)*(.5+.6*u+.15*grain)*(.9+.2*h1(floor(pv))*fw+.1*(1.-fw))*(1.-.5*joint);
  wet*=.62;
 }else{
  
  float gx=abs(abs(x)-1.75);float rail=1.-smoothstep(.035,.045+wd,abs(gx-.72));float groove=1.-smoothstep(.03,.05+wd,abs(gx-.645));
  alb=vec3(.135,.13,.125)*(.5+.6*u+.2*grain)*(1.-.35*(1.-smoothstep(.03,.05+wy,abs(mod(y,4.)-2.))));
  alb=mix(alb,vec3(.025),groove);alb=mix(alb,vec3(.34,.35,.38),rail);wet=mix(wet*.7,1.,rail);
 }
 col=alb*co*(.8+.4*grain)*1.75;
 if(k==1){
  vec2 D=vec2(x-car.x,y-car.y);D.x-=car.z*D.y;
  col+=vec3(1.,.929,.78)*cone(D)*1.*(.06+.16*u+.05*wet+alb*1.1);
  col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.22+brake*.5)*(.35+.6*wet);
  col*=1.-.93*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 }
 if(flip<=0.){
  float c=clamp(-V.z,0.,1.),F=.035+.965*pow(1.-c,5.);
  float rough=1.-wet;
  vec2 off=vec2((u-.5)*.010,(grain-.5)*.05)*rough*1.1+vec2(0.,(u-.47)*.02);
  vec3 rf=glass(.006+.030*rough,.6+2.6*rough,off,fragc);
  col+=rf*F*mix(.62,1.,wet)*mix(1.,.25,dry)*1.15;
  if(k==1){vec2 D=vec2(x-car.x,y-car.y);D.x-=car.z*D.y;col*=1.-.75*exp(-pow(abs(D.x)/1.15,4.)-pow(abs(D.y)/2.5,4.));}
 }
}else if(k==12){
 
 vec2 p=w.xy;float t=time*.35;
 float a=texture(t_road,p*.028+vec2(t*.012,t*.02)).r,b=texture(t_road,p*.11-vec2(t*.03,t*.012)).r,c=texture(t_road,p*.43+vec2(t*.07,0.)).r;
 float far=smoothstep(60.,500.,d);
 vec2 n=vec2(a-.5+(b-.5)*.7,(b-.5)*.9+(c-.5)*.8+(a-.5)*.5)*mix(1.,.35,far);
 float cs=clamp(-V.z+.35*abs(n.y),0.,1.),F=.03+.97*pow(1.-cs,5.);
 col=vec3(.013,.022,.038)*(.6+.9*a);
 if(flip<=0.)col+=glass(.018+.035*abs(n.y),1.2+1.5*far,vec2(n.x*.028,n.y*.12),fragc)*F*.92;else col+=vec3(.03,.035,.05);
 col+=vec3(.05,.06,.085)*smoothstep(.62,.78,b*.6+c*.45)*.35*(1.-far);
 
 float az=atan(V.x,V.y),cell=az*64.+(a-.5)*1.1,h=h1(vec2(floor(cell),2.)),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.5),1.6)*step(.42,h),brk=smoothstep(.40,.74,b*.55+c*.6+.10*sin(d*.35+a*9.));
 col+=mix(vec3(1.,.52,.18),vec3(.62,.80,1.),step(.78,g))*(.3+.7*g)*colm*brk*smoothstep(26.,320.,d)*.36*(1.-.5*smoothstep(900.,2000.,d));
 vec2 md=normalize(vec2(.760,.556));float ma=dot(normalize(V.xy),md);col+=vec3(.55,.62,.80)*pow(max(ma,0.),380.)*smoothstep(.46,.72,b*.5+c*.62)*.75;
}else if(k==2||k==3||k==6||k==9||k==20){
 vec4 q=k==2?texture(t_forest,v):texture(t_signs,v);
 if(k==2){if(q.a<.33)discard;col=q.rgb*co;}
 else if(k==20){float e=smoothstep(.34,.62,max(q.r,max(q.g,q.b)));col=q.rgb*mix(co,vec3(.92),e);emi=e;}
 else{if(q.a<.42)discard;col=q.rgb*co;emi=k==9?1.:0.;}
}else if(k==5){col=co*(.42+.75*texture(t_road,v).r);}
else if(k==7){vec2 p=v-.5;col=co*(.72+.5*exp(-dot(p,p)*8.));emi=1.;}
else if(k==14||k==19){
 
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(t_road,p*.27).r,st=texture(t_road,vec2(p.x*.8,p.y*.045)).r;
 if(k==14)col=co*(.48+.55*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.62+.55*st);
 else{float bd=fract(v.x*4.);col=co*(.5+.7*texture(t_road,vec2(v.x*.9,v.y*.07)).r)*(.45+.55*smoothstep(.0,.08,bd))*(.8+.3*h1(vec2(floor(v.x*4.),1.)));}
}else if(k==15){
 
 vec2 u=fract(v),id=floor(v);float n=h1(id),n2=fract(n*17.3),bl=h1(floor(v/vec2(40.,90.))+3.);
 float panes=step(.16,u.x)*step(u.x,.86)*step(.2,u.y)*step(u.y,.74);
 float level=step(.84,h1(vec2(id.y*.31,floor(v.x/23.))));
 float on=max(step(.80-.12*bl,n),level*step(.25,n));
 vec3 lamp=mix(vec3(1.,.62,.27),mix(vec3(.62,.78,1.),vec3(.9,1.,.86),n2),step(.62+.25*bl,fract(n2*7.7)))*(.3+.9*fract(n*7.));
 float sh=1.-smoothstep(.35,1.3,fwidth(v.x)+fwidth(v.y));
 col=co*(.7+.3*step(.75,u.y));vec3 li=mix(vec3(.10,.072,.048),on*lamp*panes,sh);col+=li*.9;emi=.5;
}else if(k==16){col=co*(.35+.95*texture(t_bark,v).r);}
else if(k==18){float g=texture(t_road,w.xy*.31).r,g2=texture(t_road,w.xy*1.7).r;col=co*vec3(.10,.145,.07)*(.35+.7*g+.5*g2);}
else if(k==21){col=co*(.55+.55*step(.5,fract(v.x)))*(.75+.4*texture(t_road,vec2(w.x+w.y,w.z)*.11).r);}
else if(k==22){
 
 float a=texture(t_road,w.xy*.09).r,b=texture(t_road,w.xy*.7).r;col=co*(.5+.5*a+.2*b);
}else if(k==23){
 
 vec2 u=v*vec2(1.,1.);vec2 id=floor(u);float n=h1(id);vec2 f=fract(u)-.5;
 col=co;float lt=step(.965,n)*exp(-dot(f,f)*22.);col+=mix(vec3(1.,.62,.28),vec3(.8,.9,1.),step(.993,n))*lt*1.1;emi=lt;
}else if(k>=32){
 
 int L=k-32;vec4 q=texture(t_fac,vec3(v.x*.5,-v.y*.5,float(L)));
 vec2 id=floor(v),f=fract(v);float n=h1(id),n2=fract(n*17.3),n3=fract(n*91.7);
 float g=smoothstep(.35,.65,q.a),fw=fwidth(v.x)+fwidth(v.y),shm=1.-smoothstep(.5,1.6,fw);
 float lvl=step(.82,h1(vec2(id.y*.37,floor(v.x/9.)+7.)));
 float thr=L==0||L==1||L==9?.80:L==6?.0:L==4?.82:.70;
 float on=step(thr,n);if(L==0||L==1)on=max(on,lvl*step(.22,n));if(L==9)on*=.8;
 vec3 tone=mix(vec3(1.,.60,.25),vec3(1.,.80,.52),n2);if((L==0||L==1)&&n3>.45)tone=vec3(.80,.94,1.);if(L==9)tone=vec3(.25,.42,1.);if(L==6)tone=vec3(.95,1.,.72)*.5;
 
 float blind=step(1.-.62*n3*n3,f.y);float room=mix(.35+.75*smoothstep(.1,.85,f.y)+.25*sin(f.x*9.+n*40.)*step(.5,n2),.62,blind);
 vec3 R=reflect(V,normalize(cross(dFdx(w),dFdy(w))));if(dot(R,V)>.9999)R=V;R.z=abs(R.z);
 float fr=.10+.5*pow(1.-abs(dot(normalize(cross(dFdx(w),dFdy(w))),V)),3.);
 vec3 dark=vec3(.010,.013,.02)+night(R,2.)*fr*.9+co*.012;
 vec3 pane=mix(dark,tone*room*(.35+.75*n2)*(L==6?.8:1.),on*shm+(1.-shm)*(1.-thr)*.75);
 col=mix(q.rgb*q.rgb*2.1*co,pane*(.55+.55*q.r),g);emi=on*g;
}
else if(k==8){col=co*(.86+.2*texture(t_road,vec2(w.x+w.y,w.z)*.4).r);}

float fog=1.-exp(-pow(d/(k==15?max(airf,1150.):k==12?1500.:airf),1.25));
fog*=1.-.45*emi;
vec3 fd=normalize(vec3(V.xy,max(V.z*.35,0.)+.015));
vec3 fc=night(fd,3.);
OUTC=mix(col,fc,min(fog,.94));
}
void fragment(){{vec3 h0=(hole_inv0*vec4(v_true,1.)).xyz;vec3 h1=(hole_inv1*vec4(v_true,1.)).xyz;
 if(h0.x>hole_box0.x&&h0.x<hole_box0.y&&-h0.z>hole_box0.z&&-h0.z<hole_box0.w&&h0.y>hole_z0.x&&h0.y<hole_z0.y)discard;
 if(h1.x>hole_box1.x&&h1.x<hole_box1.y&&-h1.z>hole_box1.z&&-h1.z<hole_box1.w&&h1.y>hole_z1.x&&h1.y<hole_z1.y)discard;}
 vec3 c_=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;vec3 eye_=vec3(c_.x,-c_.z,c_.y);vec3 OUTC=vec3(0.);
 webmain(vw,vv,vco,vk,eye_,FRAGCOORD,vx>.5?2300.:640.,OUTC);
 ALBEDO=pow(max(OUTC,vec3(0.)),vec3(2.2));
}