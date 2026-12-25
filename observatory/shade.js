// ---------- shaders ----------
// L: point lights (xyz, strength), LC: their colour and reach. DL: downlights (none here). The engine is Elysium's; the room's light is red.
const HM=[-10,-33,38,44];                                                  // the plan covered by the height picture: everything from 0.8 m under the terrace to 2.3 m over it, seen from above
const LIGHTS=`#ifndef SELF
#define SELF 0.
#endif
uniform vec4 L[NL];uniform vec4 LC[NL];uniform vec4 DL[ND];uniform ivec2 cnt;uniform vec4 clip,KEY;uniform vec2 AMBI;uniform vec3 AMBC;uniform highp sampler2D hm;
${FLZ_GLSL}
float hmz(vec2 p){return 2.3-3.1*textureLod(hm,(p-vec2(${HM[0].toFixed(2)},${HM[1].toFixed(2)}))/vec2(${HM[2].toFixed(2)},${HM[3].toFixed(2)}),0.).r;}
// the light that is everywhere: in the room the red lamps thrown back by the walls and the dome, outside the starlight and the city's glow
vec3 amb(vec3 N){return AMBC*mix(AMBI.x,AMBI.y,.5+.5*N.z)*.62;}
float occ(vec3 w,vec3 N){if(w.z>2.2||w.z<-3.)return 1.;vec2 hq=(w.xy-vec2(${HM[0].toFixed(2)},${HM[1].toFixed(2)}))/vec2(${HM[2].toFixed(2)},${HM[3].toFixed(2)});if(hq.x<.01||hq.y<.01||hq.x>.99||hq.y>.99)return 1.;vec2 p=w.xy+N.xy*.07;float a=0.;for(int i=0;i<8;i++){float t=float(i)*2.399,q=i<4?.09:.26;a+=smoothstep(.03,.30,hmz(p+vec2(cos(t),sin(t))*q)-w.z)*(i<4?.15:.10);}return 1.-a*mix(.55,.95,max(N.z,0.));}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<cnt.x;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l),q=r2/(LC[i].w*LC[i].w);if(q>=1.)continue;l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*(1.-q)*(1.-q);if(a<.002)continue;
  d+=LC[i].rgb*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 return d;}
// the picture's own colour: the night's blue out of doors, a little red haze in the room; then the tone curve
uniform float HAZE;
vec3 tone(vec3 c){c=1.-exp(-c*1.5);c=pow(c,vec3(1.03,1.0,.97));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.92);return mix(c,c*c*(3.-2.*c),.28);}
bool outAt(vec3 w){return length(w.xy)>${(RD+.1).toFixed(2)}||length(w-vec3(0.,0.,${DCZ.toFixed(3)}))>${(DS+WT*.45).toFixed(3)};}
vec3 grade(vec3 c,vec3 w,vec3 eye){float dd=length(eye-w);bool o=outAt(w);float f=1.-exp(-dd*(o?.0045:.018));c=mix(c,o?vec3(.030,.040,.068):vec3(.05,.012,.010),f*HAZE);return tone(c);}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;uniform vec4 hg;out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;
void main(){w=vec3(hg.x+(a.x-hg.x)*hg.z-(a.y-hg.y)*hg.w,hg.y+(a.x-hg.x)*hg.w+(a.y-hg.y)*hg.z,a.z);n=vec3(b.x*hg.z-b.y*hg.w,b.x*hg.w+b.y*hg.z,b.z);uv=c;k=int(d+.5);gl_Position=vp*vec4(w,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform sampler2D decor,stars,land,live;uniform float tm,dimK,skyRot,fogA,scrOn;uniform int mode;out vec4 frag;
${LIGHTS}
// what a polished surface sees: the night sky above, dark land below; in the room the red walls
vec3 env(vec3 R){bool o=outAt(w);if(o){float u=R.z;return mix(vec3(.004,.005,.008),vec3(.03,.035,.06),smoothstep(-.2,.3,u))+vec3(.25,.15,.08)*.2*pow(max(0.,1.-abs(u-.02)*6.),4.);}
 return mix(vec3(.10,.02,.015),vec3(.25,.05,.03),smoothstep(-.4,.4,R.z))*dimK;}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
const vec3 CP[11]=vec3[11](vec3(.86,.83,.77),vec3(.02,.018,.018),vec3(.13,.08,.05),vec3(.93,.91,.86),vec3(.20,.24,.19),vec3(.5,.24,.12),vec3(.42,.07,.06),vec3(.05,.07,.16),vec3(.72,.66,.52),vec3(.52,.36,.20),vec3(.95,.92,.84));
// the sky by direction: the stars turned about the pole (latitude ${LAT/D2R} degrees, the pole to the north), the land below the horizon; the fog
const float SL=${sin(LAT).toFixed(5)},CL=${cos(LAT).toFixed(5)};
// the top of the fog seen from above it: a grey-blue floor of cloud, lumpy, lit from under where the city is (lnd: the land's lights, blurred)
vec3 fogCol(vec3 D,vec3 lnd){float e=max(-D.z,.004);vec2 p=D.xy/(e+.015);float n=fbm(p*.9+vec2(3.1,7.7)),n2=fbm(p*3.3);return (vec3(.068,.076,.098)+lnd*.38)*(.78+.32*n+.12*n2)+vec3(.02,.02,.025)*exp(-e*14.);}
vec3 sky(vec3 D){vec3 col;float el=asin(clamp(D.z,-1.,1.));
 if(D.z>-.002){vec3 P=vec3(0.,CL,SL),E=vec3(1.,0.,0.),Q=cross(P,E);float b=asin(clamp(dot(D,P),-1.,1.)),l=atan(dot(D,Q),dot(D,E))-skyRot;vec2 q=vec2(fract(l/6.2831853),.5-b/3.14159265);
  float x1=dFdx(q.x),x2=dFdx(fract(q.x+.5)),y1=dFdy(q.x),y2=dFdy(fract(q.x+.5));col=textureGrad(stars,q,vec2(abs(x1)<abs(x2)?x1:x2,dFdx(q.y)),vec2(abs(y1)<abs(y2)?y1:y2,dFdy(q.y))).rgb*1.15;
  // the night itself: black overhead, a deep blue lower down
  float az=atan(D.y,D.x);col+=mix(vec3(.022,.032,.066),vec3(.003,.005,.013),smoothstep(0.,.55,D.z));
  // the city's glow: Port Aurelia to the south-east across the strait (about -60 degrees), a little over the bay to the east, the school's lights faint to the north-east
  float ca_=(az+1.05)/.42,cb_=(az+.3)/.5,city=exp(-ca_*ca_)+.35*exp(-cb_*cb_);col+=vec3(.17,.10,.055)*city*exp(-D.z*14.)+vec3(.035,.045,.075)*exp(-D.z*7.)+vec3(.04,.045,.06)*exp(-D.z*45.);   // visual-places: the last of the haze lies on the horizon, no line
  // the fog's top, at the horizon, lit from under by the city
  col=mix(col,fogCol(D,vec3(.06,.035,.02)*city*1.5),fogA*exp(-max(D.z,0.)*60.)*.85);
  col*=1.-.4*fogA*exp(-D.z*25.);
  // as the night goes the mist off the fog climbs the sky: by two it is a pale band a hand high over the horizon (and at the foot of the slit)
  float mh=.30*smoothstep(.35,1.,fogA);col=mix(col,fogCol(vec3(D.xy,-.03),vec3(.05,.03,.015)*city)*1.15,smoothstep(mh,mh-.16,D.z)*.8*smoothstep(.35,.8,fogA));}
 else{float e=-el;vec2 q=vec2(fract(atan(D.y,D.x)/6.2831853),sqrt(clamp(e/${LANDDOWN.toFixed(4)},0.,1.)));vec3 lnd=texture(land,q).rgb;float az=atan(D.y,D.x),ca_=(az+1.05)/.42,cb_=(az+.3)/.5,city=exp(-ca_*ca_)+.35*exp(-cb_*cb_);col=lnd*1.2+(vec3(.17,.10,.055)*city+vec3(.035,.045,.075))*exp(-e*45.)+vec3(.04,.045,.06)*exp(-e*45.);
  vec3 glw=textureLod(land,q,6.).rgb;
  // fog: by eleven a little over the sea; by two everything below, the city a glow underneath it
  float sea=smoothstep(.4,.9,cos(atan(D.y,D.x)-3.4)),f=clamp((fogA-.14)*1.32+sea*.2*(1.-fogA)*exp(-e*20.),0.,1.)*smoothstep(-.002,.03,e);col=mix(col,fogCol(D,glw*2.4),f);}
 return col;}
void main(){
 if(dot(vec4(w,1.),clip)<0.)discard;if(mode==3){frag=vec4(0.,0.,0.,1.);return;}
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float nv=max(dot(V,N),0.),fr=pow(1.-nv,4.);vec3 base=vec3(.5),emit=vec3(0.),refl=vec3(0.),sc=vec3(1.);float gloss=0.,sh=24.,sheen=0.,alpha=1.;
 if(k==72){vec3 c=sky(normalize(w-eye));if(length(eye.xy)<6.)c*=3.2;frag=vec4(tone(c),1.);return;}   // seen through the slit from the dark room, the stars are bright
 else if(k==70){vec2 p=uv;bool great=length(w.xy-vec2(${GREAT[0].toFixed(2)},${GREAT[1].toFixed(2)}))<${(HALL.DR+1).toFixed(2)};vec2 cc=great?vec2(${GREAT[0].toFixed(2)},${GREAT[1].toFixed(2)}):vec2(0.);float z0=great?${(HZ0+HALL.DH+.3).toFixed(2)}:${(WALLH+.05).toFixed(2)};
  if(w.z>z0){// the dome: painted steel plates, twenty-four ribs, a seam every metre up, rust run down from the seams; dull sheen
   vec2 d=w.xy-cc;float a=atan(d.y,d.x)*${(24/(2*Math.PI)).toFixed(4)},fa=abs(fract(a)-.5),rib=smoothstep(.47,.495,fa),hz=abs(fract((w.z-z0)*1.1)-.5),seam=smoothstep(.46,.49,hz)*.6;
   float run=smoothstep(.42,.5,fa)*smoothstep(.35,1.,fbm(vec2(a*9.,w.z*1.6)))*.5+smoothstep(.55,.9,fbm(vec2(a*2.3,w.z*.7)))*.25;
   base=vec3(.72,.73,.74)*(.9+.12*fbm(w.xy*.6+w.z))*(1.-.35*rib-.18*seam)*(1.-.3*run)+vec3(.05,.025,.0)*run;gloss=.35;sh=26.;refl=env(reflect(-V,N))*(.04+.25*fr);}
  else{float s=fbm(p*1.3),st=smoothstep(.5,1.,fbm(vec2(p.x*3.,w.z*.4)));base=vec3(.80,.79,.76)*(.92+.1*s)*(1.-.22*st*smoothstep(3.,0.,w.z-z0+${WALLH.toFixed(1)}))*(1.-.12*smoothstep(.8,0.,w.z));gloss=.1;sh=20.;}}   // the white drum, weathered
 else if(k==71){vec2 p=uv;float seam=smoothstep(.02,.0,abs(fract(p.x/1.2)-.5)-.48)+smoothstep(.02,.0,abs(fract(p.y/1.2)-.5)-.48);base=vec3(.16,.155,.15)*(.9+.15*fbm(p*2.))*(1.-.35*min(seam,1.));gloss=.25;sh=30.;}   // the dome inside: painted steel plates
 else if(k==73){vec2 p=w.xy;vec2 c=fract(p/vec2(.9,.6)+vec2(.5*floor(p.y/.6),0.)),id=floor(p/vec2(.9,.6)+vec2(.5*floor(p.y/.6),0.));float j=min(min(c.x,1.-c.x),min(c.y,1.-c.y)),g=fbm(p*3.);
  if(abs(N.z)<.5){p=vec2(w.x+w.y,w.z);g=fbm(p*2.);c=fract(p/vec2(.7,.35));j=min(min(c.x,1.-c.x),min(c.y,1.-c.y));}base=vec3(.42,.39,.34)*(.8+.25*h(id))*(.85+.3*g)*(1.-.45*smoothstep(.05,.0,j));gloss=.12;sh=16.;}   // stone flags, the walls coursed
 else if(k==74){vec2 p=w.xy;float g=vn(p*38.),g2=fbm(p*.9),pat=smoothstep(.55,.75,fbm(p*.35+3.));base=vec3(.11,.11,.115)*(.8+.35*g)*(.8+.4*g2)*(1.-.25*pat);   // the parking: old asphalt, patched
  float bx_=fract((p.x-4.65)/3.3),line=step(p.y,-14.45)*step(-19.9,p.y)*step(p.x,24.6)*step(4.5,p.x)*smoothstep(.022,.012,min(bx_,1.-bx_)*3.3);
  line=max(line,step(4.5,p.x)*step(p.x,24.6)*smoothstep(.07,.04,abs(p.y+19.95)));line*=.75+.25*fbm(p*7.);base=mix(base,vec3(.62,.62,.58),line*.8);gloss=.12+.1*pat;sh=24.;}
 else if(k==75){vec2 q=uv;float bar=step(abs(q.x-.5),.012)+step(abs(q.y-.5),.015)+step(q.x,.03)+step(.97,q.x)+step(q.y,.04)+step(.96,q.y);emit=vec3(1.,.13,.05)*(.9+.3*fbm(q*6.))*1.4*(1.-min(bar,1.));base=vec3(.02);gloss=1.;sh=120.;refl=env(reflect(-V,N))*.3*fr;}   // the window, lit red
 else if(k==77){vec2 p=w.xy;float g=fbm(p*.12),g2=vn(p*5.),g3=fbm(p*.03+7.),steep=smoothstep(.85,.6,N.z);   // the mountain: dry grass on the top, chaparral down the sides, grey rock where it is steep
  vec3 grass=mix(vec3(.15,.14,.11),vec3(.11,.12,.09),g),brush=mix(vec3(.08,.10,.07),vec3(.12,.13,.09),g)*(.6+.7*smoothstep(.3,.7,fbm(p*.5))),rk=vec3(.24,.23,.21)*(.8+.4*fbm(p*.8));
  float top=smoothstep(-4.,-.5,w.z);base=mix(mix(brush,grass,top*.8+.2*g3),rk,steep*.6)*(.85+.25*g2);gloss=.02;
  // visual-places (24 Dec): from the terrace the slopes read as California hills at night: pale dry grass in the hollows and on the shoulders, dark
  // stands of chamise and manzanita in drifts across them, their edges ragged, a little shadow under each drift
  {float dr=fbm(p*.055+vec2(5.,9.))+.18*vn(p*.6),stand=smoothstep(.50,.58,dr),edge=smoothstep(.47,.50,dr)*(1.-stand);
   vec3 dry=mix(vec3(.27,.25,.19),vec3(.21,.2,.15),vn(p*.4))*(.85+.3*vn(p*2.3)),chap=vec3(.035,.05,.034)*(.7+.6*vn(p*1.7));
   float far_=smoothstep(14.,40.,length(w-eye));base=mix(base,mix(mix(dry,chap,stand),rk,steep*.55)*(.9+.2*g2),far_*.85);base*=1.-.25*edge*far_;}
  // w3-mountain: close to, the summit's cover reads as itself: pale dry wild oats in combed tufts (lit straw in the lamps, silver in the starlight),
  // worn paths of bare decomposed granite, loose stones, a little green where the fog drips under the shrubs
  float dd=length(w-eye),near=smoothstep(45.,6.,dd);if(near>0.){
   vec2 a=vec2(p.x*.8+p.y*.6,-p.x*.6+p.y*.8);float comb=vn(a*vec2(9.,55.)+fbm(p*.7)*4.),tuft=smoothstep(.35,.75,vn(p*2.7+g*2.)),bare=smoothstep(.56,.70,fbm(p*.33+11.))*top;
   vec3 straw=mix(vec3(.29,.26,.19),vec3(.22,.21,.16),vn(p*1.3))*(.55+.75*comb)*(.75+.35*tuft),soil=vec3(.27,.245,.215)*(.8+.3*vn(p*7.));
   float st=smoothstep(.82,.9,vn(p*13.))*(.5+.5*bare);soil=mix(soil,vec3(.36,.35,.33),st);
   vec3 nb=mix(straw,soil,bare);nb=mix(nb,vec3(.07,.10,.06)*(.7+.6*comb),smoothstep(.62,.8,fbm(p*.9+3.))*(1.-bare)*.5);
   base=mix(base,mix(nb,rk,steep*.6),near*mix(.45,1.,top));}}
 else if(k==78){vec2 p=w.xy;float b=floor(p.x/.14),t=fract(p.x/.14);base=vec3(.20,.12,.075)*(.75+.35*h(vec2(b,floor(p.y/2.4+h(vec2(b,1.))))))*(.9+.15*fbm(vec2(p.x*2.,p.y*.3)));base*=1.-.5*smoothstep(.04,.0,min(t,1.-t));gloss=.35;sh=50.;refl=env(reflect(-V,N))*(.02+.2*fr);}   // the floor: old boards
 else if(k==79){vec2 p=uv;base=vec3(.70,.64,.55)*(.92+.08*fbm(p*3.))*(1.-.25*smoothstep(.5,0.,w.z));gloss=.05;sh=10.;}   // the wall inside: old cream paint
 else if(k==80){base=pow(texture(decor,uv).rgb,vec3(2.0))*1.05;gloss=.08;sh=20.;}                                            // pictures and paper
 else if(k==81){vec2 p=w.xy;float g=vn(p*30.),g2=fbm(p*.5);base=vec3(.075,.075,.08)*(.8+.4*g)*(.8+.4*g2);gloss=.15;sh=30.;   // the road: asphalt, white edges, a double yellow line
  float u=uv.x,edge=smoothstep(.07,.04,abs(u-.32))+smoothstep(.07,.04,abs(u-6.48)),mid=smoothstep(.05,.03,abs(abs(u-3.4)-.12));float wear=.65+.35*fbm(vec2(u*3.,uv.y*.5));
  if(uv.y>.01)base=mix(base,vec3(.66,.66,.62),edge*wear*.85),base=mix(base,vec3(.62,.48,.12),mid*wear*.8);}
 else if(k==82){base=vec3(.025,.026,.028);gloss=.45;sh=60.;refl=env(reflect(-V,N))*(.04+.3*fr);}                              // iron, black paint
 else if(k==83){vec3 t=texture(live,vec2(uv.x,uv.y)).rgb;vec2 c=uv-.5;float bulge=1.-dot(c,c)*1.4;emit=t*1.6*scrOn*bulge+vec3(.01,.03,.015)*scrOn;base=vec3(.01);gloss=1.4;sh=160.;refl=env(reflect(-V,N))*(.05+.4*fr);}   // the screen
 else if(k==84){emit=vec3(1.,.12,.05)*2.2*dimK;base=vec3(0.);}                                                                // red glass, lit
 else if(k==85){vec2 q=uv;float pan=smoothstep(.0,.01,abs(q.x-.5)-.36)+smoothstep(.0,.01,abs(q.y-.5)-.43);base=vec3(.06,.10,.08)*(1.-.25*min(pan,1.))*(.85+.2*fbm(q*vec2(4.,9.)));gloss=.4;sh=50.;}   // the door: steel, old green paint
 else if(k==86){vec2 p=w.xy*40.+w.z*40.;float r=abs(sin(p.x+sin(p.y*.5)*1.5));base=vec3(.30,.30,.32)*(.75+.3*r)*(.85+.2*fbm(w.xz*9.));gloss=.02;sheen=.3;}   // wool
 else if(k==87){float t=uv.y*3.+.5;int ty=int(t);vec3 f=ty==0?vec3(.10,.15,.075):ty==1?vec3(.14,.165,.13):ty==2?vec3(.11,.14,.08):vec3(.06,.10,.08);   // leaves: oak, grey pine, chaparral, fir
  {vec3 q=w*5.5;N=normalize(N+.85*(vec3(vn(q.xy),vn(q.yz+3.1),vn(q.zx+7.3))-.5));}   // visual-places: the leaves' own facets, not the blob's
  float c=fbm(w.xy*1.7+w.z*1.3),c2=vn(w.xy*9.+w.z*7.),c3=vn(w.xy*23.+w.z*19.);base=f*(.7+.5*uv.x)*(.5+.65*c)*(.55+.6*c2)*(.5+.75*c3*c3+.25*c3)*(.55+.55*max(N.z,0.));gloss=.05;sh=10.;sheen=.35;}   // visual-places: tops lit by the sky, the clumps broken up
 else if(k==88){base=vec3(.13,.11,.095)*(.7+.5*fbm(vec2(w.z*3.,w.x+w.y)));gloss=.02;}                                               // bark
 else if(k==89){{vec3 q=w*1.4,q2=w*4.;N=normalize(N+.55*(vec3(vn(q.xy),vn(q.yz+3.1),vn(q.zx+7.3))-.5)+.3*(vec3(vn(q2.xy),vn(q2.yz+5.),vn(q2.zx+9.))-.5));}vec2 p=w.xy+w.z;   // visual-places: the granite's own planes and pits, not a smooth blob
float g=fbm(p*1.1),cr=smoothstep(.04,.0,abs(fbm(p*.6+uv.x*9.)-.5)),li=smoothstep(.2,.9,fbm(p*.25));base=vec3(.30,.29,.26)*(.7+.25*uv.x)*(.75+.4*g)*(1.-.5*cr)*mix(.8,1.1,li);base=mix(base,vec3(.06,.08,.05),smoothstep(.65,.8,N.z)*.5*fbm(p*3.));gloss=.06;sh=12.;}   // grey rock, lichen on top
 else if(k==90){vec2 p=vec2(w.x+w.y,w.z);float s=fbm(p*1.6),st=smoothstep(.55,1.,fbm(vec2(p.x*2.,p.y*.35)));base=vec3(.66,.62,.54)*(.9+.12*s)*(1.-.2*st)*(1.-.2*smoothstep(1.2,-.4,w.z));gloss=.05;sh=12.;}   // old stucco, a warm cream
 else if(k==91){vec2 q=uv;float bar=step(abs(fract(q.x)-.5),.03)+step(abs(fract((w.z-q.y)*1.6)-.5),.04);base=vec3(.012,.014,.02)*(1.-.5*min(bar,1.));gloss=1.2;sh=90.;refl=env(reflect(-V,N))*(.25+.6*fr);
  if(q.x>${(HALL.L*.8).toFixed(1)}&&q.x<${(HALL.L*.95).toFixed(1)}&&w.z<2.4)emit=vec3(1.,.72,.42)*.55*(1.-.6*min(bar,1.))*(.8+.3*fbm(w.xy*3.));}   // the hall's windows: dark glass, glazing bars; one left lit at the far end
 else if(k==92){base=vec3(.05,.05,.055);gloss=.1;}
 else if(k==41){float s=uv.x*61.7,tw=pow(.5+.5*sin(s+dot(V,vec3(31.,47.,23.))+tm*.6),10.);emit=vec3(1.,.95,.9)*(.06+1.6*tw);base=vec3(.4,.4,.42);gloss=2.;sh=60.;}
 else if(k==45){base=CP[int(uv.x+.5)];gloss=uv.y*1.1;sh=mix(16.,160.,uv.y);refl=env(reflect(-V,N))*uv.y*(.025+.35*fr);}
 else if(k==38){base=vec3(.30,.19,.05);refl=env(reflect(-V,N))*vec3(1.,.70,.28)*1.3;gloss=2.6;sh=140.;sc=vec3(1.,.82,.5);}
 else if(k==47){base=vec3(.02,.025,.03);refl=env(reflect(-V,N))*(.10+.7*fr);gloss=1.8;sh=320.;}
 else if(k==52){emit=vec3(1.,.80,.42)*3.2;base=vec3(0.);}
 else if(k==56){base=vec3(.30,.30,.31);refl=env(reflect(-V,N))*vec3(1.35,1.4,1.5)*1.2;gloss=2.4;sh=120.;}
 else if(k==6){emit=vec3(1.,.86,.66)*2.2;base=vec3(0.);}
 float fz=flz(w),ao=1.;
 if(k!=6&&k!=52&&k!=84&&k!=75){if(abs(N.z)<.5)ao=.74+.26*smoothstep(0.,.5,w.z-fz);ao*=occ(w,N);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);if(k==77||k==87||k==88)d+=vec3(.26,.16,.085)*max(0.,dot(N,vec3(.45,-.78,.43)));   // visual-places: Port Aurelia's glow, south-east, on what faces it
 vec3 col=base*(amb(N)+d)*ao+sp*sc*gloss*ao+emit+refl*ao+base*d*sheen*pow(1.-nv,2.)*ao;
 // far down the mountain everything goes into the sky's own picture of the land (no edge); the fog lies on the low ground, coming up toward the top as the night goes
 if(k==77||k==81||k>=87&&k<=89){vec3 D=normalize(w-eye);float dd=length(w-eye),far=smoothstep(170.,560.,dd),fz2=mix(-420.,-3.5,pow(fogA,1.3));
  float fg=max(far,clamp((fogA-.14)*1.32,0.,1.)*smoothstep(-3.,-110.,w.z)*.9+smoothstep(fz2+3.,fz2-8.,w.z)*.95);frag=vec4(mix(grade(col,w,eye),tone(sky(D)),clamp(fg,0.,1.)),alpha);return;}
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
uniform vec3 FILL;
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base=vec3(.5);float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1){base*=skin;gloss=.16;sh=16.;}if(k==2){base*=hair;gloss=.13;sh=12.;}if(k==3){base*=.78;gloss=.25;}}
 ${W_MAT}if(fem>2.5&&k==2){N=normalize(N+V*.9);gloss=.07;}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.),ao=.66+.34*smoothstep(0.,.8,w.z-flz(w));
 // faces and clothes must be readable: people get more of the soft light than the furniture does, and a little light from where the camera is (FILL)
 vec3 col=base*(amb(N)*2.2+d*1.05+FILL*max(dot(N,V),0.))*ao+sp*gloss+(base*.6+.035)*rim*(amb(N)*1.8+d)*.9;frag=vec4(grade(col,w,eye),1.);}`);
const charDepth=program(CHVS,`in vec3 w;out vec4 frag;void main(){frag=vec4(0.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
