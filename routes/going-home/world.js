// GOING HOME: 3:15 AM, Saturday 14 October 2006. Kessler Street, under Siberia, over the bridge and up the pass, and back the way Keep Up left at eleven:
// past Summit Gas, in at the Academy gates, up the lane and through the Lodge Gate into the student car park, where he reverses the Porsche into its bay.
// The school page goes on from that bay (../../opening, step service-entrance), with Theo waiting beside it. This is the city road; the bay road leaves by
// the Front Gates (../../docs/CAMPUS.md).
// Everything that belongs to this road is in this file, landmarks.js and school.js (the Academy, from Keep Up's own). The race code is racekit.
const ROUTE={id:'home',title:'GOING HOME',place:'Kessler Street',when:'S A T U R D A Y    3 : 1 5   A M',length:5882,mode:'timetrial',music:.85,people:true,limit:143,warn:20,flyby:7,
 half:s=>roadLimit(s),startX:5.6,kerb:{mesh:'aria'},   // he pulls out from the kerb across from Siberia, Aria's car parked ahead of his (../kessler-street.js); kerb.mesh has pack.py put her car's model in
 checkpoints:[1090,2480,3050,4146,5480],tunnels:[[2480,2760],[2850,3050]],fog:130,
 sections:[[520,'Bridge Approach'],[1090,'Ascension Bridge'],[2170,'Headland Road'],[2480,'Blackwood Tunnels'],[3050,'Blackwood Pass'],[5480,'Redwood Academy']],
 traffic:{density:.2,lanes:[[-2.4,-1],[2.4,1]],speed:[17,22],from:300,to:5300,kinds:['saloon','offroad','taxi']},
 rider:true,escort:{name:'Theo',kind:'bike'},   // Theo rides off first (THEO below): the packer brings his rider
 failText:'ROOM CHECK. YOU WERE NOT IN IT.',winText:'In bed by half past',sky:'night'
};
const finish=ROUTE.length,track=[],roadStart=-160,trackEnd=6020,seaZ=-5;   // the flag in the Lodge Gate (M.lodge + 2: the car is through the piers); the road runs on into the car park
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
// Fixed lattice noise. Nothing here uses the shared random stream.
const hsh=(i,j)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// Section marks, metres along the road
// gate: the Academy gates (Keep Up's s 392); lodge: the Lodge Gate, campus (0, -57), 400 m on up the lane (Keep Up's start line is 8 m short of it)
const M={ramp:520,deck:1090,towerA:1250,towerB:2010,land:2170,toll:2226,tun1:[2480,2760],tun2:[2850,3050],pass:3050,gate:5480,lodge:5880};
const inTunnel=s=>s>=M.tun1[0]&&s<M.tun1[1]||s>=M.tun2[0]&&s<M.tun2[1];
// Bends: [start, end, change of heading]. Positive turns right.
const turns=[[110,250,.2],[290,430,-.2],[600,930,-1.5708],
 [2200,2430,.8],[2520,2740,-.55],[2860,3040,.5],
 [3090,3230,-.62],[3250,3410,.78],[3470,3572,2.72],[3640,3780,-.52],[3810,3950,.46],[4040,4146,-2.84],
 [4220,4360,.56],[4385,4520,-.62],[4640,4742,2.62],[4820,4980,-.72],[5020,5200,.52],[5230,5400,-.46],
 [5522,5662,.5934],[5682,5802,-.384]];   // the lane: Keep Up's first two bends the other way round (22 and -34 degrees), then straight into the car park
const hairpins=[[3470,3572,1],[4040,4146,-1],[4640,4742,1]];
const table=T=>s=>{for(let i=1;i<T.length;i++)if(s<=T[i][0]){let [a,p]=T[i-1],[b,q]=T[i];return s<=a?p:mix(p,q,sm(a,b,s))}return T[T.length-1][1]};
const hd=[],hz=[];
{const bend=t=>{t=clamp(t);const f=.28;return t<f?t*t/(2*f*(1-f)):t<1-f?(t-f/2)/(1-f):1-(1-t)*(1-t)/(2*f*(1-f))};
 const pts=[[-400,0],[520,0],[1090,38],[1630,50],[2170,42],[2480,53],[3050,71],[3500,108],[3950,145],[4110,144.5],[4700,206],[5200,246],[5480,258],[5812,264],[6300,264]];   // the lane climbs as Keep Up's falls, level for the last 70 m and the car park
 const raw=s=>{for(let i=1;i<pts.length;i++)if(s<=pts[i][0]){let [a,p]=pts[i-1],[b,q]=pts[i];return mix(p,q,clamp((s-a)/(b-a)))}return pts[pts.length-1][1]};
 for(let j=roadStart-4;j<=trackEnd+4;j++){
  let h=0;for(let [a,b,y] of turns)h+=y*bend((j-a)/(b-a));hd.push(h);
  let z=0,w=0;for(let d=-60;d<=60;d+=4){let k=1-abs(d)/64;z+=raw(j+d)*k;w+=k}hz.push(z/w)
 }}
const tab=(T,s)=>{let u=clamp(s-roadStart+4,0,T.length-1.001),i=floor(u);return mix(T[i],T[i+1],u-i)};
const heading=s=>tab(hd,s),height=s=>tab(hz,s);
// Slope of the road, rise over run. The car feels it (uphill() below).
const grade=s=>(height(s+1)-height(s-1))*.5;
{let tx=0,ty=roadStart;for(let j=roadStart;j<=trackEnd;j++){track.push([tx,ty,height(j)]);let h=heading(j+.5);tx+=sin(h);ty+=cos(h)}
 let o=track[-roadStart].slice();for(let p of track){p[0]-=o[0];p[1]-=o[1]}}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan(grade(s)))));
// How far the car's centre may go, and where the paved surface ends: street, approach, four-lane deck, two-lane pass, drive, lane.
const roadLimit=table([[-400,6],[500,6],[590,4.1],[980,4.1],[1085,7.4],[2180,7.4],[2330,4.61],[5881,4.61],[5884,14],[6300,14]]);
const roadWide=table([[-400,7.4],[500,7.4],[590,5.35],[980,5.35],[1085,8.65],[2180,8.65],[2330,6.2],[5852,6.2],[5870,11.2],[6300,11.2]]);   // the lane widens to the Lodge Gate apron, as Keep Up's does
// The campus (../../docs/CAMPUS.md: x east, y north, z up, metres from the armillary sphere in the quad) on this road: the Lodge Gate (0, -57) at M.lodge,
// campus north along the road. From 78 m short of the gate the road is straight, so there campus (X, Y) is road (s = M.lodge + 57 + Y, x = X).
const CAMPUS=(()=>{const o=at(M.lodge),h=heading(M.lodge);return {o,h,f:[sin(h),cos(h)],r:[cos(h),-sin(h)]}})();
const campusAt=(X,Y,Z=0)=>{const {o,f,r}=CAMPUS,a=Y+57;return [o[0]+f[0]*a+r[0]*X,o[1]+f[1]*a+r[1]*X,o[2]+Z]};
const toCampus=(x,y)=>{const {o,f,r}=CAMPUS,dx=x-o[0],dy=y-o[1];return [dx*r[0]+dy*r[1],dx*f[0]+dy*f[1]-57]};
const campus=campusAt(0,0);
// ---------- the mountain ----------
// A tilted plane fitted to the road, bent so that the road always lies on it, with the ridge over the tunnels and a shore on the bay side.
const spine=[];for(let s=M.land+6;s<=trackEnd;s+=6)spine.push([...at(s),s]);
const plane=(()=>{let n=0,c=[0,0,0],xx=0,xy=0,yy=0,xz=0,yz=0;for(const p of spine){if(p[3]<3050)continue;n++;for(let i=0;i<3;i++)c[i]+=p[i]}c=c.map(v=>v/n);
 for(const p of spine){if(p[3]<3050)continue;const [x,y,z]=sub(p.slice(0,3),c);xx+=x*x;xy+=x*y;yy+=y*y;xz+=x*z;yz+=y*z}
 const D=xx*yy-xy*xy,a=(xz*yy-yz*xy)/D,b=(yz*xx-xz*xy)/D;return (x,y)=>c[2]+a*(x-c[0])+b*(y-c[1])})();
const shoreX=y=>-1398+560*sm(1000,1900,y)-260*sm(760,300,y)+46*(vn(y*.011,3)-.5);
// Nearest point of the road: [distance, s, side]
function nearRoad(x,y){let b=1e9,k=0;for(let i=0;i<spine.length;i++){const p=spine[i],d=(p[0]-x)**2+(p[1]-y)**2;if(d<b)b=d,k=i}
 const p=spine[k],s0=p[3],h=heading(s0),dx=x-p[0],dy=y-p[1],along=dx*sin(h)+dy*cos(h),s=clamp(s0+clamp(along,-4,4),M.land,trackEnd),c=at(s),e=dx*cos(h)-dy*sin(h);
 return [hypot(x-c[0],y-c[1]),s,e<0?-1:1]}
const cutReach=x=>4+clamp((abs(x)-8)*2.6,0,62);
// The ridge the two bores go through: metres above the road, with a V-shaped cutting at every portal and a ravine between them
function ridge(s,x){const a=abs(x),[A,B]=M.tun1,[C,D]=M.tun2;let d=max(min(s-A,B-s),min(s-C,D-s))+cutReach(x);
 if(d<=0)return 0;
 let n=(vn(s*.045+7,x*.045)-.5)*20+(vn(s*.16,x*.16+3)-.5)*6,crag=(vn(s*.43+1,x*.43)-.5)*3.4;
 return max(0,(10*(1-exp(-d/3.5))+50*sin(min(d,105)/105*PI/2))*(1-.8*sm(110,230,a))+n*sm(5,28,d)+crag*sm(1,6,d)*sm(8.5,11,a+max(0,d-9)))}
function ground(x,y,rough=1){
 const [d,s,e]=nearRoad(x,y);let r=0,w=0;
 for(let i=0;i<spine.length;i+=2){const p=spine[i],q=1/((p[0]-x)**2+(p[1]-y)**2+30)**1.6;if(p.r===undefined)p.r=p[2]-plane(p[0],p[1]);r+=p.r*q;w+=q}
 const c=at(s),zr=c[2],W=roadWide(s),base=plane(x,y);
 let h=base+r/w,up=h-zr,n=(vn(x*.012,y*.012)-.5)*34*sm(40,190,d)+(vn(x*.045+9,y*.045)-.5)*9*sm(12,50,d)+(vn(x*.19,y*.19+4)-.5)*2.6*sm(W+1,W+9,d)*rough;
 // beside the road the natural slope is cut into a bank on the high side and drops off on the low side
 const cut=up>0?2.6*sm(W+.8,W+4.5,d)*clamp(up*.8):-2.4*sm(W+1.6,W+7,d)*clamp(-up*.8);
 h=mix(zr-.06,h+cut+n,sm(W+.4,W+14,d));
 const R=s>M.tun1[0]-70&&s<M.tun2[1]+70?ridge(s,e*d):0;if(R>0)h=max(h,zr-1.2+R);
 // the outer slope falls clear of the sight line at the open views
 if(s<5100&&(e>0||d>60)&&d>W+3)for(const [p,hi,lo,sl] of openViews()){if(!sl)break;const dx=x-p[0],dy=y-p[1],q=hypot(dx,dy),a=atan2(dx,dy);if(q<1400&&a<hi+1&&a>lo-1)h=mix(h,min(h,p[2]-3-.125*q+q*1.1*max(0,a-hi,lo-a)),sm(W+3,W+12,d)*sm(1400,1000,q))}
 // the Academy (school.js): a little under the lawns either side of the lane, laid as Keep Up lays them; level under the campus and its forest floor;
 // and Summit Gas's yard cut into the slope
 {const sK=M.lodge-8-s,lz=zr+1.4*sm(20,70,d)+(vn(sK*.03-e*7,d*.05)-.5)*1.6*sm(14,40,d)-.4;h=mix(h,lz,sm(M.lodge-444,M.lodge-428,s)*sm(112,88,d)*sm(W-1,W+4,d));
  const c=toCampus(x,y),out=hypot(max(0,abs(c[0])-64),max(0,-62-c[1],c[1]-64));h=mix(h,CAMPUS.o[2]-.3,sm(44,0,out));
  if(gasSide(s,e))h=mix(h,min(h,min(zr,height(M.lodge-553))-1.2),sm(56,46,d))}
 const sh=shoreX(y)-x,near=sm(60,16,d);
 return max(seaZ-7,min(h,mix(seaZ+1+sh*.62+(vn(x*.05,y*.05)-.5)*12,h,max(near*sm(-14,-2,sh),sm(90,220,sh)))))
}
const skyline=[330,1180];// middle of downtown Port Aurelia, seen from the street, the approach and the pass
// ---------- surfaces ----------
const NL=12,N1=v=>Number(v).toFixed(3);
const noiseGL=`float h1(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.7);}
float sq(float a){return a*a;}`;
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co;flat out int k;
void main(){w=a;v=b;co=c.rgb;k=int(c.a);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,co;flat in int k;
uniform sampler2D road,forest,bark,signs,hall;
uniform vec3 eye,hp,hdir,amb,fogc;uniform vec4 car,lp[${NL}];uniform vec3 lc[${NL}];uniform float brake,time;uniform vec4 fogd;
out vec4 frag;
${noiseGL}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
vec3 bricks(vec2 p,vec3 c){float f=max(fwidth(p.x),fwidth(p.y)),r=floor(p.y/.085);vec2 q=vec2(fract(p.x/.24+mod(r,2.)*.5),fract(p.y/.085));
 float m=max(step(.93,q.x),step(.86,q.y)),a=h1(vec2(floor(p.x/.24+mod(r,2.)*.5),r));
 return c*mix(1.,mix(.72+.5*a,1.55,m*.75),1.-smoothstep(.02,.07,f))*(.62+.62*texture(road,p*.11).r);}
void main(){
float d=length(w-eye);
vec3 col=co,V=(eye-w)/d,N=normalize(cross(dFdx(w),dFdy(w))+vec3(1e-7));if(dot(N,V)<0.)N=-N;
if(k==2||k==15)N=normalize(vec3(V.xy*.6,.7));
// lamps close by
vec3 LT=vec3(0.),SP=vec3(0.);
float grain=texture(road,(k==1?v:w.xy)*.79).r,grit=texture(road,(k==1?v:w.xy)*.134).r;
if(k<11||k==14||k>15){
 vec3 wet=normalize(vec3((grain-.5)*.05,(grit-.5)*.05,1.));
 for(int i=0;i<${NL};i++){vec3 D=lp[i].xyz-w;float r2=dot(D,D);if(lp[i].w<=0.||r2>3600.)continue;vec3 l=D/sqrt(r2);
  float a=lp[i].w/(r2+9.)*(1.-smoothstep(1500.,3600.,r2)),nl=dot(N,l);
  LT+=lc[i]*a*(k==2?.55+.3*nl:max(.06,nl*.9+.1));
  if(k==1||k==28){vec3 h=normalize(l+V);SP+=lc[i]*pow(max(0.,dot(h,wet)),150.)*lp[i].w*.028/(1.+r2*.002);}
 }
}
// the Porsche's own head lamps on everything beside the road
vec3 HD=w-hp;float hy=dot(HD,hdir),hr=length(HD-hdir*hy);
float HL=car.w*smoothstep(.6,7.,hy)*exp(-sq(hr/(1.3+.24*hy)))*(1.-smoothstep(34.,125.,hy))*1.45*(.35+.65*smoothstep(7.,1.,HD.z-.05*hy));
vec3 hc=vec3(1.,.9,.7);
float moon=.62+.3*N.z+.3*max(0.,dot(N,vec3(-.44,.35,.82)));
vec3 light=amb*moon+LT+hc*HL*(k==2||k==15?.9:max(.12,-dot(N,hdir)*.8+.25));
bool done=false;
if(k==1){
 float x=v.x,y=v.y,L=co.r,W=co.b;
 float u=grit,b=texture(road,vec2(x*.852,y*.064)).r;
 float st=1.-smoothstep(500.,560.,y),br=smoothstep(${N1(M.deck-8)},${N1(M.deck+6)},y)*(1.-smoothstep(${N1(M.land-6)},${N1(M.land+8)},y));
 float tn=step(${N1(M.tun1[0])},y)*step(y,${N1(M.tun1[1])})+step(${N1(M.tun2[0])},y)*step(y,${N1(M.tun2[1])});
 float dr=smoothstep(${N1(M.lodge-1.5)},${N1(M.lodge-.5)},y),ln=0.;   // dr: the car park beyond the Lodge Gate (school.js), no lines
 float wtr=max(.0,(u*.78+grain*.22-.53)*3.)*(1.-.85*tn);
 float rou=.40+.61*u+.22*grain+.18*b;
 vec2 D=vec2(x-car.x,y-car.y);
 float refl=(.31+wtr*.79)*(1.-.6*tn);
 vec3 alb=mix(vec3(.132,.158,.204),vec3(.18,.183,.19),tn);
 alb*=1.-.49*smoothstep(L+.1,W,abs(x))*(1.-st);
 float width=max(.012,fwidth(x)),ax=abs(x);
 float yel=(1.-smoothstep(.052-width*.4,.061+width,abs(ax-.123)))*(1.-dr);
 float line=(1.-smoothstep(.06-width*.4,.071+width,abs(ax-L-.15)))*(1.-st)*(1.-dr);
 float broken=br*step(mod(y,9.),3.)*(1.-smoothstep(.05,.08+width,abs(ax-3.75)));
 float wear=.45+.65*smoothstep(.3,.62,u*.6+b*.4);
 alb=mix(alb,vec3(.9,.60,.161),yel*.83*wear);
 alb=mix(alb,vec3(.61,.66,.68),max(line,broken)*wear);
 // street: gutter, patched trenches, iron covers, the level crossing; stop bars
 float gut=st*smoothstep(W-.5,W-.42,ax);alb*=1.-.35*gut;
 float patchy=st*step(.62,h1(vec2(floor((x+2.)/2.8),floor(y/17.))))*step(.12,h1(vec2(floor(y/17.),3.)));alb*=1.-.3*patchy;
 float seam=st*smoothstep(.1,.0,abs(x-3.1-.14*sin(y*.21)))*.5+(1.-st)*br*smoothstep(17.86,17.99,mod(y,18.))*.8;alb*=1.-.45*seam;
 vec2 mh=vec2(x-1.9,mod(y+9.,61.)-30.);float mr=length(mh);alb=mix(alb,vec3(.06,.065,.075)*(1.+.6*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.))),st*smoothstep(.47,.44,mr));
 float stop=step(abs(abs(y-262.)-11.5),.22)*step(0.,-x*sign(y-262.))+step(abs(abs(y-470.)-9.),.22)*step(0.,-x*sign(y-470.));alb=mix(alb,vec3(.6,.62,.64),stop*wear*step(ax,W-.4));
 float zeb=step(abs(abs(y-262.)-14.2),1.1)*step(.5,fract(x*.72));alb=mix(alb,vec3(.58,.6,.62),zeb*wear*step(ax,W-.3));
 float rx=y-352.-x*.16,rail=smoothstep(.05,.03,abs(abs(abs(rx)-2.1)-.72))*st;alb=mix(alb,vec3(.05,.052,.06),st*smoothstep(3.6,3.4,abs(rx))*.6);
 // old bridge deck joints, tunnel dust, leaves and needles on the pass, worn setts in the lane
 float pass=smoothstep(3070.,3110.,y)*(1.-dr),lv=texture(bark,vec2(x*.31,y*.21)).r*texture(road,v*.41).r;
 alb=mix(alb,vec3(.16,.085,.045),pass*smoothstep(.3,.42,lv)*smoothstep(L-2.2,W-.2,ax)*.8);
 vec2 sv=vec2(x/.17,y/.11);sv.x+=mod(floor(sv.y),2.)*.5;float sf=max(fwidth(sv.x),fwidth(sv.y));
 vec2 sf2=fract(sv);float joint=max(smoothstep(.86,.95,sf2.x),smoothstep(.82,.95,sf2.y))*(1.-smoothstep(.3,.9,sf));
 alb=mix(alb,vec3(.15,.145,.15)*(.65+.7*h1(floor(sv))*(1.-smoothstep(.3,.9,sf))),ln);alb*=1.-.6*joint*ln;
 alb=mix(alb,vec3(.1,.105,.115),dr*(1.-ln)*.5);
 float lanes=exp(-sq((abs(ax-L*.5)-.87)/.34))*.1*(1.-ln);
 vec3 a2=amb*1.18;
 col=alb*(rou-lanes)*(.73+.27*grain)*(a2+LT*1.7)+SP*refl*1.5;
 col+=tn*vec3(.83,.46,.17)*(.2+.2*exp(-sq((mod(y+6.,12.)-6.)*.36)))*(.5+refl);
 col+=vec3(.78,.86,1.)*rail*.2*(amb+LT);
 col+=vec3(.06,.08,.12)*refl*amb*(.4+br);
 {float c=cos(car.z),n=sin(car.z);D=vec2(c*D.x-n*D.y,n*D.x+c*D.y);}   // into the car's own frame: it turns right round in the car park
 col+=vec3(1.,.929,.736)*cone(D)*car.w*(.13+.31*u+.19*wtr)*(1.+.6*(yel+line)*wear);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*refl;
 col*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 done=true;
}else if(k==2){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==3){col=co*texture(bark,v).r*1.25;}
else if(k==5){col=co*(.47+.6*texture(road,v).r);}
else if(k==6){col=texture(signs,v).rgb*co*(.32*amb+LT*.8+hc*HL*1.5);done=true;}
else if(k==7){vec2 p=v-.5;float h=dot(p,p);col=co*(.45+exp(-h*8.)*.65);done=true;}
else if(k==8){col=co*(.69+.33*texture(road,v).r);}
else if(k==9){col=texture(signs,v).rgb*co;done=true;}
else if(k==10){vec4 q=texture(signs,v);if(q.a<.5)discard;col=q.rgb*co*(.32*amb+LT*.8+hc*HL*1.5);done=true;}   // paint on a wall: Siberia's stencil (landmarks.js siberiaFront)
else if(k==11){
 // far glazing: most rooms dark at this hour, a floor left on here and there
 vec2 u=fract(v),id=floor(v);float noise=h1(id),n2=fract(noise*17.3);
 float panes=step(.15,u.x)*step(u.x,.87)*step(.17,u.y)*step(u.y,.73);
 float level=step(.88,fract(sin(id.y*7.31+floor(v.x/14.)*3.7)*91.7));
 float on=max(step(.86,noise),level*step(.35,noise));
 vec3 lamp=mix(vec3(.96,.63,.27),vec3(.5,.68,.9),step(.6,n2))*(.45+.75*fract(noise*7.));
 float shimmer=1.-smoothstep(.2,1.,fwidth(v.x)+fwidth(v.y));
 col=co*(.5+.2*step(.75,u.y))*(.6-.3*N.x)+mix(vec3(.04,.032,.026)*(1.+2.2*smoothstep(3500.,4600.,fogd.w)),on*lamp*panes,shimmer);done=true;
}else if(k==12){
 // Bay water, with light columns that run toward the viewer from the city shore
 vec2 e=w.xy-eye.xy;float az=atan(e.y,e.x);
 float n=texture(road,w.xy*.032+vec2(.0,time*.002)).r,m=texture(road,vec2(w.y*.011,w.x*.074)).r,f=texture(road,vec2(w.y*.21,w.x*.9)).r;
 float cell=az*43.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.45,h);
 float brk=smoothstep(.42,.8,m*.55+f*.6+.16*sin(w.x*.35+n*9.));
 float ahead=smoothstep(-.1,.7,e.x/d)*smoothstep(-1300.,-420.,w.x);
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.8,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m+.08*sin(w.x*.28+w.y*1.22+n*4.1)*exp(-d/160.));
 col+=lampc*colm*brk*ahead*.6+vec3(.26,.15,.06)*ahead*(.3+.5*m)*smoothstep(-1000.,-330.,w.x);done=true;
}else if(k==14){
 // Mountain: faceted rock where it is steep, duff, moss and grass where it lies back.
 vec2 p=N.z>.82?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,s2=texture(bark,vec2(p.y,p.x)*.09).r,t3=texture(road,p*.23).r,t4=texture(road,p*.047).r,t5=texture(road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 vec3 duff=mix(vec3(.07,.085,.06),vec3(.14,.1,.068),smoothstep(.38,.6,a*.5+t3*.5))*(.45+.7*t3+.35*t5);
 col=mix(rock,duff,smoothstep(.56,.74,N.z+(a-.5)*.34))*co;
}else if(k==15){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==16){
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,s3=texture(road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*s3);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));done=true;
}else if(k==18){
 // The Academy asleep: the facade sheet with its windows gone dark unless the vertex colour says somebody is up
 vec3 q=texture(hall,v).rgb;float gl=smoothstep(.1,.42,q.r-q.b*1.35)*smoothstep(.3,.5,q.r);
 vec3 dark=mix(q,vec3(.035,.05,.085)*(.6+q.g),gl);col=mix(dark,q,step(.95,co.b))*min(co,vec3(.94));
 col+=q*vec3(1.,.62,.32)*.34*exp(-max(0.,w.z-260.)*.16)*(1.-gl);
 if(co.b>=.95){col=q*(light+.4)+q*gl*1.15;done=true;}
}else if(k==20){
 // Brick works: piers, sills and steel sash, most of it dark, some panes broken or painted over
 vec2 B=vec2(4.4,4.3),u=fract(v/B),id=floor(v/B);float r=h1(id+floor(co.r*91.));
 col=bricks(v,co);float f=max(fwidth(v.x),fwidth(v.y));
 float in1=step(.17,u.x)*step(u.x,.83)*step(.26,u.y)*step(u.y,.82),sill=step(.14,u.x)*step(u.x,.86)*step(.21,u.y)*step(u.y,.26),pier=step(u.x,.07)+step(.93,u.x);
 col*=1.+.25*pier;col=mix(col,vec3(.3,.29,.28)*(.6+.5*grit),sill);
 vec2 g=fract(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.)),gi=floor(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.));float bar=max(step(.9,g.x),step(.88,g.y))*(1.-smoothstep(.05,.16,f));
 float q=h1(gi+id*7.);vec3 gls=mix(vec3(.03,.04,.06),vec3(.07,.09,.1),q)*(.7+.8*step(.86,q));
 float on=step(.9,r);vec3 em=on*mix(vec3(.75,.5,.2),vec3(.35,.55,.55),step(.95,r))*(.35+.5*q)*(1.-.5*u.y);
 col=mix(col,mix(gls,vec3(.05,.052,.055),bar),in1);col=col*light+em*in1*(1.-bar)*.8;done=true;
}else if(k==21){
 float f=fwidth(v.x),r=mix(.5+.5*sin(v.x*28.),.5,smoothstep(.04,.14,f)),rust=smoothstep(.45,.72,texture(road,vec2(v.x*.21,v.y*.05)).r+.22*texture(road,v*.3).r-.12);
 col=mix(co,vec3(.24,.11,.06),rust*.7)*(.55+.6*r)*(.7+.4*grit);col*=1.-.4*step(fract(v.y/2.6),.02);
}else if(k==22){
 float f=fwidth(v.y),r=mix(fract(v.y*6.),.5,smoothstep(.03,.1,f));col=co*(.5+.6*r)*(.75+.4*texture(road,v*.4).r);
}else if(k==23){
 // glazed tile to head height, green band, soot above
 vec2 t=v/.16,q=fract(t);float f=max(fwidth(t.x),fwidth(t.y)),j=max(step(.92,q.x),step(.92,q.y))*(1.-smoothstep(.2,.7,f));
 float s3=texture(road,vec2(v.x*.06,v.y*.5)).r,s4=texture(road,v*.19).r;
 vec3 tile=mix(vec3(.6,.58,.5),vec3(.1,.22,.17),step(1.02,v.y)*step(v.y,1.36));tile*=(.8+.35*h1(floor(t)))*(1.-.5*j);
 col=mix(tile,vec3(.17,.155,.135),clamp(smoothstep(2.3,3.6,v.y)+.75*smoothstep(.5,.8,s3*.7+s4*.4),0.,.9))*(.62+.6*s4)*co;
 col*=vec3(1.25,.74,.34)*(.42+1.5*exp(-sq((mod(v.x+6.,12.)-6.)*.3)-sq((v.y-4.6)*.36)));done=true;
 vec3 h=V;col+=.03*LT*pow(max(0.,1.-abs(dot(N,V))),3.)*(1.-smoothstep(2.2,2.8,v.y))*8.;
}else if(k==25){
 vec2 t=vec2(v.x+v.y,v.x-v.y)*9.;float f=max(fwidth(t.x),fwidth(t.y)),m=min(abs(fract(t.x)-.5),abs(fract(t.y)-.5));
 if(f<.5?m>.07+f*.35:h1(floor(gl_FragCoord.xy))>.22)discard;col=co;
}else if(k==27){
 // coursed ashlar, mossy at the foot
 float r=floor(v.y/.42),o=h1(vec2(r,2.))*.8;vec2 q=vec2(fract(v.x/.92+o),fract(v.y/.42));float f=max(fwidth(v.x),fwidth(v.y)*2.);
 float j=max(smoothstep(.95,.985,q.x),smoothstep(.9,.97,q.y))*(1.-smoothstep(.05,.2,f)),a=h1(vec2(floor(v.x/.92+o),r));
 col=co*(.72+.45*a)*(.6+.65*texture(road,v*.37).r)*(1.-.55*j);col=mix(col,vec3(.07,.1,.055),smoothstep(.45,.75,texture(road,v*.13).r)*.55);
}else if(k==28){
 // yards, pavements and lawns: the colour says which
 float n=texture(road,w.xy*.21).r;col=co*(.5+.6*n)*(.75+.5*grain);
 vec2 t=fract(v/1.6);float f=max(fwidth(v.x),fwidth(v.y));col*=1.-.35*max(step(.975,t.x),step(.975,t.y))*(1.-smoothstep(.02,.09,f))*step(co.g,co.r*1.2);
 col=col*light+SP*.35*step(co.g,co.r*1.35);done=true;
}else if(k==29){col=bricks(v,co);}
else if(k==31){
 // slate
 vec2 t=v*vec2(1.6,3.2);t.x+=mod(floor(t.y),2.)*.5;float f=max(fwidth(t.x),fwidth(t.y));col=co*(.7+.5*grit)*(1.+(.35*h1(floor(t))-.17-.4*step(.86,fract(t.y)))*(1.-smoothstep(.3,.9,f)));
}else if(k==30){
 // the bridge: plated steel, seams every few metres
 float f=max(fwidth(v.x),fwidth(v.y));vec2 t=fract(v/vec2(2.4,3.2));col=co*(.8+.3*grit)*(1.-.3*max(step(.965,t.x),step(.97,t.y))*(1.-smoothstep(.03,.16,f)));
}
if(!done)col*=light;
float fog=smoothstep(fogd.x,fogd.y,d)*.94;
if(k==7||k==9)fog*=.6;
if(k>=11&&k<=13||k==17||k==30)fog=smoothstep(120.,fogd.w,d)*.86;
if(k==14)fog=mix(fog,smoothstep(30.,fogd.w*.42,d)*.95,.72);
if(k==15)fog=mix(fog,smoothstep(24.,fogd.w*.4,d)*.95,.72);
if(k==17)fog*=.45;
// ground mist pools below the eye on the pass
if(k!=1&&k!=7&&k!=9&&k!=17&&k!=30&&k!=11&&k!=12&&k!=13)fog=max(fog,fogd.z*smoothstep(2.,-16.,w.z-eye.z+3.)*smoothstep(26.,130.,d));
frag=vec4(mix(col,fogc,fog),1.);}`);
const chunks=[],beacons=[],dots=[],banks=[],parked=[];
// ---------- build ----------
function buildRoad(){
 let a=[];
 const q=(A,B,C,D,col,k=0,uv=[0,0,1,1])=>{const [x,y,r,b]=uv;
  for(const [w,u,v] of [[A,x,y],[B,r,y],[C,r,b],[A,x,y],[C,r,b],[D,x,b]])a.push(w[0],w[1],w[2],u,v,col[0],col[1],col[2],k)};
 // closes the geometry so far into one draw; `view` is how far away it is still worth drawing
 function put(view=300){if(!a.length)return;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){let v=a[i+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v}
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(new Float32Array(a));attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20);
  chunks.push({vao,n:a.length/9,c:mul(add(lo,hi),.5),r:hypot(...sub(hi,lo))*.5,view});gl.bindVertexArray(null);a=[]}
 const K=kit(q);K.put=put;K.raw=(w,u,v,c,k)=>a.push(w[0],w[1],w[2],u,v,c[0],c[1],c[2],k);
 city(K);
 for(let s0=roadStart+4;s0<trackEnd-2;s0+=60){
  for(let s=s0;s<min(s0+60,trackEnd-2);s+=2)roadside(K,s);
  put(s0<1000?420:s0<2300?1500:420)}
 bridge(K);put(5000);
 mountain(K);
 landmarksAlong(K);
 hooks()
}
// The paved surface and whatever runs along its edge.
function roadside(K,s){
 const {q,post,light,box}=K,b=s+2,W=roadWide(s),W2=roadWide(b),L=roadLimit(s),L2=roadLimit(b);
 const steel=[.43,.47,.515],ash=[.135,.14,.16];
 // co carries the limit and the paved half width to the shader
 const R=(x0,x1)=>{const P=[[s,x0*W,L,W],[s,x1*W,L,W],[b,x1*W2,L2,W2],[b,x0*W2,L2,W2]];for(const i of [0,1,2,0,2,3]){const [t,x,l,w]=P[i];K.raw(at(t,x),x,t,[l,0,w],1)}};
 if(s<M.lodge){R(-1,0);R(0,1)}   // past the Lodge Gate the car park is school.js's
 const sec=s<M.ramp?'street':s<M.deck?'ramp':s<M.land?'deck':s<2330?'toll':inTunnel(s)?'bore':s<M.tun2[1]?'cut':s<5440?'pass':'drive';
 for(const e of [-1,1]){
  const E=(t,x,z=0)=>at(t,e*x,z);
  if(sec==='street'){
   const kz=.16;q(E(s,W),E(b,W2),E(b,W2,kz),E(s,W,kz),[.34,.34,.35],16);q(E(s,W,kz),E(b,W2,kz),E(b,W2+.25,kz),E(s,W+.25,kz),[.4,.4,.41],16);
   q(E(s,W+.25,kz),E(b,W2+.25,kz),E(b,11.6,kz),E(s,11.6,kz),[.2,.2,.212],28,[W,s,11.6,b])
  }else if(sec==='ramp'){
   const z=height(s),z2=height(b);
   q(E(s,W),E(b,W2),E(b,W2-.12,.9),E(s,W-.12,.9),[.42,.41,.4],16);q(E(s,W-.12,.9),E(b,W2-.12,.9),E(b,W2+.22,.9),E(s,W+.22,.9),[.5,.49,.47],16);
   q(E(s,W+.22,.9),E(b,W2+.22,.9),E(b,W2+.3,max(-1.5,-.2-z2)),E(s,W+.3,max(-1.5,-.2-z)),[.33,.325,.32],16);
   if(s%2===0&&s%4===0)post(E(s,W+.05,1.22),E(s+4,roadWide(s+4)+.05,1.22),.045,steel,5);if(s%4===0)post(E(s,W+.05,.9),E(s,W+.05,1.22),.035,steel,4);
   if(z<5.5)q(E(s,W+.3,-1.4),E(b,W2+.3,-1.4),[...E(b,W2+.5).slice(0,2),-.2],[...E(s,W+.5).slice(0,2),-.2],[.3,.295,.29],16);
   else if(e>0)q(at(s,-W-.3,-1.5),at(b,-W2-.3,-1.5),at(b,W2+.3,-1.5),at(s,W+.3,-1.5),[.2,.2,.2],16)
  }else if(sec==='toll'){
   if(s%4===0)K.barrier(s,e,W)
  }else if(sec==='cut'||sec==='pass'){
   if(s%4===0&&!gasSide(s,e))K.rail(s,e,W-.57)
  }
  // cat's eyes and reflector posts
  if(s>540&&s<5470&&s%8===0){if(e>0)for(const x of [-.11,.11]){const a=at(s,x,.015);q(a,add(a,[.075,0,0]),add(a,[.075,.08,.023]),add(a,[0,.08,.023]),[1,.72,.17],7)}
   const p=E(s,L+.15,.02);q(p,add(p,[.075,0,0]),add(p,[.075,.08,.023]),add(p,[0,.08,.023]),[.78,.78,.71],7)}
 }
 if(sec==='bore')boreRing(K,s);
 // street lamps
 if(s%36===0&&!inTunnel(s)){
  const S=[1,.62,.27],ice=[.82,.91,1];
  for(const e of [-1,1]){
   if(sec==='street')K.lamp(s,e*(W+.75),7.6,-1.9*e,S,42);
   else if(sec==='ramp'&&e===(s%72?1:-1))K.lamp(s,e*(W+.05),8.2,-1.5*e,S,44,.9);
   else if(sec==='deck')K.lamp(s,e*(W+.35),8.4,-2*e,ice,38);
   else if((sec==='toll'||s<2470&&s>2170)&&e>0)K.lamp(s,e*(W+.1),7.8,-1.6*e,S,40);
  }}
}
// ---------- every frame ----------
const secFog=table([[-400,0],[520,0],[900,1],[1120,2],[2130,2],[2300,3],[2470,3],[2492,4],[3036,4],[3056,5],[5400,5],[5520,6],[9999,6]]);
//              street               approach            bridge              headland           tunnel             pass               Academy
const FOGC=[[.075,.07,.1],[.07,.078,.118],[.083,.1,.152],[.066,.083,.125],[.09,.06,.032],[.05,.068,.098],[.058,.07,.108]];
const FOGD=[[10,230],[14,420],[30,1100],[12,300],[10,230],[9,185],[16,560]];
const AMBC=[[.5,.5,.62],[.6,.64,.82],[.78,.84,1.02],[.6,.68,.88],[.42,.34,.24],[.6,.7,.92],[.78,.84,1.04]];
const FARD=[2600,3000,3400,3000,2600,4600,4600];
const mixSec=(T,u)=>{const i=min(floor(u),T.length-2),f=u-i;return Array.isArray(T[0])?lerp(T[i],T[i+1],f):mix(T[i],T[i+1],f)};
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 const u0=secFog(s),fogc=mixSec(FOGC,u0),fd=mixSec(FOGD,u0),amb=mixSec(AMBC,u0),far=mixSec(FARD,u0),tnl=tunnelAt(s,(a,b)=>sm(a-10,a+14,s)*(1-sm(b-30,b+2,s)));
 torch(t);nightSky(s,fogc,tnl);
 const u=use(envPr,['road','forest','bark','signs','hall']);
 const on=lampsOn(s);
 gl.uniform4f(u.car,x,s,yaw,on);gl.uniform1f(u.brake,brake);gl.uniform1f(u.time,t);
 gl.uniform3fv(u.amb,amb);gl.uniform3fv(u.fogc,fogc);gl.uniform4f(u.fogd,fd[0],fd[1],.75*sm(3040,3120,s)*(1-sm(5440,5520,s))+.5*sm(1080,1140,s)*(1-sm(2150,2250,s)),far);
 const H=heading(s)+yaw,p=at(s+1.9,x,.72),dir=unit([sin(H),cos(H),grade(s)-.015]);gl.uniform3fv(u.hp,p);gl.uniform3fv(u.hdir,dir);
 // the lamps that matter here: nearest first, fading in and out at the edge of their reach
 const mid=parkingHome()?campusAt(-6,-44,4):at(s+22,0,4),near=[];for(const l of beacons)if(l.l&&abs(l.s-s)<150){const d=hypot(...sub(l.p,mid));if(d<84)near.push([d,l])}
 near.sort((a,b)=>a[0]-b[0]);const P=new Float32Array(NL*4),C=new Float32Array(NL*3),edge=near.length>NL?near[NL][0]:84;
 near.slice(0,NL).forEach(([d,l],i)=>{P.set([...l.p,l.l*(1-sm(edge*.72,edge,d))],i*4);C.set(l.c,i*3)});
 gl.uniform4fv(u['lp[0]'],P);gl.uniform3fv(u['lc[0]'],C);
 const inside=inTunnel(s)&&!testFree;
 for(const c of chunks){const to=sub(c.c,eye),d=hypot(...to);if(d-c.r>c.view||d>c.r&&dot(to,fwd)<-c.r)continue;if(inside&&c.view>2000)continue;
  gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.bindVertexArray(null);
 drawParked(s,t);drawDots(tnl);drawBanks(s,t,fogc,tnl)
}
let testFree=false;
// Eli kills the head lamps before the Lodge, where the porter sits up all night
const lampsOn=s=>1-sm(M.lodge-30,M.lodge-16,s);
// the same for the glass of the Porsche's head lamps. racekit's car shader lights that glass whatever happens (engine.js, k==7); a kit that reads
// headLamps(s) in pose() can put it out with the beams (see README, The arrival)
const headLamps=lampsOn;
const skyPr=program(full,`in vec2 uv;uniform sampler2D bay,road;uniform vec3 f,r,t,fogc;uniform float tn;uniform vec2 glow;out vec4 frag;
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float az=atan(d.x,d.y)/6.28318;
 float e=max(d.z,0.);
 // the cloud half of the painted sheet only: nothing of its city or bridge
 float v=mix(.285,.02,pow(clamp(e*1.15,0.,1.),.72)),q1=fract(az*1.5+.31),q2=fract(az*1.5+.81);
 // two readings of the sheet, each faded out where it joins
 vec3 c=mix(textureLod(bay,vec2(.04+q2*.78,v),0.).rgb,textureLod(bay,vec2(.04+q1*.78,v),0.).rgb,smoothstep(.0,.22,q1)*smoothstep(1.,.78,q1));
 float lum=dot(c,vec3(.3,.5,.2));c=mix(vec3(lum),c,.62)*.9;
 // city light on the cloud base, toward downtown
 float to=max(0.,dot(normalize(d.xy),glow));c+=vec3(.2,.1,.055)*pow(to,7.)*exp(-e*7.)*1.7;
 // two ranges of hills far off
 float h1=.03+.02*sin(az*31.+2.)+.012*sin(az*73.)+.006*sin(az*191.),h2=.012+.014*sin(az*23.+1.)+.008*sin(az*97.+3.);
 c=mix(c,fogc,.86*exp(-e*9.));
 c=mix(c,fogc*.86,smoothstep(.002,-.002,d.z-h1));c=mix(c,fogc*.66,smoothstep(.002,-.002,d.z-h2));
 c=mix(c,fogc,smoothstep(.004,-.03,d.z));
 frag=vec4(mix(c,fogc*.35,tn),1.);}`);
function nightSky(s,fogc,tn){
 gl.disable(gl.DEPTH_TEST);let u=use(skyPr,['bay','road']);const g=unit([skyline[0]-eye[0],skyline[1]-eye[1],0]);
 gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform3fv(u.fogc,fogc);gl.uniform1f(u.tn,tn);gl.uniform2f(u.glow,g[0],g[1]);
 gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
}
// Lights too far off for a halo: one additive batch of points, [x,y,z, r,g,b, metres, blink].
const dotPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;uniform mat4 vp;uniform vec3 eye;uniform float px,time,gain;out vec3 co;
void main(){gl_Position=vp*vec4(a,1.);float d=length(a-eye),z=px*c.x/max(1.,gl_Position.w),s=clamp(z*3.,2.,46.);
 gl_PointSize=s;float k=min(1.,z*3./s);co=b*gain*(.62+.6*k)*exp(-d/5200.)*smoothstep(24.,70.,d);if(c.y>0.)co*=.15+.85*step(.55,fract(time*.55+c.y));}`,
 `in vec3 co;uniform float a;out vec4 frag;void main(){vec2 p=gl_PointCoord*2.-1.;float h=dot(p,p);if(h>1.)discard;frag=vec4(co*a*(exp(-h*9.)+.25*exp(-h*2.6)*(1.-h)),1.);}`);
let dotVao,dotN=0;
function drawDots(tn){
 if(!dotVao){dotVao=gl.createVertexArray();gl.bindVertexArray(dotVao);dotVao.buf=buff(new Float32Array(dots.flat()));attr(0,3,gl.FLOAT,32,0);attr(1,3,gl.FLOAT,32,12);attr(2,2,gl.FLOAT,32,24);dotN=dots.length}
 if(tn>.98)return;
 const u=use(dotPr);gl.uniform1f(u.px,scene.height*.5*focus);gl.uniform1f(u.a,1-tn);gl.uniform1f(u.gain,1+1.5*sm(3080,3600,r.s));gl.uniform1f(u.time,clock||0);
 gl.bindVertexArray(dotVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,dotN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
// Fog you can see: sheets lying on the bay and slow veils across the pass. [corner points, uv, strength, kind]
const bankPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;uniform mat4 vp;out vec3 w;out vec4 c;void main(){w=a;c=b;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w;in vec4 c;uniform sampler2D road;uniform vec3 eye,fogc;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.85);}
float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
uniform float time;out vec4 frag;
void main(){float d=length(w-eye),a;vec3 col;
 if(c.w<.5){vec2 p=mat2(.8,.6,-.6,.8)*w.xy*vec2(.0042,.0026)+vec2(time*.006,w.z*.4);float n=vv(p)*.5+vv(p*2.3+3.)*.27+vv(p*5.1-time*.01)*.15+vv(p*11.3)*.08;
  a=smoothstep(.38,.68,n)*c.z*smoothstep(8.,60.,abs(eye.z-w.z)+d*.12)*(1.-smoothstep(2400.,4200.,d));
  float city=smoothstep(-1250.,-350.,w.x);col=mix(vec3(.125,.155,.235),vec3(.25,.175,.15),city*.7)*(.5+.95*n);
 }else{vec2 p=vec2(c.x*.9+time*.012,c.y*.35);float n=texture(road,p*.35).r*.65+texture(road,p*1.1+vec2(time*.01,.2)).r*.35;
  a=smoothstep(.3,.72,n)*c.z*smoothstep(0.,.35,c.x)*smoothstep(1.,.65,c.x)*smoothstep(0.,.3,c.y)*smoothstep(1.,.35,c.y)*smoothstep(12.,34.,d)*(1.-smoothstep(120.,220.,d));col=fogc*2.1+vec3(.022,.026,.034);}
 frag=vec4(col*a,a);}`);
let bankVao,bankN=0;
function drawBanks(s,t,fogc,tn){
 if(!bankVao){const f=[];for(const [P,uv,k,z] of banks)for(const i of [0,1,2,0,2,3])f.push(...P[i],...uv[i],k,z);bankVao=gl.createVertexArray();gl.bindVertexArray(bankVao);buff(new Float32Array(f));attr(0,3,gl.FLOAT,28,0);attr(1,4,gl.FLOAT,28,12);bankN=f.length/7}
 if(tn>.6||!bankN)return;
 const u=use(bankPr,['road']);gl.uniform3fv(u.fogc,fogc);gl.uniform1f(u.time,t);
 gl.bindVertexArray(bankVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,bankN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
// Parked cars: the traffic models, standing still with their lamps off.
function drawParked(s,t){
 const list=parked.filter(p=>hypot(...sub(p.p,eye))<230&&dot(sub(p.p,eye),fwd)>-6);if(!list.length)return;
 const u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);gl.uniform1f(u.brake,0);gl.uniform1f(u.lamp,.25);gl.uniform4f(u.mode,0,0,0,0);gl.uniform1f(u.fingers,0);gl.uniform4f(u.wardrobe,0,0,0,0);gl.uniform4f(u.suit,0,0,0,0);
 const later=[];
 for(const p of list){const m=CARMESH[p.mesh];if(!m||!m.parts)continue;const X=[];gl.uniform4f(u.paint,...(p.paint||[0,0,0]),p.paint?1:0);
  m.parts.forEach((o,i)=>{const Q=X[i]=mm(o.p<0?p.m:X[o.p],o.m);if(o.s){gl.uniformMatrix4fv(u.m,false,Q);gl.bindVertexArray(o.s.vao);gl.drawElements(gl.TRIANGLES,o.s.t,gl.UNSIGNED_SHORT,0)}if(o.g)later.push([Q,o.g])})}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 for(const [Q,g] of later){gl.uniformMatrix4fv(u.m,false,Q);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.t,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(u.paint,0,0,0,0);gl.bindVertexArray(null)
}
// ---------- what this road adds to the kit while it runs ----------
// Wrapped from outside so that racekit stays untouched: the climb, the few other cars, the roll-in at the end and Charlie's messages.
const meet=[['taxi',60,70,1,14],['offroad',1180,330,-1,21],['saloon',1480,150,1,19],['saloon',2380,300,-1,18],['offroad',3600,230,-1,15],['saloon',4190,250,-1,15],['taxi',4790,250,-1,15]];// mesh, when Eli passes, metres ahead, direction, speed
function hooks(){
 const step=raceStep,title=movie,ui=raceUI;
 raceStep=(r,h,a)=>{
  if(!r.due){r.due=0;for(const e of r.tr){e.s=1e5;e.u=0;e.v=0}}
  while(r.due<min(meet.length,r.tr.length)&&r.s>=meet[r.due][1]){const [m,,d,dir,v]=meet[r.due],e=r.tr[r.due++];Object.assign(e,{mesh:m,paint:m==='taxi'?null:PAINTS[r.due%2?'silver':'navy'],dir,u:v,v:dir*v,s:r.s+d,hit:0,y:0,lane:dir*roadLimit(r.s+d)*.52});e.x=e.lane}
  for(const e of r.tr)if(e.s<9e4){e.lane=e.dir*min(5.4,roadLimit(e.s)*(e.s<520?.45:.54));if(e.s<r.s-250||e.s>5330||e.s<40){e.s=1e5;e.u=e.v=0}}else{e.s=1e5;e.v=0}
  // in the story's run the clock does not stop him: it stays at nothing, and he still drives home. Then r.late is true and he has not won
  if((RT.lateGo??inRun())&&!r.end&&r.time+h>=RT.limit+r.extra-.02){r.late=true;r.extra=r.time+h-RT.limit+.02}
  const v=r.v;theoRides(r,h);if(!r.end)a=gateBrake(r,a);step(r,h,a);if(r.late){r.left=0;if(r.end)r.won=false}
  if(!r.arr)gateLine(r,h);
  if(r.end>0&&!r.fail)arrive(r,h);
  else if(r.end>0){r.x=ease(r.x,0,1.6,h);r.yaw=ease(r.yaw,0,3,h);r.damage=0;r.v=max(0,r.v-h*1.4)}
  else{arriveCam=null;uphill(r,h,a)}
 };
 // the arrival's camera: the kit's chase view until he stops, then down to the school page's first picture while he backs in (ARRIVE below)
 // it swings out round the east side of the car as he backs past it, over the turning circle and down to the driver's door, watching the car all the way
 const view=camera;camera=(p,l,f,b=0,n=.045)=>{const A=arriveCam;if(!A)return view(p,l,f,b,n);if(!A.from)A.from=[p.slice(),l.slice(),f];
  const [p0,l0,f0]=A.from,w=A.w,P=[p0,...ARRIVE.via.map(v=>campusAt(...v)),campusAt(...ARRIVE.eye)],k=min(P.length-2,floor(w*(P.length-1))),u=w*(P.length-1)-k,
   a=P[max(0,k-1)],b0=P[k],c=P[k+1],d=P[min(P.length-1,k+2)],e=[0,1,2].map(i=>.5*(2*b0[i]+(c[i]-a[i])*u+(2*a[i]-5*b0[i]+4*c[i]-d[i])*u*u+(3*b0[i]-a[i]-3*c[i]+d[i])*u*u*u)),
   car=campusAt(A.X,A.Y,.62),lk=lerp(lerp(l0,car,sm(0,.22,w)),campusAt(...ARRIVE.look),sm(.72,1,w));
  return view(e,lk,mix(f0,ARRIVE.fov,sm(.1,.9,w)),b*(1-w),n)};
 // Theo is one of the vehicles in view (with his lamps and the pool of his head lamp on the road), not a parked one
 if(typeof fleet==='function'){const kitFleet=fleet;fleet=(t,S,F,racing,yaw)=>{kitFleet(t,S,F,racing,yaw);theoFleet(t,F)}}
 movie=t=>{title(t);if(t>RT.fly+.9&&t<21)phone([[0,'BRIGGS IS DOING ROOM CHECKS'],[1.9,'bro'],[2.8,'BRO']],t-RT.fly-1.1,1-sm(20.2,20.9,t))};
 raceUI=(S,t)=>{ui(S,t);if(S.late&&!S.end)txt('OUT OF TIME',1234,112,'bold 14px Arial','#ff5a44','right',2);let m=null;for(const n of NOTES)if(S.s>=n[0])m=n;if(!m)return;S.note=S.note&&S.note.m===m?S.note:{m,t:S.time};const q=S.time-S.note.t;if(q<4.2)phone([[0,m[1]]],q,1-sm(3.7,4.2,q),1)}
}
// ---------- the arrival ----------
// The flag is in the Lodge Gate. On the straight before it Eli brakes for the gate whatever the player does (gateBrake), and lines up between the piers
// (gateLine); his lamps go off 30 m short of it. Past the flag he rolls on at walking pace, pulls up past
// his bay, and reverses into it nose out, as he left it at eleven: campus (-11, -48.6) facing east (../../courtyard/layout.js PORSCHE). Meanwhile the camera
// comes down from behind the car to the school page's first picture, and the page hands over there (the join cross-dissolves; nothing goes black).
// The car is driven here, not by the kit: r.s, r.x and r.yaw are set after each of its steps. While he parks, r.end waits short of the hand-off.
const ARRIVE={stop:[-3.2,-43.3],turn:[-8.5,-43.3],R:5.3,bay:[-11,-48.6],wait:.5,back:6.6,hold:4.16,
 eye:[-12.75,-46.15,1.3],look:[-10.95,-48.12,.78],fov:37.8,
 via:[[1.8,-47.5,2.6],[1.6,-37.2,3.4],[-11.5,-40.5,2.4]]};
// via: the camera's way round, clear of the car and 2.7 m clear of the lamp in the turning circle (0, -42.5), whose lantern hangs at the camera's
// height (the old way went through it). eye, look, fov: the school page's first view (opening/main.js, service-entrance)
let arriveCam=null;
// The way in: the gate is 5.6 m between the piers (../keep-up/academy.js, piers at x ±3.3) and the car park is 14 m deep to his stop, so he comes to the
// flag at a walking pace whatever the player does. GATE.v: speed at the flag; GATE.b: how hard he brakes for it; GATE.x: how far off the lane's middle
// the car may be at the piers (they stand 2.8 m out; the car is 0.9 m either side of its middle).
const GATE={v:6,b:7.5,x:1.3};
function gateBrake(r,a){const cap=sqrt(GATE.v**2+2*GATE.b*max(0,finish-r.s));if(r.s<M.lodge-200||r.v<cap-.4)return a;
 return Object.assign({},a,{gas:0,boost:false,slide:false,brake:clamp((r.v-cap+.4)/1.2,.3,1)})}
function gateLine(r,h){const w=mix(4.6,GATE.x,sm(M.lodge-75,M.lodge-12,r.s));if(abs(r.x)<=w)return;
 r.x=sign(r.x)*max(w,abs(r.x)-h*max(1.2,(abs(r.x)-w)*6));r.vel*=exp(-h*6);r.yaw=ease(r.yaw,0,5,h)}
const parkingHome=()=>typeof r!=='undefined'&&!!r&&!!r.arr&&r.arr.ph>0;
function arrive(r,h){
 const A=r.arr||(r.arr={ph:0,s:r.s,v:r.v,e:r.x,x:r.x,yaw:r.yaw,t:0}),sStop=M.lodge+57+ARRIVE.stop[1],R=ARRIVE.R;
 let X,Y,H,v=0;
 if(A.ph===0){
  // forward: brake to walking pace for the gate, through it on the lane's line, then across to the right of the turning circle and stop
  const left=sStop-A.s,vt=min(sqrt(1.4**2+2*2.4*max(0,left-.15)),sqrt(5.5**2+2*6.2*max(0,M.lodge-2-A.s)));
  A.v=A.v>vt?max(vt,A.v-h*9.5):A.v<9?min(vt,A.v+h*2.5):A.v;   // coasts (a crawl picks up to a steady 9 m/s), brakes as late as is comfortable
  const ds=A.v*h,x0=A.x;A.s+=ds;A.e*=exp(-ds/7);A.x=(A.s<M.lodge+1?0:ARRIVE.stop[0]*sm(M.lodge+1,M.lodge+10,A.s))+A.e;if(ds>1e-4)A.yaw=ease(A.yaw,atan2(A.x-x0,ds),12,h);
  r.brake=A.v>vt+.3||left<5?1:0;r.turn=0;
  if(left<.12||left<.6&&A.v<.3){A.ph=1;A.t=0;A.s=sStop;A.v=0}
  X=A.x;Y=A.s-M.lodge-57;H=A.yaw;v=A.v;
 }
 if(A.ph>0){
  // then back: round a quarter circle into the row and straight on to the wheel stop
  A.t+=h;const T=ARRIVE.back,u=clamp((A.t-ARRIVE.wait)/T),arc=R*PI/2,L=arc+ARRIVE.turn[0]-ARRIVE.bay[0],d=L*sm(0,1,u);
  if(A.ph===1&&u>0)A.ph=2;if(A.ph===2&&u>=1)A.ph=3;
  if(d<arc){const th=-d/R;X=ARRIVE.turn[0]+R*cos(th);Y=ARRIVE.turn[1]+R*sin(th);H=-th}else{X=ARRIVE.turn[0]-(d-arc);Y=ARRIVE.turn[1]-R;H=PI/2}
  if(A.ph===1){const q=sm(0,ARRIVE.wait,A.t);X=mix(A.x,X,q);H=mix(A.yaw,H,q)}
  v=L*6*u*(1-u)/T;r.turn=A.ph===2&&d<arc?-.85:0;
  r.brake=A.ph===2?.3:A.t-ARRIVE.wait-T<1.2?1:0;
  arriveCam=A;A.w=sm(0,1,clamp(A.t/(ARRIVE.wait+T*.96)));
 }
 A.X=X;A.Y=Y;r.s=M.lodge+57+Y;r.x=X;r.yaw=H;r.v=v;r.vel=0;r.damage=0;r.skid=0;
 r.still=A.ph===3?(r.still||0)+h:0;
 if(!(r.still>.9))r.end=min(r.end,ARRIVE.hold)
}
// The page is part of the story's run when its address carries m= (ROUTE.run is for tests)
const inRun=()=>hashArg.m!==undefined||!!RT.run;
// Theo: his silver motorcycle (Gemini's #c9ccd2), out of Siberia's bike door (landmarks.js siberiaFront), waits in the street beside the Porsche's
// door for the talk on the grid. He leaves first: he pulls away during his last line, before the lights, and rides ahead of the Porsche down
// Kessler Street, near enough to be seen, then brakes and turns right into the first cross street (s 262). He knows a shortcut.
// He paces himself on the car: he means to be into his turn with the car about 32 m behind (THEO.lead), so he is in the picture all the way and clear of
// it as it goes by; he never drops under 14 m/s, and if a car boosting off the line catches him anyway he moves over to the kerb and lets it by.
const THEO={s:2,x:3.3,turn:249,R:14,head:2,vt:14,acc:10,br:9.5,top:46,lead:32,paint:'#c9ccd2'};
// before the lights the car stands still: he rolls off at up to 14 m/s, `head` seconds before GO
const theoPre=t=>{t=max(0,t);return t<14/6?3*t*t:49/3+14*(t-14/6)};
// seconds to cover L metres from speed v, riding at most c and arriving at the corner at THEO.vt
function theoTime(L,v,c){const {acc:A,br:B,vt:V}=THEO;c=max(c,V);const d1=abs(c*c-v*v)/(2*(v<c?A:B)),d3=(c*c-V*V)/(2*B);
 if(d1+d3>L){const p=sqrt(max(V*V,v*v,(2*A*B*L+B*v*v+A*V*V)/(A+B)));return max(0,p-v)/A+(p-V)/B}
 return abs(c-v)/(v<c?A:B)+(L-d1-d3)/c+(c-V)/B}
// seconds the car needs for P metres from speed v, pulling as it does now (pa) and losing pull with speed as the 911 does flat out (racekit/race.js)
function carTime(P,v,pa){const full=u=>max(.5,9.1-u*.068-u*u*.00168),k=clamp(pa/full(v),0,1.8);let t=0,x=0;while(x<P&&t<30){v+=k*full(v)*.05;x+=max(v,1)*.05;t+=.05}return t}
function theoRides(r,h){
 if(r.end)return;const T=THEO,run=T.turn-T.s;
 if(r.theo===undefined){r.theo=theoPre(T.head);r.theoV=min(14,6*T.head);r.theoX=T.x;r.pa=3;r.pv=r.v}
 const d=r.theo;let v=r.theoV;r.pa+=((r.v-r.pv)/max(h,1e-4)-r.pa)*min(1,3*h);r.pv=r.v;   // how hard the car is pulling, smoothed
 if(d<run){
  // when will the car be THEO.lead short of the corner? ride at the speed that has him there then
  const P=T.turn-T.lead-r.s,when=carTime(P,r.v,r.pa);let lo=T.vt,hi=T.top;
  for(let i=0;i<14;i++){const m=(lo+hi)/2;if(theoTime(run-d,v,m)>when)lo=m;else hi=m}
  const want=min(lo,sqrt(T.vt**2+2*T.br*(run-d)));v=v<want?min(want,v+T.acc*h):max(want,v-T.br*1.4*h);
  const gap=T.s+d-r.s;r.theoX=ease(r.theoX,gap<16&&gap>-10?5.3:T.x,2.5,h)
 }else v=min(28,v+5*h);
 r.theoB=v<r.theoV-h*.5;r.theo=d+v*h;r.theoV=v}
// where he is: d metres along his way, before the lights from the clock, then from the race
function theoAt(t){
 if(typeof r==='undefined'||!r||r.s>700)return null;const T=THEO,run=T.turn-T.s,arc=T.R*PI/2,go=r.theo!==undefined&&t>=21;
 const d=go?r.theo:theoPre(t-21+T.head),v=go?r.theoV:min(14,6*max(0,t-21+T.head)),x0=go?r.theoX:T.x,f=clamp((d-run)/T.R,0,PI/2),u=max(0,d-run-arc);if(u>104)return null;
 const L=.66*sm(run-8,run+3,d)*(1-sm(run+arc-4,run+arc+7,d)),s=T.s+min(d,run)+T.R*sin(f),x=x0+T.R*(1-cos(f))+u,M=surface(s,x,f);
 return {d,v,s,x,f,L,M,brake:go&&r.theoB?.9:t>21-T.head?.12:.9}}
// he is one of the vehicles in view: drawn with the others, his head lamp's pool on the road while he is on it, and his lamps as halos
function theoFleet(t,F){
 const o=theoAt(t);if(!o)return;const {M,s,x,f,L,d,v}=o,m=CARMESH['996'],e=sub([M[12],M[13],M[14]],eye),D=hypot(...e);if(D>260)return;
 fleetList.push({m,k:'bike',s,x,yaw:f,dir:1,M,d:D,vis:dot(e,fwd)>-4,lit:f>.25,rider:'theo',paint:paintOf(THEO.paint),lean:L,brake:o.brake,steer:0,cool:1,
  P:BIKE.rival(t,d,v,L,o.brake>.5?.9:0)});
 const nose=[M[4],M[5],M[6]];
 for(const [p,head] of [[m.head[0],1],[m.tail[0],0]]){
  const w=mv(M,p).slice(0,3),to=sub(eye,w),q=hypot(...to),k=dot(nose,to)/q*(head?1:-1);if(k<.03||q>330||!sightline(w,min(s,THEO.turn+4),F.eyeS))continue;const a=sm(.03,.3,k);
  if(head)F.glow.push({p:w,c:[.8,.9,1],r:1.5,a:.42*a,min:9,far:330},{p:w,c:[1,.97,.88],r:.62,a,min:4,far:330});
  else F.glow.push({p:w,c:[1,.096,.027],r:.85,a:(.75+.25*o.brake)*a,min:2.6,far:320})}}
// what stands still beside the road: the cars at Summit Gas and in the car park (school.js)
function parkedInView(){
 const o=[];for(const c of HOME_CARS){const m=CARMESH[c.mesh],e=sub(c.p,eye),D=hypot(...e);if(m&&D<260&&dot(e,fwd)>-6)o.push({m,k:'car',s:c.s,M:c.M,d:D,vis:1,paint:c.paint,brake:0,steer:0,lean:0})}
 return o}
const NOTES=[[1180,'hes on the 2nd floor'],[2900,'just got Kip. 40 demerits'],[4200,'end of our hall. WHERE ARE YOU'],[5200,'5 doors. im putting pillows in ur bed']];
// Uphill: gravity on the throttle and on the brake, and the engine stays on the boil.
function uphill(r,h,a){const g=grade(r.s);r.v=max(0,r.v-h*g*9.81*1.5*clamp(r.v/3));r.rpm=min(7500,r.rpm+h*max(0,g)*9000*clamp(+a.gas||0))}
function phone(list,q,f,small){
 const n=list.filter(m=>q>=m[0]).length;if(!n||f<=0)return;const w=small?372:430,x=small?1280-w-40:1280-w-60,y0=small?134:250;
 ctx.save();ctx.globalAlpha=f*sm(0,.22,q);
 fill(x,y0,w,34,'#0d2c46ee');fill(x,y0+34,w,2,'#8fd0ff');txt('CHARLIE',x+16,y0+18,'bold 14px Arial',ice,'left',1.6);txt('3:'+(small?18+floor(q*0+(RT.limit-r.left)/60*4):15),x+w-16,y0+18,'bold 13px Arial','#cfe6f5','right');
 for(let i=0;i<n;i++){const y=y0+42+i*50,p=sm(0,.16,q-list[i][0]);ctx.globalAlpha=f*p;fill(x+(1-p)*18,y,w,44,'#e0f1eae8');txt(list[i][1],x+18+(1-p)*18,y+23,'bold 18px Arial','#10243c')}
 ctx.restore()
}

// Coming from one scene and going on to the next, the title and result cards are skipped: the credit for the drivers' heads and hair goes in the black bar under the arrival.
queueMicrotask(()=>{const card=parkCard;parkCard=S=>{card(S);const e=S.end;if(e>PARK.go+2.5)return;ctx.save();ctx.globalAlpha=sm(1.1,1.6,e)*(1-sm(PARK.fade,PARK.fade+.6,e));credit();ctx.restore()}});
