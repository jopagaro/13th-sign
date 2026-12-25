// ---------- shaders: what the wing's walls, its furniture and its people share ----------
// Daylight indoors is measured once, at build time (bake.mjs): for points 30 cm apart, how much light arrives and mostly from where (gA, gB). The sun itself is live, through a shadow map of the building.
const LIGHTS=`uniform vec3 sunD,sunC,chars[NC],gO,gS;uniform vec4 fogC,WN[NW],WQ[NW],morn,eveC;uniform float expo,doorK,libK;uniform highp sampler3D gA,gB;uniform highp sampler2DShadow sm;uniform mat4 smM;
// daylight that has gone round the building more often than the measurement follows, and the lanterns: nowhere in a school at half past three is black. The library (y < -4.36) has its own measured light
const vec3 FILL=vec3(.31,.275,.225);
// the Great Hall and the entrance hall (greathall.js, fix-school-2) have their own measured light, as the library has
bool ghIn(vec3 w){return w.y>4.38&&w.z<7.99&&w.x>22.38||w.x>28.42&&w.z<4.1&&abs(w.y)<4.25;}
// ---- chapel (fix-school-2): its own measured light, stacked over the wing's (chapel.js chapelGLSL) ----${chapelGLSL(0)}
// ---- athletic (fix-school-2): the Athletic Building's, stacked over those (athletic.js athGLSL) ----${athGLSL(0)}
// ---- clock room (fix-school-2): the clock room's, beside the Long Room's (clockroom.js ckGLSL0), and the time its dials show ----${ckGLSL0()}
void grid(vec3 w,vec3 N,out vec3 c,out vec3 d){float gk;vec3 p=athGrid(w+N*.17,clockGrid(w+N*.17,chapelGrid(w+N*.17,(w+N*.17-gO)*gS,gk),gk),gk);c=texture(gA,p).rgb;c*=c*GMAX*gk;d=texture(gB,p).xyz*4.-2.;}
float h3(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn3(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y);}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 c,d;grid(w,N,c,d);float l=length(d);float lb=w.y<-4.36&&w.z<8.04||ghIn(w)||ckIn(w)?.25:1.;vec3 e=c*max(1.+dot(d,N),.12)*(1.+.35*lb)+FILL*lb*(.8+.2*N.z);sp=c*min(l,1.4)*pow(max(dot(N,normalize(d/max(l,.01)+V)),0.),sh)*.9;sp*=1.+morn.rgb;return e*(lb<1.?(inAth(w)?athTint(w):ckIn(w)?vec3(1.04,1.,.94):vec3(.86,1.,1.26)):vec3(1.))*(1.+morn.rgb);}
// the west door stands in the sun's way until it opens (an afternoon sun only: a morning one comes from the east)
float doorway(vec3 w){if(sunD.x>=0.)return 1.;vec3 q=w+sunD*((20.7-w.x)/sunD.x);return w.x>20.7&&q.z<4.55&&abs(q.y)<1.3?doorK:1.;}
// (what sun gets into the small hall comes in by the library's doors: none when they are shut)
// ---- chapel (fix-school-2): the sun through its stained glass is coloured (TNT, sunC), its dusty air, its door ----${chapelGLSL(1)}
float sunAt(vec3 w){TNT=chTint(w);if(w.y>-4.33&&w.y<-1.9&&w.x>26.88&&w.z<3.1&&libK<.01)return 0.;vec3 p=(smM*vec4(w,1.)).xyz*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 0.;p.z-=.0002;const float e=1./2048.;float s=0.;
 s=texture(sm,vec3(p.xy+vec2(.9,.35)*e,p.z))+texture(sm,vec3(p.xy+vec2(-.35,.9)*e,p.z))+texture(sm,vec3(p.xy+vec2(-.9,-.35)*e,p.z))+texture(sm,vec3(p.xy+vec2(.35,-.9)*e,p.z));return s>0.?s*.25*doorway(w):0.;}
float shade(vec3 w){return 1.;}
float pshade(vec3 w){float s=1.;for(int i=0;i<NC;i++){vec3 r=vec3(.22,.22,.9),p=(w-vec3(chars[i].xy,chars[i].z+.9))/r;if(dot(p.xy,p.xy)>400.)continue;vec3 d=sunD/r;float a=dot(d,d),b=dot(p,d),c=dot(p,p)-1.,q=b*b/a-c;if(q>0.&&(b<0.||c<0.))s*=1.-.85*smoothstep(0.,.45,q);}return s;}
vec3 amb(vec3 w,vec3 N){return vec3(0.);}
// the light in the dusty air under each sunlit window: in coordinates sheared along the sun a view ray crosses the beam between two slabs
vec3 shaft(vec3 e,vec3 w){if(e.y>6.8&&w.y<6.8)e=mix(e,w,(e.y-6.8)/(e.y-w.y));if(e.x<20.4&&w.x>20.4)e=mix(e,w,(20.4-e.x)/(w.x-e.x));vec2 kk=sunD.yz/sunD.x;vec3 d=w-e;float acc=0.;
 for(int i=0;i<NW;i++){if(WQ[i].y<=0.)continue;vec2 h0=e.yz-kk*(e.x-WN[i].x),hd=d.yz-kk*d.x;hd=mix(hd,vec2(1e-5),lessThan(abs(hd),vec2(1e-5)));vec2 lo=vec2(WN[i].y-WN[i].z,WN[i].w),hi=vec2(WN[i].y+WN[i].z,WQ[i].x),a=(lo-h0)/hd,b=(hi-h0)/hd,tn=min(a,b),tf=max(a,b);acc+=max(min(min(tf.x,tf.y),1.)-max(max(tn.x,tn.y),0.),0.)*WQ[i].y;}
 return sunC*acc*length(d);}
// the library's dusty air (library.js): the view ray is followed through the room, and the sun's shadow map says where the sun falls through it, the window bars and all
vec3 airIn(vec3 e,vec3 w,vec3 lo,vec3 hi){vec3 d=w-e,id=1./mix(d,vec3(1e-5),lessThan(abs(d),vec3(1e-5))),a=(lo-e)*id,b=(hi-e)*id,tn=min(a,b),tf=max(a,b);
 float t0=max(max(tn.x,tn.y),max(tn.z,0.)),t1=min(min(tf.x,tf.y),min(tf.z,1.));if(t1<=t0)return vec3(0.);
 float L=length(d)*(t1-t0),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),acc=0.;const int N=16;
 for(int i=0;i<N;i++){vec3 p=e+d*mix(t0,t1,(float(i)+j)/float(N)),q=(smM*vec4(p,1.)).xyz*.5+.5;float s=texture(sm,vec3(q.xy,q.z-.0012));
  if(s>0.)acc+=s*(.45+1.1*vn3(vec2(p.y*1.3+p.x*.35,p.z*1.1-p.x*.2)))*exp(-.03*distance(p,e))*smoothstep(.3,2.6,distance(p,e));}
 return mix(vec3(3.3,2.75,1.9),vec3(3.0,2.8,2.3),morn.w)*acc/float(N)*L*.019;}
// ---- great hall (fix-school-2) ---- the same dusty air in the Great Hall, the library's mirror north of the tower
// ---- athletic (fix-school-2): the Athletic Building's warm air, and its sunlit dust in the gym ----${athGLSL(1)}
vec3 libAir(vec3 e,vec3 w){vec3 c=vec3(0.);if(w.y<-4.3||e.y<-4.3)c+=airIn(e,w,vec3(22.35,-19.6,.3),vec3(34.1,-4.4,7.98));if((w.y>4.38||e.y>4.38)&&min(w.z,e.z)<7.98)c+=airIn(e,w,vec3(22.35,4.4,.3),vec3(34.1,19.6,7.98));if(max(w.z,e.z)>13.2&&min(w.x,e.x)<26.3)c+=airIn(e,w,vec3(20.85,-2.7,13.3),vec3(26.25,2.7,17.95))*.9;return c;}          // clock room (fix-school-2): its dusty air
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*fogC.w);c=mix(c,fogC.rgb,f)+(libAir(eye,w)+chapelAir(eye,w)+athAir(eye,w))*(1.-.9*eveC.w);c=1.-exp(-c*expo);return pow(c,vec3(.95));}`;
// the furniture's own shader takes its light from one function: there the sun is added to the daylight
const LIGHTSF=LIGHTS+`
vec3 lightsF(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=lights(w,N,V,sh,sp);float s=max(dot(N,sunD),0.);if(s>0.)s*=sunAt(w+N*.035)*pshade(w);sp+=sunC*s*.5*pow(max(dot(N,normalize(sunD+V)),0.),sh);return d*.95-vec3(.14,.12,.12)+sunC*s;}
#define lights lightsF
`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;invariant gl_Position;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform sampler2D decor,still;uniform mat4 stillM;uniform float tm,stillK;out vec4 frag;
${LIGHTS}
/*@classroom float h(vec2 p){||// what is outside the glass@*/
// seen through the glass: to the west the quad itself (a picture of it taken at load, hung where its buildings and lawns stand), to the east the forecourt, the avenue and the hills
vec3 outW(vec3 e,vec3 r){float t=(-22.-e.x)/min(r.x,-.02);if(r.z<0.)t=min(t,-e.z/r.z);vec4 p=stillM*vec4(e+r*t,1.);vec2 u=p.xy/p.w*.5+.5;float sd=max(dot(r,sunD),0.);
 vec3 sky=mix(mix(vec3(.86,.83,.74),vec3(.80,.85,.90),morn.w),mix(vec3(.45,.6,.82),vec3(.42,.6,.88),morn.w),smoothstep(-.02,.5,r.z));vec3 c=p.w>0.&&stillK>0.?texture(still,clamp(u,vec2(.002),vec2(.998))).rgb:mix(vec3(.4,.45,.3),sky,smoothstep(-.05,.02,r.z));
 return c*1.08+vec3(.06,.05,.03)+vec3(.9,.7,.4)*pow(sd,20.)+vec3(1.)*pow(sd,420.);}
vec3 outE(vec3 e,vec3 r){float ox=max(r.x,.03),ty=r.y/ox,tz=r.z/ox;vec3 c=mix(vec3(.95,.98,1.),vec3(.36,.56,.95),smoothstep(-.02,.6,tz));
 vec2 p=vec2(e.y+ty*600.,e.z+tz*600.);float rid=20.+50.*fbm(vec2(p.x*.003,3.));c=mix(c,vec3(.50,.58,.62),.9*(1.-smoothstep(rid-3.,rid+3.,p.y)));
 p=vec2(e.y+ty*110.,e.z+tz*110.);c=mix(c,vec3(.23,.30,.20)*(.8+.5*vn(p*1.2)),trees(p,4.6,4.,13.,1.));
 p=vec2(e.y+ty*52.,e.z+tz*52.);float m=smoothstep(.2,.5,fbm(p*.5+3.))*smoothstep(9.5,6.5,p.y+2.*vn(p*.7))*step(.0,p.y);c=mix(c,mix(vec3(.62,.26,.07),vec3(.72,.46,.10),vn(p*.9))*(.6+.7*vn(p*4.)),m*.95);
 if(r.z<0.){float t=-e.z/r.z;vec2 g=e.xy+r.xy*t;float path=smoothstep(3.6,3.2,abs(g.y-.5));vec3 q=mix(vec3(.27,.36,.13)*(.8+.4*vn(g*.6)),vec3(.62,.56,.44),path);c=mix(q,c,smoothstep(120.,420.,t));}float sd=max(dot(r,sunD),0.)*morn.w;return c+vec3(.9,.75,.5)*pow(sd,16.)+vec3(1.)*pow(sd,400.);}
vec3 ashlar(vec2 q,vec3 c){float r=floor(q.y/.34);q.x+=.5*.62*mod(r,2.)+.1*h(vec2(r,4.));float i=floor(q.x/.62);vec2 f=vec2(fract(q.x/.62)*.62,fract(q.y/.34)*.34);float e=min(min(f.x,.62-f.x),min(f.y,.34-f.y));
 return c*(.86+.2*h(vec2(i,r)))*(.9+.16*fbm(q*5.))*(.62+.38*smoothstep(.002,.011,e));}
const vec3 BOOK[16]=vec3[16](vec3(.32,.05,.04),vec3(.06,.16,.09),vec3(.05,.07,.17),vec3(.42,.25,.12),vec3(.22,.12,.06),vec3(.045,.04,.04),vec3(.48,.09,.06),vec3(.25,.24,.10),
 vec3(.20,.05,.08),vec3(.16,.20,.30),vec3(.55,.40,.13),vec3(.05,.19,.19),vec3(.35,.15,.07),vec3(.30,.33,.27),vec3(.70,.64,.48),vec3(.13,.07,.04));
${CK_FRAG}
void main(){
 if(chCut(w,eye))discard;                                                     // chapel (fix-school-2)
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 if(k==37&&(inChapel(w)||inLR(w))){frag=vec4(grade(inLR(w)?lrGlass(w,eye):chGlass(w),w,eye)*mix(1.,.1,eveC.w),1.);return;}         // chapel (fix-school-2): its stained glass; the Long Room's leaded panes
 ${CK_EARLY}
 ${ATH_GLASS}                                                              // athletic (fix-school-2): its steel windows
 if(k==37){vec3 r=-V;vec2 g=w.yz;r=normalize(r+vec3(0.,(vec2(vn(g*7.),vn(g*7.+7.))-.5)*.012));vec3 c=w.x<27.?outW(eye,r):outE(eye,r);c=mix(c,vec3(.8,.78,.7),.10+.10*fbm(g*3.));
  // leaded lights in the great window, plain sashes elsewhere
  if(w.x<21.5||w.y<-4.4&&w.x<22.3||w.y>4.4&&w.x<22.3){vec2 q=mat2(.7071,.7071,-.7071,.7071)*g/.19;vec2 f=abs(fract(q)-.5);c*=1.-.72*smoothstep(.455,.485,max(f.x,f.y));}
  c+=shaft(eye,w)*.4;c=mix(c,c*eveC.rgb+vec3(.004,.006,.014),eveC.w);frag=vec4(c,1.);return;}   // visual-places (24 Dec): eveC, the evening by Play13's clock (../evening.js): the glass goes dark blue, then black
 bool lib=w.y<-3.82&&w.z<8.04;          /* lab-room (25 Dec): Room 10, its prep room and store over the library are the third floor */
float fz=lib?(w.x>31.3&&w.z>3.85?3.9:.3):w.z>7.6?8.1:.3,hz=w.z-fz,al=abs(N.x)>.5?w.y:w.x;int room=lib?2:w.y>4.38&&w.z<7.99&&w.x>22.38?3:w.x>28.42&&w.z<4.1&&abs(w.y)<4.25?4:w.y>3.82||w.x>29.2?1:0;vec3 base=vec3(.5);float gloss=0.,sh=24.,rf=0.,rr=.03;vec3 emit=vec3(0.);
 if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;}
 else if(k==7){base=vec3(.80,.77,.70)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==10){base=vec3(.15,.13,.11)*(.6+.4*smoothstep(.2,.5,abs(fract(w.x/.05)-.5)*2.))*(.8+.4*vn(w.xy*60.));}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.33,.17,.085));gloss=.22;sh=40.;rf=.12;rr=.06;}
 else if(k==16){base=vec3(.82,.79,.72);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);emit=mix(k==18?vec3(.72,.70,.60)*(.8+.3*vn(uv*vec2(5.,2.))):vec3(.10,.11,.12),vec3(.05,.03,.02),bar);base=vec3(0.);gloss=.4;}
 else if(k==29){base=vec3(.025,.02,.02);gloss=.3;}
 else if(k==31){float x=mod(al,.64);base=wood(vec2(w.z,al),vec3(.30,.15,.07))*(hz<.16?1.:hz<1.06?panel(vec2(x,hz-.16),vec2(.64,.9)):panel(vec2(x,hz-1.06),vec2(.64,.44)));gloss=.25;sh=40.;rf=.1;rr=.07;}
 else if(k==32){base=vec3(.80,.75,.62)*(.9+.15*fbm(vec2(al,w.z)*1.7));}
 else if(k==34){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);base=PAL[int(uv.x*16.)]*(.82+.3*vn(q*vec2(260.,180.))*vn(q*40.)+.1*fbm(q*7.));gloss=.05;}
 else if(k==45){float f=sin(al*52.+2.6*sin(w.z*2.1+al*3.));base=PAL[int(uv.x*16.)]*(.6+.4*f*f)*(.9+.2*vn(vec2(al,w.z)*130.));gloss=.05;}
 else if(k==35){base=PAL[int(uv.x*16.)];}
 else if(k==36){base=PAL[int(uv.x*16.)];gloss=.9;sh=50.;rf=.25;rr=.08;}
 else if(k==44){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=wood(vec2(w.z,al),vec3(.36,.19,.09))*panel(q,s);gloss=.3;sh=50.;}
 // 50 the tower's walls in coursed stone, 57 dressed stone, 56 worn treads
 else if(k==50){base=ashlar(vec2(al,w.z),vec3(.64,.57,.45));gloss=.05;}
 else if(k==57){base=vec3(.72,.66,.54)*(.86+.24*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.08;}
 else if(k==56){base=vec3(.60,.56,.49)*(.86+.24*fbm(w.xy*5.))*(abs(N.z)>.5?1.:.8);gloss=.3;sh=40.;rf=.25;rr=.05;}
 // 51 the corridor: pale stone octagons and small dark squares, a dark border along the walls; 55 the hall: large flags, a dark border, and a star with thirteen points
 else if(k==51||k==55){float S=k==51?.42:.62;vec2 q=w.xy/S,f=fract(q)-.5,g=abs(f);vec2 i=floor(q);float d=1.-g.x-g.y,dk=smoothstep(.17,.155,d),e=min(min(.5-g.x,.5-g.y),abs(d-.16)*.7)*S;
  base=vec3(.66,.61,.51)*(.82+.26*h(i))*(.9+.18*fbm(w.xy*3.));base=mix(base,vec3(.13,.13,.14)*(.8+.5*vn(w.xy*9.)),dk);base*=.62+.38*smoothstep(.0015,.006,e);
  if(k==51){float b=1e3;if(w.y>3.9){b=min(w.y-4.6,6.8-w.y);if(w.x>29.2)b=min(6.8-w.y,w.y-.4);b=min(b,w.x-22.45);if(w.x>28.)b=min(b,33.8-w.x);if(w.x>29.2&&w.y<4.6)b=min(b,w.x-29.2);if(w.x>22.7&&w.x<24.1)b=max(b,w.y-4.2);}else if(w.x>29.2)b=min(min(w.y-.4,w.x-29.2),33.8-w.x);float bd=smoothstep(.24,.232,b)*smoothstep(.10,.108,b);base=mix(base,vec3(.15,.15,.16)*(.8+.4*vn(w.xy*8.)),bd);}
  else{vec2 c=w.xy-vec2(24.2,0.);float r=length(c),an=atan(c.y,c.x)*13./6.28318,t=abs(fract(an)-.5)*2.,R=mix(.46,1.16,t);float ring=smoothstep(1.46,1.45,r);
   if(ring>0.){vec3 m=vec3(.15,.15,.17);m=mix(m,(fract(an)<.5?vec3(.72,.64,.47):vec3(.50,.36,.18)),smoothstep(R+.006,R-.006,r));m=mix(m,vec3(.40,.07,.06),smoothstep(.27,.262,r));m=mix(m,vec3(.72,.64,.47),smoothstep(1.46,1.455,r)*smoothstep(1.36,1.365,r));base=mix(base,m*(.86+.2*fbm(w.xy*6.)),ring);}
   float b=min(min(w.x-20.9,28.4-w.x),3.8-abs(w.y));base=mix(base,vec3(.15,.15,.16)*(.8+.4*vn(w.xy*8.)),smoothstep(.42,.41,b)*smoothstep(.2,.21,b));}
  gloss=.5;sh=90.;rf=.7;rr=.02;}
 // 58 the case's green baize, 59 silver, 60 the great doors: oak planks and iron straps
 else if(k==58){base=vec3(.05,.12,.085)*(.8+.4*vn(vec2(al,w.z)*140.));}
 else if(k==59){base=vec3(.52,.52,.53);gloss=1.4;sh=34.;emit=vec3(.10,.10,.11)*(1.+.6*N.z);}
 else if(k==60){float pl=fract(uv.x/.16),e=min(pl,1.-pl)*.16;base=wood(vec2(uv.y,uv.x),vec3(.30,.155,.075))*(.45+.55*smoothstep(0.,.008,e));for(float i=0.;i<3.;i++){float z=.55+i*1.15,s=smoothstep(.05,.046,abs(uv.y-z));base=mix(base,vec3(.05,.05,.055)*(1.+smoothstep(.03,.02,length(vec2(fract(uv.x/.16)*.16-.08,uv.y-z)))),s);}gloss=.2;}

 // the library: 61 its oak strip floor and 65 the gallery's boards, 63 the pale boards let into those, 62 a book (uv.x: which cloth or leather and how it is tooled, uv.y: up its
 // spine, below 0 for its other sides), 66 a run of books on one front, 64 the frosted panes of its doors with the light of the room behind them
 else if(k==61||k==65||k==63){vec2 q=k==61?w.xy:vec2(w.y,w.x-31.45);float wd=k==61?.115:.14,ln=k==61?1.5:2.6,r=floor(q.y/wd);q.x+=ln*h(vec2(r,9.));float i=floor(q.x/ln),e=min(fract(q.y/wd),1.-fract(q.y/wd))*wd,ed=min(e,min(fract(q.x/ln),1.-fract(q.x/ln))*ln),t=h(vec2(i,r));
  vec3 oak=k==63?vec3(.60,.47,.30):k==65?vec3(.32,.20,.115):vec3(.33,.215,.13);base=wood(vec2(q.x*.8+t*7.,q.y*1.2),oak)*(.78+.42*t)*(.55+.45*smoothstep(.0008,.004,ed));gloss=k==63?.25:.45;sh=60.;rf=k==63?.2:.45;rr=.05;}
 else if(k==62||k==66){float id=k==66?floor(al*27.+2.2*vn(vec2(al*7.,uv.x*60.))):0.,f=k==66?fract(al*27.+2.2*vn(vec2(al*7.,uv.x*60.))):.5,u=k==66?h(vec2(id,floor(uv.x*97.))):uv.x;int ci=int(u*16.);float st=fract(u*16.);
  base=BOOK[ci]*(.75+.4*vn(vec2(al*60.,w.z*50.)));if(uv.y>=0.){float v=uv.y;if(k==66){float ht=.80+.2*h(vec2(id,3.));if(v>ht)base=vec3(.03,.02,.015);v/=ht;base*=.45+.55*smoothstep(0.,.12,min(f,1.-f));}
   float g=smoothstep(.012,.004,abs(v-.07))+smoothstep(.012,.004,abs(v-.92));if(st<.55)g+=smoothstep(.01,.003,abs(v-.62))+smoothstep(.01,.003,abs(v-.8));if(st>.3&&st<.6){float l=step(.64,v)*step(v,.78);base=mix(base,vec3(.09,.03,.02),l*.8);g+=l*.35*step(.55,vn(vec2(al*220.,w.z*160.)));}
   base=mix(base,vec3(.72,.54,.22),clamp(g,0.,1.)*(st<.75?1.:.35));}gloss=.18;sh=30.;}
 // ---- great hall (fix-school-2) ---- 67 its oak panelling: linenfold below, raised fields above, fields again on the gallery's front; 68 its oak floor in basket weave;
 // 69 the entrance hall's marble, black and white on the diagonal inside a black border
 else if(k==67&&uv.x<-.5){vec2 q=abs(N.z)>.5?(w.y<16.&&w.y>4.4?w.yx:w.xy):vec2(al,w.z);base=ghOak(q,vec3(.29,.16,.08));          // wing rooms (fix-school-2): figured, waxed oak furniture
  if(N.z>.5)base*=.92+.22*fbm(w.xy*2.6);else base*=mix(.72,1.,smoothstep(0.,.3,hz));gloss=.34;sh=55.;rf=.12;rr=.05;}
 else if(k==67){float u=mod(al,.56),lo=1.3,s=1.;if(hz>.18&&hz<lo){float f=cos((u-.075)/.41*6.2832*2.5);s=panel(vec2(u,hz-.18),vec2(.56,lo-.18))*(u>.1&&u<.46&&hz>.3&&hz<lo-.12?.8+.26*f*f:1.);}
  else if(hz>=lo&&hz<3.16)s=panel(vec2(u,mod(hz-lo,(3.16-lo)*.5)),vec2(.56,(3.16-lo)*.5));else if(hz>=3.16)s=panel(vec2(u,mod(hz-3.16,.5)),vec2(.56,.5));float pi=floor(al/.56);base=ghOak(vec2(w.z*1.1+pi*3.7,al),vec3(.25,.125,.06))*(.9+.2*h(vec2(pi,floor(hz/.95))))*s*mix(.8,1.,smoothstep(0.,.2,hz));gloss=.28;sh=40.;rf=.1;rr=.07;}
 else if(k==68){vec2 q=w.xy/.6,c=floor(q),f=fract(q);bool ew=mod(c.x+c.y,2.)<.5;vec2 g=ew?f:f.yx;float sl=floor(g.y*4.),e=min(min(g.x,1.-g.x)*.6,min(fract(g.y*4.),1.-fract(g.y*4.))*.15),t=h(c*7.+sl);
  base=ghOak(ew?vec2(w.x*1.3+t*7.,w.y*.9):vec2(w.y*1.3+t*7.,w.x*.9),vec3(.36,.22,.12))*(.8+.36*t)*(.55+.45*smoothstep(.0008,.004,e));gloss=.45;sh=60.;rf=.4;rr=.05;
  float lane=max(max(smoothstep(.9,0.,abs(w.x-26.57)),smoothstep(.9,0.,abs(w.x-29.93)))*step(w.y,16.3),smoothstep(1.3,0.,length(w.xy-vec2(24.7,5.)))),edge=smoothstep(.55,0.,min(min(w.x-22.4,34.1-w.x),min(w.y-4.4,19.6-w.y)));          // wing rooms (fix-school-2): worn lanes, dark wax by the walls
  lane*=.45+.55*fbm(w.xy*1.7);base=mix(base,base*vec3(1.2,1.13,1.)+vec3(.03,.025,.015),lane);gloss*=1.-.45*lane;rf*=1.-.5*lane;base*=1.-.3*edge;}
 else if(k==69){vec2 q=mat2(.7071,.7071,-.7071,.7071)*(w.xy-vec2(31.55,0.))/.42,i=floor(q),f=fract(q);float ck=mod(i.x+i.y,2.),e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*.42,v=fbm(w.xy*2.3+i*3.)*.6+.4*vn(w.xy*9.);
  vec3 wh=vec3(.86,.84,.79)*(.9+.12*v)-vec3(.1,.1,.09)*smoothstep(.62,.7,fbm(w.xy*4.+i)),bk=vec3(.05,.05,.055)*(.8+.5*v);base=mix(wh,bk,ck);
  float b=min(min(w.x-28.8,34.3-w.x),4.2-abs(w.y));if(w.x<28.8||b<.3)base=bk*(1.+.4*vn(w.xy*20.));else if(b<.34)base=wh;base*=.7+.3*smoothstep(.0008,.003,w.x<28.8||b<.34?1.:e);gloss=.7;sh=110.;rf=.75;rr=.02;}
 else if(k==64){float e=vn(w.xz*38.)*.5+.5*vn(w.xz*11.);base=vec3(.5,.45,.36);emit=vec3(.62,.47,.28)*(.55+.55*e)*(.8+.3*smoothstep(0.,2.,hz));gloss=.5;sh=60.;}${CHAPEL_MAT}${ATH_MAT}${CK_MAT}                                                                  // chapel (fix-school-2): its materials, k 80..89
 ${CHAPEL_FIX}
 ${ATH_FIX}                                                                     // athletic (fix-school-2)
 float ao=1.;
 if(k==51||k==55||k==56||k==61||k==65||k==68||k==69){for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);if(abs(chars[i].z-w.z)<.5)ao*=1.-.5*smoothstep(.45,.08,d);}}
 if(abs(N.z)<.5)ao*=.74+.26*smoothstep(0.,.35,hz);
 float sn=max(dot(N,sunD),0.);if(sn>.002)sn*=sunAt(w+N*.035);if(sn>.002)sn*=pshade(w);
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(d*ao+sunC*sn)+sp*gloss*ao+emit+sunC*sn*gloss*.5*pow(max(dot(N,normalize(sunD+V)),0.),sh);
 // polished stone and oak hold a dim picture of the windows
 if(rf>0.){vec3 R=reflect(-V,N);for(int i=0;i<NW;i++){float t=(WN[i].x-w.x)/R.x;if(t<.02||int(WQ[i].w+.5)!=room)continue;vec3 q=w+R*t;float b=.02+t*rr*2.;vec2 m=smoothstep(vec2(-b),vec2(b),vec2(WN[i].z-abs(q.y-WN[i].y),min(q.z-WN[i].w,WQ[i].x-q.z)));
   col+=(WN[i].x<26.?mix(vec3(1.25,1.1,.85),vec3(.95,1.,1.05),morn.w):vec3(.75,.85,1.))*WQ[i].z*(1.-.88*eveC.w)*m.x*m.y*rf*(.045+.955*pow(1.-max(dot(N,V),0.),4.))*ao;}}
 col+=inChapel(w)||inLR(w)||inAth(w)?vec3(0.):shaft(eye,w);frag=vec4(grade(col,w,eye),1.);}`);
