// ---------- shaders ----------
// Materials: 6 lamp glass, 8 picture sheet, 9 picture sheet with holes, 13 oak, 30 brick, 31 quad (lawns and flagstones), 32 dressed stone, 34 asphalt,
// 35 setts, 36 slate, 37 clock dial, 38/39 arched window lit/dark, 40 rose window, 41 bark, 42 redwood branch, 43 clipped hedge, 44 ironwork,
// 45/46 mullioned window dark/lit, 47 ivy, 48 grass tuft, 49 oak door, 50 bronze, 51 forest floor, 52 plastered ceiling, 53 belfry louvres, 54 cloister floor, 55 cloister wall
const NOISE=`
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform sampler2D nz;
// smooth noise out of a 256 by 256 sheet of random numbers; vnx is the exact version, for surfaces seen from a hand's breadth
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(nz,(i+f+.5)/256.,0.).r;}
float vnx(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1+7.)+.125*vn(p*4.3+3.)+.0625*vn(p*8.7);}`;
const SKY=`uniform vec3 MOON,MOONC,ZEN,HOR;uniform float day;
vec3 daysky(vec3 rd,float fine){float up=max(rd.z,0.),md=max(dot(rd,MOON),0.);vec3 c=mix(HOR,ZEN,pow(up,.55));c+=MOONC*(.20*pow(md,7.)+.40*pow(md,80.))*vec3(.75,.65,.5);
 vec2 q=rd.xy/(up+.16)*.9;float a=fbm(q*vec2(.9,1.7)+vec2(7.,2.)),cl=smoothstep(.46,.80,a)*smoothstep(.02,.22,rd.z);c=mix(c,HOR*1.12+MOONC*.22*pow(md,4.),cl*.55);
 if(fine>.5)c+=MOONC*3.*smoothstep(.9993,.9997,dot(rd,MOON));return c;}
vec3 sky(vec3 rd,float fine){if(day>.5)return daysky(rd,fine);float up=max(rd.z,0.);vec3 c=mix(vec3(.066,.094,.175),vec3(.010,.019,.062),pow(up,.5));float md=max(dot(rd,MOON),0.);
 float glo=clamp(dot(HOR,vec3(1.)),0.,1.);vec2 az=normalize(rd.xy+vec2(1e-5));c+=HOR*pow(1.-up,4.5)*(.35+.65*pow(max(dot(az,vec2(-.966,-.258)),0.),2.))+ZEN*pow(1.-up,1.5);   // dusk's afterglow (HOR, ZEN are zero at night)
 c+=vec3(.16,.22,.36)*pow(md,60.)*.8+vec3(.05,.068,.11)*pow(md,5.);
 vec2 q=rd.xy/(up+.22)*1.3;float cl=smoothstep(.42,.78,fbm(q+vec2(3.,1.)));c=mix(c,vec3(.055,.075,.125)+vec3(.16,.2,.3)*pow(md,9.),cl*.75*smoothstep(.0,.2,rd.z));
 if(fine>.5){vec3 sd=floor(rd*430.);float s=h(sd.xy+sd.z*7.3);c+=(1.-glo)*vec3(.8,.87,1.)*step(.9985,s)*(.35+.65*h(sd.yz))*smoothstep(.06,.3,rd.z)*(1.-cl)*.9;
  float m=smoothstep(.99937,.99952,dot(rd,MOON));c=mix(c,vec3(1.5,1.56,1.62)*(.74+.34*fbm(rd.xy*55.+2.)),m*(1.-.45*cl)*(1.-glo));}
 return c;}`;
const LIGHT=`uniform vec4 L[NL],LB[NL];uniform vec3 LC[NL];uniform vec4 spot;uniform vec3 who;uniform vec4 whob;uniform float lampK;uniform vec3 AMB0,AMB1,FOGC,FOGG,FOGD;
uniform sampler2DShadow smap,dmap;uniform highp usampler2D grid;uniform mat4 sm,dm;
float atten(float I,float r2){float x=clamp(1.-r2*r2*(1./50625.),0.,1.);return I*x*x/(1.+r2*.42);}
float zone(vec4 b,vec2 p){vec2 e=max(b.xy-p,p-b.zw);return smoothstep(1.6,0.,max(e.x,e.y));}
// headlamps occupy the last two slots and point along spot.xy
float cone(int i,vec3 l){return i<NL-2?1.:spot.w*smoothstep(.72,.97,dot(-l,normalize(vec3(spot.xy,-.09))));}
// which lamps matter here: up to twelve numbers for each square metre and a half of ground, worked out once on the processor
int pick(ivec2 c,int j){return int(texelFetch(grid,ivec2(c.x*3+(j>>2),c.y),0)[j&3]);}
ivec2 cellAt(vec2 p){return clamp(ivec2(floor((p-vec2(-25.5,-66.))/1.5)),ivec2(0),ivec2(GW-1,GH-1));}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,float wrap,int from,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);if(lampK<=0.)return d;ivec2 c=cellAt(w.xy);
 for(int j=from>0?12:0;j<14;j++){int i;if(j<12){i=pick(c,j);if(i>=NL){j=11;continue;}}else{if(spot.w<=0.)break;i=NL-14+j;}float z=zone(LB[i],w.xy);if(z<=0.)continue;vec3 l=L[i].xyz-w;float r2=dot(l,l);if(r2>225.)continue;l*=inversesqrt(r2);float a=atten(L[i].w,r2)*z*cone(i,l);
  d+=LC[i]*a*max((dot(N,l)+wrap)/(1.+wrap),0.);if(sh>0.)sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d*lampK;}
// the soft shadow a standing person throws on the ground from each lamp, as a share of the lamplight there
float personShade(vec3 w){if(lampK<=0.||distance(w.xy,who.xy)>7.)return 1.;float s=0.,t=1e-4;
 ivec2 c=cellAt(w.xy);for(int j=0;j<14;j++){int i;if(j<12){i=pick(c,j);if(i>=NL){j=11;continue;}}else{if(spot.w<=0.)break;i=NL-14+j;}float z=zone(LB[i],w.xy);if(z<=0.)continue;vec3 l=L[i].xyz-w;float r2=dot(l,l);if(r2>225.)continue;vec3 u=l*inversesqrt(r2);float a=atten(L[i].w,r2)*z*cone(i,u)*max(u.z+.1,0.);t+=a;
  vec2 q=who.xy-w.xy;float ll=dot(l.xy,l.xy),k=clamp(dot(q,l.xy)/max(ll,1e-4),0.,1.),zz=w.z+l.z*k,d=length(q-l.xy*k),soft=.16+.12*k*sqrt(ll);s+=a*smoothstep(.17+soft,.17-soft*.6,d)*smoothstep(2.0,1.65,zz-who.z)*step(.02,k);}
 return 1.-.85*s/t;}
uniform vec4 cabin; // the lamp in the Porsche's roof: where it is, and how bright
vec3 cabinLight(vec3 w,vec3 N){if(cabin.w<=0.)return vec3(0.);vec3 l=cabin.xyz-w;float r2=dot(l,l);return vec3(1.,.76,.46)*cabin.w*.55*max(dot(N,l*inversesqrt(r2))*.8+.2,0.)/(.12+r2)*smoothstep(2.2,.6,sqrt(r2));}
float moonlit(vec3 w,vec3 N){float nl=dot(N,MOON);if(nl<=0.)return 0.;vec3 p=w+N*.05+MOON*.04;vec4 a=sm*vec4(p,1.);vec3 q=a.xyz*.5+.5;float s=0.;
 if(all(greaterThan(q.xy,vec2(0.)))&&all(lessThan(q.xy,vec2(1.)))){for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))-.5;s+=texture(smap,vec3(q.xy+o*1.3/4096.,q.z-.0006));}s*=.25;}else s=1.;
 vec4 b=dm*vec4(p,1.);vec3 r=b.xyz*.5+.5;if(all(greaterThan(r.xy,vec2(0.)))&&all(lessThan(r.xy,vec2(1.)))){float t=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))-.5;t+=texture(dmap,vec3(r.xy+o*1.5/1024.,r.z-.002));}s*=t*.25;}
 return s*nl;}
// what light there is with no lamp near: blue from above, a little brown from the ground
vec3 ambient(vec3 N){return mix(AMB0,AMB1,N.z*.5+.5);}
uniform vec3 eye;uniform float tm;
// night air: thin everywhere, thicker in a layer near the ground that drifts
vec3 air(vec3 c,vec3 w){vec3 r=w-eye;float d=length(r),k=FOGD.z;r/=max(d,1e-3);float f=d*FOGD.x,rz=abs(r.z)<1e-3?1e-3:r.z;f+=FOGD.y*exp(-max(eye.z,0.)*k)*(1.-exp(-d*rz*k))/(rz*k)*(.55+.9*vn(w.xy*.11+tm*.05));
 vec3 fc=FOGC+FOGG*pow(max(dot(r,MOON),0.),5.);return mix(c,fc,1.-exp(-max(f,0.)));}`;
const worldVS=`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in vec2 d;layout(location=4) in vec3 e;
invariant gl_Position;uniform mat4 vp;out vec3 w,n;out vec2 uv;out float ao;flat out vec3 par;flat out int k;void main(){w=a;n=b;uv=c;k=int(d.x+.5);ao=d.y;par=e;gl_Position=vp*vec4(a,1.);}`,worldFS=`
in vec3 w,n;in vec2 uv;in float ao;flat in vec3 par;flat in int k;uniform sampler2D decor,leaf,refl,lmap;uniform vec2 res,hands;uniform float mir,baked,wetK,winK;out vec4 frag;
${NOISE}${SKY}${LIGHT}
float al;
#ifdef MIRROR
vec3 bump(vec3 N,float b){return N;}
#else
vec3 bump(vec3 N,float b){vec3 dx=dFdx(w),dy=dFdy(w),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(b)*r1+dFdy(b)*r2);return normalize(abs(det)*N-g);}
#endif
// running-bond brickwork: x along the wall, y up. returns colour, and the height of the surface in e.x
vec3 brick(vec2 p,out float hh,float fw){float row=floor(p.y/.0775),off=mod(row,2.)*.5;vec2 q=vec2(p.x/.2286+off,p.y/.0775);vec2 id=floor(q),f=fract(q);float hd=mod(row,4.)<1.?1.:0.;if(hd>.5){q.x=p.x/.1143;id.x=floor(q.x);f.x=fract(q.x);}
 float jx=min(f.x,1.-f.x)*(hd>.5?.1143:.2286),jy=min(f.y,1.-f.y)*.0775,j=min(jx,jy),far=smoothstep(.012,.05,fw);float m=mix(smoothstep(.002,.007,j),.86,far);hh=m*.006*(1.-far);
 float t=h(id+3.),v=mix(h(id*1.7+9.),.5,far*.8);vec3 c=mix(vec3(.285,.140,.105),vec3(.40,.215,.155),v);c=mix(c,vec3(.165,.105,.095),step(.93,t)*(1.-far*.7)*.8);c*=.82+.36*fbm(p*6.);
 c=mix(vec3(.40,.365,.32),c,m);return c*(.72+.5*fbm(p*.45+4.));}
// coursed ashlar for the broad stone faces
vec3 ashlar(vec2 p,out float hh,float fw){float row=floor(p.y/.27);vec2 q=vec2(p.x/.52+h(vec2(row,2.))*.8,p.y/.27),id=floor(q),f=fract(q);float j=min(min(f.x,1.-f.x)*.52,min(f.y,1.-f.y)*.27),far=smoothstep(.02,.09,fw),m=mix(smoothstep(.001,.007,j),1.,far);
 hh=m*.0018;return vec3(.50,.465,.40)*(.84+.28*h(id))*(.74+.26*m)*(.74+.5*fbm(p*2.6));}
vec3 oak(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*30.));return c*(.6+.55*g+.08*sin(p.y*80.+g*9.));}
// the inside of a lit room seen through its window: p on the glass (metres, y up from the sill), r the ray (x right, y up, z in)
vec3 room(vec2 p,float W,float H,float sd,vec3 r){float a=h(vec2(sd,1.)),b=h(vec2(sd,2.)),c=h(vec2(sd,5.));vec3 lo=vec3(-.8-1.2*a,-.95,0.),hi=vec3(W+.8+1.2*b,H+.75,3.2+1.4*c);
 vec3 o=vec3(p,0.),tt=max((lo-o)/r,(hi-o)/r);tt.z=(hi.z)/r.z;float t=min(tt.x,min(tt.y,tt.z));vec3 q=o+r*t;vec3 lampP=vec3(W*(.2+.6*c),hi.y-.5,hi.z*.5);
 vec3 wallc=c<.34?vec3(.62,.50,.33):c<.67?vec3(.34,.44,.33):vec3(.56,.40,.30),col;
 if(t==tt.z){col=wallc;vec2 g=q.xy;if(b>.45){float sh=step(.12,fract(g.y/.38));vec2 bi=vec2(floor(g.x/.055+h(vec2(floor(g.y/.38),sd))*9.),floor(g.y/.38));if(g.y<H*.72&&g.x>W*.1)col=mix(vec3(.16,.08,.04),mix(vec3(.35,.12,.08),vec3(.12,.2,.2),h(bi))*(.6+.8*h(bi+4.)),sh*step(fract(g.y/.38),.62+.3*h(bi+2.)));}
  else{vec2 u=abs(g-vec2(W*.55,H*.55))-vec2(.36,.26);float f=max(u.x,u.y);col=mix(f<0.?vec3(.16,.22,.2)+.2*vn(g*9.):vec3(.5,.36,.14),col,step(.05,f));}}
 else if(t==tt.y)col=q.y>0.?vec3(.8,.72,.6):vec3(.3,.16,.08);else col=wallc*.75;
 float d=distance(q,lampP);col*=vec3(1.,.70,.38)*(.25+2.6/(1.+d*d*.9));
 float dl=length(cross(lampP-o,r));float tl=dot(lampP-o,r);if(tl<t)col+=vec3(1.,.74,.4)*(1.6*smoothstep(.2,.16,dl)+.35*exp(-dl*3.));
 float cw=W*(.10+.16*a),e=min(p.x,W-p.x);if(e<cw&&a>.25){float f=.5+.5*sin(p.x*70.+sin(p.y*2.)*1.5);vec3 cc=b<.4?vec3(.5,.09,.07):b<.7?vec3(.12,.24,.16):vec3(.5,.38,.2);col=cc*(.35+.55*f)*vec3(1.,.72,.42)*1.1;}
 if(a<.22){float bl=H*.42;if(p.y>bl)col=vec3(.95,.66,.34)*(.75+.12*sin(p.y*6.))*(.85+.15*smoothstep(0.,.02,p.y-bl));}
 return col*(.72+.5*b);}
// leaded glass in front of it: cames in a diamond pattern
float lead(vec2 p,float s,float fw){vec2 q=vec2(p.x+p.y*.62,p.x-p.y*.62)/s;vec2 g=abs(fract(q)-.5);return smoothstep(.5-.045,.5-.02,max(g.x,g.y))*(1.-smoothstep(.02,.06,fw));}
void main(){
 if(mir>.5&&w.z<.012)discard;
 vec3 V=normalize(eye-w),N=normalize(n);bool back=dot(V,N)<0.;if(back)N=-N;
 al=abs(N.x)>abs(N.y)?w.y:w.x;vec3 T=normalize(cross(vec3(0.,0.,1.),abs(N.z)>.98?vec3(0.,-1.,0.):N));float fw=length(fwidth(w));
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,hh=0.,shade=1.,wet=0.,wrap=.12,trans=0.,rough=3.;vec3 G=N;bool ground=false,lawn=false;vec2 wall=vec2(al,w.z);
 vec4 pic=texture(decor,uv),lf=texture(leaf,uv);
 if(k==42||k==47||k==48||k==60){float a=lf.a;if(k==42)a*=1.15+.25*min(fw*30.,2.);if(a<.42)discard;}
 if(k==9&&pic.a<.5)discard;
 if(k==30){base=brick(wall,hh,fw);N=bump(N,hh);float g=smoothstep(1.6,0.,w.z);base*=mix(vec3(1.),vec3(.62,.70,.60),g*.7);}
 else if(k==32||k==55){if(abs(N.z)>.6){base=vec3(.48,.45,.39)*(.7+.5*fbm(w.xy*3.));hh=.002*vn(w.xy*40.);wet=.12;}else base=ashlar(abs(N.x)>.3&&abs(N.y)>.3?vec2(atan(N.y,N.x)*1.2,w.z):wall,hh,fw);
  if(k==55){base*=vec3(1.1,1.04,.95);}float st=smoothstep(.55,.8,fbm(vec2(al*3.1,w.z*.35)));base*=1.-.32*st;base=mix(base,vec3(.12,.15,.08)*(.7+.6*vn(w.xy*9.+w.z*7.)),.55*smoothstep(1.1,0.,w.z)*smoothstep(.35,.6,fbm(wall*1.9)));N=bump(N,hh+.002*vnx(wall*26.)*(1.-smoothstep(.01,.04,fw)));}
 else if(k==31){ground=true;vec2 q=abs(w.xy);float r=length(q),lw=min(min(q.x-2.4,18.2-q.x),min(q.y-2.4,16.4-q.y));lw=min(lw,r-5.5);
  if(lw>.16){lawn=true;float mow=step(.5,fract((w.x+w.y*.0)/2.2));float f=fbm(w.xy*1.3),b=vn(w.xy*vec2(70.,70.))*.6+vn(w.xy*31.)*.4;base=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.62+.7*b)*(.92+.16*mow);base=mix(base,vec3(.11,.085,.045),smoothstep(.62,.8,fbm(w.xy*.7+9.))*.6);
   // the corner that everybody cuts: a trodden line across each lawn from path to path
   vec2 wp=q-vec2(2.4);float tr=abs(wp.x+wp.y-5.6+.5*(fbm(w.xy*.9)-.5)),wear=smoothstep(.55,.1,tr)*smoothstep(.25,.6,fbm(w.xy*1.9)+.25)*step(0.,w.x*w.y);base=mix(base,vec3(.115,.085,.055)*(.6+.7*fbm(w.xy*7.)),wear*.75);
   float dd=length(w.xy-vec2(-11.,10.6));dd=min(dd,min(length(w.xy-vec2(11.6,-9.8)),length(w.xy-vec2(11.2,10.8))));base=mix(vec3(.12,.062,.034)*(.5+.9*vn(w.xy*23.)),base,smoothstep(1.2,3.2,dd+fbm(w.xy*2.)*1.2));hh=.02*b*(1.-smoothstep(.01,.05,fw));N=bump(N,hh);gloss=.10;sh=9.;wet=.0;}
  else if(lw>0.){base=vec3(.33,.31,.27)*(.6+.6*fbm(w.xy*4.));float u=q.x-2.4<.2||18.2-q.x<.2?w.y:r-5.5<.2?atan(w.y,w.x)*5.5:w.x;float jj=abs(fract(u/.9)-.5);base*=.55+.45*smoothstep(.5,.485,jj);wet=.35;hh=.012*smoothstep(0.,.03,lw)*smoothstep(.16,.13,lw);N=bump(N,hh);}
  else{// York flags: courses of random length, rings of stone round the centre
   vec2 p;float cw=.78,row,u;if(r<5.5){row=floor(r/.62);cw=.62;p.y=fract(r/.62);float nn=max(4.,floor(6.2832*(row+.5)*.62/.85));u=(atan(w.y,w.x)/6.2832+.5)*nn+h(vec2(row,8.));p.x=fract(u);u=mod(floor(u),nn);float jx=min(p.x,1.-p.x)*.85,jy=min(p.y,1.-p.y)*.62;p=vec2(jx,jy);}
   else{row=floor(w.y/cw);float ln=.75+.5*h(vec2(row,1.));u=w.x/ln+h(vec2(row,4.))*5.;p=vec2(min(fract(u),1.-fract(u))*ln,min(fract(w.y/cw),1.-fract(w.y/cw))*cw);u=floor(u);}
   float j=min(p.x,p.y),id=h(vec2(u,row)),far=smoothstep(.02,.09,fw),m=mix(smoothstep(.002,.010,j),.95,far);base=mix(vec3(.30,.275,.24),vec3(.42,.40,.36),id)*(.76+.45*fbm(w.xy*3.3+id*9.));base=mix(vec3(.10,.105,.07),base,m);
   float pud=wetK*smoothstep(.50,.62,fbm(w.xy*.55+21.)+.07*(id-.5)-.12*(1.-m));wet=mix(.42+.2*id,1.,pud);base*=mix(.82,.5,pud);rough=mix(3.4,.4,pud);hh=(m*.006+.003*vnx(w.xy*17.))*(1.-pud*.93);N=bump(N,hh);}}
 else if(k==54){ground=true;vec2 q=mat2(.7071,-.7071,.7071,.7071)*w.xy/.42;float c=mod(floor(q.x)+floor(q.y),2.);vec2 f=min(fract(q),1.-fract(q));base=mix(vec3(.20,.075,.05),vec3(.46,.40,.30),c)*(.75+.5*fbm(w.xy*4.))*(.6+.4*smoothstep(.0,.02,min(f.x,f.y)));float bd=step(min(abs(w.y-20.55),abs(w.y-23.6)),.24);base=mix(base,vec3(.40,.37,.32)*(.8+.3*fbm(w.xy*5.)),bd);wet=.30+.12*vn(w.xy*3.);rough=3.2;N=bump(N,.0012*vnx(w.xy*8.));}
 else if(k==35){ground=true;float row=floor(w.y/.13);vec2 q=vec2(w.x/.21+mod(row,2.)*.5,w.y/.13),f=abs(fract(q)-.5);float m=smoothstep(.5,.38,max(f.x*1.05,f.y*1.15));base=vec3(.25,.235,.22)*(.65+.6*h(floor(q)))*(.5+.5*m);wet=.5;rough=3.;hh=.014*m*(1.-smoothstep(.02,.06,fw));N=bump(N,hh);}
 else if(k==34){ground=true;float g=vn(w.xy*95.)*.5+vn(w.xy*43.)*.5;base=vec3(.205,.20,.20)*(.6+.7*g)*(.75+.5*fbm(w.xy*.6));float pud=wetK*smoothstep(.50,.60,fbm(w.xy*.42+5.)+.02*g);
  float crack=smoothstep(.012,.0,abs(fbm(w.xy*.8+31.)-.42))*(1.-smoothstep(.01,.05,fw));crack*=smoothstep(.52,.68,fbm(w.xy*.23+71.));base*=1.-.4*crack;
  if(w.y>-49.8||w.x<0.){float b=abs(w.x);float ln=step(8.6,b)*step(b,13.7)*smoothstep(.06,.045,abs(abs(fract((w.y+1.9+(w.x>0.?-.7:0.))/3.7)-.5)-.5)*3.7);base=mix(base,vec3(.55,.54,.50)*(.5+.6*smoothstep(.25,.6,fbm(w.xy*7.))),ln*.8*step(w.y,-31.)*step(-56.5,w.y));}
  if(abs(w.x)>13.95&&abs(w.x)<15.3&&w.y>-57.){base=vec3(.10,.062,.038)*(.5+.9*vn(w.xy*21.));pud=0.;wet=0.;}else{wet=mix(.42,1.,pud);rough=mix(3.8,.5,pud);base*=mix(.85,.55,pud);}hh=.004*g*(1.-pud)*(1.-smoothstep(.008,.03,fw));N=bump(N,hh);}
 else if(k==51){ground=true;vec2 p=w.xy;float f=fbm(p*.9),nd=vn(p*vec2(6.5,2.1)+f)*.5+vn(p*vec2(2.3,7.4)-f)*.5;base=mix(vec3(.058,.032,.021),vec3(.100,.058,.034),f)*(.72+.5*nd);   // redwood duff: needles in streaks
  float sor=smoothstep(.55,.68,fbm(p*.31+17.));base=mix(base,vec3(.030,.058,.026)*(.7+.6*vn(p*8.)),sor*.7);                              // redwood sorrel in patches
  base=mix(base,vec3(.125,.085,.052)*(.8+.4*vn(p*3.)),smoothstep(.58,.76,fbm(p*.47+3.))*.4);hh=.012*nd*(1.-smoothstep(.01,.05,fw));N=bump(N,hh);}
 else if(k==36){float row=floor(uv.y/.2);vec2 q=vec2(uv.x/.24+mod(row,2.)*.5,uv.y/.2),f=fract(q);float far=smoothstep(.03,.12,fw);base=mix(vec3(.115,.125,.15),vec3(.19,.195,.215),mix(h(floor(q)),.5,far))*(.75+.4*fbm(uv*1.3));base*=mix(.62+.38*smoothstep(0.,.2,f.y)*smoothstep(.0,.05,min(f.x,1.-f.x)),.95,far);gloss=.35;sh=26.;hh=.008*f.y*(1.-far);}
 else if(k==37){vec2 d=(uv-.5)*2.;float r=length(d);if(r>1.)discard;vec3 c=texture(decor,(vec2(1.,3.)+.5+d*.4844)/4.).rgb;
  vec2 p=vec2(d.x,-d.y),hd=vec2(sin(hands.x),cos(hands.x)),md=vec2(sin(hands.y),cos(hands.y));float ha=dot(p,hd),hb=abs(p.x*hd.y-p.y*hd.x),ma=dot(p,md),mb=abs(p.x*md.y-p.y*md.x),e=.004+fw*.3;
  float hw=.022+.05*smoothstep(.14,0.,abs(ha-.42))*step(.28,ha)+.016*step(ha,-.08),mw=.017+.016*smoothstep(.12,0.,abs(ma-.60))+.012*step(ma,-.12);
  float ink=max(max(smoothstep(hw+e,hw-e,hb)*step(-.2,ha)*step(ha,.56),smoothstep(mw+e,mw-e,mb)*step(-.26,ma)*step(ma,.86)),smoothstep(.075+e,.075-e,r));c*=1.-.94*ink;
  emit=c*vec3(1.22,1.02,.74)*(1.12-.35*r*r)*1.15*(1.-day)+.05*c*day;base=c*day*.50;gloss=.1*day;sh=40.;}
 else if(k==38||k==39||k==53){float W=par.x,S=par.y,ax=abs(uv.x),y=uv.y,cc=.25*W,R=W*.5+cc;float out_=y<S?W*.5-ax:R-length(vec2(ax+cc,y-S));if(out_<0.)discard;
  float n_=W>2.8?3.:W>1.2?2.:1.,lw=W/n_,lx=mod(uv.x+W*.5,lw)-lw*.5,s2=S-(n_>1.?lw*.30:0.),r2=lw*.75,lan=y<s2?lw*.5-abs(lx):r2-length(vec2(abs(lx)+lw*.25,y-s2));float op=n_>1.?min(lan-.055,out_-.05):out_-.03;
  if(n_>1.){float cy=S+W*.36,rr=W*(n_>2.?.23:.21);vec2 cq=vec2(uv.x,y-cy);float an=atan(cq.y,cq.x),ro=rr*(.80+.2*abs(cos(an*2.)))-length(cq);op=max(op,min(ro-.02,out_-.05));if(n_>2.){for(float s=-1.;s<2.;s+=2.){vec2 c2=vec2(uv.x-s*W*.27,y-S-W*.10);op=max(op,min(W*.10-length(c2),out_-.05));}}}
  float tr=smoothstep(1.2,1.16,y)*smoothstep(1.06,1.1,y);if(k!=53&&y<S)op=mix(op,-.01,step(abs(fract(y/1.6)-.06),.028));
  if(op<0.){base=vec3(.50,.465,.40)*(.7+.4*fbm(wall*5.))*(.75+.25*smoothstep(-.06,-.01,op));N=normalize(N+T*.5*sign(lx)*smoothstep(-.04,.0,op));}
  else if(k==53){float f=fract(y/.22);base=vec3(.10,.10,.11)*(.25+.9*f);}
  else{vec3 r=-V;vec2 q=uv+vec2(dot(r,T),r.z)/max(dot(r,-N),.2)*.1;float ld=max(lead(q,.15,fw),smoothstep(.03,.01,op)),id=h(floor(vec2(q.x+q.y*.62,q.x-q.y*.62)/.15)+par.z);
   if(k==38){float g=.55+.45*smoothstep(0.,S*.9,y)*smoothstep(1.4*S,.5*S,y);vec3 c=mix(vec3(1.,.66,.30),vec3(1.,.82,.52),id);float bd=smoothstep(.13,.11,op);c=mix(c,mix(vec3(.9,.16,.08),vec3(.12,.28,.8),step(.5,h(vec2(floor(y/.3),par.z)))),bd*.6);float sh2=step(.93,h(floor(vec2(q.x+q.y*.62,q.x-q.y*.62)/.15)*3.+1.));c=mix(c,vec3(.8,.2,.1),sh2*.6);emit=c*(.5+.55*g)*(.72+.3*vn(q*2.+par.z))*(1.-.88*ld)*winK;base=vec3(.02);if(day>.5){vec3 rf=reflect(-V,normalize(N+.06*(vec3(id,h(vec2(id,3.)),.5)-.5)));emit+=sky(rf,0.)*(.10+.5*pow(1.-max(dot(V,N),0.),3.))*smoothstep(-.1,.4,rf.z)*(1.-.7*ld);gloss=.5;sh=70.;}}
   else{base=vec3(.02);vec3 rf=reflect(-V,normalize(N+.05*(vec3(id,h(vec2(id,3.)),.5)-.5)));emit=(sky(rf,0.)*(.35+.65*pow(1.-max(dot(V,N),0.),2.))*(day>.5?.55*smoothstep(-.15,.45,rf.z):1.)+vec3(.012,.012,.016))*(1.-.7*ld);gloss=.6;sh=60.;}}}
 else if(k==40){float r=length(uv)*1.02,a=atan(uv.x,uv.y);if(r>1.)discard;float p=13.,s=a/6.28318*p,f=abs(fract(s)-.5),id=floor(s);float st=step(r,.2)*step(.165,r)+step(.2,r)*step(r,.62)*step(.5-.032/r,f+.0)+step(abs(r-.64),.03)+step(.66,r)*smoothstep(.0,.02,length(vec2((fract(s+.5)-.5)*r*6.28318/p,r-.81))-.135)+step(.97,r);st=clamp(st,0.,1.);
  vec3 c=r<.2?vec3(1.,.72,.25):r<.64?mix(vec3(.10,.22,.85),vec3(.85,.10,.08),mod(id+13.,2.)*.0+step(.45,h(vec2(id,2.)))):mix(vec3(.95,.5,.12),vec3(.12,.5,.4),step(.5,h(vec2(floor(s+.5),5.))));c=mix(c,vec3(1.,.8,.4),smoothstep(.06,.03,abs(r-.42))*.8);float ld=step(.46,abs(fract(r*9.+id*.3)-.5))*.5+lead(uv*2.1,.22,fw)*.5;
  emit=mix(c*(.75+.5*vn(uv*7.))*.95*(1.-ld)*mix(1.,.16,day),vec3(0.),st);base=st*vec3(.5,.465,.40);}
 else if(k==41){float a=dot(w.xy,T.xy)*3.1+atan(N.y,N.x)*2.;float rd=1.-abs(2.*vn(vec2(a*2.6+.9*vn(vec2(a*1.1,w.z*.6)),w.z*.55))-1.);float g=.65*rd*rd+.25*vn(vec2(a*13.,w.z*1.3))+.15*fbm(vec2(a*2.,w.z*3.));g=g*g*(3.-2.*g);base=mix(vec3(.030,.017,.013),vec3(.200,.098,.066),g);base=mix(base,vec3(.20,.18,.165),.3*smoothstep(.6,.95,g)*vn(vec2(a*3.,w.z*.25)));hh=.09*g*(1.-smoothstep(.02,.1,fw));N=bump(N,hh);base*=smoothstep(-.2,1.4,w.z)*.5+.5;base*=1.+.25*day;}
 else if(k==42){base=mix(vec3(.016,.030,.024),lf.rgb*mix(vec3(.46,.40,.48),vec3(.50,.62,.36),par.x),.75)*(.75+.5*vn(w.xy*.9+w.z));trans=.5;wrap=.45;shade=ao;}
 else if(k==47){base=lf.rgb*vec3(.62,.85,.55);gloss=.16;sh=16.;wrap=.3;N=normalize(N+.55*(vec3(vn(wall*17.),vn(wall*17.+9.),.6)-.5));}
 else if(k==48){float f=fbm(w.xy*1.3);base=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.35+lf.g*2.1);ground=true;N=G=vec3(0.,0.,1.);}
 else if(k==43){vec2 q=abs(N.z)>.6?w.xy:vec2(dot(w.xy,T.xy),w.z);float lv=0.,m1=0.;for(int i=0;i<2;i++){vec2 p=q*(i==0?23.:37.)+float(i)*7.3,id=floor(p);float best=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=id+vec2(x,y),c=p-g-vec2(h(g),h(g+31.))*.8-.1;float an=h(g+7.)*6.28;c=mat2(cos(an),sin(an),-sin(an),cos(an))*c;float l=(1.-smoothstep(.35,.62,length(c*vec2(1.,1.75))))*(.35+.65*h(g+3.));best=max(best,l);}lv=max(lv,best*(i==0?1.:.75));}float fr=smoothstep(.02,.07,fw);lv=mix(lv,.5+.25*(vn(q*9.)-.5),fr);base=mix(vec3(.008,.019,.009),vec3(.060,.112,.040),lv)*(.75+.5*fbm(q*2.1));hh=.022*lv*(1.-smoothstep(.015,.06,fw));N=bump(N,hh);gloss=.12;sh=14.;wrap=.25;shade=.55+.45*smoothstep(0.,.7,w.z);}
 else if(k==44){base=vec3(.022,.023,.026);gloss=.55;sh=22.;}
 else if(k==50){base=vec3(.30,.205,.085)*(.8+.4*fbm(w.xy*9.+w.z*5.));base=mix(base,vec3(.10,.24,.19),.55*smoothstep(.45,.7,fbm(w.xy*5.+w.z*4.)));gloss=.9;sh=26.;}
 else if(k==6){vec2 g=uv-vec2(.5,.55);emit=mix(vec3(1.,.52,.18)*.95,vec3(1.,.80,.48)*5.2,exp(-dot(g,g)*11.))*lampK;base=vec3(.46,.45,.42)*(1.-lampK);gloss=.5*(1.-lampK);sh=60.;}
 else if(k==8||k==9){base=pic.rgb*(k==9?1.:.92);gloss=.15;if(k==9){base=mix(base,vec3(.5,.36,.13),.35);}}
 else if(k==13){base=oak(abs(N.z)>.5?w.yx:vec2(w.z,al),vec3(.22,.13,.07));gloss=.16;sh=30.;}
 else if(k==49){float W=par.x,S=par.y,ax=abs(uv.x),y=uv.y,cc=.25*W,R=W*.5+cc;float o=y<S?W*.5-ax:R-length(vec2(ax+cc,y-S));if(o<0.)discard;float pl=fract(uv.x/.16),e=min(pl,1.-pl)*.16;base=oak(vec2(uv.y,uv.x),vec3(.20,.105,.052))*(.45+.55*smoothstep(0.,.008,e));
  if(W>1.8)base*=smoothstep(.004,.012,ax);float str=0.;for(float i=0.;i<3.;i++){float yy=.45+i*(S*.46);float b=.035+.03*smoothstep(W*.25,W*.5,ax);str=max(str,smoothstep(b,b-.008,abs(y-yy)));vec2 s=vec2(fract(uv.x/.16)-.5,(y-yy)/.16);str=max(str,0.);base=mix(base,vec3(.06),0.*s.x);}
  base=mix(base,vec3(.028,.027,.028),str);float rg=abs(length(vec2(ax-.14,y-1.12))-.065);base=mix(base,vec3(.09,.075,.05),smoothstep(.016,.010,rg));gloss=mix(.14,.5,str);sh=30.;hh=.006*smoothstep(0.,.02,e)+.004*str;N=bump(N,hh*(1.-smoothstep(.008,.03,fw)));shade=.5+.5*smoothstep(0.,.25,o);}
 else if(k==59){base=vec3(.46,.31,.10)*(.85+.3*vn(wall*6.));gloss=.7;sh=34.;}
 else if(k==60){base=lf.rgb*(.55+.5*par.x)*mix(.62,1.,day);ground=true;N=G=vec3(0.,0.,1.);}
 else if(k==61){base=vec3(.42,.43,.45);gloss=.8;sh=50.;}
 else if(k==62){base=vec3(.030,.030,.032);gloss=.1;}
 else if(k==63){base=par.x<.5?vec3(.07,.11,.22):vec3(.05,.15,.09);gloss=.5;sh=50.;}
 else if(k==57){base=vec3(.62,.59,.52)*(.85+.2*vn(wall*9.));gloss=.12;}
 else if(k==58){base=vec3(.20,.16,.11);emit=vec3(.12,.085,.045)*mix(1.,.8,day)*exp(-.25*abs(w.z-2.2));}
 else if(k==52){base=vec3(.50,.46,.39)*(.8+.3*fbm(w.xy*1.7));}
 else if(k==45||k==46){float W=par.x,H=par.y;vec3 r=normalize(w-eye);vec3 rr=vec3(dot(r,T),r.z,max(dot(r,-N),.12));vec2 p=uv,q=uv+rr.xy/rr.z*.14;bool rev=q.x<0.||q.x>W||q.y<0.||q.y>H;
  float nl=max(1.,floor(W/.56+.5)),mx=abs(fract(q.x/W*nl+.5)-.5)*W/nl;
  if(rev){base=vec3(.46,.43,.37)*(.7+.4*fbm(wall*5.))*.55;if(k==46)emit=vec3(.10,.065,.03);}
  else{float ld=par.z<0.?0.:max(lead(q,.145,fw),smoothstep(.062,.05,mx)*.9);float id=h(floor(vec2(q.x+q.y*.62,q.x-q.y*.62)/.145));vec3 rf=reflect(-V,normalize(N+.035*(vec3(id,h(vec2(id,3.)),.5)-.5)));float fr=.08+.6*pow(1.-max(dot(V,N),0.),3.);base=vec3(.02);
   vec3 rs=sky(rf,0.);if(day>.5)rs=mix(vec3(.10,.10,.09),rs,smoothstep(-.1,.35,rf.z+.06*vn(q*3.)));if(k==46)emit=room(q,W,H,abs(par.z),rr)*(.9+.12*id)*(1.-.86*ld)*winK+rs*fr*mix(.5,1.,day);else emit=(rs*(.30*mix(1.,.5,day)+fr)+vec3(.010,.010,.014))*(1.-.7*ld);if(k==45||day>.5){gloss=.5;sh=70.;}}}
 wet*=wetK;if(day>.5){if(k==31)base*=lawn?2.1:1.22;else if(k==42)base*=vec3(1.3,1.25,1.35);else if(k==43)base*=1.7;else if(k==48)base*=1.5;else if(k==47)base*=.8;else if(k==51)base*=1.9;}
 // ---- light ----
 vec3 col,sp=vec3(0.),d;float mo=moonlit(w,G);vec3 mc=MOONC*(ground?.66:.98);
 
#ifndef MIRROR
 if(ground){float inb=baked*step(abs(w.x),23.9)*step(-59.9,w.y)*step(w.y,25.9);vec4 lm=texture(lmap,vec2((w.x+24.)/48.,(w.y+60.)/86.));vec3 sp2;
  if(inb>.5){d=lm.rgb*27.*(.35+.65*max(N.z,0.)/max(G.z,.01))*lampK;d+=lights(w,N,V,0.,.0,NL-2,sp2);float lod=clamp(dot(N,V),0.,1.);
   // the sheen of lamplight on wet stone comes from the bumps, which the mirror image cannot show
   vec3 s3;vec3 N2=normalize(mix(G,N,.8));lights(w,N2,V,38.,0.,0,s3);sp=s3*wet*.55*min(1.,dot(lm.rgb,vec3(12.)));}
  else{d=lights(w,N,V,30.,.1,0,sp);sp*=wet*.5;}
  float ps=personShade(w);d*=ps;sp*=ps;float a=mix(1.,lm.a,inb);col=base*(ambient(N)*a+mc*mo*(.35+.65*max(dot(N,MOON),0.)/max(dot(G,MOON),.05))+d*mix(1.,a,.5));
  col+=sp;
  if(wet>.02){float c=max(dot(normalize(mix(G,N,.4)),V),0.),F=wet*(.045+.95*pow(1.-c,4.2));vec2 s=gl_FragCoord.xy/res;vec2 j=(N-G).xy*vec2(.55,.9);float dist=length(eye-w),ro=rough*clamp(6./(dist+2.),.35,1.);vec3 rc=vec3(0.);float wt=0.;
   for(int i=-2;i<=2;i++){float y=float(i)*.0125*ro*(1.+.4*float(i));float g=exp(-float(i*i)*.3);rc+=g*min(textureLod(refl,s+j*.35+vec2(0.,y),ro*.75).rgb,vec3(4.));wt+=g;}col=mix(col,rc/wt,clamp(F,0.,.92)*mix(a,1.,.4));}
 }else
#endif
 {d=lights(w,N,V,gloss>0.?sh:0.,wrap,0,sp);sp*=gloss;float aw=ao*(.55+.45*smoothstep(0.,.55,w.z));if(k==32||k==30||k==55)aw*=1.;
  float ml=mo*(N==G?1.:clamp(max(dot(N,MOON),0.)/max(dot(G,MOON),.08),0.,1.6));if(trans>0.){float b=max(dot(-N,MOON),0.);ml=max(ml,.0)+trans*.35*(.4+b);}
  vec3 am=ambient(N);if(w.y>20.5&&w.y<23.7&&w.z<4.6&&abs(w.x)<22.1)am=am*mix(.35,.78,day)+vec3(.30,.215,.125)*lampK;if(abs(w.x)<2.2&&w.y<-19.4&&w.y>-28.6&&w.z<6.)am=am*mix(.3,.72,day)+vec3(.30,.215,.125)*lampK;if(w.x<-19.9&&abs(w.y)<1.9&&w.z<4.2)am*=mix(.4,.75,day);
  col=base*(am*aw+mc*ml+d*mix(aw,1.,.35))*shade+sp+emit+MOONC*pow(max(dot(N,normalize(MOON+V)),0.),sh)*gloss*.5*step(.01,mo);}
 frag=vec4(air(col,w),1.);}`;
// the mirror image in the wet ground is drawn with a plainer version: no surface relief and no ground
const worldPr=program(worldVS,worldFS),mirrorPr=program(worldVS,"#define MIRROR\n"+worldFS);
const depthPr=program(`layout(location=0) in vec3 a;layout(location=2) in vec2 c;layout(location=3) in vec2 d;invariant gl_Position;uniform mat4 vp;out vec2 uv;flat out int k;void main(){uv=c;k=int(d.x+.5);gl_Position=vp*vec4(a,1.);}`,
`in vec2 uv;flat in int k;uniform sampler2D leaf;uniform float cut;out vec4 frag;void main(){if(cut>.5&&texture(leaf,uv).a<.4)discard;frag=vec4(1.);}`);
// the painted tree line (two rows round the horizon): redwoods, not firs: narrow round-topped columns, a dead spike here and there (school-redwoods, 23 Dec)
const skyPr=program(`layout(location=0) in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,.99999,1.);}`,`in vec2 q;uniform vec3 fx,fy,fz,HILL;out vec4 frag;${NOISE}${SKY}
void main(){vec3 rd=normalize(fz+fx*q.x+fy*q.y);vec3 c=sky(rd,1.);float az=atan(rd.y,rd.x);
 for(int l=0;l<2;l++){float fq=l==0?34.:52.,s=az*fq+float(l)*17.3,id=floor(s),fx=fract(s)-.5,ht=(l==0?.16:.24)+.07*h(vec2(id,float(l)))+.05*fbm(vec2(az*2.6,float(l)*3.)),ax=abs(fx+.09*(vn(vec2(id*7.1,rd.z*70.))-.5)),cw=.3+.14*h(vec2(id,4.)),tip=ht-.025*ax*ax/(cw*cw)-.04*smoothstep(cw-.04,cw+.06,ax)-.006*abs(sin(fx*40.+id));if(h(vec2(id,5.))>.72)tip=max(tip,ht+.016-ax);
  float base_=.05+.03*fbm(vec2(az*3.,7.)),top=max(tip,base_);vec3 hc=l==0?mix(HILL,c,.38):HILL*(.82+.18*vn(vec2(az*300.,rd.z*40.)));c=mix(hc,c,smoothstep(top-.003,top+.003,rd.z));}frag=vec4(c,1.);}`);
const charVS=`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[57];out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);gl_Position=vp*W;}`,BLANK=`out vec4 frag;void main(){frag=vec4(1.);}`,charPr=program(charVS,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;uniform float mir;out vec4 frag;
${NOISE}${SKY}${LIGHT}
void main(){if(mir>.5&&w.z<.0)discard;
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6)base=sweater*(.86+.14*sin(rest.x*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 vec3 sp;vec3 d=lights(w,N,V,sh,.25,0,sp)+cabinLight(w,N);float rim=pow(1.-max(dot(N,V),0.),3.),mo=moonlit(w,N);
 vec3 am=ambient(N)*1.25;am=mix(am,vec3(dot(am,vec3(.33)))*vec3(1.04,1.,.92),day*.9)*mix(1.,.84,day);if(day>.5)base=mix(base,vec3(dot(base,vec3(.3,.55,.15))),.22);              // by day the blue of the sky turned a navy sweater cobalt, and the full sun burnt his face and khakis out
 vec3 col=base*(am+vec3(.02)+MOONC*mix(.95,.52,day)*mo+d*.98)+sp*gloss+(base*.6+.03)*rim*(d*.35+MOONC*.30*max(dot(N,MOON)*.5+.5,0.));frag=vec4(air(col,w),1.);}`);
const charDepth=program(charVS,BLANK),carVS=`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;uniform mat4 vp,model;out vec3 w,n,o;out vec3 cl;flat out int k;
void main(){o=a*(32767./9000.);vec4 W=model*vec4(o,1.);w=W.xyz;n=mat3(model)*b;cl=c.rgb;k=int(c.a*255.+.5);gl_Position=vp*W;}`,carPr=program(carVS,`
in vec3 w,n,o,cl;flat in int k;uniform vec3 paint;uniform float mir,lit,blink,clear,wetK;out vec4 frag;
${NOISE}${SKY}${LIGHT}
// what the polish reflects: the sky, the dark line of trees and walls, and the lamps
vec3 env(vec3 r,float rough){float hz=.16+.10*fbm(vec2(atan(r.y,r.x)*3.,1.));vec3 c=mix(mix(vec3(.018,.02,.026),vec3(.12,.13,.10),day),sky(r,0.)*mix(1.5,1.,day),smoothstep(hz-.06-rough,hz+.06+rough,r.z));return r.z<0.?mix(c,vec3(.03,.03,.033),smoothstep(0.,-.15,r.z)):c;}
// cars-shade: what the one car material needs from the yard (see racekit/carmat.js)
#define CMG 2.4
#define CM_NL 15
vec3 cEnv(vec3 R,float r){return env(R,r)*1.3;}
vec3 cIrr(vec3 N){return ambient(N)*1.1*CMG;}
vec3 cKey(int j,vec3 w,vec3 N,out vec3 Ld){Ld=MOON;if(j==14)return MOONC*moonlit(w,N)*CMG;
 if(lampK<=0.)return vec3(0.);ivec2 c=cellAt(w.xy);int i;if(j<12){i=pick(c,j);if(i>=NL)return vec3(0.);}else{if(spot.w<=0.)return vec3(0.);i=NL-14+j;}
 float z=zone(LB[i],w.xy);if(z<=0.)return vec3(0.);vec3 l=L[i].xyz-w;float r2=dot(l,l);if(r2>225.)return vec3(0.);Ld=l*inversesqrt(r2);return LC[i]*atten(L[i].w,r2)*z*cone(i,Ld)*lampK*CMG;}
${CARMAT_CORE}
void main(){if(mir>.5&&w.z<.0)discard;
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;float al=1.;
 if(k==5)al=clear>.5?.22+.41*pow(1.-clamp(dot(N,V),0.,1.),3.):.84;
 // the night's rain, standing in beads on the paint and glass
 if((k==4||k==5)&&length(eye-w)<7.){vec2 q=(abs(N.z)>.5?o.xy:vec2(o.x+o.y,o.z))*95.;vec2 i=floor(q),f=fract(q)-.5;float s=h(i),r=.12+.26*h(i+9.);vec2 c=f-(vec2(h(i+3.),h(i+5.))-.5)*.4;float dd=length(c);if(wetK>.2&&s>.62&&dd<r){vec3 tn=vec3(c/r,0.)*.22*smoothstep(7.,3.,length(eye-w));N=normalize(N+(abs(N.z)>.5?tn:vec3(tn.x,tn.x,tn.y)));}}
 // cars-shade: the one car material (racekit/carmat.js, here as carmat.js), lit by the yard's own lamps, moon, sky and ambient
 bool own=paint.x<0.&&paint.y<.5;vec3 b0=k==4?(paint.x>=0.?paint:paint.y>.5?cl*(1.-paint.z):cl):cl;bool amb=cl.r>cl.b*1.8;
 vec3 col=cmSurface(k,b0,N,V,w,o,own&&k==4?1.:0.,k==7&&amb?0.:lit,0.,k==5?1.:cmAO(o,N.z,vec4(1.106,-1.165,.318,.7),k),al)+cabinLight(w,N)*cmLin(b0)*.6;
 if(k==7&&amb)col+=cmLin(cl)*blink*2.2;
 frag=vec4(air(col,w),al);}`);
const carDepth=program(carVS,BLANK);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.34*exp(-d*d*9.)+.13*exp(-d*3.2))*smoothstep(1.,.55,d),0.);}`);
// lamplight on the ground is worked out once, with the shadows of hedges, piers, benches, trees and cars; alpha holds the darkening near anything solid
const bakePr=program(`layout(location=0) in vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,'#define NS '+SPILL.length+'\n'+`in vec2 q;uniform sampler2D occ;uniform int nocc;uniform vec4 L[NL],LB[NL];uniform vec3 LC[NL];uniform vec4 SP[NS];out vec4 frag;
float atten(float I,float r2){float x=clamp(1.-r2*r2*(1./50625.),0.,1.);return I*x*x/(1.+r2*.42);}
float zone(vec4 b,vec2 p){vec2 e=max(b.xy-p,p-b.zw);return smoothstep(1.6,0.,max(e.x,e.y));}
void main(){vec3 p=vec3(q.x*48.-24.,q.y*86.-60.,.02);vec3 s=vec3(0.);float ao=1.;vec4 B[160];vec2 Z[160];
 for(int j=0;j<nocc;j++){B[j]=texelFetch(occ,ivec2(j*2,0),0);Z[j]=texelFetch(occ,ivec2(j*2+1,0),0).xy;vec2 d=max(max(B[j].xy-p.xy,p.xy-B[j].zw),0.);float r=length(d),hh=min(Z[j].y,1.5);ao*=1.-.55*exp(-r*(r*4.+1.6)/(.18+hh*.35))*smoothstep(.0,.5,hh)*(Z[j].x>.1?1.25:1.);}
 for(int i=0;i<NL-2;i++){float z=zone(LB[i],p.xy);if(z<=0.)continue;vec3 l=L[i].xyz-p;float r2=dot(l,l);if(r2>225.)continue;float a=atten(L[i].w,r2)*z*(l.z*inversesqrt(r2)+.1)/1.1;if(a<.0015)continue;float v=0.;
  for(int m=0;m<4;m++){vec3 e=l+vec3(float(m&1)-.5,float(m>>1)-.5,0.)*.26;bool hit=false;
   for(int j=0;j<nocc&&!hit;j++){vec2 t0=(B[j].xy-p.xy)/e.xy,t1=(B[j].zw-p.xy)/e.xy,a0=min(t0,t1),a1=max(t0,t1);float n=max(max(a0.x,a0.y),(Z[j].x-p.z)/e.z),f=min(min(a1.x,a1.y),(Z[j].y-p.z)/e.z);hit=n<f&&f>.001&&n<.985&&n>-.5&&max(n,0.)<f;}
   v+=hit?0.:.25;}
  s+=LC[i]*a*v;}
 // light thrown out of the lit windows: a soft leaded patch on the ground in front of each
 for(int i=0;i<NS;i++){vec2 d=p.xy-SP[i].xy,n=vec2(cos(SP[i].z),sin(SP[i].z));float o=dot(d,n),t=abs(dot(d,vec2(-n.y,n.x))),hw=SP[i].w*(1.+o*.16);if(o>.05&&o<8.){float m=smoothstep(.0,.9,o)*exp(-o*.42)*smoothstep(hw+.25+o*.14,hw-.10-o*.05,t);m*=.72+.28*smoothstep(.0,.08,abs(fract(t/(hw*.67))-.5)-.04);s+=vec3(1.,.68,.34)*m*.62;}}
 frag=vec4(s/8.,clamp(ao,.12,1.));}`);
// bloom and the final grade
const FS=`layout(location=0) in vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const downPr=program(FS,`in vec2 q;uniform sampler2D src;uniform vec2 px;uniform float first;out vec4 frag;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(float(i&1),float(i>>1))-.5)*2.;c+=min(texture(src,q+o*px).rgb,vec3(6.));}c*=.25;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.45,1.5,l);}frag=vec4(c,1.);}`);
const upPr=program(FS,`in vec2 q;uniform sampler2D src;uniform vec2 px;out vec4 frag;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture(src,q+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)));frag=vec4(c/16.,1.);}`);
const postPr=program(FS,`in vec2 q;uniform sampler2D src,blm;uniform float tm,fade,ex;out vec4 frag;${NOISE}
void main(){vec3 c=texture(src,q).rgb+texture(blm,q).rgb*.55;vec2 v=(q-.5)*vec2(1.15,1.);c*=1.-.62*dot(v,v)*1.5;c=1.-exp(-c*ex);c=pow(c,vec3(.93));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.03);c=mix(c,c*c*(3.-2.*c),.28);c+=(h(q*vec2(1920.,1080.)+fract(tm)*91.)-.5)*.016;frag=vec4(c*fade,1.);}`);
