// ---------- THE LONG WAY HOME ----------
// Sunday night into Monday, 16 October 2006, two in the morning to twenty past seven. The last race: Eli's red 911 against Marina's silver car (Aria's
// model painted silver, as on the Elysium and observatory pages), from the observatory's gate on the old state road to Redwood Academy.
// One drive on the world's own roads, no cuts (line.js has the route, leg by leg, and where each road comes from): down the old state road to
// Ascension Head; south over the bridge in the fog on the strait; Friday's downtown to Altair; Kessler Street, Siberia and the docks; the harbour front
// under the Presidio woods; this page's own bore through the headland and its shore road, where it gets light; Aries' Embarcadero in the sea fog,
// up to Bridge Plaza; north over the bridge at dawn and Keep Up's road home backwards, through the tunnels and Blackwood Pass, to the Academy gates.
// The finish is the Academy gates; both cars roll on up the lane and stop in the turnout short of the Lodge Gate, where ../../opening/monday.js starts.
// Keep Up's world (the bridge, the head, downtown, Harbour Heights' ways, the tunnels, the pass, Summit Gas and the school) is Keep Up's own, built and
// drawn by its own code (pku.js, from ../going-home/kroad.js); this page adds what the world has nowhere else (the mountain road's slopes, Kessler
// Street's docks, the harbour front, the headland and the shore) and draws them over it with its own shader, in the same light.
const MARINA_SILVER=paintFinish([.55,.56,.58],{flake:.5,rims:'silver',chrome:true});
const seaZ=-5;
const {ceil}=Math;
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
// Fixed lattice noise. Nothing here uses the shared random stream.
const hsh=(i,j)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
const table=T=>s=>{for(let i=1;i<T.length;i++)if(s<=T[i][0]){let [a,p]=T[i-1],[b,q]=T[i];return s<=a?p:mix(p,q,sm(a,b,s))}return T[T.length-1][1]};
// ---------- marks along the line (metres) ----------
const S0=0;                                       // the start line: the observatory's gate (line.js puts metre 0 there)
const KA=KROAD.A;
// the old state road's end: the last metre of it before Keep Up's road at the head (it comes onto it at the mouth of Keep Up's second tunnel, as the
// world map has it; the 1911 bore is shut). HEADIN: where this page's verges stop and Keep Up's head takes over
const OLDB=(()=>{for(let t=LEGS.old.a;t<LEGS.old.b;t++)if(tagAt(t).ku!=null)return t-1;return LEGS.old.b-1})();
const HEADIN=(()=>{for(let s=OLDB;s>OLDB-400;s-=2){const k=KROAD.kProj(KROAD.toK(at(s)),4740);if(k.s<4562||k.x<-188||k.x>118)return s+2}return OLDB-400})();   // the head's piece (Keep Up 4560..4916, -190..120)
const KS0=()=>-1e9;
const M=(()=>{const b=k=>sOfKu(k,-1),f=k=>sOfKu(k,1);const bore=[KS0(),KS0()];
 return {top:LEGS.old.a,bore,bridge:LEGS.bridge.a,deckS:f(KA.br0),plaza:f(KA.ramp+10),town:LEGS.town.a,altair:f(8895),kess:LEGS.kess.a,siberia:sOfAs(110),slip:sOfAs(627),quay:sOfAs(1040),
  harb:LEGS.harb.a,tunnel:LEGS.tunnel.a,coast:LEGS.coast.a,emb:LEGS.emb.a,pier:sOfAs(2700),back:LEGS.back.a,
  ramp:b(KA.ramp),deck:b(KA.br1),towerB:b(KA.tw2),towerA:b(KA.tw1),land:b(KA.br0),tun1:[b(KA.t2b),b(KA.t2a)],tun2:[b(KA.t1b),b(KA.t1a)],pass:b(KA.pass),gate:b(KA.gate),lodge:b(-8)}})();
const FINISH=M.gate,STOPS=sOfKu(6,-1)+.4,finish=FINISH;   // the flag at the Academy gates; where Eli's car stands still, in the turnout (Keep Up's 5.6)
const BORE=[LEGS.tunnel.a+20,LEGS.tunnel.b-30];
const OLD_CITY=OLDB+1;   // where the old state road comes into the head's streets (Capricorn's M.city)       // this page's own bore through the headland
const inTunnel=s=>s>=M.bore[0]&&s<M.bore[1]||s>=BORE[0]&&s<BORE[1]||s>=M.tun1[0]&&s<M.tun1[1]||s>=M.tun2[0]&&s<M.tun2[1];
const hairpins=[];                                // (../going-home/landmarks.js: walls round Going Home's hairpins; Keep Up's own pass has them here)
// ---------- how wide: the paved half width and the half the car may use, each road's own ----------
// Keep Up's road and the head: Keep Up's (KROAD.paved, half); the old state road: Capricorn's (route.js pavedAt, halfW); Aries' streets: its kerbs
// (7 m, the Embarcadero 8, a car to 5.95); Harbour Heights' ways: their streets' own half widths; this page's own: the harbour front, the bore, the shore
const WID=(()=>{const n=TAGS.length,P=new Float32Array(n),Lm=new Float32Array(n),set=new Uint8Array(n),ST=KROAD.WAYS.lines.streets;
 for(let i=0;i<n;i++){const t=TAGS[i];let w=null,l=null;
  if(t.ku!=null){w=KROAD.paved(max(-8,t.ku));l=t.ku<-6?14:KROAD.half(max(0,t.ku))}
  else if(t.head){const k=KROAD.paved(4790);w=mix(k,KROAD.HEAD.A.w,sm(-14,4,t.v));l=mix(KROAD.half(4790),KROAD.HEAD.A.w-.8,sm(-14,4,t.v))}
  else if((t.leg==='pre'||t.leg==='old')&&t.c!=null){w=t.c<40?4.2:3.6;l=w-.75}   // the old state road: two lanes, a gravel verge (the terrace by the dome wider)
  else if(t.as!=null){const e=sm(2345,2362,t.as);w=7+e;l=5.95+e}
  else if(t.hw!=null){const s=ST.find(q=>q[0]==='harbor'&&t.hw>=q[1]&&t.hw<q[2]);w=s?s[4]:7;l=w-1.1}
  else if(t.leg==='harb'&&!t.fil){w=6;l=4.8}else if(t.leg==='tunnel'){w=6.2;l=4.61}else if(t.leg==='coast'&&t.c!=null){w=5.4;l=4.5}
  if(w!=null){P[i]=w;Lm[i]=l;set[i]=1}}
 // fillets: carried across from the metres either side
 for(let i=0;i<n;i++)if(!set[i]){let a=i;while(a>0&&!set[a])a--;let b=i;while(b<n-1&&!set[b])b++;const q=b>a?(i-a)/(b-a):0;P[i]=mix(P[a],P[b],sm(0,1,q));Lm[i]=mix(Lm[a],Lm[b],sm(0,1,q))}
 // eased where one road becomes the next (not on Keep Up's own, whose kerbs are its own)
 const P2=P.slice(),L2=Lm.slice();for(let i=0;i<n;i++){if(TAGS[i].ku!=null&&TAGS[max(0,i-20)].ku!=null&&TAGS[min(n-1,i+20)].ku!=null)continue;let a=0,b=0,w=0;for(let d=-18;d<=18;d++){const j=clamp(i+d,0,n-1),k=19-abs(d);a+=P[j]*k;b+=Lm[j]*k;w+=k}P2[i]=a/w;L2[i]=b/w}
 return {P:P2,L:L2}})();
const roadWide=s=>tab(WID.P,s),roadLimit=s=>tab(WID.L,s);
const roadEnd=trackEnd,halfW=roadLimit;            // (pilot.js)
// Marina races: no script of gaps and no yielding here; how she drives (pace, physics, fighting for the place) is racekit's (race.js, the racing agent's)
const ROUTE={id:'pisces',title:'THE LONG WAY HOME',place:'The Old State Road',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'2 : 0 0   A M',length:FINISH,mode:'race',music:.62,people:true,flyby:5.5,
 half:s=>roadLimit(s),startX:-1.5,stop:STOPS,corner:560,fog:130,
 opponents:[{name:'Marina',kind:'car',mesh:'carreragt',driver:'rd_marina',color:MARINA_SILVER,lane:1.4,amp:.25,grid:[9,1.55]}],   // grid: metres from the start line
 // Eli at the wheel in his own clothes (eliday, as on Capricorn and the observatory road); Vera, Gemma and her two on motorcycles (rider: true packs them);
 // the people on Altair's pavement; Alexander on his car, Coralie on the beach, Grant at his gate and Pembroke in his chair at the Lodge Gate
 cars:[{driver:'eliday'}],walkers:[{driver:'v_alexander'},{driver:'w_coralie'},{driver:'v_grant'},{driver:'w_pemtux'},{driver:'f_m1'},{driver:'f_m2'},{driver:'f_m3'},{driver:'f_w1'},{driver:'f_w2'},{driver:'f_w3'},{driver:'f_altairdoor'}],
 props:[{mesh:'tourer'}],   // the Jaguar at the Lodge Gate (../../opening/monday.js JAG)
 rider:true,escorts:[{name:'Vera',kind:'bike'},{name:'Gemma',kind:'bike',mesh:'r1'},{name:'Theo',kind:'bike',mesh:'cbr'}],
 checkpoints:[LEGS.bridge.a,M.kess,M.tunnel,M.emb,M.deck,M.tun2[0]],tunnels:[BORE,M.tun1,M.tun2],
 sections:[[S0,'The Old State Road'],[LEGS.bridge.a,'Ascension Bridge'],[LEGS.town.a,'Downtown'],[M.kess,'Kessler Street'],[M.harb,'The Harbour Front'],[M.coast,'The Presidio Shore'],[M.emb,'The Embarcadero'],
  [M.deck,'Ascension Bridge'],[M.tun1[0],'Blackwood Pass'],[FINISH-560,'Redwood Academy']],
 air:s=>airAt(s),sky:'night'};
// The campus (../../docs/CAMPUS.md: x east, y north, z up, metres from the armillary sphere in the quad) in this world: Keep Up's (campus = (-1 - x,
// -65 - y), turned half round), as Virgo has it
const campusAt=(X,Y,Z=0)=>KROAD.toS([-1-X,-65-Y,Z]);
const toCampus=(x,y)=>[-1-x,-65-y];
const campusH=H=>H+PI;                            // a campus heading (0 north, clockwise) in this world
const campus=campusAt(0,0);
const skyline=[1600,5750];                        // the middle of downtown, for the glow of the city in the sky
// what of Keep Up's world this page leaves out, and where: Kessler Street beyond Altair is the transplanted street (KX.j in line.js); the docks, the
// inner harbour and the Presidio are this page's (the same region Aries leaves out of its copy of the city: ../aries/world.js CITYMASK), and
// anything standing on this page's own carriageways
const KMASK=(()=>{const O=KROAD.kAt(8745),hk=KROAD.kHeading(8745),FW=[sin(hk),cos(hk)],RT=[FW[1],-FW[0]];
 const lap=(x,y)=>{const dx=x-O[0],dy=y-O[1];return [dx*RT[0]+dy*RT[1],dx*FW[0]+dy*FW[1]-272]};
 const C=16,G=new Map(),own=i=>{const t=TAGS[i];return t.ku==null&&!t.head&&t.hw==null&&!(t.as!=null&&t.as>=2345)};
 for(let i=0;i<track.length;i+=2)if(own(i)){const p=track[i],k=floor(p[0]/C)*8192+floor(p[1]/C);(G.get(k)||G.set(k,[]).get(k)).push(i)}
 const near=(x,y)=>{let d=1e9,b=0;const i=floor(x/C),j=floor(y/C);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=G.get((i+a)*8192+j+c);if(l)for(const s of l){const p=track[s],e=hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=s}}}return [d,b+roadStart]};
 const harbour=(x,y)=>{const [u,v]=lap(x,y);return u>=175&&v>-1267&&y>4925};
 const keep=(x,y)=>{if(harbour(x,y))return false;const [d,s]=near(x,y);return !(d<roadWide(s)+.6)};
 return {lap,near,harbour,keep}})();
const chunks=[],beacons=[],dots=[],banks=[],parked=[],HOME_CARS=[];
// the nearest metre of the whole line (every leg) to a point, within R metres: [distance, s], or [1e9, roadStart-1]
const NEARALL=(()=>{const C=16,G=new Map();for(let i=0;i<track.length;i+=2){const p=track[i],k=floor(p[0]/C)*8192+floor(p[1]/C);(G.get(k)||G.set(k,[]).get(k)).push(i)}
 return (x,y,R=12)=>{let d=1e9,b=-1;const i=floor(x/C),j=floor(y/C),n=ceil(R/C);for(let a=-n;a<=n;a++)for(let c=-n;c<=n;c++){const l=G.get((i+a)*8192+j+c);if(l)for(const m of l){const p=track[m],e=hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=m}}}
  if(b>=0&&b+1<track.length){const p=track[b],q=track[b+1],e=hypot(q[0]-x,q[1]-y);if(e<d){d=e;b++}}if(b>0){const q=track[b-1],e=hypot(q[0]-x,q[1]-y);if(e<d){d=e;b--}}return [d,b+roadStart]}})();
// a point is clear of the drivable road (every leg) by `pad` metres
const clearOfRoad=(x,y,pad=1)=>{const [d,s]=NEARALL(x,y,24);return d>=roadWide(s)+pad};
// the audit (#audit only): faces in the road, on a grid of the whole line
const AUDIT=(()=>{const near=(x,y)=>NEARALL(x,y,12);
 const hits=[],seen=new Set(),off={n:0,v:[]};
 // each face is sampled over its area (about a metre apart): a hit is a sample inside the drivable width between 0.4 and 3 m over the road
 function tri(A,B,C,src,k,dz){const e=max(hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),hypot(C[0]-A[0],C[1]-A[1],C[2]-A[2]),hypot(C[0]-B[0],C[1]-B[1],C[2]-B[2]));const n=min(40,max(1,ceil(e)));
  for(let a=0;a<=n;a++)for(let b=0;a+b<=n;b++){const u=a/n,v=b/n,w=1-u-v,x=A[0]*w+B[0]*u+C[0]*v,y=A[1]*w+B[1]*u+C[1]*v,z=A[2]*w+B[2]*u+C[2]*v+dz;
   const [d,s]=near(x,y);if(s<roadStart||d>12)continue;const h=z-height(s);if(src==='ku'&&d<2&&off.v.length<4000)off.v.push(h);
   if(d>roadLimit(s)-.25||h<.4||h>3)continue;const key=src+k+'|'+round(s/5);if(seen.has(key))return;seen.add(key);
   if(hits.length<800)hits.push({s:round(s),x:+d.toFixed(1),h:+h.toFixed(1),src,k,ext:+e.toFixed(1),leg:tagAt(s).leg});return}}
 function face(P,src,k,dz=0){tri(P[0],P[1],P[2],src,k,dz);if(P.length>3)tri(P[0],P[2],P[3],src,k,dz)}
 return {face,near,hits,off}})();
// ---------- what is drawn where ----------
// Everything built while ZONE is [from, to] is drawn only while the car is between those metres (and near enough: each piece has its own reach).
const ZN={all:[-1e9,1e9]};for(const k in LEGS)ZN[k]=[LEGS[k].a-2500,LEGS[k].b+2500];
let ZONE=ZN.all;
const shown=(o,s)=>!o.zone||s>=o.zone[0]&&s<o.zone[1];
// ---------- surfaces ----------
const NL=12,N1=v=>Number(v).toFixed(3);
const noiseGL=`float h1(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.7);}
float sq(float a){return a*a;}
const vec2 CITY=vec2(1600.,5750.);`;
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co;flat out int k;
void main(){w=a;v=b;co=c.rgb;k=int(c.a);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,co;flat in int k;
uniform sampler2D road,forest,bark,signs,hall;
uniform vec3 eye,hp,hdir,amb,fogc,sund,sunc;uniform vec4 car,lp[${NL}];uniform vec3 lc[${NL}];uniform float brake,time,day,dap;uniform vec4 fogd;uniform vec2 mist;
out vec4 frag;
${noiseGL}
// the low sun through the trunks: bands of light and shadow lying along the sun's way across the ground, broken where a crown is in the way
float shafts(vec3 w){vec2 sd=normalize(sund.xy+1e-4),pp=vec2(-sd.y,sd.x);float a=dot(w.xy,pp)/2.6,b=dot(w.xy,sd)/34.;
 float n=h1(vec2(floor(a),floor(b+.37*h1(vec2(floor(a),7.))))),e=fract(a);return mix(1.,smoothstep(.52,.6,n)*smoothstep(0.,.18,e)*smoothstep(1.,.82,e)*.9+.1,dap);}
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
float shf=shafts(w);vec3 sun=sunc*max(0.,dot(N,sund))*shf;
vec3 light=amb*moon+sun+LT+hc*HL*(k==2||k==15?.9:max(.12,-dot(N,hdir)*.8+.25));
bool done=false;
if(k==1){
 float x=v.x,y=v.y,L=co.r,W=co.b;
 float u=grit,b=texture(road,vec2(x*.852,y*.064)).r;
 // this page's own road: the old state road a country road (its last stretch, on the head, a street), Kessler Street, the docks and the harbour front
 // streets, the bore and the shore a country road again, the way down to the Embarcadero a street
 float fr=1.,mt=0.,cr=step(${N1(LEGS.tunnel.a)},y)*(1.-step(${N1(LEGS.emb.a)},y))+(1.-step(${N1(OLD_CITY)},y));
 float st=1.-cr,br=0.;
 float tn=step(${N1(BORE[0])},y)*step(y,${N1(BORE[1])});
 float dr=0.,ln=0.;
 float wtr=max(.0,(u*.78+grain*.22-.53)*3.)*(1.-.85*tn);
 float rou=.40+.61*u+.22*grain+.18*b;
 vec2 D=vec2(x-car.x,y-car.y);
 float refl=(.31+wtr*.79)*(1.-.6*tn);
 vec3 alb=mix(vec3(.132,.158,.204),vec3(.18,.183,.19),tn);
 alb*=1.-.49*smoothstep(L+.1,W,abs(x))*(1.-st);
 float width=max(.012,fwidth(x)),ax=abs(x);
 float yel=(1.-smoothstep(.052-width*.4,.061+width,abs(ax-.123)))*(1.-dr)*(1.-mt);
 float line=(1.-smoothstep(.06-width*.4,.071+width,abs(ax-L-.15)))*(1.-st)*(1.-dr)*(1.-mt);
 float broken=br*step(mod(y,9.),3.)*(1.-smoothstep(.05,.08+width,abs(ax-3.75)));
 float wear=.45+.65*smoothstep(.3,.62,u*.6+b*.4);
 alb=mix(alb,vec3(.9,.60,.161),yel*.83*wear);
 alb=mix(alb,vec3(.61,.66,.68),max(line,broken)*wear);
 // street: gutter, patched trenches, iron covers, the level crossing; stop bars
 float gut=st*smoothstep(W-.5,W-.42,ax);alb*=1.-.35*gut;
 float patchy=st*step(.62,h1(vec2(floor((x+2.)/2.8),floor(y/17.))))*step(.12,h1(vec2(floor(y/17.),3.)));alb*=1.-.3*patchy;
 float seam=st*smoothstep(.1,.0,abs(x-3.1-.14*sin(y*.21)))*.5+(1.-st)*br*smoothstep(17.86,17.99,mod(y,18.))*.8;alb*=1.-.45*seam;
 vec2 mh=vec2(x-1.9,mod(y+9.,61.)-30.);float mr=length(mh);alb=mix(alb,vec3(.06,.065,.075)*(1.+.6*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.))),st*smoothstep(.47,.44,mr));
 float stop=(step(abs(abs(y-262.)-11.5),.22)*step(0.,-x*sign(y-262.))+step(abs(abs(y-470.)-9.),.22)*step(0.,-x*sign(y-470.)))*(1.-fr);alb=mix(alb,vec3(.6,.62,.64),stop*wear*step(ax,W-.4));
 float zeb=step(abs(abs(y-262.)-14.2),1.1)*step(.5,fract(x*.72))*(1.-fr);alb=mix(alb,vec3(.58,.6,.62),zeb*wear*step(ax,W-.3));
 float rx=y-352.-x*.16,rail=smoothstep(.05,.03,abs(abs(abs(rx)-2.1)-.72))*st*(1.-fr);alb=mix(alb,vec3(.05,.052,.06),st*(1.-fr)*smoothstep(3.6,3.4,abs(rx))*.6);
 // old bridge deck joints, tunnel dust, leaves and needles on the pass, worn setts in the lane
 float pass=smoothstep(3070.,3110.,y)*(1.-dr),lv=texture(bark,vec2(x*.31,y*.21)).r*texture(road,v*.41).r;
 alb=mix(alb,vec3(.16,.085,.045),pass*smoothstep(.3,.42,lv)*smoothstep(L-2.2,W-.2,ax)*.8);
 vec2 sv=vec2(x/.17,y/.11);sv.x+=mod(floor(sv.y),2.)*.5;float sf=max(fwidth(sv.x),fwidth(sv.y));
 vec2 sf2=fract(sv);float joint=max(smoothstep(.86,.95,sf2.x),smoothstep(.82,.95,sf2.y))*(1.-smoothstep(.3,.9,sf));
 alb=mix(alb,vec3(.15,.145,.15)*(.65+.7*h1(floor(sv))*(1.-smoothstep(.3,.9,sf))),ln);alb*=1.-.6*joint*ln;
 alb=mix(alb,vec3(.1,.105,.115),dr*(1.-ln)*.5);
 float lanes=exp(-sq((abs(ax-L*.5)-.87)/.34))*.1*(1.-ln);
 vec3 a2=amb*1.18+sunc*max(0.,sund.z)*.95*shf+sunc*.06*shf*dap;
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
 col=co*(.5+.2*step(.75,u.y))*(.6-.3*N.x)*(1.+2.2*day)*(amb*.3+.7)+mix(vec3(.04,.032,.026)*(1.+2.2*smoothstep(3500.,4600.,fogd.w)),on*lamp*panes*(1.-.8*day),shimmer);done=true;
}else if(k==12){
 // Bay water, with light columns that run toward the viewer from the city shore
 vec2 e=w.xy-eye.xy;float az=atan(e.y,e.x);
 float n=texture(road,w.xy*.032+vec2(.0,time*.002)).r,m=texture(road,vec2(w.y*.011,w.x*.074)).r,f=texture(road,vec2(w.y*.21,w.x*.9)).r;
 float cell=az*43.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.45,h);
 float brk=smoothstep(.42,.8,m*.55+f*.6+.16*sin(w.x*.35+n*9.));
 float ahead=smoothstep(-.1,.7,dot(e/d,normalize(CITY-eye.xy)))*smoothstep(3200.,1400.,length(w.xy-CITY));
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.8,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m+.08*sin(w.x*.28+w.y*1.22+n*4.1)*exp(-d/160.));
 col+=lampc*colm*brk*ahead*.6+vec3(.26,.15,.06)*ahead*(.3+.5*m)*smoothstep(2600.,900.,length(w.xy-CITY));col=mix(col,fogc*(.8+.5*n)+sunc*.05*pow(max(0.,dot(normalize(vec3(-e,0.)/d),vec3(sund.xy,0.))),8.),day*.85);done=true;
}else if(k==19){
 // the open sea off the coast road: swell, a little moon on it, and at dawn the sky in it and the sun's road on it
 vec2 e=w.xy-eye.xy;float n=texture(road,w.xy*.012+vec2(.0,time*.002)).r,m=texture(road,vec2(w.y*.006,w.x*.05)+time*.001).r,f=texture(road,w.xy*.09+time*.004).r;
 float gl=pow(max(0.,dot(normalize(e),normalize(sund.xy+1e-4))),14.)*(.4+.9*f*m);
 float fr=pow(1.-clamp(abs(eye.z-w.z)/max(d,1.),0.,1.),5.);
 col=co*(.3+n*.4+.25*m)*amb*.32+fogc*(.35+.9*fr)*(.7+.5*n)+vec3(.035,.045,.06)*f*(1.-fr);
 col+=vec3(.07,.09,.15)*(.6+1.9*fr)*(.55+.9*n*m)+vec3(.55,.6,.72)*step(.992,h1(floor(w.xy*.9)+floor(time*3.)))*fr*exp(-d/700.);   // starlight and sky glow on the swellcol=mix(col,fogc*(.75+.45*n)+fogc*.4*fr,day*.8)+(sunc*.12+vec3(.9,.55,.3)*.12*day)*gl;done=true;
}else if(k==14){
 // Mountain: faceted rock where it is steep, duff, moss and grass where it lies back.
 vec2 p=N.z>.82?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,s2=texture(bark,vec2(p.y,p.x)*.09).r,t3=texture(road,p*.23).r,t4=texture(road,p*.047).r,t5=texture(road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 vec3 duff=mix(vec3(.07,.085,.06),vec3(.14,.1,.068),smoothstep(.38,.6,a*.5+t3*.5))*(.45+.7*t3+.35*t5);
 col=mix(rock,duff,smoothstep(.56,.74,N.z+(a-.5)*.34))*co;
}else if(k==15){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==52){
 // open ground by moonlight (Conrad's mountain, the headland, the coast): dry gold-grey grass in tufts and streaks, dark patches of coyote brush
 // and duff, rock where it is steep. co.r brightness, co.g how much scrub, co.b sand (the beach)
 vec2 p=N.z>.8?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,b=texture(road,w.xy*.0107+.3).r,t3=texture(road,w.xy*.23).r,t5=texture(road,w.xy*.83).r,st=texture(bark,vec2(w.x*.9+w.y*.4,w.y*.11-w.x*.05)).r;
 float f1=texture(road,w.xy*vec2(.9,.35)+vec2(w.y*.05,0.)).r,f2=texture(road,w.yx*vec2(1.7,.6)).r;      // blades and tufts, close to
 vec3 grass=mix(vec3(.25,.215,.15),vec3(.37,.32,.22),smoothstep(.25,.75,a*.55+t3*.45))*(.72+.36*t5)*(.85+.3*st);
 grass*=mix(1.,.62+.7*f1*f2,1.-smoothstep(25.,90.,d));
 // the road picture is bright on average, so patches are cut from the difference of two lookups (about zero on average)
 float nz=b*.5+a*.3+t3*.3-(texture(road,w.yx*.0093+.47).r*.5+texture(road,w.yx*.041+.2).r*.3+texture(road,w.yx*.19+.6).r*.3);
 grass=mix(grass,vec3(.17,.17,.12)*(.75+.5*t3),smoothstep(-.08,-.22,nz)*.4);           // a little greener in the hollows
 float sc=smoothstep(.10-.3*co.g,.24-.3*co.g,nz);
 vec3 scrub=mix(vec3(.08,.095,.07),vec3(.15,.165,.11),t3)*(.6+.8*t5);
 vec3 sand=mix(vec3(.25,.235,.21),vec3(.32,.30,.26),a)*(.8+.3*t5);
 float s2=texture(bark,vec2(p.y,p.x)*.09).r,t4=texture(road,p*.047).r,t6=texture(road,p*.013).r;
 vec3 rock=mix(vec3(.2,.205,.22),vec3(.40,.37,.33),s2)*(.4+.8*texture(road,p*.23).r)*(.55+.8*t4)*(.7+.5*t6)*(1.-.18*smoothstep(.8,1.,sin(w.z*1.7+t4*11.+a*6.)));
 vec3 g=mix(mix(grass,scrub,sc),sand,clamp(co.b,0.,1.));
 col=mix(rock,g,smoothstep(.55,.74,N.z+(a-.5)*.3))*co.r;
}else if(k==16){
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,s3=texture(road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*s3);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));done=true;
}else if(k==18){
 // The Academy asleep: the facade sheet with its windows gone dark unless the vertex colour says somebody is up
 vec3 q=texture(hall,v).rgb;float gl=smoothstep(.1,.42,q.r-q.b*1.35)*smoothstep(.3,.5,q.r);
 vec3 dark=mix(q,vec3(.035,.05,.085)*(.6+q.g),gl);col=mix(dark,q,max(step(.95,co.b)*(1.-smoothstep(.8,1.,day)),smoothstep(.8,1.,day)))*min(co,vec3(.94));
 if(day>.8){float lit=step(.95,co.b);col=mix(col,q*vec3(.42,.36,.3),gl*lit*smoothstep(.8,1.,day));}   // by day the rooms are glass, not lamps
 col+=q*vec3(1.,.62,.32)*.34*exp(-max(0.,w.z-260.)*.16)*(1.-gl);
 if(co.b>=.95){col=q*(light+.4)+q*gl*1.15*(1.-.85*smoothstep(.8,1.,day));done=true;}
}else if(k==20){
 // Brick works: piers, sills and steel sash, most of it dark, some panes broken or painted over
 vec2 B=vec2(4.4,4.3),u=fract(v/B),id=floor(v/B);float r=h1(id+floor(co.r*91.));
 col=bricks(v,co);float f=max(fwidth(v.x),fwidth(v.y));
 float in1=step(.17,u.x)*step(u.x,.83)*step(.26,u.y)*step(u.y,.82),sill=step(.14,u.x)*step(u.x,.86)*step(.21,u.y)*step(u.y,.26),pier=step(u.x,.07)+step(.93,u.x);
 col*=1.+.25*pier;col=mix(col,vec3(.3,.29,.28)*(.6+.5*grit),sill);
 vec2 g=fract(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.)),gi=floor(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.));float bar=max(step(.9,g.x),step(.88,g.y))*(1.-smoothstep(.05,.16,f));
 float q=h1(gi+id*7.);vec3 gls=mix(vec3(.03,.04,.06),vec3(.07,.09,.1),q)*(.7+.8*step(.86,q));
 float on=step(.9,r);vec3 em=on*mix(vec3(.75,.5,.2),vec3(.35,.55,.55),step(.95,r))*(.35+.5*q)*(1.-.5*u.y);
 col=mix(col,mix(gls,vec3(.05,.052,.055),bar),in1);col=col*light+em*in1*(1.-bar)*.8*(1.-.85*day);done=true;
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
float fog=smoothstep(fogd.x,fogd.y,d)*.94;fog=max(fog,mist.x*smoothstep(.5,mist.y,d));
if(k==7||k==9)fog*=.6;
if(k>=11&&k<=13||k==17||k==30)fog=smoothstep(120.,fogd.w,d)*.86;
if(k==14)fog=mix(fog,smoothstep(30.,fogd.w*.42,d)*.95,.72);
if(k==52)fog=mix(fog,smoothstep(40.,fogd.w*.55,d)*.9,.6);
if(k==15)fog=mix(fog,smoothstep(24.,fogd.w*.4,d)*.95,.72);
if(k==17)fog*=.45;
// ground mist pools below the eye on the pass
if(k!=1&&k!=7&&k!=9&&k!=17&&k!=30&&k!=11&&k!=12&&k!=13)fog=max(fog,fogd.z*smoothstep(2.,-16.,w.z-eye.z+3.)*smoothstep(26.,130.,d));
fog=max(fog,mist.x*smoothstep(.5,mist.y,d));
frag=vec4(mix(col,fogc,fog),1.);}`);
// ---------- build ----------
function buildRoad(){
 let a=[];
 let q=(A,B,C,D,col,k=0,uv=[0,0,1,1])=>{const [x,y,r,b]=uv;
  for(const [w,u,v] of [[A,x,y],[B,r,y],[C,r,b],[A,x,y],[C,r,b],[D,x,b]])a.push(w[0],w[1],w[2],u,v,col[0],col[1],col[2],k)};
 // closes the geometry so far into one draw; `view` is how far away it is still worth drawing
 function put(view=300){if(!a.length)return;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){let v=a[i+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v}
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(new Float32Array(a));attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20);
  chunks.push({vao,n:a.length/9,c:mul(add(lo,hi),.5),r:hypot(...sub(hi,lo))*.5,view,zone:ZONE});gl.bindVertexArray(null);a=[]}
 // #audit (pisces-build's check, docs/polish/tools/pisces-build/audit.mjs): every face that stands in the drivable road, 0.35 to 5 m up, this page's or Keep Up's
 const AUD=/audit/.test(location.hash)?AUDIT:null;if(AUD){const q0=q;q=(A,B,C,D,col,k=0,uv)=>{AUD.face([A,B,C,D],'own',k);q0(A,B,C,D,col,k,uv)}}
 const K=kit(q);K.put=put;K.raw=(w,u,v,c,k)=>a.push(w[0],w[1],w[2],u,v,c[0],c[1],c[2],k);
 const T=performance.now(),step=n=>{(window.__BT=window.__BT||[]).push([n,round(performance.now()-T)]);if(testing)console.log('build',n,round(performance.now()-T))};
 // Keep Up's world, Keep Up's own (pku.js): the bridge, Ascension Head with Leo's island and the old state road's cutting and bore, downtown with
 // Harbour Heights' ways, the tunnels, the pass, Summit Gas and the school; told what this page has of its own (KMASK) and how to light it (kHost)
 kHost();
 const info=KROAD.build();if(testing)console.log('kroad',JSON.stringify(info));step('kroad');
 // the far world (its land is the map's: this page lays the harbour's ground from it), told where this road's own land is
 FWD.roads.pisces=(()=>{const o=[];for(let i=0;i<track.length;i+=25)o.push(toCampus(track[i][0],track[i][1]));return o})();
 if(typeof FARWORLD==='object')FARWORLD.init('pisces',{frame:FWFRAME});
 // this page's own legs (legs.js), each in its own zone
 buildLegs(K);step('legs');
 // this page's own paved road and what runs along its edge, 60 m at a time (Keep Up's road, the head and Harbour Heights' ways are Keep Up's own)
 for(let s0=2*ceil((roadStart+4)/2);s0<trackEnd-2;s0+=60){ZONE=[s0-900,s0+960];
  for(let s=s0;s<min(s0+60,trackEnd-2);s+=2)roadside(K,s);
  put(LEG_VIEW(s0))}
 ZONE=ZN.all;
 atTheGate(K);K.put(300);step('gate');
 // Keep Up's parked cars (Summit Gas, the car park, the town's kerbs) stand on this road; its Friday cars at Altair's kerbs have gone home
 for(const c of KROAD.cars){if(c.ku!=null&&c.ku>8850&&c.ku<8990)continue;let s=0,b=1e18;for(let i=0;i<track.length;i+=3){const d=(track[i][0]-c.p[0])**2+(track[i][1]-c.p[1])**2;if(d<b){b=d;s=i+roadStart}}HOME_CARS.push({...c,s})}
 // parked cars have no body to hit (racekit draws them only): where one stands inside the drivable width, the edge comes in to clear it, so nothing is driven through
 // (Kessler Street's kerbside cars stand 0.5 m inside it); one standing in the road itself is taken away
 {const gone=new Set();for(const c of [...HOME_CARS,...PARK_HERE]){const [d,s]=AUDIT.near(c.p[0],c.p[1]);if(s<roadStart||d>roadLimit(s)+1.2)continue;
   if(d<2.4){gone.add(c);continue}const e=d-1.2;for(let j=-16;j<=16;j++){const i=round(s-roadStart)+j;if(i<0||i>=WID.L.length)continue;WID.L[i]=min(WID.L[i],mix(e,WID.L[i],sm(5,16,abs(j))))}}
  for(const A of [HOME_CARS,PARK_HERE])for(let i=A.length-1;i>=0;i--)if(gone.has(A[i]))A.splice(i,1)}
 // Briggs's torch along the top floor of North Hall, the boys' house: the windows at its south end, over the car park's west wall
 torchPath=[campusAt(-31.8,-20.06,8.95),campusAt(-24.6,-20.06,8.95)];
 hooks()
}
const LEG_VIEW=s=>{const t=tagAt(s);return t.leg==='coast'||t.leg==='harb'?900:t.leg==='old'?600:420};
// The paved surface and whatever runs along its edge, where the road is this page's own.
const ownRoad=t=>t.ku==null&&!t.head&&t.hw==null&&!(t.as!=null&&t.as>=2345);
function roadside(K,s){
 const t=tagAt(s);if(!ownRoad(t)||!ownRoad(tagAt(s+2)))return;
 const b=s+2,W=roadWide(s),W2=roadWide(b),L=roadLimit(s),L2=roadLimit(b),z=CITY_LEGS.has(t.leg)?.03:0;
 // co carries the limit and the paved half width to the shader
 const R=(x0,x1)=>{const P=[[s,x0*W,L,W],[s,x1*W,L,W],[b,x1*W2,L2,W2],[b,x0*W2,L2,W2]];for(const i of [0,1,2,0,2,3]){const [t,x,l,w]=P[i];K.raw(at(t,x,z),x,t,[l,0,w],1)}};
 R(-1,0);R(0,1);
 legSide(K,s)}
const CITY_LEGS=new Set(['kess','emb','harb']);
// ---------- every frame ----------
// The air and the light. Each leg has its own fog and its own ambient light at night (AIR, legs.js); the clock (clockAt, legs.js) brings the dawn
// over all of it: the sky lightens behind the hills on the shore from twenty to five, is grey on the bridge, and the sun is up at eighteen minutes past
// seven, on the pass, where the road comes out of the trees. Keep Up's world is lit with the same light (kHost).
// the sun this morning: low in the east-north-east of the campus (Keep Up's world: its heading 250), where the top of the pass looks into it as the
// road comes out of the trees; ../../opening/monday.js has it from the right of its first picture too
const SUNXY=[sin(250*PI/180),cos(250*PI/180)];
// how the dawn has got on at clock minute t: tw 0 at night to 1 at sunrise (a table: a glow behind the hills on the shore, grey on the bridge, not quite
// grey at the second tower, dim in the trees at seven, day at 7:18); up: the sun's own light; el: its height over the horizon (the far hills are about .06)
const TW=[[0,0],[270,.02],[300,.05],[345,.1],[365,.25],[383,.44],[400,.57],[414,.66],[422,.72],[430,.86],[437,1],[1e4,1]];
function dawnAt(t){let tw=1;for(let i=1;i<TW.length;i++)if(t<=TW[i][0]){const [a,p]=TW[i-1],[b,q]=TW[i];tw=mix(p,q,(t-a)/(b-a));break}
 return {tw,glow:sm(265,420,t),up:sm(420,428,t),el:clamp(-.04+(t-420)*.0085,-.05,.15)}}   // the sun clears the ridge as Vera comes out of the last tunnel
let LIT=null;                                         // this frame's light, for the sky, the kit (airAt), Keep Up's world and the people
// the far world's light: night, coming up to the dawn's (its hills were black slabs at 6:40 under the night preset), and short in the strait's fog bank
function farLight(L,fogc){const N=FARWORLD.PRESET.night,D=FARWORLD.PRESET.dusk,k=sm(.15,.85,L.day);
 const hz=mul(fogc,1-.22*k);   // the morning haze on far land, toned (at 7:16 the far slopes came up white as snow)
 return {preset:'night',hazeA:hz,hazeS:hz,night:1-sm(.35,.9,L.day),sunC:lerp(N.sunC,mul(D.sunC,.38),k),amb:lerp(N.amb,mul(L.amb,.8),k),sun:[L.sund[0],L.sund[1],max(.08,L.sund[2])],vis:mix(N.vis,16000,k)*(1-.95*L.mist[0]),hh:mix(500,700,k)}}
function lightAt(s){
 const t=clockAt(s),D=dawnAt(t),tnl=tunnelAt(s,(a,b)=>sm(a-10,a+14,s)*(1-sm(b-30,b+2,s)));
 const A=legAir(s);let {fogc,fd,amb,far}=A,mist=A.mist||[0,10],gd=A.ground||0;
 // the dawn: less of it inside a tunnel
 const k=D.tw*(1-.85*tnl),sky=skyCols(t);
 fogc=lerp(fogc,mul(sky.hor,.92),k*.92*(1-.5*mist[0]));amb=lerp(amb,sky.amb,k);fd=[mix(fd[0],max(fd[0],30),k*(1-mist[0])),mix(fd[1],max(fd[1],1500),k*(1-mist[0]))];far=mix(far,max(far,4200),k);gd*=1-.5*k;
 {const g=sm(436,439,t);fd=[mix(fd[0],4,g*.5),mix(fd[1],1400,g)]}
 fogc=mul(fogc,1-.38*sm(428,437,t)*(1-mist[0]));   // the low sun's haze over the bay: warm, never a white sheet   // the morning haze in the trees at the Academy, warm, as the gates have it (opening/monday.js)
 // the sun: a low, warm one, not a glare (its light on things is under half of what it was; its disc is small and soft, skyPr)
 const sund=[SUNXY[0]*cos(D.el),SUNXY[1]*cos(D.el),max(.02,sin(D.el)+.03)],sunc=mul([1.9,1.25,.7],D.up*(1-tnl));
 return {t,D,tnl,fogc,fd,amb,far,mist,gd,sky,sund,sunc,day:k}}
// colours of the sky at clock minute t: zenith, horizon, the glow over the sun, and the ambient light the dawn gives
const stops=(T,a)=>{for(let i=1;i<T.length;i++)if(a<=T[i][0])return lerp(T[i-1][1],T[i][1],sm(T[i-1][0],T[i][0],a));return T[T.length-1][1]};
const ZEN=[[0,[.012,.016,.03]],[.22,[.04,.06,.15]],[.45,[.13,.15,.30]],[.7,[.27,.33,.56]],[1,[.30,.37,.56]]];
const HOR=[[0,[.04,.045,.065]],[.22,[.12,.13,.24]],[.45,[.52,.44,.58]],[.7,[.80,.54,.48]],[1,[.62,.56,.52]]];   // the horizon at sunrise: warm, not white
const GLW=[[0,[.10,.06,.06]],[.3,[.40,.22,.30]],[.6,[1.0,.46,.32]],[1,[.7,.46,.26]]];
const AMBD=[[0,[.9,1.0,1.25]],[.3,[1.05,1.05,1.35]],[.55,[1.45,1.3,1.45]],[.8,[2.0,1.7,1.55]],[1,[2.9,2.5,2.1]]];
function skyCols(t){const D=dawnAt(t),a=D.tw;return {zen:stops(ZEN,a),hor:stops(HOR,a),glow:mul(stops(GLW,a),D.glow),amb:stops(AMBD,a)}}
const airAt=s=>{const L=LIT&&abs(LIT.s-s)<5?LIT:lightAt(s);return [min(L.fd[1]*1.1,L.mist[0]>.4?40:2000),...L.fogc]};
const DOTZ=[];                                        // [from index, to index, zone] of the far lights
// Keep Up's world in this page's light: its air, this page's sky (and in its mirrors), the dawn on its stone and its trees, its lamps dimmed by day,
// the car's lamps where the car is; and off Keep Up's road, everything of it drawn by distance and view (setOpen) with the mirror under this road
const KF={s:0,x:0,yaw:0};
function kHost(){const H=KROAD.HOST;
 H.head=1;H.shut=1;H.keep=KMASK.keep;H.openR=[4300,1e9];   // off Keep Up's road (the mountain, the docks, the harbour, the shore) its pieces seen from the head, the bridge and the town, not its climb's backdrops
 
 // the one huge dark sheet under the town is cut and laid again in 100 m tiles where the town is kept, so the harbour shows where this page has it
 const kuCross=(b,t,pad=2)=>{const e=max(hypot(b[t]-b[t+9],b[t+1]-b[t+10]),hypot(b[t]-b[t+18],b[t+1]-b[t+19]),hypot(b[t+9]-b[t+18],b[t+10]-b[t+19])),n=min(10,max(1,ceil(e/(pad>10?10:4))));
  for(let u=0;u<=n;u++)for(let v=0;u+v<=n;v++){const w=n-u-v,x=(b[t]*w+b[t+9]*u+b[t+18]*v)/n,y=(b[t+1]*w+b[t+10]*u+b[t+19]*v)/n,[d,s]=NEARALL(x,y,pad+16);if(d<roadWide(s)+pad)return true}return false};
 H.drop=(b,t)=>{
  if((b[t+8]===21||b[t+8]===20)&&kuCross(b,t,60))return true;   // Keep Up's distant city walls stand beside this road where it runs (on and by the bridge deck, a hut with lit windows) and its flat far hills across it (the old road): not here
  const big=max(abs(b[t]-b[t+9]),abs(b[t]-b[t+18]),abs(b[t+1]-b[t+10]),abs(b[t+1]-b[t+19]))>1500;if(!big&&/audit/.test(location.hash)&&KMASK.keep((b[t]+b[t+9]+b[t+18])/3,(b[t+1]+b[t+10]+b[t+19])/3)!==false)AUDIT.face([[b[t],b[t+1],b[t+2]],[b[t+9],b[t+10],b[t+11]],[b[t+18],b[t+19],b[t+20]]],'ku',b[t+8],PZ);return big};
 H.more=({K,cityZ,shoreY,BRI_X,keepPt})=>K.group({far:9000,flat:1,bay:1},()=>{let n=0;for(let x=BRI_X-3200;x<BRI_X+4200;x+=100)for(let y=shoreY(0);y<shoreY(0)+3400;y+=100){if(!keepPt(x+50,y+50))continue;
  K.q([x,y,cityZ-.45],[x,y+100,cityZ-.45],[x+100,y+100,cityZ-.45],[x+100,y,cityZ-.45],[.05,.055,.075],20);if(++n%80===0)K.put()}});
 H.air=()=>{const L=LIT;return [0,min(L.fd[1]*1.3,L.mist[0]>.4?60:3000),...L.fogc]};
 H.sky=(air,m)=>{const R=v=>m?sub(v,mul(m,2*dot(v,m))):v;skyDraw(KF.s,LIT,R)};
 H.light=u=>{const L=LIT;if(u.hfog)gl.uniform1f(u.hfog,L.mist[0]*(1-L.tnl));if(u.hnite)gl.uniform1f(u.hnite,clamp(1-L.day*1.6,0,1));if(u.hday){gl.uniform4f(u.hday,...mul(L.sunc,.6),clamp(L.day*1.15,0,1));gl.uniform3fv(u.hsun,L.sund);gl.uniform3fv(u.hamb,mul(L.amb,.42))}};
 H.halo=v=>{if(v.hdim)gl.uniform1f(v.hdim,.85*sm(.5,1,LIT.day))};
 H.lamp=()=>{const h=heading(KF.s)+KF.yaw,p=at(KF.s+1.9,KF.x,.72);return [KROAD.toK(p),unit([sin(h),cos(h),grade(KF.s)-.015])]};
 H.planeOwn=()=>{const s=KF.s+10,g=grade(s),h=heading(s),n=unit([-sin(h)*g,-cos(h)*g,1]),p=KROAD.toK(at(s));return [...n,dot(n,p)]}}
function kDraw(s,x,yaw,t,brake,on){const H=KROAD.HOST,T=tagAt(s);KF.s=s;KF.x=x;KF.yaw=yaw;
 const lt=on>.999?max(t,11.1):10.6+.44*on;
 if(T.ku!=null){KROAD.setOpen(false);H.carS=undefined;H.plane=null;const ku=T.ku+T.dir*(s-round(s));KROAD.frame(ku,T.dir>0?x:-x,yaw,-1e4,0,0,lt,brake,T.dir)}
 else{KROAD.setOpen(true);H.carS=-1e5;H.plane=H.planeOwn;KROAD.frame(6000,0,yaw,-1e4,0,0,lt,brake,1)}
 if(!warmed&&KROAD.ready){warmed=true;KROAD.warm()}}
let warmed=false;
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 const L=lightAt(s);L.s=s;LIT=L;const {fogc,fd,amb,far,tnl}=L;
 const on=lampsOn(s)*(1-.82*sm(423,437,L.t));
 kDraw(s,x,yaw,t,brake,on);
 torch(t);
 const u=use(envPr,['road','forest','bark','signs','hall']);
 gl.uniform4f(u.car,x,s,yaw,on);gl.uniform1f(u.dap,sm(M.tun2[1],M.tun2[1]+90,s)*(1-sm(FINISH-100,FINISH-10,s))*L.D.up);gl.uniform1f(u.brake,brake);gl.uniform1f(u.time,t);gl.uniform1f(u.day,L.day);gl.uniform3fv(u.sund,L.sund);gl.uniform3fv(u.sunc,L.sunc);gl.uniform2fv(u.mist,L.mist);
 gl.uniform3fv(u.amb,amb);gl.uniform3fv(u.fogc,fogc);gl.uniform4f(u.fogd,fd[0],fd[1],L.gd,far);
 const H=heading(s)+yaw,p=at(s+1.9,x,.72),dir=unit([sin(H),cos(H),grade(s)-.015]);gl.uniform3fv(u.hp,p);gl.uniform3fv(u.hdir,dir);
 // the lamps that matter here: nearest first, fading in and out at the edge of their reach; street lamps go out with the day
 const mid=at(s+22,0,4),near=[],off=1-sm(.55,.85,L.day);for(const l of beacons)if(l.l&&abs(l.s-s)<150&&shown(l,s)){const d=hypot(...sub(l.p,mid));if(d<84)near.push([d,l])}
 near.sort((a,b)=>a[0]-b[0]);const P=new Float32Array(NL*4),C=new Float32Array(NL*3),edge=near.length>NL?near[NL][0]:84;
 near.slice(0,NL).forEach(([d,l],i)=>{P.set([...l.p,l.l*(1-sm(edge*.72,edge,d))*(l.day?1:off)],i*4);C.set(l.c,i*3)});
 gl.uniform4fv(u['lp[0]'],P);gl.uniform3fv(u['lc[0]'],C);
 const inside=inTunnel(s)&&!testFree;
 for(const c of chunks){if(!shown(c,s))continue;const to=sub(c.c,eye),d=hypot(...to);if(d-c.r>c.view||d>c.r&&dot(to,fwd)<-c.r)continue;if(inside&&c.view>2000)continue;
  gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 if(!inside&&typeof FARWORLD==='object')FARWORLD.page('pisces',{skip:{bridge:1},frame:FWFRAME,light:farLight(L,fogc)});   // the one far world (routes/shared/farworld.js)
 gl.bindVertexArray(null);
 drawParked(s,t);drawDots(s,tnl,L);drawBanks(s,t,fogc,tnl)
}
const FWFRAME=[-1,0,0,-1,-1,-65,-PZ-KROAD.seaZ];      // this page to the campus (FWD: Keep Up z + 247.3 is sea level 0)
let testFree=false;
// head lamps: on all night; off at the turnout, where nobody needs them any more
const lampsOn=s=>1-sm(STOPS-40,STOPS-10,s);
const headLamps=lampsOn;
// The sky: Going Home's clouds from the painted sheet at night, stars where it is clear (the mountain), and the dawn over it: a gradient from the zenith
// down to a pale horizon, the light behind the eastern hills, then the sun (a small soft disc and a little warmth round it: the 7:18 sun is not a glare).
const skyPr=program(full,`in vec2 uv;uniform sampler2D bay,road;uniform vec3 f,r,t,fogc,zen,hor,glw;uniform float tn,dawn,stars,up,clouds;uniform vec2 glow;uniform vec3 sun;out vec4 frag;
float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float az=atan(d.x,d.y)/6.28318;
 float e=max(d.z,0.);
 float v=mix(.285,.02,pow(clamp(e*1.15,0.,1.),.72)),q1=fract(az*1.5+.31),q2=fract(az*1.5+.81);
 vec3 c=mix(textureLod(bay,vec2(.04+q2*.78,v),0.).rgb,textureLod(bay,vec2(.04+q1*.78,v),0.).rgb,smoothstep(.0,.22,q1)*smoothstep(1.,.78,q1));
 float lum=dot(c,vec3(.3,.5,.2));c=mix(vec3(lum),c,.62)*.9*clouds;
 float to=max(0.,dot(normalize(d.xy),glow));c+=vec3(.2,.1,.055)*pow(to,7.)*exp(-e*7.)*1.7*(1.-dawn);
 // stars on a clear night: fixed points on the sphere, a few bright
 if(stars>0.){vec3 g=floor(d*420.);float s=hh(g);float b=step(.9965,s)*(.35+.65*fract(s*91.3));vec3 fp=fract(d*420.)-.5;b*=smoothstep(.5,.1,length(fp));c+=vec3(.75,.8,1.)*b*stars*smoothstep(.0,.12,e)*1.6;}
 // the dawn: the gradient, the light behind the hills toward the sun, the sun's disc (small, soft, not white)
 float sa=max(0.,dot(normalize(d.xy+1e-5),normalize(sun.xy+1e-5)));
 vec3 dc=mix(hor,zen,pow(clamp(e*1.6,0.,1.),.6));dc+=glw*pow(sa,6.)*exp(-e*9.)+glw*.35*pow(sa,2.)*exp(-e*4.);
 float sd=dot(d,normalize(sun));dc+=vec3(1.5,1.05,.62)*smoothstep(.99975,.9999,sd)*up+vec3(.55,.32,.16)*pow(max(0.,sd),180.)*up;
 c=mix(c,dc,dawn);
 c=mix(c,fogc,.86*exp(-e*9.)*(1.-.6*dawn));
 ${typeof FARWORLD==='object'?'// (the far world draws the real hills)':`float h1=.03+.02*sin(az*31.+2.)+.012*sin(az*73.)+.006*sin(az*191.),h2=.012+.014*sin(az*23.+1.)+.008*sin(az*97.+3.);c=mix(c,fogc*.86,smoothstep(.002,-.002,d.z-h1));c=mix(c,fogc*.66,smoothstep(.002,-.002,d.z-h2));`}
 c=mix(c,fogc,smoothstep(.004,-.03,d.z));
 frag=vec4(mix(c,fogc*.35,tn),1.);}`);
function skyDraw(s,L,R=v=>v){
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);let u=use(skyPr,['bay','road']);const g=unit([skyline[0]-eye[0],skyline[1]-eye[1],0]);
 gl.uniform3fv(u.f,mul(R(fwd),focus));gl.uniform3fv(u.r,mul(R(right),16/9));gl.uniform3fv(u.t,R(topV));gl.uniform3fv(u.fogc,L.fogc);gl.uniform1f(u.tn,L.tnl);gl.uniform2f(u.glow,g[0],g[1]);
 gl.uniform3fv(u.zen,L.sky.zen);gl.uniform3fv(u.hor,L.sky.hor);gl.uniform3fv(u.glw,L.sky.glow);gl.uniform1f(u.dawn,min(1,L.D.tw*1.9));gl.uniform1f(u.up,L.D.up);gl.uniform3fv(u.sun,L.sund);
 gl.uniform1f(u.stars,legStars(s)*(1-L.D.glow));gl.uniform1f(u.clouds,legClouds(s));
 gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
}
const dotPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;uniform mat4 vp;uniform vec3 eye;uniform float px,time,gain;out vec3 co;
void main(){gl_Position=vp*vec4(a,1.);float d=length(a-eye),z=px*c.x/max(1.,gl_Position.w),s=clamp(z*3.,2.,46.);
 gl_PointSize=s;float k=min(1.,z*3./s);co=b*gain*(.62+.6*k)*exp(-d/5200.)*smoothstep(24.,70.,d);if(c.y>0.)co*=.15+.85*step(.55,fract(time*.55+c.y));}`,
 `in vec3 co;uniform float a;out vec4 frag;void main(){vec2 p=gl_PointCoord*2.-1.;float h=dot(p,p);if(h>1.)discard;frag=vec4(co*a*(exp(-h*9.)+.25*exp(-h*2.6)*(1.-h)),1.);}`);
let dotVao,dotN=0;
function drawDots(s,tn,L){
 if(!dotVao){dotVao=gl.createVertexArray();gl.bindVertexArray(dotVao);dotVao.buf=buff(new Float32Array(dots.flat()));attr(0,3,gl.FLOAT,32,0);attr(1,3,gl.FLOAT,32,12);attr(2,2,gl.FLOAT,32,24);dotN=dots.length}
 if(tn>.98)return;
 const u=use(dotPr);gl.uniform1f(u.px,scene.height*.5*focus);gl.uniform1f(u.a,(1-tn)*(1-.75*sm(.5,.95,L.day))*(1-L.mist[0]));gl.uniform1f(u.gain,1);gl.uniform1f(u.time,clock||0);
 gl.bindVertexArray(dotVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 if(dotN&&s>=M.tun2[1]&&torchPath)gl.drawArrays(gl.POINTS,0,1);   // Briggs's torch (dots[0])
 for(const [a,b,z] of DOTZ)if(b>a&&s>=z[0]&&s<z[1])gl.drawArrays(gl.POINTS,a,b-a);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
// Fog you can see: sheets lying on the bay and slow veils across the pass. [corner points, uv, strength, kind]
const bankPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;uniform mat4 vp;out vec3 w;out vec4 c;void main(){w=a;c=b;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w;in vec4 c;uniform sampler2D road;uniform vec3 eye,fogc;uniform float day;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.85);}
float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
uniform float time,fogd2;out vec4 frag;
void main(){float d=length(w-eye),a;vec3 col;
 if(c.w<.5){vec2 p=mat2(.8,.6,-.6,.8)*w.xy*vec2(.0042,.0026)+vec2(time*.006,w.z*.4);float n=vv(p)*.5+vv(p*2.3+3.)*.27+vv(p*5.1-time*.01)*.15+vv(p*11.3)*.08;
  a=smoothstep(.38,.68,n)*c.z*smoothstep(8.,60.,abs(eye.z-w.z)+d*.12)*(1.-smoothstep(2400.,4200.,d));
  float city=smoothstep(3000.,1200.,length(w.xy-vec2(1600.,5750.)))*fogd2;col=mix(mix(vec3(.125,.155,.235),vec3(.25,.175,.15),city*.7),fogc*1.6+vec3(.05),day)*(.5+.95*n);
 }else{vec2 p=vec2(c.x*.9+time*.012,c.y*.35);float n=texture(road,p*.35).r*.65+texture(road,p*1.1+vec2(time*.01,.2)).r*.35;
  a=smoothstep(.3,.72,n)*c.z*smoothstep(0.,.35,c.x)*smoothstep(1.,.65,c.x)*smoothstep(0.,.3,c.y)*smoothstep(1.,.35,c.y)*smoothstep(12.,34.,d)*(1.-smoothstep(120.,220.,d));col=fogc*2.1+vec3(.022,.026,.034);}
 frag=vec4(col*a,a);}`);
let bankVao,bankN=0;
const BANKZ=[];
function drawBanks(s,t,fogc,tn){
 if(!bankVao){const f=[];let z=null,a=0;banks.forEach((b,i)=>{const [P,uv,k,w]=b;const zz=b.zone||ZN.all;if(zz!==z){if(z)BANKZ.push([a,f.length/7,z]);z=zz;a=f.length/7}for(const i of [0,1,2,0,2,3])f.push(...P[i],...uv[i],k,w)});if(z)BANKZ.push([a,f.length/7,z]);
  bankVao=gl.createVertexArray();gl.bindVertexArray(bankVao);buff(new Float32Array(f));attr(0,3,gl.FLOAT,28,0);attr(1,4,gl.FLOAT,28,12);bankN=f.length/7}
 if(tn>.6||!bankN)return;
 const u=use(bankPr,['road']);gl.uniform3fv(u.fogc,fogc);gl.uniform1f(u.time,t);gl.uniform1f(u.day,LIT?LIT.day:0);gl.uniform1f(u.fogd2,1);
 gl.bindVertexArray(bankVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const [a,b,z] of BANKZ)if(s>=z[0]&&s<z[1])gl.drawArrays(gl.TRIANGLES,a,b-a);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
// Parked cars: the traffic models, standing still with their lamps off.
function drawParked(s,t){
 const list=parked.filter(p=>shown(p,s)&&hypot(...sub(p.p,eye))<700&&dot(sub(p.p,eye),fwd)>-6);if(!list.length)return;
 const u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);gl.uniform1f(u.brake,0);gl.uniform1f(u.lamp,.25);gl.uniform4f(u.mode,0,0,0,0);gl.uniform1f(u.fingers,0);gl.uniform4f(u.wardrobe,0,0,0,0);gl.uniform4f(u.suit,0,0,0,0);
 const later=[];
 for(const p of list){const m=CARMESH[p.mesh];if(!m||!m.parts)continue;const X=[];gl.uniform4f(u.paint,...(p.paint||[0,0,0]),p.paint?1:0);
  m.parts.forEach((o,i)=>{const Q=X[i]=mm(o.p<0?p.m:X[o.p],o.m);if(o.s){gl.uniformMatrix4fv(u.m,false,Q);gl.bindVertexArray(o.s.vao);gl.drawElements(gl.TRIANGLES,o.s.t,gl.UNSIGNED_SHORT,0)}if(o.g)later.push([Q,o.g])})}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 for(const [Q,g] of later){gl.uniformMatrix4fv(u.m,false,Q);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.t,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(u.paint,0,0,0,0);gl.bindVertexArray(null)
}
// ---------- what this road adds to the kit while it runs ----------
// The car feels the grade (as on Going Home); everything else (the radio, the people on the way, Vera, the clock, the end) is story.js's.
function hooks(){
 const step=raceStep;raceStep=(r,h,a)=>{step(r,h,a);if(!r.end)uphill(r,h,a)};
 if(typeof storyHooks==='function')storyHooks()}
// Uphill: gravity on the throttle and on the brake, and the engine stays on the boil.
function uphill(r,h,a){const g=grade(r.s);r.v=max(0,r.v-h*g*9.81*1.5*clamp(r.v/3));r.rpm=min(7500,r.rpm+h*max(0,g)*9000*clamp(+a.gas||0))}
// what stands still beside the road: the cars at Summit Gas and in the car park (Keep Up's own, pku.js), and this page's own (PARK_HERE, legs.js)
function parkedInView(){
 const o=[],s=r.s;for(const c of HOME_CARS){const m=CARMESH[c.mesh],e=sub(c.p,eye),D=hypot(...e);if(m&&D<700&&dot(e,fwd)>-6)o.push({m,k:'car',s:c.s,M:c.M,d:D,vis:1,paint:c.paint,brake:0,steer:0,lean:0})}   // drawn as far as the eye goes in the fog: they stood out of nothing at 260 m
 for(const c of PARK_HERE){if(!shown(c,s))continue;const m=CARMESH[c.mesh]||(typeof streetMesh==='function'&&streetMesh(c.mesh));const e=sub(c.p,eye),D=hypot(...e);if(m&&D<700&&dot(e,fwd)>-8)o.push({m,k:'car',s:c.s,M:c.M,d:D,vis:1,paint:c.paint,brake:0,steer:0,lean:0})}
 return o}
