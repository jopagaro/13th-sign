// ---------- Ascension Bridge, the bay around it, the waterfront and the off-ramp viaduct ----------
const BRI_PLACEHOLDER=false; // throw-away skyline for pictures taken without city.js
const BRI_FLAT=1; // 1 once world.js skips 'flat' chunks in the road mirror only (see report): saves about 12,000 quads of mirror drawing
const BRI_X=at(5500)[0],BRI_DZ=at(A.tw1)[2],BRI_Y0=at(4900)[1];
const GLSL_BRIDGE=`
const float BDZ=${BRI_DZ.toFixed(2)},BY0=${BRI_Y0.toFixed(2)};
float bT(vec2 p){return (texture(road,p).r-.69)*4.;}
float bTl(vec2 p,float l){return (textureLod(road,p,l).r-.69)*6.;}
// antialiased line of half width h at distance d, pixel size f
float bLine(float d,float h,float f){return clamp((h+f*.5-abs(d))/f,0.,1.)*min(1.,2.*h/f);}
float bRep(float x,float p){return (fract(x/p+.5)-.5)*p;}
float bLv(float h,float l){return h<0.?0.:exp(-h/l)*smoothstep(-.6,3.2,h);}
// floodlight up the towers: one bank on the pier, one at the deck, one on every set-back
float bFlood(float z){return .95*bLv(z+36.,15.)*step(z,-.5)+.7*bLv(z,25.)+.85*bLv(z-36.3,19.)+.84*bLv(z-68.3,19.)+.86*bLv(z-100.3,18.)+1.1*bLv(z-130.3,14.);}
vec3 bSteel(vec2 m,float z,vec3 n,vec3 c,out vec3 al){
 float f=max(fwidth(m.x)+fwidth(m.y),.002),ff=smoothstep(.5,.08,f);
 float g=1.+.16*bT(m*.19)+.14*bT(vec2(m.x*.31,m.y*.017));
 float seam=max(bLine(bRep(m.y,3.1),.03,f),.6*bLine(bRep(m.x,2.6),.02,f));
 vec2 r=vec2(bRep(m.x,.3),abs(bRep(m.y,3.1))-.17);float riv=smoothstep(.065,.03,length(r))*smoothstep(.12,.03,f);
 vec3 a=c*vec3(.84,.29,.15)*g*(1.-.62*seam*ff)*(1.+.4*riv)*(.93+.14*h2(floor(vec2(m.x/2.6+.5,m.y/3.1+.5))));
 float side=n.z<-.45?1.35:n.z>.5?.22:.5+.5*abs(n.y);
 float hot=1.+.22*cos(m.x*2.4)*exp(-max(mod(z,32.),0.)/7.);
 vec3 tint=mix(vec3(1.22,.95,.62),vec3(1.1,1.,.86),smoothstep(0.,120.,z));
 al=a*1.3;return a*(vec3(.085,.105,.17)+.07*max(0.,dot(n,vec3(-.33,-.6,.73)))*vec3(.8,.9,1.2)+bFlood(z)*side*hot*tint*.92);}
vec3 bConc(vec2 m,vec3 c,out vec3 al){
 float f=max(fwidth(m.x)+fwidth(m.y),.002),ff=smoothstep(.45,.06,f);
 float g=1.+.2*bT(m*.17)+.18*bT(vec2(m.x*.23,m.y*.021))+.08*bT(m*1.1)*ff;
 float seam=max(bLine(bRep(m.y,1.5),.022,f),.7*bLine(bRep(m.x,3.),.02,f));
 vec2 h=vec2(abs(bRep(m.x,3.))-.75,abs(bRep(m.y,1.5))-.375);float hole=smoothstep(.034,.018,length(h))*smoothstep(.1,.02,f);
 vec3 a=c*g*(1.-.42*seam*ff)*(1.-.6*hole);
 float wet=1.-smoothstep(SEAZ+.9,SEAZ+2.4+.5*bT(vec2(m.x*.06,.3)),w.z);a=mix(a,vec3(.06,.07,.055),wet*.85);al=a*1.35;return a*vec3(.13,.16,.24);}
void matBridge(inout vec3 col,inout vec3 alb,inout float soft){
 vec3 n=k==57||k==58?vec3(0.,0.,1.):facet();soft=.75;
 if(k==50){col=bSteel(v,w.z-BDZ,n,co,alb);}
 else if(k==51){ // painted deck steel. v in metres
  float g=1.+.2*bT(vec2(w.x+w.y,w.z)*.23);vec3 a=co*g;float moon=max(0.,dot(n,vec3(-.33,-.6,.73)));
  col=a*(vec3(.1,.125,.2)+moon*vec3(.12,.15,.23));alb=a*1.4;}
 else if(k==52){col=bConc(v,co,alb);}
 else if(k==53){col=bConc(v,co,alb);float side=n.z<-.45?1.3:n.z>.5?.2:.55+.45*abs(n.y);
  col+=alb*.8*side*vec3(1.25,.93,.6)*(.8*bLv(v.y,11.)+.16*exp(-max(v.y,0.)/26.))*(1.+.28*cos(v.x*1.9)*exp(-v.y/5.));}
 else if(k==54){ // strut band and lantern cores: a row of pointed openings lit from inside. v.x in openings, v.y 0..1 up the band
  float z=w.z-BDZ;vec3 st=bSteel(vec2(w.x+w.y,w.z),z,n,co,alb);vec2 p=vec2(fract(v.x)-.5,v.y);float f=max(fwidth(v.x),.004),fy=max(fwidth(v.y),.004);
  float hw=.29*(1.-pow(clamp((p.y-.5)/.36,0.,1.),1.8));float in0=smoothstep(f,-f,abs(p.x)-hw)*smoothstep(.11-fy,.11+fy,p.y)*step(p.y,.87);
  float rim=smoothstep(f,-f,abs(p.x)-hw*1.28-.02)*smoothstep(.06-fy,.06+fy,p.y)*step(p.y,.93);
  float mul1=1.-.75*bLine(p.x,.018,f);vec3 glow=vec3(1.5,.96,.46)*(.62+.6*smoothstep(.9,.1,p.y))*mul1;
  col=mix(st*(1.+.5*(rim-in0)),glow,in0);alb*=1.-in0;soft=mix(.75,.15,in0);}
 else if(k==55){ // signals. tile = floor(v.x): 0 green arrow, 1 red cross, 2 running chevrons, 3 wheel spokes
  float T=floor(v.x);vec2 p=vec2(fract(v.x),v.y);float f=max(fwidth(v.x),fwidth(v.y));float on=0.;vec3 c=vec3(0.);
  if(T<.5){vec2 q=p-.5;on=max(smoothstep(.085+f,.085-f,abs(q.x))*step(-.06,q.y)*step(q.y,.36),smoothstep(f,-f,abs(q.x)-(q.y+.37)*.95)*step(q.y,-.04));c=vec3(.15,1.5,.62);}
  else if(T<1.5){vec2 q=p-.5;on=smoothstep(.075+f,.075-f,min(abs(q.x-q.y),abs(q.x+q.y))*.8)*step(max(abs(q.x),abs(q.y)),.31);c=vec3(1.6,.12,.05);}
  else if(T<2.5){float x=p.x*5.,ph=fract(x-abs(p.y-.5)*.9+.25*0.);float cell=floor(x+abs(p.y-.5)*.9);float y=abs(p.y-.5);
   float u=fract(x+y*1.1);on=smoothstep(f*5.,-f*5.,abs(u-.45)-.17)*step(y,.4);float run=fract(time*1.15-floor(x+y*1.1)*.2);c=vec3(1.7,.86,.12)*(.25+.95*step(run,.45));}
  else{float r=p.x,a=fract(r*3.-time*.55+v.y*0.);on=.35+.65*step(.5,fract(r*22.));c=mix(vec3(1.4,.25,.7),vec3(.3,.8,1.5),smoothstep(.2,.8,a))*(.7+1.1*a);}
  float dots=T<2.5?mix(1.,.5+.8*step(length(fract(p*vec2(T>1.5?70.:20.,20.))-.5),.42),smoothstep(.04,.01,f)):1.;
  col=vec3(.012,.013,.016)+c*on*dots;alb=vec3(.02);soft=.2;}
 else if(k==56){ // v.x>=100: flag cloth. otherwise stacked containers, one unit of uv per box
  if(v.x>=100.){vec2 p=vec2(v.x-100.,v.y);float s=sin(p.x*9.-time*5.+p.y*1.6);vec3 a=mix(vec3(.75,.7,.6),vec3(.05,.1,.3),step(.5,p.y));float st=length((p-vec2(.4,.5))*vec2(1.5,1.));a=mix(a,vec3(.85,.62,.2),step(st,.2));
   col=a*(.4+.2*s);alb=a*(1.1+.4*s);}
  else{vec2 c=floor(v),p=fract(v);float r=h2(c+3.),f=max(fwidth(v.x),fwidth(v.y));vec3 a=r<.22?vec3(.34,.09,.06):r<.42?vec3(.07,.15,.3):r<.56?vec3(.07,.24,.19):r<.7?vec3(.44,.22,.06):r<.84?vec3(.36,.37,.38):vec3(.2,.2,.24);
   float e=smoothstep(0.,.03+f,p.x)*smoothstep(1.,.97-f,p.x)*smoothstep(0.,.05+f,p.y)*smoothstep(1.,.95-f,p.y);
   a*=(.7+.5*h2(c+9.))*(.35+.65*e)*(1.+.22*sin(p.x*150.)*smoothstep(.02,.004,f));col=a*vec3(.16,.19,.28);alb=a*1.6;}}
 else if(k==57){
  // the bay. Long streaks: the mirror picture read at many heights, its offsets shaken by the swell
  float d=length(w-eye);vec3 V=(eye-w)/d;vec2 P=w.xy;float t=time;
  float sw=bTl(P*.0021+vec2(t*.0011,t*.0007),1.)+.7*bTl(P.yx*.0047-vec2(t*.0016,t*.001),1.);
  float lo=log2(max(d,60.)*.92),far1=smoothstep(250.,1500.,d);
  float r1=bTl(vec2(P.x*.009,P.y*.017)+vec2(t*.006,t*.004),max(0.,lo-5.3)),r2=bTl(vec2(P.x*.031,P.y*.047)-vec2(t*.011,-t*.013),max(1.5,lo-3.9)),r3=bTl(vec2(P.x*.06,P.y*.15)+vec2(t*.02,t*.012),max(1.6,lo-3.))*.75*smoothstep(1300.,250.,d);
  float rp=(r1*.5+r2*.6+r3*.35)*mix(1.,.8,far1);
  vec2 p=gl_FragCoord.xy/res;float hz=clamp(1.-V.z*3.2,0.,1.);p.x+=(r2*.0035+r1*.0022);p.y+=rp*.018+sw*.006;
  vec3 s=vec3(0.),mx=vec3(0.);float W=0.;
  for(int i=0;i<13;i++){float o=(float(i)-6.)/6.,g=exp(-o*o*1.9);vec2 q=vec2(p.x+r1*.0025*o,p.y+o*(.105+.03*r2)+.014*r2*o);vec3 c=textureLod(wref,clamp(q,.002,.998),1.3+abs(o)*1.3).rgb;s+=c*g;W+=g;mx=max(mx,c*(g*.75+.25));}
  s/=W;
  // sky stays quiet; lamps draw long bright streaks, broken up by the chop
  float l=dot(mx,vec3(.4,.45,.15));s=s*.6+max(mx-vec3(.15,.19,.34),0.)*1.7*smoothstep(.12,.36,l)*clamp(.75+.8*rp,.12,1.6);
  float F=.24+.76*pow(1.-clamp(V.z,0.,1.),4.);
  float chop=1.+.34*rp+.16*sw;
  vec3 deep=vec3(.008,.016,.034)*(1.+.5*sw*.5);
  col=deep+s*F*max(chop,.15);
  // moon path
  const vec3 M=vec3(.4636,.8363,.29);vec3 H=normalize(V+M);vec2 sl=H.xy/max(H.z,.05);vec2 mh=normalize(M.xy);float al=dot(sl,mh),ac=dot(sl,vec2(mh.y,-mh.x));
  float path=exp(-ac*ac*420.-al*al*11.);float sp=smoothstep(.15,1.5,r2*.9+r3*1.1+r1*.5+.25),sp2=smoothstep(-.6,1.6,r1+r2);
  col+=vec3(.78,.8,.86)*path*(sp*1.15+sp2*.16);
  col+=vec3(.05,.07,.12)*smoothstep(.9,2.2,r1+r2*.8+r3*.7)*.6;
  alb=vec3(0.);soft=.62;}
 else if(k==58){ // far road with traffic creeping along it. v.x metres, v.y 0..1
  float f=max(fwidth(v.x),.3),up1=step(.5,v.y),x=v.x-time*(up1>.5?21.:-18.),c=floor(x/31.),h=h2(vec2(c,up1)),q=(fract(x/31.)-.2-.6*h)*31.,a=step(.38,h2(vec2(c,up1+7.)));
  float dot1=clamp(1.-abs(q)/(1.1+f*.8),0.,1.);col=vec3(.02,.022,.03)+mix(vec3(1.5,.1,.05),vec3(1.5,1.35,1.),up1)*a*dot1*min(1.,2.2/f+.35);alb=vec3(0.);soft=.15;}
 else if(k==59){ // waterfront fronts. v.x bays, v.y floors; arched when co.b<.2 is not needed: floor(v.y)==0 gets tall arches
  vec2 c=floor(v),p=fract(v);float f=max(fwidth(v.x),.004),fy=max(fwidth(v.y),.004);float ar=p.y>.6?sqrt(max(0.,1.-pow((p.y-.6)/.27,2.))):1.;
  if(v.y>199.){ar=step(p.y,.74)*.62;}float hw=.31*ar,in0=smoothstep(f,-f,abs(p.x-.5)-hw)*smoothstep(.12-fy,.12+fy,p.y)*step(p.y,.87);
  float bar=1.-.65*max(max(bLine(p.x-.5,.018,f),bLine(abs(p.x-.5)-.16,.012,f)),bLine(bRep(p.y,.19),.014,fy));
  float rim=smoothstep(f,-f,abs(p.x-.5)-hw-.06)*smoothstep(.07-fy,.07+fy,p.y)*step(p.y,.93);
  float g=1.+.18*bT(vec2(w.x+w.y,w.z)*.15);vec3 a=co*g*(1.+.25*(rim-in0))*(1.-.3*smoothstep(.96,1.,p.x));
  float lit=h2(c+vec2(1.,5.));vec3 wn=mix(vec3(1.15,.68,.28),vec3(1.1,.86,.52),h2(c+2.))*(lit<.82?.75+.4*lit:.06)*(.75+.5*p.y);
  col=mix(a*vec3(.2,.2,.26),wn*bar,in0);alb=a*1.35*(1.-in0*.8);soft=mix(.75,.35,in0);}
}
void addBridge(inout vec3 col){
 if(k==120){ // fog lying on the water: v = 0..1 over the sheet, co = colour
  float a=bTl(w.xy*.0013+vec2(time*.0009,time*.0004),3.),b=bTl(w.yx*.0037-vec2(time*.0016,0.),4.),c=bTl(w.xy*.0123+vec2(0.,time*.003),4.5),d=length(w-eye);
  float e=smoothstep(0.,.42,v.x)*smoothstep(1.,.58,v.x)*smoothstep(0.,.4,v.y)*smoothstep(1.,.6,v.y);
  float dens=smoothstep(-.8,1.5,a*1.1+b*.8+c*.45+e*1.5-.95)*e;
  // the towers' floods and the road lamps colour it from above
  float gl1=exp(-length(w.xy-vec2(${BRI_X.toFixed(1)},BY0+250.))/75.)+exp(-length(w.xy-vec2(${BRI_X.toFixed(1)},BY0+1000.))/75.),gl2=exp(-abs(w.x-${BRI_X.toFixed(1)})/60.);
  col=(co*(.75+.35*c)+vec3(.2,.125,.06)*gl1+vec3(.03,.018,.008)*gl2)*dens*smoothstep(20.,160.,d);
 }else if(k==121){vec2 p=fract(v)-.5;float h=dot(p,p)*4.,ph=floor(v.x)*.37,b=pow(.5+.5*cos((time*.62+ph)*6.283),6.);col=co*(.12+b)*(exp(-h*26.)+.22*exp(-h*7.))*smoothstep(1.,.5,h);}
 else if(k==122){ // pedestrian railing. v.x metres, v.y 0..1
  float f=max(fwidth(v.x),.002),fy=max(fwidth(v.y),.002);float b=bLine(bRep(v.x,.156),.014,f),post=bLine(bRep(v.x,3.125),.045,f),r=bLine(v.y-.12,.03,fy)+bLine(v.y-.82,.022,fy);
  float hoop=bLine(length(vec2(bRep(v.x,3.125),(v.y-.47)*1.1))-.3,.02,max(f,fy*1.1));
  float lamp1=abs(fract((v.x-12.5)/37.5+.5)-.5)*37.5;col=co*clamp(b+post+r+hoop,0.,1.)*(.3+1.1*exp(-lamp1/7.));}
 else if(k==123){ // paired ropes. v.x 0..1 across the pair
  float f=max(fwidth(v.x),.002);float c=bLine(v.x-.25,.07,f)+bLine(v.x-.75,.07,f);float d=length(w-eye);col=co*c*smoothstep(50.,120.,d);}
 else if(k==124){col=co*exp(-sq(v.x*2.1))*pow(max(0.,1.-v.y),2.2)*smoothstep(0.,.05,v.y)*smoothstep(4.,40.,length(w-eye));} // flood beam in the damp air
 else if(k==125){ // wake: v.x -1..1 across, v.y 0..1 along
  float a=bT(w.xy*.06+vec2(time*.02,0.)),b=bT(w.yx*.021);float e=exp(-sq((abs(v.x)-.72)*5.))*.9+exp(-sq(v.x*2.6))*.55;col=co*e*pow(1.-v.y,1.3)*smoothstep(1.,.82,abs(v.x))*smoothstep(-.6,1.2,a+b+.35)*smoothstep(0.,.03,v.y);}
 else if(k==126){vec2 p=v-.5;float h=dot(p,p)*4.,a=bTl(vec2(w.x*.02,w.y*.034)+time*.008,1.5);col=co*exp(-h*5.)*smoothstep(1.,.6,h)*max(0.,.8+.5*a);} // light falling on the water
 else if(k==127){ // lighthouse beam: upright blades, lit one after the other. v.x = angle 0..1, v.y 0 at the lamp .. 1
  float a=abs(fract(floor(v.x)/40.-time*.11+.5)-.5),y=fract(v.x)-.5;col=co*exp(-sq(a*34.))*exp(-y*y*22.)*smoothstep(.5,.4,abs(y))*pow(1.-v.y,1.8);}
 else if(k==128){float f=max(fwidth(v.x),.002);col=co*bLine(v.x-.5,.12,f)*smoothstep(8.,40.,length(w-eye));} // single hand rope
}
`;

// ----- shapes -----
const BRI_IVORY=[1,1,1],BRI_STEEL=[.5,.165,.095],BRI_CONC=[.5,.485,.455];
// deck, cable: absolute heights
const briS0=4904,briS1=6146,briZt=()=>BRI_DZ+132.6,briZm=()=>at(5525)[2]+3.7;
function briCable(s){
 const zt=briZt(),zm=briZm();if(s>=A.tw1&&s<=A.tw2){const t=(s-5525)/375;return zm+(zt-zm)*t*t}
 const b=s<A.tw1,a=b?briS0:briS1,T=b?A.tw1:A.tw2,z0=at(a)[2]+1.6,u=(s-a)/(T-a);return mix(z0,zt,u)-4*13*u*(1-u)}
// fluted outline with notched corners, going round: [u,v,shade of the segment that starts here]
const briProf=[[-.8,0,1],[-.56,0,.5],[-.56,1,.6],[-.2,1,.5],[-.2,0,1],[.2,0,.5],[.2,1,.6],[.56,1,.5],[.56,0,1],[.8,0,.72]];
function briOutline(a,b,g,plain){
 const o=[],pr=plain?[[-.8,0,1],[.8,0,.8]]:briProf;
 for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){for(const [t,i,c] of pr)o.push(x?[x*(a-i*g),x*t*b,c]:[-y*t*a,y*(b-i*g),c]);const c=x>0?[1,1]:y>0?[-1,1]:x<0?[-1,-1]:[1,-1];o.push([c[0]*.8*a,c[1]*.8*b,.72])}
 return o}
// skin between two outlines
function briLoft(F,O0,c0,z0,O1,c1,z1,col,k,zb=0){
 let u=0;const n=O0.length;for(let i=0;i<n;i++){const a=O0[i],b=O0[(i+1)%n],c=O1[i],d=O1[(i+1)%n],l=hypot(a[0]-b[0],a[1]-b[1]);
  K.q4(F(c1[0]+c[0],c1[1]+c[1],z1),F(c1[0]+d[0],c1[1]+d[1],z1),F(c0[0]+b[0],c0[1]+b[1],z0),F(c0[0]+a[0],c0[1]+a[1],z0),[u,z1-zb],[u+l,z1-zb],[u+l,z0-zb],[u,z0-zb],mul(col,a[2]),k);u+=l}}
// projecting moulding round an outline
function briMould(F,a,b,c,z,h,d,col,k,zb=0){const I0=briOutline(a,b,0,1),J=briOutline(a+d,b+d,0,1);briLoft(F,I0,c,z-d*.7,J,c,z,col,k,zb);briLoft(F,J,c,z,J,c,z+h,col,k,zb);briLoft(F,J,c,z+h,I0,c,z+h+.05,mul(col,.5),k,zb)}

function briTower(s){
 const {q,q4,tri,post,box,frameAt,lamp,glow,group,put}=K,Y=at(s)[1],F=frameAt([BRI_X,Y,BRI_DZ],0),iv=BRI_IVORY;
 const cx=z=>mix(12.05,11.3,clamp(z/130)),T=[[-36,-.6,2.95,2.85,4.5,4.4,.34],[-.6,36,2.72,2.5,4.15,3.95,.34],[36,68,2.3,2.12,3.55,3.35,.3],[68,100,1.95,1.8,3.0,2.8,.26],[100,130,1.65,1.52,2.5,2.3,.22]];
 const half=z=>{for(const t of T)if(z<=t[1])return mix(t[2],t[3],(z-t[0])/(t[1]-t[0]));return 1.5};
 group({from:4560,to:6760,far:3200,bay:1},()=>{
  for(const e of [-1,1]){
   for(let i=0;i<T.length;i++){const [z0,z1,a0,a1,b0,b1,g]=T[i],n=2;for(let j=0;j<n;j++){const t=j/n,r=(j+1)/n,za=mix(z0,z1,t),zb=mix(z0,z1,r);briLoft(F,briOutline(mix(a0,a1,t),mix(b0,b1,t),g),[e*cx(za),0],za,briOutline(mix(a0,a1,r),mix(b0,b1,r),g),[e*cx(zb),0],zb,iv,50)}
    const O=briOutline(a1,b1,0,1),I0=briOutline(a1*.5,b1*.5,0,1);briLoft(F,O,[e*cx(z1),0],z1,I0,[e*cx(z1),0],z1+.02,mul(iv,.6),50);
    if(i===1)for(const z of [11.4,23.6])briMould(F,mix(a0,a1,z/36),mix(b0,b1,z/36),[e*cx(z),0],z,.5,.2,iv,50);if(i>0){briMould(F,a1,b1,[e*cx(z1),0],z1-1.1,1.1,.34,iv,50);briMould(F,a0,b0,[e*cx(z0),0],z0+1.9,.35,.16,iv,50)}}
  }
  // portals: pointed arch, strut with its row of lights, gable on the top one
  const P=[[-34,-19,-10.5,1.9,0],[13.5,28.5,36,1.9,7],[46,61,68,1.65,6],[77,92.5,100,1.4,5],[106,122,130,1.25,5]];
  for(const [z0,z1,z2,d,nl] of P){
   const w0=cx(z0)-half(z0)+.15,h=z1-z0,R=(h*h+w0*w0)/(2*w0),N=9,a1=Math.asin(h/R),band=nl?mix(z1,z2,.22):z2,curve=t=>{const f=a1*t;return [w0-R+R*cos(f),z0+R*sin(f)]};
   for(const e of [-1,1])for(let i=0;i<N;i++){const A0=curve(i/N),B0=curve((i+1)/N);
    for(const v of [-d,d])q4(F(e*A0[0],v,band),F(e*B0[0],v,band),F(e*B0[0],v,B0[1]),F(e*A0[0],v,A0[1]),[e*A0[0],band],[e*B0[0],band],[e*B0[0],B0[1]],[e*A0[0],A0[1]],[.9,.9,.9],50);
    q4(F(e*A0[0],-d,A0[1]),F(e*A0[0],d,A0[1]),F(e*B0[0],d,B0[1]),F(e*B0[0],-d,B0[1]),[-d,A0[1]],[d,A0[1]],[d,B0[1]],[-d,B0[1]],[.85,.85,.85],50);
    // archivolt: two raised ribs
    for(const v of [-1,1]){const o=.5,i0=.0,V=v*(d+.32),u=(p,r)=>F(e*(p[0]+(r?.62*cos(a1*i/N):0)),V,p[1]+(r?.62:0));q(u(A0,1),F(e*(B0[0]+.62*cos(a1*(i+1)/N)),V,B0[1]+.62),F(e*B0[0],V,B0[1]),u(A0,0),[1.15,1.15,1.15],50,[0,A0[1],.6,A0[1]+1]);q(F(e*A0[0],v*d,A0[1]),F(e*A0[0],V,A0[1]),F(e*B0[0],V,B0[1]),F(e*B0[0],v*d,B0[1]),[1.1,1.1,1.1],50,[0,0,.3,1])}}
   const wt=cx(z2)-half(z2)+.2;
   if(nl){for(const v of [-1,1])q(F(-wt,v*d,z2-.5),F(wt,v*d,z2-.5),F(wt,v*d,band),F(-wt,v*d,band),[.95,.95,.95],54,[0,1,nl*2,0]);
    for(const z of [band-.25,z2-.5]){for(const v of [-1,1]){q(F(-wt,v*(d+.3),z+.5),F(wt,v*(d+.3),z+.5),F(wt,v*(d+.3),z),F(-wt,v*(d+.3),z),iv,50,[0,z+.5,wt*2,z]);q(F(-wt,v*d,z),F(wt,v*d,z),F(wt,v*(d+.3),z),F(-wt,v*(d+.3),z),iv,50,[0,0,wt*2,.3])}}}
   q(F(-wt,-d-.3,z2),F(wt,-d-.3,z2),F(wt,d+.3,z2),F(-wt,d+.3,z2),[.55,.55,.55],50,[0,0,wt*2,d*2]);
   // corner brackets from strut to the next leg tier
   if(nl)for(const e of [-1,1]){const x=e*(cx(z2+5)-half(z2+5)+.1);for(const v of [-1,1])tri(F(x,v*d*.7,z2+5),F(x,v*d*.7,z2),F(x-e*3.2,v*d*.7,z2),[0,z2+5],[0,z2],[3,z2],[.85,.85,.85],50)}
  }
  // the gable between the two crowns
  {const w=9.4,d=1.15,z=130,S=[[9.4,1.6],[7.2,1.6],[7.2,4],[5,4],[5,6.6],[3,6.6],[3,9.6],[1.1,9.6],[1.1,12.4]];
   for(const v of [-d,d])for(let i=0;i<S.length-1;i+=2)for(const e of [-1,1])q(F(e*S[i][0],v,z+S[i][1]),F(e*S[i+1][0]*.999,v,z+S[i+1][1]),F(e*S[i+1][0],v,z),F(e*S[i][0],v,z),iv,50,[0,z+S[i][1],2,z]);
   for(const v of [-d,d])q(F(-1.1,v,z+12.4),F(1.1,v,z+12.4),F(1.1,v,z),F(-1.1,v,z),iv,50,[0,z+12.4,2.2,z]);
   for(const e of [-1,1])for(let i=0;i<S.length;i++){const a=S[i],b=S[i+1];if(b)q(F(e*a[0],-d,z+a[1]),F(e*b[0],-d,z+b[1]),F(e*b[0],d,z+b[1]),F(e*a[0],d,z+a[1]),[.8,.8,.8],50,[0,0,2,2]);}
   q(F(-1.1,-d,z+12.4),F(1.1,-d,z+12.4),F(1.1,d,z+12.4),F(-1.1,d,z+12.4),[.6,.6,.6],50);
   // rose of light, both faces
   for(const v of [-1,1]){const V=v*(d+.7),C=F(0,V,z+5.2);for(let i=0;i<16;i++){const a=i*TAU/16,b=(i+1)*TAU/16,p=(r,g,y=V)=>F(r*cos(g),y,z+5.2+r*sin(g));
     q(p(3.1,a),p(3.1,b),p(2.5,b),p(2.5,a),[1.1,1.1,1.1],50,[0,z,1,z+1]);q(p(3.1,a,v*d),p(3.1,b,v*d),p(3.1,b),p(3.1,a),[.9,.9,.9],50,[0,z,1,z+1]);
     if(i%2===0){const m=(a+b)/2;q(p(2.3,a+.06),p(2.3,b-.06),p(.9,m+.1),p(.9,m-.1),[1.5,.98,.46],7,[.3,.3,.7,.7])}else q(p(2.45,a+.05),p(2.45,b-.05),p(1.5,(a+b)/2+.05),p(1.5,(a+b)/2-.05),[1.25,.6,.2],7,[.3,.3,.7,.7])}
    for(let i=0;i<8;i++){const a=i*TAU/8,b=(i+1)*TAU/8;tri(C,F(.8*cos(a),V,z+5.2+.8*sin(a)),F(.8*cos(b),V,z+5.2+.8*sin(b)),[.5,.5],[.5,.5],[.5,.5],[1.5,1.15,.7],7)}
    glow(F(0,V+v*.5,z+5.2),[1,.66,.3],6.5,4200)}}
  // crowns: saddle house, lantern, spire
  for(const e of [-1,1]){const c=[e*11.3,0];
   briLoft(F,briOutline(1.9,3.1,.18),c,130,briOutline(1.75,2.8,.18),c,135,iv,50);briMould(F,1.75,2.8,c,134.6,.6,.35,iv,50);
   for(const a of [-1,1])for(const b of [-1,1])post(F(c[0]+a*1.25,b*1.6,135.2),F(c[0]+a*1.1,b*1.4,142),.2,[.9,.9,.9],6,.17,50);
   for(const [A0,B0,C0,D0] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])q(F(c[0]+A0*.85,B0*1.15,141.8),F(c[0]+C0*.85,D0*1.15,141.8),F(c[0]+C0*.95,D0*1.25,135.2),F(c[0]+A0*.95,B0*1.25,135.2),iv,54,[0,1,2,0]);
   briMould(F,1.4,1.75,c,141.6,.6,.4,iv,50);briLoft(F,briOutline(1.45,1.8,.2),c,142.2,briOutline(.75,.9,.1),c,146.4,iv,50);briLoft(F,briOutline(.75,.9,.1),c,146.4,briOutline(.12,.12,0),c,155,[.95,.95,.95],50);
   post(F(c[0],0,154.6),F(c[0],0,155.5),.42,[1.5,.16,.07],7,.42,7);glow(F(c[0],0,138.5),[1,.68,.34],6.5,4200);glow(F(c[0],0,155.2),[1,.1,.05],4.2,5200)}
 });
 // red beacons beat slowly, flood beams hang in the damp air
 group({from:4560,to:6760,far:5200,flat:1},()=>{for(const e of [-1,1])for(const y of [-.6,.6])q(F(e*11.3-7,y,162.2),F(e*11.3+7,y,162.2),F(e*11.3+7,y,148.2),F(e*11.3-7,y,148.2),[1.3,.12,.06],121,[1.001+(s>5500?1:0),0,1.999+(s>5500?1:0),1])});
 group({from:4560,to:6400,far:1400},()=>{for(const e of [-1,1])for(const [v,z,h,w,c] of [[-5.6,1,44,4.4,.085],[5.6,1,44,4.4,.085],[-4.4,36.6,26,3.4,.045],[4.4,36.6,26,3.4,.045]])q(F(e*12-w,v*.8,z+h),F(e*12+w,v*.8,z+h),F(e*12+w*.5,v,z),F(e*12-w*.5,v,z),[c*1.2,c*.92,c*.62],124,[-1,1,1,0])});
 // pier, fenders, its lamps
 group({from:4560,to:6760,far:2600,bay:1},()=>{
  const zs=seaZ-BRI_DZ,O=(m,h)=>[[h,0],[m,-9.5*h/34],[0,-10.4*h/34],[-m,-9.5*h/34],[-h,0],[-m,9.5*h/34],[0,10.4*h/34],[m,9.5*h/34]].map(([x,y],i)=>[x,y,[.8,1,1,.8,.8,.9,.9,.8][i]]);
  const A0=O(25,34),A1=O(24.4,33),B0=O(21.5,29),B1=O(20.6,27.6),c=[0,0],C=BRI_CONC;
  briLoft(F,A0,c,zs-4,A1,c,zs+4.2,C,53,zs+1.2);briLoft(F,A1,c,zs+4.2,B0,c,zs+4.25,mul(C,.8),53,zs+4.2);briLoft(F,B0,c,zs+4.25,B1,c,-36,C,53,zs+4.4);briLoft(F,B1,c,-36,O(2,3),c,-35.98,mul(C,.7),53,-36);
  for(const e of [-1,1])briMould(F,3.3,4.9,[e*12.25,0],-35.4,1.2,.5,C,53,-36);
  for(const e of [-1,1]){for(let i=0;i<3;i++){const p=F(e*(8+i*8),-11.5,zs+5),r=F(e*(8+i*8),11.5,zs+5);for(const o of [p,r]){lamp(add(o,[0,0,1]),[1,.72,.4],.7,17);glow(o,[1.5,1.05,.6],1.5,2600)}}
   glow(F(e*33,0,zs+6.4),e<0?[1,.14,.08]:[.15,1,.45],1.7,2600);post(F(e*32,0,zs+4.2),F(e*32,0,zs+6.2),.12,[.3,.3,.3],4)}
 });
 group({from:4560,to:6760,far:900},()=>{
  const zs=seaZ-BRI_DZ,tim=[.2,.17,.14],ring=[];for(let i=0;i<44;i++){const a=i*TAU/44,x=37*cos(a),y=12.6*sin(a)*(1+.15*abs(sin(a)));ring.push([x*(.86+.14*abs(cos(a))),y])}
  ring.forEach((p,i)=>{const r=ring[(i+1)%44];post(F(p[0],p[1],zs-1),F(p[0],p[1],zs+3.6),.36,tim,5,.34,5);if(i%2===0)for(const z of [1.2,2.8])post(F(p[0],p[1],zs+z),F(...ring[(i+2)%44],zs+z),.2,mul(tim,1.2),4,.2,5)});
  // under-deck cross bracing
  for(const z of [-33])for(const e of [-1,1])post(F(-9.2*e,0,z+1),F(9.2*e,0,-11),.36,[.8,.8,.8],6,.36,50);
 });
 // what you see close by at deck level
 group({from:s-420,to:s+60,far:420},()=>{
  for(const e of [-1,1]){
   // flood fixtures on brackets, door, ladder with hoops, lamps at the first set-back
   for(const v of [-6.4,6.4])for(const u of [10.2,12,13.8]){box(F,e*u-.45,v-.35,.35,e*u+.45,v+.35,.95,[.16,.17,.18],51);q(F(e*u-.36,v-.26,.97),F(e*u+.36,v-.26,.97),F(e*u+.36,v+.26,.97),F(e*u-.36,v+.26,.97),[1.6,1.35,.95],7,[.3,.3,.7,.7])}
   for(const v of [-1,1])glow(F(e*12,v*6.4,1.1),[1,.82,.55],2.1,900);
   box(F,e*9.05-.12,-.55,.15,e*9.05+.2,.55,2.5,[.25,.2,.13],51);glow(F(e*8.9,0,3),[1,.8,.5],.5,200);
   const x=e*9.35,l=m=>F(x-e*.28,2.0,m);for(const v of [1.72,2.28])post(F(x-e*.28,v,.2),F(x-e*.28,v,36),.03,[.4,.4,.4],3,.03,51);for(let z=.5;z<36;z+=.6)q(F(x-e*.28,1.72,z+.03),F(x-e*.28,2.28,z+.03),F(x-e*.28,2.28,z-.03),F(x-e*.28,1.72,z-.03),[.5,.5,.5],51);
   for(let z=3;z<36;z+=2.4)for(let i=0;i<5;i++){const g=j=>F(x-e*(.28+.62*sin(j*PI/5)),2-.42*cos(j*PI/5),z);post(g(i),g(i+1),.022,[.4,.4,.4],3,.022,51)}
   for(const z of [8,18,28])glow(F(e*(cx(z)-half(z)-.2),-2.6,z),[1,.75,.45],.42,320);
   for(const v of [-1,1])lamp(F(e*9.6,v*7,2.2),[1,.82,.56],.75,18);
  }
  // expansion joint: toothed plates across all four lanes
  for(const v of [-5.2,5.2]){q(at(s+v-.42,-7.6,.012),at(s+v-.42,7.6,.012),at(s+v+.42,7.6,.012),at(s+v+.42,-7.6,.012),[.42,.43,.45],51);for(let x=-7.4;x<7.5;x+=.5)q(at(s+v-.2,x,.02),at(s+v+.2,x+.14,.02),at(s+v+.2,x+.2,.02),at(s+v-.2,x+.06,.02),[.03,.03,.035],20)}
 });
 group({from:4560,to:6760,far:2600,flat:1},()=>{const z=seaZ-BRI_DZ+1.2;q(F(-72,44,z),F(72,44,z),F(72,-44,z),F(-72,-44,z),[.34,.22,.11],126)});
}

function briCables(){
 const {q,post,lamp,glow,group,put}=K,tw=[A.tw1,A.tw2],C=s=>[[-1,0],[1,0]].map(([e])=>{const p=at(s,e*11.3);p[2]=briCable(s);return p});
 const S=[];for(let s=A.tw1;s>briS0+6;s-=12.5)S.unshift(s);S.unshift(briS0-6);for(let s=A.tw1+12.5;s<=A.tw2;s+=12.5)S.push(s);for(let s=A.tw2+12.5;s<briS1-6;s+=12.5)S.push(s);S.push(briS1+6);
 const ivory=[.56,.18,.1];
 group({from:4560,to:6760,far:3200,bay:1},()=>{
  for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],P=C(a),Q=C(b);if(i%10===0)put();for(const j of [0,1]){post(P[j],Q[j],.46,ivory,8,.46,51);
   // bulbs along the cable
   for(const t of [0,.5]){const p=lerp(P[j],Q[j],t);p[2]+=.95;glow(p,[1.7,1.3,.8],1.15,4600)}}}});
 group({from:4560,to:6500,far:380},()=>{
  for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],P=C(a),Q=C(b);if(i%5===0)put();for(const j of [0,1]){const d=unit(sub(Q[j],P[j]));
   if(!tw.includes(a))post(add(P[j],mul(d,-.5)),add(P[j],mul(d,.5)),.62,[.66,.22,.125],8,.62,51);
   for(const t of [0,.5]){const p=lerp(P[j],Q[j],t);post(add(p,[0,0,.4]),add(p,[0,0,.86]),.04,[.3,.3,.3],3,.04,51);post(add(p,[0,0,.84]),add(p,[0,0,1.1]),.11,[1.5,1.15,.7],5,.11,7)}
   for(const x of [-.42,.42]){const o=[x,0,1.15],u=[0,0,.07];q(add(add(P[j],o),u),add(add(Q[j],o),u),sub(add(Q[j],o),u),sub(add(P[j],o),u),[.28,.12,.08],51)}}}});
 // hangers: AA ribbons far away, real ropes near
 for(let i=1;i<S.length-1;i++){const s=S[i];if(tw.includes(s))continue;const P=C(s),z0=at(s)[2];if(P[0][2]-z0<.9)continue;
  if(i%6===1)put();
  group({from:4560,to:s+30,far:1300},()=>{for(const p of P){const b=[p[0],p[1],z0],c=mul([.42,.17,.1],1);q([p[0]-.35,p[1],p[2]],[p[0]+.35,p[1],p[2]],[p[0]+.35,p[1],z0],[p[0]-.35,p[1],z0],c,123,[0,p[2]-z0,1,0]);q([p[0],p[1]-.35,p[2]],[p[0],p[1]+.35,p[2]],[p[0],p[1]+.35,z0],[p[0],p[1]-.35,z0],mul(c,.7),123,[0,p[2]-z0,1,0])}});
  group({from:s-170,to:s+25,far:170},()=>{for(const p of P)for(const v of [-.24,.24]){const m=[p[0],p[1]+v,min(p[2],z0+14)];post([p[0],p[1]+v,z0],m,.045,[.62,.22,.13],4,.045,51);if(p[2]>m[2])post(m,[p[0],p[1]+v,p[2]],.045,[.62,.22,.13],4,.045,51);post([p[0],p[1]+v,z0-.1],[p[0],p[1]+v,z0+.55],.1,[.5,.18,.11],5,.06,51)}})}
 put()
}

function briDeck(){
 const {q,post,box,frame,lamp,glow,group,put}=K,st=BRI_STEEL,isT=s=>abs(s-A.tw1)<4.7||abs(s-A.tw2)<4.7;
 const S=[4880,4892];for(let s=4900;s<=6150;s+=12.5)S.push(s);S.push(6158,6170);
 group({from:4560,to:6420},()=>{
  for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(i%4===0)put();
   for(const e of [-1,1]){const X=(s,x,z)=>at(s,e*x,z);
    // safety kerb and slab, walkway, fascia
    q(X(a,7.75,.38),X(b,7.75,.38),X(b,7.6,-.02),X(a,7.6,-.02),[.42,.42,.41],52,[a,.46,b,0]);q(X(a,7.75,.38),X(b,7.75,.38),X(b,8.08,.38),X(a,8.08,.38),[.5,.5,.49],52,[a,0,b,.3]);q(X(a,8.08,.38),X(b,8.08,.38),X(b,8.08,.14),X(a,8.08,.14),[.4,.39,.36],52,[a,.4,b,0]);
    q(X(a,8.08,.15),X(b,8.08,.15),X(b,10.65,.15),X(a,10.65,.15),[.36,.35,.335],52,[a,0,b,2.5]);q(X(a,10.7,.2),X(b,10.7,.2),X(b,10.7,-.65),X(a,10.7,-.65),mul(st,1.1),51);
    // railings
    for(const [z,r] of [[.62,.04],[.9,.06]])post(X(a,7.92,z),X(b,7.92,z),r,[.6,.21,.125],5,r,51);
    const gap=s0=>abs((a+b)/2-s0)<6.3;
    if(!tw(a,b)){post(X(a,10.55,1.36),X(b,10.55,1.36),.05,[.6,.21,.125],5,.05,51);q(X(a,10.55,1.36),X(b,10.55,1.36),X(b,10.55,.15),X(a,10.55,.15),[.085,.083,.08],122,[a-4900,1,b-4900,0])}
    else for(const [c,d] of [[a,tc(a,b)-4.5],[tc(a,b)+4.5,b]])if(d-c>.5){post(X(c,10.55,1.36),X(d,10.55,1.36),.05,[.6,.21,.125],5,.05,51);q(X(c,10.55,1.36),X(d,10.55,1.36),X(d,10.55,.15),X(c,10.55,.15),[.085,.083,.08],122,[c-4900,1,d-4900,0])}
    // stiffening truss in the plane of the cable
    if(a>=4900&&b<=6150){const u=11.3,zt=-.28,zb=-6.9,m=(a+b)/2;post(X(a,u,zt),X(b,u,zt),.34,mul(st,1.25),4,.34,51);post(X(a,u,zb),X(b,u,zb),.34,st,4,.34,51);post(X(a,u,zb),X(m,u,zt),.2,st,4,.2,51);post(X(m,u,zt),X(b,u,zb),.2,st,4,.2,51);post(X(a,u,zb),X(a,u,zt),.17,st,4,.17,51)}
   }
   // slab underside, floor beams, wind bracing
   q(at(a,-10.7,-.65),at(b,-10.7,-.65),at(b,10.7,-.65),at(a,10.7,-.65),[.2,.2,.21],51);
   }});
 group({from:4560,to:6420,far:400},()=>{let i=0;for(let a=4900;a<6150;a+=12.5){const b=a+12.5,m=a+6.25;if(i++%4===0)put();const F=frame(a);box(F,-11.3,-.18,-2.5,11.3,.18,-.65,mul(st,.8),51);post(at(a,-11.3,-6.9),at(b,11.3,-6.9),.15,mul(st,.8),4,.15,51);post(at(a,11.3,-6.9),at(b,-11.3,-6.9),.15,mul(st,.8),4,.15,51);post(at(a,-11.3,-6.9),at(a,11.3,-6.9),.18,mul(st,.8),4,.18,51);for(const e of [-1,1])post(at(m,e*11.3,-6.9),at(m,e*11.3,-.28),.11,st,4,.11,51)}});
 function tc(a,b){return a<5500?A.tw1:A.tw2}
 function tw(a,b){return [A.tw1,A.tw2].some(t=>a<t+4.5&&b>t-4.5)}
 // kerb-rail posts, reflectors
 for(let s=4880;s<6170;s+=50)group({from:s-300,to:s+60,far:300},()=>{for(let t=s;t<min(s+50,6170);t+=3.125)for(const e of [-1,1]){post(at(t,e*7.92,.44),at(t,e*7.92,.9),.045,[.5,.18,.11],4,.04,51);}
  for(let t=s;t<min(s+50,6170);t+=12.5)for(const e of [-1,1]){const F=frame(t,e*7.66);q(F(-.07,0,.32),F(.07,0,.32),F(.07,0,.2),F(-.07,0,.2),e<0?[1.3,.8,.2]:[1,1.05,1.1],7);glow(F(-e*.1,0,.3),e<0?[.5,.3,.1]:[.4,.42,.45],.15,90)}
  for(const x of [3.37,-3.37,.0])for(let t=s;t<s+50&&t<6170;t+=12){const o=at(t+1,x,.012);q(o,add(o,[.1,0,0]),add(o,[.1,.1,.02]),add(o,[0,.1,.02]),x?[.9,.9,.8]:[1.1,.75,.2],7)}});
 // double lamps: tall curved arm over the lanes, short one over the walkway
 for(let s=4912.5;s<6155;s+=37.5)group({from:4560,to:s+60,far:900},()=>{for(const e of [-1,1]){const X=(x,z)=>at(s,e*x,z),c=[.42,.42,.41];
   post(X(8.34,.15),X(8.34,1.1),.17,[.3,.3,.3],8,.12,51);post(X(8.34,1.1),X(8.34,9.2),.1,c,6,.07,51);
   const arm=[[8.34,9.2],[8.15,10.3],[7.5,11.0],[6.6,11.25],[5.7,11.2]];for(let i=0;i<4;i++)post(X(...arm[i]),X(...arm[i+1]),.07-.008*i,c,5,.062-.008*i,51);
   post(X(8.34,5.9),X(9.0,6.5),.045,c,4,.04,51);post(X(9.0,6.5),X(9.6,6.5),.04,c,4,.035,51);post(X(8.34,8.4),X(7.3,10.95),.025,c,3,.025,51);
   const F=frame(s,e*5.5);box(F,-.36,-.16,11.1,.36,.16,11.27,[.14,.14,.15],51);q(F(-.32,-.14,11.08),F(.32,-.14,11.08),F(.32,.14,11.08),F(-.32,.14,11.08),[1.6,1.02,.46],7,[.3,.3,.7,.7]);
   post(X(9.6,6.28),X(9.6,6.5),.2,[1.4,1.05,.6],6,.1,7);glow(X(5.5,10.95),mul(ORANGE,1.5),2.5);glow(X(9.6,6.3),WARM,1.1,420);
   lamp(X(5.3,10.7),ORANGE,1.45,23);lamp(X(9.7,5.6),[1,.75,.45],.7,9)}});
}

// things that happen once along the span
function briFurniture(){
 const {q,post,box,frame,frameAt,lamp,glow,group,put}=K,st=[.46,.46,.46];
 // gantry with lane signals at mid-span, flags and navigation lights
 group({from:4700,to:5620,far:900},()=>{
  const s=5515,X=(x,z,v=0)=>at(s+v,x,z);
  for(const e of [-1,1]){for(const v of [-.55,.55])post(X(e*8.75,.1,v),X(e*8.75,7.9,v),.11,st,6,.11,51);for(let z=.8;z<7.5;z+=1.3)post(X(e*8.75,z,-.55),X(e*8.75,z+1.3,.55),.04,st,3,.04,51)}
  for(const v of [-.55,.55])for(const z of [6.9,7.9])post(X(-8.75,z,v),X(8.75,z,v),.09,st,5,.09,51);
  for(let x=-8.75;x<8.7;x+=1.25)for(const v of [-.55,.55])post(X(x,6.9,v),X(x+1.25,(round((x+8.75)/1.25)%2)?6.9:7.9,v).map((c,i)=>c),.035,st,3,.035,51);
  [-5.05,-1.7,1.7,5.05].forEach((x,i)=>{const F=frame(s,x);box(F,-.72,-.95,5.75,.72,-.62,7.15,[.04,.04,.045],51);q(F(-.66,-.97,7.09),F(.66,-.97,7.09),F(.66,-.97,5.81),F(-.66,-.97,5.81),[1,1,1],55,[i<2?1.002:.002,1,i<2?1.998:.998,0]);glow(F(0,-1.1,6.45),i<2?[.9,.08,.04]:[.08,.8,.36],1.5,500);lamp(F(0,-2,5.4),i<2?[1,.1,.05]:[.1,1,.45],.35,9)});
 });
 group({from:4600,to:5600,far:700},()=>{
  for(const e of [-1,1]){const o=at(5525,e*11.3),F=frameAt(o,0);post(F(0,0,3.2),F(0,0,15.5),.09,[.75,.75,.75],6,.05,51);post(F(0,0,15.5),F(0,0,15.8),.14,[1,.7,.25],6,.05,51);
   for(let i=0;i<8;i++){const u=j=>j/8*4.2,y=j=>.35*sin(j*.95)*j/8;q(F(e*u(i),y(i),15.2-.04*i),F(e*u(i+1),y(i+1),15.16-.04*i),F(e*u(i+1),y(i+1),12.6-.04*i),F(e*u(i),y(i),12.64-.04*i),[1,1,1],56,[100+i/8,1,100+(i+1)/8,0])}
   lamp(F(e*1,-3,9),[1,.9,.7],1.2,11);glow(F(0,0,3.9),[1,.85,.6],1.6,700)}
 });
 group({from:4560,to:6760,far:2600},()=>{const o=at(5525);for(const e of [-1,1]){glow([o[0]+e*11.4,o[1],o[2]-7.6],[.15,1,.45],2.2,3000);post([o[0]+e*11.4,o[1],o[2]-7.8],[o[0]+e*11.4,o[1],o[2]-7.1],.25,[.2,1.4,.6],6,.25,7);for(const d of [-90,90])glow([o[0]+e*11.4,o[1]+d,at(5525+d)[2]-7.6],[1,.12,.06],1.7,3000)}});
 // maintenance cabin hung outside the right-hand truss, and a traveller under the left
 group({from:4950,to:5380,far:430},()=>{const s=5330,F=frame(s,11.9);box(F,-.6,-5.5,-.1,4.2,5.5,.12,[.3,.3,.3],51);for(const v of [-5,0,5])post(F(4,v,-.1),F(0,v,-4.6),.12,st,4,.12,51);
  box(F,.6,-3.2,.12,3.8,3.2,3.1,[.16,.23,.2],8);box(F,.3,-3.6,3.1,4.1,3.6,3.35,[.14,.15,.16],51);for(const v of [-1.9,.2])q(F(.57,v,2.5),F(.57,v+1.5,2.5),F(.57,v+1.5,1.35),F(.57,v,1.35),[1.15,.8,.42],7,[.25,.25,.75,.75]);q(F(1.4,-3.23,2.5),F(2.9,-3.23,2.5),F(2.9,-3.23,1.3),F(1.4,-3.23,1.3),[1.1,.78,.42],7,[.25,.25,.75,.75]);
  for(const v of [-5.4,-2.7,0,2.7,5.4])post(F(4.15,v,.1),F(4.15,v,1.2),.035,st,4,.035,51);post(F(4.15,-5.4,1.2),F(4.15,5.4,1.2),.04,st,4,.04,51);post(F(1,2.6,3.3),F(1,2.6,7.4),.04,st,4,.02,51);glow(F(1,2.6,7.4),[1,.12,.06],.7,600);lamp(F(1.5,-4.6,2.6),WARM,.7,7);glow(F(1.5,-3.4,2.9),WARM,.8,320)});
 // emergency phones
 for(const s of [4990,5255,5420,5640,5790,6030])group({from:s-260,to:s+20,far:260},()=>{const e=s%20?1:-1,F=frame(s,e*8.45);post(F(0,0,.15),F(0,0,2.6),.05,st,5,.05,51);box(F,-.2,-.16,1.15,.2,.16,1.85,[.75,.5,.07],51);box(F,-.24,-.2,1.85,.24,.2,1.92,[.2,.2,.2],51);post(F(0,0,2.6),F(0,0,2.85),.09,[.4,.75,1.6],6,.09,7);glow(F(0,0,2.75),[.25,.5,1],1.0,300);lamp(F(-e*.4,0,2.5),[.3,.55,1],.8,5)});
}

// anchorages: the block that holds the cables and the entry pylons that frame the road
function briAnchor(s0,dir){
 const {q,q4,post,box,frameAt,lamp,glow,group}=K,o=at(s0),F=frameAt(o,dir>0?0:PI),C=BRI_CONC,zs=seaZ-o[2];
 // v runs from the land (0) out along the bridge (28)
 group({from:4480,to:6800,far:2400,bay:1},()=>{
  const face=(u0,v0,u1,v1,z0,z1,b=0,k=53,zb=0,c=C)=>q4(F(u0,v0,z1),F(u1,v1,z1),F(u1*(1+b/20),v1+b*.4*sign(v1-10),z0),F(u0*(1+b/20),v0+b*.4*sign(v0-10),z0),[0,z1-zb],[hypot(u1-u0,v1-v0),z1-zb],[hypot(u1-u0,v1-v0),z0-zb],[0,z0-zb],c,k);
  const B=2.2;
  // body from sea to deck
  face(-19,28,19,28,zs-4,-1.2,B,53,zs+6);face(19,-14,19,28,zs-4,-1.2,B,53,zs+6);face(-19,28,-19,-14,zs-4,-1.2,B,53,zs+6);face(19,-14,-19,-14,zs-4,-1.2,0,52,0);
  for(let i=0;i<5;i++){const u=-15.2+i*7.6;box(F,u-1.1,28,zs-3,u+1.1,30.4,-3.4,C,53,[0,38,2.2,0]);box(F,u-1.5,28,-3.4,u+1.5,30.9,-2.2,C,52,[0,1,3,0])}
  for(const e of [-1,1])for(let i=0;i<3;i++){const v=-6+i*12;box(F,e*20.3-1.5,v-1.2,zs-3,e*20.3+1.5,v+1.2,-3.4,C,53,[0,38,2.4,0])}
  box(F,-19.8,0,-1.9,19.8,28.9,-.16,mul(C,1.05),52,[0,1.8,40,0]);box(F,-19.8,-14.4,-2.6,19.8,0,-1.5,mul(C,1.05),52,[0,1.1,40,0]);
  // upper blocks either side of the road, sloping shoulders where the cable goes in
  for(const e of [-1,1]){const U=(u,v,z)=>F(e*u,v,z),P=[[-14,7.5],[4,7.5],[19,5.6],[27.6,2.4]];
   for(let i=0;i<3;i++){const [v0,z0]=P[i],[v1,z1]=P[i+1];for(const u of [8.5,19])q4(U(u,v0,z0),U(u,v1,z1),U(u,v1,-1.6),U(u,v0,-1.6),[v0,z0],[v1,z1],[v1,-1.5],[v0,-1.5],mul(C,.72),53);q4(U(8.5,v0,z0),U(19,v0,z0),U(19,v1,z1),U(8.5,v1,z1),[0,v0],[10.5,v0],[10.5,v1],[0,v1],mul(C,1.05),52);
    q4(U(8.3,v0,z0+.3),U(8.3,v1,z1+.3),U(8.3,v1,z1-.2),U(8.3,v0,z0-.2),[v0,.5],[v1,.5],[v1,0],[v0,0],mul(C,1.2),53)}
   q(U(8.5,27.6,2.4),U(19,27.6,2.4),U(19,27.6,-.1),U(8.5,27.6,-.1),mul(C,.72),53,[0,2.4,10.5,0]);q(U(8.5,-14,7.5),U(19,-14,7.5),U(19,-14,-1.6),U(8.5,-14,-1.6),C,53,[0,7.6,10.5,-1.5]);
   // inner walls: ribs with lit niches between them, coping; name on the faces towards the traffic
   for(let i=0;i<10;i++){const v=-12.6+i*4,hh=min(v<4?7.2:v<19?7.2-(v-4)*.127:5.3-(v-19)*.372,7.2);box(F,min(e*8.5,e*8.28),v-.35,-1,max(e*8.5,e*8.28),v+.35,hh,mul(C,1.1),53,[0,7,.7,0]);if(i<9)q(U(8.36,v+.9,i>7?3:4.7),U(8.36,v+3.1,i>7?3:4.7),U(8.36,v+3.1,1.1),U(8.36,v+.9,1.1),C,54,[0,1,2,0]);if(i%2)lamp(U(6.9,v+2,2.6),[1,.72,.4],.38,9)}
   if(dir>0){for(const u of [8.9,18.6])box(F,min(e*(u-.5),e*(u+.5)),-14.5,-1.5,max(e*(u-.5),e*(u+.5)),-14,7.9,mul(C,1.1),53,[0,8,1,0]);box(F,e>0?8.3:-19.2,-14.6,7.5,e>0?19.2:-8.3,-14,8.1,mul(C,1.15),53,[0,8,10,7]);briText(F,e<0?'ASCENSION':'BRIDGE',e<0?-17.75:11.2,-14.25,4.5,.98,[.09,.06,.035],.085);for(const u of [11,16])lamp(U(u,-16.5,5),[1,.76,.46],.3,9)}
   // splay collar where the cable enters
   const c=s=>{const p=at(s,e*dir*11.3);p[2]=briCable(s);return p},a=s0+dir*18,b=s0+dir*25.4;post(c(a),c(b),1.15,[.6,.58,.53],12,.8,51);post(c(b),c(s0+dir*26.2),.95,[.7,.68,.62],12,.95,51);
   // pylon: three fluted tiers, tall lit niche, lantern
   const cc=[e*13.6,8],G=(z0,z1,a0,b0,a1,b1,g)=>briLoft(F,briOutline(a0,b0,g),cc,z0,briOutline(a1,b1,g),cc,z1,mul(C,1.12),53,z0>20?20.2:z0>9?9.2:0);
   G(0,9,4.3,5.6,4.2,5.4,0);briMould(F,4.2,5.4,cc,9,.8,.4,mul(C,1.12),53,0);G(9.8,20,3.6,4.7,3.4,4.4,.42);briMould(F,3.4,4.4,cc,20,.7,.4,mul(C,1.12),53,9);G(20.7,28.5,2.8,3.7,2.6,3.4,.36);briMould(F,2.6,3.4,cc,28.5,.8,.45,mul(C,1.12),53,20);
   briLoft(F,briOutline(2.6,3.4,0,1),cc,29.4,briOutline(.2,.2,0,1),cc,29.45,mul(C,.6),53,29);
   for(const [v,y] of [[-1,8-4.75],[1,8+4.75]])q(F(cc[0]-1.0,y,19),F(cc[0]+1.0,y,19),F(cc[0]+1.0,y,10.4),F(cc[0]-1.0,y,10.4),C,54,[.1,1,.9,0]);
   for(const a of [-1,1])for(const b of [-1,1])post(F(cc[0]+a*1.5,8+b*2,29.3),F(cc[0]+a*1.4,8+b*1.9,33.4),.2,C,6,.18,53);
   for(const [a,b,c2,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])q(F(cc[0]+a*1.15,8+b*1.6,33.3),F(cc[0]+c2*1.15,8+d*1.6,33.3),F(cc[0]+c2*1.15,8+d*1.6,29.4),F(cc[0]+a*1.15,8+b*1.6,29.4),C,54,[0,1,2,0]);
   briMould(F,1.7,2.2,cc,33.4,.5,.4,C,53,29);briLoft(F,briOutline(1.7,2.2,0,1),cc,33.9,briOutline(.15,.2,0,1),cc,38.5,[.2,.3,.27],51);
   glow(F(cc[0],8,31.5),[1,.7,.36],5,3000);for(const v of [2,14]){lamp(F(e*9.4,v,1.2),[1,.82,.56],.45,12);glow(F(e*9.3,v,.6),[1,.8,.5],1,500)}
   for(let i=0;i<3;i++){const p=F(e*(6+6*i),32.5,zs+5.2);glow(p,[1,.72,.4],1.5,2400);lamp(p,[1,.72,.4],1,14)}
  }
 });
}

// ----- off-ramp viaduct -----
function briRamp(){
 const {q,q4,post,box,frame,frameAt,lamp,glow,group,put}=K,C=[.46,.45,.425],a=6170,b=6680,G=cityZ;
 group({from:5400,to:6900},()=>{
  for(let s=a,i=0;s<b;s+=5,i++){const t=s+5;if(i%10===0)put();
   const low=s>6585,Z=(s,x)=>{const p=at(s,x);p[2]=min(G-.3,p[2]-.2);return p};
   for(const e of [-1,1]){const w=paved(s)+.12,v=paved(t)+.12,X=(r,x,z)=>at(r,e*x,z);
    q(X(s,w+.12,.86),X(t,v+.12,.86),X(t,v,.2),X(s,w,.2),C,52,[s,.86,t,.2]);q(X(s,w,.2),X(t,v,.2),X(t,v-.16,-.01),X(s,w-.16,-.01),mul(C,.9),52,[s,.2,t,0]);q(X(s,w+.12,.86),X(t,v+.12,.86),X(t,v+.46,.86),X(s,w+.46,.86),mul(C,1.2),52,[s,0,t,.3]);
    for(const z of [1.2])post(X(s,w+.28,z),X(t,v+.28,z),.05,[.55,.55,.54],4,.05,51);post(X(s,w+.28,.84),X(s,w+.28,1.22),.035,[.5,.5,.5],4,.035,51);
    if(low){const p=Z(s,e*(w+.46)),r=Z(t,e*(v+.46));q4(X(s,w+.46,.86),X(t,v+.46,.86),r,p,[s,X(s,w,.86)[2]],[t,X(t,v,.86)[2]],[t,r[2]],[s,p[2]],mul(C,.85),52)}
    else{q(X(s,w+.46,.86),X(t,v+.46,.86),X(t,v+.46,-.75),X(s,w+.46,-.75),mul(C,.9),52,[s,.86,t,-.75]);q(X(s,w+.46,-.75),X(t,v+.46,-.75),X(t,3.7,-1.15),X(s,3.7,-1.15),mul(C,.6),52,[s,0,t,4]);q(X(s,3.7,-1.15),X(t,3.7,-1.15),X(t,3.1,-2.7),X(s,3.1,-2.7),mul(C,.75),52,[s,1.6,t,0])}
    if(i%3===0){const F=frame(s,e*(paved(s)+.08));q(F(-.06,0,.78),F(.06,0,.78),F(.06,0,.62),F(-.06,0,.62),e<0?[1.3,.8,.2]:[1,1.05,1.1],7);glow(F(-e*.1,0,.7),e<0?[.5,.3,.1]:[.4,.42,.45],.15,90)}
   }
   if(!low)q(at(s,-3.1,-2.7),at(t,-3.1,-2.7),at(t,3.1,-2.7),at(s,3.1,-2.7),mul(C,.45),52,[0,s,6,t])
  }
  // columns: twin shafts under a shaped head, lit from the street
  for(let s=6192;s<6580;s+=32){put();const F=frame(s),h=G-at(s)[2];if(h>-5.5)break;box(F,-5.4,-1.1,-3.7,5.4,1.1,-2.7,C,52,[0,1,11,0]);q(F(-5.4,-1.1,-3.7),F(5.4,-1.1,-3.7),F(3.1,-1,-4.9),F(-3.1,-1,-4.9),mul(C,.9),52,[0,1,11,0]);q(F(-5.4,1.1,-3.7),F(5.4,1.1,-3.7),F(3.1,1,-4.9),F(-3.1,1,-4.9),mul(C,.8),52,[0,1,11,0]);for(const e of [-1,1])q(F(e*5.4,-1.1,-3.7),F(e*5.4,1.1,-3.7),F(e*3.1,1,-4.9),F(e*3.1,-1,-4.9),mul(C,.7),52);
   for(const e of [-1,1]){post(F(e*2.3,0,h-.4),F(e*2.3,0,-3.7),.82,mul(C,1.1),10,.82,52);post(F(e*2.3,0,h-.4),F(e*2.3,0,h+.9),1.1,mul(C,.8),10,1.05,52)}
   lamp(F(-4.6,-3,h+4.5),[1,.7,.38],1.5,16);glow(F(-5.6,0,h+5),[1,.7,.38],1.4,900);post(F(-5.6,0,h+4.9),F(-3,0,h+4.9),.05,[.3,.3,.3],4,.05,51)}
  put();
  // lamps on both barriers in turn
  for(let s=6186,i=0;s<6675;s+=26,i++){const e=i%2?1:-1;roadLamp(s,e,paved(s)+.55,8.6,ORANGE,2.2,1.75)}
  put();
  // exit gantry
  {const s=6205,st=[.46,.46,.46],X=(x,z,v=0)=>at(s+v,x,z),w=paved(s)+1.0;for(const e of [-1,1])post(X(e*w,-.6),X(e*w,7.9),.17,st,8,.15,51);for(const z of [6.1,7.7])for(const v of [-.4,.4])post(X(-w,z,v),X(w,z,v),.08,st,5,.08,51);for(let x=-w;x<w-.5;x+=1.3)post(X(x,6.1,-.4),X(x+1.3,7.7,-.4),.04,st,3,.04,51);
   q(X(-5.2,8.35,-.6),X(5.2,8.35,-.6),X(5.2,6.0,-.6),X(-5.2,6.0,-.6),[.95,.98,1],6,rowUV(5));for(const x of [-3.4,0,3.4]){post(X(x,8.5,-.5),X(x,8.7,-1.9),.04,st,4,.04,51);const F=frame(s-1.9,x);box(F,-.35,-.1,8.62,.35,.1,8.76,[.2,.2,.2],51);lamp(X(x,8.3,-2),[1,.95,.82],1.5,5)}}
  // running arrow board at the bend
  {const s=6288,w=paved(s)+.9,X=(x,z,v=0)=>at(s+v,x,z),st=[.42,.42,.42];for(const e of [-1,1]){post(X(e*w,-.6),X(e*w,8.4),.2,st,8,.17,51)}for(const z of [6.0,8.3])post(X(-w,z),X(w,z),.11,st,6,.11,51);
   const F=frame(s);box(F,-4.6,-.5,6.05,4.6,-.2,8.2,[.035,.035,.04],51);q(F(-4.5,-.53,8.1),F(4.5,-.53,8.1),F(4.5,-.53,6.15),F(-4.5,-.53,6.15),[1,1,1],55,[2.002,1,2.998,0]);for(const x of [-3,0,3])glow(F(x,-.8,7.1),[1,.55,.12],2.2,700);lamp(F(0,-2,6.2),[1,.6,.15],.9,14);
   for(const x of [-4.2,4.2]){glow(F(x,-.6,8.55),[1,.6,.1],1,500);post(F(x,-.35,8.3),F(x,-.35,8.6),.13,[1.5,.8,.15],6,.13,7)}}
  put();
  // chevrons on the outside of both bends
  for(let s=6296;s<6490;s+=13)chev(s,-1);for(let s=6512;s<6668;s+=13)chev(s,1);
  function chev(s,e){const F=frame(s,e*(paved(s)+.75));q(F(-.55,0,2.35),F(.55,0,2.35),F(.55,0,1.25),F(-.55,0,1.25),[1.05,.95,.8],6,tileUV(6,e>0?0:1));post(F(0,.05,.5),F(0,.05,2.3),.035,[.5,.5,.5],4);lamp(F(0,-1.5,2),[1,.75,.4],.5,4)}
  // barrier ends: yellow crash cushions
  for(const e of [-1,1]){const F=frame(6680,e*(paved(6680)+.36));for(let i=0;i<5;i++)box(F,-.42+.03*i,i*.8,-.1,.42-.03*i,i*.8+.74,1-.07*i,i%2?[.06,.06,.06]:[.8,.55,.06],5);glow(F(0,4.2,1),[1,.6,.1],.7,220)}
 })
}

// ===== the bay =====
// world helpers: x east of the bridge axis, y = metres along it counted like s
const briW=(x,s,z)=>[BRI_X+x,BRI_Y0+s-4900,z],briBoxF=(x,s,z,h)=>K.frameAt(briW(x,s,z),h);
// letters as strokes for roof signs: polylines on a 4 x 6 grid
const BRI_FONT={P:'0006 0646 4643 4303',O:'0006 0646 4640 4000',R:'0006 0646 4643 4303 2340',T:'0646 2620',A:'0004 0426 2644 4440 0242',U:'0600 0040 4046',E:'0006 0646 0333 0040',S:'4606 0603 0343 4340 4000',C:'4606 0600 0040',N:'0006 0640 4046',B:'0006 0636 3643 4303 4340 4000',D:'0006 0636 3642 4230 3000',G:'4606 0600 0040 4043 4323',L:'0600 0040',I:'2026',F:'0006 0646 0333',Y:'0623 4623 2320'};
function briText(F,txt,u0,v,z0,h,c,r){
 let u=u0;for(const ch of txt){if(ch===' '){u+=h*.5;continue}
  for(const s of BRI_FONT[ch].split(' ')){const [a,b,d,e]=[...s].map(n=>n*h/6),A0=[u+a,z0+b],B=[u+d,z0+e],l=hypot(B[0]-A0[0],B[1]-A0[1]),n=[-(B[1]-A0[1])/l*r,(B[0]-A0[0])/l*r],t=[(B[0]-A0[0])/l*r*.8,(B[1]-A0[1])/l*r*.8],p=(P,s1,s2)=>F(P[0]+n[0]*s1+t[0]*s2,v,P[1]+n[1]*s1+t[1]*s2);
   K.q(p(A0,1,-1),p(B,1,1),p(B,-1,1),p(A0,-1,-1),c,7,[.3,.3,.7,.7])}
  u+=h*.67+h*.24}
 return u}

function briBay(){
 const {q,q4,tri,post,box,frameAt,lamp,glow,group,put}=K,R={from:4640,to:6750},SH=shoreY(0);
 // water
 group({...R,far:2e4,flat:1},()=>{const y0=2500,xs=[-9000,-3000,-1200,-400,0,400,1200,3000,9000],ys=[y0,3300,3900,4400,SH];for(let i=0;i<8;i++)for(let j=0;j<4;j++)q([BRI_X+xs[i],ys[j+1],seaZ],[BRI_X+xs[i+1],ys[j+1],seaZ],[BRI_X+xs[i+1],ys[j],seaZ],[BRI_X+xs[i],ys[j],seaZ],[1,1,1],57,[0,0,1,1]);});
 // hills round the bay, in three depths of haze
 const ridge=(x0,y0,x1,y1,h,f,c,n,sd,ends=1)=>{const P=i=>{const t=i/n,x=mix(x0,x1,t),y=mix(y0,y1,t),l=hypot(x1-x0,y1-y0)*t,e=ends?sm(0,.14,t)*(1-sm(.86,1,t)):1;return [x,y,seaZ+e*h*(.3+.75*vn(l*f+sd,sd*3.1)+.28*vn(l*f*4.3,sd+7)+.06*vn(l*f*19,sd))]};
  for(let i=0;i<n;i++){const a=P(i),b=P(i+1),lo=p=>[p[0],p[1],seaZ-2],mid=p=>[p[0],p[1],mix(seaZ,p[2],.45)];q(a,b,mid(b),mid(a),c,20);q(mid(a),mid(b),lo(b),lo(a),mul(c,.86),20)}return P};
 const homes=(P,n,y,sd,big=2.4,lo=.08,hi=.75)=>{for(let i=0;i<n;i++){const a=floor(hsh(i,sd)*22)+hsh(i,sd+1)**2*2.2,t=clamp(a/23.5,.04,.96),p=P(t*P.n),f=mix(lo,hi,hsh(i,sd+2)**1.7);glow([p[0]+y[0],p[1]+y[1],mix(seaZ+3,p[2],f)],mul(hsh(i,sd+3)<.72?[1,.66,.32]:hsh(i,sd+4)<.7?[.95,.88,.75]:[.6,.78,1],1.1+1.5*hsh(i,sd+5)),big*(.7+.6*hsh(i,sd+6)),12e3)}};
 const rg=(...a)=>{const P=ridge(...a);P.n=a[7];return P};
 group({...R,far:2e4,flat:BRI_FLAT,bay:1},()=>{
  // west: far range, headland, near spur
  rg(-6400,2600,-3300,9000,520,.0007,[.074,.09,.152],60,1);put();
  const w1=rg(-4200,2300,-2500,6100,300,.0012,[.054,.068,.118],56,2);put();homes(w1,120,[14,0],10,3.2);
  const w2=rg(-3300,2200,-2050,4300,120,.0022,[.038,.049,.087],44,3);put();homes(w2,70,[12,0],20,2.5,.1,.8);
  // north behind the town
  rg(-4200,8700,5200,9400,560,.0006,[.083,.094,.152],70,4);put();
  const n1=rg(-3000,7300,1200,8100,260,.0011,[.062,.074,.124],50,5);put();homes(n1,110,[0,-14],30,3.4);
  // east
  rg(6900,2400,5200,8600,560,.0007,[.078,.092,.152],60,6);put();
  const e1=rg(5200,1900,4200,5600,290,.0012,[.056,.069,.119],56,7);put();homes(e1,150,[-14,0],40,3.2);
  const e2=rg(3900,1900,3000,3700,110,.0021,[.04,.051,.09],40,8);put();homes(e2,80,[-12,0],50,2.5,.1,.8);
  // south shore, left and right of the headland the road comes from
  const s1=rg(-2400,2500,200,3250,170,.002,[.036,.046,.08],60,9);put();homes(s1,50,[0,12],60,2.2,.15,.7);
  const s2=rg(900,3300,3400,2300,180,.002,[.036,.046,.08],60,11);put();homes(s2,50,[0,12],70,2.2,.15,.7);
 });
 briLow();briShip();briFerry(-330,5640,.62);briLight();briBuoys();briShore();briFog()
}
// far causeway: low deck on many legs, amber lamps, traffic creeping both ways
function briLow(){
 const {q,post,glow,group,put}=K,A0=[BRI_X-690,shoreY(0)-4],B0=[BRI_X-2780,shoreY(0)-470],n=44,P=(t,z)=>{const a=lerp(A0,B0,t),hump=26*exp(-(((t-.42)/.07)**2));return [a[0],a[1],seaZ+11+hump+z]},L=hypot(B0[0]-A0[0],B0[1]-A0[1]);
 group({from:4640,to:6750,far:9000,flat:BRI_FLAT,bay:1},()=>{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,p=P(a,0);if(i%15===0)put();
  q(P(a,.2),P(b,.2),P(b,-2.6),P(a,-2.6),[.1,.1,.13],51,[0,0,1,1]);q(P(a,4.6),P(b,4.6),P(b,.2),P(a,.2),[1,1,1],58,[a*L,1,b*L,0]);post([p[0],p[1],seaZ-1],[p[0],p[1],p[2]-2.6],2,[.12,.12,.15],5,2,51);
  glow(P(a+.5/n,9),[1.7,1.1,.5],2.8,9e3);if(i%2===0)glow(P(a,-1.5),[1,.55,.2],1.5,6e3)}
  for(const t of [.37,.47]){const p=P(t,0);for(const e of [-7,7])post([p[0]+e,p[1]+e*.6,p[2]],[p[0]+e*.5,p[1]+e*.3,p[2]+46],1.6,[.3,.28,.26],4,1.0,51);glow([p[0],p[1],p[2]+48],[1,.12,.06],4,12e3);for(let j=1;j<5;j++)glow([p[0],p[1],p[2]+j*10],[1,.82,.58],2.4,9e3)}})
}
// container ship that has just gone under the bridge, outward bound to the east
function briShip(){
 const {q,q4,post,box,lamp,glow,group,put}=K,F=briBoxF(262,5738,seaZ,PI/2-.07),L=118; // v runs to the bow
 const half=(v,z)=>{const t=v/L,b=16.4;let h=b*(t>.55?sqrt(max(0,1-((t-.55)/.45)**2))*(1-.0*z)+0:t<-.82?mix(1,.78,(-.82-t)/.18):1);if(t>.5)h*=mix(mix(1,.55,sm(.5,1,t)),1,z);return max(h,.4)};
 const st=[-118,-112,-100,-60,-20,20,50,65,78,90,100,108,114,118.5],bow=v=>v>60?((v-60)/58)**2:0,dk=v=>12.5+4.2*bow(v);
 group({from:4640,to:6500,far:2600,flat:BRI_FLAT,bay:1},()=>{
  for(let i=0;i<st.length-1;i++){const a=st[i],b=st[i+1],fw=v=>v+5*bow(v);for(const e of [-1,1]){const p=(v,z,m)=>F(e*half(v,m),m?fw(v):v,z);
    q4(p(a,dk(a),1),p(b,dk(b),1),p(b,2.6,.35),p(a,2.6,.35),[a,12],[b,12],[b,2.6],[a,2.6],[.075,.12,.19],51);q4(p(a,2.6,.35),p(b,2.6,.35),p(b,-1,0),p(a,-1,0),[a,2],[b,2],[b,0],[a,0],[.3,.07,.05],51);
    q4(p(a,dk(a)+.9,1),p(b,dk(b)+.9,1),p(b,dk(b),1),p(a,dk(a),1),[0,1],[1,1],[1,0],[0,0],[.5,.5,.5],51)}
   q(F(-half(a,1),fw(a),dk(a)),F(-half(b,1),fw(b),dk(b)),F(half(b,1),fw(b),dk(b)),F(half(a,1),fw(a),dk(a)),[.17,.1,.085],51)}
  q(F(-half(-118,1),-118,12.5),F(half(-118,1),-118,12.5),F(half(-118,0),-118,-1),F(-half(-118,0),-118,-1),[.07,.11,.18],51);
  put();
  // stacks: each bay is 13.2 m long; five groups across of different height
  for(let i=0;i<13;i++){const v=-66+i*12.2+(i>5?0:0),w=min(half(v+12,1),16)-1.1;if(v>84)break;for(let j=0;j<5;j++){const u0=-w+j*w*.4,u1=u0+w*.4,n=max(2,round(3+2.6*hsh(i,j+90)+(i<9?1:-.6))),z=dk(v)+1,h=2.6,o=i*17+j*5;
    const lid=mul([.2,.2,.22],1);q(F(u1,v,z+n*h),F(u1,v+11.6,z+n*h),F(u1,v+11.6,z),F(u1,v,z),[1,1,1],56,[o%90,n,o%90+1,0]);q(F(u0,v+11.6,z+n*h),F(u0,v,z+n*h),F(u0,v,z),F(u0,v+11.6,z),[1,1,1],56,[(o+3)%90,n,(o+3)%90+1,0]);
    q(F(u0,v,z+n*h),F(u1,v,z+n*h),F(u1,v,z),F(u0,v,z),[1,1,1],56,[o%90,n,o%90+2,0]);q(F(u1,v+11.6,z+n*h),F(u0,v+11.6,z+n*h),F(u0,v+11.6,z),F(u1,v+11.6,z),[1,1,1],56,[o%90,n,o%90+2,0]);q(F(u0,v,z+n*h),F(u0,v+11.6,z+n*h),F(u1,v+11.6,z+n*h),F(u1,v,z+n*h),lid,56,[o%90,1,o%90+1,0])}
   post(F(-16.2,v-.3,dk(v)),F(-16.2,v-.3,dk(v)+12),.16,[.3,.3,.3],4,.16,51);if(i%2===0)for(const e of [-1,1]){lamp(F(e*18.5,v-.3,dk(v)+11),[1,.86,.62],1.5,24);glow(F(e*16.5,v-.3,dk(v)+12.5),[1,.84,.58],1.6,3000)}}
  put();
  // house: bridge deck with wings, funnel, mast
  for(const [w,v0,v1,z0,z1] of [[14.5,-104,-84,12.5,20],[13,-102,-85,20,33.5]])for(const [a,b,c,d] of [[-w,v0,w,v0],[w,v0,w,v1],[w,v1,-w,v1],[-w,v1,-w,v0]])q(F(a,b,z1),F(c,d,z1),F(c,d,z0),F(a,b,z0),[.62,.62,.6],59,[0,200+round((z1-z0)/2.6),round(hypot(a-c,b-d)/1.9),200]);
  box(F,-14.8,-102,33.5,14.8,-85,34,[.7,.7,.68],51);box(F,-12.5,-99,34,12.5,-86,37.2,[.66,.66,.64],51);for(const [a,b,c,d] of [[12.6,-85.9,-12.6,-85.9],[-12.6,-99.1,12.6,-99.1],[12.6,-99,12.6,-86],[-12.6,-86,-12.6,-99]])q(F(a,b,36.4),F(c,d,36.4),F(c,d,35.1),F(a,b,35.1),[.45,.72,.62],7,[.3,.3,.7,.7]);
  box(F,-17.5,-95,33.6,17.5,-88,34.4,[.6,.6,.58],51);box(F,-4,-112,12.5,4,-105,40,[.36,.08,.06],51);box(F,-4.1,-112.1,34,4.1,-104.9,37,[.75,.72,.66],51);
  post(F(0,-92,37),F(0,-92,47),.4,[.6,.6,.6],5,.15,51);glow(F(0,-92,47.4),[1,.95,.85],2.3,3800);glow(F(0,108,24),[1,.95,.85],2,3800);post(F(0,108,14),F(0,108,24),.3,[.6,.6,.6],5,.12,51);glow(F(17.8,-91,34),[.15,1,.4],1.8,3600);glow(F(-17.8,-91,34),[1,.12,.06],1.8,3600);
  for(const e of [-1,1])lamp(F(e*13,-110,30),[1,.88,.66],1.5,26);lamp(F(0,-80,40),[1,.88,.66],1.3,26);lamp(F(0,-92,44),[1,.9,.7],1,14)});
 group({from:4640,to:6500,far:2600,flat:1},()=>{const z=.9,c=[.2,.24,.3];q(F(-22,108,z),F(22,108,z),F(62,-330,z),F(-62,-330,z),mul(c,.6),125,[-1,0,1,1]);q(F(-13,-116,z+.2),F(13,-116,z+.2),F(30,-520,z+.2),F(-30,-520,z+.2),c,125,[-1,0,1,1]);
  for(const e of [-1,1])q(F(e*46-42,60,1.1),F(e*46+42,60,1.1),F(e*46+42,-110,1.1),F(e*46-42,-110,1.1),[.2,.15,.09],126)})
}
// three-deck ferry on its way to the terminal
function briFerry(x,s,h){
 const {q,q4,post,box,lamp,glow,group}=K,F=briBoxF(x,s,seaZ,-h);const S=[-33,-30,-20,0,20,30,35],hw=[5,6.4,7.4,7.6,7.2,4.6,.5];
 group({from:4640,to:6750,far:2800,flat:BRI_FLAT,bay:1},()=>{
  for(let i=0;i<6;i++)for(const e of [-1,1])q4(F(e*hw[i],S[i],3.4),F(e*hw[i+1],S[i+1],3.4+(i>4?1:0)),F(e*hw[i+1]*.82,S[i+1],-.6),F(e*hw[i]*.82,S[i],-.6),[0,3],[1,3],[1,0],[0,0],[.62,.62,.58],51);
  const ring=(w,a,b,z0,z1,n,c)=>{for(const [u0,v0,u1,v1] of [[-w,a,w,a],[w,a,w,b],[w,b,-w,b],[-w,b,-w,a]]){const m=max(2,round(hypot(u1-u0,v1-v0)/2.1));q(F(u0,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u0,v0,z0),c,59,[n,201,n+m,200])}box(F,-w-.5,a-.5,z1,w+.5,b+.5,z1+.22,[.7,.69,.65],51)};
  ring(6.6,-29,25,3.4,6.4,30,[.7,.68,.62]);ring(6.2,-26,20,6.6,9.5,60,[.7,.68,.62]);ring(3.4,8,16,9.7,12.2,90,[.7,.68,.62]);box(F,-1.8,-12,9.7,1.8,-6,14.4,[.5,.1,.07],51);
  post(F(0,12,12.2),F(0,12,18),.12,[.7,.7,.7],4,.05,51);glow(F(0,12,18.2),[1,.95,.85],1.5,3600);glow(F(7,14,10.4),[.15,1,.4],1.1,2600);glow(F(-7,14,10.4),[1,.12,.06],1.1,2600);
  for(let v=-27;v<=22;v+=7)for(const e of [-1,1]){glow(F(e*7.2,v,8.2),[1,.8,.5],1.5,2800)}for(const v of [-18,0,18])for(const e of [-1,1])lamp(F(e*10,v,8),[1,.8,.5],1.1,14)});
 group({from:4640,to:6750,far:2600,flat:1},()=>{q(F(-7,-30,.9),F(7,-30,.9),F(34,-310,.9),F(-34,-310,.9),[.22,.26,.32],125,[-1,0,1,1]);q(F(-30,46,1.1),F(30,46,1.1),F(30,-46,1.1),F(-30,-46,1.1),[.3,.21,.11],126)})
}
// lighthouse on its rock
function briLight(){
 const {q,q4,post,box,lamp,glow,group,frameAt}=K,F=briBoxF(-560,5620,seaZ,.3),r=(i,j)=>{const a=i*TAU/18,R=[46,40,30,17,0][j]*(.75+.5*vn(i*.9+30,j*1.7));return F(1.5*R*cos(a),R*sin(a),[-3,4,9.5,13,13.6][j]+(j&&j<4?(hsh(i%18,j+40)-.5)*3.4:0))};
 group({from:4640,to:6750,far:3600,flat:BRI_FLAT,bay:1},()=>{
  for(let i=0;i<18;i++)for(let j=0;j<4;j++)q(r(i%18,j+1),r((i+1)%18,j+1),r((i+1)%18,j),r(i%18,j),mul([.95,.92,.88],.75+.4*hsh(i,j)),10);
  const zc=12.4;post(F(0,0,zc),F(0,0,zc+2),5,BRI_CONC,12,4.7,53);for(let i=0;i<4;i++)post(F(0,0,zc+2+i*5.2),F(0,0,zc+7.2+i*5.2),3.3-.28*i,i%2?[.5,.1,.08]:[.85,.82,.76],12,3.02-.28*i,51);
  const t=zc+22.8;post(F(0,0,t),F(0,0,t+.6),3.2,[.2,.2,.2],12,3.2,51);post(F(0,0,t+.6),F(0,0,t+3.6),1.5,[1.5,1.3,.85],10,1.5,7);post(F(0,0,t+3.6),F(0,0,t+5.6),2.1,[.3,.07,.05],10,.1,51);
  glow(F(0,0,t+2),[1,.9,.65],8,12e3);for(const [u,v] of [[8,6],[-8,-6],[8,-7]])lamp(F(u,v,zc+6),[1,.86,.6],1.7,22);
  // keepers' house
  for(const [a,b,c,d] of [[11,-5,21,-5],[21,-5,21,3],[21,3,11,3],[11,3,11,-5]])q(F(a,b,zc+4.2),F(c,d,zc+4.2),F(c,d,zc-2),F(a,b,zc-2),[.7,.68,.62],59,[40,1,44,0]);for(const e of [0,1])q(F(10.4,-1,zc+7.4),F(21.6,-1,zc+7.4),F(21.6,e?3.6:-5.6,zc+4),F(10.4,e?3.6:-5.6,zc+4),[.3,.09,.06],51);glow(F(16,-6.4,zc+2.6),[1,.7,.36],1.6,3000);lamp(F(16,-8,zc+3),[1,.7,.36],1.3,13)});
 group({from:4640,to:6750,far:3600,flat:1},()=>{const o=F(0,0,37);for(let i=0;i<40;i++){const a=i*TAU/40,d=[sin(a),cos(a),0],E=400;q4(add(add(o,mul(d,2)),[0,0,1.5]),add(add(o,mul(d,E)),[0,0,15]),add(add(o,mul(d,E)),[0,0,-15]),add(add(o,mul(d,2)),[0,0,-1.5]),[i+.99,0],[i+.99,1],[i+.01,1],[i+.01,0],[.4,.36,.27],127)}
  q(F(-120,100,1),F(120,100,1),F(120,-100,1),F(-120,-100,1),[.17,.14,.09],126)})
}
function briBuoys(){
 const {post,glow,group}=K;group({from:4640,to:6750,far:1500,flat:1},()=>{for(const [x,s,c] of [[-150,5330,0],[-150,5700,1],[170,5340,0],[175,5655,1],[-420,5290,0],[-470,5760,1],[430,5370,0],[470,5600,1],[720,5440,0]]){const F=briBoxF(x,s,seaZ,x),C=c?[.06,.3,.14]:[.42,.06,.05];
  post(F(0,0,-.5),F(0,0,1.2),1.6,C,9,1.5,51);for(let i=0;i<4;i++){const a=i*PI/2;post(F(1.1*cos(a),1.1*sin(a),1.2),F(.25*cos(a),.25*sin(a),5.4),.1,C,3,.08,51)}post(F(0,0,5.4),F(0,0,6),.3,c?[.3,1.5,.6]:[1.6,.25,.12],6,.3,7);glow(F(0,0,5.9),c?[.15,1,.42]:[1,.14,.07],1.9,3000)}})
}
// fog lying on the water round the first tower and away to the west
function briFog(){
 const {q,group,put}=K,c=[.25,.29,.4];group({from:4640,to:6750,far:4000,flat:1},()=>{
  const sheet=(x0,s0,x1,s1,z,k)=>{q(briW(x0,s1,seaZ+z),briW(x1,s1,seaZ+z),briW(x1,s0,seaZ+z),briW(x0,s0,seaZ+z),mul(c,k),120);put()};
  [[2.2,1],[5,.95],[8.5,.85],[12.5,.7],[17,.5]].forEach(([z,k],i)=>sheet(-980+i*55,4905+i*20,330-i*34,5560-i*26,z,k*.5));
  [[2.6,.9],[6,.8],[10.5,.6]].forEach(([z,k],i)=>sheet(-720+i*70,5720+i*12,260-i*20,6120-i*10,z,k*.46));
  [[3,.8],[8,.6]].forEach(([z,k],i)=>sheet(620+i*60,5000+i*20,2100-i*80,5600-i*30,z,k*.42))})
}

// ===== the waterfront =====
function briShore(){
 const {q,q4,tri,post,box,frameAt,lamp,glow,group,put}=K,R={from:4640,to:6750},SH=shoreY(0),C=BRI_CONC,G=cityZ,W=(x,y,z)=>[BRI_X+x,SH+y,z];
 // sea wall, quay edge, promenade; a dark sheet under the town so nothing shows through
 group({...R,far:9000,flat:BRI_FLAT,bay:1},()=>{
  q(W(-3200,0,G-.45),W(-3200,3400,G-.45),W(4200,3400,G-.45),W(4200,0,G-.45),[.05,.055,.075],20);
  for(let x=-3200;x<4200;x+=100){if((x+3200)%800===0)put();q(W(x,0,G+.35),W(x+100,0,G+.35),W(x+100,0,seaZ-1),W(x,0,seaZ-1),C,52,[x,4.5,x+100,-1]);q(W(x,-.25,G+.35),W(x+100,-.25,G+.35),W(x+100,-.25,G-.35),W(x,-.25,G-.35),mul(C,1.2),52,[x,.7,x+100,0])}
 });
 group({...R,far:1600,flat:1},()=>{for(let x=-1000;x<1800;x+=20){if(x%200===0)put();q(W(x,-.25,G+.35),W(x+20,-.25,G+.35),W(x+20,1,G+.35),W(x,1,G+.35),mul(C,1.2),52,[x,0,x+20,1]);q(W(x,1,G+.1),W(x+20,1,G+.1),W(x+20,13,G+.1),W(x,13,G+.1),[.33,.31,.29],52,[x,0,x+20,12]);
   if(abs(x)>40)for(const u of [0,10])post(W(x+u,-.5,seaZ-1),W(x+u,-.5,G-.1),.35,[.17,.14,.11],5,.35,5)}});
 // promenade lamps: twin globes
 group({...R,far:1500,flat:1},()=>{for(let x=-980,i=0;x<1780;x+=28,i++){if(abs(x)<26)continue;if(i%10===0)put();const o=W(x,3,G+.1),F=frameAt(o,0),dk=[.1,.11,.12];post(F(0,0,0),F(0,0,.7),.16,dk,6,.1,51);post(F(0,0,.7),F(0,0,5),.06,dk,5,.05,51);post(F(-.7,0,4.7),F(.7,0,4.7),.04,dk,4,.04,51);for(const u of [-.7,.7])post(F(u,0,4.75),F(u,0,5.2),.2,[1.5,1.05,.55],6,.16,7);glow(F(0,0,5),[1.5,1,.5],2.2,2800);lamp(F(0,-.4,4.5),[1,.68,.34],1.4,16)}
  for(let x=-3150;x<4200;x+=54)if(x<-980||x>1780)glow(W(x,6,G+7),[1,.64,.3],2.4,9e3)});
 // low town along the shore beyond the terminal, west and far east
 group({...R,far:6000,flat:BRI_FLAT,bay:1},()=>{for(let i=0;i<86;i++){const west=i<52,x=west?-2900+i*46+hsh(i,200)*16:2500+(i-52)*46,w=14+hsh(i,201)*9,h=8+hsh(i,202)*16+(hsh(i,203)<.14?18:0),y=22+hsh(i,204)*18,n=round(h/3.6);if(i%12===0)put();const c=mul([[.34,.3,.27],[.3,.31,.34],[.36,.33,.28],[.3,.22,.19]][floor(hsh(i,205)*4)],.9),o=floor(hsh(i,206)*60);
   q(W(x-w,y,G+h),W(x+w,y,G+h),W(x+w,y,G),W(x-w,y,G),c,59,[o,n+o,o+round(w/1.9),o]);for(const e of [-1,1])q(W(x+e*w,y,G+h),W(x+e*w,y+16,G+h),W(x+e*w,y+16,G),W(x+e*w,y,G),mul(c,.8),59,[o+20,n+o,o+25,o]);q(W(x-w,y,G+h),W(x+w,y,G+h),W(x+w,y+16,G+h),W(x-w,y+16,G+h),[.07,.07,.09],51);
   if(hsh(i,207)<.5)glow(W(x,y-2,G+4),[1,.66,.32],2.4,6e3)}});
 group({...R,far:9e3,flat:1},()=>{for(let i=0;i<90;i++)glow(W(-1700+hsh(i,210)*1650,90+hsh(i,211)**1.5*2300,G+7+hsh(i,212)*9),mul(hsh(i,213)<.8?[1,.62,.28]:[.7,.85,1],.8+hsh(i,214)),2.6,9e3)});
 briTerminal();
 // finger piers: [x, length, half width, kind] 0 shed, 1 open deck with lamps, 2 pleasure pier with the wheel
 [[1750,120,17,0],[1880,90,9,1],[2010,125,17,0],[-610,110,16,0],[-470,95,9,1],[150,118,17,0],[285,92,9,1],[430,150,23,2],[600,125,17,0],[735,118,17,0],[870,100,9,1],[1010,128,18,0],[1160,120,17,0],[1310,95,9,1],[1460,125,17,0],[1600,118,17,0]].forEach(([x,L,w,k],i)=>group({...R,far:k===2?3200:2600,flat:BRI_FLAT,bay:1},()=>briPier(W,x,L,w,k,i)))
}
function briPier(W,x,L,w,k,i){
 const {q,tri,post,box,frameAt,lamp,glow}=K,G=cityZ,F=frameAt(W(x,0,G),PI),tim=[.2,.165,.135]; // v runs out over the water
 q(F(-w,0,.05),F(w,0,.05),F(w,L,.05),F(-w,L,.05),[.3,.27,.235],5,[0,0,w/2,L/4]);for(const e of [-1,1])q(F(e*w,0,.05),F(e*w,L,.05),F(e*w,L,-1.3),F(e*w,0,-1.3),tim,8,[0,0,L/4,1]);q(F(-w,L,.05),F(w,L,.05),F(w,L,-1.3),F(-w,L,-1.3),tim,8);
 for(let v=6;v<=L;v+=12)for(const e of [-1,1])post(F(e*(w-.4),v,seaZ-G-1),F(e*(w-.4),v,-.2),.45,tim,5,.45,5);for(let u=-w+3;u<w;u+=6)post(F(u,L,seaZ-G-1),F(u,L,.9),.4,tim,5,.36,5);
 if(k===0){// shed with a round-headed front on the water end
  const a=w-4,v0=8,v1=L-9,h=8,hr=12.4,c=[[.4,.36,.31],[.35,.2,.16],[.28,.33,.34],[.42,.38,.28]][i%4];
  for(const e of [-1,1]){q(F(e*a,v0,h),F(e*a,v1,h),F(e*a,v1,0),F(e*a,v0,0),mul(c,.95),59,[i*7,1,i*7+round((v1-v0)/5.5),0]);q(F(e*(a+.8),v0-.5,h-.3),F(e*(a+.8),v1+.5,h-.3),F(0,v1+.5,hr),F(0,v0-.5,hr),[.15,.16,.17],8,[0,0,12,1])}
  for(const v of [v0,v1]){const n=10;for(let j=0;j<n;j++){const u=(m)=>mix(-a-.6,a+.6,m/n),z=m=>h+.8+6.2*sqrt(max(0,1-(u(m)/(a+.6))**2));K.q4(F(u(j),v+sign(v-20)*.3,z(j)),F(u(j+1),v+sign(v-20)*.3,z(j+1)),F(u(j+1),v+sign(v-20)*.3,0),F(u(j),v+sign(v-20)*.3,0),[0,1],[1,1],[1,0],[0,0],mul(c,1.2),5)}
   const V=v+sign(v-20)*.42;q(F(-4,V,7.4),F(4,V,7.4),F(4,V,0),F(-4,V,0),[.06,.06,.07],8);for(let j=0;j<8;j++){const b=j*PI/8,d=(j+1)*PI/8;tri(F(0,V,8),F(3.9*cos(b),V,8+3.9*sin(b)),F(3.9*cos(d),V,8+3.9*sin(d)),[.5,.5],[.4,.3],[.6,.3],mul([1.2,.76,.36],.75+.3*(j%2)),7)}
   lamp(F(0,V+sign(v-20)*4,10),[1,.72,.4],1.7,19);glow(F(0,V+sign(v-20)*1.2,13.4),[1,.72,.4],2.6,3000)}
  for(let v=14;v<L-8;v+=17)for(const e of [-1,1]){glow(F(e*(a+1.4),v,6.4),[1,.7,.38],1.9,2800);lamp(F(e*(a+2.4),v,5.6),[1,.7,.38],1.2,12)}
 }else if(k===1){for(let v=8;v<=L;v+=14)for(const e of [-1,1]){post(F(e*(w-1),v,0),F(e*(w-1),v,5.4),.07,[.2,.2,.2],5,.05,51);glow(F(e*(w-1),v,5.6),[1,.74,.42],2,2800);lamp(F(e*(w-1.5),v,5),[1,.74,.42],1.3,13);post(F(e*(w-1),v,5.4),F(e*(w-1),v,5.8),.18,[1.5,1.1,.6],5,.14,7)}
  for(const e of [-1,1])for(let v=12;v<L-6;v+=15){const u=e*(w+8+hsh(i,v)*2),b=3+hsh(v,i);const S=(a,c,z)=>F(u+a,v+c,z+seaZ-G);for(const g of [-1,1])tri(S(g*b*.55,-5,1.4),S(0,6.5,1.7),S(0,0,-.5),[0,0],[1,0],[.5,1],[.7,.7,.68],51);q(S(-1.6,-5,1.5),S(1.6,-5,1.5),S(.3,5,1.7),S(-.3,5,1.7),[.35,.25,.16],51);post(S(0,.8,1.5),S(0,.8,14+hsh(v,3)*4),.07,[.75,.75,.75],4,.04,51)}
 }else{// the wheel
  const c=[0,L-34,31],R=26,N=24;for(const e of [-1,1]){for(const u of [-11,11])post(F(u,c[1]+e*3.2,0),F(0,c[1]+e*3.2,c[2]),.45,[.6,.6,.6],6,.35,51);}
  post(F(0,c[1]-3.4,c[2]),F(0,c[1]+3.4,c[2]),.9,[.6,.6,.6],8,.9,51);
  const P=(a,r,v=0)=>F(r*sin(a),c[1]+v,c[2]+r*cos(a));
  for(let j=0;j<N;j++){const a=j*TAU/N,b=(j+1)*TAU/N,m=(a+b)/2;for(const v of [-1.6,1.6]){post(P(a,R,v),P(b,R,v),.16,[.7,.7,.7],3,.16,51);}
   if(j%2===0){const d=.035,g=.5;q(P(a-d*.4,R,1.75),P(a+d*.4,R,1.75),P(a+d*6,1.6,1.75),P(a-d*6,1.6,1.75),[1,1,1],55,[3.998,0,3.02,1])}
   q(P(a,R+.5,1.8),P(b,R+.5,1.8),P(b,R-.4,1.8),P(a,R-.4,1.8),j%2?[1.5,.5,.9]:[1.4,1.1,.6],7,[.3,.3,.7,.7]);glow(P(a,R,2.2),j%3===0?[1.6,.4,.8]:j%3===1?[1.6,1.2,.6]:[.5,1.,1.6],2.6,4200);
   if(j%2){const o=P(a,R+1.4);box(frameAt(o,0),-1.1,-1,-2.2,1.1,1,0,[[.5,.1,.1],[.1,.25,.45],[.5,.4,.1]][j%3],51)}}
  // booths and strings of lamps
  for(let j=0;j<7;j++)for(const e of [-1,1]){const v=12+j*13;if(abs(v-c[1])<9)continue;const B=(u,q1,z)=>F(e*(w-5)+u,v+q1,z);box(B,-3,-3.6,0,3,3.6,3.2,[[.45,.12,.1],[.12,.26,.34],[.46,.36,.16]][(j+(e>0?1:0))%3],59,[j*9,1,j*9+3,0]);tri(B(-3.6,-4.2,3.2),B(3.6,-4.2,3.2),B(0,0,5.6),[0,0],[1,0],[.5,1],[.5,.14,.1],51);tri(B(-3.6,4.2,3.2),B(3.6,4.2,3.2),B(0,0,5.6),[0,0],[1,0],[.5,1],[.5,.14,.1],51);for(const g of [-1,1])tri(B(g*3.6,-4.2,3.2),B(g*3.6,4.2,3.2),B(0,0,5.6),[0,0],[1,0],[.5,1],[.6,.5,.4],51);lamp(B(-e*5,0,3),[1,.75,.45],1.5,12);glow(B(0,0,6),[1,.72,.4],1.8,3000)}
  for(let v=6;v<L;v+=9)for(const e of [-1,1])glow(F(e*w,v,5),[1,.8,.5],1.2,2800);lamp(F(0,c[1]+9,18),[1,.55,.7],1.4,26);lamp(F(0,c[1]+9,40),[.7,.7,1],1,26)}
 for(const e of [-1,1])glow(F(e*(w-.5),L,1.6),e<0?[1,.15,.08]:[.15,1,.42],1.2,2400)
}
// Port Aurelia ferry hall: long arcade over the water, hipped roof, clock tower in three stages
function briTerminal(){
 const {q,q4,tri,post,box,frameAt,lamp,glow,group}=K,G=cityZ,o=[BRI_X-232,shoreY(0)+9,G+.1],F=frameAt(o,0),st=[.5,.47,.41],roof=[.13,.17,.165],w=78,d=30;
 group({from:4640,to:6750,far:3600,flat:BRI_FLAT,bay:1},()=>{
  const wall=(a,b,c,e,z0,z1,n,fl,k,col=st)=>q(F(a,b,z1),F(c,e,z1),F(c,e,z0),F(a,b,z0),col,59,[k,fl,k+n,0]);
  const front=(W1,D0,D1,z0,z1,n,m,k)=>{wall(-W1,D0,W1,D0,z0,z1,n,1,k);wall(W1,D0,W1,D1,z0,z1,m,1,k+40);wall(W1,D1,-W1,D1,z0,z1,n,1,k);wall(-W1,D1,-W1,D0,z0,z1,m,1,k+50)};
  front(w,0,d,0,10.5,23,5,3);box(F,-w-.6,-.6,10.5,w+.6,d+.6,11.5,[.58,.55,.48],5);front(w-5,4,d-4,11.5,16,32,5,7);box(F,-w+4.2,3.2,16,w-4.2,d-3.2,16.6,[.58,.55,.48],5);
  const R=[[-w+4.5,3.6],[w-4.5,3.6],[w-4.5,d-3.6],[-w+4.5,d-3.6]],T=[[-w+16,d/2],[w-16,d/2]];q(F(...T[0],23),F(...T[1],23),F(...R[1],16.6),F(...R[0],16.6),roof,8,[0,0,9,1]);q(F(...T[0],23),F(...T[1],23),F(...R[2],16.6),F(...R[3],16.6),roof,8,[0,0,9,1]);tri(F(...T[0],23),F(...R[0],16.6),F(...R[3],16.6),[0,0],[0,1],[1,1],roof,8);tri(F(...T[1],23),F(...R[1],16.6),F(...R[2],16.6),[0,0],[0,1],[1,1],roof,8);
  // end pavilions
  for(const e of [-1,1]){const B=(u,v,z)=>F(e*(w-7)+u,v,z);box(B,-8,-2.4,0,8,d+2.4,15.5,[.52,.49,.43],5);q(B(-5,-2.7,13.5),B(5,-2.7,13.5),B(5,-2.7,1),B(-5,-2.7,1),st,59,[60+e*3,1,62+e*3,0]);box(B,-8.6,-3,15.5,8.6,d+3,16.5,[.6,.57,.5],5);for(const [a,b] of [[-1,1]])for(const v of [-3,d+3])tri(B(-8.6,v,16.5),B(8.6,v,16.5),B(0,v,20.5),[0,0],[2,0],[1,1],[.5,.47,.42],5);for(const g of [-1,1])q(B(g*8.6,-3,16.5),B(g*8.6,d+3,16.5),B(0,d+3,20.5),B(0,-3,20.5),roof,8,[0,0,3,1])}
  // tower
  const tw=(a,z0,z1,c,k=5)=>{const v=d/2-3;box(F,-a,v-a,z0,a,v+a,z1,c,k,[0,0,a/3,(z1-z0)/6])},v=d/2-3,lit=[.6,.56,.49];
  tw(8.6,0,24,lit);tw(9.2,24,25,[.66,.62,.54]);tw(7,25,44,lit);for(const e of [-1,1])for(const g of [-1,1])post(F(e*7,v+g*7,25),F(e*7,v+g*7,45.2),.9,[.66,.62,.54],8,.8,5);tw(7.8,44,45.2,[.68,.64,.56]);tw(6.2,45.2,58,lit);tw(7,58,59,[.68,.64,.56]);
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const C=(r,z,n)=>F(dx*(6.2+n)+dy*-r,v+dy*(6.2+n)+dx*r,z);
   for(const u of [-3,0,3])q(F(dx*7.15+dy*-(u-.8),v+dy*7.15+dx*(u-.8),41),F(dx*7.15+dy*-(u+.8),v+dy*7.15+dx*(u+.8),41),F(dx*7.15+dy*-(u+.8),v+dy*7.15+dx*(u+.8),28),F(dx*7.15+dy*-(u-.8),v+dy*7.15+dx*(u-.8),28),[1.05,.66,.3],7,[.25,.1,.75,.9]);
   for(let i=0;i<20;i++){const a=i*TAU/20,b=(i+1)*TAU/20,uv=t=>[.833+.1185*cos(t)*(dy<0||dx>0?1:1),.72-.186*sin(t)];tri(C(0,51.6,.5),C(4.6*cos(a),51.6+4.6*sin(a),.5),C(4.6*cos(b),51.6+4.6*sin(b),.5),[.833,.72],uv(a),uv(b),[1.5,1.4,1.2],9);q(C(4.6*cos(a),51.6+4.6*sin(a),.5),C(4.6*cos(b),51.6+4.6*sin(b),.5),C(5.2*cos(b),51.6+5.2*sin(b),.6),C(5.2*cos(a),51.6+5.2*sin(a),.6),[.7,.52,.22],51)}
   glow(C(0,51.6,2.2),[1,.82,.5],6.5,5200)}
  for(const e of [-1,1])for(const g of [-1,1])post(F(e*5,v+g*5,59),F(e*5,v+g*5,65),.5,lit,6,.45,5);for(const [a,b,c,e] of [[-3.4,-3.4,3.4,-3.4],[3.4,-3.4,3.4,3.4],[3.4,3.4,-3.4,3.4],[-3.4,3.4,-3.4,-3.4]])q(F(a,v+b,65),F(c,v+e,65),F(c,v+e,59),F(a,v+b,59),[1.2,.78,.36],7,[.25,.25,.75,.75]);glow(F(0,v,62),[1,.72,.38],8,5200);tw(6.2,65,65.8,[.68,.64,.56]);
  for(const [a,b,c,e] of [[-6,-6,6,-6],[6,-6,6,6],[6,6,-6,6],[-6,6,-6,-6]])tri(F(a,v+b,65.8),F(c,v+e,65.8),F(0,v,80),[0,0],[2,0],[1,3],[.16,.3,.26],5);post(F(0,v,79),F(0,v,86),.25,[.8,.6,.25],5,.05,51);glow(F(0,v,86),[1,.12,.06],2.2,5200);
  // floodlights on the tower stages
  for(const [z,r,R1] of [[27,10.5,20],[47,9.5,17],[12,13,18],[60,8,12]])for(const [a,b] of [[0,-1],[1,0],[-1,0],[0,1]])lamp(F(a*r,v+b*r,z),[1,.8,.5],.85,R1);
  for(let u=-w+8;u<w;u+=12){lamp(F(u,-4,4.6),[1,.7,.38],1.25,13);glow(F(u,-1.2,4.6),[1,.7,.38],1.5,3000)}
  // roof letters facing the bay
  briText(F,'PORT AURELIA',-67,1.5,17.6,6.2,[1.8,.36,.16],.46);for(const u of [-60,-48,-36])glow(F(u,0,20.6),[1,.2,.08],5,3600);
  briText(F,'FERRY',24,1.5,17.6,6.2,[1.8,.36,.16],.46);for(const u of [28,40])glow(F(u,0,20.6),[1,.2,.08],5,3600);
  for(let u=-66;u<60;u+=6)if(u<-8||u>20)post(F(u,1.9,11.5),F(u,1.9,17.8),.1,[.2,.2,.2],3,.1,51);
  // slips: two gangways on floats, a second boat lying alongside
  for(const u of [-40,10]){box(F,u-3,-46,seaZ-G-.5,u+3,-30,seaZ-G+1.2,[.2,.19,.18],5);q(F(u-1.6,-9,.3),F(u+1.6,-9,.3),F(u+1.6,-34,seaZ-G+1.4),F(u-1.6,-34,seaZ-G+1.4),[.3,.3,.3],8);for(const e of [-1,1]){post(F(u+e*1.6,-9,1.5),F(u+e*1.6,-34,seaZ-G+2.6),.06,[.5,.5,.5],4,.06,51);post(F(u+e*5,-44,seaZ-G-1),F(u+e*5,-44,6),.5,[.2,.17,.14],6,.45,5);glow(F(u+e*5,-44,6.6),[1,.75,.42],1.8,2800)}lamp(F(u,-38,3),[1,.75,.42],1.5,16)}
 });
 briFerry(-257,6118,PI/2)
}

// pictures only: a stand-in for the town built in city.js
function briPlaceholder(){
 const {q,glow,group,put}=K;group({from:4560,to:6750,far:6000,flat:BRI_FLAT,bay:1},()=>{for(let i=0;i<170;i++){const x=250+hsh(i,300)*1650,y=5180+hsh(i,301)*1300,c=exp(-(((x-1150)/420)**2)),h=22+hsh(i,302)*40+c*(40+230*hsh(i,303)**2),w=13+hsh(i,304)*13;if(i%20===0)put();q([BRI_X+x-w,y,cityZ+h],[BRI_X+x+w,y,cityZ+h],[BRI_X+x+w,y,cityZ],[BRI_X+x-w,y,cityZ],[.2,.2,.24],59,[i,round(h/7),i+round(w/3),0]);if(h>130)glow([BRI_X+x,y,cityZ+h+6],[1,.12,.06],3.4,8e3);if(i%2)glow([BRI_X+x,y-3,cityZ+h*.5],[1,.72,.4],3,6e3)}})
}
function buildBridge(){
 briAnchor(4880,1);briAnchor(6170,-1);briTower(A.tw1);briTower(A.tw2);briCables();briDeck();briFurniture();briRamp();briBay();if(BRI_PLACEHOLDER)briPlaceholder()
}
