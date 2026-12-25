// Route: the Long Pier to Siberia (the docks). A night drive, not a race.
// (w3-city, 23 Dec: one world) The road is laid in Keep Up's world (KU below), the city round it is Keep Up's own (../aries/acity.js): out of
// the freight shed beside the Long Pier where Aries ended (../aries/world.js SHED), up its quay, right along the shore under the bridge's south
// approach, left under its ramp up Ramp Street, right along Broadway through the Old Quarter (Libra's street), Canal Street, left at the canal,
// right over the drawbridge, left up Warehouse Row, right to Kessler Street and right again to Siberia's door, parked across the street from it.
// docs/polish/tools/city/drive_design.py lays the same line.
// world.js holds the road line, the street shader, the building kit and the per-metre street furniture.
// landmarks.js paints the two texture sheets and places the buildings and set pieces district by district.
const DOOR=4490,DBM=3758,SPAN=[DBM-25,DBM,DBM+25];   // SPAN: the drawbridge's two leaves, from, hinge-to-hinge middle, to   // Siberia's steel door (../kessler-street.js u 0) and the middle of the drawbridge, metres along this road
const ROUTE={id:'cruise-altair-siberia',air:s=>{const f=fogOf(s);return [f.far,...f.c]},title:'ALTAIR TO SIBERIA',place:'The Long Pier',   // in the Friday run it starts in the pier shed (landmarks.js pierShed)
 when:'Saturday 1:00 AM',mode:'cruise',dest:'Siberia',music:.62,people:true,rider:true,folk:true,
 opponents:[{name:'Aria',kind:'car',mesh:'aria',pace:.5}],startX:2.3,flyby:STORY?0:undefined,   // from the pier shed it starts behind his car, as Aries ended
 park:{from:DOOR-13,to:DOOR+7,x:[5.3,7.6]},half:s=>roadHalf(s),
 traffic:{density:.6,kinds:['saloon','offroad','taxi','saloon'],speed:[14.5,17.5],from:150,to:DOOR-104},
 parkedCars:[{mesh:'v10'},{mesh:'tourer'}],
 walkers:[{driver:'w_elinight'},{driver:'valet'},{driver:'l_aria'}],   // fun-entry: + valet, the club's bouncer on his smoke break by the bike door (walkin.js BK). Eli on foot (Eli_Night) for the walk in at Siberia's door (walkin.js); pack.py packs the model
 sections:[[-9,'The Long Pier'],[115,'The Waterfront'],[620,'Under the Bridge'],[789,'Ramp Street'],[1339,'Vallejo Street'],[1390,'Lantern Row'],[1700,'The Old Quarter'],[2300,'Broadway'],[3100,'Canal Street'],[3640,'Canal Drawbridge'],[3900,'Warehouse Row'],[4187,'The Docks'],[4360,'Kessler Street']],
 checkpoints:[700,1400,2300,3640]
};
// (continuity-joins, 23 Dec, night, on the user's word: "it just goes to the long pier thingy with the lights and you turn around and race to
// the next place") The road starts on the Long Pier's causeway, where Aries left both cars after turning round on the plaza, and leaves along
// that causeway, Aries' road the other way: this road's s is 4312 less Aries' (its turned road: ../aries/world.js TURNS, SHED). From the shore
// road on (s 101) it is the road it was. In the Friday run it reaches back to the plaza's edge (PIER_END); him at PIER.s, Aria 13 m ahead.
const finish=DOOR+16,track=[],roadStart=STORY?-346:-96,roadEnd=DOOR+206,PIER={s:-336.78,a:-323.78,x:2.3,ax:1.9},PIER_END=-207;
if(STORY){const f=fresh;fresh=()=>{const r=f();r.s=PIER.s;r.x=PIER.x;const o=r.o[0];if(o){o.s=PIER.a;o.x=PIER.ax}return r}}
// continuity-joins: the first picture is Aries' last. Aries ends on the kit's finish camera at rest (racekit/feel.js finishCam: low at the 911's front
// quarter, 5.4 m out, on the side Aries noted in the flag aries.side), and so does this: it holds that framing while the held picture goes, then
// swings round the car to the chase camera behind it as Aria moves off. Only in the Friday run, only from where Aries left him.
if(STORY){const cam0=camera,HOLD=1.1,SWING=2.6;let k0=null;
 camera=function(pos,look,fov,bank,near){
  if(typeof r!=='object'||!r||phase!=='play'||typeof clock!=='number'||clock>=21+HOLD+SWING||r.s>PIER.s+40||!pos)return cam0(pos,look,fov,bank,near);
  const side=+(window.Sign13&&Sign13.flag('aries.side'))||1,M=surface(r.s,r.x,r.yaw||0),car=[M[12],M[13],M[14]+.62],
   ang=.8,R=5.4,P=at(r.s+R*cos(ang),clamp(r.x+side*R*sin(ang),-6.45,6.45),.8),L=add(car,[0,0,-.12]);
  const k=sm(21+HOLD,21+HOLD+SWING,clock);if(k<=0)return cam0(P,L,31,0,.24);
  // round the car, not through it: the bearing and distance from the car ease from the finish camera's to the chase camera's
  const pol=p=>{const d=sub(p,car);return [atan2(d[0],d[1]),hypot(d[0],d[1]),d[2]]},a=pol(P),b=pol(pos);let da=b[0]-a[0];da-=TAU*Math.round(da/TAU);
  // and on the side with room: in the shed the short way round can pass through its wall, so take the way that stays nearer the road's middle
  const c0=at(r.s,0),rt=sub(at(r.s,1),c0),lat=p=>dot(sub(p,c0),rt),way=(d,g)=>{const A=a[0]+d*g,D=mix(a[1],b[1],g);return add(car,[sin(A)*D,cos(A)*D,mix(a[2],b[2],g)])},
   worst=d=>{let m=0;for(let i=1;i<8;i++)m=max(m,abs(lat(way(d,i/8))));return m},db=da-Math.sign(da)*TAU;if(worst(db)<worst(da)-.5)da=db;
  const g=k*k*(3-2*k);let E=way(da,g);const l=lat(E);if(abs(l)>6.3)E=add(E,mul(rt,Math.sign(l)*6.3-l));
  return cam0(E,lerp(L,look,g*g),mix(31,fov,g),(bank||0)*g,mix(.24,near??.045,g))}}
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const pick=a=>a[floor(rnd()*a.length)%a.length];
// Net changes of direction (city corners), not wiggles: [start, end, yaw gained]
// (drive_design.py) right onto the shore road, left up Ramp Street, right onto Broadway, into Canal Street, left at the canal, right over the
// drawbridge, left up Warehouse Row, right to Kessler Street, right toward the door. Heading 0 is north (+y) in Keep Up's world.
const bends=[[41,101,1.5708],[759,789,-1.5708],[2279,2319,1.5708],[3075,3125,.5236],[3520,3550,-1.5708],[3636,3666,1.5708],[3870,3900,-1.5708],[4157,4187,1.5708],[4330,4360,1.5708]];
function heading(s){let h=0;for(const [a,b,y] of bends)h+=y*sm(a,b,s);return h}
function height(s){return 0}   // the city's street level (Keep Up's cityZ) all the way
// Kerb face, metres from the centre line. The old quarter and the bridge are narrower.
// Outside Siberia both kerbs stand back two metres, which makes room for the line of cars at the door.
// Broadway is Libra's 13 m between the kerbs, Canal Street 12; the drawbridge is narrower.
const KB=[[-1e4,-1e4+1,41,101,1.1],[2290,2320,3075,3125,.6],[3100,3125,3510,3530,.1],[DBM-46,DBM-38,DBM+38,DBM+46,-.7],[DOOR-72,DOOR-48,DOOR+52,DOOR+76,2]];
const kerb=s=>{let k=5.9;for(const [a,b,c,d,w] of KB)k+=w*sm(a,b,s)*(1-sm(c,d,s));return k};
const roadHalf=s=>min(4.61,kerb(s)-1.29)+2*(sm(DOOR-22,DOOR-16,s)-sm(DOOR+22,DOOR+28,s));
// Parking bays cut into the sidewalk: [from, to, side]
const BAYS=[[1020,1080,1],[1120,1200,-1],[1240,1310,1],[2010,2100,-1],[2150,2240,1],[3950,4008,1],[4060,4130,-1]];
const kerbE=(s,e)=>{let w=0;for(const [a,b,f] of BAYS)if(f===e&&s>a-3&&s<b+3)w=max(w,2.3*sm(a-3,a+1,s)*(1-sm(b-1,b+3,s)));return kerb(s)+w};
const zone=s=>s<930?0:s<1000?2:s<1370?0:s<1975?1:s<2300?0:s<3560?1:s<3880?3:4;
const crossings=[1100,1339,1990,2130,4030];   // Ramp Street's (1339 is Vallejo, Libra's; the streetcar crosses at 2130), and one on Warehouse Row
// KU: where s 200 stands on the shore road, as it always has (the road was laid from the old quay at [-40.71, 4814.64] with its corner at 85..115);
// the track is laid from roadStart and then moved so that it passes there, so nothing past the corner has moved.
const KU={p:[-40.71,4814.64],s200:[62.44433109819628,4917.793952191854]};
{let tx=0,ty=0;for(let j=roadStart;j<roadEnd+80;j++){track.push([tx,ty,height(j)]);let h=heading(j+.5);tx+=sin(h);ty+=cos(h)}
 const a=track[200-roadStart],dx=KU.s200[0]-a[0],dy=KU.s200[1]-a[1];for(const p of track){p[0]+=dx;p[1]+=dy}}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// Traffic signals: red, amber, green. Where each stands in its cycle is kept in life.js.
const sigCol=[[1,.07,.04],[1,.62,.08],[.1,1,.45]];
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;layout(location=3) in float hh;
uniform mat4 vp,mv[8];uniform float refl;uniform vec3 eye;out vec2 v;flat out int lf;out vec3 w,co,rel;flat out int k;out float hz;
void main(){int q=int(c.a);lf=q/64;k=q-lf*64;vec3 p=lf>0?(mv[lf]*vec4(a,1.)).xyz:a;rel=p-eye;w=p;if(refl>0.)w.z=p.z-hh*2.;v=b;co=c.rgb;hz=lf==1||lf==2?-1.:hh;gl_Position=vp*vec4(w,1.);}`,`
in vec2 v;in vec3 w,co,rel;flat in int k,lf;in float hz;
precision highp sampler2DArray;
uniform sampler2D road,forest,sig,mirA,mirB,scn;uniform float sph[5],bell;uniform vec2 res;uniform sampler2DArray walls;
uniform vec3 eye,fogc;uniform vec4 car,bike;uniform float brake,time,refl,far,wx,rg;
uniform vec4 scRow[${(typeof SC_ROWS==='object'?SC_ROWS.length:1)*2}];
out vec4 frag;
const float IX[5]=float[5](${crossings.map(c=>c.toFixed(1)).join(',')});
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
float kerbW(float y){return 5.9${KB.map(([a,b,c,d,w])=>`+${w.toFixed(2)}*smoothstep(${a.toFixed(1)},${b.toFixed(1)},y)*(1.-smoothstep(${c.toFixed(1)},${d.toFixed(1)},y))`).join('')};}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
// A window with a room behind it. q counts panes, sz is one pane in metres, r the view ray (right, down, in).
vec3 room(vec2 q,vec2 sz,float kind,vec3 r,out float glow){
 int ty=int(floor(kind)),stock=-1;if(ty>=100){stock=ty-100;ty=3;if(stock==10||stock==2)ty=4;if(stock==7)ty=6;}
 float sd=fract(kind)*37.,fw=fwidth(q.x)+fwidth(q.y);
 vec2 id=floor(q),f=fract(q),p=f*sz;
 float h1=hash(id+sd),h2=fract(h1*17.31),h3=fract(h1*91.7),h4=fract(h1*313.3),lvl=hash(vec2(id.y*3.1+sd,7.7));
 float on=ty==0?0.:ty==1?max(step(.86,h1),step(.64,lvl)*step(.22,h1)):ty==2?step(.6,h1):ty==8?step(.93,h1):1.;
 vec3 lamp=ty==1?mix(vec3(1.,.83,.58),vec3(.72,.88,1.),step(.45,fract(sd*3.3)))*(.5+.4*h2):ty==2?mix(vec3(1.,.66,.32),vec3(1.,.82,.56),h2)*(.4+.6*h3):ty==3?mix(vec3(1.,.87,.64),vec3(.93,.95,1.),step(.62,h2))*1.05:ty==4?vec3(1.,.8,.58)*1.1:ty==5?vec3(1.,.74,.4):ty==6?mix(vec3(1.,.16,.3),vec3(.3,.35,1.),step(.6,h2))*.6:ty==8?vec3(.2,.38,1.)*.5:vec3(1.,.7,.38)*.8;
 vec3 glass=vec3(.012,.015,.024)+vec3(.05,.06,.09)*pow(1.-clamp(r.z,0.,1.),3.);
 lamp*=ty>=3&&ty!=6&&ty!=8?2.3:1.75;vec3 mean=mix(glass,lamp*.4,on);glow=on;
 if(on<.5)return glass*(1.+.8*h2);
 float dep=ty>=3?3.4:ty==1?5.5:3.6,ext=ty>=3?1.1:.6;r.z=max(r.z,.04);
 vec2 lo=vec2(-ext,ty>=3?-.5:-.4),hi=vec2(sz.x+ext,sz.y+(stock>=0?.06:ty>=3?.5:.9));
 float tx=(r.x>0.?hi.x-p.x:lo.x-p.x)/(abs(r.x)<.001?.001:r.x),td=(r.y>0.?hi.y-p.y:lo.y-p.y)/(abs(r.y)<.001?.001:r.y),tz=dep/r.z,t=min(tx,min(td,tz));
 vec3 H=vec3(p,0.)+r*t;vec3 c;
 vec3 paper=mix(vec3(.62,.54,.42),mix(vec3(.5,.28,.24),vec3(.34,.42,.4),h3),h2*step(1.5,float(ty)));
 if(t==tz){
  c=paper*(.82+.18*step(.5,fract(H.x*1.4)));
  // the far wall carries a rail, frames or shelves, so no lit room is an empty box
  float up_=hi.y-H.y;vec2 g=vec2(fract(H.x*(.5+.3*h2)+h3),up_);
  if(ty>=3){float f_=step(.18,g.x)*step(g.x,.82)*step(1.25+.3*h4,g.y)*step(g.y,2.05+.3*h4),inn=step(.24,g.x)*step(g.x,.76)*step(1.34+.3*h4,g.y)*step(g.y,1.96+.3*h4);
   c=mix(c,mix(vec3(.12,.07,.04),.3+.16*cos(vec3(0.,.9,1.9)+6.3*hash(vec2(floor(H.x*(.5+.3*h2)+h3),h1)))+.12*sin(H.x*9.)*sin(H.y*7.),inn),f_);c*=1.-.45*step(up_,.95);c*=1.-.5*step(abs(up_-.97),.035);}
 }
 else if(t==td)c=r.y<0.?vec3(.42)+2.2*smoothstep(.5,.3,abs(fract(H.x*.55)-.5))*step(abs(H.z-dep*.5),.35):vec3(.24,.18,.14);
 else c=paper*.7;
 vec3 L=vec3(sz.x*.5,lo.y+.3,dep*.5)-H;float li=.28+1.15/(1.+.5*dot(L,L));
 c*=li;
 // furniture and figures stand on a card half way in
 float ts=dep*(stock>=0?.2+.1*h4:.34+.2*h4)/r.z;
 if(ts<t){vec2 s=p+r.xy*ts;float hh=stock>=0?min(sz.y*.94,2.7):min(hi.y-lo.y-.5,2.35),sx=s.x/hh+h3*3.,row=floor(sx);vec2 uv=vec2(fract(sx),1.-(hi.y-s.y)/hh);
  if(uv.y>0.&&uv.y<1.&&(ty>=3||hash(vec2(row,h1))>.35)){float idx=stock>=0?float(stock):ty==3?(h2>.55?1.:0.):ty==4?2.:ty==1?3.:ty==2?4.:ty==7?5.:ty==5?6.:7.;
   vec4 g=textureLod(sig,vec2((mod(idx,8.)+uv.x*.98+.01)/8.,(clamp(uv.y,.02,.99)+floor(idx/8.))*.0625),clamp(fw*28.-1.,0.,4.));if(g.a>.5){c=mix(vec3(dot(g.rgb,vec3(.33,.5,.17))),g.rgb,.72);c=c*(.12+.42*c)*(.6+.5*li);}}}
 c*=lamp*1.15;
 // lamps hung a little way in
 if(ty==4||ty>=5&&ty<8||stock==14||stock==8){float tp=.9/r.z;if(tp<t){vec2 s=p+r.xy*tp;float gx=1.25,xx=(fract(s.x/gx+h3)-.5)*gx,yy=s.y-(hi.y-2.45);
  float cord=step(abs(xx),.012)*step(yy,0.),sh=length(vec2(xx,max(yy,-.02)*1.5));c=mix(c,vec3(.03),cord);if(yy>-.02&&sh<.17)c=lamp*1.5;c+=lamp*.35*exp(-dot(vec2(xx,yy),vec2(xx,yy))*9.);}}
 if(ty==2){float w=sz.x*(.14+.3*h3),e=min(p.x,sz.x-p.x);if(e<w)c=lamp*mix(vec3(.5,.42,.34),vec3(.42,.16,.14),step(.6,h4))*(.5+.35*sin(p.x*38.)*clamp(1.-fw*9.,0.,1.));if(h4>.72&&p.y<sz.y*.5)c=lamp*vec3(.62,.52,.4);}
 if(ty==1&&h3>.6&&p.y<sz.y*(h3-.35)){float b=step(.3,fract(p.y*15.));c=mix(c*.5,lamp*.5,mix(.7,b,clamp(1.-fw*12.,0.,1.)));}
 float bar=ty==2?min(abs(p.x-sz.x*.5),abs(p.y-sz.y*.48)):ty==5||ty==1?min(abs(fract(p.x/1.05+.5)-.5)*1.05,abs(p.y-min(sz.y*.72,2.4))):ty==4?abs(p.y-sz.y*.8):9.;
 c=mix(c,vec3(.02),(1.-smoothstep(.025,.04+fw*.5,bar))*clamp(1.2-fw*2.,0.,1.));
 return mix(c,mean,clamp(fw*2.2-.35,0.,1.));
}
vec3 signal(int i){float p=sph[i];return p<8.?vec3(.1,1.,.45):p<10.?vec3(1.,.62,.08):vec3(1.,.07,.04);}
float puddle(vec2 p){return max(0.,(texture(road,p*.134).r*.78+texture(road,p*.79).r*.22-.53)*3.);}
// What the wet ground gives back. The street is drawn a second time, upside down and small (mirrorStreet), and smeared: puddles keep some of its shape,
// plain asphalt only streaks of its colours, broken by the grain of the surface. The grain is fixed to the ground, the picture to the mirror, so both stay put.
vec3 wetLook(float wtr,float grain,float d){
 float ct=clamp((eye.z-w.z)/d,0.,1.),fr=.035+.965*pow(1.-ct,4.6),near_=clamp(13./d,.12,1.3);
 vec2 n=vec2(texture(road,w.xy*.83).r,texture(road,w.xy*.47+.37).r)-.5,m=vec2(texture(road,w.xy*2.9).r,texture(road,w.xy*2.3+.61).r)-.5;
 vec2 sc=gl_FragCoord.xy/res,o=(n*vec2(.05,.17)+m*vec2(.035,.12))*near_;
 float pud=smoothstep(.12,.75,wtr)*exp(-d*d/2600.);
 vec3 a=texture(mirA,sc+o*.3).rgb,b=texture(mirB,sc+o).rgb;
 float brk=.35+1.15*smoothstep(.2,.8,grain+m.x*.6);
 return mix(b*brk*(.3+.5*wtr),a*(.75+.25*brk),pud)*fr*(.75+.5*wtr);}
void main(){
if(refl>0.&&hz<-.04)discard;
float d=length(w-eye);
vec3 col=co,em=vec3(0.);
if(k==1){
 float x=v.x,y=v.y,kw=kerbW(y);
 float u=texture(road,w.xy*.134).r,grain=texture(road,w.xy*.79).r,b=texture(road,vec2(x*.852,y*.064)).r;
 float zOld=smoothstep(1350.,1372.,y)*(1.-smoothstep(1975.,1995.,y));
 float zFw=smoothstep(950.,964.,y)*(1.-smoothstep(976.,990.,y));   // under Keep Up's ramp
 float zBr=smoothstep(${SPAN[0]}.,${SPAN[0]+2}.,y)*(1.-smoothstep(${SPAN[2]-2}.,${SPAN[2]}.,y));
 float zIn=smoothstep(3870.,3900.,y),zDt=1.-smoothstep(1350.,1372.,y);
 float inter=0.,cw=0.,stopb=0.;vec3 wash=vec3(0.);
 for(int i=0;i<5;i++){float dy=y-IX[i];inter=max(inter,1.-smoothstep(7.,7.5,abs(dy)));
  cw=max(cw,1.-smoothstep(1.35,1.45,abs(abs(dy)-9.7)));
  stopb=max(stopb,(1.-smoothstep(.2,.28,abs(dy+12.8)))*step(.3,x));
  wash+=signal(i)*exp(-sq((dy+15.)/11.));}
 float gut=smoothstep(kw-1.15,kw-.1,abs(x))*(1.-inter);
 float wtr=max(max(0.,(u*.78+grain*.22-.53)*3.)*(1.-.85*zFw),gut*(.25+.7*u));
 float drip=zFw*smoothstep(.71,.8,texture(road,w.xy*.05).r);wtr=max(wtr,drip);
 // w3-links: the rain Aries ended in. The road leaves the pier soaked, puddles in every dip (Aries' own measure), and dries by the docks (WX)
 // siberia-city: rg (SC_GLOSS, neon.js) sets how much of that soak covers the whole road; the rest of the water lies in the dips, the gutters and
 // the wheel ruts, broken by the grain, so the road reads as worn asphalt with rain on it rather than a mirror (the user, 23 Dec: "in the middle")
 float lane_=abs(abs(x)-2.3),rut=smoothstep(.55,.85,lane_)*(1.-smoothstep(1.,1.25,lane_))*(1.-inter);
 float spk=texture(road,w.xy*3.7).r,ag=texture(road,w.xy*1.9+.31).r;
 wtr=max(wtr,rut*wx*smoothstep(.55,.8,u*.7+ag*.45)*.5);
 wtr=max(wtr,wx*rg*(1.-.85*zFw)*mix(.36,1.,smoothstep(.5,.66,u*.85+grain*.25)));
 float rou=.40+.61*u+.22*grain+.18*b;
 rou*=mix(1.,(.78+.44*spk)*(1.-.12*rut),1.-rg*.6);
 float reflectance=.31+wtr*.79;
 vec3 albedo=mix(vec3(.128,.15,.192),vec3(.152,.147,.15),max(zOld*.7,zIn));
 albedo=mix(albedo,vec3(.2,.19,.18),zFw*.6);
 // patches and tar seams in the older streets
 float patchn=texture(road,vec2(x*.07+3.,y*.021)).r;albedo*=1.-.22*(zOld+zIn)*smoothstep(.55,.6,patchn);
 albedo*=1.-.3*gut;
 float wd=max(.012,fwidth(x)),wy=max(.012,fwidth(y));
 // night-streets: on every street, utility cuts patched darker, crack-sealing, the lane joint's tar seam, drain grates along the gutters
 {float ax=abs(x),hy=fract(sin(floor(y/97.)*7.31)*91.7);
  vec2 cut=vec2(x-1.8+3.6*step(.5,hy),mod(y,97.)-40.);albedo*=1.-.2*step(abs(cut.x),1.05)*step(abs(cut.y),3.6+2.*hy)*step(.3,hy)*(1.-zBr);
  float seam=abs(x+.2+.1*sin(y*.23)+.04*sin(y*1.7));albedo*=1.-.36*(1.-smoothstep(.012,.03+wd,seam))*step(.35,fract(hy*13.7))*(1.-zBr);
  float crk=abs(fract(y*.11+.35*sin(x*.9+y*.05))-.5);albedo*=1.-.28*(1.-smoothstep(.008,.026+wy,crk))*step(.6,texture(road,vec2(x*.05,y*.02)).r)*step(ax,kw-.6)*(1.-zBr);
  vec2 dr=vec2(ax-(kw-.32),mod(y+7.,38.)-19.);float dg=step(abs(dr.x),.17)*step(abs(dr.y),.46)*(1.-inter)*(1.-zBr);albedo*=1.-dg*(.4+.5*step(.5,fract(dr.y*9.)));}
 float paint=1.-smoothstep(.052-wd*.4,.061+wd,abs(abs(x)-.123));
 float pier=step(y,41.),shed=pier;   // (continuity-joins) on the Long Pier's causeway (s < 41) Aries' paint, not this road's (below)
 {float ay=4312.-y,ln=abs(fract(x/3.5+.5)-.5)*3.5;   // Aries' s and lane lines, seen the other way: Aries' yellow edge is on this road's right
  float pd=step(mod(ay,12.),3.6)*(1.-smoothstep(.05,.065+wd,ln))*step(abs(x),5.),pw=1.-smoothstep(.06,.075+wd,abs(x+6.55)),py=1.-smoothstep(.06,.075+wd,abs(x-6.55));
  float pf=step(4489.8,ay)*step(ay,4492.2)*step(abs(x),7.),pwear=.5+.5*smoothstep(.2,.62,grain*.7+u*.4);paint*=1.-pier;
  albedo=mix(albedo,vec3(.72,.46,.10)*.8,py*pier*pwear*.95);albedo=mix(albedo,vec3(.56,.57,.56),max(pd,pw)*pier*pwear);
  albedo=mix(albedo,vec3(.62)*step(1.,mod(floor(-x/.6)+floor(ay/.6),2.))+.02,pf*pier);}
 // siberia-city: the asphalt's own grain and patches kept (a flat colour here read as a polished floor), a little darker than the street
 float dash=step(mod(y,9.),3.2)*(1.-smoothstep(.05,.07+wd,abs(abs(x)-2.95)))*zDt*(1.-shed);
 float edge=(1.-smoothstep(.05,.07+wd,abs(abs(x)-(kw-1.05))))*zIn*step(.52,patchn*.6+grain*.5);
 float zebra=cw*step(.46,fract(x/1.3+.27))*step(abs(x),kw-.3);
 float inX=step(abs(x),kw);
 float wear=.45+.55*smoothstep(.2,.7,grain+u*.4);
 float pave=1.-inter;
 albedo=mix(albedo,vec3(.86,.58,.16),paint*pave*(1.-zBr)*(1.-.55*zIn)*wear*.85*inX);
 albedo=mix(albedo,vec3(.62,.66,.68),max(max(dash*pave,zebra),max(stopb*inX,edge*pave*(1.-step(0.,x)*step(${DOOR-45}.,y)*step(y,${DOOR+41}.))))*wear);
 // side street centre line
 albedo=mix(albedo,vec3(.8,.55,.16),inter*step(kw+2.,abs(x))*(1.-smoothstep(.07,.1+wy,abs(y-IX[0])))*0.);
 // manhole covers
 vec2 mh=vec2(x-1.35,mod(y+11.,58.)-29.);float md=length(mh);
 float cover=(1.-smoothstep(.4,.43,md))*(1.-zBr);
 albedo=mix(albedo,vec3(.1,.1,.11)*(.7+.5*step(.5,fract(mh.x*6.))*step(.5,fract(mh.y*6.))),cover);
 albedo*=1.-.5*(1.-smoothstep(.02,.05,abs(md-.44)))*(1.-zBr);
 // steel grating on the bascule leaves, with the toothed joint where they meet
 float gx=abs(fract(x*3.)-.5),gy=abs(fract(y*3.)-.5),gf=clamp(1.-fwidth(y)*4.,0.,1.);
 float grate=mix(.55,max(smoothstep(.36,.42,gx),smoothstep(.36,.42,gy)),gf);
 vec3 steel=vec3(.2,.215,.24)*(.35+.9*grate)*(.8+.3*grain);
 steel*=1.-.6*(1.-smoothstep(.0,.16,abs(y-${DBM}.+.25*sign(sin(x*4.)))));
 steel=mix(steel,vec3(.3,.31,.33)*(.7+.4*grain),step(1.,mod(floor((abs(x)+.2)/2.4),2.))*.0+(1.-smoothstep(.2,.26,abs(mod(y,12.)-6.)))*.6);
 albedo=mix(albedo,steel,zBr);reflectance=mix(reflectance,.5,zBr);
 // rail spur across the warehouse street
 float ry=y-2330.-x*.28;
 float plank=1.-smoothstep(1.5,1.56,abs(ry));
 albedo=mix(albedo,vec3(.17,.14,.12)*(.6+.5*step(.12,fract(x*1.6)))*(.7+.5*grain),plank*inX);
 albedo=mix(albedo,vec3(.5,.52,.56),(1.-smoothstep(.035,.05+wy,abs(abs(ry)-.72)))*inX);
 col=albedo*rou*(.73+.27*grain);
 // street lamps
 float st=mod(y+18.,36.)-18.,ax=abs(x)-kw;
 vec3 lc=mix(mix(vec3(1.,.8,.52),vec3(1.,.64,.3),zOld),vec3(.72,.86,1.),smoothstep(1840.,1880.,y));
 float on36=(1.-smoothstep(1530.,1560.,y)+smoothstep(1800.,1830.,y))*(1.-zIn)*(.75+.25*zDt)*(1.-pier);
 col+=lc*on36*(.15*spot(vec2((ax+1.9)*.72,st*.47),.108)+.5*reflectance*exp(-sq((ax+1.45)*1.47)-sq(st/10.)));
 float s24=mod(y+12.,24.)-12.;
 col+=vec3(1.,.58,.22)*zFw*(.22*spot(vec2((abs(x)-3.)*.5,s24*.4),.2)+.22*reflectance*exp(-sq((abs(x)-3.)*.8)-sq(s24/7.)));
 float s72=mod(y+36.,72.)-36.;
 col+=vec3(1.,.55,.18)*zIn*(.27*spot(vec2((x-kw+2.6)*.36,s72*.27),.12)+.62*reflectance*exp(-sq((x-kw+1.7)*1.1)-sq(s72/13.)));
 /* continuity-joins (23 Dec, night): no lamps over the quay road any more, so no pools down its middle */   // siberia-city: the span lamps bake their own light now (../shared/longpier.js); this only lifts the pools
 // light baked from signs, windows and lanterns
 col+=co*(albedo*rou*mix(1.1,1.7,smoothstep(41.,140.,y))+reflectance*.07);   // siberia-walkin (23 Dec, for the lead): on the causeway (s < 41) the lamps lift the asphalt less, so it reads dark and worn like Aries' causeway, not frosted; the city beyond s 140 as it was
 col+=wash*reflectance*.085*inX;
 if(refl<=0.)col=col*(1.-.28*wx*mix(.45,1.,rg))+wetLook(wtr,grain,d)*(1.-.5*zBr)*(1.+.9*wx*rg)*mix(.48+.6*smoothstep(.2,.7,wtr),1.,rg)+wx*wtr*vec3(.018,.022,.034)*(1.-zFw);   // w3-links: soaked asphalt is darker and gives back more
 vec2 D=vec2(x-car.x,y-car.y),E=vec2(x-bike.x,y-bike.y);
 D.x-=car.z*D.y;E.x-=bike.z*E.y;
 col+=vec3(1.,.929,.736)*cone(D)*car.w*(.13+.31*u+.19*wtr);
 col+=vec3(1.,.929,.736)*cone(E)*bike.w*(.11+.27*u+.16*wtr);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*reflectance;
 col+=vec3(.93,.034,.009)*exp(-sq((abs(E.x)-.6)*2.7)-sq((E.y+3.)/3.7))*.4*bike.w*reflectance;
 col*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 col*=1.-.90*exp(-pow(abs(E.x)/1.08,4.)-pow(abs(E.y)/2.39,4.))*bike.w;
 
}else if(k==2){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.009,.015);
}else if(k==5){col=co*(.47+.6*texture(road,v).r);}
else if(k==6){vec4 q=texture(sig,v);if(q.a<.5)discard;col=q.rgb*co;}
else if(k==7){vec2 p=v-.5;float h=dot(p,p);col=co*(.45+exp(-h*8.)*.65);em=col;}
else if(k==8){col=co*(.69+.33*texture(road,v).r);}
else if(k==11){
 // Distant office and apartment glazing. Whole floors stay lit here and there, most rooms are dark.
 vec2 u=fract(v),id=floor(v);float noise=fract(sin(dot(id,vec2(41.63,12.93)))*3864.),n2=fract(noise*17.3);
 float panes=step(.15,u.x)*step(u.x,.87)*step(.17,u.y)*step(u.y,.73);
 float level=step(.8,fract(sin(id.y*7.31+floor(v.x/14.)*3.7)*91.7));
 float on=max(step(.74,noise),level*step(.3,noise));
 vec3 lamp=mix(vec3(.96,.63,.27),vec3(.5,.68,.9),step(.6,n2))*(.45+.75*fract(noise*7.));
 float shimmer=1.-smoothstep(.2,1.,fwidth(v.x)+fwidth(v.y));
 col=co*(.72+.28*step(.75,u.y))+mix(vec3(.105,.085,.062),on*lamp*panes,shimmer);col*=vec3(.737,.726,.723);
}else if(k==12){
 // Canal: slow oily water, light columns that run toward the viewer
 vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y);
 float n=texture(road,w.xy*.05+vec2(.0,time*.004)).r,m=texture(road,vec2(w.x*.02,w.y*.09)+vec2(time*.003,0.)).r,f=texture(road,vec2(w.x*.31,w.y*.9)).r;
 float cell=az*37.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.4,h);
 float brk=smoothstep(.4,.8,m*.55+f*.6+.16*sin(w.y*.6+n*9.+time*.7));
 float reach=smoothstep(12.,90.,d)*(1.-.5*smoothstep(260.,500.,d));
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.8,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m);
 col+=lampc*colm*brk*reach*.55;
 col+=vec3(.2,.12,.05)*smoothstep(60.,300.,d)*(.3+.7*m);
 // siberia-city: the lamp rows round the water (neon.js SC_ROWS) mirrored in it. Each row's lamps mirror to points on a line on the water, so the
 // nearest one is found by projection; its streak runs toward the eye, longer the further it is, broken by the ripples
 if(refl<=0.)for(int i=0;i<${typeof SC_ROWS==='object'?SC_ROWS.length:1};i++){vec4 A=scRow[2*i],B=scRow[2*i+1];if(A.w<.5)continue;
  float ez=max(eye.z-w.z,.3),t=ez/(ez+max(A.z-w.z,.2));vec2 P0=eye.xy+(A.xy-eye.xy)*t,D=B.xy*t;
  float j0=floor(dot(w.xy-P0,D)/max(dot(D,D),1e-4)+.5);
  // a row running away from the eye lays its streaks over each other: take the lamps either side too
  for(int jj=-1;jj<=2;jj++){float j=j0+float(jj);if(j<0.||j>A.w-1.)continue;
  vec2 P=P0+D*j,rr=w.xy-P,tw=eye.xy-P;float ds=max(length(tw),.01);tw/=ds;
  float lon=dot(rr,tw),lat=dot(rr,vec2(-tw.y,tw.x)),wd=B.w*(.5+ds*.006),st=exp(-lat*lat/(wd*wd))*smoothstep(-wd*2.5,0.,lon)*(1.-smoothstep(0.,4.+ds*.45,lon));
  if(st>.004){float br=texture(road,vec2(lat*.12/wd+float(i)*.37,lon*.31+time*.07)).r*.7+texture(road,vec2(lat*.4/wd,lon*1.3-time*.11)).r*.3,hu=floor(B.z);
   vec3 pc=hu<.5?vec3(1.,.56,.2):hu<1.5?vec3(.8,.87,1.):hu<2.5?vec3(1.,.14,.08):hu<3.5?vec3(.2,.9,1.):vec3(1.,.25,.75);
   col+=pc*st*fract(B.z)*4.*smoothstep(.44,.72,br);}}}
}else if(k==16){
 // Board-formed concrete with rain streaks
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,s2=texture(road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*s2);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));em=col;
}else if(k==18){
 // Sidewalk: scored concrete flags, a granite kerb line, standing water in the low joints
 float u=texture(road,w.xy*.21).r,g=texture(road,w.xy*1.1).r;
 vec2 pv=v/1.52;float fw=fwidth(pv.x)+fwidth(pv.y);
 float joint=max(smoothstep(.465,.49,abs(fract(pv.x)-.5)),smoothstep(.465,.49,abs(fract(pv.y)-.5)))*clamp(1.-fw*3.,0.,1.);
 vec3 alb=vec3(.2,.195,.2)*(.55+.62*u)*(.8+.32*g)*(1.-.4*joint);
 float wet=smoothstep(.5,.75,u+joint*.2);
 col=alb*co+co*wet*.045;if(refl<=0.)col+=wetLook(wet*.35,g,d)*.4;
}else if(k==26||k==27){
 vec3 V=normalize(rel),N=normalize(cross(dFdx(rel),dFdy(rel)));if(dot(N,V)>0.)N=-N;N=normalize(vec3(N.xy,0.)+1e-5);
 vec3 T=vec3(-N.y,N.x,0.),rr=vec3(dot(V,T),-V.z,-dot(V,N));float kind=co.r,glow;vec2 sz=co.gb,q=v;bool open=kind>=10.&&kind<100.;if(open)kind-=10.;
 if(k==27){
  vec2 f=fract(v);float fw=fwidth(v.x)+fwidth(v.y);vec2 m=vec2(.17,.2);
  float in_=step(m.x,f.x)*step(f.x,1.-m.x)*step(m.y*.8,f.y)*step(f.y,1.-m.y*1.4);
  if(open&&in_<.5)discard;
  vec2 g=(f-vec2(m.x,m.y*.8))/vec2(1.-2.*m.x,1.-m.y*2.2);
  q=floor(v)+clamp(g,.001,.999);
  col=room(q,sz*vec2(1.-2.*m.x,1.-m.y*2.2),kind,rr,glow);
  float st=fract(kind)*5.;vec3 face=st<1.?vec3(.05,.052,.062):st<2.?vec3(.072,.062,.055):st<3.?vec3(.04,.048,.066):st<4.?vec3(.062,.052,.05):vec3(.05,.056,.06);
  if(int(kind)==8)face=vec3(.012,.014,.022);
  face*=(.75+.35*step(.5,f.y))*(.8+.4*texture(road,w.xy*.02+w.z*.013).r);
  // seen from far off the panes melt into the wall
  if(!open)col=mix(face,col,mix(in_,.5,clamp(fw*1.4-.5,0.,1.)));
 }else col=room(v,sz,kind,rr,glow);
 em=k==26?min(co.r,1.)*glow*(int(co.r)==6?vec3(.5,.1,.2):int(co.r)==5?vec3(.75,.52,.28):vec3(.7,.6,.46)):vec3(0.);
}else if(k==28){
 // chasing lamps round a marquee
 vec2 f=fract(v)-.5;float n=floor(v.x+v.y+.01),fw=fwidth(v.x)+fwidth(v.y),c=mod(n-floor(time*7.),3.);
 float on=c<.5?1.5:.45,b=exp(-dot(f,f)*14.);col=co*mix(b*on+.09,.42,clamp(fw*1.5-.4,0.,1.));em=col;
}else if(k==30){
 // warning lamps at the bridge: two that take turns
 vec2 q=v-.5;float h=dot(q,q);if(h>.25)discard;float on=bell*step(.5,fract(time*.95+co.r));col=vec3(1.,.07,.03)*(.07+on*(.7+1.3*exp(-h*9.)));
}else if(k==29){
 // roller shutter: horizontal slats
 float r=abs(fract(v.y)-.5)*2.,fw=fwidth(v.y);col=co*mix(.8,.5+.6*r,clamp(1.-fw*1.5,0.,1.))*(.65+.5*texture(road,vec2(w.x+w.y,w.z)*.17).r);
}else if(k>=40){
 vec3 t=texture(walls,vec3(v,float(k-40))).rgb;vec2 g=vec2(w.x+w.y,w.z);
 float big=texture(road,g*.031).r,run=texture(road,vec2(g.x*.23,g.y*.012)).r;
 t*=.62+.75*big;t*=.8+.35*run;
 col=t*t*1.35*co+t*co*.18;
}else if(k==22){vec4 q=texture(sig,v);if(q.a<.5)discard;col=q.rgb*co;em=col;}
else if(k==32){vec4 q=texture(scn,v);if(q.a<.5)discard;col=q.rgb*co;em=col;}   // siberia-city: the neon sheet (neon.js scPaint)
else if(k==31){
 // siberia-city: a string of bulbs, uv.x counts them along it (cranes, the drawbridge, festoons, ships dressed overall)
 vec2 f=vec2(fract(v.x)-.5,v.y);float fw=fwidth(v.x),b=exp(-dot(f,f)*55.),fa=clamp(fw*1.4-.4,0.,1.);
 if(fa<.5&&b<.2)discard;col=co*mix(.3+b*1.4,.5,fa);em=col;}
else if(k==23){
 // Signal lens: co.r lens (0 red 1 amber 2 green, +3 for the cross street), co.g crossing / 1000
 float id=floor(co.r+.5),p=sph[int(co.b*8.+.5)];
 float stt=p<8.?2.:p<10.?1.:0.;if(id>2.5){id-=3.;stt=p<10.?0.:p<16.?2.:1.;}
 vec3 lens=id<.5?vec3(1.,.07,.04):id<1.5?vec3(1.,.62,.08):vec3(.1,1.,.45);
 vec2 q=v-.5;float h=dot(q,q);if(h>.25)discard;
 float on=1.-step(.5,abs(id-stt));
 col=lens*(.05+on*(.6+1.3*exp(-h*9.)));em=col*on;
}else if(k==24){
 // Chain link
 vec2 p=v*16.;float fw=fwidth(p.x)+fwidth(p.y);
 float a=min(abs(fract(p.x+p.y)-.5),abs(fract(p.x-p.y)-.5));
 if(fw<.55){if(a>.075+fw*.35)discard;}
 else if(mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),5.)>.5)discard;
 col=co;
}else if(k==25){
 // Corrugated sheet: uv.x counts ribs
 float r=abs(fract(v.x)-.5)*2.,fw=fwidth(v.x);
 col=co*mix(.8,.55+.5*r,clamp(1.-fw*1.5,0.,1.))*(.7+.45*texture(road,vec2(w.x+w.y,w.z)*.11).r);
}
float fog=smoothstep(7.,far,d);if((lf==1||lf==2)&&bell>0.)fog=mix(fog,smoothstep(50.,far*2.6,d)*.8,bell);
if(k==11||k==13||k==27)fog=smoothstep(60.,far*4.2,d)*.86;
if(k==12)fog=smoothstep(30.,far*2.4,d)*.8;
if(k==17||k==7||k==22||k==23||k==28||k==32)fog*=.5;if(k==31)fog*=.32;if(k==26)fog*=.8;
if(k==2&&d>far-10.){if(d>far+6.)discard;fog=mix(fog,1.,smoothstep(far-10.,far+6.,d));}
if(k!=1&&k!=7&&k!=17&&k!=22&&k!=23&&k<11||k==18||k==24||k==25||k==29||k>=40)col+=vec3(.15,.11,.065)*exp(-sq((d-10.)/10.))*max(.0,1.-abs(w.z-eye.z)*.45)*.2*car.w;
frag=vec4(mix(col,fogc,fog*.94),1.);}`);
// ---------- geometry store ----------
// Vertex: position, uv, colour, material (+64 x mover, see life.js), height above the road. Two lists per 48 m of road:
// g ground (road, sidewalks), o everything standing on it.
const CHUNK=48,chunks=[],beacons=[],allBeacons=[],lights=[],lightGrid=new Map,occ=[],props=[],steam=[];
let cur=null,ZR=0,PASS=0,curS=0;
const newChunk=(lo,hi)=>({lo,hi,g:[],o:[]});
function setS(s){curS=s;cur=chunks[clamp(floor((s-roadStart)/CHUNK),0,chunks.length-1)];ZR=height(s)}
function vtx(arr,p,u,v,c,k){arr.push(p[0],p[1],p[2],u,v,c[0],c[1],c[2],k+64*LEAF,p[2]-ZR)}
function q(A,B,C,D,col,k=0,uv=[0,0,1,1],cols){
 if(!PASS)return;
 const [x,y,r,b,x2=x,r2=r]=uv,P=[[A,x,y,0],[B,r,y,1],[C,r2,b,2],[A,x,y,0],[C,r2,b,2],[D,x2,b,3]];
 const arr=k===1||k===18?cur.g:cur.o;
 for(const [w,u,v,i] of P)vtx(arr,w,u,v,cols?cols[i]:col,k);
}
// ---------- baked light ----------
// Every lamp, sign and lit window is listed in a first pass over the scene; the second pass shades walls,
// sidewalks and the road from that list at each vertex.
function light(p,c,r=1,o={}){
 if(PASS===0){
  if(!o.glowOnly){const L={p,c:mul(c,o.i??1),r:o.reach??(4+r*2.2),st:o.st?1:0,h:o.half||null},key=floor(p[0]/40)+','+floor(p[1]/40);
   lights.push(L);(lightGrid.get(key)||lightGrid.set(key,[]).get(key)).push(L)}
 }else if(!o.noGlow)allBeacons.push({s:curS,p,c,r,dyn:o.dyn,mv:LEAF})
}
const AMB=[[.2,.225,.31],[.17,.17,.22],[.13,.115,.11],[.17,.19,.25],[.16,.135,.115]];
function shade(p,n,road=false){
 const s=curS,z=zone(s);let L=road?[0,0,0]:AMB[z].slice();
 const gx=floor(p[0]/40),gy=floor(p[1]/40);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const cell=lightGrid.get((gx+i)+','+(gy+j));if(!cell)continue;
  for(const l of cell){
   if(road&&l.st)continue;
   const dx=l.p[0]-p[0],dy=l.p[1]-p[1],dz=l.p[2]-p[2],r2=dx*dx+dy*dy+dz*dz,rr=l.r*l.r;
   if(r2>rr*16)continue;
   let f=1/(1+r2/rr);f*=f;
   if(l.h){const d=(p[0]-l.h[0])*l.h[2]+(p[1]-l.h[1])*l.h[3];if(d<-.55)continue;f*=sm(-.55,-.08,d)}   // walkin-cast: a lamp outside a wall lights nothing behind it (o.half: [x, y, nx, ny], the wall's outward normal)
   if(n){const nd=(dx*n[0]+dy*n[1]+dz*n[2])/sqrt(r2+.01);f*=max(0,nd*.8+.2)}
   L[0]+=l.c[0]*f;L[1]+=l.c[1]*f;L[2]+=l.c[2]*f
  }
 }
 return L
}
const tint=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];
// Lit quad: albedo times the light at each corner
function ql(A,B,C,D,alb,k,uv,n){
 if(!PASS)return;
 if(!n){n=unit(cross(sub(B,A),sub(D,A)));}
 q(A,B,C,D,null,k,uv,[A,B,C,D].map(p=>tint(alb,shade(p,n))))
}
function post(A,B,r,c,n=6,r2=r,k=0){
 if(!PASS)return;
 const m=unit(sub(B,A)),u=unit(cross(m,abs(m[2])>.91?[1,0,0]:up)),v=cross(u,m);
 const o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));
 let h=o(0);
 for(let i=1;i<=n;i++){
  let l=o(i);let col=mul(c,.72+.3*h[0]+.17*h[2]);q(add(A,mul(h,r)),add(A,mul(l,r)),add(B,mul(l,r2)),add(B,mul(h,r2)),col,k,[(i-1)/n,1,i/n,0]);h=l}
}
// Post shaded by the light where it stands
function lpost(A,B,r,c,n=6,r2=r,k=0){if(PASS)post(A,B,r,tint(c,shade(lerp(A,B,.5),null)),n,r2,k)}
// Box in road coordinates: s along, x across, z above the road at that point. Lit.
function rbox(s0,s1,x0,x1,z0,z1,alb,k=0,uv=[0,0,1,1]){
 if(!PASS)return;
 const P=(i,j,l)=>at(i?s1:s0,j?x1:x0,l?z1:z0);
 const f=(a,b,c,d,sh=1)=>ql(a,b,c,d,mul(alb,sh),k,uv);
 f(P(0,0,1),P(1,0,1),P(1,0,0),P(0,0,0));f(P(1,1,1),P(0,1,1),P(0,1,0),P(1,1,0));
 f(P(0,1,1),P(0,0,1),P(0,0,0),P(0,1,0));f(P(1,0,1),P(1,1,1),P(1,1,0),P(1,0,0));
 f(P(0,0,1),P(0,1,1),P(1,1,1),P(1,0,1));
}
// World-axis block for things far from the road
function wblock(x,y,z,w,d,h,c,k=13,uv=[0,0,1,1]){
 const p=(i,j,l)=>[x+i*w*.5,y+j*d*.5,z+l*h];
 for(let side of [-1,1]){
  q(p(side,side,1),p(-side,side,1),p(-side,side,0),p(side,side,0),mul(c,side===1?1:.68),k,uv);
  q(p(side,-side,1),p(side,side,1),p(side,side,0),p(side,-side,0),mul(c,side===1?.66:.8),k,uv)
 }
 q(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),mul(c,.5),13)
}
// Glow card that always shows its face along the road (for lamps seen from the car)
function glow(p,r,c,k=17){if(!PASS)return;const h=heading(curS),a=[cos(h)*r,-sin(h)*r,0];
 q(add(sub(p,a),[0,0,r]),add(add(p,a),[0,0,r]),add(add(p,a),[0,0,-r]),add(sub(p,a),[0,0,-r]),c,k)}
// Sign board. face 'x' is square to the road and read by the driver; face 'y' lies along the street on side e.
function board(s,x,z,w,h,rect,o={}){
 if(!PASS)return;
 const k=o.k??22,c=o.c??[1,1,1];let A,B,C,D;
 if(o.along){const e=o.along;A=at(s+w/2*e,x,z+h);B=at(s-w/2*e,x,z+h);C=at(s-w/2*e,x,z);D=at(s+w/2*e,x,z)}
 else{A=at(s,x-w/2,z+h);B=at(s,x+w/2,z+h);C=at(s,x+w/2,z);D=at(s,x-w/2,z)}
 if(k===6)ql(A,B,C,D,c,6,rect,o.along?null:mul(unit(sub(at(s-1,x),at(s,x))),1));else q(A,B,C,D,c,k,rect);
 if(o.back){ // dark back so the board is not see-through from behind
  const n=o.along?mul(unit(sub(at(s,x+o.along),at(s,x))),.05):mul(unit(sub(at(s+1,x),at(s,x))),.05);
  q(add(B,n),add(A,n),add(D,n),add(C,n),[.03,.03,.035])}
}
// ---------- street ----------
// Sidewalk width by district, and the set-back of the building line from the kerb
const walk=s=>s<41?3.4:4.6-2.3*sm(1350,1372,s)*(1-sm(1975,1995,s));   // (continuity-joins) on the Long Pier's causeway the walk ends at its edge, 10.4 m out, as on Aries (../shared/longpier.js)   // the old quarter's narrow walks (landmarks.js oldQuarter)
function street(){
 const steel=[.43,.47,.515],ash=[.135,.14,.16],iron=[.09,.1,.105],globe=[1,.9,.66];
 for(let s=roadStart;s<roadEnd;s+=2){
  if(s<PIER_END)continue;   // (continuity-joins) from the finish line back to the round the ground is the Long Pier's own pavers (../shared/longpier.js approach, plaza)
  setS(s);LEAF=s>=SPAN[0]&&s<SPAN[2]?s<SPAN[1]?1:2:0;const b=s+2,kw=kerb(s),kw2=kerb(b),z=zone(s),cross=crossings.some(c=>abs(s+1-c)<7.5),onBridge=s>=SPAN[0]-10&&s<SPAN[2]+10,deck=s>=SPAN[0]&&s<SPAN[2];
  // road surface in four strips so the baked sign light has somewhere to live
  const X=[-1,-.5,0,.5,1];
  for(let i=0;i<4;i++){
   const P=[at(s,X[i]*kw),at(s,X[i+1]*kw),at(b,X[i+1]*kw2),at(b,X[i]*kw2)];
   q(P[0],P[1],P[2],P[3],null,1,[X[i]*kw,s,X[i+1]*kw,b,X[i]*kw2,X[i+1]*kw2],PASS?[shade(P[0],up,1),shade(P[1],up,1),shade(P[2],up,1),shade(P[3],up,1)]:0)
  }
  for(const e of [-1,1]){
   if(cross){
    // the cross street runs out to the side for 90 m, with its own sidewalks further out
    for(let i=0;i<6;i++){const xa=kw+i*15,xb=kw+i*15+15,P=[at(s,e*xa),at(s,e*xb),at(b,e*xb),at(b,e*xa)];
     q(P[0],P[1],P[2],P[3],null,1,[e*xa,s,e*xb,b],PASS?P.map(p=>shade(p,up,1)):0)}
    continue
   }
   if(onBridge){bridgeSide(s,e);continue}
   // kerb and sidewalk; a parking bay is more of the same asphalt with white ticks between the spaces
   const K=.16,o=kerbE(s,e)-kw,o2=kerbE(b,e)-kw2,sw=walk(s)-o,sw2=walk(b)-o2,kb=kw+o,kb2=kw2+o2;
   if(o>0||o2>0){const P=[at(s,e*kw),at(s,e*kb),at(b,e*kb2),at(b,e*kw2)];q(P[0],P[1],P[2],P[3],null,1,[e*kw,s,e*kb,b,e*kw2,e*kb2],PASS?P.map(p=>shade(p,up,1)):0);
    if(o>2.2&&s%6===0&&PASS){const c=tint([.5,.52,.54],add(shade(at(s,e*(kw+1)),up),[.16,.16,.17]));q(at(s,e*(kw+.1),.012),at(s,e*(kb-.1),.012),at(s+.1,e*(kb-.1),.012),at(s+.1,e*(kw+.1),.012),c,5);q(at(s-.5,e*(kw+.08),.012),at(s-.5,e*(kw+.18),.012),at(s+.6,e*(kw+.18),.012),at(s+.6,e*(kw+.08),.012),c,5)}}
   const a0=at(s,e*kb,0),a1=at(b,e*kb2,0),t0=at(s,e*kb,K),t1=at(b,e*kb2,K);
   ql(t0,t1,a1,a0,[.3,.3,.31],5,[0,s*.4,.2,b*.4],e>0?unit(sub(at(s,0),at(s,1))):unit(sub(at(s,1),at(s,0))));
   const w0=at(s,e*(kb+sw),K),w1=at(b,e*(kb2+sw2),K),m0=at(s,e*(kb+sw*.5),K),m1=at(b,e*(kb2+sw2*.5),K);
   if(PASS){q(t0,m0,m1,t1,null,18,[e*kb,s,e*(kb+sw*.5),b],[t0,m0,m1,t1].map(p=>shade(p,up)));
    q(m0,w0,w1,m1,null,18,[e*(kb+sw*.5),s,e*(kb+sw),b],[m0,w0,w1,m1].map(p=>shade(p,up)))}
  }
  // cat's eyes on the centre line outside the crossings
  if(s%12===0&&!cross&&!deck&&s>=41)for(const x of [-.11,.11]){const a=at(s,x,.015);q(a,add(a,[.075,0,0]),add(a,[.075,.08,.023]),add(a,[0,.08,.023]),[1,.72,.17],7)}
  streetLamps(s,z,kw,cross)
 }
 LEAF=0
}
function streetLamps(s,z,kw,cross){
 const steel=[.3,.32,.35],iron=[.07,.075,.08],wood=[.2,.15,.11];
 if(s<41||s>DOOR+180)return;                 // (continuity-joins) on the Long Pier's causeway the globe standards are the pier's own (../shared/longpier.js)
 if(z===0&&s%36===0&&!cross)for(const e of [-1,1]){
  // downtown: fluted iron standard, scroll arm, twin acorn globes
  const x=e*(kerbE(s,e)+.55),h=6.9,ox=x-1.5*e-e*(kerbE(s,e)-kw)*.35;
  lpost(at(s,x,.16),at(s,x,1.1),.2,iron,8,.13);lpost(at(s,x,1.1),at(s,x,h),.1,iron,7,.07);
  lpost(at(s,x,h),at(s,ox,h+.3),.04,iron,5);lpost(at(s,x,h-.9),at(s,ox,h+.25),.025,iron,4);
  for(const dx of [0,.55]){const lx=ox+dx*e*-1+ (dx?e*1.1:0);
   post(at(s,lx,h-.18),at(s,lx,h+.34),.15,[1.3,1.1,.8],6,.2,7);post(at(s,lx,h+.34),at(s,lx,h+.52),.22,iron,6,.03)}
  light(at(s,ox,h+.1),[1,.8,.52],2.1,{st:1,i:1.5,reach:9});
  // banner on every other standard
  if(s%72===0&&!(s>-40&&s<24&&e>0))board(s-.03,x+e*.55,3.4,.75,2.1,SG.banner,{k:6,back:1,c:[1.2,1.2,1.2]})
 }
 if(z===1&&s%36===0&&(s>1370&&s<1975||s>3080&&s<3540))for(const e of [-1,1]){   // the old quarter, and Canal Street (Broadway has Libra's own)
  // old quarter: short cast lantern posts
  const x=e*(kw+.5),h=4.4;
  lpost(at(s,x,.16),at(s,x,.9),.16,iron,6,.09);lpost(at(s,x,.9),at(s,x,h),.065,iron,6,.05);
  post(at(s,x,h),at(s,x,h+.5),.14,[1.25,.95,.6],6,.2,7);post(at(s,x,h+.5),at(s,x,h+.72),.24,iron,6,.02);
  lpost(at(s,x-.35,h-.4),at(s,x+.35,h-.4),.02,iron,4);
  light(at(s,x,h+.25),[1,.64,.3],1.7,{st:1,i:1.25,reach:7})
 }
 if(z===3&&s%36===0)for(const e of [-1,1]){
  const x=e*(kw+.25),h=6.4;
  post(at(s,x,h),at(s,x-e*.9,h+.1),.11,[1.1,1.25,1.4],5,.11,7);
  light(at(s,x-e*.9,h),[.72,.86,1],1.9,{st:1,i:1.3,reach:8})
 }
 if(z===2&&s>=960&&s<984&&s%24===0)for(const e of [-1,1]){
  // fixtures under the freeway deck
  const zc=fwyDeck(s)-.25;
  q(at(s-.5,e*3-.2,zc),at(s+.5,e*3-.2,zc),at(s+.5,e*3+.2,zc),at(s-.5,e*3+.2,zc),[1.5,.95,.45],7);
  light(at(s,e*3,zc-.2),[1,.58,.22],1.5,{st:1,i:1.2,reach:9})
 }
 if(z===4&&s%72===0&&s<DOOR+130){
  // warehouse streets: timber poles, cobra heads, wires sagging from pole to pole
  const x=kerbE(s,1)+.5,h=9.2,ox=x-2.4;
  lpost(at(s,x,0),at(s,x,h+1.4),.15,wood,6,.1);
  lpost(at(s,x,h),at(s,ox,h+.35),.045,steel,5);
  q(at(s-.35,ox-.2,h+.28),at(s+.35,ox-.2,h+.28),at(s+.35,ox+.25,h+.28),at(s-.35,ox+.25,h+.28),[1.6,1.,.42],7);
  post(at(s,ox,h+.3),at(s,ox,h+.44),.3,steel,6,.2);
  lpost(at(s,x-.9,h+1.1),at(s,x+.9,h+1.1),.05,wood,4);
  light(at(s,ox,h+.2),[1,.55,.18],2.6,{st:1,i:1.9,reach:12})
 }
 if(z===4&&s%72===0&&s<DOOR+60&&PASS){
  const x=kerbE(s,1)+.5,X2=kerbE(s+72,1)+.5,h=10.3;
  for(const dx of [-.8,0,.8])for(let i=0;i<6;i++){const a=i/6,c=(i+1)/6,sag=t=>-1.5*4*t*(1-t);
   setS(s+a*72);const A=at(s+a*72,mix(x,X2,a)+dx,h+sag(a));setS(s+c*72-.01);const B=at(s+c*72,mix(x,X2,c)+dx,h+sag(c));setS(s+a*72);post(A,B,.018,[.03,.03,.035],3)}
  setS(s)
 }
}
// Steel bridge sides: railing, walkway, the truss lives in landmarks.js
function bridgeSide(s,e){
 const kw=kerb(s),b=s+2,kw2=kerb(b),oxide=[.16,.2,.19],dark=[.07,.08,.085];
 const P=[at(s,e*kw,.2),at(s,e*(kw+1.7),.2),at(b,e*(kw2+1.7),.2),at(b,e*kw2,.2)];
 if(PASS)q(P[0],P[1],P[2],P[3],null,18,[e*kw,s,e*(kw+1.7),b],P.map(p=>mul(shade(p,up),.8)));
 ql(at(s,e*kw,.2),at(b,e*kw2,.2),at(b,e*kw2,0),at(s,e*kw,0),[.25,.25,.26],5,[0,s*.4,.2,b*.4],e>0?unit(sub(at(s,0),at(s,1))):unit(sub(at(s,1),at(s,0))));
 const x=e*(kw+1.7);
 if(s%4===0){lpost(at(s,x,.2),at(s,x,1.35),.045,oxide,4);
  for(const z of [1.35,.95,.55])lpost(at(s,x,z),at(s+4,e*(kerb(s+4)+1.7),z),z>1?.05:.028,oxide,4)}
 // deck edge girder
 ql(at(s,x,.2),at(b,e*(kw2+1.7),.2),at(b,e*(kw2+1.7),-1.9),at(s,x,-1.9),[.13,.16,.155],8,[0,0,1,1],e>0?unit(sub(at(s,1),at(s,0))):unit(sub(at(s,0),at(s,1))));
 if(e>0)q(at(s,-kw-1.7,-1.9),at(b,-kw2-1.7,-1.9),at(b,kw2+1.7,-1.9),at(s,kw+1.7,-1.9),[.02,.022,.025])
}
const fwyDeck=s=>9.2+0*s;
// ---------- assembling ----------
let steamVao=null,steamN=0;
function buildRoad(){
 for(let lo=roadStart;lo<roadEnd;lo+=CHUNK)chunks.push(newChunk(lo,lo+CHUNK));
 const far=[];FAR=(a,b)=>{const c=newChunk(a,b);c.far=1;far.push(c);return c};
 for(PASS=0;PASS<2;PASS++){
  seed=1906;far.length=0;occ.length=0;props.length=0;steam.length=0;folk.length=0;castAt=0;LEAF=0;
  street();cityBlocks();passersBy()
 }
 for(const c of [...chunks,...far]){
  for(const n of ['g','o']){
   const a=c[n];c[n]=null;if(!a.length)continue;
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(new Float32Array(a));
   attr(0,3,gl.FLOAT,40,0);attr(1,2,gl.FLOAT,40,12);attr(2,4,gl.FLOAT,40,20);attr(3,1,gl.FLOAT,40,36);
   c[n]={vao,n:a.length/10}
  }
  if(c.far)chunks.push(c)
 }
 gl.bindVertexArray(null);
 for(const o of occ){o.lo=min(...o.s)-8;o.hi=max(...o.s)+8}
 // (w3-city) Keep Up's city round the road, its own (../aries/acity.js), less what this road has of its own (CITYMASK)
 ACITY.AC.keep=CITYMASK.keep;ACITY.AC.cross=(x,y)=>{const [d,s]=CITYMASK.near(x,y,12);return d<kerb(s)-.5};const info=ACITY.build();if(typeof testing!=='undefined'&&testing)console.log('acity',JSON.stringify(info))
}
// What of Keep Up's city this road leaves out: its own carriageway everywhere; where it has houses of its own (Ramp Street, the drawbridge's
// street, Warehouse Row) the strip they stand on; Kessler Street past Keep Up's 8736 (Gemini's street: Siberia, the sheds); the canal
// (Gemini's, ../gemini/landmarks.js canal: 40 m of water across Canal Street, which keeps its carriageway as the deck of Gemini's bridge);
// Keep Up's shed pier where the Long Pier stands and the end of the low town at its foot (as in ../aries/world.js).
const CITYMASK=(()=>{
 const O=ACITY.kAt(8745),FW=[sin(ACITY.kHeading(8745)),cos(ACITY.kHeading(8745))],RT=[FW[1],-FW[0]];
 const lap=(x,y)=>{const dx=x-O[0],dy=y-O[1];return [dx*RT[0]+dy*RT[1],dx*FW[0]+dy*FW[1]-272]};
 const C=16,G=new Map();
 for(let s=roadStart;s<roadEnd;s+=2){const p=at(s),k=floor(p[0]/C)*8192+floor(p[1]/C);(G.get(k)||G.set(k,[]).get(k)).push(s)}
 const near=(x,y,R)=>{let d=1e9,b=0;const n=Math.ceil(R/C),i=floor(x/C),j=floor(y/C);for(let a=-n;a<=n;a++)for(let c=-n;c<=n;c++){const l=G.get((i+a)*8192+j+c);if(l)for(const s of l){const p=at(s),e=hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=s}}}return [d,b]};
 const own=s=>s>800&&s<930||s>1000&&s<1325||s>1360&&s<2270||s>3540;   // stretches with houses of this road's own (not under Keep Up's ramp, nor on Vallejo)
 const boxes=[[-100,-48,4690,4886],[-140,-4,4880,4950]];   // as Aries has them (../aries/world.js): there is no quay off the pier any more
 const keep=(x,y)=>{
  if(NSD_SHORE.cut(x,y))return false;   // night-streets (../aries/nightdress.js): the bluff's first face where the shore road's pieces stand
  for(const [x0,x1,y0,y1] of boxes)if(x>x0&&x<x1&&y>y0&&y<y1)return false;
  const [u,v]=lap(x,y);
  if(u>-175&&u<175&&v>-281&&v<430)return false;
  if(u>-336&&u<-284&&v>-400&&v<-96&&abs(v+272)>7)return false;
  const [d,s]=near(x,y,48);return !(d<kerb(s)-.25||own(s)&&d<kerb(s)+26)};
 return {keep,lap,near}})();
let FAR=null;
// A light is hidden when a building stands between it and the camera.
function hidden(p){
 const ex=eye[0],ey=eye[1],ez=eye[2],dx=p[0]-ex,dy=p[1]-ey,dz=p[2]-ez;
 for(const o of nearOcc){
  let t0=0,t1=.97,ok=true;
  for(let i=0;i<4&&ok;i++){
   const a=o.c[i],b=o.c[(i+1)&3],nx=b[1]-a[1],ny=a[0]-b[0];
   const den=nx*dx+ny*dy,num=nx*(a[0]-ex)+ny*(a[1]-ey);
   if(abs(den)<1e-9){if(num<0)ok=false}
   else{const t=num/den;if(den<0)t0=max(t0,t);else t1=min(t1,t);if(t0>t1)ok=false}
  }
  if(ok&&ez+dz*t0<o.top&&ez+dz*t1<o.top+ (dz>0?0:0))return true
 }
 return false
}
let nearOcc=[];
// The glow list the HUD draws: nearby lights that are in view, signals in their present colour, the guide's lamps.
function glowList(s,t){
 beacons.length=0;beacons.push(...veraLamps());nearOcc=occ.filter(o=>o.hi>s-120&&o.lo<s+260);
 for(const a of allBeacons){
  if(a.s<s-70||a.s>s+(a.mv===1||a.mv===2?230:150))continue;const p=a.mv?mv(MOVE[a.mv],a.p).slice(0,3):a.p;
  const dx=p[0]-eye[0],dy=p[1]-eye[1],dz=p[2]-eye[2];
  if(dx*fwd[0]+dy*fwd[1]+dz*fwd[2]<.5||hidden(p))continue;
  beacons.push({s,p,c:a.dyn?a.dyn(t):a.c,r:a.r})
 }
}
function signs(){
 texture('sig',paintSheets(),false);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);
 if(typeof scPaint==='function')texture('scn',scPaint(),false);   // siberia-city: the neon sheet (neon.js)
 // media/walls.jpg is a column of eight surfaces; copy each into a layer of its own so it can repeat
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures.walls,0);
 wallTex=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,wallTex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,512,512,8);
 for(let i=0;i<8;i++)gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,0,512*i,512,512);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(textures.walls);delete textures.walls;
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.activeTexture(gl.TEXTURE0);
 mirrorSetup()
}
let wallTex=null;
// The air: clear along the shore and up Ramp Street (the bridge and the city stand round it), thicker in the Old Quarter, fog at the canal and the docks
// w3-links (23 Dec): the weather. Aries, at 12:10, is wet under heavy cloud; Siberia's door at about 1:00 is dry under the moon. WX is 1 out of the
// pier shed (Aries' wet road and Aries' sky), the cloud breaking over the Old Quarter, the roads dry and the sky clear by Warehouse Row.
const WX=s=>1-sm(1300,3950,s);
const fogOf=s=>{
 const d=sm(3400,3640,s),e=sm(3880,4200,s),f=sm(4200,4400,s);
 return {far:mix(mix(420,300,sm(2200,2400,s)),mix(190,130,f*.6+e*.4),max(d*.5,e)),c:lerp(lerp([.078,.097,.16],[.1,.095,.105],d),[.135,.108,.088],e)}
};
let fogNow=fogOf(0);
const drawGuide=()=>{if(RT.opponents[0]&&r.o[0])RT.opponents[0].lane=mix(2.1,6.55,sm(DOOR-16,DOOR+6,r.o[0].s))};
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 clockNow=t;eyeRoad=s;fogNow=fogOf(s);RT.fog=fogNow.far;nightSky(s);
 // Aria draws in to the kerb as she reaches the club
 drawGuide();
 moveNow();
 const ahead=min(430,fogNow.far+150),behind=viewBack,vis=chunks.filter(c=>c.far?s>=c.lo&&s<=c.hi:c.lo+CHUNK>=s-behind&&c.lo<s+ahead);
 const run=(list,n)=>{for(const c of list)if(c[n]){gl.bindVertexArray(c[n].vao);gl.drawArrays(gl.TRIANGLES,0,c[n].n)}};
 const ready_=refl=>{const u=use(envPr,['road','forest','sig']);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,wallTex);gl.uniform1i(u.walls,3);
  [mirrorA,mirrorB].forEach((m,i)=>{gl.activeTexture(gl.TEXTURE4+i);gl.bindTexture(gl.TEXTURE_2D,refl?textures.road:m.t)});gl.uniform1i(u.mirA,4);gl.uniform1i(u.mirB,5);gl.activeTexture(gl.TEXTURE0);
  gl.uniform4f(u.car,x,s,yaw,1);gl.uniform4f(u.bike,0,-1e4,0,0);gl.uniform1f(u.brake,brake);gl.uniform2f(u.res,scene.width,scene.height);gl.uniformMatrix4fv(u['mv[0]'],false,moveBuf);gl.uniform1fv(u['sph[0]'],lifeOf(r).sig);
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,textures.scn);gl.uniform1i(u.scn,6);gl.activeTexture(gl.TEXTURE0);if(typeof SC_ROWBUF==='object'){gl.uniform1f(u.rg,SC_GLOSS);gl.uniform4fv(u['scRow[0]'],SC_ROWBUF)}   // siberia-city (neon.js)
  gl.uniform1f(u.bell,lifeOf(r).bell);gl.uniform1f(u.wx,WX(eyeRoad));gl.uniform1f(u.time,clockNow);gl.uniform1f(u.far,fogNow.far);gl.uniform3fv(u.fogc,fogNow.c);gl.uniform1f(u.refl,refl)};
 mirrorStreet(()=>{ready_(1);run(vis.filter(c=>!c.far&&c.lo<s+230&&c.lo+CHUNK>s-12),'o')});
 ACITY.draw(VP,eye,[0,max(380,fogNow.far*1.7),...fogNow.c],t,0,[scene.width,scene.height],mirrorA.t);   // Keep Up's city (buildRoad)
 if(typeof FARWORLD==='object')FARWORLD.page('altair-to-siberia',{skip:{bridge:1,bld:1},light:{preset:'night',hazeA:fogNow.c,hazeS:fogNow.c}});   // w3-farworld: the far world beyond Keep Up's city
 ready_(0);run(vis,'g');run(vis,'o');
 gl.bindVertexArray(null);
 drawFolk(s,t);drawSteam(s);glowList(s,t)
}
// ---------- the street in the wet road ----------
// mirror0: the street upside down, small. mirrorA: the same smeared a little along the fall of the light. mirrorB: smeared a lot.
let mirror0,mirrorA,mirrorB;
const smearPr=program(full,`in vec2 uv;uniform sampler2D src;uniform vec2 st;out vec4 frag;
void main(){vec3 c=vec3(0.);float n=0.;for(int i=-7;i<=7;i++){float y=float(i)/7.,k=exp(-y*y*2.6);for(int j=-1;j<=1;j++){float q=k*(j==0?1.:.5);c+=q*min(texture(src,uv+vec2(float(j)*st.x,y*st.y)).rgb,1.6);n+=q;}}frag=vec4(c/n,1.);}`);
function mirrorSetup(){
 const make=(w,h,deep)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
  for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  if(deep){const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {t,f,w,h}};
 mirror0=make(480,270,1);mirrorA=make(320,180);mirrorB=make(160,90);gl.bindTexture(gl.TEXTURE_2D,null)
}
function mirrorStreet(draw){
 const home_=gl.getParameter(gl.FRAMEBUFFER_BINDING),on=m=>{gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.w,m.h)},c=fogNow.c;
 on(mirror0);gl.clearColor(c[0]*.3,c[1]*.3,c[2]*.3,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw();
 gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);
 for(const [a,b,x,y] of [[mirror0,mirrorA,.0025,.03],[mirrorA,mirrorB,.006,.16]]){on(b);const u=use(smearPr);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.uniform1i(u.src,0);gl.uniform2f(u.st,x,y);gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,home_);gl.viewport(0,0,scene.width,scene.height)
}
let clockNow=0,viewBack=90;
// Sky: the painted cloud sheet above, the glow of the city along the horizon.
const skyFold=program(full,`in vec2 uv;uniform sampler2D bay;uniform vec3 f,r,t,fogc;uniform float wx;out vec4 frag;
// w3-links: Aries' sky (../aries/world.js SKYFN, the same function), the heavy cloud the race ended under, the moon dimmed behind it
vec3 night(vec3 d,sampler2D bay,float lod){
 float z=max(d.z,0.),az=atan(d.x,d.y)/6.28318+.53;
 float u=abs(fract(az)*2.-1.)*.8+.02;
 vec3 c=textureLod(bay,vec2(u,max(.015,.275-.36*z)),lod).rgb;
 c=mix(c*c*1.15,c*.5,.45);
 float city=.35+.65*clamp(-d.x*.8+.35,0.,1.);
 vec3 low=vec3(.050,.062,.112)+vec3(.200,.112,.060)*city;
 c=mix(c*1.05,low,exp(-z*(5.2)));
 float m=dot(d,vec3(.760,.556,.337)),cl=clamp(1.25-c.b*2.4,.35,1.);
 return c+vec3(.80,.86,1.)*(smoothstep(.99987,.99994,m)*1.25+pow(max(m,0.),2600.)*.40+pow(max(m,0.),220.)*.16+pow(max(m,0.),24.)*.05)*cl;
}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float x=fract(.3+atan(d.x,d.y)/6.28318);
 vec3 c=textureLod(bay,vec2(x*.9+.05,clamp(.33-d.z*.52,.01,.33)),1.).rgb*vec3(.62,.6,.7);
 float low=1.-smoothstep(.02,.5,d.z);
 c=mix(c,fogc*1.25+vec3(.03,.014,.0),low*low);
 // the cloud breaks from the west first (a ragged edge in the cloud's own brightness), then goes
 vec3 a=night(d,bay,1.);float n=dot(a,vec3(.3,.5,.2)),br=smoothstep(.15,.85,wx+(n-.1)*1.5*(1.-abs(wx*2.-1.)));
 frag=vec4(mix(c,a,br),1.);}`);
function nightSky(s){
 gl.disable(gl.DEPTH_TEST);let u=use(skyFold,['bay']);
 gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform3fv(u.fogc,fogNow.c);gl.uniform1f(u.wx,WX(s));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
}
// ---------- parked cars and people ----------
// Everything that stands still is handed to the kit's own vehicle drawing: articulated cars from wt-game/cars, the town car and
// the pavement figures from media/cars.bin, and the two race meshes with their riders left out.
// kind: a name in the kit's CARMESH. yaw 0 faces along the road.
function parked(kind,s,x,yaw,paint,o={}){
 if(PASS!==1)return;
 const m=mm(tr(at(s,x,o.z||0)),mm(rz(-heading(s)-yaw),o.lean?ry(o.lean):I));
 props.push({kind,s,m,paint});
}
// the kit draws these with its own vehicles
function parkedInView(){
 const list=[],s=eyeRoad,far=min(270,fogNow.far+40);
 for(const p of props){
  if(p.s<s-70||p.s>s+far)continue;const m=CARMESH[p.kind];if(!m)continue;
  const to=[p.m[12]-eye[0],p.m[13]-eye[1],p.m[14]-eye[2]],fx=dot(to,fwd),sx=abs(dot(to,right));if(fx<-4||sx>fx*16/9/focus+6)continue;
  if(hypot(...to)>60&&hidden([p.m[12],p.m[13],p.m[14]+1]))continue;
  list.push({m,k:p.kind==='996'?'bike':'car',s:0,M:p.m,paint:p.kind==='taxi'||p.kind==='v10'?null:p.paint,brake:0,lean:0,steer:0,d:hypot(...to),vis:1,hide:p.kind==='996'?NOBODY:null})
 }
 for(const c of ACITY.carsNear(eye,150,24)){const to=sub(c.p,eye);if(dot(to,fwd)<-4||!CARMESH[c.mesh])continue;list.push({m:CARMESH[c.mesh],k:'car',s:0,M:c.M,paint:c.paint||[.3,.3,.32],brake:0,lean:0,steer:0,d:hypot(...to),vis:1})}   // Keep Up's
 const v=veraSeen(clockNow);if(v)list.push(v);return list
}
const NOBODY=Array.from({length:40},(_,i)=>32+i);let eyeRoad=0;
// ---------- steam ----------
const steamPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;uniform mat4 vp;uniform vec3 rt;uniform float time;out vec2 v;out float seed;
void main(){float t=fract(time*.11*(.7+.6*fract(b.z*7.3))+b.z),r=b.z*0.+(.5+2.4*t);
 vec3 p=a+vec3(.5*sin(time*.4+b.z*40.)*t,.3*t,t*5.5)+rt*b.x*r+vec3(0.,0.,1.)*b.y*r*1.2;
 v=vec2(b.x,b.y);seed=b.z+t*.0;gl_Position=vp*vec4(p,1.);v=vec2(b.x,b.y);seed=t;}`,`
in vec2 v;in float seed;uniform sampler2D road;uniform vec3 tintc;uniform float time;out vec4 frag;
void main(){float h=dot(v,v);if(h>1.)discard;float n=texture(road,v*.21+vec2(seed*.3,time*.03)).r;
 float a=(1.-h)*(1.-h)*smoothstep(0.,.15,seed)*(1.-seed)*(.35+.9*n)*.62;frag=vec4(tintc,a);}`);
function steamAt(s,x,c=[.55,.5,.45]){if(PASS===1){const p=at(s,x,.05);for(let i=0;i<9;i++)steam.push({p,ph:rnd(),c,s})}}
function drawSteam(s){
 if(!steam.length)return;
 if(!steamVao){
  const a=[];for(const o of steam)for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])a.push(...o.p,x,y,o.ph);
  steamVao=gl.createVertexArray();gl.bindVertexArray(steamVao);buff(new Float32Array(a));attr(0,3,gl.FLOAT,24,0);attr(1,3,gl.FLOAT,24,12);steamN=a.length/6
 }
 const u=use(steamPr,['road']);gl.uniform3fv(u.rt,right);gl.uniform1f(u.time,clockNow);
 gl.uniform3f(u.tintc,fogNow.c[0]*2.6+.2,fogNow.c[1]*2.6+.19,fogNow.c[2]*2.6+.18);
 gl.bindVertexArray(steamVao);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.drawArrays(gl.TRIANGLES,0,steamN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}

// Coming from one scene and going on to the next, the title and result cards are skipped: the credit for the drivers' heads and hair goes in the black bar under the arrival.
queueMicrotask(()=>{const card=parkCard;parkCard=S=>{card(S);const e=S.end;if(e>PARK.go+2.5)return;ctx.save();ctx.globalAlpha=sm(1.1,1.6,e)*(1-sm(PARK.fade,PARK.fade+.6,e));credit();ctx.restore()}});
