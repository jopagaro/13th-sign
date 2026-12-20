shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
uniform vec3 eye;
uniform sampler2D decor:source_color,filter_linear_mipmap,repeat_enable;
const float EMIT_K=1.7;
const float REFL_K=.5;
const float AO_K=.5;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}

const vec3 EM[10]=vec3[10](vec3(.10,.32,1.),vec3(.35,.80,1.),vec3(.78,.90,1.),vec3(1.,.97,.92),vec3(.45,.25,1.),vec3(.25,1.,.45),vec3(1.,.62,.18),vec3(1.,.1,.06),vec3(1.,.55,.22),vec3(.02,.4,.12));

const vec4 PAL[16]=vec4[16](vec4(.03,.03,.035,.4),vec4(.10,.11,.12,.3),vec4(.30,.31,.33,.25),vec4(.55,.55,.52,.15),vec4(.75,.75,.72,.1),vec4(.75,.55,.05,.2),vec4(.5,.04,.03,.35),vec4(.03,.06,.18,.3),
 vec4(.02,.02,.02,.05),vec4(.32,.24,.15,0.),vec4(.6,.38,.18,.9),vec4(.8,.3,.05,.2),vec4(.05,.15,.6,.2),vec4(.05,.3,.12,.5),vec4(.9,.9,.9,.3),vec4(.16,.17,.19,.6));

vec3 env(vec3 R){float u=R.z,a=atan(R.y,R.x);vec3 c=vec3(.006,.012,.03);
 c+=vec3(.10,.32,1.)*smoothstep(.15,.85,u)*(.35+.3*sin(a*5.+u*4.));c+=vec3(.6,.85,1.)*pow(max(0.,sin(a*3.+1.)),10.)*smoothstep(.55,.0,abs(u-.1))*.9;
 c+=vec3(.15,.45,1.)*smoothstep(-.1,-.8,u)*.22;return c;}

vec3 concrete(vec2 q,float wall){float n1=fbm(q*1.1),n2=fbm(q*6.+3.),n3=vn(q*70.);vec3 c=vec3(.30,.31,.325)*(.55+.62*n1)*(.86+.28*n2)*(.93+.14*n3);
 if(wall>.5){vec2 g=vec2(q.x/1.25,q.y/.9),f=fract(g);float j=min(min(f.x,1.-f.x)*1.25,min(f.y,1.-f.y)*.9);c*=.66+.34*smoothstep(0.,.012,j);
  vec2 t=(fract(g*vec2(2.,1.)+vec2(.5,.5))-.5)*vec2(.625,.9);c*=1.-.75*smoothstep(.024,.014,length(t));
  float st=vn(vec2(q.x*4.,1.))*vn(vec2(q.x*19.,q.y*.5+3.));c*=1.-.45*smoothstep(.2,.6,st);c*=.62+.38*smoothstep(0.,.7,q.y);c+=vec3(.02,.025,.02)*smoothstep(.62,.8,fbm(q*.7+9.));}
 else{vec2 f=fract(q/3.);float j=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*3.;c*=.75*(.55+.45*smoothstep(0.,.012,j));c*=1.-.5*smoothstep(.5,.75,fbm(q*.45+17.));
  float cr=abs(vn(q*1.7+40.)-.5);c*=.7+.3*smoothstep(0.,.012,cr);}
 return c;}

vec3 crt(vec2 p,float var,float seed,vec2 wq,float tm,float bt,out float lit){vec3 c=vec3(0.);lit=1.;
 if(var<.5){vec2 z=(wq-vec2(0.,3.35))*vec2(1.,1.25);float r=length(z),a=atan(z.y,z.x),rr=r*.9-tm*.35,ring=smoothstep(.25,.0,abs(fract(rr)-.5)-.12),sg=step(.5,fract(a*.955+floor(rr)*.31+tm*.07));
  c=mix(vec3(.015,.05,.28),vec3(.22,.58,1.),ring*sg)+vec3(.7,.9,1.)*smoothstep(.05,.0,abs(fract(wq.x*.11-bt*.125)-.5)-.015)*.9+vec3(.4,.7,1.)*pow(1.-fract(bt),3.)*.22;}
 else if(var<1.5){vec2 g=vec2(p.x*38.,(1.-p.y)*22.+floor(tm*3.+seed*7.)),id=floor(g),f=fract(g);float len=3.+h(vec2(id.y,seed))*34.*step(.2,h(vec2(id.y*1.7,seed+2.)));
  float wd=step(.18,h(vec2(floor(id.x/(2.+floor(h(vec2(id.y,3.))*5.))),id.y+seed)));vec2 q=floor(f*vec2(6.,8.));
  float on=step(.45,h(id*17.+q*3.1+seed))*step(q.x,4.)*step(1.,q.y)*step(q.y,6.5)*step(id.x,len)*step(1.,id.x)*wd;
  vec3 tc=mod(seed,3.)<.5?vec3(.2,1.,.4):mod(seed,3.)<1.5?vec3(.6,.85,1.):vec3(1.,.7,.2);c=tc*on*1.25+tc*.035;}
 else if(var<2.5){float i=floor(p.x*7.),v=7.-i;vec3 b=vec3(mod(floor(v/2.),2.),mod(floor(v/4.),2.),mod(v,2.))*.75;
  if(p.y<.34){float j=floor(p.x*7.);b=vec3(.08+.13*mod(j+floor(tm*1.2),7.))*step(.12,p.y)+vec3(.05,.2,.6)*step(p.y,.12)*step(.5,fract(p.x*3.5-tm*.3));}
  c=mix(vec3(dot(b,vec3(.33))),b,.8);}
 else if(var<3.5){float s=h(floor(p*vec2(150.,110.))+floor(tm*24.)*vec2(7.,13.)+seed);c=vec3(.8,.88,1.)*s*s*.8*(1.-.5*smoothstep(.08,0.,abs(fract(p.y*1.3-tm*.4)-.5)));}
 else if(var<4.5){float y=.5+.28*sin(p.x*9.+tm*4.+seed)*sin(p.x*2.3-tm*1.7)+.05*sin(p.x*70.+tm*20.)*pow(1.-fract(bt),2.),d=abs(p.y-y);
  c=vec3(.2,1.,.5)*(smoothstep(.02,0.,d)+.3*exp(-d*25.));vec2 gg=abs(fract(p*vec2(8.,6.))-.5);c+=vec3(.04,.22,.1)*step(.47,max(gg.x,gg.y));}
 else if(var<5.5){float nb=14.,i=floor(p.x*nb),fx=fract(p.x*nb),lv=.12+.85*h(vec2(float(i),floor(bt*4.)+seed))*(.45+.55*pow(1.-fract(bt),1.5))*(1.-.4*i/nb);
  c=mix(vec3(.08,.35,1.),vec3(.6,.95,1.),p.y)*step(p.y,lv)*step(.25,fract(p.y*16.))*step(.12,fx)*step(fx,.88)*1.2+vec3(.0,.02,.07);}
 else if(var<6.5){vec2 z=p-.5;z.x*=1.3;float r=length(z),a=atan(z.y,z.x),ck=abs(step(.5,fract(.3/(r+.03)+tm*.9+seed))-step(.5,fract(a*1.2732+tm*.12)));
  c=mix(vec3(.01,.03,.2),vec3(.3,.65,1.),ck)*smoothstep(0.,.3,r);}
 else if(var<7.5){vec2 o=mod(seed,2.)<.5?vec2(.75,0.):vec2(.25,.25);c=texture(decor,o+vec2(p.x,1.-p.y)*.25).rgb*1.2;}
 else if(var<8.5){lit=0.;}
 else{float rw=floor((1.-p.y)*18.),fr=fract((1.-p.y)*18.),on=step(.35,h(vec2(rw,seed)))*step(.07,p.x)*step(p.x,.12+.7*h(vec2(rw,seed+5.)))*step(.3,fr)*step(fr,.8)*step(.4,h(vec2(floor(p.x*70.),rw+seed)));
  c=vec3(.02,.05,.5)+vec3(.8,.85,.9)*on+vec3(.8)*step(.92,p.x)*step(p.y,.08)*step(.5,fract(tm*1.5));}
 return c;}
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
void vertex(){vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=((place_inv*MODEL_MATRIX)*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));
 if(v_k==36){float t=UV.y*UV.y,ph=floor(v_w.x*5.+.5)*1.7;float dy=t*(.03*sin(TIME*1.3+ph)+.015*sin(TIME*2.9+ph*1.3));VERTEX+=(inverse(MODEL_MATRIX)*vec4(0.,0.,-dy,0.)).xyz;}}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void surface(vec3 w,vec3 n,vec2 uv,int k,float tm,float bt,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float alpha,inout float refl,inout float ao,inout vec3 N){

 vec3 V=normalize(eye-w);N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);
 if(k==31){base=concrete(q,abs(N.z)>.5?0.:1.);gloss=.06;}
 else if(k==32){base=concrete(q,0.)*.62;float wet=smoothstep(.5,.72,fbm(q*.4+5.));gloss=.35+.9*wet;sh=60.+80.*wet;refl=.05+.3*wet;base*=1.-.35*wet;}
 else if(k==30){vec3 t=texture(decor,uv).rgb;base=mix(concrete(q,1.),vec3(.72,.76,.8)*(.75+.25*vn(q*40.)),t.r*smoothstep(.2,.55,fbm(q*5.)+.25));gloss=.06;}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==12){base=vec3(.012,.014,.018);gloss=1.2;sh=120.;refl=.5;}
 else if(k==27){float f=fract(w.z/.085),rib=sin(f*3.1416);base=vec3(.10,.115,.14)*(.45+.6*rib)*(.8+.3*fbm(q*vec2(3.,9.)))*(.7+.3*smoothstep(0.,.8,w.z));gloss=.35*rib;sh=30.;}
 else if(k==33){float s=h(floor(q*46.+vn(q*11.)*3.)),rib=uv.y>50.?abs(fract(q.x/.2)-.5):1.;base=vec3(.36,.39,.42)*(.84+.2*s)*(.72+.4*fbm(q*2.3));
  float sm=abs(fract(uv.x/1.2)-.5)*1.2;base*=.6+.4*smoothstep(0.,.012,sm);if(uv.y>50.)base*=.6+.5*smoothstep(0.,.3,rib);gloss=.55;sh=40.;refl=.12;}
 else if(k==34){base=vec3(.03);gloss=1.6;sh=90.;refl=1.;}
 else if(k==35){vec2 g=q/vec2(.06,.03);float d=min(abs(fract(g.x+g.y)-.5),abs(fract(g.x-g.y)-.5)),wr=1.-smoothstep(.07,.13,d),fw=fwidth(g.x)+fwidth(g.y);
  alpha=mix(wr,.36,smoothstep(.35,1.1,fw));base=vec3(.025,.027,.03);gloss=.9;sh=30.;}
 else if(k==36){float e=min(uv.x,1.-uv.x),ed=smoothstep(.1,0.,e),sc=fbm(vec2(al*40.,w.z*1.5));alpha=.26+.34*ed+.2*smoothstep(.55,.8,sc)*uv.y+.12*sc;
  base=vec3(.50,.66,.86)*(.7+.5*sc);gloss=1.4*(.4+sc);sh=22.;}
 else if(k==37){float var=floor(uv.x*.5),seed=floor(uv.y*.25),lit;vec2 p=vec2(uv.x-2.*var,uv.y-4.*seed);vec3 c=crt(p,var,seed,vec2(al,w.z),tm,bt,lit);
  vec2 e=min(p,1.-p);float vg=smoothstep(0.,.07,e.x)*smoothstep(0.,.09,e.y),ln=fwidth(p.y)*240.;c*=mix(.72+.28*sin(p.y*240.*6.2832),.86,smoothstep(.25,.6,ln));
  c*=(.9+.1*sin(tm*47.+seed*5.))*(1.-.22*smoothstep(.12,0.,abs(fract(p.y*.8-tm*.23+seed*.37)-.5)));
  emit=(c*1.25+vec3(.012,.02,.03))*vg*lit;base=vec3(.015,.018,.02);gloss=.9;sh=80.;refl=.16;}
 else if(k==38){vec2 id=floor(uv),f=fract(uv);float fr=fract(bt),bar=floor(bt/8.),pat=mod(bar,4.),on;vec2 cc=id-vec2(2.5,3.5);
  if(pat<.5)on=mod(id.x+id.y+floor(bt),2.);else if(pat<1.5)on=step(.5,fract((max(abs(cc.x),abs(cc.y))-floor(bt))/3.+.01));else if(pat<2.5)on=step(abs(id.y-mod(floor(bt*2.),8.)),.5)+step(abs(id.x-mod(floor(bt),6.)),.5);else on=step(.55,h(id+floor(bt*2.)));
  on=min(on,1.);float hq=h(id+bar*3.);vec3 colr=hq<.45?vec3(.08,.30,1.):hq<.75?vec3(.25,.75,1.):hq<.9?vec3(.80,.92,1.):vec3(.42,.22,1.);
  float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),fm=smoothstep(.03,.045,e),tb=.6+.4*(exp(-pow((f.x-.28)*6.,2.))+exp(-pow((f.x-.72)*6.,2.)));
  float lv=mix(.07,1.,on)*(.5+.5*pow(1.-fr,2.));emit=colr*lv*tb*(.6+.4*smoothstep(0.,.2,e))*fm*1.7*(.9+.1*vn(uv*30.));base=mix(vec3(.11,.12,.13),vec3(.03),fm);gloss=1.;sh=90.;refl=.12;}
 else if(k==39){base=concrete(q,1.);vec2 p=uv*2.-1.;p.x*=1.9;float t=tm*.35,r=length(p),a=atan(p.y,p.x),rr=r*2.6-t*.9;
  float ring=smoothstep(.2,.0,abs(fract(rr)-.5)-.16)*step(.42,fract(a/6.2832*3.+floor(rr)*.37+t*.15*(mod(floor(rr),2.)*2.-1.)));
  vec2 g=p*3.+vec2(t*.6,sin(t)*.4);float gr=smoothstep(.06,.0,min(abs(fract(g.x)-.5),abs(fract(g.y)-.5)))*.35*step(1.1,r+.4*sin(t*.7));
  float sw=smoothstep(.04,0.,abs(fract(p.x*.25+t*.2)-.5))*.8,bx=step(.86,h(floor(p*vec2(5.,4.))+floor(bt)))*.6;
  float mk=smoothstep(0.,.02,uv.x)*smoothstep(1.,.98,uv.x)*smoothstep(0.,.03,uv.y)*smoothstep(1.,.97,uv.y);
  emit=(vec3(.2,.5,1.)*ring+vec3(.6,.8,1.)*(gr+sw)+vec3(.45,.3,1.)*bx+vec3(.015,.03,.08))*mk*(base*3.+.04)*1.5;gloss=.06;}
 else if(k==40){int i=int(uv.x+.5);emit=EM[i]*uv.y;base=vec3(0.);}
 else if(k==41){float f=pow(abs(dot(N,V)),1.6);emit=EM[int(uv.x+.5)]*f*uv.y*.16*(.7+.3*vn(w.xy*3.+tm*.3));alpha=0.;base=vec3(0.);}
 else if(k==42){base=vec3(.028,.028,.03)*(.7+.6*vn(q*160.));gloss=.25;sh=20.;}
 else if(k==43){vec2 g=fract(q/.014)-.5;float hole=smoothstep(.34,.22,length(g)),lod=smoothstep(.4,1.2,fwidth(q.x)/.014);vec2 c=fract(uv)-.5;float cone=smoothstep(.42,.4,length(c))*(.5+.5*smoothstep(.1,.12,length(c)));
  float rim=smoothstep(.03,.0,abs(length(c)-.4))+.6*smoothstep(.02,.0,abs(length(c)-.11));base=mix(vec3(.05,.052,.056)*(1.-.75*hole),vec3(.032),lod)+vec3(.05,.055,.065)*(cone+rim)*mix(hole,.35,lod);gloss=.5;sh=30.;}
 else if(k==44){base=vec3(.60,.56,.45)*(.82+.2*fbm(q*5.))*(1.-.3*smoothstep(.5,.8,fbm(q*2.+3.)));gloss=.2;sh=20.;}
 else if(k==45){float sc=vn(vec2(q.x*3.,q.y*90.))*vn(q*vec2(60.,4.));base=vec3(.15,.165,.19)*(.6+.55*fbm(q*2.5))*(.85+.4*sc);
  vec2 g=vec2(q.x/1.2,q.y);float sm=abs(fract(g.x)-.5)*1.2;base*=.55+.45*smoothstep(0.,.008,sm);vec2 rv=vec2(sm-.035,(fract(q.y/.2)-.5)*.2);base+=vec3(.12)*smoothstep(.014,.008,length(rv));gloss=.8;sh=28.;refl=.1;}
 else if(k==46){vec2 g=q/.05,id=floor(g),f=fract(g)-.5;float o=mod(id.x+id.y,2.);vec2 e=o<.5?f:f.yx;float lz=smoothstep(.5,.3,abs(e.x)*4.+abs(e.y)*1.25),lod=smoothstep(.3,1.,fwidth(g.x));
  base=vec3(.13,.14,.155)*(.7+.75*mix(lz,.3,lod))*(.8+.3*fbm(q*1.5));gloss=.5+.6*mix(lz,.3,lod);sh=40.;refl=.06;}
 else if(k==47){float s=step(.5,fract((q.x+q.y)/.16));base=mix(vec3(.03),vec3(.72,.52,.04),s)*(.55+.5*fbm(q*9.));gloss=.15;}
 else if(k==48){vec3 c=EM[int(uv.x+.5)];base=c*.12;emit=c*.1*uv.y;gloss=1.3;sh=70.;refl=.25;}
 else if(k==49){vec2 g=q/.2;g.x+=.5*floor(g.y);float tuft=smoothstep(0.,.25,length(fract(g)-.5));base=vec3(.06,.065,.08)*(.55+.45*tuft);gloss=.8;sh=22.;}
 else if(k==50){float r=floor((uv.x+.5)/256.),g=uv.x-r*256.,vr=floor((uv.y+.5)/65536.),t=uv.y-vr*65536.,b=floor((t+.5)/256.);int kd=int(t-b*256.+.5);vec3 c=vec3(r,g,b)/255.;base=c;gloss=.12;sh=24.;
  bool gold=c.r>.6&&c.g>.35&&c.g<.5&&c.b<.3,seat=c.r>.45&&c.r<.56&&c.g<.3;
  if(kd==1){gloss=.35;}else if(kd==2){base=mix(base,vec3(.45),.3);gloss=1.1;sh=60.;refl=.35;}else if(kd==3){gloss=.6;sh=45.;refl=.12;}
  else if(kd==4){base=vr<.5?vec3(.015,.07,.52):vr<1.5?vec3(.62,.64,.68):vec3(.012,.012,.016);gloss=1.5;sh=110.;refl=.45;}
  else if(kd==5){base=vec3(.012,.016,.03);gloss=1.4;sh=120.;refl=.6;}
  else if(kd==6){base=vec3(.25,.01,.01);emit=vec3(.5,.02,.01)*.35;gloss=1.;sh=60.;refl=.2;}
  else if(kd==7){base=vec3(.5,.5,.46);gloss=1.5;sh=90.;refl=.8;}
  if(gold){base=vr<.5?vec3(.5,.52,.56):vr<1.5?vec3(.42,.25,.08):vec3(.4,.02,.02);gloss=.9;sh=50.;refl=.2;}
  if(seat&&kd==0){base=vec3(.03,.03,.035);gloss=.3;}}
 else if(k==51){base=vec3(.018,.018,.02)*(.8+.4*vn(q*90.));gloss=.25;sh=14.;}

 else if(k>=60){vec4 c=PAL[k-60];base=c.rgb;gloss=c.a;sh=30.;}
 
 ao=1.;if(k==31||k==39||k==30)ao*=abs(N.z)<.5?.6+.4*smoothstep(0.,.55,w.z):1.;
 if(k==32){float dw=w.y>0.?min(7.000-abs(w.x),min(w.y+step(abs(w.x),1.300)*9.,20.000-w.y)):1.300-abs(w.x);ao*=.55+.45*smoothstep(0.,.7,dw);}
 }
void fragment(){
 vec3 base=vec3(.5),emit=vec3(0.),N=vec3(0.,0.,1.);float gloss=0.,sh=24.,alpha=1.,refl=0.,ao=1.;
 surface(v_w,v_n,UV,v_k,TIME,TIME*2.3333,base,emit,gloss,sh,alpha,refl,ao,N);
 ALBEDO=lin(clamp(base,0.,1.));
 vec3 V=normalize(eye-v_w);vec3 re=vec3(0.);
 if(refl>0.){float fr=.25+.75*pow(1.-max(dot(V,N),0.),3.);re=env(reflect(-V,N))*refl*fr*(v_k==34?vec3(2.2,2.3,2.4):vec3(1.))*REFL_K;}
 EMISSION=(lin(1.-exp(-emit*1.5))+lin(re))*EMIT_K;
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-gloss),.06,1.):.9;
 SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.2;AO=clamp(ao,0.,1.);AO_LIGHT_AFFECT=AO_K;
}
