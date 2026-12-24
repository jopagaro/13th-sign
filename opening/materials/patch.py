"""Surfaces (school-materials, 23 Dec): how the school's brick, stone, slate, setts, panelling and floors look, rewritten at the source so that every
building that uses them improves at once, the new ones first (the Kitchen Court, the kitchens, the north-west block, the service lane and its arch,
the service yard, Whitcombe House, the forecourt and the founder's plinth, the Athletic Building, the Long Room, the clock room).
opening/build.py calls yard(scene) and wing(scene) LAST, after every other patch module (it swaps whole shader functions and branches by their
first words, so it does not care what the others added round them). Geometry, material numbers and the lights are not touched.

Yard (courtyard/shaders.js, the outdoor shader): k 30 brick, k 32 / 55 dressed stone, k 36 slate, k 35 setts.
Wing (opening/wing/light.glsl.js, the indoor shader): 50 coursed stone, 57 dressed stone, 31 / 44 / 67 panelling, 61 / 65 / 68 oak floors (wear and wax)."""
import os, re

# ---------------------------------------------------------------- the yard ----------------------------------------------------------------
BRICK = r"""// brickwork (school-materials): English garden-wall bond, a header course every fourth; x along the wall, y up. Each brick its own clay and firing
// (reds, a few orange, purple-brown and blue-black ones, the headers darker), sandy faces with iron specks, chipped arrises standing proud of recessed
// lime joints, now and then a newer replacement brick. Returns colour, the surface height in hh; BJ is how much of the point is joint (for moss, salt)
float BJ,BNEW;
vec3 brick(vec2 p,out float hh,float fw){const float CH=.0762;float row=floor(p.y/CH),hd=step(mod(row,4.),.5),L=hd>.5?.1143:.2286,off=hd>.5?.5:mod(row,2.)*.5;
 vec2 q=vec2(p.x/L+off,p.y/CH),id=floor(q)+vec2(0.,hd*31.),f=fract(q);float far=smoothstep(.009,.04,fw),fc=smoothstep(.02,.075,fw),r1=h(id+3.),r2=h(id*1.7+9.),r3=h(id*.61+17.),r4=h(id+41.);
 float jx=min(f.x,1.-f.x)*L,jy=min(f.y,1.-f.y)*CH,e=min(jx,jy)+(vnx(p*vec2(70.,90.)+id*5.)-.5)*.0042*(1.-far);
 float m=smoothstep(.0032,.0068,e),pill=smoothstep(.004,.026,e);BJ=(1.-m)*(1.-far);BNEW=step(.982,r4)*(1.-far);
 vec3 c=r1<.56?vec3(.40,.185,.125):r1<.80?vec3(.46,.235,.145):r1<.93?vec3(.33,.17,.135):r1<.985?vec3(.37,.21,.16):vec3(.19,.115,.11);
 c*=.86+.26*r2;c=mix(c,vec3(.19,.105,.095)*(.85+.3*r3),hd*(.25+.45*r3));                                       // the header courses: burnt ends
 c*=.88+.24*mix(f.x,1.-f.x,step(.5,r3))*(1.-hd);                                                          // fire-flash: one end of a stretcher darker
 c*=(.84+.30*vnx(p*vec2(55.,80.)+id*3.))*(1.-.38*step(.83,vnx(p*240.+id))*(1.-far));                      // sandy face, iron specks
 c=mix(c,vec3(.52,.235,.15)*(.92+.16*r2),BNEW);                                                           // a newer brick, cleaner and redder
 vec3 cf=vec3(.36,.185,.135);c=mix(c,cf,fc*.8);                                                        // far off: the wall's own average
 vec3 mo=vec3(.50,.47,.415)*(.78+.32*vn(p*31.))*(.62+.38*smoothstep(.0,.0032,e));                         // lime mortar, its recess in shadow
 hh=(m*.0075+pill*.0022+.0012*vnx(p*48.+id)*m)*(1.-far);
 c=mix(mix(mo,c,m),mix(mo,cf,.84),far*.6);
 return c*(.78+.44*fbm(p*.45+4.));}
// coursed ashlar for the broad stone faces (school-materials): each block its own bed of stone, a drafted margin, batted tooling across the face,
// worn arrises, the joints fine and dark
vec3 ashlar(vec2 p,out float hh,float fw){float row=floor(p.y/.27);vec2 q=vec2(p.x/.52+h(vec2(row,2.))*.8,p.y/.27),id=floor(q),f=fract(q);
 float far=smoothstep(.02,.09,fw),j=min(min(f.x,1.-f.x)*.52,min(f.y,1.-f.y)*.27)+(vnx(p*55.+id*3.)-.5)*.004*(1.-far),m=mix(smoothstep(.001,.006,j),1.,far);
 float r=h(id),r2=h(id+5.3);vec3 c=mix(vec3(.50,.465,.40),r2<.5?vec3(.54,.48,.385):vec3(.455,.45,.42),abs(r2-.5)*1.4)*(.84+.28*r);
 float tool=vnx(vec2((p.x+p.y*.45)*150.,p.y*7.+id.x)),draft=smoothstep(.04,.034,j)*(1.-far);
 c*=1.+(.08*tool-.04)*(1.-draft)*(1.-far)+.06*draft;c*=1.+.14*smoothstep(.018,.005,j)*m*(1.-far);
 hh=(m*.0032+.0007*tool*(1.-draft)+.0015*smoothstep(.0,.03,j))*(1.-far);
 return c*(.70+.30*m)*(.74+.5*fbm(p*2.6));}
// the true size of a box face from its 0..1 uv (school-materials): how far the point is from the face's nearest edge, in metres; 1 where uv is not 0..1
float faceEdge(vec2 u){vec3 dx=dFdx(w),dy=dFdy(w);vec2 ux=dFdx(u),uy=dFdy(u);float det=ux.x*uy.y-uy.x*ux.y;if(abs(det)<1e-12||any(lessThan(u,vec2(-.001)))||any(greaterThan(u,vec2(1.001))))return 1.;
 vec3 Mu=(dx*uy.y-dy*ux.y)/det,Mv=(dy*ux.x-dx*uy.x)/det;return min(min(u.x,1.-u.x)*length(Mu),min(u.y,1.-u.y)*length(Mv));}
"""

GLASS = r"""// what old glass gives back by day (school-materials): the sky, a rank of redwood trunks with their dark crowns over them, the ground below
vec3 glassEnv(vec3 r,vec2 q){vec3 c=sky(r,0.);if(day<.5)return c;float az=atan(r.y,r.x),t=r.z;c=mix(vec3(.085,.08,.06)*(.85+.3*vn(vec2(az*5.,t*4.))),c,smoothstep(.28,.62,t));float s=az*16.,id=floor(s),f=fract(s)-.5,wd=.12+.16*h(vec2(id,3.)),on=step(.45,h(vec2(id,7.)));
 float trunk=on*smoothstep(wd,wd*.8,abs(f))*smoothstep(.45+.2*h(vec2(id,9.)),.35,t);
 float crown=smoothstep(.12,.34,t+.08*vn(vec2(az*2.5,1.)))*(1.-smoothstep(.55,.85,t+.12*vn(vec2(az*2.,3.))));
 c=mix(c,vec3(.06,.085,.06)*(.85+.3*vn(vec2(az*6.,t*3.))),crown*.8);c=mix(c,mix(vec3(.15,.075,.045),vec3(.30,.15,.09),h(vec2(id,2.)))*(.85+.2*vn(vec2(az*40.,t*3.))),trunk*.9);
 return mix(vec3(.10,.10,.09)*(.8+.4*vn(q*2.)),c,smoothstep(-.12,.04,t));}
"""

K30 = r""" if(k==30||k==120){float sr=0.;if(k==120){float W=par.x,D=par.y,u=uv.x,v=uv.y,cs=.55,cl=floor(u/cs),cx=(cl+.22+.5*h(vec2(cl,par.z)))*cs,on=step(.35,h(vec2(cl,par.z+3.)));   // school-materials: rain runs off a sill or a string course (matRun)
   float L=D*(.35+.65*h(vec2(cl,par.z+5.))),wd=(.02+.035*h(vec2(cl,par.z+7.)))*(1.+1.2*v/D),run=on*smoothstep(wd,wd*.15,abs(u-cx+.018*sin(v*9.+cl*3.)))*smoothstep(L,L*.25,v);
   if(W<3.2){float band=smoothstep(.5,.0,v)*smoothstep(-.05,.2,u)*smoothstep(W+.05,W-.2,u);for(int i=0;i<2;i++){float ex=i==0?.07:W-.07;run=max(run,smoothstep(.06,.01,abs(u-ex+.012*sin(v*8.+float(i))))*smoothstep(D,D*.2,v));}run=max(run*.8,band*.55);}
   sr=clamp(run,0.,1.)*(.55+.45*vn(vec2(u*24.,v*3.+par.z)))*smoothstep(D,D*.55,v);}
  base=brick(wall,hh,fw);N=bump(N,hh);float z=w.z,fr=1.-smoothstep(.02,.12,fw);                                  // school-materials: the brick's weather
  float sx=al*6.3,cl=floor(sx),run=smoothstep(.5,.92,vn(vec2(sx,z*.20+h(vec2(cl,2.))*9.)))*smoothstep(.25,.75,vn(vec2(al*.8,z*.07+3.)));   // rain runs, from copings and sills
  base*=1.-.30*run;base=mix(base,base*vec3(.82,.96,.86),run*.45);
  float ef=smoothstep(.62,.80,fbm(wall*1.15+13.))*smoothstep(3.2,.6,z)*(1.-BNEW);base=mix(base,vec3(.60,.58,.53)*(.85+.25*vn(wall*40.)),ef*(.18+.5*BJ));   // salt bloom
  float tide=.55+.55*fbm(vec2(al*.9,7.)),dmp=smoothstep(tide,tide*.35,z);base*=1.-.30*dmp;                   // rising damp to a ragged line
  float splash=smoothstep(.38,.0,z)*(.6+.4*vn(wall*14.));base=mix(base,base*vec3(.62,.58,.52),splash*.7);   // rain splash at the foot
  float moss=clamp(smoothstep(1.25,.0,z)*smoothstep(.40,.70,fbm(wall*1.9+5.))*(.35+.9*BJ)+smoothstep(.5,.0,z)*.25*BJ,0.,1.)*(1.-.5*BNEW);
  base=mix(base,vec3(.055,.090,.035)*(.65+.7*vn(wall*28.)),moss*.78);hh+=moss*.003*fr;N=bump(N,moss*.003*fr);
  float soot=smoothstep(.55,.85,fbm(wall*.18+21.))*smoothstep(2.5,7.,z);base*=1.-.25*soot;
  base*=1.-.42*sr;base=mix(base,base*vec3(.78,.92,.82),sr*.45);if(k==120&&sr<.015)discard;}
"""

K32 = r""" else if(k==32||k==55){float fr=1.-smoothstep(.02,.1,fw),eM=faceEdge(uv);                                                          // school-materials: dressed stone
  if(abs(N.z)>.6){base=vec3(.48,.45,.39)*(.7+.5*fbm(w.xy*3.));float tl=vnx(vec2((w.x+w.y)*90.,w.y*4.));base*=1.+(.07*tl-.035)*fr;hh=.002*vn(w.xy*40.)+.0006*tl*fr;wet=.12;
   if(N.z>0.){float li=smoothstep(.55,.75,fbm(w.xy*1.6+w.z*3.)),dot_=step(.88,vnx(w.xy*16.+w.z*5.))*fr;                  // tops: moss in patches, lichen in rosettes
    base=mix(base,vec3(.055,.085,.032)*(.7+.6*vn(w.xy*30.)),li*.7);base=mix(base,vec3(.55,.55,.40),dot_*.55*(1.-li));hh+=li*.004*fr;}}
  else base=ashlar(abs(N.x)>.3&&abs(N.y)>.3?vec2(atan(N.y,N.x)*1.2,w.z):wall,hh,fw);
  if(k==55){base*=vec3(1.1,1.04,.95);}
  float ar=smoothstep(.028,.004,eM)*fr,chip=step(.78,vnx(vec2(al+w.z,al-w.z)*38.+w.xy))*ar;                    // the arrises: worn pale, a chip out here and there
  base*=1.+.16*ar-.28*chip;hh+=.006*smoothstep(0.,.03,eM)*fr-.002*chip;
  float st=smoothstep(.55,.8,fbm(vec2(al*3.1,w.z*.35)));base*=1.-.32*st;
  float lic=smoothstep(.70,.82,vnx(vec2(al,w.z)*7.+w.xy*.3))*smoothstep(.6,.3,st)*fr;base=mix(base,vec3(.56,.56,.42)*(.8+.3*vn(vec2(al,w.z)*40.)),lic*.45);   // lichen on the faces too
  base=mix(base,vec3(.12,.15,.08)*(.7+.6*vn(w.xy*9.+w.z*7.)),.55*smoothstep(1.1,0.,w.z)*smoothstep(.35,.6,fbm(wall*1.9)));N=bump(N,hh+.002*vnx(wall*26.)*fr);}
"""

K35 = r""" else if(k==35){ground=true;float row=floor(w.y/.13);vec2 q=vec2(w.x/.21+mod(row,2.)*.5+h(vec2(row,3.))*.4,w.y/.13),id=floor(q),f=abs(fract(q)-.5);float far=smoothstep(.02,.07,fw);   // school-materials: granite setts
  vec2 d=f*vec2(1.05,1.15)+(vec2(vnx(w.xy*31.+id),vnx(w.xy*29.-id))-.5)*.05;float r=h(id),r2=h(id+7.),rc=.13+.06*h(id+11.),e=length(max(d-vec2(.5-rc-.07),0.))+.5-rc-.07,m=smoothstep(.5-.02*h(id+2.),.40,e),dome=1.-dot(d,d)*2.2;
  vec3 c=r<.6?vec3(.25,.24,.23):r<.85?vec3(.225,.225,.235):r<.95?vec3(.28,.25,.225):vec3(.19,.185,.18);c*=(.80+.32*r2)*(.84+.3*vnx(w.xy*140.))*(1.-.3*step(.9,vnx(w.xy*300.))*(1.-far))*(.88+.2*fbm(w.xy*.6+id*.01));
  float lane=clamp(smoothstep(2.4,.4,abs(w.x-1.4+.9*sin(w.y*.21)))*step(30.,w.y)*step(w.y,47.)+smoothstep(1.7,.3,abs(w.y-33.8+.6*sin(w.x*.3)))*step(-25.,w.x)*step(w.x,9.)*step(30.,w.y)*step(w.y,38.),0.,1.)*(.6+.4*fbm(w.xy*.8));   // worn smooth where the carts and feet go
  vec3 jt=mix(vec3(.07,.06,.045),vec3(.05,.09,.035),smoothstep(.4,.7,fbm(w.xy*1.4))*(1.-lane));
  base=mix(mix(jt,c*(.82+.25*dome),m),vec3(.22,.21,.20),far*.6);wet=.5+.25*lane;rough=3.-1.6*lane;gloss=.1+.25*lane;
  hh=(.016*m*clamp(dome,0.,1.)+.002*vnx(w.xy*60.))*(1.-smoothstep(.02,.06,fw));N=bump(N,hh);}
"""

K36 = r""" else if(k==36){float CW=.2,SW=.24,row=floor(uv.y/CW);vec2 q=vec2(uv.x/SW+mod(row,2.)*.5+(h(vec2(row,5.))-.5)*.08,uv.y/CW),id=floor(q),f=fract(q);float far=smoothstep(.03,.12,fw);   // school-materials: Welsh slate
  float r=h(id),r2=h(id+5.3),r3=h(id*1.3+2.),slip=step(.985,r3);f.y=fract(f.y+(r2-.5)*.06+slip*.25);
  vec3 c=r<.58?vec3(.120,.130,.158):r<.84?vec3(.150,.135,.165):r<.95?vec3(.118,.142,.140):vec3(.17,.17,.18);c*=(.78+.42*r2)*(.86+.24*vnx(uv*vec2(14.,40.)+id));c=mix(c,vec3(.14,.145,.165),far*.7);
  float jx=min(f.x,1.-f.x)*SW,tail=smoothstep(.0,.06,f.y),shad=smoothstep(.80,1.,f.y);c*=mix(.55+.45*tail*(1.-.45*shad)*smoothstep(.0,.006,jx),.93,far);
  float mo=smoothstep(.48,.78,fbm(uv*.55+3.)+.25*smoothstep(2.5,0.,uv.y))*(.5+.5*smoothstep(.1,.6,1.-shad))+smoothstep(.006,.0,jx)*.4*smoothstep(.45,.6,fbm(uv*1.3));   // moss, thick at the eaves and in the joints
  float nd=step(.80,vnx(uv*vec2(31.,37.)))*smoothstep(.40,.62,fbm(uv*.4+11.))*(1.-far),li=step(.91,vnx(uv*17.+id*.3))*(1.-far);   // redwood needles; lichen spots
  c=mix(c,vec3(.055,.085,.035)*(.6+.8*vn(uv*25.)),clamp(mo,0.,1.)*.8);c=mix(c,vec3(.16,.075,.04),nd*.7);c=mix(c,vec3(.42,.42,.30),li*.5*(1.-mo));
  base=c*(.82+.36*fbm(uv*.9));gloss=.35*(1.-.7*mo);sh=26.;hh=(.009*(1.-f.y)+.003*mo*vn(uv*40.))*(1.-far);N=bump(N,hh);}
 else if(k==121){float s=(w.x+w.y)/.46,f=fract(s),id=floor(s);vec3 c=vec3(.105,.11,.125)*(.8+.4*h(vec2(id,4.)))*(.85+.3*vn(w.xy*30.+w.z*20.));      // school-materials: blue clay ridge tiles, a lip at each joint
  c*=(.55+.45*smoothstep(0.,.05,f)*smoothstep(1.,.92,f))+.18*smoothstep(.9,1.,f);float mo=smoothstep(.5,.75,fbm(w.xy*2.+w.z));base=mix(c,vec3(.05,.085,.03),mo*.6);gloss=.45;sh=30.;N=bump(N,.006*smoothstep(.9,1.,f)*(1.-smoothstep(.03,.1,fw)));}
"""


MATRUN = """// school-materials: a stain decal 4 mm proud of a brick wall (k 120 draws the same brick and weather, darker where water runs), from zt down D metres
function matRun(ax,pos,dir,a,b,zt,D,s){if(b-a<.1||D<.1)return;PAR=[b-a,D,abs(s)%97];panel(ax,pos,dir,.004,a,b,zt-D,zt,120,[0,0,b-a,D]);PAR=[0,0,0]}
"""


def yard(s):
    s.sub("let seed=11;const rnd=", MATRUN + "let seed=11;const rnd=")
    # the decals go with the panels that cut their own outline: those are left out of the depth pre-pass, which would otherwise hold the decal's depth
    # where it discards and so hide the wall 4 mm behind it (black, close up)
    s.sub("CUTS=new Set([37,38,39,40,49,53])", "CUTS=new Set([37,38,39,40,49,53,120])")
    if os.environ.get('MAT_NORUN'): s.sub("function matRun(ax,pos,dir,a,b,zt,D,s){", "function matRun(ax,pos,dir,a,b,zt,D,s){return;")
    # under every window sill and string course of a brick range; under the copings of the service-lane walls; under the Athletic Building's sills
    a = "mwin(ax,pos,dir,c,f.z,f.w,f.h,(f.lit||[]).includes(i),i*3.1+j*7.7+abs(pos)+abs(a0)*.1,f.tr)"
    s.sub(a, a + ";if((o.mat||BR)===BR)matRun(ax,pos,dir,c-f.w/2-.24,c+f.w/2+.24,f.z-.13,min(1.5,f.z-.25),i*3.1+j*7.7+abs(pos))")
    a = "for(const z of o.strings||[])B(0,.07,a0,a1,z,z+.16,32);"
    s.sub(a, a + "if((o.mat||BR)===BR)for(const z of o.strings||[])matRun(ax,pos,dir,a0+.05,a1-.05,z,1.1,z*7.3+abs(pos)+a0);")
    a = "B(-.36,0,a0,a1,0,h,BR);"
    if s.t.count(a) == 1:
        s.sub(a, a + "matRun(ax,pos,dir,a0,a1,h,min(1.4,h-.3),a0*.37+pos);")
    a = "B(0,.15,a-.06,b+.06,bot-.09,bot,57)}"
    if s.t.count(a) == 1:
        s.sub(a, "B(0,.15,a-.06,b+.06,bot-.09,bot,57);if(bot>.6)matRun(ax,pos,dir,a-.1,b+.1,bot-.09,min(1.4,bot-.2),seed*3.7+a)}")
    # glass: the redwoods in the panes, and old crown glass that is not quite flat
    s.sub("// leaded glass in front of it", GLASS + "// leaded glass in front of it")
    s.sub("vec3 rs=sky(rf,0.);if(day>.5)rs=mix(vec3(.10,.10,.09),rs,smoothstep(-.1,.35,rf.z+.06*vn(q*3.)));", "vec3 rs=glassEnv(rf,q);")
    s.sub("vec3 rf=reflect(-V,normalize(N+.035*(vec3(id,h(vec2(id,3.)),.5)-.5)));float fr=", "vec3 rf=reflect(-V,normalize(N+.035*(vec3(id,h(vec2(id,3.)),.5)-.5)+.009*(vec3(vn(q*7.),vn(q*7.+7.),vn(q*5.+3.))-.5)));float fr=")
    # the ridge: blue clay tiles (k 121) for the square stone rod
    s.sub("rod(P(a0,-depth/2,z+up+.04),P(a1,-depth/2,z+up+.04),.09,32)", "rod(P(a0,-depth/2,z+up+.04),P(a1,-depth/2,z+up+.04),.09,121)")
    # the functions: brick() up to ashlar(), ashlar() up to oak()
    s.cut("// running-bond brickwork: x along the wall", "vec3 oak(vec2 p,vec3 c)", BRICK)
    # the branches, each from its own first words to the next branch's
    s.cut(" if(k==30){base=brick(wall,hh,fw);", " else if(k==32||k==55){", K30)
    s.cut(" else if(k==32||k==55){", " else if(k==31){ground=true;", K32)
    s.cut(" else if(k==35){ground=true;float row=floor(w.y/.13);", " else if(k==34){ground=true;", K35)
    s.cut(" else if(k==36){float row=floor(uv.y/.2);", " else if(k==37){", K36)
    return s


# ---------------------------------------------------------------- the wing (indoors) ----------------------------------------------------------------
WING_FN = r"""// school-materials: relief for the indoor surfaces (the yard's bump(), on the wing's own w), and coursed stone with depth: each block its own bed,
// batted tooling, worn arrises standing proud of fine recessed joints
vec3 bumpW(vec3 N,float b){vec3 dx=dFdx(w),dy=dFdy(w),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(b)*r1+dFdy(b)*r2);return normalize(abs(det)*N-g);}
vec3 ashlarW(vec2 q,vec3 c,out float hh){float fw=length(fwidth(w)),far=smoothstep(.008,.04,fw),r=floor(q.y/.34);q.x+=.5*.62*mod(r,2.)+.1*h(vec2(r,4.));float i=floor(q.x/.62);
 vec2 f=vec2(fract(q.x/.62)*.62,fract(q.y/.34)*.34);float e=min(min(f.x,.62-f.x),min(f.y,.34-f.y))+(vn(q*55.+i)-.5)*.003*(1.-far),id=h(vec2(i,r)),id2=h(vec2(i+7.,r));
 vec3 s=c*(.86+.2*id)*mix(vec3(1.),id2<.5?vec3(1.05,.99,.9):vec3(.95,.97,1.03),.7);float tool=vn(vec2((q.x+q.y*.5)*110.,q.y*5.+i*3.)),m=smoothstep(.0015,.007,e);
 s*=(.86+.24*fbm(q*5.+id*4.))*(1.+(.14*tool-.07)*(1.-far));s*=1.+.10*smoothstep(.022,.006,e)*m*(1.-far);s*=1.-.10*smoothstep(.55,.85,fbm(q*.7+id*3.));
 s*=mix(.45+.55*m,.88,far);s*=1.-.12*smoothstep(.05,.0,e)*(1.-m*.5)*(1.-far);hh=(m*.006+.0009*tool+.0025*smoothstep(0.,.05,e))*(1.-far);return s;}
"""

W50_OLD = " else if(k==50){base=ashlar(vec2(al,w.z),vec3(.64,.57,.45));gloss=.05;}"
W50_NEW = " else if(k==50){float hb;base=ashlarW(vec2(al,w.z),vec3(.64,.57,.45),hb);N=bumpW(N,hb);gloss=.07;sh=18.;}                     // school-materials"
W57_OLD = " else if(k==57){base=vec3(.72,.66,.54)*(.86+.24*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.08;}"
W57_NEW = (" else if(k==57){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float tl=vn(vec2((q.x+q.y*.4)*120.,q.y*6.)),fr=1.-smoothstep(.01,.05,length(fwidth(w)));          // school-materials: tooled\n"
           "  base=vec3(.72,.66,.54)*(.86+.24*fbm(vec2(al,w.z)*5.+w.xy*3.))*(1.+(.08*tl-.04)*fr);N=bumpW(N,.0012*tl*fr);gloss=.08;}")
W13_OLD = " else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.33,.17,.085));gloss=.22;sh=40.;rf=.12;rr=.06;}"
W13_NEW = (" else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.33,.17,.085));gloss=.22;sh=40.;rf=.12;rr=.06;                   // school-materials: the varnish worn by hands\n"
           "  float hw=abs(N.z)<.5?smoothstep(.72,.92,hz)*smoothstep(1.22,1.02,hz)*(.5+.5*fbm(vec2(al,w.z)*3.)):N.z>.5?.35*fbm(w.xy*2.):0.;base*=1.+.22*hw;base=mix(base,base*vec3(1.08,1.,.9),hw*.4);gloss*=1.-.55*hw;}")
W7_OLD = " else if(k==7){base=vec3(.80,.77,.70)*(.95+.07*fbm(w.xy*2.));}"
W7_NEW = (" else if(k==7){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float u=fbm(q*1.1+3.),fr=1.-smoothstep(.01,.06,length(fwidth(w)));base=vec3(.80,.77,.70)*(.95+.07*fbm(w.xy*2.))*(.95+.07*u);   // school-materials: hand-laid plaster\n"
           "  N=bumpW(N,(.004*u+.0006*vn(q*40.))*fr);base*=1.-.07*smoothstep(.6,0.,hz)*step(abs(N.z),.5);}")
W61_OLD = "base=wood(vec2(q.x*.8+t*7.,q.y*1.2),oak)*(.78+.42*t)*(.55+.45*smoothstep(.0008,.004,ed));gloss=k==63?.25:.45;sh=60.;rf=k==63?.2:.45;rr=.05;}"
W61_NEW = ("base=wood(vec2(q.x*.8+t*7.,q.y*1.2),oak)*(.78+.42*t)*(.42+.58*smoothstep(.0008,.0045,ed));gloss=k==63?.25:.45;sh=60.;rf=k==63?.2:.45;rr=.05;   // school-materials\n"
           "  float fr=1.-smoothstep(.006,.03,length(fwidth(w))),ex=min(fract(q.x/ln),1.-fract(q.x/ln))*ln,nl=smoothstep(.0045,.0025,length(vec2(ex-.035,e-wd*.5+.03*sign(h(vec2(i,r+3.))-.5))))*fr;   // nails at the board ends\n"
           "  float wr=smoothstep(.45,.8,fbm(vec2(q.x*.35,q.y*1.3)+t))*(.6+.4*vn(q*vec2(2.,30.)));base=mix(base,base*vec3(1.22,1.14,1.)+vec3(.02,.015,.008),wr*.55);gloss*=1.-.45*wr;rf*=1.-.5*wr;   // worn pale, the wax gone\n"
           "  base=mix(base,vec3(.04,.035,.03),nl*.8);N=bumpW(N,(.0015*smoothstep(.0008,.004,ed)+.0004*vn(q*vec2(3.,60.)))*fr);}")
W94_OLD = "if(abs(az-1.5)<.035)base=vec3(.07,.09,.08);gloss=az<1.5?.5:.1;sh=40.;}"
W94_NEW = "if(abs(az-1.5)<.035)base=vec3(.07,.09,.08);gloss=az<1.5?.5:.1;sh=40.;N=bumpW(N,.0035*smoothstep(.0015,.007,e)*(1.-smoothstep(.008,.04,length(fwidth(w)))));}   // school-materials: the joints recessed"
W92_OLD = "base*=1.-.28*smoothstep(.45,0.,az)*(.6+.4*fbm(vec2(al,w.z)*3.))-.14*smoothstep(.55,.8,fbm(vec2(al*.7,w.z*1.3)+9.));gloss=.8;sh=90.;rf=.2;rr=.03;}"
W92_NEW = "base*=1.-.28*smoothstep(.45,0.,az)*(.6+.4*fbm(vec2(al,w.z)*3.))-.14*smoothstep(.55,.8,fbm(vec2(al*.7,w.z*1.3)+9.));gloss=.8;sh=90.;rf=.2;rr=.03;N=bumpW(N,.0025*smoothstep(.002,.006,e)*(1.-smoothstep(.008,.04,length(fwidth(w)))));}   // school-materials"


def wing(s):
    s.sub("vec3 ashlar(vec2 q,vec3 c){", WING_FN + "vec3 ashlar(vec2 q,vec3 c){")
    for a, b in ((W50_OLD, W50_NEW), (W57_OLD, W57_NEW), (W13_OLD, W13_NEW), (W7_OLD, W7_NEW), (W61_OLD, W61_NEW), (W94_OLD, W94_NEW), (W92_OLD, W92_NEW)):
        s.sub(a, b)
    return s
