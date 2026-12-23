// ---------- shaders ----------
// L: point lights (xyz, strength), LC: their colour and reach. DL: downlights (xyz, strength), each a soft cone straight down.
const HM=[-11,-14,22,37];                                                  // the plan covered by the height picture: everything up to 2.3 m, seen from above
const LIGHTS=`#ifndef SELF
#define SELF 0.
#endif
uniform vec4 L[NL];uniform vec4 LC[NL];uniform vec4 DL[ND];uniform ivec2 cnt;uniform vec4 clip,KEY;uniform vec2 AMBI;uniform highp sampler2D hm;
float flz(vec3 w){return w.y<-4.3?-.15:0.;}
float hmz(vec2 p){return 2.3-2.4*textureLod(hm,(p-vec2(${HM[0].toFixed(2)},${HM[1].toFixed(2)}))/vec2(${HM[2].toFixed(2)},${HM[3].toFixed(2)}),0.).r;}
// the light that is everywhere: in the club white cloth throws it back from all sides, out in the street it is the sky's and the lamps'
vec3 amb(vec3 N){return mix(vec3(.92,.82,.68)*AMBI.x,vec3(.86,.82,.80)*AMBI.y,.5+.5*N.z)*.62;}   // (polish 23 Dec) warm: the white cloth throws back 2700 K light
float occ(vec3 w,vec3 N){if(w.z>2.2)return 1.;vec2 p=w.xy+N.xy*.07;float a=0.;for(int i=0;i<8;i++){float t=float(i)*2.399,q=i<4?.09:.26;a+=smoothstep(.03,.30,hmz(p+vec2(cos(t),sin(t))*q)-w.z)*(i<4?.15:.10);}return 1.-a*mix(.55,.95,max(N.z,0.));}
float keysh(vec3 w,vec3 N){if(KEY.w<.5||w.z>2.1)return 1.;vec3 p=w+N*.06,d=KEY.xyz-p;p+=d*SELF/length(d);float top=min(1.,(2.25-p.z)/max(d.z,.05)),s=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<14;i++){float t=(float(i)+j)/14.;t=t*t*(top-.004)+.004;vec3 q=p+d*t;s=max(s,smoothstep(0.,.03+.35*t,hmz(q.xy)-q.z));}return 1.-.88*s;}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);float ks=-1.;
 for(int i=0;i<cnt.x;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l),q=r2/(LC[i].w*LC[i].w);if(q>=1.)continue;l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*(1.-q)*(1.-q);if(a<.002)continue;if(distance(L[i].xyz,KEY.xyz)<.02){if(ks<0.)ks=keysh(w,N);a*=ks;}
  d+=LC[i].rgb*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 float ds=-1.;
 for(int i=0;i<cnt.y;i++){vec3 l=DL[i].xyz-w;if(l.z<=0.)continue;float r2=dot(l,l);l*=inversesqrt(r2);float a=DL[i].w*smoothstep(.70,.94,l.z)/(1.+r2*.16);if(a<.004)continue;
  if(ds<0.){ds=1.;if(w.z<2.){vec2 p=w.xy+N.xy*(.08+SELF*.6);ds-=.22*(smoothstep(.04,.2,hmz(p)-w.z)+smoothstep(.04,.2,hmz(p+vec2(.06,.02))-w.z)+smoothstep(.04,.2,hmz(p-vec2(.06,.02))-w.z)+smoothstep(.04,.2,hmz(p+vec2(-.02,.06))-w.z));}}a*=ds;
  vec3 c=vec3(1.,.76,.50);d+=c*a*max(dot(N,l)*.8+.2,0.);sp+=c*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 return d;}
// the picture's own colour: a pale haze in the club (the fog off the water), the night's blue out in the street; then the tone curve
uniform float HAZE;
vec3 grade(vec3 c,vec3 w,vec3 eye){float dd=length(eye-w);bool o=w.y<-.05&&eye.y<.5;float f=1.-exp(-dd*(o?.028:.016));c=mix(c,o?vec3(.030,.036,.062):vec3(.40,.34,.27)*HAZE,f);
 c=1.-exp(-c*1.42);c=pow(c,vec3(1.04,1.0,.96));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.9);return mix(c,c*c*(3.-2.*c),.30);}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;uniform vec4 hg;out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;
void main(){w=vec3(hg.x+(a.x-hg.x)*hg.z-(a.y-hg.y)*hg.w,hg.y+(a.x-hg.x)*hg.w+(a.y-hg.y)*hg.z,a.z);n=vec3(b.x*hg.z-b.y*hg.w,b.x*hg.w+b.y*hg.z,b.z);uv=c;k=int(d+.5);gl_Position=vp*vec4(w,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform sampler2D decor,city;uniform float tm,dimK,skyRot;uniform int mode;uniform vec4 MO[NM],MA[NM];out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
// what a polished surface sees: in the club pale floor, the band of white cloth and the cove's light, the dark dome; outside the wet night
vec3 env(vec3 R){float u=R.z;if(w.y<-.05){vec3 c=mix(vec3(.01,.012,.02),vec3(.05,.06,.10),smoothstep(-.4,.1,u));c+=vec3(1.,.62,.3)*.35*pow(max(0.,1.-abs(u-.12)*5.),6.);return c;}
 vec3 c=mix(vec3(.18,.15,.12),vec3(.68,.60,.50),smoothstep(-.6,.05,u));c=mix(c,vec3(.02,.03,.07),smoothstep(.30,.62,u));c+=vec3(1.,.80,.52)*.55*pow(max(0.,1.-abs(u-.30)*7.),4.);return c*dimK;}
const vec3 CP[11]=vec3[11](vec3(.86,.83,.77),vec3(.02,.018,.018),vec3(.13,.08,.05),vec3(.93,.91,.86),vec3(.45,.55,.48),vec3(.5,.24,.12),vec3(.42,.07,.06),vec3(.05,.07,.16),vec3(.8,.74,.6),vec3(.52,.36,.20),vec3(.95,.92,.84));
const vec2 RC=vec2(${RC[0].toFixed(2)},${RC[1].toFixed(2)});
// the stars on the dome: the projector stands over the middle of the pool; its picture (paintSky) is looked up by direction from there, turned with the night
vec3 stars(vec3 p){vec3 d=normalize(p-vec3(RC,1.6));float az=atan(d.y,d.x)-skyRot,el=asin(clamp(d.z,0.,1.)),u=az/6.2831853;vec2 q=vec2(fract(u),1.-el/1.5707963);
 float x1=dFdx(fract(u)),x2=dFdx(fract(u+.5)),y1=dFdy(fract(u)),y2=dFdy(fract(u+.5));return textureGrad(city,q,vec2(abs(x1)<abs(x2)?x1:x2,dFdx(q.y)),vec2(abs(y1)<abs(y2)?y1:y2,dFdy(q.y))).rgb;}
// the aquarium: deep blue, light coming down through it, fish going by at three depths
vec3 tank(vec3 p,vec3 V){float a=atan(p.y-RC.y,p.x-RC.x);if(a<0.)a+=6.2831853;float s=a*9.6,z=p.z;vec3 c=mix(vec3(.004,.03,.07),vec3(.03,.22,.36),smoothstep(.4,3.7,z));
 c+=vec3(.08,.30,.40)*pow(max(0.,sin(s*2.3+sin(z*1.3+tm*.3)*1.2+tm*.15)),18.)*smoothstep(1.,3.6,z)*.7;
 float f=0.;for(int i=0;i<9;i++){float fi=float(i),dir=mod(fi,2.)<.5?1.:-1.,sp=.25+.12*fract(fi*.37),y0=.9+fi*.29,xc=31.1+mod(fi*3.7+dir*tm*sp,14.)-7.,sz=.10+.06*fract(fi*.71);
  vec2 e=vec2((s-xc)/(sz*2.2),(z-y0-.08*sin(tm*.7+fi))/sz);float body=1.-smoothstep(.7,1.,length(e)),tx=-dir*e.x-1.,tail=step(0.,tx)*step(tx,.6)*step(abs(e.y),tx*.9);f=max(f,max(body,tail));}
 c=mix(c,vec3(.006,.02,.035),f*.85);
 float b=pow(fract(z*.7-tm*.25+h(vec2(floor(s*3.),0.))),30.)*step(.86,h(vec2(floor(s*3.),1.)));c+=vec3(.6,.8,1.)*b*.5;return c;}
void main(){
 if(dot(vec4(w,1.),clip)<0.)discard;if(mode==3){frag=vec4(0.,0.,0.,1.);return;}
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x,nv=max(dot(V,N),0.),fr=pow(1.-nv,4.);vec2 q=vec2(al,w.z);vec3 base=vec3(.5),emit=vec3(0.),refl=vec3(0.),sc=vec3(1.);float gloss=0.,sh=24.,sheen=0.,alpha=1.;
 if(k==60){vec2 p=w.xy;float s=fbm(p*3.1),sp=step(.82,h(floor(p*90.)));base=vec3(.82,.785,.72)*(.93+.08*s)-sp*.12;vec2 c=fract(p/1.2);float j=min(min(c.x,1.-c.x),min(c.y,1.-c.y));base*=1.-.10*smoothstep(.006,.0,j*1.2);   // white terrazzo in big squares
  gloss=.55;sh=90.;if(mode==2)alpha=.10+.38*pow(1.-nv,3.);else refl=env(reflect(-V,N))*(.02+.25*fr);}
 else if(k==61){vec2 p=w.xy;vec2 g=vec2(fbm(p*1.7+tm*.07),fbm(p*1.7-tm*.06+3.1))-.5;N=normalize(vec3(g*.10,1.));nv=max(dot(V,N),0.);fr=pow(1.-nv,5.);   // the water: still, a little stirred
  float r=length(p-RC),cs=pow(abs(sin(fbm(p*2.6+tm*.12)*9.)),6.);base=mix(vec3(.010,.05,.06),vec3(.03,.14,.17),smoothstep(3.,.0,r))*.8;emit=vec3(.06,.26,.32)*(.40+.55*cs)*(r<3.2?1.:.55);
  gloss=1.6;sh=400.;if(mode==2)alpha=.38+.5*fr;else refl=env(reflect(-V,N))*(.05+.6*fr);}
 else if(k==62){float ang=atan(w.y-RC.y,w.x-RC.x);bool wl=abs(N.z)<.5&&w.y>2.4;float x=wl?ang*${RR.toFixed(2)}:al;vec3 t=wl?vec3(-sin(ang),cos(ang),0.):vec3(1.,0.,0.);   // white cloth hung in folds
  float ph=x*11.+1.7*sin(x*2.3)+.6*sin(w.z*.7),f=sin(ph),f2=sin(x*27.+2.*sin(x*5.1));base=vec3(.93,.86,.76)*(.80+.13*f+.05*f2);if(abs(N.z)<.5)N=normalize(N+t*.35*cos(ph));
  // (polish 23 Dec) gold uplights at the foot of the cloth every 18 degrees (hall.js puts the brass cans there): a pool of light opening up the folds
  float up=0.;if(wl){float t2=(ang<0.?ang+6.2831853:ang)/6.2831853*20.,dx=(fract(t2)-.5)*3.016,wd=.2+.24*w.z;up=exp(-dx*dx/(wd*wd))*(1.3/(1.+w.z*.5))*smoothstep(4.25,2.6,w.z)*smoothstep(0.,.12,w.z);}
  emit=(vec3(1.,.60,.24)*.62*up*(.72+.28*f)+vec3(1.,.80,.58)*.05*(1.-.4*f)*smoothstep(4.3,.5,w.z))*dimK;sheen=.5;gloss=.08;sh=8.;}
 else if(k==63){base=vec3(.010,.012,.028);emit=stars(w);gloss=.05;}
 else if(k==64){emit=tank(w,V);base=vec3(0.);refl=env(reflect(-V,N))*(.03+.4*fr);gloss=1.;sh=300.;}
 else if(k==65){base=vec3(.89,.85,.79);gloss=1.;sh=110.;refl=env(reflect(-V,N))*(.03+.45*fr);}
 else if(k==66){vec2 p=w.xy;float pud=smoothstep(.45,.75,fbm(p*.35+2.)),g=vn(p*40.);base=vec3(.065,.062,.065)*(.8+.4*g)*(1.-.45*pud);gloss=mix(.5,1.6,pud);sh=mix(60.,500.,pud);
  if(mode==2)alpha=.08+.48*pud*(.3+.7*pow(1.-nv,2.));else refl=env(reflect(-V,N))*(.05+.6*fr)*(.3+pud);}
 else if(k==67){vec2 p=w.xy/.6;vec2 c=fract(p);float j=min(min(c.x,1.-c.x),min(c.y,1.-c.y));base=vec3(.34,.33,.31)*(.85+.25*h(floor(p)))*(1.-.4*smoothstep(.03,.0,j));gloss=.35;sh=40.;if(mode==2)alpha=.06+.2*pow(1.-nv,3.);}
 else if(k==68){float cz=w.z/.62,row=floor(cz),cx=w.x/1.24+.5*mod(row,2.),r=max(step(.965,fract(cz)),step(.982,fract(cx))*.8),bl=fbm(vec2(floor(cx),row)*3.1);   // (w3-mountain) ashlar: staggered blocks, each its own shade, weathered darker low down and under the cornice
  base=vec3(.62,.60,.56)*(.86+.12*fbm(w.xz*1.3)+.1*bl)*(1.-.32*r)*(1.-.12*smoothstep(2.,0.,w.z-1.2))*(1.-.1*smoothstep(9.6,10.5,w.z));N=normalize(N+vec3(0.,0.,.25)*(fract(cz)<.06?-1.:0.));gloss=.15;sh=20.;emit=vec3(1.,.88,.72)*.05*smoothstep(7.,0.,w.z)*(.7+.3*sin(w.x*.8));}
 else if(k==69){emit=vec3(1.,.78,.52)*2.3;base=vec3(0.);}
 else if(k==71){vec2 c=vec2(w.x/1.7,w.z/2.6),f=fract(c),i=floor(c);float lit=step(.55,h(i+vec2(floor(w.x/24.),3.))),win=step(.18,f.x)*step(f.x,.78)*step(.22,f.y)*step(f.y,.7);base=vec3(.06,.06,.07)*(.8+.3*h(vec2(floor(w.x/18.),1.)));
  emit=win*lit*mix(vec3(1.,.62,.28),vec3(.95,.8,.6),h(i))*(.22+.3*h(i+7.));if(win>.5&&lit<.5)base=vec3(.02,.025,.035);}
 else if(k==75){int t=int(uv.y+.5);vec3 ST[8]=vec3[8](vec3(.66,.63,.57),vec3(.62,.58,.5),vec3(.6,.57,.53),vec3(.64,.6,.55),vec3(.56,.53,.48),vec3(.66,.61,.52),vec3(.03,.032,.035),vec3(.12,.13,.16));base=ST[t]*uv.x;
  if(t<6&&abs(N.z)<.3){float cz=w.z/.42,j=step(fract(cz),.07),hh=abs(N.x)>.5?w.y:w.x,jv=step(fract(hh/.95+.5*floor(cz)),.035);base*=(1.-.45*max(j,jv))*(.93+.14*h(vec2(floor(cz),floor(hh/.95+.5*floor(cz)))));}gloss=t==6?.6:.08;sh=t==6?40.:16.;}
 else if(k==76){if(uv.x<.01){base=vec3(.04,.05,.07);gloss=1.;sh=200.;refl=env(reflect(-V,N))*(.05+.5*fr);}else{base=vec3(0.);emit=mix(vec3(1.05,.7,.36),vec3(1.15,.5,.15),uv.y>.75?1.:0.)*uv.x*2.0*(1.+.25*h(floor(w.xz*1.3)));}}
 else if(k==72){vec3 D=normalize(w-eye);float e=max(D.z,0.);emit=mix(vec3(.05,.04,.06),vec3(.004,.006,.016),smoothstep(0.,.5,e))+vec3(.06,.035,.02)*exp(-e*9.);base=vec3(0.);
  // (polish 23 Dec) west down the street: the approach to Ascension Bridge, its lamps climbing north out of sight, the floodlit orange tower's glow behind the club
  float az=atan(D.y,D.x);if(az<0.)az+=6.2831853;if(az>2.9&&az<3.5){float t=clamp((3.36-az)/.3,0.,1.),le=.012+.07*t*t;
   emit+=vec3(1.,.62,.28)*pow(max(0.,1.-abs(D.z-le)/.0028),2.)*pow(.5+.5*cos(az*700.),10.)*2.2*step(3.08,az)*step(az,3.36);
   emit+=vec3(.42,.14,.04)*exp(-pow((az-3.04)/.07,2.))*exp(-e*5.)*.5;}}
 else if(k==73){base=vec3(.44,.43,.41);gloss=.3;sh=30.;}
 else if(k==74){float a_=atan(w.y-RC.y,w.x-RC.x)*${RR.toFixed(2)};base=vec3(.84,.83,.81)*(1.-.6*smoothstep(.012,.0,abs(fract(a_/.62)-.5)-.0));gloss=.4;sh=60.;}
 else if(k==77){int i=int(uv.x+.5);vec3 BC[6]=vec3[6](vec3(.62,.30,.06),vec3(.12,.36,.12),vec3(.70,.74,.70),vec3(.50,.05,.06),vec3(.08,.18,.45),vec3(.78,.56,.16));vec3 c=BC[i];   // coloured glass, lit from the shelf under it
  base=c*.2;emit=c*(.22+.6*pow(1.-abs(N.z),2.)*smoothstep(.2,.9,fract(w.z/.45+.2)))*dimK;gloss=2.;sh=220.;refl=env(reflect(-V,N))*(.06+.6*fr);}
 else if(k==78){int i=int(uv.x+.5);vec3 PC[10]=vec3[10](vec3(.98,.93,.84),vec3(.93,.58,.64),vec3(.85,.62,.22),vec3(.62,.08,.10),vec3(.10,.40,.42),vec3(.58,.45,.72),vec3(.97,.86,.66),vec3(.06,.06,.08),vec3(.16,.30,.12),vec3(.98,.80,.80));base=PC[i];   // party colours: icing, blush, gold, red, teal, lilac, cream, black, leaf, pale pink
  gloss=uv.y;sh=mix(16.,220.,min(uv.y,1.));refl=env(reflect(-V,N))*uv.y*(.03+.45*fr);if(i==2){base=vec3(.30,.19,.05);refl=env(reflect(-V,N))*vec3(1.,.70,.28)*.9*uv.y;sc=vec3(1.,.82,.5);}
  if(i==8){float lf=vn(w.xy*38.+w.z*29.);base*=.6+.7*lf;gloss=.15;}if(uv.y>1.1)emit=base*.05*dimK;}
 else if(k==79){vec3 t=texture(decor,uv).rgb;emit=t*2.4;base=vec3(.02,.018,.015);gloss=.5;sh=60.;}
 else if(k==41){float s=uv.x*61.7,tw=pow(.5+.5*sin(s+dot(V,vec3(31.,47.,23.))+tm*.6),10.),t2=pow(.5+.5*sin(s*1.7+dot(N,V)*9.),3.);emit=vec3(1.,.95,.9)*(.06+1.6*tw+.3*t2);base=vec3(.4,.4,.42);gloss=2.;sh=60.;}
 else if(k==45){base=CP[int(uv.x+.5)];gloss=uv.y*1.1;sh=mix(16.,160.,uv.y);refl=env(reflect(-V,N))*uv.y*(.025+.35*fr);}
 else if(k==38){base=vec3(.30,.19,.05);refl=env(reflect(-V,N))*vec3(1.,.70,.28)*1.3;gloss=2.6;sh=140.;sc=vec3(1.,.82,.5);}
 else if(k==47){base=vec3(.02,.025,.03);refl=env(reflect(-V,N))*(.10+.7*fr);gloss=1.8;sh=320.;}
 else if(k==52){emit=vec3(1.,.80,.42)*3.2;base=vec3(0.);}
 else if(k==56){base=vec3(.30,.30,.31);refl=env(reflect(-V,N))*vec3(1.35,1.4,1.5)*1.2;gloss=2.4;sh=120.;}
 else if(k==6){emit=vec3(1.,.86,.66)*2.2;base=vec3(0.);}
 float fz=flz(w),ao=1.;bool flr=k==60||k==67||k==66;
 if(k!=63&&k!=69&&k!=72&&k!=6&&k!=52&&k!=79){if(abs(N.z)<.5)ao=.74+.26*smoothstep(0.,.5,w.z-fz);ao*=occ(w,N);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(amb(N)+d)*ao+sp*sc*gloss*ao+emit+refl*ao+base*d*sheen*pow(1.-nv,2.)*ao;
 frag=vec4(grade(col,w,eye),alpha);}`);
// depth only: the rooms and the furniture first, so that the shaders above run once for each pixel; and the same into the height picture
const depthPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;uniform mat4 vp;uniform vec4 hg;out vec3 w;invariant gl_Position;void main(){w=vec3(hg.x+(a.x-hg.x)*hg.z-(a.y-hg.y)*hg.w,hg.y+(a.x-hg.x)*hg.w+(a.y-hg.y)*hg.z,a.z);gl_Position=vp*vec4(w,1.);}`,`in vec3 w;uniform vec4 clip;out vec4 frag;void main(){if(dot(vec4(w,1.),clip)<0.)discard;frag=vec4(0.);}`);
/*#crowd.glsl.js*/
const CHVS=`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;${W_VDECL}
uniform mat4 vp,model;uniform vec4 B[126];out vec4 vk;out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){${W_VPOS}vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(ap,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);vk=mt/255.;gl_Position=vp*W;}`;
const charPr=program(CHVS,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;${W_DECL}
#define SELF .34
${LIGHTS}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base=vec3(.5);float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1){base*=skin;gloss=.16;sh=16.;}if(k==2){base*=hair;gloss=.13;sh=12.;}if(k==3){base*=.78;gloss=.25;}}
 ${W_MAT}if(fem>2.5&&k==2){N=normalize(N+V*.9);gloss=.07;}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.),ao=.66+.34*smoothstep(0.,.8,w.z-flz(w));
 // faces and clothes must be readable: people get more of the room's soft light than the furniture does; the white room lights them from all sides
 vec3 col=base*(amb(N)*2.4+d*1.05+vec3(.13,.13,.14)*max(dot(N,V),0.))*ao+sp*gloss+(base*.6+.035)*rim*(amb(N)*1.8+d)*.9;frag=vec4(grade(col,w,eye),1.);}`);
const charDepth=program(CHVS,`in vec3 w;out vec4 frag;void main(){frag=vec4(0.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
// the fog over the water: soft sheets a hand's breadth to half a metre over the pool and the channel, drifting; added on top of the picture
const mistPr=program(`layout(location=0) in vec3 a;uniform mat4 vp;out vec3 w;void main(){w=a;gl_Position=vp*vec4(a,1.);}`,`in vec3 w;uniform vec3 eye;uniform float tm,amt;uniform vec4 clip;out vec4 frag;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec2 p=w.xy*.55+vec2(tm*.05,tm*.03)+w.z*3.;float f=vn(p)*.6+vn(p*2.3-tm*.04)*.4,r=length(w.xy-vec2(${RC[0].toFixed(1)},${RC[1].toFixed(1)}));
 float edge=smoothstep(3.6,2.2,r)+smoothstep(7.6,8.4,r)*smoothstep(9.6,9.0,r)*.9,a=smoothstep(.35,.8,f)*edge*amt*(1.-smoothstep(0.,.7,w.z))*smoothstep(.0,.12,w.z),near=smoothstep(.5,2.5,distance(eye,w));
 frag=vec4(vec3(.85,.92,1.)*a*.10*near,1.);}`);
const mistVao=gl.createVertexArray();{gl.bindVertexArray(mistVao);const v=[];for(const z of [.08,.22,.38,.55]){const s=10.2;v.push(-s,RC[1]-s,z,s,RC[1]-s,z,s,RC[1]+s,z,-s,RC[1]-s,z,s,RC[1]+s,z,-s,RC[1]+s,z)}gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}
