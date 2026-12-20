// made by tools/port_altair_street.py from assets/places/altair_street/world.frag -- edit the generator, not this file
shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform float DRY=0.;
uniform sampler2D decor:source_color,filter_linear_mipmap,repeat_enable;
uniform float EMIT_K=1.5;
uniform float REFL_K=1.0;
uniform float SKY_K=1.0;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

vec3 envc(vec3 R,float wn){float e=R.z;vec3 c=mix(vec3(.10,.075,.085),vec3(.012,.018,.045),smoothstep(0.,.45,e));
 vec2 q=vec2(atan(R.x,R.y)*16.,e*26.);vec2 fq=fract(q);c+=vec3(.5,.36,.2)*wn*step(.86,h(floor(q)))*smoothstep(.2,.4,fq.x)*smoothstep(1.,.85,fq.x)*smoothstep(.25,.45,fq.y)*smoothstep(1.,.85,fq.y)*smoothstep(.02,.1,e)*smoothstep(.6,.3,e);
 c+=vec3(.02,.06,.26)*smoothstep(.3,1.,R.x)*smoothstep(.45,0.,abs(e-.12));
 return e>0.?c:vec3(.014,.016,.022)+vec3(.05,.034,.02)*smoothstep(-.5,0.,e);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
vec3 pal(float i){int c=int(i+.5);return c==0?vec3(.07,.24,1.):c==1?vec3(1.,.1,.28):c==2?vec3(1.,.8,.52):c==3?vec3(.72,.86,1.):c==4?vec3(1.,.56,.14):c==5?vec3(1.,.09,.04):vec3(.1,1.,.45);}
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void surface(vec3 w,vec3 n,vec2 uv,int k,float tm,vec3 eye,vec3 V,vec3 N,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float env,inout float wet,inout float sky_){

 float al=abs(N.x)>.5?w.y:w.x;float rough=1.,dr=0.;
 if(k==39){vec3 d=normalize(w-eye);float e=d.z,az=atan(d.x,d.y);
  vec3 sky=mix(vec3(.105,.078,.088),vec3(.010,.016,.042),smoothstep(-.02,.42,e));sky+=vec3(.10,.06,.03)*exp(-max(e,0.)*9.);
  float cl=fbm(d.xy/(abs(e)+.18)*1.4+vec2(tm*.004,0.));sky+=vec3(.06,.042,.05)*smoothstep(.42,.8,cl)*smoothstep(.02,.3,e);
  sky+=vec3(.5,.55,.7)*step(.9985,h(floor(d.xy/(abs(e)+.4)*220.)))*smoothstep(.25,.6,e)*(1.-smoothstep(.4,.6,cl));
  float bx=az*40.,bid=floor(bx),bh=.012+.085*h(vec2(bid,7.))*h(vec2(floor(bx/5.),3.));
  if(e<bh&&e>-.02){vec2 wq=vec2(fract(bx)*5.,e*460.);float lit=step(.8,h(floor(wq)+bid*13.))*step(.3,fract(wq.x))*step(.35,fract(wq.y));sky=vec3(.012,.015,.024)+lit*vec3(.5,.36,.18)*.8;}
  emit=sky;base=vec3(0.);sky_=1.;return;}
 if(k==31){vec2 p=w.xy;float g1=vn(p*70.),g2=fbm(p*1.3),g3=fbm(p*.21+3.);
  base=vec3(.050,.052,.058)*(.6+.55*g1)*(.72+.56*g2);base*=1.-.55*smoothstep(.014,0.,abs(fbm(p*.55+9.)-.5));
  float wear=.3+.7*smoothstep(.25,.65,fbm(p*3.+5.));bool mainst=abs(w.x)<5.5&&(w.y<59.||w.y>80.);vec3 white=vec3(.62,.62,.6)*(.6+.4*g1),yel=vec3(.62,.45,.06)*(.6+.4*g1);
  if(mainst){base=mix(base,yel,smoothstep(.065,.05,abs(abs(w.x)-.14))*wear);base=mix(base,white,smoothstep(.055,.04,abs(abs(w.x)-3.35))*wear*.85);
   base=mix(base,white,smoothstep(.05,.035,abs(fract(w.y/6.4+.42)-.5)*6.4)*step(3.35,abs(w.x))*step(abs(w.x),4.2)*wear*.85);}
  if(abs(w.x)>9.&&abs(w.y-70.)<1.)base=mix(base,yel,smoothstep(.065,.05,abs(abs(w.y-70.)-.14))*wear);
  if(abs(w.x)<5.3){float cw=max(step(60.3,w.y)*step(w.y,63.3),step(76.7,w.y)*step(w.y,79.7));base=mix(base,white,cw*step(.5,fract(w.x/1.2+.25))*wear);
   base=mix(base,white,step(58.9,w.y)*step(w.y,59.3)*step(0.,w.x)*wear);}
  
  {vec2 b=abs(p-vec2(4.4,26.4))-vec2(1.02,2.05);float e=max(b.x,b.y);base=mix(base,white,smoothstep(.06,.045,abs(e))*wear*.8);}
  for(int i=0;i<3;i++){vec2 c=i==0?vec2(1.7,18.3):i==1?vec2(-2.2,37.):vec2(1.2,52.5);float d=length(p-c);if(d<.44){base=vec3(.05,.047,.045)*(.6+.5*step(.5,fract(d*11.)))*(.7+.3*step(.5,fract(atan(p.y-c.y,p.x-c.x)*2.546)));g3=.2;}
   base*=1.-.4*smoothstep(.06,0.,abs(d-.47));}
  float gut=smoothstep(3.7,5.3,abs(w.x))*step(abs(w.x),5.5);wet=smoothstep(.40,.56,g3*.95+.2*gut+.08*g2);rough=mix(1.,.1,wet);base*=mix(1.,.72,wet);gloss=1.;sh=90.;
  if(DRY>0.){vec2 q=p-vec2(4.72,17.05);q=vec2(q.x*.814+q.y*.581,q.y*.814-q.x*.581);float e=length(max(abs(q)-vec2(.10,.62),0.))-.24+.10*(fbm(p*5.)-.5)+.05*(vn(p*23.)-.5);dr=DRY*smoothstep(.05,-.05,e);base*=1.+1.5*dr;gloss*=1.-dr;wet*=1.-dr;}}
 else if(k==32){vec2 p=w.xy,q=p/vec2(.6,.9);q.x+=.5*floor(q.y);vec2 id=floor(q),f=fract(q);float e=min(min(f.x,1.-f.x)*.6,min(f.y,1.-f.y)*.9);
  base=vec3(.105,.105,.112)*(.78+.3*h(id))*(.72+.45*vn(p*55.))*(.5+.5*smoothstep(0.,.009,e));wet=smoothstep(.46,.66,fbm(p*.45+11.))*.8;rough=mix(1.6,.5,wet);base*=mix(1.,.7,wet);gloss=.7;sh=50.;}
 else if(k==33){base=vec3(.19,.19,.195)*(.7+.5*vn(vec2(w.y,w.x+w.z)*40.))*(.55+.45*smoothstep(0.,.012,abs(fract(w.y/1.4)-.5)*1.4));gloss=.35;sh=40.;}
 else if(k==34||k==56){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z),cs=vec2(1.6,1.07),g=q/cs,id=floor(g),f=fract(g);float e=min(min(f.x,1.-f.x)*cs.x,min(f.y,1.-f.y)*cs.y);
  float vein=smoothstep(.035,0.,abs(fbm(q*1.2+id*3.7)-.5));base=vec3(.024,.025,.030)*(.75+.5*h(id))+vec3(.045,.046,.052)*vein*.6;
  if(k==34)base*=.3+.7*smoothstep(0.,.007,e);else base=vec3(.018,.018,.021)*(.8+.4*vn(q*30.));gloss=k==34?1.2:.5;sh=k==34?140.:40.;env=k==34?.9:.35;}
 else if(k==35||k==46){vec2 q=vec2(al,w.z);base=vec3(.008,.010,.016);gloss=1.3;sh=160.;env=1.;
  if(k==35){float gl=fbm(q*vec2(.9,.5)+3.);emit=vec3(.006,.022,.10)*smoothstep(.35,.75,gl)*(.6+.4*sin(tm*.7+q.x));
   vec2 c=fract(q*vec2(1.3,1.1))-.5;emit+=vec3(.9,.6,.3)*.5*smoothstep(.03,.0,length(c))*step(.72,h(floor(q*vec2(1.3,1.1))));}
  else emit=vec3(.012,.011,.01)*fbm(q*1.5);}
 else if(k==36){vec2 q=vec2(uv.x*1.06,(1.-uv.y)*2.92);float pn=panel(vec2(q.x,mod(q.y,1.46)),vec2(1.06,1.46));base=vec3(.016,.016,.019)*pn;
  vec2 st=fract(q/vec2(.265,.2433))-.5;float stud=smoothstep(.07,.05,length(st*vec2(.265,.2433))*10.)*step(.2,q.x)*step(q.x,.86);base=mix(base,vec3(.10,.085,.06),stud*.0);
  base=mix(base,vec3(.30,.22,.12),step(2.72,q.y)*step(q.y,2.9)*step(.03,q.x)*step(q.x,1.03));gloss=.22;sh=40.;env=.6;}
 else if(k==37){emit=pal(uv.x)*uv.y;base=vec3(0.);}
 else if(k==38||k==44){float seed=uv.x,sty=k==44?0.:uv.y;vec2 q=vec2(al,w.z);
  vec3 wallc=sty<.5?vec3(.15,.085,.065)*(.6+.6*fbm(q*vec2(1.5,7.)))*(.72+.28*step(.14,fract(w.z/.075)))*(.8+.2*step(.06,fract(al/.215+.5*floor(w.z/.075))))
   :sty<1.5?vec3(.022,.028,.04):sty<2.5?vec3(.15,.15,.16)*(.7+.45*fbm(q*.6)):vec3(.30,.27,.22)*(.7+.4*fbm(q*vec2(.8,2.5)))*(.8+.2*smoothstep(0.,.02,abs(fract(w.z/.52)-.5)*.52));
  wallc*=.55+.45*smoothstep(-.6,.2,fbm(vec2(al*.9,w.z*.12+seed))-.35);
  base=wallc;if(abs(N.z)>.5||k==44){if(k!=44)base=vec3(.02);}
  else{vec2 cs=sty<.5?vec2(3.1,3.5):sty<1.5?vec2(1.55,3.8):sty<2.5?vec2(4.4,3.4):vec2(2.9,3.6),ws=sty<.5?vec2(.46,.56):sty<1.5?vec2(.9,.7):sty<2.5?vec2(.86,.46):vec2(.42,.6);
   vec2 g=q/cs,id=floor(g),f=fract(g),c=(f-vec2(.5,.5))/ws;if(abs(c.x)<.5&&abs(c.y)<.5){vec2 u=c+.5;float r=h(id+seed*17.3),r2=h(id*1.7+seed*5.1+3.),fl=h(vec2(id.y,seed));
    float lit=step(r,sty>.5&&sty<1.5?(fl<.25?.6:.1):.2);vec3 tint=r2<.45?vec3(1.,.7,.36):r2<.8?vec3(1.,.88,.7):vec3(.62,.78,1.);
    float blind=smoothstep(.02,0.,u.y-(.45+.5*h(id+9.))),room=.5+.5*vn(vec2(u.x*3.+r*9.,u.y*2.5+r2*5.));
    emit=lit*tint*mix(room*.75,.95,blind)*(.55+.5*r2);float bar=sty<.5||sty>2.5?step(abs(u.x-.5),.025)+step(abs(u.y-.5),.02):0.;emit*=1.-.8*min(bar,1.);
    base=vec3(.012,.015,.022);gloss=1.;sh=90.;env=.8;}
   else if(sty<.5||sty>2.5){vec2 d2=abs(c)-.5;base*=.7+.3*smoothstep(0.,.08,max(d2.x*ws.x*cs.x,d2.y*ws.y*cs.y));}}}
 else if(k==40){vec2 q=vec2(al,w.z)/vec2(1.1,.42);q.x+=.5*floor(q.y);vec2 f=fract(q);float e=min(min(f.x,1.-f.x)*1.1,min(f.y,1.-f.y)*.42);
  base=vec3(.36,.325,.265)*(.74+.3*h(floor(q)))*(.8+.3*fbm(vec2(al,w.z)*4.))*(.45+.55*smoothstep(0.,.018,e));base*=.6+.4*smoothstep(0.,1.2,w.z);gloss=.1;}
 else if(k==42){base=vec3(.028,.030,.034);gloss=.7;sh=40.;env=.25;}
 else if(k==43){emit=vec3(1.,.64,.28)*3.2;base=vec3(0.);}
 else if(k==45){int c=int(uv.x+.5);vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);
  vec3 b=c==0?vec3(.62,.6,.56)*(.85+.15*step(.02,min(fract(q.x/1.2),fract(q.y/1.2)))):c==1?wood(vec2(q.y,q.x*.4),vec3(.55,.33,.17))*(.8+.2*step(.012,fract(q.x/.9))):c==2?vec3(.75,.74,.72):c==3?vec3(.06,.06,.07):c==4?vec3(.42,.41,.4)*(.9+.1*step(.02,fract(q.y/1.4))):vec3(.5,.52,.56)*(.8+.3*fbm(q*2.));
  base=b;emit=b*uv.y*vec3(1.,.96,.9);gloss=c==0?.5:.1;}
 else if(k==48){base=vec3(.035,.05,.17)*(.7+.5*vn(vec2(al,w.z)*160.));gloss=.25;sh=12.;}
 else if(k==50){float i=uv.x,ph=mod(tm,26.);float on=uv.y<.5?(i<.5?step(13.,ph):i<1.5?step(10.,ph)*step(ph,13.):step(ph,10.)):(i<.5?step(ph,13.):i<1.5?step(23.,ph):step(13.,ph)*step(ph,23.));
  vec3 c=i<.5?vec3(1.,.07,.04):i<1.5?vec3(1.,.6,.08):vec3(.1,1.,.45);vec2 q=fract(uv*0.+vec2(al,w.z)*24.)-.5;emit=c*mix(.035,3.4,on)*(.75+.25*step(length(q),.4));base=vec3(0.);}
 else if(k==51){vec2 p=w.xy;float e=min(min(p.x-8.3,10.52-p.x),1.-abs(p.y-25.5));base=vec3(.014,.02,.06)*(.7+.6*vn(p*120.));base=mix(base,vec3(.16,.17,.2),smoothstep(.012,.004,abs(e-.08)));gloss=.05;}
 else if(k==52){vec3 q=w*9.;base=vec3(.02,.06,.028)*(.4+1.1*vn(q.xy+q.z*1.7)*vn(q.yz*1.3+3.));gloss=.12;}
 else if(k==53){base=vec3(.018,.04,.032)*(.85+.3*vn(vec2(al,w.z)*60.));gloss=.25;}
 else if(k==54){base=vec3(.2,.21,.23)*(.85+.3*vn(vec2(al*3.,w.z*90.)));gloss=1.1;sh=60.;env=.6;}
 else if(k==55){base=vec3(.5,.42,.1)*(.7+.4*vn(w.xy*30.+w.z*20.));gloss=.3;}
 else if(k==57){base=vec3(.20,.135,.07);gloss=1.2;sh=40.;env=.5;}
 else if(k==58||k==61){base=vec3(.03,.065,.05)*(.6+.5*fbm(vec2(al,w.z)*5.))*(.8+.2*step(.08,fract(al/.5)));gloss=.3;sh=30.;}
 else if(k==59){float hh=clamp(w.z/max(uv.y,1.),0.,1.);vec2 q=vec2(al,w.z);emit=vec3(1.,.27,.115)*mix(vec3(1.22,.95,.62),vec3(1.1,1.,.86),hh)*(.20+.95*exp(-w.z/26.)+.62*exp(-abs(w.z-uv.y*.45-5.)/17.)+.60*exp(-abs(w.z-uv.y*.8-4.)/13.))*(.86+.14*step(.1,fract(w.z/9.)))*(.9+.2*vn(q*.4));base=vec3(0.);}
 else if(k==60){emit=vec3(1.,.86,.62)*7.*step(.62,fract(uv.x*3.))*step(abs(uv.y-.5),.42);base=vec3(.01);if(emit.r<.1)discard;}
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.03,.075,.055)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.4;sh=50.;}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;env=.5;}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==11){emit=texture(decor,uv).rgb*1.6;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.3,.2,.11));gloss=.1;}
 else if(k==21){base=vec3(.40,.385,.36)*(.78+.3*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.3;sh=50.;env=.12;}
 else if(k==29){base=vec3(.012,.012,.014);}
 else if(k==55||k==58){}
 if(k==61){float gr=step(.35,fract(w.x/.07))*step(.12,fract(w.y/.3));base=mix(vec3(.004),vec3(.05,.05,.055),gr);gloss=.6;}
 
}
void fragment(){
 vec3 cp=CAMERA_POSITION_WORLD;vec3 eye=vec3(cp.x,-cp.z,cp.y);
 vec3 w=v_w;vec3 V=normalize(eye-w);vec3 N=normalize(v_n);if(dot(V,N)<0.)N=-N;
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,env=0.,wet=0.,sky_=0.;
 surface(w,v_n,UV,v_k,TIME,eye,V,N,base,emit,gloss,sh,env,wet,sky_);
 // the sky dome stands far off: it neither takes the moon's shadow pass nor gives one
 if(sky_>.5){ALBEDO=vec3(0.);EMISSION=lin(1.-exp(-emit*1.5))*EMIT_K*SKY_K;ROUGHNESS=1.;SPECULAR=0.;}
 else{
 float ao=abs(N.z)<.5?.55+.45*smoothstep(0.,.9,w.z):1.;
 ALBEDO=lin(clamp(base,0.,1.));
 vec3 re=vec3(0.);if(env>0.){float fres=pow(1.-max(dot(V,N),0.),4.);re=envc(reflect(-V,N),v_k==35||v_k==46?.45:v_k==38?.6:0.)*env*(.06+.9*fres)*ao*REFL_K;}
 EMISSION=lin(1.-exp(-(emit+re)*1.5))*EMIT_K;
 AO=ao;AO_LIGHT_AFFECT=.5;
 float r=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-min(gloss,1.)),.04,1.):.9;
 if(v_k==31||v_k==32)r=mix(.75,.04,wet);
 ROUGHNESS=r;SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.15;}
}
