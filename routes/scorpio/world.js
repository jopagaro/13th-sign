// SCORPIO. Saturday 14 October 2006, 10:40 PM. Scarlett Voss against Eli, both on motorcycles, from the kerb outside Orpheus to the square in front of City Hall.
// The docks are Gemini's (../gemini/landmarks.js, unchanged), ridden the other way round, with Coal Road and the Underpass under the freeway
// covered over into the long tunnel. Orpheus's street, this road's own, joins it at the start; at the end it runs on down Keep Up's Union Street (kcity.js).
// world.js: Gemini's world.js, copied and changed: the two lines (below), the road laid along this road's line, the lamps kept out of the tunnel
// and the tunnel's own kept in it, the haze and the sky in the tunnel, Union Street in the lamp grid.
//
// Two lines. Gemini's lap (its own metres, `g`) is the one everything borrowed from Gemini is built along. This road's line (metres `s` from the start)
// runs the lap backwards: g = SC.y0 - s, and x on this road is -x on the lap. Before SC.join it is Orpheus's street, straight on from Canal Street to the east;
// after SC.kess it is Kessler Street straight on to the crossing with Orpheus's street, and from the crossing on it is Keep Up's Union Street, past the
// square in front of City Hall (kcity.js: Keep Up's metre 8745 is the crossing, and its metres fall from there the way Leo's race leaves the square). at(), heading(), height(), halfW() and sel() read the lap
// while KU is 1 (while Gemini's pieces are built, see scorpio.js) and this road's line after that.
const SC={y0:3930,join:3730,kess:-230,cross:-272,t0:1736,t1:2268,fin:4398};
// [race metres] the tunnel, the finish and where everybody rolls to
// stop: beside the column with the star (Keep Up's metre 8479), where the black bike stands at the end of the fan in Leo (../leo/places.js FAN.black)
const RS={t0:SC.y0-SC.t1,t1:SC.y0-SC.t0,fin:SC.fin,stop:SC.fin+70};
// Scarlett reads the player (racekit README, "A long duel"): she leads into the tunnel, puts her lamps out in it, comes back somewhere else,
// lets him by and takes it back; from `free` the better rider wins. Tuned with pilot.js.
const DUEL={free:2900,pace:.955,mercy:0,chase:0,m:1,script:[[0,6],[160,12],[700,16],[1300,14],[1640,12],[1760,12],[1860,-2],[2150,8],[2450,-6],[2700,-4],[2900,4]]};
const ROUTE={id:'scorpio',title:'SCORPIO',place:'Orpheus',when:'S A T U R D A Y    1 0 : 4 0   P M',region:'PORT AURELIA    /    OCTOBER 2006',length:SC.fin,mode:'race',sky:'night',player:'bike',color:'#0b0b0d',
 ride:'f4',opponents:[{name:'Scarlett',kind:'bike',mesh:'f4',color:'#9e0d14',grid:[6,-1.6],lane:-1.2,amp:.9,duel:DUEL}],
 // the people on the bikes (castkit/race.py): Scarlett, and Eli in his black tie without the tie (elibt, put on the player's bike in scorpio.js).
 // Both are packed as people (pack.py: people:true and these drivers). `rider` is written !0 so that pack.py does not also pack the kit's
 // own player rider (elirider, about 1 MB), which this road never shows; the page still reads rider as true.
 cast:[{driver:'elibt'},{driver:'scarlett'}],
 // on foot in and outside Orpheus before the race (story.js): Eli in black tie (the tie on, x_eli; at the kerb the tie off and Scarlett's gloves on,
 // l_eli), Leonardo, Bianca and Scarlett as Leo's page has them (../leo/cast.py), the maitre d' (valet), four diners; Bianca's Maserati at the kerb
 walkers:[{driver:'x_eli'},{driver:'l_eli'},{driver:'l_leonardo'},{driver:'l_bianca'},{driver:'l_scarlett'},{driver:'valet'},{driver:'f_m3'},{driver:'f_m7'},{driver:'f_w3'},{driver:'f_w5'}],
 kerb:[{mesh:'gransport'}],
 stop:RS.stop,
 corner:800,half:s=>halfR(s),startX:1.5,fog:170,sight:17,checkpoints:[700,RS.t0,RS.t1,3360],
 sections:[[0,'Orpheus'],[200,'Canal Street'],[670,'Carrier Way'],[1100,'Refinery Road'],[RS.t0,'The Coal Road Tunnel'],[RS.t1,'North Yard'],[2700,'Container Terminal 5'],[3430,'Slip Road'],[3640,'Kessler Street'],[4205,'Union Street'],[4340,'City Hall']],
 tunnels:[[RS.t0,RS.t1]],people:true,rider:!0};
const finish=ROUTE.length,LOOP=4032,LS=-100,ltrack=[];
let KU=1;
// [from, to, degrees]: city corners. Everything between is straight. The lap closes on itself to within 15 cm.
const bends=[[250,320,90],[460,532,-90],[1190,1264,-90],[1334,1372,45],[1380,1456,-90],[1464,1502,45],[1736,1776,-24],[1796,1836,24],[1896,1968,-90],[2268,2338,30],[2526,2656,-60],[2716,2786,30],[3216,3288,-90],[3732,3802,-90]];
const wrapS=s=>((s%LOOP)+LOOP)%LOOP;
const bendShape=q=>{const e=.3;return q<=0?0:q>=1?1:q<e?q*q/(2*e*(1-e)):q>1-e?1-(1-q)*(1-q)/(2*e*(1-e)):(q-e/2)/(1-e)};
function headingL(s){const n=floor(s/LOOP),u=s-n*LOOP;let h=-TAU*n;for(const [a,b,d] of bends)if(u>a)h+=d*PI/180*bendShape((u-a)/(b-a));return h}
// Drivable half width for the middle of the car. The barrier face stands 1.02 m further out.
const widths=[[470,545,1.2],[1165,1192,-1.2],[1322,1342,-.5],[1506,1534,.5],[2268,2300,.3],[2790,2830,.3],[3190,3215,-.3],[3418,3440,-.55],[3488,3512,.55]],halfBase=5.1;
const halfL=s=>{const u=wrapS(s);let w=halfBase;for(const [a,b,d] of widths)w+=d*sm(a,b,u);return w};
// Level crossings, the canal bridge, and the sleepy roll of filled ground. The crossing on Coal Road is in the tunnel now: the tracks go over its roof.
const crossings=[1300],canalA=3444,canalB=3484;
const groundH=(x,y)=>.55*sin(x/95+1)*cos(y/112+.4);
const hump=u=>{let z=3.1*sm(3372,3438,u)*(1-sm(3490,3556,u));for(const c of crossings)z+=.34*sm(c-13,c-4,u)*(1-sm(c+4,c+13,u));return z};
const lap=[],lapZ=[];
{let x=0,y=0;for(let j=0;j<=LOOP;j++){lap.push([x,y]);const h=headingL(j+.5);x+=sin(h);y+=cos(h)}
 const [ex,ey]=lap[LOOP];for(let j=0;j<=LOOP;j++){const p=lap[j];p[0]-=ex*j/LOOP;p[1]-=ey*j/LOOP;lapZ.push(groundH(...p)+hump(j%LOOP))}}
function heightL(s){const u=wrapS(s),i=floor(u);return mix(lapZ[i],lapZ[i+1],u-i)}
for(let j=LS;j<LOOP+260;j++){const i=wrapS(j);ltrack.push([lap[i][0],lap[i][1],lapZ[i]])}
function atL(s,x=0,z=0){const i=clamp(floor(s)-LS,0,ltrack.length-2),a=ltrack[i],b=ltrack[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
// ---------- this road's line ----------
const roadStart=-80,track=[],RH=[];
const gOf=s=>SC.y0-s;
const KUX={};   // the crossing of Kessler Street and Orpheus's street: p, the way the race leaves it h, its race metre s
{const P=g=>{const p=atL(wrapS(g));return p},J=P(SC.join),J1=P(SC.join+1),E=[J1[0]-J[0],J1[1]-J[1]],K=P(SC.kess+LOOP),K1=P(SC.kess+LOOP+1),N=[K1[0]-K[0],K1[1]-K[1]];
 const flat=(o,d,t)=>{const x=o[0]+d[0]*t,y=o[1]+d[1]*t;return [x,y,groundH(x,y)]};
 // Kessler Street runs on to the crossing (Orpheus's street along y = CROSSY); from there the road is Keep Up's, turned and moved to fit (kcity.js),
 // level all the way, as downtown is
 const tC=(flat(J,E,gOf(roadStart)-SC.join)[1]-K[1])/N[1];KUX.p=flat(K,N,tC);KUX.s=SC.y0-(SC.kess+tC);KUX.h=atan2(-N[0],-N[1]);KCITY.place(KUX.p,KUX.h);
 for(let s=roadStart;s<=SC.fin+560;s++){const g=gOf(s);track.push(g>SC.join?flat(J,E,g-SC.join):s>KUX.s?KCITY.toS(KCITY.kAt(KCITY.c-(s-KUX.s))):g<SC.kess?flat(K,N,g-SC.kess):[...P(g)].slice(0,2).concat([heightL(wrapS(g))]))}
 for(let i=0;i<track.length-1;i++){const a=track[i],b=track[i+1];RH.push(atan2(b[0]-a[0],b[1]-a[1]))}
 for(let i=1;i<RH.length;i++){while(RH[i]-RH[i-1]>PI)RH[i]-=TAU;while(RH[i]-RH[i-1]<-PI)RH[i]+=TAU}}
function headingR(s){const u=clamp(s-roadStart-.5,0,RH.length-1.001),i=floor(u);return mix(RH[i],RH[min(i+1,RH.length-1)],u-i)}
function heightR(s){const u=clamp(s-roadStart,0,track.length-1.001),i=floor(u);return mix(track[i][2],track[i+1][2],u-i)}
function atR(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
// on the lap the road is Gemini's width; Orpheus's street and Kessler's last block are Canal Street's; Union Street is Keep Up's, its edge line at 6.75 m
const CROSSY=track[0][1];   // Orpheus's street runs along this y
const halfR=s=>{const g=gOf(s);return g>SC.join?5.4:g<SC.kess?mix(5.4,6.29,sm(KUX.s,KUX.s+14,s)):halfL(g)};
function heading(s){return KU?headingL(s):headingR(s)}
function height(s){return KU?heightL(s):heightR(s)}
function at(s,x=0,z=0){return KU?atL(s,x,z):atR(s,x,z)}
const halfW=s=>KU?halfL(s):halfR(s);
const kerbAt=s=>halfW(s)+1.02;
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;

// ---------- shaders ----------
const gf=v=>{const t=String(+v);return /[.e]/.test(t)?t:t+'.'};
const glWidth='float halfW(float s){if(s<-272.)return mix(5.4,6.29,smoothstep(272.,286.,-s));if(s<0.)s+=4032.;if(s>4032.)s=3600.;float w='+gf(halfBase)+';'+widths.map(([a,b,d])=>'w+='+gf(d)+'*smoothstep('+gf(a)+','+gf(b)+',s);').join('')+'return w;}';
const GAIN=2.5;
const GRID={x:-760,y:-1200,c:12,w:108,h:210,n:3};   // Gemini's, reaching 740 m further south for Union Street and the square
const glAir=`
float sq(float a){return a*a;}
// Haze toward a direction: sodium over the streets and the refinery, cold over the terminal. The sky meets it at the horizon.
uniform vec3 air;
vec3 haze(vec3 d){
 vec2 f=d.xy/(length(d.xy)+1e-4);
 vec3 c=mix(vec3(.075,.092,.138),vec3(.175,.118,.082),air.x);
 c=mix(c,vec3(.10,.142,.205),air.y);
 c+=vec3(.12,.062,.024)*exp((dot(f,vec2(.638,-.770))-1.)*3.2)*(1.-.4*air.y); // downtown
 c+=vec3(.16,.066,.02)*air.z*exp((dot(f,vec2(-.8,-.6))-1.)*5.);          // the flare
 return c*(1.-.55*smoothstep(0.,.5,d.z));}
`;
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec3 n;layout(location=3) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co,nn;flat out int k;
void main(){w=a;v=b;nn=n;vec3 q=c.rgb/255.;co=q*q;k=int(c.a+.5);gl_Position=vp*vec4(a,1.);}`,`
precision highp usampler2D;
in vec2 v;in vec3 w,co,nn;flat in int k;
uniform sampler2D road,bark,signs,lampT,mirror,signs2;uniform usampler2D cellT;
uniform vec3 eye,carP,carD;uniform vec4 car,view;uniform float brake,time,plane,rider;
// Orpheus's supper room (room.js): a box along the street (origin, the street's way and across it, its extent), and its own lamps. Inside it
// only those light anything, there is no sky in it and the air is warm and still
uniform vec4 roomO,roomA,roomB;uniform vec4 inL[48];
out vec4 frag;
${glAir}${glWidth}
bool inRoom(vec3 p){vec2 q=p.xy-roomO.xy;float u=dot(q,roomA.xy),v=dot(q,vec2(roomA.y,-roomA.x));return roomB.w>0.&&u>roomB.x&&u<roomB.y&&v>roomA.z&&v<roomA.w&&p.z-roomO.z<roomB.z;}
void lampsIn(vec3 p,vec3 N,vec3 V,vec3 R,float gl,out vec3 dif,out vec3 spc){
 dif=vec3(0.);spc=vec3(0.);
 for(int i=0;i<24;i++){vec4 A=inL[i*2],B=inL[i*2+1];if(A.w<=0.)break;
  vec3 L=A.xyz-p;float d2=dot(L,L),d=sqrt(d2),f=sq(max(0.,1.-sq(d2/(A.w*A.w))));if(f<=0.)continue;L/=d;float g=f/(d2+.6);
  if(B.a>0.)g*=mix(1.,smoothstep(-.2,.5,-L.z),B.a);
  dif+=B.rgb*g*(max(0.,dot(N,L))*.85+.15);
  spc+=B.rgb*g*pow(max(0.,dot(R,L)),mix(12.,90.,gl))*gl*1.6;}
}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// 1 on a line of half width r around every multiple of p, anti-aliased, fading to its average when it is finer than a pixel
float lines(float x,float p,float r){float f=fwidth(x),d=abs(fract(x/p+.5)-.5)*p;return mix(1.-smoothstep(r-f*.5,r+f*.75+.0005,d),min(1.,2.*r/p),smoothstep(p*.35,p*.9,f));}
float noise(vec2 p){return texture(road,p).r;}
// ---- lamps: each 12 m square of the district keeps a list of the twelve lamps that matter most there
void lamps(vec3 p,vec3 N,vec3 V,vec3 R,float wet,out vec3 dif,out vec3 spc){
 dif=vec3(0.);spc=vec3(0.);
 ivec2 c=ivec2(floor((p.xy-vec2(${gf(GRID.x)},${gf(GRID.y)}))/${gf(GRID.c)}));
 if(c.x<0||c.y<0||c.x>=${GRID.w}||c.y>=${GRID.h})return;
 vec2 ra=normalize(R.xy+vec2(1e-5));
 for(int i=0;i<${GRID.n};i++){
  uvec4 id=texelFetch(cellT,ivec2(c.x*${GRID.n}+i,c.y),0);
  for(int j=0;j<4;j++){
   uint q=id[j];if(q==65535u)return;
   vec4 A=texelFetch(lampT,ivec2(int(q&255u)*2,int(q>>8u)),0),B=texelFetch(lampT,ivec2(int(q&255u)*2+1,int(q>>8u)),0);
   vec3 L=A.xyz-p;float d2=dot(L,L),d=sqrt(d2),f=sq(max(0.,1.-sq(d2/(A.w*A.w))));
   if(f<=0.)continue;
   L/=d;float g=f/(d2+5.);
   if(B.a>0.)g*=smoothstep(B.a-.3,B.a+.12,L.z);
   if(B.a<-1.5)g*=.35+.65*step(.12,fract(sin(floor(time*13.)+float(q))*43.7));
   dif+=B.rgb*g*(max(0.,dot(N,L))*.92+.08);
   if(wet>0.){vec2 la=normalize(L.xy+vec2(1e-5));
    float az=1.-dot(la,ra);spc+=B.rgb*f/(d+6.)*exp(-az*mix(140.,420.,wet))*exp(-sq((L.z-R.z)*mix(3.2,5.,wet)));}
  }}
 spc/=1.+.45*max(spc.r,max(spc.g,spc.b)); // a lamp in a puddle keeps its colour instead of burning out
}
float brickT(vec2 m,out float id){
 float row=floor(m.y/.092);float x=m.x+mod(row,2.)*.13;vec2 c=vec2(floor(x/.26),row);id=h21(c);
 float j=max(lines(m.y,.092,.007),lines(x,.26,.006));return j;
}
void main(){
 if(plane>-900.&&w.z<plane+.03)discard;
 vec3 toE=eye-w;float d=length(toE);vec3 V=toE/d;
 vec3 N=normalize(nn);if(dot(V,N)<0.)N=-N;
 vec3 alb=co,em=vec3(0.);float wet=0.,shine=0.,ao=1.,tun=0.;bool isRoad=false;vec3 refl=vec3(0.);
 vec2 px=gl_FragCoord.xy*view.xy;
 if(k==1){
  isRoad=true;
  float x=v.x,y=v.y,ax=abs(x),H=halfW(y),face=H+1.02;
  float u=noise(v*.134),g=noise(v*.79),b=noise(vec2(x*.852,y*.064)),big=noise(vec2(x*.031+.3,y*.017));
  float fw=max(fwidth(x),fwidth(y));
  float cob=max(1.-smoothstep(206.,207.,y),smoothstep(3812.,3813.,y))*step(-272.,y);   // Union Street (past the crossing) is asphalt
  float conc=smoothstep(548.,548.6,y)*(1.-smoothstep(1184.,1184.6,y));
  float deck=step(${gf(canalA)},y)*step(y,${gf(canalB)});
  // in the tunnel: out of the rain, but the road is damp from what the traffic carries in, and it shines under the lamps
  float dry=smoothstep(${gf(SC.t0-6)},${gf(SC.t0+8)},y)*(1.-smoothstep(${gf(SC.t1-8)},${gf(SC.t1+6)},y));tun=dry;dry*=.3;
  float pud=max(0.,(u*.78+g*.22-.53)*3.);
  // standing water: hollows in the worn lanes and along the gutters
  float pool=smoothstep(.56,.70,big*.62+noise(v*vec2(.083,.047))*.42+.07*smoothstep(H-.6,H+.8,ax)+.05*cob);
  pool*=1.-.93*dry;pool*=1.-deck;
  vec3 asphalt=vec3(.125,.137,.158)*(.72+.5*u)*(.8+.3*b);
  // utility cuts: patches of newer, darker surface with tar along the seams
  vec2 pc=vec2(floor((x+9.)/3.1),floor(y/7.3));float ph=h21(pc+3.7);vec2 pf=vec2(fract((x+9.)/3.1)*3.1,fract(y/7.3)*7.3);
  float ins=step(.8,ph)*step(.25,pf.x)*step(pf.x,2.6)*step(.5,pf.y)*step(pf.y,3.+3.6*fract(ph*31.));
  float edge=min(min(pf.x-.25,2.6-pf.x),min(pf.y-.5,3.+3.6*fract(ph*31.)-pf.y));
  ins*=step(-272.,y);   // none on Union Street: Leo's has none
  asphalt*=1.-.34*ins;asphalt*=1.-.55*ins*(1.-smoothstep(.04,.09+fw,edge));
  float crack=smoothstep(.0,.018+fw*.5,abs(noise(v*.061+.17)-.5));asphalt*=.72+.28*crack;
  // setts
  float cr=floor(y/.17),cx=x+mod(cr,2.)*.12;vec2 ci=vec2(floor(cx/.24),cr);float ch=h21(ci);
  float cj=max(lines(y,.17,.012),lines(cx,.24,.012));
  vec3 sett=mix(vec3(.128,.12,.118),vec3(.19,.176,.168),ch)*(.7+.5*u)*(1.-.62*cj);
  vec3 slab=vec3(.205,.205,.2)*(.68+.42*u)*(.82+.24*b);
  slab*=1.-.5*max(lines(y,6.,.016),lines(x-1.85,3.7,.014));slab*=1.-.28*exp(-sq((abs(ax-3.7)-.9)/.5));
  vec3 grate=vec3(.2,.215,.235)*(1.-.75*max(0.,1.-lines(x,.11,.012)-lines(y,.36,.018)));grate*=.75+.4*u;
  alb=mix(mix(asphalt,sett,cob),slab,conc);
  // tar patches over the setts
  float tarP=cob*step(.86,h21(vec2(floor((x+9.)/2.6),floor(y/5.1))+9.1));alb=mix(alb,asphalt*.8,tarP);
  alb=mix(alb,grate,deck);
  alb*=1.-.3*exp(-sq((abs(ax-2.6)-.86)/.36))*(1.-cob);
  // tram rails from Canal Street to the end of the setts, then paved over
  float tram=max(step(3745.,y),1.-step(236.,y))*step(-266.,y);   // and has no tram
  float tr1=abs(abs(ax-2.5)-.72),railm=0.;
  float bed=1.-smoothstep(1.16,1.18+fw,abs(ax-2.5));
  alb=mix(alb,mix(alb,vec3(.15,.15,.152)*(.7+.5*u),.6)*(1.-.4*lines(y,2.2,.012)),bed*tram*cob);
  float rl=1.-smoothstep(.034,.04+fw,tr1),gr=1.-smoothstep(.06,.07+fw,abs(tr1-.075));
  alb*=1.-.8*gr*tram;alb=mix(alb,vec3(.34,.33,.32),rl*tram);railm=rl*tram;
  // level crossings: rubber panels, two tracks
  for(int i=0;i<1;i++){float yc=y-${gf(crossings[0])};float bd=1.-smoothstep(3.75,3.78+fw,abs(yc));
   float ty=abs(abs(abs(yc)-2.1)-.72);
   alb=mix(alb,vec3(.085,.083,.08)*(.7+.6*g)*(1.-.5*lines(x,1.8,.02))*(1.-.2*lines(yc,.16,.03)),bd);
   float q=1.-smoothstep(.036,.044+fw,ty);alb=mix(alb,vec3(.4,.39,.37),q*bd);alb*=1.-.75*bd*(1.-smoothstep(.05,.07+fw,abs(ty-.085)));railm=max(railm,q*bd);pool*=1.-.8*bd;}
  // paint, worn through in places
  float wear=smoothstep(.30,.52,u*.6+b*.4)*.8+.14,pnt=0.,yel=0.;
  float cross=0.;for(int i=0;i<1;i++){float yc=abs(y-${gf(crossings[0])});cross=max(cross,1.-step(6.5,yc));pnt=max(pnt,(1.-smoothstep(.22,.25+fw,abs(yc-7.4))));}
  float ln=1.-smoothstep(.055-fw*.3,.06+fw,abs(ax-(H+.46)));
  float dash=step(mod(y,12.),4.);float wide=smoothstep(5.8,6.2,H);
  yel=(1.-smoothstep(.052-fw*.3,.06+fw,abs(ax-.13)))*(1.-cob)*(1.-cross);
  pnt=max(pnt,max(ln*(1.-cob),(1.-smoothstep(.05,.06+fw,abs(ax-(y<-272.?3.37:3.55))))*dash*wide)*(1.-cross));
  alb=mix(alb,vec3(.62,.63,.6),pnt*wear);alb=mix(alb,vec3(.66,.43,.07),yel*wear);
  // start and finish
  float fl=step(abs(y-(${gf(SC.y0-SC.fin-1.5)})),1.5);alb=mix(alb,mix(vec3(.04),vec3(.5),step(1.,mod(floor(x/.5)+floor(y/.5),2.))),fl*wear*.8);
  float gut=smoothstep(face-.5,face-.05,ax);alb*=1.-.45*gut;
  wet=clamp(.30+pud*.55+.15*gut,0.,1.)*(1.-.72*dry);wet=mix(wet,1.,pool);alb*=1.-.35*pool;wet=mix(wet,.55,railm);
  ao=1.-.45*smoothstep(face-.9,face,ax);
  // the racing car's own light and shadow
  vec2 D=vec2(car.x-x,car.y-y);D.x-=car.z*D.y;
  // the player's own light and shadow: a car's two lamps, or the motorcycle's one
  float cone=smoothstep(1.6,3.3,D.y)*(1.-smoothstep(9.,40.,D.y))*exp(-sq(D.x/(1.95+.17*D.y)));
  em+=mix(vec3(1.,.929,.736),vec3(.86,.93,1.),rider)*cone*car.w*(.11+.27*u+.2*wet)*(.55+2.4*dot(alb,vec3(.6)));
  if(rider>.5){em+=vec3(1.,.05,.025)*exp(-sq(D.x*3.)-sq((D.y+1.5)/2.3))*(.4+brake*.5)*(.3+.7*wet);ao*=1.-.90*exp(-sq(D.x/.49)-sq(D.y/1.43));}
  else{em+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.28+brake*.56)*(.3+.7*wet);ao*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));}
  float rip=(1.-pool)*.055+.004;vec2 nz=vec2(noise(w.xy*.53+.1)-.5,noise(w.xy*.47+.6)-.5);nz+=(vec2(ch,fract(ch*7.))-.5)*.9*cob*(1.-pool)*(1.-smoothstep(.02,.1,fw));
  N=normalize(vec3(nz*rip*2.2,1.));
  float fr=.06+.94*pow(1.-max(0.,V.z),4.);
  if(view.z>.5){
   vec2 of=vec2(nz.x*.05,nz.y*.10)*(1.-.8*pool)*clamp(14./d,.15,1.);float lod=mix(4.2,.6,pool);vec3 s=vec3(0.);float tw=0.;
   for(int i=0;i<6;i++){float t=(float(i)-2.5)*mix(.030,.004,pool);float ww=1.-abs(t)*9.;s+=textureLod(mirror,px+of+vec2(0.,t),lod).rgb*ww;tw+=ww;}
   refl=s/tw*fr*mix(.55*wet,1.15,pool);
  }
 }else if(k==2){
  float u=noise(w.xy*.061),g=noise(w.xy*.37),f=noise(w.xy*1.3);
  alb=co*(.45+.7*u)*(.7+.35*g)*(.85+.2*f);alb*=1.-.35*lines(w.x,7.5,.02)*step(.35,u)-.2*lines(w.y,7.5,.02);
  wet=.25+.75*smoothstep(.5,.62,u);alb*=1.-.4*wet;N=normalize(vec3((g-.5)*.05,(f-.5)*.05,1.));
 }else if(k==3){
  float id,j=brickT(v,id);float soot=noise(vec2(v.x*.06,v.y*.11+.3)),st=texture(bark,vec2(v.x*.05,v.y*.018)).r,g=noise(v*.9);
  float far=smoothstep(14.,50.,d);
  alb=co*mix(.72+.62*id,1.,far*.8)*(.55+.75*soot)*(.8+.3*g)*(.72+.42*st);
  alb=mix(alb,vec3(.15,.145,.14)*(.6+.6*soot),j*.6);
  alb=mix(alb,vec3(.34,.33,.31),smoothstep(.62,.75,noise(v*.11+.5))*.10);
  shine=.10;
 }else if(k==4){
  float a=noise(v*.21),st=texture(bark,vec2(v.x*.11,v.y*.03)).r,g=noise(v*1.1);
  alb=co*(.5+.55*a)*(.62+.52*st)*(.85+.22*g)*(1.-.35*max(lines(v.y,1.22,.01),lines(v.x,2.44,.01)));
  float ho=length(fract(v/vec2(1.22,.61))-.5)*.0;alb*=1.-ho;shine=.08;
 }else if(k==5){
  float f=fwidth(v.x),s=sin(v.x*31.4159);float fade=1.-smoothstep(.03,.14,f);
  vec3 T=normalize(cross(abs(N.z)>.7?vec3(1.,0.,0.):vec3(0.,0.,1.),N));
  N=normalize(N+T*cos(v.x*31.4159)*.75*fade);
  float r=texture(bark,vec2(v.x*.07,v.y*.03+.2)).r,g=noise(v*.17);
  alb=co*(.6+.5*g)*(1.-.18*(s*.5+.5)*fade);float rust=smoothstep(.52,.8,r*.6+g*.45);alb=mix(alb,vec3(.13,.055,.025)*(.6+.8*g),rust*.6);
  alb*=1.-.4*lines(v.y,2.7,.012);shine=.22;
 }else if(k==6||k==14){
  vec4 q=texture(signs,v);if(q.a<.35)discard;vec3 c=q.rgb*q.rgb/max(q.a,.5);
  if(k==14){em=c*co*3.2;alb=c*.2;}else{alb=c*co*(.75+.35*noise(w.xy*.3+w.z*.2));shine=.12;}
 }else if(k==23||k==24){
  // this road's own signs (scorpio.js, signs2): 23 lit from inside, 24 painted
  vec4 q=texture(signs2,v);if(q.a<.35)discard;vec3 c=q.rgb*q.rgb/max(q.a,.5);
  if(k==23){em=c*co*3.2;alb=c*.2;}else{alb=c*co*(.75+.35*noise(w.xy*.3+w.z*.2));shine=.12;}
 }else if(k==7){em=co*4.;alb=vec3(.05);
 }else if(k==8){
  float a=noise(vec2(w.x+w.y,w.z)*.31),st=texture(bark,vec2((w.x+w.y)*.16,w.z*.05)).r;alb=co*(.68+.4*a)*(.74+.36*st);shine=.3;
 }else if(k==9){
  // steel factory sash: panes of wired glass, some lit from inside, some broken or painted over
  vec2 u=v,fp=fract(u);vec2 id=floor(u),bay=floor(u/vec2(6.,64.));float n=h21(id+.5),m=h21(bay+co.rg*41.);
  float mull=max(lines(u.x,1.,.07),lines(u.y,1.,.06)),big=max(lines(u.x,3.,.10),0.);
  float on=step(1.-co.b,m);float dirt=noise(u*.31)*.7+noise(u*1.7)*.3;
  vec3 lampc=mix(vec3(1.,.62,.26),vec3(.62,.86,1.),step(.62,fract(m*9.7)));
  vec3 gl=vec3(.018,.022,.028)*(.6+n);gl*=step(.07,n);
  em=on*lampc*(.18+.62*smoothstep(0.,6.,mod(u.y,8.))*dirt)*(.45+.55*fract(m*5.3))*step(.06,n)*(1.-mull)*(1.-big)*(.7+.5*n);
  alb=mix(gl,vec3(.05,.055,.06),max(mull,big));shine=.75*(1.-mull)*step(.07,n);N=normalize(N+(vec3(n,fract(n*7.),fract(n*13.))-.5)*.05);
 }else if(k==10){
  vec2 u=fract(v),id=floor(v);float n=h21(id*.73+1.1),pane=step(.16,u.x)*step(u.x,.86)*step(.2,u.y)*step(u.y,.74);
  float lv=step(.82,h21(vec2(id.y,floor(v.x/11.)))),on=max(step(.8,n),lv*step(.25,n)),sh=1.-smoothstep(.25,1.1,fwidth(v.x)+fwidth(v.y));
  em=mix(vec3(.11,.082,.05)*(.4+lv),on*mix(vec3(1.,.66,.3),vec3(.6,.78,1.),step(.6,fract(n*23.)))*(.3+.7*fract(n*7.))*pane,sh);alb=co;
 }else if(k==11){
  vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y);
  float n=noise(w.xy*.032+time*vec2(.004,.006)),m=noise(vec2(w.x*.021,w.y*.074)-time*.01),f=noise(w.xy*.31+time*vec2(.03,-.02));
  N=normalize(vec3((m-.5)*.18+(f-.5)*.12,(n-.5)*.18+(f-.5)*.1,1.));alb=vec3(.012,.018,.024);wet=.75;
  vec3 R=reflect(-V,N);em=haze(normalize(vec3(R.xy,abs(R.z))))*.75*(.6+.6*f);
 }else if(k==12){alb=co;
 }else if(k==13){
  // chain link: a diamond mesh that thins to a grey veil with distance
  vec2 u=vec2(v.x+v.y,v.x-v.y)*7.1;float f=max(fwidth(u.x),fwidth(u.y));
  float m=max(1.-smoothstep(.07,.07+f,abs(fract(u.x)-.5)),1.-smoothstep(.07,.07+f,abs(fract(u.y)-.5)));
  float veil=.30;float h=h21(floor(gl_FragCoord.xy));float a=mix(m,step(h,veil),smoothstep(.22,.6,f));if(a<.5)discard;alb=co;shine=.4;
 }else if(k==15){
  // container side: deep ribs, dents, rust from the corners down
  float f=fwidth(v.x),q=fract(v.x/.28),fade=1.-smoothstep(.04,.2,f);
  float sl=smoothstep(.0,.12,q)-smoothstep(.36,.48,q)*1.,dn=(step(.0,q)*step(q,.12)-step(.36,q)*step(q,.48))*fade;
  vec3 T=normalize(cross(vec3(0.,0.,1.),N)+vec3(1e-4));N=normalize(N+T*dn*.85);
  float r=texture(bark,vec2(v.x*.08,v.y*.06)).r,g=noise(v*.23),b=noise(v*.07);
  alb=co*(.55+.35*g+.35*b)*(1.-.28*(1.-sl)*fade);alb=mix(alb,vec3(.14,.06,.028)*(.5+g),smoothstep(.6,.86,r*.6+g*.42));shine=.2;
 }else if(k==16){
  float g=noise(w.xy*1.7),u=noise(w.xy*.12),h=h21(floor(w.xy*9.));float f=1.-smoothstep(.03,.12,fwidth(w.x)+fwidth(w.y));
  alb=co*(.5+.55*g)*(.7+.5*u)*(1.-.45*f*h);N=normalize(N+vec3(g-.5,u-.5,0.)*.7*f);
 }else if(k==18){
  if(lines(v.x,.09,.016)+lines(v.y,.4,.02)<.3&&fwidth(v.x)<.05)discard;alb=co;shine=.3;
 }else if(k==20){
  // the tunnel's concrete: shutter-board lines, damp streaks down from the joints, soot thickest overhead
  float a=noise(v*.19),g=noise(v*.83),st=texture(bark,vec2(v.x*.09,v.y*.025)).r,run=noise(vec2(v.x*1.9,v.y*.08));
  alb=co*(.55+.5*a)*(.78+.3*g)*(.8+.3*st)*(1.-.3*lines(v.x,2.4,.012)-.2*lines(v.y,1.2,.01))*(1.-.25*smoothstep(.55,.8,run));shine=.06;tun=1.;
 }else if(k==21){
  // old glazed tiles (v: metres along, metres up from 1.1 to 4.1): small tiles in courses, black grout, road filth thrown up the lower half,
  // soot down from the top, long streaks where water has run down from the joints, here and there a tile cracked or gone dark
  float row=floor(v.y/.15),tx=v.x+mod(row,2.)*.15;vec2 c=vec2(floor(tx/.3),row);float n=h21(c),gr=max(lines(tx,.3,.01),lines(v.y,.15,.008));
  float dirt=noise(vec2(v.x*.21,v.y*.6))*.6+noise(v*1.7)*.4,run=noise(vec2(v.x*1.7,v.y*.035)),blot=noise(vec2(v.x*.045,v.y*.09));
  float splash=1.-smoothstep(1.2,2.5+.8*dirt,v.y),soot=smoothstep(3.1,4.1,v.y+.4*dirt),streak=smoothstep(.56,.8,run)*(.5+.5*smoothstep(1.6,3.8,v.y));
  float grime=clamp(.5*splash*(.6+.6*dirt)+.45*soot+.38*streak+.25*smoothstep(.55,.75,blot),0.,.85);
  alb=co*(.8+.35*n)*(1.-.6*gr)*(1.-grime)*(1.-.5*step(.97,n));
  alb=mix(alb,vec3(.045,.038,.03),.35*grime);shine=.42*(1.-gr)*(1.-.8*grime);tun=1.;
 }else if(k==22){em=co*4.;alb=vec3(.05);tun=1.;
 }else if(k==19){
  float s=step(.5,fract((v.x+v.y)*.72));alb=mix(vec3(.03),vec3(.62,.42,.03),s)*(.6+.5*noise(v*.4));shine=.15;
 // Orpheus inside (room.js): 25 matte (furniture, plaster), 26 polished (lacquer, leather, glass), 27 velvet, 28 the parquet, 29 brass and gilt
 }else if(k==25){alb=co*(.9+.2*noise(w.xy*.7+w.z*.3));shine=.05;
 }else if(k==26){alb=co;shine=.5;
 }else if(k==27){
  // velvet: deep folds (v.x along the cloth), the pile bright where it turns from the eye
  float f=sin(v.x*11.)*.5+sin(v.x*23.+1.3)*.25+.5,fw2=1.-smoothstep(.05,.3,fwidth(v.x));
  vec3 T=normalize(cross(abs(N.z)>.7?vec3(1.,0.,0.):vec3(0.,0.,1.),N));N=normalize(N+T*cos(v.x*11.)*.55*fw2);
  alb=co*mix(1.,.55+.75*f,fw2)*(.9+.2*noise(v*.4));alb+=co*.9*pow(1.-max(0.,dot(N,V)),2.5);shine=.04;
 }else if(k==28){
  // herringbone parquet, dark walnut, waxed: boards 9 by 45 cm at right angles in rows
  vec2 p=vec2(v.x+v.y,v.x-v.y)*.7071;float row=floor(p.x/.318),odd=mod(row,2.);vec2 q=odd>.5?p.yx:p;
  float b=floor((q.y+row*.09)/.45),id=h21(vec2(row,b)+odd*.37),gr=noise(vec2(q.x*2.,q.y*.15)+id);
  float seam=max(lines(p.x,.318,.004),lines(q.y+row*.09,.45,.004));
  alb=co*(.62+.6*id)*(.8+.35*gr)*(1.-.5*seam);shine=.42*(1.-seam);N=normalize(N+vec3((gr-.5)*.03,(id-.5)*.03,0.));
 }else if(k==29){alb=co*(.85+.3*noise(w.xy*2.1+w.z));shine=.85;
 }
 bool inr=inRoom(w);
 vec3 dif,spc,R=reflect(-V,N);
 if(inr){lampsIn(w,N,V,R,k==26||k==29||k==28?shine:shine*.3,dif,spc);if(k==29)spc*=co*3.;tun=0.;}
 else lamps(w,N,V,R,isRoad||k==2||k==11?wet:(shine>.35?.25:0.),dif,spc);
 // light on anything lying flat beside or on the road, then on the walls
 if(!isRoad&&abs(nn.z)>.9&&w.z<carP.z){vec2 a=w.xy-carP.xy,f=normalize(carD.xy),D=vec2(dot(a,vec2(f.y,-f.x)),dot(a,f));em+=alb*vec3(1.,.95,.86)*smoothstep(1.6,3.3,D.y)*(1.-smoothstep(9.,40.,D.y))*exp(-sq(D.x/(1.95+.17*D.y)))*car.w*1.5;}
 vec3 hl=w-carP;float hd=length(hl);vec3 hn=hl/hd;float beam=smoothstep(.83,.985,dot(hn,carD))*car.w/(1.+hd*hd*.006)*(1.-smoothstep(35.,75.,hd));
 if(!isRoad)dif+=vec3(1.,.9,.7)*beam*1.5*(max(0.,dot(N,-hn))*.85+.15);
 vec3 amb=(mix(vec3(.25,.31,.44),vec3(.40,.32,.27),air.x*.6)*(.62+.38*N.z)+haze(N)*1.1)*(1.-.86*tun);
 // inside: a low warm fill from everything the lamps light (the velvet gives back red), no sky; a little more of it on what faces down to the room
 if(inr)amb=roomB.w*vec3(.075,.04,.03)*(.75+.25*N.z)+vec3(.02,.008,.006)*max(0.,-N.z);
 vec3 col=(alb*(dif+amb))*ao+em*(isRoad?1.:1.);
 if(isRoad)col+=(refl+spc*(.10+.55*wet)*.42*pow(1.-max(0.,V.z),1.5))*ao;
 else if(k==2||k==11)col+=spc*wet*.5*pow(1.-max(0.,V.z),1.5)+(k==2?haze(vec3(R.xy,abs(R.z)))*wet*.35:vec3(0.));
 else if(inr&&shine>0.){col+=spc*(k==29?vec3(1.):alb*2.+.3)*shine+shine*vec3(.16,.07,.04)*roomB.w*pow(1.-max(0.,dot(N,V)),3.)*(k==29?co*3.:vec3(1.));}
 else if(shine>0.){col+=shine*(spc*(.5+tun)+haze(R)*.5*(1.-tun)*pow(1.-max(0.,dot(N,V)),2.)+dif*pow(max(0.,dot(R,vec3(0.,0.,1.))),6.)*.10);}
 float fg=1.-exp(-pow(d/235.,1.25));fg*=mix(1.,.62,smoothstep(8.,60.,w.z));if(k==12||k==10)fg=min(fg,.86);if(k==7||k==14||k==10)fg*=.75;if(isRoad)fg*=.9;if(inr)fg=0.;
 col=mix(col,haze(-V),fg);
 frag=vec4(col/(1.+max(0.,max(col.r,max(col.g,col.b))-.75)*.55),1.);}`);
// Halos, floodlight beams, blinking lamps, steam and the refinery flame: all real things in the scene, hidden by what stands in front
const airPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 q;layout(location=2) in vec3 c;layout(location=3) in vec4 m;
uniform mat4 vp;uniform vec3 eye,rt;uniform float time,plane;out vec2 u;out vec4 co;flat out int k;out float ph,wz;
void main(){k=int(m.x+.5);ph=m.y;vec3 p=a;float w=q.z,h=q.w;vec2 s=q.xy;float al=1.;vec3 toE=eye-p;float d=length(toE);
 if(k==1){ // beam, hanging down from the lamp
  p+=rt*s.x*w*mix(.12,1.,s.y)+vec3(0.,0.,-s.y*h);al=1.-smoothstep(.0,1.,s.y);
 }else if(k==2){ // steam: five puffs to a vent, each rising and spreading
  float t=fract(time*m.z+ph),g=w*(.35+1.5*t);p+=vec3(sin(ph*40.+time*.5)*.5*t+t*h*.34,t*h*.16,t*h);al=sin(3.14159*min(1.,t*1.04))*(1.-t*.5);
  vec3 up=vec3(0.,0.,1.);p+=rt*s.x*g+up*s.y*g;
 }else if(k==4){p+=rt*s.x*w+vec3(0.,0.,s.y*h);}
 else{ // halo, always facing, pulled toward the eye so that it clears its own fitting
  vec3 f=toE/d,up=normalize(cross(rt,-f));if(k==3)al=step(.45,fract(time*.55+ph));
  if(k==5)al=step(.5,fract(time*.9+ph));
  p+=f*min(w*.7,d*.4)+rt*s.x*w+up*s.y*w;}
 float far=k==3?1500.:k==0||k==5?520.:k==4?3000.:260.;al*=exp(-d/far);if(k!=4){float W=min(w,5.);al*=smoothstep(.5*W,1.8*W+3.,d);} // no flare in the face

 u=s;co=vec4(c,al);wz=p.z;gl_Position=vp*vec4(p,1.);}`,`
in vec2 u;in vec4 co;flat in int k;in float ph,wz;uniform sampler2D road;uniform float time,plane;out vec4 frag;
void main(){
 if(plane>-900.&&wz<plane)discard;
 float r=length(u),a=0.;vec3 c=co.rgb;float cover=0.;
 if(k==0||k==3||k==5){float g=max(0.,1.-r);a=g*g*(.16+.5*g*g*g)+exp(-r*r*70.)*.9;}
 else if(k==1){a=exp(-u.x*u.x*3.6)*(1.-smoothstep(.7,1.,abs(u.x)))*.16*(.75+.5*texture(road,vec2(u.x*.12+ph,u.y*.2-time*.01)).r);}
 else if(k==2){float n=texture(road,u*.11+vec2(ph*3.1,ph-time*.02)).r;a=max(0.,1.-r)*smoothstep(.2,.75,n+.35-r*.45)*.34;cover=a*.8;}
 else{vec2 p=vec2(u.x,u.y);float n=texture(road,vec2(p.x*.13+ph,p.y*.22-time*.55)).r,n2=texture(road,vec2(p.x*.31,p.y*.4-time*1.1)).r;
  float lean=.35*p.y*p.y;float f=(1.-abs(p.x-lean+(n-.5)*.9*p.y)*(1.8+1.6*p.y))*(1.-p.y)*smoothstep(-.02,.06,p.y);f=max(0.,f*1.6-(1.-n2)*.35);
  a=f;c=mix(vec3(1.,.28,.04),vec3(1.,.8,.4),clamp(f*1.1,0.,1.));}
 a*=co.a;frag=vec4(c*a,cover*co.a);}`);
const skyPr=program(full,`in vec2 uv;uniform sampler2D road;uniform vec3 f,r,t;uniform float time;out vec4 frag;${glAir}
float skH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float skN(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(skH(i),skH(i+vec2(1.,0.)),q.x),mix(skH(i+vec2(0.,1.)),skH(i+1.),q.x),q.y);}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);
 vec3 c=haze(vec3(d.xy,max(0.,d.z)));
 // (fix-night, polish 23 Dec) the sodium haze stays at the horizon; above it the night is Friday's deep blue (../keep-up's sky), not a flat brown
 // overcast: the clouds were the road texture at a blurred mip (all but even); now broken low cloud, its bellies lit by the city, stars in the gaps
 vec3 hi=vec3(.034,.05,.118)*(1.+.25*air.y);
 if(d.z>.0){vec2 p=d.xy/(d.z+.12)*.55+vec2(time*.004,0.);float n=.5*skN(p)+.25*skN(p*2.03+3.1)+.125*skN(p*4.1+7.7)+.0625*skN(p*8.3+1.3);
  float m=smoothstep(.40,.62,n),e=smoothstep(.34,.46,n)*(1.-smoothstep(.5,.64,n));vec3 lo=haze(vec3(d.xy,.05));
  vec3 cl=mix(hi,vec3(.05,.048,.066)+lo*.8,m)+lo*.3*e;
  vec2 g=floor(d.xy/(d.z+.35)*420.);float st=step(.9965,skH(g))*(1.-m)*smoothstep(.12,.4,d.z)*(1.-.6*air.x);
  c=mix(c,cl,smoothstep(.02,.32,d.z))+vec3(.55,.6,.75)*st;}
 frag=vec4(c,1.);}`);

// ---------- geometry store ----------
// Four corners to a quad, 28 bytes to a corner; every chunk shares one index buffer. Each chunk has a far part (always) and a near part (small things).
class Bag{constructor(){this.n=0;this.grow(256)}
 grow(q){const b=new ArrayBuffer(q*112),o=this.b;this.b=b;if(o)new Uint8Array(b).set(new Uint8Array(o));this.f=new Float32Array(b);this.i=new Int8Array(b);this.u=new Uint8Array(b);this.cap=q}
 quad(P,U,N,c,k){if(this.n>=this.cap)this.grow(this.cap*2);let o=this.n++*112;
  for(let j=0;j<4;j++,o+=28){const e=o>>2,p=P[j],n=N.length===4?N[j]:N;this.f[e]=p[0];this.f[e+1]=p[1];this.f[e+2]=p[2];this.f[e+3]=U[j][0];this.f[e+4]=U[j][1];
   this.i[o+20]=n[0]*127;this.i[o+21]=n[1]*127;this.i[o+22]=n[2]*127;for(let m=0;m<3;m++)this.u[o+24+m]=min(255,sqrt(max(0,c[m]))*255+.5);this.u[o+27]=k}}}
const chunks=[],beacons=[],lampList=[],puffs=[],parkedCars=[];
let bag,bags;const store=new Map();
// choose where geometry goes: a distance along the lap (its 48 m chunk) or the name of a landmark with its own sight distance
function sel(key,sight){const id=typeof key==='number'?KU?floor(wrapS(key)/48):'r'+floor(key/48):key;bags=store.get(id);if(!bags)store.set(id,bags={far:new Bag(),near:new Bag(),sight:sight||0});if(sight)bags.sight=sight;bag=bags.far}
const fine=f=>{const o=bag;bag=bags.near;f();bag=o};
function nrm(a,b,c){const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];const p=v*z-w*y,q=w*x-u*z,r=u*y-v*x,l=hypot(p,q,r)||1;return [p/l,q/l,r/l]}
// a b across the top or start, c d back along the other side; uv=[u0,v0,u1,v1]
function q(a,b,c,d,col,k=8,uv=[0,0,1,1],n){bag.quad([a,b,c,d],[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]],n||nrm(a,b,c[0]===b[0]&&c[1]===b[1]&&c[2]===b[2]?d:c),col,k)}
function lamp(p,c,power,range,down=0,tun=0){lampList.push([p,c,power,range,down,tun])}   // tun 1: a lamp in the tunnel, which lights only the tunnel
const puff=(p,w,h,c,k=0,ph=rnd(),sp=.2)=>puffs.push([p,w,h,c,k,ph,sp]);
const glow=(p,c,r,k=0,ph=0)=>puff(p,r,r,c,k,ph);

// ---------- the road itself ----------
function buildRoad(){
 // Gemini's docks along the lap, then this road's surface, its own two streets and the tunnel (scorpio.js) along its own line
 KU=1;buildDistrict();KU=0;
 for(let s=roadStart;s<SC.fin+558;s+=2){
  const b=s+2,g=gOf(s),w=kerbAt(s),w2=kerbAt(b);
  // where Kessler Street and Union Street cross Orpheus's, Orpheus's carries the crossing
  if(g<SC.kess&&abs(atR(s+1)[1]-CROSSY)<kerbAt(0)+.2)continue;
  sel(s);const X=[-1,-.5,0,.5,1];
  for(let i=0;i<4;i++)bag.quad([at(s,X[i]*w),at(s,X[i+1]*w),at(b,X[i+1]*w2),at(b,X[i]*w2)],[[-X[i]*w,g],[-X[i+1]*w,g],[-X[i+1]*w2,g-2],[-X[i]*w2,g-2]],[0,0,1],[1,1,1],1)
 }
 buildScorpio();finishBuild()
}
let quadIx,maxQuads=0,puffVao,puffN=0,puffNear=[];
function finishBuild(){
 for(const g of store.values())maxQuads=max(maxQuads,g.far.n,g.near.n);
 const ix=new Uint32Array(maxQuads*6);for(let i=0;i<maxQuads;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);quadIx=buff(ix,gl.ELEMENT_ARRAY_BUFFER);
 let total=0;
 for(const [id,g] of store){for(const kind of ['far','near']){const B=g[kind];if(!B.n)continue;total+=B.n;
   const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let j=0;j<B.n*4;j++)for(let m=0;m<3;m++){const v=B.f[j*7+m];if(v<lo[m])lo[m]=v;if(v>hi[m])hi[m]=v}
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(new Uint8Array(B.b,0,B.n*112));
   attr(0,3,gl.FLOAT,28,0);attr(1,2,gl.FLOAT,28,12);attr(2,3,gl.BYTE,28,20,true);attr(3,4,gl.UNSIGNED_BYTE,28,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadIx);gl.bindVertexArray(null);
   chunks.push({id,near:kind==='near',vao,n:B.n,c:lerp(lo,hi,.5),r:hypot(...sub(hi,lo))*.5,sight:kind==='near'?130:g.sight||620})}}
 if(testing)window.blocked=clearance();
 store.clear();
 // lamp table and the list of lamps for every square
 const tex=(name,ifmt,w,h,fmt,type,arr)=>{const t=textures[name]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,arr);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)};
 const rows=Math.ceil(lampList.length/256)||1,L=new Float32Array(512*rows*4);
 lampList.forEach(([p,c,pw,r,dn],i)=>{L.set([...p,r,c[0]*pw*GAIN,c[1]*pw*GAIN,c[2]*pw*GAIN,dn],i*8)});tex('lampT',gl.RGBA32F,512,rows,gl.RGBA,gl.FLOAT,L);
 const G=GRID,cells=Array.from({length:G.w*G.h},()=>[]);
 const TP=[];for(let g=SC.t0-3;g<=SC.t1+3;g+=2)TP.push(atL(g));
 const tunD=(x,y)=>{let b=1e9;for(const p of TP){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<b)b=d}return sqrt(b)};const TD=new Float32Array(G.w*G.h);
 for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++){const cx=G.x+(x+.5)*G.c,cy=G.y+(y+.5)*G.c;TD[y*G.w+x]=abs(cx-TP[0][0])+abs(cy-TP[0][1])>1400?1e9:tunD(cx,cy)}
 lampList.forEach(([p,c,pw,r,dn,tn],i)=>{const a=floor((p[0]-r-G.x)/G.c),b=floor((p[0]+r-G.x)/G.c),e=floor((p[1]-r-G.y)/G.c),f=floor((p[1]+r-G.y)/G.c);
  for(let y=max(0,e);y<=min(G.h-1,f);y++)for(let x=max(0,a);x<=min(G.w-1,b);x++){
   const cx=G.x+x*G.c,cy=G.y+y*G.c,dx=max(cx-p[0],0,p[0]-cx-G.c),dy=max(cy-p[1],0,p[1]-cy-G.c),d2=dx*dx+dy*dy+min(p[2],14)**2*.5;if(d2>=r*r)continue;
   const td=TD[y*G.w+x];if(tn?td>15:td<7.5)continue;
   cells[y*G.w+x].push([i,pw*max(...c)*(1-(d2/(r*r))**2)**2/(d2+5)])}});
 const C=new Uint16Array(G.w*G.n*4*G.h).fill(65535);let over=0;
 cells.forEach((l,j)=>{l.sort((a,b)=>b[1]-a[1]);if(l.length>12)over++;const y=floor(j/G.w),x=j%G.w;l.slice(0,12).forEach((e,m)=>C[(y*G.w*G.n+x*G.n)*4+m]=e[0])});
 tex('cellT',gl.RGBA16UI,G.w*G.n,G.h,gl.RGBA_INTEGER,gl.UNSIGNED_SHORT,C);
 // air sprites
 const a=[];for(const [p,w,h,c,k,ph,sp] of puffs)for(const i of [0,1,2,0,2,3]){const s=[[-1,-1],[1,-1],[1,1],[-1,1]][i];if(k===1||k===4)s[1]=s[1]>0?1:0;a.push(...p,...s,w,h,...c,k,ph,sp,0)}
 puffVao=gl.createVertexArray();gl.bindVertexArray(puffVao);buff(new Float32Array(a));attr(0,3,gl.FLOAT,56,0);attr(1,4,gl.FLOAT,56,12);attr(2,3,gl.FLOAT,56,28);attr(3,4,gl.FLOAT,56,40);gl.bindVertexArray(null);puffN=a.length/14;
 // the wet road's mirror
 const t=textures.mirror=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,640,360);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.MIRRORED_REPEAT);
 mirrorFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 const z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,640,360);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 if(testing)window.buildInfo={quads:total,chunks:chunks.length,lamps:lampList.length,crowded:over,puffs:puffs.length}
}
let mirrorFb,blank;
// test only: anything solid between the barriers and lower than 5.2 m
function clearance(){
 const G=new Map(),key=(x,y)=>floor(x/8)+','+floor(y/8);for(let i=0;i<LOOP;i++){const k=key(...lap[i]);G.has(k)?G.get(k).push(i):G.set(k,[i])}const bad={};
 for(const [id,g] of store)for(const B of [g.far,g.near])for(let a=0;a<B.n;a++){const k=B.u[a*112+27];if(k===1||k===2||k===16&&id[0]==='g')continue;const P=[0,1,2,3].map(j=>[0,1,2].map(m=>B.f[a*28+j*7+m]));
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const p=lerp(lerp(P[0],P[1],i/4),lerp(P[3],P[2],i/4),j/4);let best=1e9,bi=0;const X=floor(p[0]/8),Y=floor(p[1]/8);
   for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const n of G.get((X+u)+','+(Y+v))||[]){const d=hypot(lap[n][0]-p[0],lap[n][1]-p[1]);if(d<best)best=d,bi=n}
   const z=p[2]-lapZ[bi];if(best<kerbAt(bi)-.12&&z>.25&&z<5.2){const s=id+'@'+round(bi/10)*10+' m'+k;const o=bad[s]=bad[s]||[0,9,9,0];o[0]++;o[1]=min(o[1],+(best-kerbAt(bi)).toFixed(2));o[2]=min(o[2],+z.toFixed(1));o[3]=max(o[3],+z.toFixed(1))}}}
 return bad}
const inView=(c,r,m)=>{const v=sub(m===undefined?c:[c[0],c[1],2*m-c[2]],eye),z=dot(v,fwd);if(z<-r)return false;const tx=16/9/focus,ty=1/focus;return abs(dot(v,right))-z*tx<r*sqrt(1+tx*tx)&&abs(dot(v,topV))-z*ty<r*sqrt(1+ty*ty)};
// how sodium, how cold and how close to the flare the air is, by place
const airAt=u=>[1-.85*sm(440,560,u)+.6*sm(1230,1500,u)-.1*sm(2000,2200,u)-.45*sm(3250,3420,u)+.5*sm(3700,3830,u),sm(430,600,u)*(1-sm(1180,1330,u)),sm(1900,2260,u)*(1-sm(2900,3260,u))].map(v=>clamp(v));
function drawEnvironment(s,x,yaw,b,bx,by,t,brake,bike){
 const U=gOf(s),air=airAt(wrapS(U)),lampOn=sm(19.9,20.4,t)+(t<RT.t0?1:0),cw=min(1,lampOn);
 const plane=height(s),deep=scene.width>640;
 const p=at(s,x,.68),h=heading(s)+yaw,nose=[sin(h)*.998,cos(h)*.998,-.045];
 const pass=(M,clip,far)=>{
  let u=use(skyPr,['road']);gl.disable(gl.DEPTH_TEST);
  const m=clip>-900?-1:1;gl.uniform3f(u.f,fwd[0]*focus,fwd[1]*focus,fwd[2]*focus*m);gl.uniform3f(u.r,right[0]*16/9,right[1]*16/9,right[2]*16/9*m);gl.uniform3f(u.t,topV[0],topV[1],topV[2]*m);gl.uniform3fv(u.air,air);gl.uniform1f(u.time,t);gl.drawArrays(gl.TRIANGLES,0,3);KCITY.sky(clip>-900);gl.enable(gl.DEPTH_TEST);
  u=use(envPr,['road','bark','signs','lampT','cellT','mirror','signs2']);
  if(clip>-900){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,blank)}
  gl.uniformMatrix4fv(u.vp,false,M);const E=clip>-900?[eye[0],eye[1],2*clip-eye[2]]:eye;gl.uniform3fv(u.eye,E);
  gl.uniform3fv(u.air,air);gl.uniform4f(u.car,-x,U,yaw,cw);gl.uniform1f(u.brake,brake);gl.uniform1f(u.rider,bike);gl.uniform1f(u.time,t);gl.uniform1f(u.plane,clip);
  gl.uniform4f(u.view,1/gl.drawingBufferWidth,1/gl.drawingBufferHeight,clip>-900||!deep?0:1,0);gl.uniform3fv(u.carP,p);gl.uniform3fv(u.carD,nose);
  // Orpheus's room and its lamps (room.js), and what moves in it (its doors, a key, a helmet: roomDyn)
  if(typeof ROOM!=='undefined'&&ROOM.u){const R=ROOM.u;gl.uniform4fv(u.roomO,R.O);gl.uniform4fv(u.roomA,R.A);gl.uniform4fv(u.roomB,R.B);gl.uniform4fv(u['inL[0]'],R.L)}else gl.uniform4f(u.roomB,0,0,0,0);
  for(const c of chunks){const d=hypot(c.c[0]-eye[0],c.c[1]-eye[1])-c.r;if(!(testing&&window.nocull)&&d>(c.near?far*.6:min(c.sight,far*(c.sight>900?3:1)))||c.near&&clip>-900&&d>45&&!(testing&&window.nocull)||!inView(c.c,c.r,clip>-900?clip:undefined))continue;gl.bindVertexArray(c.vao);gl.drawElements(gl.TRIANGLES,c.n*6,gl.UNSIGNED_INT,0)}
  if(clip<=-900&&typeof FARWORLD==='object')FARWORLD.page('scorpio',{vp:M,eye:E});   // w3-farworld: the one far world beyond the city (routes/shared/farworld.js)
  if(typeof roomDyn==='function')roomDyn();
  // Keep Up's square and Union Street (kcity.js), with Keep Up's own materials
  KCITY.draw(M,clip,far,t,cw,p,nose);
  u=use(airPr,['road']);gl.uniformMatrix4fv(u.vp,false,M);gl.uniform3fv(u.eye,E);gl.uniform3fv(u.rt,right);gl.uniform1f(u.time,t);gl.uniform1f(u.plane,clip);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(puffVao);gl.drawArrays(gl.TRIANGLES,0,puffN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 };
 if(deep){
  gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFb);gl.viewport(0,0,640,360);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  pass(mm(VP,[1,0,0,0,0,1,0,0,0,0,-1,0,0,0,2*plane,1]),plane,300);if(typeof mirrorFleet==='function')mirrorFleet([0,0,1,plane]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,scene.width,scene.height);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,textures.mirror);gl.generateMipmap(gl.TEXTURE_2D)
 }
 pass(VP,-999,620);
 drawParked(t)
}
// Cars and motorcycles left at the kerb: the kit's street models, standing still
function drawParked(t){
 if(!parkedCars.length)return;let u=null;const glass=[];
 for(const c of parkedCars){const d=hypot(c.p[0]-eye[0],c.p[1]-eye[1]);if(d>190||!inView(c.p,4))continue;const m=CARMESH[c.mesh];if(!m||!m.stat)continue;
  if(!u){u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);gl.uniform4f(u.mode,0,0,0,0);gl.uniform4f(u.wardrobe,0,0,0,0);if(u.suit)gl.uniform4f(u.suit,0,0,0,0);gl.uniform1f(u.fingers,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.lamp,.5)}
  const go=(n,o)=>{gl.uniformMatrix4fv(u.m,false,c.m);gl.bindVertexArray(m.stat.vao);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,o)};
  gl.uniform4f(u.paint,...c.paint,2);go(m.stat.n,0);glass.push(()=>go(m.stat.g,4*m.stat.n))}
 if(!u)return;
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform4f(u.mode,0,0,0,0);for(const g of glass)g();gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform4f(u.paint,0,0,0,0);gl.bindVertexArray(null)
}
