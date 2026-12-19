const finish=2370,track=[],zs=[],hd=[],sl=[],roadStart=-60;
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const turns=[[55,235,.52],[199,431,-.69],[407,635,.68],[623,778,-.48],[765,946,.62],[935,1198,-.73],[1180,1400,.68],[1375,1530,-.29],[1510,1770,-.61],[1708,1980,.37]];
function heading(s){let h=0;for(let [a,b,y] of turns)if(s>a&&s<b)h+=y*sin(PI*(s-a)/(b-a))**2;return h}
function height(s){return 6*sm(54,260,s)-14*sm(265,542,s)+7*sm(570,821,s)-19*sm(832,1190,s)+7*sm(1230,1370,s)-13*sm(1566,1820,s)+8*sm(1865,2190,s)-4*sm(2210,2500,s)}
let tx=0,ty=roadStart;
for(let j=roadStart;j<2700;j++){
 track.push([tx,ty,height(j)]);let h=heading(j+.5);tx+=sin(h);ty+=cos(h)
}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
const skyColor=[.105,.14,.207];
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co;flat out int k;
void main(){w=a;v=b;co=c.rgb;k=int(c.a);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,co;flat in int k;
uniform sampler2D road,forest,bark,academy,signs,hall;
uniform vec3 eye;uniform vec4 car,bike,bike2;uniform float brake,prog;
out vec4 frag;
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
void main(){
float d=length(w-eye);
vec3 col=co;
if(k==1){
 float x=v.x,y=v.y;
 float u=texture(road,v*.134).r;
 float grain=texture(road,v*.79).r;
 float b=texture(road,vec2(x*.852,y*.064)).r;
 float wtr=max(.0,(u*.78+grain*.22-.53)*3.);
 float rou=.40+.61*u+.22*grain+.18*b;
 float street=mod(y+18.,36.)-18.;
 float under=step(1392.,y)*(1.-step(1584.,y));
 float bridge=smoothstep(1820.,1850.,y);
 vec2 D=vec2(x-car.x,y-car.y);vec2 E=vec2(x-bike.x,y-bike.y);vec2 E2=vec2(x-bike2.x,y-bike2.y);
 float reflectance=.31+wtr*.79;
 vec3 albedo=mix(vec3(.132,.158,.204),vec3(.18,.183,.19),under);
 albedo*=1.-.49*smoothstep(4.6,6.5,abs(x));
 float width=max(.012,fwidth(x));
 float paint=1.-smoothstep(.052-width*.4,.061+width,abs(abs(x)-.123));
 float line=1.-smoothstep(.06-width*.4,.071+width,abs(abs(x)-4.76));
 float broken=step(1836.,y)*step(mod(y,8.),4.)*(1.-smoothstep(.05,.08+width,abs(x)));
 float pavement=smoothstep(9.,16.,y);
 albedo=mix(albedo,vec3(.9,.60,.161),paint*pavement*(1.-bridge)*.83);
 albedo=mix(albedo,vec3(.61,.66,.68),pavement*max(line,broken));
 float strips=step(2369.,y)*step(y,2372.);
 albedo+=strips*vec3(.62)*step(1.,mod(floor(x/.48)+floor(y/.48),2.));
 float seam=step(1835.,y)*smoothstep(17.86,17.99,mod(y,18.));
 albedo*=1.-.39*seam;
 float lanes=exp(-sq((abs(abs(x)-2.34)-.87)/.34))*.1;
 col=albedo*(rou-lanes)*(.73+.27*grain);
 float lit=spot(vec2((abs(x)-4.)*.72,street*.47),.108);
 vec3 sodium=mix(vec3(1.,.656,.315),vec3(.78,.91,1.),bridge);
 col+=sodium*(.15*lit+.51*reflectance*exp(-sq((abs(x)-4.45)*1.47)-sq(street/10.)));
 col+=vec3(.83,.46,.17)*under*(.15+.18*exp(-sq((mod(y+6.,12.)-6.)*.36)));
 col+=vec3(.09,.12,.17)*reflectance*bridge;
 col+=vec3(1.,.506,.15)*exp(-sq((x-2.8)/.9))*reflectance*(1.-smoothstep(0.,12.,y))*.53;
 D.x-=car.z*D.y;E.x-=bike.z*E.y;E2.x-=bike2.z*E2.y;
 col+=vec3(1.,.929,.736)*cone(D)*car.w*(.13+.31*u+.19*wtr);
 col+=vec3(.82,.9,1.)*cone(E)*bike.w*(.22+.28*u+.08*wtr);
 col+=vec3(.82,.9,1.)*cone(E2)*bike2.w*(.19+.24*u);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*.4*reflectance*car.w;
 col+=vec3(1.,.055,.03)*exp(-sq(E.x*3.)-sq((E.y+1.5)/2.3))*bike.w*reflectance*(.35+.9*brake);
 col+=vec3(1.,.055,.03)*exp(-sq(E2.x*3.)-sq((E2.y+1.5)/2.3))*bike2.w*reflectance;
 col*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.))*car.w;
 col*=1.-.90*exp(-sq(E.x/.49)-sq(E.y/1.43))*bike.w;
 col*=1.-.90*exp(-sq(E2.x/.49)-sq(E2.y/1.43))*bike2.w;
 if(y<24.)col+=vec3(.96,.47,.156)*reflectance*.28*exp(-sq(sin(x*1.3)*3.));
 if(abs(x)>5.47&&y>15.)col*=.66;
 col=mix(col,.72+.28*(1.-exp(-(col-.72)*2.6)),step(.72,col));   // soft shoulder where several lamps overlap
}else if(k==2){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.009,.015);
}else if(k==3){col=co*texture(bark,v).r;}
else if(k==4){col=texture(academy,v).rgb*co;}
else if(k==5){col=co*(.47+.6*texture(road,v).r);}
else if(k==6){col=texture(signs,v).rgb*co;}
else if(k==7){
 vec2 p=v-.5;float h=dot(p,p);col=co*(.45+exp(-h*8.)*.65);
}
else if(k==8){col=co*(.69+.33*texture(road,v).r)*(.72+.28*abs(cos(w.y*.524)));}
else if(k==9){col=texture(hall,v).rgb*co+vec3(.022,.025,.054);}
else if(k==10){vec2 uv=vec2(w.x+w.y*.67,w.z)*.19;
 float band=sin(uv.y*7.+uv.x*3.+texture(road,uv*.69).r*4.);
 col=co*(.095+texture(road,uv*.46).r*.56+texture(bark,uv*.46).r*.57+.11*band);}
else if(k==11){
 // Office and apartment glazing. Whole floors stay lit here and there, most rooms are dark.
 vec2 u=fract(v),id=floor(v);float noise=fract(sin(dot(id,vec2(41.63,12.93)))*3864.),n2=fract(noise*17.3);
 float panes=step(.15,u.x)*step(u.x,.87)*step(.17,u.y)*step(u.y,.73);
 float level=step(.8,fract(sin(id.y*7.31+floor(v.x/14.)*3.7)*91.7));
 float on=max(step(.72,noise),level*step(.3,noise));
 vec3 lamp=mix(vec3(.96,.63,.27),vec3(.5,.68,.9),step(.68,n2))*(.45+.75*fract(noise*7.));
 float shimmer=1.-smoothstep(.2,1.,fwidth(v.x)+fwidth(v.y));
 col=co*(.72+.28*step(.75,u.y))+mix(vec3(.105,.085,.062),on*lamp*panes,shimmer);
}else if(k==12){
 // Bay water: long swell, wind ripple, and light columns that always run toward the viewer.
 vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y);
 float n=texture(road,w.xy*.032+vec2(.0,.01)).r,m=texture(road,vec2(w.x*.011,w.y*.074)).r,f=texture(road,vec2(w.x*.21,w.y*.9)).r;
 float cell=az*31.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.45,h);
 float brk=smoothstep(.42,.8,m*.55+f*.6+.16*sin(w.y*.35+n*9.));
 float reach=smoothstep(40.,260.,d)*(1.-.45*smoothstep(700.,1100.,d));
 float ahead=smoothstep(-.25,.5,e.y/d);
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.86,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m+.08*sin(w.x*.28+w.y*1.22+n*4.1));
 col+=lampc*colm*brk*reach*ahead*.7;
 col+=vec3(.42,.5,.66)*pow(max(0.,1.-abs(az-.5)*5.),2.)*brk*f*smoothstep(60.,300.,d)*.5;
 col+=vec3(.28,.16,.06)*smoothstep(300.,1000.,d)*ahead*(.4+.6*m);
}else if(k==14){
 // Mountain: faceted rock where it is steep, duff and brush where it lies back.
 vec3 nn=normalize(cross(dFdx(w),dFdy(w)));if(nn.z<0.)nn=-nn;
 vec2 p=nn.z>.82?w.xy:abs(nn.x)>abs(nn.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,s2=texture(bark,vec2(p.y,p.x)*.09).r,t3=texture(road,p*.23).r,t4=texture(road,p*.047).r;
 float t5=texture(road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 vec3 duff=mix(vec3(.04,.07,.065),vec3(.075,.095,.07),a)*(.55+.8*t3);
 vec3 alb=mix(rock,duff,smoothstep(.56,.74,nn.z+(a-.5)*.34));
 float moon=max(0.,dot(nn,vec3(-.33,-.6,.73)));
 vec3 lampl=max(co-1.,0.);
 col=min(co,1.)*alb*(vec3(.3,.36,.5)+moon*vec3(.62,.72,.95))+alb*lampl+vec3(.008,.012,.022);
}else if(k==15){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.008,.014);
}else if(k==16){
 // Board-formed concrete with rain streaks
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,st=texture(road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*st);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));
}
float far=135.+smoothstep(1730.,1910.,prog)*250.;
float fog=smoothstep(7.,far,d);
if(k==4||k==9)fog=.043;
if(k==10)fog*=.77;
if(k>=11)fog=smoothstep(80.,940.,d)*.81;
if(k==14||k==15)fog=smoothstep(24.,620.,d)*.93;
if(k==16)fog=smoothstep(7.,far+90.,d);
if(k==17)fog*=.45;
if(k==11)col*=vec3(.737,.726,.723);
if(k==7)fog*=.66;
if(k==2&&d>far-10.){if(d>far+6.)discard;fog=mix(fog,1.,smoothstep(far-10.,far+6.,d));}
vec3 fogc=mix(vec3(.083,.108,.176),vec3(.087,.101,.17),smoothstep(1820.,1900.,prog));
if(k!=1&&k!=4&&k!=7)col+=vec3(.15,.11,.065)*exp(-sq((w.z-car.w*0.)*.01))*exp(-sq((d-10.)/10.))*max(.0,1.-abs(w.z-eye.z)*.45)*.24;
frag=vec4(mix(col,fogc,fog*.92),1.);}`);
const chunks=[],beacons=[];
function buildRoad(){
 let a=[],lo=-48;
 const q=(A,B,C,D,col,k=0,uv=[0,0,1,1])=>{
 const [x,y,r,b]=uv;
 for(const [w,u,v] of [[A,x,y],[B,r,y],[C,r,b],[A,x,y],[C,r,b],[D,x,b]])a.push(...w,u,v,...col,k)
 };
 function put(){let vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(new Float32Array(a));attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20);chunks.push({lo,vao,n:a.length/9});gl.bindVertexArray(null);a=[]}
 function post(A,B,r,c,n=6,r2=r,k=0){
 const m=unit(sub(B,A)),u=unit(cross(m,abs(m[2])>.91?[1,0,0]:up)),v=cross(u,m);
 const o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));
 let h=o(0);
 for(let i=1;i<=n;i++){
 let l=o(i);let col=mul(c,.72+.3*h[0]+.17*h[2]);q(add(A,mul(h,r)),add(A,mul(l,r)),add(B,mul(l,r2)),add(B,mul(h,r2)),col,k,[(i-1)/n,1,i/n,0]);h=l}
 }
 const along=(s,h,x,z,c,r=.08)=>post(at(s,x,z),at(h,x,z),r,c,5);
 const light=(p,c,r=1)=>beacons.push({s:lo,p,c,r});
 const steel=[.43,.47,.515],ash=[.135,.14,.16],tan=[.35,.27,.206],orange=[1,.64,.24],ice=[.68,.83,1],oxide=[.58,.18,.093];
 academyGrounds(q,post,light);
 for(let e of [-1,1]){
  for(let j=-32;j<13;j+=4){
   let r=12+1.74*sin(j*e)+max(0,-j-8)*1.34;
   let foliage=[.43,.52,.53],c=[.18,.18,.19];
   q(at(j,11*e,-.12),at(j+4,11*e,-.12),at(j+4,11*e,.62),at(j,11*e,.62),c,8);
   along(j,j+4,11*e,.64,steel,.13);
   post(at(j,11*e),at(j,11*e,.83),.3,ash,5);
   post(at(j,11*e,.83),at(j,11*e,.94),.36,steel,5);
   post(at(j,r*e,-.2),at(j,r*e,23),.8,[.31,.24,.22],11,.47,3);
   for(let i of [0,1,2]){
    let x=e*([10,16,24][i]+max(0,-j-4)*1.83),w=[2.2,9,15][i],z=[2.35,23,35][i],y=j+i*.83;
    q(at(y-w,x,z),at(y+w,x,z),at(y+w,x,-.16),at(y-w,x,-.16),foliage,2,i===0?[.48,.61,.99,1]:[.01,0,.46,1]);
   }
  }
 }
 for(let s=-48;s<2592;s+=2){
 if(s>lo&&s%48==0){put();lo=s}
 const b=s+2,bridge=s>=1836,tun=s>=1392&&s<1584;
 const wide=y=>6.2+5*(1-sm(2,20,y));
 let x=wide(s),x2=wide(b);
 q(at(s,-6.2),at(s,6.2),at(b,6.2),at(b,-6.2),[1,1,1],1,[-6.2,s,6.2,b]);
 if(x>6.2)for(let i of [-1,1])q(at(s,6.2*i),at(s,x*i),at(b,x2*i),at(b,6.2*i),[1,1,1],1,[6.2*i,s,x2*i,b]);
 for(let e of [-1,1]){
 if(s===1392||s===1584)hollowRock(q,post,light,s,e);
 if(!bridge){
 let h=(3+3*sin(s*.034+e))*sm(7,38,s);
 q(at(s,e*x,-.015),at(b,e*x2,-.015),at(b,16*e,h),at(s,16*e,h),[.072,.094,.082],5,[0,s*.2,1,b*.2]);
 if(!tun&&s>=12)q(at(s,16*e,h-.2),at(b,16*e,h-.2),at(b,e*56,13),at(s,e*56,13),[.064,.075,.112],5);
 // Past the tunnel the hillside falls away to the bay, ending in a bluff under the bridge head
 if(s>=1640){
  const sea=at(2180)[2]-seaDrop-1,f=sm(1640,1800,s),g=sm(1640,1800,b);
  q(at(s,e*56,13),at(b,e*56,13),at(b,e*(56+70*g),mix(13,sea-height(b),g)),at(s,e*(56+70*f),mix(13,sea-height(s),f)),[.9,.9,.9],14);
  if(s===1834){
   q(at(b,e*6.2,-.3),at(b,e*16,h),at(b+16,e*30,sea-height(b)),at(b+3,e*6.2,sea-height(b)),[.9,.9,.9],14);
   q(at(b,e*16,h),at(b,e*56,13),at(b+10,e*126,sea-height(b)),at(b+16,e*30,sea-height(b)),[.9,.9,.9],14);
   q(at(b,e*56,13),at(b,e*56,13),at(b,e*126,sea-height(b)),at(b+10,e*126,sea-height(b)),[.9,.9,.9],14);
   if(e>0)q(at(b,-6.2,-.3),at(b,6.2,-.3),at(b+3,6.2,sea-height(b)),at(b+3,-6.2,sea-height(b)),[.55,.55,.55],16)
  }
 }
 }
 if(s>=0&&s%6===0){
 for(let x of [-.11,.11,4.72,-4.72]){
 const a=at(s,x,.015);q(a,add(a,[.075,0,0]),add(a,[.075,.08,.023]),add(a,[0,.08,.023]),abs(x)<1?[1,.72,.17]:[.78,.78,.71],7)
 }}
 if(s>=12&&s%4===0){
 let p=5.63*e;
 if(bridge||tun||s<56){
 q(at(s,p),at(s+4,p),at(s+4,p,.78),at(s,p,.78),bridge?[.19,.225,.278]:[.31,.295,.274],5);
 along(s,s+4,p,.78,steel,.063);if(bridge)along(s,s+4,p,1.14,oxide,.044);
 }else{
 post(at(s,e*5.8),at(s,e*5.8,.81),.074,ash,5);
 for(let [z,h,c] of [[.42,.22,[.24,.258,.299]],[.64,.047,steel],[.397,.042,ash]]){
 q(at(s,p,z),at(s+4,p,z),at(s+4,p,z+h),at(s,p,z+h),c,8)
 }}
 if(s%12===0){
 post(at(s,p,.68),at(s,p,1.09),.04,ash,5);
 post(at(s,p,.94),at(s,p,1.09),.054,e<0?orange:ice,5);
 }}
 if(s>=14&&!bridge&&!tun){
 if(rnd()<.53){
 let u=7.7+rnd()*4.8,r=.35+rnd()*.88,j=s+rnd()*2;
 if(s<1340||s>=1392)post(at(j,e*u,-.48),at(j+1,e*(u+.33),22),r,[.28,.205,.199],9,r*.58,3);
 }
 for(let jj=0;jj<4;jj++){
 let j=s+rnd()*2,x0=e*(jj==0?6.35+rnd()*1.8:11+rnd()*26),h=jj==0?.58+rnd()*1.56:jj===1?20+rnd()*26:7+rnd()*16,w=h*(jj===0?1.04:jj===1?.35:.42);
 // Leave a drivable corridor even where the forest cards cross.
 if(jj>0)w=min(w,abs(x0)-5.18);
 let o=at(j,x0,jj===0?-.15:-2);
 let u=mul([1,.6*sin(j),0],w);
 let v=mul(up,h),t=jj===0?[.48,.61,.99,1]:jj===1?[.01,.0,.46,1]:[.57,0,.92,.609];
 let col=mul(jj===0?[.52,.65,.62]:[.41,.53,.58],.65+rnd()*.42);
 if(jj&&s>=1340&&s<1392&&jj!==3)continue;
 q(add(sub(o,u),v),add(add(o,u),v),add(o,u),sub(o,u),col,2,t);
 if(jj===1){let y=[0,w,0];q(add(sub(o,y),v),add(add(o,y),v),add(o,y),sub(o,y),col,2,t)}
 }}
 if(tun){
 for(let i=0;i<7;i++){
 const A=(d,n)=>at(d,5.95*e*cos(n*PI/14),1.82+5.38*sin(n*PI/14));
 let c=mul([.39,.333,.261],.61+.26*sin(i*.89));
 q(A(s,i),A(b,i),A(b,i+1),A(s,i+1),c,8,[0,0,.4,.4]);
 if(s%12==0)post(A(s,i),A(s,i+1),.168,[.27,.217,.18],5);
 if(i==2&&s%6===0){post(A(s,i),A(s+3,i),.116,[1,.75,.37],5);light(A(s,i),orange,1.8)}
 }
 q(at(s,e*5.95),at(s+2,e*5.95),at(s+2,e*5.95,1.82),at(s,e*5.95,1.82),[.39,.346,.32],8);
 }
 if(s>=-12&&(s<24?s%12==0:s%36===0)&&!tun){
 let x=e*(s<12?6.55:5.99),h=s<24?3.6:7.46;
 post(at(s,x),at(s,x,h),.096,steel,7,.055);
 let ox=s<24?x:x-1.55*e,c=bridge?ice:orange;
 if(s>=24)post(at(s,x,h),at(s,ox,h+.28),.037,steel,6);
 let o=at(s,ox,h+.21);
 post(at(s,ox,h-.026),at(s,ox,h+.36),s<24?.169:.133,[1,.92,.714],6,s<24?.24:.16,7);
 post(at(s,ox,h+.36),at(s,ox,h+.56),.27,ash,6,.03);
 if(s<24){
 for(let [z,H,r,rr,C] of [[0,.18,.31,.31,ash],[.18,.36,.29,.2,tan],[.36,1.09,.19,.153,ash],[1.09,1.18,.2,.2,tan],[1.18,1.35,.2,.09,ash],[h-.18,h-.026,.09,.235,ash]]){
 post(at(s,ox,z),at(s,ox,H),r,C,8,rr)}
 for(let j=0;j<6;j++){
 let f=(z,r)=>at(s+r*sin(j*PI/3),ox+r*cos(j*PI/3),z);
 post(f(h-.026,.173),f(h+.36,.244),.017,ash,4)}
 }
 light(o,c,s<24?1.47:2.25)
 }
 if(bridge){
 if(s%4===0){
 for(let j=0;j<4;j++)post(at(s+j,5.69*e,.75),at(s+j,5.69*e,1.21),.048,oxide,4);
 along(s,s+4,5.71*e,1.22,oxide,.078);
 if(s%24===0)light(at(s,5.71*e,1.16),ice,1.24)
 }
 let u=7.39*e;
 // Walkway, outer rail and the stiffening girder below the deck
 q(at(s,5.9*e,.2),at(b,5.9*e,.2),at(b,8.3*e,.2),at(s,8.3*e,.2),[.2,.215,.25],5,[0,s*.3,1,b*.3]);
 q(at(s,8.3*e,.2),at(b,8.3*e,.2),at(b,8.3*e,-2.7),at(s,8.3*e,-2.7),[.36,.12,.075],8);
 if(e>0)q(at(s,-8.3,-2.7),at(b,-8.3,-2.7),at(b,8.3,-2.7),at(s,8.3,-2.7),[.1,.05,.04]);
 if(s%4===0){along(s,s+4,8.2*e,1.32,oxide,.05);along(s,s+4,8.2*e,.76,oxide,.028);post(at(s,8.2*e,.2),at(s,8.2*e,1.32),.04,oxide,4)}
 if(s%8===0)post(at(s,8.3*e,.1),at(s+8,8.3*e,-2.6),.07,[.5,.17,.1],4);
 // Main cable: a parabola between the towers, sagging back spans down to the anchorages
 const back=t=>2.2+50.8*t-3.5*sin(PI*t);
 const cab=y=>y<1968?back((y-1836)/132):y<=2292?9+.0016766*(y-2130)**2:back((2424-y)/132);
 if(s<2424){
 post(at(s,u,cab(s)),at(b,u,cab(b)),.27,oxide,6);
 if(s%6===0&&cab(s)>1.7){
  post(at(s,u,.2),at(s,u,cab(s)),.042,[.62,.3,.21],4);
  post(at(s,u,cab(s)-.34),at(s,u,cab(s)+.34),.36,[.3,.1,.07],6)
 }
 if(s%12===6&&cab(s)>3){let z=cab(s)+.52,r=.3;q(at(s,u-r,z+r),at(s,u+r,z+r),at(s,u+r,z-r),at(s,u-r,z-r),[1,.84,.56],17)}
 }
 if(s===1836||s===2424){let [X,Y,Z]=at(s,u);blocks(q)(X,Y,Z-1,3.4,10,3.6,[.3,.3,.31])}
 if([1968,2292].includes(s)){
 tower(q,post,light,s,e);
 for(let h of [13,25,37,49]){
 post(at(s,u,h),at(s,0,h),1.17,oxide,4);post(at(s,u,h-5),at(s,0,h),.61,oxide,4);
 light(at(s,u*.74,h-1),orange,2)
 }
 post(at(s,u,55),at(s,u,56),.4,[1,.15,.1],6);light(at(s,u,56),[1,.14,.07],3.1)
 }}
 if([54,426,794,1326,1752,2370].includes(s)){
 post(at(s,e*5.31),at(s,e*5.31,6.72),.14,steel);
 if(e===1){
 post(at(s,-5.32,6.42),at(s,5.32,6.42),.16,steel);
 let i=[54,426,794,1326,1752,2370].indexOf(s);
 q(at(s-.21,-4.24,6.87),at(s-.21,4.24,6.87),at(s-.21,4.24,4.98),at(s-.21,-4.24,4.98),[.91,.94,.99],6,[0,i/8,1,(i+1)/8]);
 if(s===2370)finishGantry(q,post,light,s)
 }}
 if(s>72&&s<1790&&!tun&&s%12===0&&e*(heading(s+12)-heading(s))<-.08){
 const p=e*5.77;
 q(at(s,p-.49,1.98),at(s,p+.49,1.98),at(s,p+.49,1),at(s,p-.49,1),[.97,.82,.51],6,[e<0?0:.222,.75,e<0?.222:0,.875]);
 post(at(s+.02,p),at(s+.02,p,1.6),.035,steel,5)
 }
 }}
 put();lo=9998;mountain(q,post);put();lo=9999;waterfront(q,post);put()
}
function signs(){
 let img=document.createElement('canvas');img.width=1024;img.height=1824;let g=img.getContext('2d');
 for(let [j,t] of ['Ridge Gate','Bear Creek Rd','Russian Ridge','Hollow Rock Tunnel','Bay Crossing','FINISH'].entries()){
 let y=j*228;g.fillStyle=j===5?'#8c2225':'#0e5349';g.fillRect(0,y,1024,228);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,210);g.fillStyle='#fffceb';g.textAlign='center';g.font='bold 85px Arial';g.fillText(t,512,y+106,955);g.font='bold 53px Arial';g.fillText(j===5?'★    ★    ★    ★    ★':'↓                 SOUTH                 ↓',512,y+190)}
 g.fillStyle='#ffad17';g.fillRect(0,1368,228,228);g.strokeStyle='#171819';g.lineWidth=43;g.beginPath();g.moveTo(77,1380);g.lineTo(165,1482);g.lineTo(77,1584);g.stroke();
 for(let i=0;i<21;i++)for(let j=0;j<6;j++){g.fillStyle=(i+j)%2?'#f4f1e6':'#15161a';g.fillRect(256+i*38,1368+j*38,38,38)}
 g.fillStyle='#8d867a';g.fillRect(0,1596,1024,228);g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(14,1610,996,200);
 g.fillStyle='#3a3632';g.font='bold 96px Georgia';g.fillText('HOLLOW  ROCK',512,1708,900);g.font='bold 46px Georgia';g.fillText('—  1937  —',512,1780);
 texture('signs',img,false)
}
// me, other, car: [x, s, yaw, on] of the player's bike, the second bike and the car
function drawEnvironment(s,me,other,car,brake){
 nightSky(s);let u=use(envPr,['road','forest','bark','academy','signs','hall']);
 gl.uniform4fv(u.car,car);gl.uniform4fv(u.bike,me);gl.uniform4fv(u.bike2,other);gl.uniform1f(u.brake,brake);gl.uniform1f(u.prog,s);
 for(let chunk of chunks)if(chunk.lo===9999?s>1596:chunk.lo===9998?s>1040&&s<1720:chunk.lo>=s-(s<60?110:69)&&chunk.lo<s+(s<1510?160:425)){
 gl.bindVertexArray(chunk.vao);gl.drawArrays(gl.TRIANGLES,0,chunk.n)}
 gl.bindVertexArray(null)
}

// Backdrop: the painted bay sheet, folded so its own bridge never stands beside the modelled one.
const skyFold=program(full,`in vec2 uv;uniform sampler2D bay;uniform vec3 f,r,t;uniform float fog;out vec4 frag;
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float x=fract(.71+atan(d.x,d.y)/3.14159);
 if(x<.5)x=1.-x;
 vec3 c=textureLod(bay,vec2(min(x,.997),clamp(.514-d.z*1.1,.0,.97)),0.).rgb;
 c=mix(c,vec3(.085,.124,.193),fog*(1.-smoothstep(.0,.39,abs(d.z))));frag=vec4(c*.88,1.);}`);
function nightSky(s){
 gl.disable(gl.DEPTH_TEST);let u=use(skyFold,['bay']);
 gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform1f(u.fog,1-sm(1600,1880,s));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
}
function finishGantry(q,post,light,s){
 const steel=[.5,.53,.57],dark=[.16,.17,.2];
 for(let e of [-1,1]){
  for(let d of [-.75,.75])post(at(s+d,e*5.31),at(s+d,e*5.31,7.5),.085,steel,5);
  for(let z=0;z<7.2;z+=1.5){post(at(s-.75,e*5.31,z),at(s+.75,e*5.31,z+1.5),.035,steel,4);post(at(s-.75,e*5.31,z+1.5),at(s+.75,e*5.31,z+1.5),.035,steel,4)}
  q(at(s-.83,e*5.31-.6,4.5),at(s-.83,e*5.31+.6,4.5),at(s-.83,e*5.31+.6,2.7),at(s-.83,e*5.31-.6,2.7),[.95,.95,.95],6,[.2515,.7505,.398,.8745]);
  light(at(s-.9,e*5.31,7.6),[1,.93,.8],1.5)
 }
 for(let d of [-.75,.75])for(let z of [4.62,7.3])post(at(s+d,-5.31,z),at(s+d,5.31,z),.07,steel,5);
 for(let i=0;i<8;i++){
  let a=-5.31+i*1.3275,c=a+1.3275;
  post(at(s+.75,i%2?c:a,4.62),at(s+.75,i%2?a:c,7.3),.035,steel,4);
  post(at(s-.75,a,7.3),at(s+.75,c,7.3),.03,steel,4)
 }
 q(at(s-.84,-5.3,4.92),at(s-.84,5.3,4.92),at(s-.84,5.3,4.5),at(s-.84,-5.3,4.5),[.95,.95,.95],6,[.2515,.7505,.998,.7505+42/1824]);
 for(let x of [-3.6,-1.2,1.2,3.6]){
  post(at(s-.75,x,7.38),at(s-1.05,x,7.62),.17,dark,6,.2);
  post(at(s-1.05,x,7.62),at(s-1.1,x,7.66),.19,[1,.96,.86],6,.19,7);
  light(at(s-1.15,x,7.64),[1,.95,.84],1.25)
 }
}
