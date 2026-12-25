// ---------- PISCES: the road up to the observatory, behind Marina ----------
// Sunday 15 October 2006, ten to eleven at night. From the kerb outside Elysium (../../elysium: the club's pale front with its white fins and canopy on
// the right, the stone houses across the road, Tripp's car still at the kerb ahead) west along the street, right at its end onto the old state road,
// up through the last houses and the woods in four long legs and three hairpins, fog coming in off the sea below, through the upper gate to the
// summit, where the white dome is. Marina's silver car (Aria's model painted silver, as on the Elysium page) leads; Eli's red 911 follows.
// fix-sunday (the atlas): Elysium is at the Marina in the city, so the street's end turns onto the approach to Ascension Bridge, across the
// strait in the fog, off at Ascension Head at its north end, then up the old state road (the road Capricorn comes down at 6:20).
// The line: s in metres, 0 at Eli's car at the kerb. Heading is 0 north, + to the right; x across the road, + to the right.
const {ceil}=Math;
const MARINA_SILVER=paintFinish([.55,.56,.58],{flake:.5,rims:'silver',chrome:true});
const LB=2200;                                          // fix-sunday: the bridge and its approaches, put in before the climb
// w3-head: from 2428 (Keep Up 4872, the deck's north end) the line is the shared head's way through (head.js PRH: off the deck, round Leo's island,
// up the old state road into its bore); the corner after it ends at 2714 as before, so every mark from there on is where it was
const PRH_S0=2428,PRH_END=PRH_S0+PRH.len,PRH_SEA=-9;   // PRH_SEA: SEAZ (below), wanted before it is set
const PLAN=[['s',290],['c',34,0],['s',PRH_S0-264],['k'],['c',2714-PRH_END,70],['s',260],['c',55,-70],['s',300],['c',55,70],['s',280],['c',55,-70],['s',240],['c',50,0],['s',450]];
const roadStart=-60,track=[],HD=[];
const STREET_END=230,CLIMB=262+LB,G=1909+LB;
// the bridge (fix-sunday): the ramp up from the Marina (r0 to d0), the deck at DZ, the towers t1, t2 (a 1300 m main span), the deck's end at the
// headland (d1); the shores of the strait under it, sh0 (the city's) and sh1 (Ascension Head's)
const BR={r0:300,d0:1130,t1:1400,t2:2150,d1:2420,sh0:1150,sh1:2405},DZ=44;   // w3-head: the deck from d0 to d1 is Keep Up's (6170 to 4880), its towers at t1, t2 (was d0 900, towers 1000 and 2300, shores 860 and 2380)
const bridgeZ=s=>s<BR.r0?0:s<BR.d0?DZ*sm(BR.r0,BR.d0,s):DZ+3*sin(PI*clamp((s-BR.t1)/(BR.t2-BR.t1)));                 // the street ends where the road turns right; the climb begins; the upper gate
const finish=G+18;
{let h=-PI/2,was=-90,p=[60,-9.15];const turn=[];
 for(const it of PLAN){if(it[0]==='s'){for(let i=0;i<it[1];i++)turn.push(0);continue}
  if(it[0]==='k'){for(let i=0;i<PRH.len;i++)turn.push(PRH.h[i+1]-PRH.h[i]);was=(PRH.h[PRH.len]-PI)*180/PI;continue}const [,L,to]=it,d=(to-was)*PI/180;was=to;for(let i=0;i<L;i++){const t=(i+.5)/L;turn.push(d/L*2*sin(PI*t)**2)}}
 // heights: the street is level; then up about a tenth, gentler round the hairpins, level again at the gate and the top
 const hp=[];let z=PRH.z[PRH.len]+PRH_SEA-KROAD.seaZ;   // w3-head: the climb starts where the old bore leaves the piece (was DZ, at CLIMB)
 for(let i=0;i<turn.length;i++){const s=roadStart+i,bend=abs(turn[i])>.004?1:0;
  const g=sm(PRH_END-20,PRH_END+40,s)*(1-sm(G-70,G-20,s))*(bend?.055:.105)*(.9+.12*sin(s*.011));hp.push(z);z+=g}
 // a little smoothing so the grade changes softly in and out of the hairpins
 const hz=hp.map((_,i)=>{let a=0,n=0;for(let j=-14;j<=14;j++){const k=clamp(i+j,0,hp.length-1);a+=hp[k];n++}return a/n});
 for(let i=0;i<turn.length;i++){h+=turn[i];track.push([p[0],p[1],roadStart+i<=PRH_END?prhZ(roadStart+i,PRH_S0):hz[i]]);p=[p[0]+sin(h),p[1]+cos(h)]}
 for(let i=0;i<track.length;i++){const a=track[max(0,i-1)],b=track[min(track.length-1,i+1)];HD.push(atan2(b[0]-a[0],b[1]-a[1]))}
 for(let i=1;i<HD.length;i++){while(HD[i]-HD[i-1]>PI)HD[i]-=TAU;while(HD[i]-HD[i-1]<-PI)HD[i]+=TAU}}
prhPlace(PRH_S0);   // w3-head: the shared head placed on the line's deck end
const roadEnd=roadStart+track.length-1,TOPZ=track[G-roadStart][2];
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=clamp(s-roadStart-i,0,1),h=heading(s);
 return [mix(a[0],b[0],q)+x*cos(h),mix(a[1],b[1],q)-x*sin(h),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// how wide: the street 4.85 to the kerb; the climb two lanes of 3.3; the summit lot opens to the left
const paved=s=>s<STREET_END?4.85:s<STREET_END+40?mix(4.85,3.5,sm(STREET_END,STREET_END+40,s)):3.5;
const HALF=s=>s>G+2&&s<G+26?11.3:paved(s)-.75;
// the obs page's frame: (x,y) there is (s,x) here, the gate at (20,-31): at(G+y+31, x-20)
const OBS=(x,y,z=0)=>at(G+y+31,x-20,z);
// fog: clear in the city, thickening up the hill, thick at the top
const fogAt=s=>max(sm(CLIMB+200,G-260,s)*(1-.8*sm(G-150,G-10,s)),.78*sm(BR.r0,700,s)*(1-sm(BR.d1-80,BR.d1+160,s)));   // fix-sunday: and on the bridge, the fog through the Gate     // into the fog in the upper woods, and out above it at the gate: by two it fills everything below
const AIR=s=>{const f=fogAt(s)**.6;return [mix(760,130,f),mix(.085,.19,f),mix(.092,.20,f),mix(.13,.24,f)]};   // fix-sunday: a moonlit grey-blue, so trunks and towers stand dark against it (was near black)
const ROUTE={id:'pisces-road',title:'PISCES',place:'The Observatory Road',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S U N D A Y   1 0 : 5 0   P M',length:finish,
 mode:'cruise',dest:'The Observatory',people:true,
 // Eli at the wheel in the clothes he wears at Elysium and the observatory: what he put on for Conrad (eli-look, 24 Dec: eliday, Eli_Day, as on Capricorn and Pisces; buildRoad() puts him in the seat); Marina at hers (castkit/race.py rd_marina); Tripp's car at the kerb (v10, as on the Elysium page)
 cars:[{driver:'eliday'}],parked:[{mesh:'v10'}],
 opponents:[{name:'Marina',kind:'car',mesh:'aria',driver:'rd_marina',color:MARINA_SILVER,pace:.66,lane:1.75,amp:.15,grid:[21,1.95]}],
 startX:3.7,flyby:0,music:.3,corner:640,half:s=>HALF(s),park:{from:G+7,to:G+19,x:[-8.9,-4.6]},air:s=>AIR(s),sight:60,
 sections:[[0,'Elysium'],[STREET_END,'Ascension Bridge'],[BR.d1,'Ascension Head'],[CLIMB+60,'The Old State Road'],[CLIMB+380,'The Woods'],[G-90,'The Upper Gate']]};
// the run's talk (../../routes/road-story.js reads it): Charlie's texts on the way up, behind her tail lights. Only ids: the lines are in ../../writing/sunday
if(window.Sign13Data){Sign13Data.road=Sign13Data.road||{};Sign13Data.road['pisces-road']=Sign13Data.road['pisces-road']||{title:'Pisces',note:'Behind Marina, up to the observatory.',at:[{s:CLIMB+330,texts:'sun-chair'}]}}

// ===================== the hill: where the road is, how high the ground is =====================
const ROADVIS=G+46;                                             // the drawn road ends at the far side of the lot (the line goes on, unseen, for the kit)
const NEAR=(()=>{const B=new Map(),C=24,key=(x,y)=>floor(x/C)+','+floor(y/C);
 for(let s=roadStart;s<=ROADVIS;s+=3){const p=at(s);const k=key(p[0],p[1]);if(!B.has(k))B.set(k,[]);B.get(k).push([p[0],p[1],p[2],s])}
 // the nearest point of the road to (x,y): [distance, its height, its s]; r how far to look
 return (x,y,r=48)=>{let best=[1e9,0,0];const n=ceil(r/C);const i0=floor(x/C),j0=floor(y/C);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const L=B.get((i0+i)+','+(j0+j));if(!L)continue;for(const q of L){const d=hypot(q[0]-x,q[1]-y);if(d<best[0])best=[d,q[2],q[3]]}}return best}})();
const SAMP=[];for(let s=CLIMB-60;s<=ROADVIS;s+=8)SAMP.push(at(s));
const hash2=(x,y)=>{const h=sin(x*127.1+y*311.7)*43758.5453;return h-floor(h)};
const vnoise=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash2(i,j),hash2(i+1,j),u),mix(hash2(i,j+1),hash2(i+1,j+1),u),v)};
const CITYZ=-6,SEAZ=-9,SHY=[at(BR.sh0)[1],at(BR.sh1)[1]];
const groundZ=(x,y)=>prhGround(x,y,groundZ0(x,y));   // w3-head: under the shared head's land, up to it at its edges
function groundZ0(x,y){
 const [d0,z0,s0]=NEAR(x,y,96);
 if(y>SHY[0]+30*sin(x*.013)&&y<SHY[1]+40*sin(x*.009+1))return SEAZ;  // fix-sunday: the strait under the bridge
 if(s0<BR.sh0&&d0<70)return -.3;                             // the city: under the street and its houses
 if(s0<BR.sh0)return -.3+(14+10*vnoise(x*.012,y*.012))*sm(90,420,d0);   /* fix-sunday: the Marina's flat land, the city's hills rising gently behind (the climb's heights stood here as black walls along the ramp) */
 let a=0,w=0;for(const p of SAMP){const d=hypot(p[0]-x,p[1]-y),k=1/(d*d+60)**2;a+=p[2]*k;w+=k}
 let z=a/w;const far=s0>G-30?sm(14,150,d0):sm(40,240,d0);z=mix(z,CITYZ,far)+(vnoise(x*.03,y*.03)-.5)*7*sm(8,40,d0)*(1-far);
 if(d0<6.8)return z0-.32;                                      // the shoulder
 const bank=sm(6.8,13,d0);return mix(z0-.32,z,bank)}
const TER={x0:-560,y0:-300,n:8,W:0,H:0,z:null};
function terInit(){TER.W=ceil((360-TER.x0)/TER.n);   // w3-head: when the piece is built (buildRoad), its land known
TER.H=ceil((1520+LB-TER.y0)/TER.n);TER.z=new Float32Array((TER.W+1)*(TER.H+1));
 for(let j=0;j<=TER.H;j++)for(let i=0;i<=TER.W;i++)TER.z[j*(TER.W+1)+i]=groundZ(TER.x0+i*TER.n,TER.y0+j*TER.n)}
const terZ=(x,y)=>{const u=clamp((x-TER.x0)/TER.n,0,TER.W-.001),v=clamp((y-TER.y0)/TER.n,0,TER.H-.001),i=floor(u),j=floor(v),f=u-i,g=v-j,W=TER.W+1,Z=TER.z;
 return mix(mix(Z[j*W+i],Z[j*W+i+1],f),mix(Z[(j+1)*W+i],Z[(j+1)*W+i+1],f),g)};

// ===================== light: the lamps near the camera go to the shader =====================
const LAMPS=[];const lampAt=(p,c,r)=>LAMPS.push({p,c,r});
const NL=14;const LPv=new Float32Array(NL*4),LCv=new Float32Array(NL*4);
function pickLamps(){const e=eye;const L=LAMPS.map(l=>[hypot(l.p[0]-e[0],l.p[1]-e[1],l.p[2]-e[2])-l.r,l]).sort((a,b)=>a[0]-b[0]).slice(0,NL);LPv.fill(0);LCv.fill(0);
 L.forEach(([,l],i)=>{LPv.set([...l.p,l.r],i*4);LCv.set([...l.c,0],i*4)});return L.length}

const skyColor=[.02,.026,.045];
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co;flat out int k;
void main(){w=a;v=b;co=c.rgb;k=int(c.a+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,co;flat in int k;
uniform sampler2D road,forest,bark,signs;
uniform vec3 eye,cp,cd,mp,md;uniform vec4 car,mar,fogc,LP[${NL}],LC[${NL}];uniform float brake,mbrake,fogz,tm;uniform int nl;
out vec4 frag;
float sq(float a){return a*a;}
// a head lamp: low beam from p along d
float beam(vec3 p,vec3 d,vec3 x){vec3 r=x-p;float al=dot(r,d);if(al<.5)return 0.;vec3 s=r-d*al;float side=length(s.xy),up=r.z+.15+al*.012;
 return smoothstep(.6,3.,al)*exp(-sq(side/(.9+.34*al)))*(1.-smoothstep(.2,1.6,up))/(1.+al*al*.0016)*(1.-smoothstep(45.,70.,al));}
void main(){
 float d=length(w-eye);vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(dot(N,eye-w)<0.)N=-N;
 vec3 alb=co,emit=vec3(0.);float flat_=0.,spec=0.,wet=0.;
 if(k==1){
  // asphalt: worn, a little wet under the fog; the lines; Elysium's street has a dashed white middle, the old road a double yellow
  float x=v.x,y=v.y,u=texture(road,v*.134).r,gr=texture(road,v*.79).r;alb=vec3(.105,.11,.12)*(.6+.55*u)*(.8+.3*gr);
  float fw=max(.01,fwidth(x)),street=1.-step(${STREET_END}.,y);
  float yel=(1.-smoothstep(.05-fw*.4,.06+fw,abs(abs(x)-.12)))*(1.-street);
  float dash=(1.-smoothstep(.05,.07+fw,abs(x)))*step(mod(y,9.),4.5)*street;
  float edge=(1.-smoothstep(.05,.065+fw,abs(abs(x)-3.3)))*(1.-street)*step(abs(x),5.);
  alb=mix(alb,vec3(.62,.46,.12),yel*.85);alb=mix(alb,vec3(.6,.6,.58),max(dash,edge)*.8);
  wet=.25+.5*smoothstep(.45,.8,u);spec=1.;
 }else if(k==2||k==15){vec4 q=texture(forest,v);if(q.a<.33)discard;alb=q.rgb*co;flat_=1.;}
 else if(k==3){alb=co*texture(bark,v).r;}
 else if(k==5){float a=texture(road,w.xy*.07).r,b=texture(road,w.xy*.41).r;alb=co*(.55+.6*a)*(.8+.35*b);}
 else if(k==6){alb=texture(signs,v).rgb*co;}
 else if(k==7){vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;frag=vec4(co*(.5+1.2*exp(-h*14.)),1.);return;}
 else if(k==8){alb=co;spec=.6;}
 else if(k==11){
  // a lit window or a dark one: v counts panes, co.r how likely it is lit
  vec2 f=fract(v),id=floor(v);float n=fract(sin(dot(id,vec2(41.63,12.93)))*3864.),n2=fract(n*17.3);
  float pane=step(.08,f.x)*step(f.x,.92)*step(.1,f.y)*step(f.y,.9)*(1.-step(.47,f.x)*step(f.x,.53))*(1.-step(.62,f.y)*step(f.y,.67));float on=step(1.-co.r*.75,n);
  vec3 lamp=mix(vec3(1.,.6,.28),vec3(.9,.78,.58),step(.6,n2))*(.35+.5*fract(n*7.))*(.7+.4*f.y)*mix(1.,.45,step(.7,fract(n*3.1))*step(f.x,.3+.4*fract(n*5.)));
  alb=vec3(.05,.05,.06);emit=on*pane*lamp*co.g*.62;spec=.5;
 }else if(k==16){vec2 p=abs(N.z)>.7?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;float a=texture(road,p*.27).r,st=texture(road,vec2(p.x*.8,p.y*.045)).r;alb=co*(.7+.4*a)*(.85+.25*st);}
 else if(k==19){alb=co;spec=.2;emit=co*vec3(.085,.09,.11);}
 else if(k==20){alb=co;}
 else if(k==22){emit=co;alb=vec3(0.);}
 else if(k==23){alb=vec3(0.);}
 // the light: a little from the city's glow under the fog and the stars; the lamps; the two cars' head lamps
 vec3 amb=vec3(.095,.11,.16)*(.55+.45*N.z)+vec3(.04,.028,.016)*(1.-abs(N.z))*(.6+.4*max(0.,-N.z+.3));
 if(flat_>.5)amb=vec3(.09,.105,.14);
 /* fix-sunday: moonlight from high in the south-west, cool, so trunks, banks and rails read in the woods */
 amb+=vec3(.13,.15,.21)*(flat_>.5?.45:max(dot(N,normalize(vec3(-.35,-.45,.82))),0.));
 vec3 L=amb;vec3 V=normalize(eye-w);
 for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 l=LP[i].xyz-w;float r2=dot(l,l),R=LP[i].w;if(r2>R*R)continue;float a=1.-r2/(R*R);a=a*a/(1.+r2*.06);vec3 ld=l*inversesqrt(r2);
  float nd=flat_>.5?.6:max(dot(N,ld),0.);L+=LC[i].rgb*a*nd*2.4;
  if(spec>0.){vec3 H=normalize(ld+V);L+=LC[i].rgb*a*pow(max(dot(N,H),0.),40.)*spec*(.3+wet*2.);}}
 float hb=beam(cp,cd,w)*car.w,mb=beam(mp,md,w)*mar.w;
 vec3 hl=vec3(1.,.93,.78)*(hb*2.6+mb*2.)*(flat_>.5?.7:max(N.z*.6+.4,.15));if(k==1)hl*=1.+wet*.6;
 L+=hl;
 vec3 col=alb*L+emit;
 if(k==23)col=co*(.035+(hb+mb)*22.);
 if(k==1){float x=v.x,fw=max(.01,fwidth(x)),yy=1.-step(${STREET_END}.,v.y);float ln=(1.-smoothstep(.05,.065+fw,abs(abs(x)-3.3)))*(1.-yy)*step(abs(x),5.);col+=vec3(.75,.75,.72)*ln*(hb+mb)*1.6;}
 if(k==1){
  // the red of the tail lamps on the wet road behind each car, and the car's shadow under it
  vec2 D=vec2(v.x-car.x,v.y-car.y),E=vec2(v.x-mar.x,v.y-mar.y);
  col+=vec3(.9,.03,.01)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.4))*(.04+brake*.12)*wet;
  col+=vec3(.9,.03,.01)*exp(-sq((abs(E.x)-.6)*2.7)-sq((E.y+3.)/3.4))*(.04+mbrake*.12)*wet*mar.w;
  col*=1.-.85*exp(-pow(abs(D.x)/1.0,4.)-pow(abs(D.y)/2.3,4.));col*=1.-.8*exp(-pow(abs(E.x)/1.0,4.)-pow(abs(E.y)/2.3,4.))*mar.w;
 }
 // fog: by distance, and the bank that lies in the low ground and comes up the hill with the night
 // w3-mountain: the fog moves. Its density drifts in slow wisps off the sea (two scales of the road's noise, blown along), and the bank's top rolls
 float fn=texture(road,w.xy*.0042+vec2(tm*.0021,tm*.0009)).r,fn2=texture(road,w.xy*.019+w.z*.01-vec2(tm*.0062,tm*.002)).r;
 float f=(1.-exp(-d/fogc.w*1.9))*(.72+.42*fn+.22*fn2);
 float fz=fogz+9.*(fn-.5)+4.*(fn2-.5);
 float bank=(1.-smoothstep(fz-14.,fz+6.,w.z))*smoothstep(4.,60.,d)*.85;
 f=max(f,bank);if(k==22||k==23)f*=.6;
 col=mix(col,fogc.rgb*(.92+.16*fn2),clamp(f,0.,1.));
 // the head lamps' beams stand in the fog: light scattered back along the line of sight (four steps through the first forty metres)
 {vec3 rd2=(w-eye)/d;float sc=0.,L2=min(d,42.);for(int i=0;i<4;i++){vec3 x=eye+rd2*L2*(float(i)+.5)/4.;float n3=texture(road,x.xy*.03+x.z*.02-vec2(tm*.01,0.)).r;sc+=(beam(cp,cd,x)*car.w+beam(mp,md,x)*mar.w*.8)*(.55+.9*n3);}
  col+=vec3(1.,.93,.80)*sc*L2/4.*.011*(.25+1.6*(1.-exp(-60./fogc.w)));}
 // the fog glows round each lamp: light scattered toward the eye along the line of sight
 vec3 rd=(w-eye)/d;float dens=.35+1.6*(1.-exp(-60./fogc.w));
 for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 lp=LP[i].xyz-eye;float t=clamp(dot(lp,rd),0.,d);float m=length(lp-rd*t),R=LP[i].w*.33;col+=LC[i].rgb*exp(-m*m/(R*R))*dens*.09*smoothstep(.5,3.,t);}
 frag=vec4(col,1.);}`);

// ===================== the sky: stars, no moon; the city below, under the fog coming in from the sea =====================
const skyPr=program(full,`in vec2 uv;uniform vec3 f,r,t,eye;uniform vec4 fogc;uniform float fogz,fogin;out vec4 frag;
float sq(float a){return a*a;}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h2(i),h2(i+vec2(1,0)),q.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),q.x),q.y);}
float stars(vec3 d,float sc,float th){vec3 p=d*sc,c=floor(p),q=fract(p)-.5;float h=h3(c);if(h<th)return 0.;vec3 o=vec3(h3(c+1.7),h3(c+3.1),h3(c+5.3))-.5;vec3 e=q-o*.6;float px=sc*.0022;return exp(-dot(e,e)/(px*px))*(.35+.65*(h-th)/(1.-th));}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);vec3 col;
 if(d.z>-.002){
  float el=max(d.z,0.);col=mix(vec3(.06,.07,.1),vec3(.012,.017,.034),sqrt(clamp(el*2.,0.,1.)));
  // the Milky Way: a soft band across the sky
  vec3 gp=normalize(vec3(.42,-.62,.66));float b=exp(-sq(dot(d,gp)*5.5))*(.5+.8*n2(vec2(atan(d.y,d.x)*6.,d.z*9.)));col+=vec3(.05,.052,.06)*b*smoothstep(.0,.25,el);
  float s=stars(d,260.,.965)*1.3+stars(d,110.,.985)*2.4+stars(d,520.,.95)*.6;col+=vec3(.9,.92,1.)*s*smoothstep(.0,.12,el)*(1.-smoothstep(.5,.8,fogin));
  // the glow of the city and the fog over it, low down
  col+=vec3(.16,.105,.06)*exp(-el*9.)*.55+fogc.rgb*exp(-el*14.)*1.1;
  col=mix(col,fogc.rgb*(1.05+.25*exp(-el*6.)),smoothstep(.72,.97,fogin)*.9);   // fix-sunday: inside the fog (the bridge, the upper woods) the sky is the fog
 }else{
  // the city: a lit carpet on the plane below, seen through the fog; the sea to the west, dark
  float tt=(${CITYZ}.-eye.z)/d.z;vec3 P=eye+d*tt;vec2 g=P.xy;
  float cell=22.;vec2 id=floor(g/cell),q=g-(id+.5)*cell;float h=h2(id);vec2 o=(vec2(h2(id+.3),h2(id+.7))-.5)*cell*.7;
  float fw=max(length(fwidth(g)),.5);float rr=max(1.2,fw*.9);
  float lit=step(.45,h)*exp(-dot(q-o,q-o)/(rr*rr))*min(1.,sq(2.6/rr))*(.6+.8*h2(id+.9));
  float street=max(1.-smoothstep(0.,max(2.,fw),abs(mod(g.x,140.)-70.)),1.-smoothstep(0.,max(2.,fw),abs(mod(g.y,170.)-85.)));
  // the bay: south of the city's hill, its far shore lit two miles off; the open sea to the west
  // fix-sunday (the atlas): the city is south of the strait, which runs east-west under the bridge; the headland and the mountain north of it are dark
  float shore=${SHY[0].toFixed(0)}.+60.*sin(g.x*.0011)+50.*n2(g*.003),far2=${SHY[1].toFixed(0)}.+80.*sin(g.x*.0009+1.);
  float water=smoothstep(shore-40.,shore+40.,g.y)*smoothstep(far2+40.,far2-40.,g.y);
  float land=smoothstep(-2600.,-2200.,g.x)*(1.-water)*smoothstep(shore+60.,shore-60.,g.y);float dist=length(g-vec2(-80.,-900.));land*=1.-smoothstep(6000.,8000.,dist);
  col=vec3(.012,.014,.02)+land*(vec3(1.,.62,.3)*lit*2.6+vec3(.6,.38,.16)*street*.35*min(1.,3./fw)+vec3(.06,.042,.026));
  // on the water: the dark, the shore lights drawn down it in long broken streaks
  float az=atan(d.y,d.x);float col_=h2(vec2(floor(az*420.),3.)),wav=n2(vec2(g.x*.02,g.y*.25));
  vec3 wcol=vec3(.008,.012,.022)+vec3(1.,.6,.28)*step(.55,col_)*wav*wav*.22*(1.-smoothstep(200.,1600.,abs(g.y-shore)))+vec3(.03,.04,.06)*n2(g*.01);
  col=mix(col,wcol,water*smoothstep(-2600.,-2200.,g.x));
  col=mix(col,vec3(.01,.014,.024),(1.-smoothstep(-2600.,-2200.,g.x)));
  // the fog bank coming in from the sea: it lies over the west of the city and over the low ground, lit from under by the lamps
  float bank=smoothstep(-200.,-1800.,g.x+400.*n2(g*.002))*fogin;bank=clamp(bank+.25*(n2(g*.004)-.5)*fogin,0.,1.);
  col=mix(col,fogc.rgb*1.5+vec3(.06,.04,.022)*land,bank*.9);
  float far=1.-exp(-tt/5000.);col=mix(col,fogc.rgb,far*.6);
  col=mix(col,fogc.rgb,smoothstep(.72,.97,fogin)*.85);                       // fix-sunday: and so is the ground below, as the near fog bank has it
 }
 frag=vec4(col,1.);}`);
function drawSky(s){gl.disable(gl.DEPTH_TEST);const u=use(skyPr,[]);gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform3fv(u.eye,eye);
 const a=AIR(s);gl.uniform4f(u.fogc,a[1],a[2],a[3],a[0]);gl.uniform1f(u.fogin,.45+.55*fogAt(s));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}

// ===================== building it =====================
const beacons=[];let PIECES=[];
const G_=[];                                                     // the vertices: x y z u v r g b k
const q=(A,B,C,D,col,k=20,uv=[0,0,1,1])=>{const [x,y,r_,b_]=uv;for(const [W,u,v] of [[A,x,y],[B,r_,y],[C,r_,b_],[A,x,y],[C,r_,b_],[D,x,b_]])G_.push(W[0],W[1],W[2],u,v,col[0],col[1],col[2],k)};
function post(A,B,r,c,n=6,r2=r,k=20){const m=unit(sub(B,A)),u=unit(cross(m,abs(m[2])>.91?[1,0,0]:[0,0,1])),v=cross(u,m),o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));let h=o(0);
 for(let i=1;i<=n;i++){const l=o(i);q(add(A,mul(h,r)),add(A,mul(l,r)),add(B,mul(l,r2)),add(B,mul(h,r2)),mul(c,.75+.25*h[0]+.15*h[2]),k,[(i-1)/n,1,i/n,0]);h=l}}
// a box with its corners in world space (axis-aligned in a frame: o, ax, ay given), sizes along each, height z0..z1
function box(o,ax,ay,a0,a1,b0,b1,z0,z1,c,k=20,top=true){const P=(a,b,z)=>[o[0]+ax[0]*a+ay[0]*b,o[1]+ax[1]*a+ay[1]*b,o[2]+z];
 q(P(a0,b0,z0),P(a1,b0,z0),P(a1,b0,z1),P(a0,b0,z1),c,k,[a0,z0,a1,z1]);q(P(a1,b1,z0),P(a0,b1,z0),P(a0,b1,z1),P(a1,b1,z1),c,k,[a0,z0,a1,z1]);
 q(P(a0,b1,z0),P(a0,b0,z0),P(a0,b0,z1),P(a0,b1,z1),c,k,[b0,z0,b1,z1]);q(P(a1,b0,z0),P(a1,b1,z0),P(a1,b1,z1),P(a1,b0,z1),c,k,[b0,z0,b1,z1]);
 if(top)q(P(a0,b0,z1),P(a1,b0,z1),P(a1,b1,z1),P(a0,b1,z1),mul(c,.9),k,[a0,b0,a1,b1])}
// the road's own frame at s: o, along, across
const frame=s=>{const h=heading(s);return [at(s),[sin(h),cos(h),0],[cos(h),-sin(h),0]]};
const glowAt=(p,c,r)=>{const R=r;q([p[0]-R,p[1],p[2]-R],[p[0]+R,p[1],p[2]-R],[p[0]+R,p[1],p[2]+R],[p[0]-R,p[1],p[2]+R],c,7);q([p[0],p[1]-R,p[2]-R],[p[0],p[1]+R,p[2]-R],[p[0],p[1]+R,p[2]+R],[p[0],p[1]-R,p[2]+R],c,7)};
const SODIUM=[1,.62,.3],WARM=[1,.8,.55],PALE=[.9,.88,.82];
function streetLamp(s,e,arm=.9,h=4.6){const p=at(s,e*5.25,0),hp=at(s,e*(5.25-arm),h+.2);p[2]=at(s)[2]+.15;
 post(p,add(p,[0,0,h]),.06,[.32,.33,.35],7,.045,8);post(add(p,[0,0,h]),hp,.04,[.32,.33,.35],5,.04,8);
 const lp=add(hp,[0,0,-.12]);glowAt(lp,[1,.75,.45],.12);lampAt(add(lp,[0,0,-.3]),mul(SODIUM,1.25),20);beacons.push({s,p:lp,c:SODIUM,r:1.8})}
function street(){
 const ash=[.3,.3,.31],stone=[.62,.58,.52],pale=[.78,.76,.71];
 for(let s=roadStart;s<STREET_END+40;s+=2){const b=s+2,w=paved(s),w2=paved(b);
  for(const e of [-1,1]){
   // kerb, pavement, and the fronts' line
   q(at(s,e*w),at(b,e*w2),at(b,e*w2,.15),at(s,e*w,.15),ash,16);
   const fr=e>0?9.15:8.35;if(s<STREET_END-14)q(at(s,e*w,.15),at(s,e*fr,.15),at(b,e*fr,.15),at(b,e*w2,.15),[.36,.35,.34],16);
  }}
 // Elysium's front (the right-hand side from s -58 to 62): pale stone, eleven metres high, white fins, the doorway with its curtain under the canopy
 {const [o,A,X]=frame(0);const P=(s,x,z)=>add(add(add(o,mul(A,s)),mul(X,x)),[0,0,z]);
  const fq=(s0,s1,z0,z1,x,c,k=16)=>q(P(s0,x,z0),P(s1,x,z0),P(s1,x,z1),P(s0,x,z1),c,k,[s0,z0,s1,z1]);
  fq(-58,.25,0,11,9.15,pale);fq(3.25,62,0,11,9.15,pale);fq(.25,3.25,3.2,11,9.15,pale);
  fq(.25,3.25,0,3.2,9.3,[.5,.22,.16],22);                          // the curtain, lit from inside
  for(let i=1;i<14;i++)for(const sg of [-1,1]){const xx=sg*(2.3+i*1.25+i*i*.04),s_=1.75-xx;box(o,A,X,s_-.07,s_+.07,8.93,9.15,.12,9.6,[.92,.92,.9],16)}
  box(o,A,X,-.3,3.8,4.95,9.15,3.05,3.18,[.95,.95,.93],19);           // the canopy
  for(const ss of [-.2,3.7])post(P(ss,5.23,.15),P(ss,5.23,3.05),.035,[.7,.72,.75],6,.035,8);
  for(const ss of [-.3+.5,1.75,3.3])for(const xx of [6.0,7.4,8.6])glowAt(P(ss,xx,3.0),[1,.85,.6],.07);
  lampAt(P(1.75,7,2.6),[1,.82,.6],7);lampAt(P(-3,9.,5.4),[.9,.82,.7],8);lampAt(P(6.5,9.,5.4),[.9,.82,.7],8);
  fq(-58,62,10.2,10.32,9.0,[1,.95,.85],22);                         // the strip of light along the top
  // across the road: the stone houses, four floors and a mansard, lit windows here and there
  let ss=-65,seed=3;while(ss<STREET_END-20){const w=19+(seed*7%6);seed++;const tint=[.55+.05*(seed%3),.5+.04*(seed%2),.44];
   const z1=14.5+(seed%3)*1.2;fq(ss+w,ss,0,z1,-8.35,tint);
   for(let f=0;f<4;f++){const z0=f?4.6+(f-1)*3.4:1.0,z2=z0+(f?2.2:2.6);for(let wi=0;wi<floor(w/3.2);wi++){const a=ss+1+wi*3.2,b=a+1.3;q(P(b,-8.32,z0),P(a,-8.32,z0),P(a,-8.32,z2),P(b,-8.32,z2),[f?.42:.55,1.25,0],11,[wi+seed*3,f,wi+seed*3+1,f+1])}}
   q(P(ss+w,-8.35,z1),P(ss,-8.35,z1),P(ss,-6.8,z1+2.6),P(ss+w,-6.8,z1+2.6),[.2,.21,.24],16);ss+=w}
  // beyond the club, the same on the right
  ss=62;seed=11;while(ss<STREET_END-14){const w=18+(seed*5%7);seed++;const tint=[.58,.54,.48],z1=13.5+(seed%3);fq(ss,ss+w,0,z1,9.15,tint);
   for(let f=0;f<4;f++){const z0=f?4.6+(f-1)*3.3:1.0,z2=z0+(f?2.1:2.5);for(let wi=0;wi<floor(w/3.2);wi++){const a=ss+1+wi*3.2,b=a+1.3;q(P(a,9.12,z0),P(b,9.12,z0),P(b,9.12,z2),P(a,9.12,z2),[f?.4:.5,1.2,0],11,[wi+seed*3,f,wi+seed*3+1,f+1])}}
   q(P(ss,9.15,z1),P(ss+w,9.15,z1),P(ss+w,7.6,z1+2.6),P(ss,7.6,z1+2.6),[.2,.21,.24],16);ss+=w}
  // the end of the street: a dark wall of trees and the hill beyond, where the road turns right
 }
 // the lamps, where the Elysium page has them, then on along the street, and up the first of the hill
 for(const [s,e] of [[14.75,1],[-2.75,1],[-9.75,1],[35.75,1],[25.75,-1],[-.25,-1],[-24.25,-1]])streetLamp(s,e);
 for(let s=60;s<STREET_END-10;s+=24)streetLamp(s,s%48<24?1:-1);
 for(let s=STREET_END+40;s<BR.r0+20;s+=42)streetLamp(s,1,.8,6.2);
 for(let s=BR.r0+60;s<BR.d0-170;s+=46)streetLamp(s,s%92<46?1:-1,.8,6.2);   /* fix-sunday: the ramp up from the Marina lit too (was dark until the deck) */
 for(let s=PRH.out+12;s<CLIMB+330;s+=42)streetLamp(s,1,.8,6.2);   // w3-head: from the old bore's portal (was CLIMB-30)
}
// the last houses on the hill: small, set back, a few windows lit
function houses(){let n=0;for(let s=CLIMB-10;s<CLIMB+300;s+=31){for(const e of [-1,1]){if(hash2(s,e)<.3||s<PRH.out+8)continue;const off=e*(13+hash2(s,e*3)*6),p=at(s,off),z=terZ(p[0],p[1]);
  const [o,A,X]=frame(s);const oo=[p[0],p[1],z-.4];const w=8+hash2(s,e*5)*4,dpt=7+hash2(e,s)*3,c=[.45+.1*hash2(s,9),.42,.38];
  box(oo,A,X,-w/2,w/2,-dpt/2,dpt/2,0,5.2,c,16,false);
  const r=[.13,.12,.13];const P=(a,b,zz)=>[oo[0]+A[0]*a+X[0]*b,oo[1]+A[1]*a+X[1]*b,oo[2]+zz];
  q(P(-w/2-.4,-dpt/2-.4,5.2),P(w/2+.4,-dpt/2-.4,5.2),P(w/2+.4,0,7.6),P(-w/2-.4,0,7.6),r,20);q(P(w/2+.4,dpt/2+.4,5.2),P(-w/2-.4,dpt/2+.4,5.2),P(-w/2-.4,0,7.6),P(w/2+.4,0,7.6),r,20);
  const face=-e*dpt/2-e*.03;for(let i=0;i<3;i++)for(let f=0;f<2;f++){const a=-w/2+1.2+i*(w-2.4)/2-.55,b=a+1.1,z0=1.0+f*2.4;
   e>0?q(P(a,face,z0),P(b,face,z0),P(b,face,z0+1.4),P(a,face,z0+1.4),[.5,1.1,0],11,[n+i,f,n+i+1,f+1]):q(P(b,face,z0),P(a,face,z0),P(a,face,z0+1.4),P(b,face,z0+1.4),[.5,1.1,0],11,[n+i,f,n+i+1,f+1])}
  n+=7;if(hash2(s,e*7)>.5)lampAt(P(0,face-e*1.5,2.2),[.7,.5,.3],6)}}}
// a reflector: a small plate facing back down the road (and one facing up it), bright only in a head lamp's beam
const refl_=(p,c,A)=>{const w=.045,h=.09;for(const f of [-1,1])q([p[0]-A[1]*w*f,p[1]+A[0]*w*f,p[2]-h],[p[0]+A[1]*w*f,p[1]-A[0]*w*f,p[2]-h],[p[0]+A[1]*w*f,p[1]-A[0]*w*f,p[2]+h],[p[0]-A[1]*w*f,p[1]+A[0]*w*f,p[2]+h],c,23)};
function roadway(){
 for(let s=STREET_END-2;s<ROADVIS;s+=2){const b=s+2,w=paved(s),w2=paved(b);
  // the old road's shoulders, gravel and needles, down to where the ground takes over
  if(s>BR.r0+40&&s<PRH.out+2)continue;   // the bridge has its walkways instead (bridge()); w3-head: the piece and the old bore to its portal
  for(const e of [-1,1]){const g=[.16,.15,.13];q(at(s,e*w,-.02),at(b,e*w2,-.02),at(b,e*(w2+2.6),-.34),at(s,e*(w+2.6),-.34),g,5)}}
 for(let s=roadStart;s<ROADVIS;s+=2){if(s>=BR.d0-1&&s<PRH_END-1)continue;const b=s+2,w=paved(s),w2=paved(b);q(at(s,-w),at(s,w),at(b,w2),at(b,-w2),[1,1,1],1,[-w,s,w,b])}
 // where the lot ends: a low stone wall and the drop beyond it
 box(at(ROADVIS),...frame(ROADVIS).slice(1),-.3,.3,-18,5,-1.2,.75,[.48,.46,.42],16);
 // rails where the ground falls away, white posts with their reflectors where it does not
 for(let s=STREET_END+62;s<G-6;s+=4){if(s>BR.r0+40&&s<PRH.out+6)continue;for(const e of [-1,1]){const p=at(s,e*5.1),z=terZ(...at(s,e*9.5).slice(0,2)),fall=height(s)-z;
   const refl=e<0?[1,.5,.12]:[.9,.9,.95];
   if(PINS.some(([c,pe])=>pe===e&&s>c-12&&s<c+64)){}else if(fall>2.2){for(const [z0,z1,x0,x1] of [[.42,.50,4.31,4.25],[.50,.58,4.25,4.31],[.58,.66,4.31,4.25],[.66,.74,4.25,4.31]])q(at(s,e*x0,z0),at(s+4,e*x0,z0),at(s+4,e*x1,z1),at(s,e*x1,z1),[.50,.52,.55],8);   // w3-mountain: a W-beam on timber posts (was one flat strip)
    for(const ds of [0,2]){post(at(s+ds,e*4.45,-.4),at(s+ds,e*4.45,.74),.08,[.27,.22,.17],4,.08,16);post(at(s+ds,e*4.36,.42),at(s+ds,e*4.36,.70),.06,[.25,.2,.16],4,.06,16)}
    if(s%12===0)refl_(at(s,e*4.18,.6),refl,frame(s)[1])}
   else if(s%16===0){post(at(s,e*4.5,-.2),at(s,e*4.5,.95),.06,[.82,.82,.8],5,.06,16);refl_(at(s,e*4.42,.82),refl,frame(s)[1])}}}
}
function forest(){
 let seed=77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 const card=(p,h,w,col,t,turn)=>{const u=[cos(turn)*w,sin(turn)*w,0],u2=[-sin(turn)*w,cos(turn)*w,0],up=[0,0,h];
  q(sub(p,u),add(p,u),add(add(p,u),up),add(sub(p,u),up),col,2,[t[0],t[3],t[2],t[1]]);q(sub(p,u2),add(p,u2),add(add(p,u2),up),add(sub(p,u2),up),col,2,[t[0],t[3],t[2],t[1]])};
 const TALL=[.01,0,.46,1],BUSH=[.48,.61,.99,1],MID=[.57,0,.92,.609];
 const z0_=(x,y)=>NEAR(x,y,64)[1];
 for(let y=TER.y0;y<1500+LB;y+=4.5)for(let x=TER.x0;x<350;x+=4.5){const px=x+rnd()*4.5,py=y+rnd()*4.5,[d0,,s0]=NEAR(px,py,64);
  if(d0<6.2||prhLand(px,py))continue;if(s0<CLIMB+60&&d0<60)continue;if(s0<BR.d1-40)continue;   /* fix-sunday: no woods at the Marina, the ramp or the bridge (they stood as black walls along the ramp) */
  // the summit is open: the lot, the dome and its terrace
  const ob=[px-OBS(0,0)[0],py-OBS(0,0)[1]];if(hypot(...ob)<34)continue;if(s0>G-10&&d0<26)continue;
  const near=d0<70,pr=near?.34:d0<150?.08:.02;if(rnd()>pr)continue;
  const z=terZ(px,py);if(z<4)continue;if(z<z0_(px,py)-4&&d0>10&&rnd()<.9)continue;if(s0>G-20&&d0>12)continue;if([774+LB,1129+LB,1464+LB].some(h=>s0>h-25&&s0<h+80)&&d0>9&&rnd()<.85)continue;   // round the hairpins the hill is open: the city shows below          // below the road: mostly open, so the city shows
  const big=rnd()<.6,h=big?14+rnd()*14:3+rnd()*4,w=min(h*(big?.36:.6),d0-4.4),col=mul(big?[.30,.38,.40]:[.36,.44,.42],.6+rnd()*.4);
  if(big&&d0<38&&s0>CLIMB+40&&s0<G-14)continue;   // w3-mountain: built trees stand here (woodsNear)
  card([px,py,z-.4],h,w,col,big?(rnd()<.5?TALL:MID):BUSH,rnd()*PI);
  if(big&&near&&rnd()<.4)post([px,py,z-.5],[px+.3,py,z+h*.6],.25+rnd()*.25,[.3,.24,.2],6,.14,3)}
}
// ===================== w3-mountain: the woods close to the climb, from the shared tree set; the road's own sides =====================
// forest()'s flat cards stay beyond forty metres. Inside it the trees are built by ../../routes/shared/trees.js (its night kit: bark k 3, sprays k 2
// cut from the same forest picture these cards use). TREES writes through K, so K here is a thin adapter onto this page's q and post.
const hsh=(i,j=0)=>hash2(i,j);
const K={q:(A,B,C,D,c,k=20,uv=[0,0,1,1])=>q(A,B,C,D,c,k,uv),
 q4:(A,B,C,D,a,b,c_,d,col,k=20)=>{const o=Array.isArray(col[0])?col:[col,col,col,col];for(const [W,t,cc] of [[A,a,o[0]],[B,b,o[1]],[C,c_,o[2]],[A,a,o[0]],[C,c_,o[2]],[D,d,o[3]]])G_.push(W[0],W[1],W[2],t[0],t[1],cc[0],cc[1],cc[2],k)},
 post:(P,Q,r,c,n=6,r2=r,k=20)=>post(P,Q,r,c,n,r2,k),put(){},group(o,fn){fn()}};
const PINS=[[2664,-1],[774+LB,1],[1129+LB,-1],[1464+LB,1],[3959,-1]];                 // the climb's corners and their outsides (+1 right)
function woodsNear(){
 if(typeof TREES==='undefined')return;TREES.ground=(x,y)=>terZ(x,y);let n=0,f=0;
 for(let s=max(CLIMB+40,PRH.out+6);s<G-14;s+=2.6)for(const e of [-1,1]){const h=hash2(s*.37,e*5.1);if(h>.6)continue;
  const d=paved(s)+4.6+hash2(e*3.3,s*.71)**1.3*34,p=at(s+hash2(s,e*9)*3,e*d),[d0,z0,s0]=NEAR(p[0],p[1],64);if(d0<paved(s)+3.8)continue;
  const z=terZ(p[0],p[1]);if(z<4)continue;const open=PINS.some(([c])=>s0>c-25&&s0<c+80)&&d0>9;if((open||z<z0-4&&d0>10)&&hash2(p[0],p[1]*.3)<.85)continue;
  const kind=hash2(p[1],p[0]);if(kind<.5)TREES.redwood(p[0],p[1],z-.4,28+kind*40,{lod:1});else if(kind<.8)TREES.fir(p[0],p[1],z-.3,14+kind*16,{lod:1});else TREES.bay(p[0],p[1],z-.2,5+kind*5);n++;
  // sword fern and young growth at their feet
  for(let i=0;i<3;i++){const a=i*2.1+h*6,r_=1.5+2.5*hash2(i,s),u=p[0]+cos(a)*r_,v=p[1]+sin(a)*r_;if(NEAR(u,v,24)[0]<paved(s)+1.6)continue;TREES.fern(u,v,terZ(u,v)-.05,.8+.6*hash2(u,v));f++}}
 woodsNear.n=[n,f]}
// the road's sides on the climb: rock where it is cut into the hill, a stone wall round the outside of each hairpin, chevrons on it, and the county's
// W-beam where the hill falls away, on timber posts, its reflectors lit only by head lamps (k 23)
function roadSides(){
 const ROCK=[.40,.38,.35],GALV=[.46,.48,.50],WOOD=[.25,.21,.17],STONE=[.47,.45,.41];
 for(let s=max(CLIMB+40,PRH.out+4);s<G-10;s+=2.5){const t=s+2.5,w0=paved(s),w1=paved(t);
  for(const e of [-1,1]){const pa=at(s,e*(w0+8)),pb=at(t,e*(w1+8)),ra=terZ(pa[0],pa[1])-height(s),rb=terZ(pb[0],pb[1])-height(t);if(ra<1.6||rb<1.6)continue;
   if(NEAR(pa[0],pa[1],48)[2]<s-60||NEAR(pa[0],pa[1],48)[2]>s+60)continue;
   const J=i=>hash2(floor(s/2.5)+i*7.1,e*3+i),prof=(m,w,r)=>[[w+.9,-.34],[w+1.3+.3*J(1),r*.35],[w+1.8+.4*J(2),r*.7],[w+2.6,r*.92],[w+8,r]].map(([x,z])=>at(m,e*x,z));
   const A=prof(s,w0,ra),B=prof(t,w1,rb);for(let i=0;i<4;i++)e>0?q(A[i],B[i],B[i+1],A[i+1],mul(ROCK,.85+.3*J(i+3)),16):q(B[i],A[i],A[i+1],B[i+1],mul(ROCK,.85+.3*J(i+3)),16)}}
 for(const [c,e] of PINS){for(let s=c-10;s<c+62;s+=2){const w=paved(s)+.9;box(at(s,e*w,-.8),...frame(s).slice(1),0,2.1,-.28,.28,0,1.6+.05*sin(s*1.7),mul(STONE,.9+.2*hash2(s,e)),16)}
  for(let s=c+4;s<c+52;s+=12){const F=frame(s),p=at(s,e*(paved(s)+.95),1.15),A=F[1],X=F[2],P=(a,b,z)=>[p[0]+A[0]*a+X[0]*b,p[1]+A[1]*a+X[1]*b,p[2]+z];
   q(P(-.02,-.45,.85),P(-.02,.45,.85),P(-.02,.45,0),P(-.02,-.45,0),[1,.72,.08],23);
   for(const z of [.12,.47]){const k=-e;q(P(-.04,-.25*k,z+.3),P(-.04,-.05*k,z+.3),P(-.04,.2*k,z+.15),P(-.04,0,z+.15),[.02,.02,.02],20);q(P(-.04,0,z+.15),P(-.04,.2*k,z+.15),P(-.04,-.05*k,z),P(-.04,-.25*k,z),[.02,.02,.02],20)}
   post(at(s,e*(paved(s)+.95),.8),at(s,e*(paved(s)+.95),1.15),.04,[.3,.3,.32],4,.04,8)}}
}
function terrain(){const W=TER.W+1;for(let j=0;j<TER.H;j++)for(let i=0;i<TER.W;i++){const x=TER.x0+i*TER.n,y=TER.y0+j*TER.n,P=(a,b)=>[x+a*TER.n,y+b*TER.n,TER.z[(j+b)*W+i+a]];
  const zs=[P(0,0),P(1,0),P(1,1),P(0,1)];if(max(...zs.map(p=>p[2]))<SEAZ+1){q(...zs,[.022,.03,.045],8);continue}   // the strait: dark water that takes the lamps' light (fix-sunday)
  const c=[.11,.12,.1];q(P(0,0),P(1,0),P(1,1),P(0,1),c,5)}}

// ===================== Ascension Bridge (fix-sunday) =====================
// The bridge out of the city, as Keep Up and the night pages have it: international orange, two Art Deco towers with stepped legs and portals,
// the main cables over them, suspenders, a lamp every fifty metres each side. At ten to eleven it is in the fog: the towers go up into it,
// the lamps make soft pools along the deck, the water is somewhere below. The ramp up from the Marina stands on concrete piers.
function bridge(){
 const OR=[.70,.22,.10],ORD=[.46,.15,.08],CON=[.36,.35,.33],WALK=[.30,.30,.30],P=(s,x,z)=>at(s,x,z);
 const top=DZ+150,W=7.6;                                         // tower top above the water; cable plane x
 // the walkways and the orange railing each side; the deck's side, the stiffening truss under the main span
 for(let s=BR.r0+40;s<BR.d1;s+=4){const b=s+4;for(const e of [-1,1]){
  q(P(s,e*3.5,.0),P(b,e*3.5,.0),P(b,e*6.0,.12),P(s,e*6.0,.12),WALK,5);q(P(s,e*3.5,.14),P(b,e*3.5,.14),P(b,e*3.5,-.02),P(s,e*3.5,-.02),[.5,.5,.48],16);
  q(P(s,e*6.0,1.2),P(b,e*6.0,1.2),P(b,e*6.0,1.12),P(s,e*6.0,1.12),OR,19);post(P(s,e*6.0,.1),P(s,e*6.0,1.2),.035,OR,4,.035,19);
  if(s>BR.sh0-80&&s<BR.sh1+40)q(P(s,e*6.3,.15),P(b,e*6.3,.15),P(b,e*6.3,-7.5),P(s,e*6.3,-7.5),ORD,19);
  else q(P(s,e*6.1,.15),P(b,e*6.1,.15),P(b,e*6.1,-1.6),P(s,e*6.1,-1.6),CON,16)}
  if(s>BR.sh0-80&&s<BR.sh1+40)q(P(s,-6.3,-7.5),P(b,-6.3,-7.5),P(b,6.3,-7.5),P(s,6.3,-7.5),ORD,19)}
 // the ramp's piers over the Marina, and the north viaduct's onto the headland
 for(let s=BR.r0+60;s<BR.d1;s+=48){if(s>BR.sh0-40&&s<BR.sh1)continue;const z=height(s),g=terZ(...at(s).slice(0,2));if(z-g<3)continue;for(const e of [-1,1])box(at(s,e*4.2,-z+g-1),...frame(s).slice(1),-1.1,1.1,-1.1,1.1,0,z-g-1.6+1,CON,16)}
 // the towers: two legs each side, stepped in as they rise, joined by portals; the lamps at their feet light them up into the fog
 for(const t of [BR.t1,BR.t2]){const [o,A,X]=frame(t),z0=SEAZ-1,zd=height(t);
  for(const e of [-1,1]){const L=(a,b,za,zb)=>{const c=at(t,e*8.4,0);c[2]=zd;box([c[0],c[1],zd],A,X,-a,a,-b,b,za-zd,zb-zd,OR,19)};
   L(3.2,2.2,z0,zd+40);L(2.7,1.9,zd+40,zd+90);L(2.2,1.6,zd+90,zd+125);L(1.8,1.3,zd+125,top);
   const c=at(t,e*8.4,0);c[2]=zd;lampAt([c[0],c[1],zd+3],[1,.55,.28],26);lampAt([c[0],c[1],zd+60],[1,.5,.25],40);
   glowAt([c[0],c[1],top+1.2],[1,.12,.05],.7);beacons.push({s:t,p:[c[0],c[1],top+1.2],c:[1,.15,.06],r:3})}
  // the pier round both legs at the water, and the portals
  box([o[0],o[1],zd],A,X,-9,9,-15,15,z0-zd-2,z0-zd+6,CON,16);
  for(const [za,zb] of [[-7,-2.5],[38,44],[86,92],[121,126],[top-6-zd,top-zd]])box([o[0],o[1],zd],A,X,-1.4,1.4,-8.4,8.4,za,zb,OR,19);
  // the portal's Art Deco fins: vertical ribs on each leg's face toward the road
  for(const e of [-1,1])for(const zz of [[0,38],[44,86]])for(const f of [-1,1])box([o[0],o[1],zd],A,X,f*2.4-.3,f*2.4+.3,e*8.4-e*1.7,e*8.4-e*2.1,zz[0],zz[1],ORD,19)}
 // the main cables: from the anchorages, over the towers, down to the deck at mid-span; the suspenders down to the deck
 const anc=[BR.t1-330,BR.t2+300],cz=s=>{const zd=height(s);if(s<=BR.t1){const u=(s-anc[0])/(BR.t1-anc[0]);return mix(height(anc[0])+3,top,u*u*.6+u*.4)}
  if(s>=BR.t2){const u=(anc[1]-s)/(anc[1]-BR.t2);return mix(height(anc[1])+3,top,u*u*.6+u*.4)}const u=(s-(BR.t1+BR.t2)/2)/((BR.t2-BR.t1)/2);return DZ+6+(top-DZ-6)*u*u};
 for(const e of [-1,1]){for(let s=anc[0];s<anc[1];s+=12){const b=min(s+12,anc[1]);post(P(s,e*W,cz(s)-height(s)),P(b,e*W,cz(b)-height(b)),.42,OR,6,.42,19)}
  for(let s=anc[0]+15;s<anc[1]-10;s+=15){if(abs(s-BR.t1)<6||abs(s-BR.t2)<6)continue;const h=cz(s)-height(s);if(h<2)continue;post(P(s,e*W,.1),P(s,e*W,h),.05,OR,4,.05,19)}
  for(const a of anc)box(at(a,e*W,-2),...frame(a).slice(1),-6,6,-2.5,2.5,0,6,CON,16)}
 // w3-mountain: the cables' necklace, as Keep Up's bridge has it: a warm bulb every six metres along the top of each main cable, on a short stalk,
 // each with its glow; in the fog they go off into it in two strings of soft lights over the towers
 for(const e of [-1,1])for(let s=anc[0]+6;s<anc[1]-4;s+=6.25){if(abs(s-BR.t1)<4||abs(s-BR.t2)<4)continue;const z=cz(s)-height(s),p=P(s,e*W,z+.42),b=P(s,e*W,z+.78);
  post(p,b,.035,[.25,.25,.25],3,.035,16);post(b,P(s,e*W,z+.96),.09,[1.6,1.2,.7],5,.09,22);glowAt(P(s,e*W,z+.87),[1,.80,.50],.22)}
 // the lamps along the deck, both sides, every fifty metres: soft sodium pools in the fog
 for(let s=BR.d0-150;s<BR.d1+10;s+=50)for(const e of [-1,1]){const ss=s+(e>0?25:0),p=at(ss,e*5.6),hp=at(ss,e*4.6,7.2);post(p,add(p,[0,0,7.2]),.07,OR,6,.05,19);post(add(p,[0,0,7.2]),hp,.05,OR,4,.05,19);
  const lp=add(hp,[0,0,-.15]);glowAt(lp,[1,.72,.42],.14);lampAt(add(lp,[0,0,-.3]),mul(SODIUM,1.3),22);beacons.push({s:ss,p:lp,c:SODIUM,r:1.8})}
 // at the north end, Ascension Head: the green board over the road where the old state road leaves the bridge's approach
 {const s=BR.d1+30;for(const e of [-1,1])post(P(s,e*6.6,-.2),P(s,e*6.6,6.4),.12,[.32,.33,.35],6,.1,8);q(P(s,-6.6,6.6),P(s,6.6,6.6),P(s,6.6,6.4),P(s,-6.6,6.4),[.32,.33,.35],8)}
}
// the summit: the upper gate, the wall, the lot, the dome on its terrace (as the observatory page has them)
function summit(){
 const stone=[.5,.48,.44],[o,A,X]=frame(G);
 for(const e of [-1,1]){box(at(G,e*4.6),A,X,-.5,.5,-.5,.5,0,2.6,stone,16);box(at(G,e*4.6),A,X,-.6,.6,-.6,.6,2.6,2.75,mul(stone,1.1),16);
  const lp=at(G,e*4.6,3.05);post(at(G,e*4.6,2.75),at(G,e*4.6,2.95),.12,[.15,.15,.16],6,.12,8);glowAt(lp,[1,.82,.55],.16);lampAt(add(lp,[0,0,.1]),[1,.75,.45],13);beacons.push({s:G,p:lp,c:[1,.74,.4],r:1.2});
  // the wall away from the gate
  for(let x=5.1;x<34;x+=2){const a=at(G,e*x),b=at(G,e*(x+2));const za=terZ(a[0],a[1]),zb=terZ(b[0],b[1]);q([a[0],a[1],za-1],[b[0],b[1],zb-1],[b[0],b[1],zb+1.5],[a[0],a[1],za+1.5],stone,16)}
  // the iron gate's leaves, open back against the wall
  for(let i=0;i<14;i++){const p=at(G+.2+i*.12,e*(4.3-.02*i));post(add(p,[0,0,.1]),add(p,[0,0,2.3]),.018,[.08,.08,.09],4,.018,8)}
  post(at(G+.2,e*4.3,2.3),at(G+1.8,e*4.0,2.3),.025,[.08,.08,.09],4,.025,8)}
 // the lot: gravel, two lamps
 const gz=TOPZ;for(let s=G;s<G+26;s+=2)q(at(s,-17,-.03),at(s,-3.5,-.03),at(s+2,-3.5,-.03),at(s+2,-17,-.03),[.3,.29,.27],5);
 for(const [x,y] of [[3.4,-14.2],[18.5,-21.5]]){const p=OBS(x,y);p[2]=gz;post(p,add(p,[0,0,4.2]),.06,[.2,.2,.22],6,.05,8);const lp=add(p,[0,0,4.3]);glowAt(lp,[1,.85,.6],.14);lampAt(add(lp,[0,0,-.2]),[1,.78,.5],15);beacons.push({s:G+y+31,p:lp,c:[1,.78,.5],r:1})}
 // the terrace on its rise, the white drum, the dome with its slit; the red window, the caged lamp by the door
 const C=OBS(0,0);C[2]=gz+.6;const RD=6,WH=4,RT=9.2,seg=48;
 for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,pa=r=>[C[0]+r*cos(a),C[1]+r*sin(a)],pb=r=>[C[0]+r*cos(b),C[1]+r*sin(b)];
  q([...pa(RT),C[2]-3],[...pb(RT),C[2]-3],[...pb(RT),C[2]],[...pa(RT),C[2]],stone,16);q([...pa(RT),C[2]],[...pb(RT),C[2]],[...pb(RD),C[2]],[...pa(RD),C[2]],[.4,.39,.37],16);
  // the rail round the terrace
  if(i%2===0)post([...pa(RT-.15),C[2]],[...pa(RT-.15),C[2]+1.05],.025,[.1,.1,.11],4,.025,8);
  q([...pa(RT-.15),C[2]+1.0],[...pb(RT-.15),C[2]+1.0],[...pb(RT-.15),C[2]+1.06],[...pa(RT-.15),C[2]+1.06],[.1,.1,.11],8);
  const ad=abs(((a+b)/2*180/PI-300+540)%360-180),win=abs(((a+b)/2*180/PI-326+540)%360-180);
  if(ad>7)q([...pa(RD),C[2]],[...pb(RD),C[2]],[...pb(RD),C[2]+WH],[...pa(RD),C[2]+WH],[.86,.86,.84],19);
  else{q([...pa(RD),C[2]+2.3],[...pb(RD),C[2]+2.3],[...pb(RD),C[2]+WH],[...pa(RD),C[2]+WH],[.86,.86,.84],19);q([...pa(RD-.1),C[2]],[...pb(RD-.1),C[2]],[...pb(RD-.1),C[2]+2.3],[...pa(RD-.1),C[2]+2.3],[.05,.04,.04],20)}
  if(win<3)q([...pa(RD+.02),C[2]+1.4],[...pb(RD+.02),C[2]+1.4],[...pb(RD+.02),C[2]+2.2],[...pa(RD+.02),C[2]+2.2],[.65,.13,.05],22);
  // the dome, in rings; the slit toward the north-west, dark
  for(let j=0;j<12;j++){const e0=j/12*PI/2,e1=(j+1)/12*PI/2,R0=RD*cos(e0),R1=RD*cos(e1),z0=C[2]+WH+RD*sin(e0),z1=C[2]+WH+RD*sin(e1);
   const sl=abs(((a+b)/2*180/PI-135+540)%360-180)<4&&j<11;
   q([C[0]+R0*cos(a),C[1]+R0*sin(a),z0],[C[0]+R0*cos(b),C[1]+R0*sin(b),z0],[C[0]+R1*cos(b),C[1]+R1*sin(b),z1],[C[0]+R1*cos(a),C[1]+R1*sin(a),z1],sl?[.03,.03,.035]:[.9,.9,.88],sl?20:19)}}
 const dp=[C[0]+(RD+.2)*cos(300*PI/180),C[1]+(RD+.2)*sin(300*PI/180),C[2]+2.6];glowAt(dp,[1,.85,.6],.12);lampAt(dp,[1,.8,.55],7);
 const wp=[C[0]+(RD+.6)*cos(326*PI/180),C[1]+(RD+.6)*sin(326*PI/180),C[2]+1.8];lampAt(wp,[.9,.15,.06],6);beacons.push({s:G+31,p:wp,c:[1,.2,.08],r:.7});
 // the steps up from the lot to the terrace
 for(let i=0;i<4;i++){const a=300*PI/180,r0=RT+1.6-i*.4;const p0=[C[0]+r0*cos(a),C[1]+r0*sin(a)];const t=[-sin(a)*1.2,cos(a)*1.2];
  box([p0[0],p0[1],gz],[cos(a),sin(a),0],[-sin(a),cos(a),0],-.2,.2,-1.2,1.2,-.4,.15*(i+1)+.0,[.45,.44,.41],16)}
}
function signs(){
 const img=document.createElement('canvas');img.width=1024;img.height=256;const g=img.getContext('2d');g.fillStyle='#1d2b24';g.fillRect(0,0,1024,256);g.strokeStyle='#e8e4da';g.lineWidth=8;g.strokeRect(10,10,1004,236);
 g.fillStyle='#f2efe6';g.textAlign='center';g.font='bold 76px Georgia';g.fillText('OBSERVATORY',512,112,940);g.font='bold 38px Arial';g.fillText('4 MI  \u00b7  VIA ASCENSION BRIDGE  \u00b7  GATE CLOSED 1\u20135 AM',512,190,940);
 texture('signs',img,false)}
let VAO=null,NV=0;
function buildRoad(){
 prhBuild();terInit();   // w3-head: the shared head and its land first, then this page's ground round it
 street();houses();roadway();terrain();forest();woodsNear();roadSides();summit();prhRamp();   // w3-head: the ramp to the piece's deck (was bridge())
 // the sign at the corner where the street ends
 {const [o,A,X]=frame(STREET_END+44);const p=at(STREET_END+44,5.6);post(add(p,[0,0,-.2]),add(p,[0,0,2.0]),.05,[.4,.4,.42],5,.05,8);post(add(at(STREET_END+44,7.6),[0,0,-.2]),add(at(STREET_END+44,7.6),[0,0,2.0]),.05,[.4,.4,.42],5,.05,8);
  const P=(a,b,z)=>[p[0]+X[0]*b+A[0]*a,p[1]+X[1]*b+A[1]*a,p[2]+z];q(P(-.08,2.5,1.6),P(-.08,-.5,1.6),P(-.08,-.5,2.35),P(-.08,2.5,2.35),[1,1,1],6,[0,1,1,0])}
 const a=new Float32Array(G_);NV=a.length/9;VAO=gl.createVertexArray();gl.bindVertexArray(VAO);buff(a);attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20);gl.bindVertexArray(null);G_.length=0;
 if(RIDER.who&&RIDER.who.eliday)RIDER.who.eli=RIDER.who.eliday;   // eli-look: Sunday's clothes all day (ROUTE above)
 if(testing)console.log('pisces road',NV/6|0,'quads',LAMPS.length,'lamps','near woods',woodsNear.n)}
// Tripp's car, still at the kerb ahead of Eli's where the Elysium page has it (x -15 there: 16.75 m on)
const TRIPP={s:16.75,x:3.85};
function parkedInView(){const m=CARMESH.v10||streetMesh('sedan');if(!m)return [];const p=at(TRIPP.s,TRIPP.x),d=hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]);if(d>240)return [];
 // it is solid: Eli's car stops against its back or slides along its side
 // (square into its back: stopped; a glancing touch: eased out past it, a little slower; alongside: held off its side)
 if(typeof r==='object'&&r&&abs(r.s-TRIPP.s)<4.6&&r.x>TRIPP.x-1.95){const lat=TRIPP.x-r.x;if(r.s<TRIPP.s-3.7&&lat<1.25&&r.v>0){r.s=TRIPP.s-4.6;r.v*=.3}else{r.x=mix(r.x,TRIPP.x-1.95,.25);r.v*=.995}}
 return [{m,k:'car',s:TRIPP.s,M:mm(tr(p),rz(-heading(TRIPP.s))),paint:[.5,.5,.52],d,vis:1,brake:0,steer:0,lean:0}]}
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 // at the top Marina turns into the lot and stops in the bay beside his, as the observatory page has the two cars
 if(typeof r==='object'&&r&&r.o&&r.o[0]&&r.o[0].d){const d=r.o[0].d;d.lane=r.o[0].s>G-6?-10.4:1.75;d.stop=-4}
 drawSky(s);const u=use(envPr,['road','forest','bark','signs']);const n=pickLamps();
 gl.uniform4fv(u['LP[0]'],LPv);gl.uniform4fv(u['LC[0]'],LCv);gl.uniform1i(u.nl,n);
 const hd=heading(s)+yaw,cp=at(s,x,.68),sl=(height(s+1)-height(s-1))*.5;gl.uniform3fv(u.cp,add(cp,[sin(hd)*1.9,cos(hd)*1.9,0]));gl.uniform3fv(u.cd,unit([sin(hd),cos(hd),sl]));
 gl.uniform4f(u.car,x,s,yaw,1);gl.uniform1f(u.brake,brake);
 const on=b>-1e3?1:0,mh=heading(b)+(by||0),mp=at(b,bx,.68),ms=(height(b+1)-height(b-1))*.5;gl.uniform3fv(u.mp,add(mp,[sin(mh)*1.9,cos(mh)*1.9,0]));gl.uniform3fv(u.md,unit([sin(mh),cos(mh),ms]));
 gl.uniform4f(u.mar,bx,b,by||0,on);gl.uniform1f(u.mbrake,typeof r==='object'&&r&&r.o&&r.o[0]?+(r.o[0].v<(r.o[0].pv??r.o[0].v)-.02):0);if(typeof r==='object'&&r&&r.o&&r.o[0])r.o[0].pv=r.o[0].v;
 const a=AIR(s);gl.uniform4f(u.fogc,a[1],a[2],a[3],a[0]);gl.uniform1f(u.fogz,mix(-12,TOPZ-70,fogAt(s)));gl.uniform1f(u.tm,(t||0)%4000);
 gl.bindVertexArray(VAO);gl.drawArrays(gl.TRIANGLES,0,NV);gl.bindVertexArray(null);
 prhDraw(s,x,yaw,t,a);   // w3-head: the shared Ascension Head and bridge
 if(typeof FARWORLD==='object')FARWORLD.page('observatory-road',{s,skip:{bridge:1},frame:PRH.frame,light:{preset:'night',hazeA:[a[1],a[2],a[3]],hazeS:[a[1],a[2],a[3]],vis:9000-6500*fogAt(s)}})}   // w3-farworld: the one far world (routes/shared/farworld.js) past the page's own bridge, woods and city carpet
