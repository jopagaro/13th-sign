'use strict';
// The 13th Sign: dorm hall walking demo. One file of WebGL 2, no libraries.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=3.3,SC=1.088,NL=12;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
const doors=[],lamps=[],glows=[];
for(let k=0;k<7;k++)for(const s of [-1,1])doors.push({s,y:4+5*k,n:201+2*k+(s>0?1:0),lit:[1,0,0,1,1,0,0,1,0,0,1,0,0,1][doors.length]});
const WARM=[1,.72,.42],COOL=[.42,.55,1];
for(let k=0;k<6;k++){const s=k%2?1:-1;lamps.push({p:[s*(HW-.34),6.5+5*k,2.12],i:1.5,c:WARM});glows.push({p:[s*(HW-.2),6.5+5*k,2.1],r:.55,c:WARM})}
for(let k=0;k<4;k++){lamps.push({p:[0,4+10*k,2.5],i:1.7,c:WARM});glows.push({p:[0,4+10*k,2.62],r:.7,c:WARM})}
lamps.push({p:[0,LEN-1.2,2.2],i:2.6,c:COOL});lamps.push({p:[0,.5,2.5],i:.5,c:[.3,1,.5]});

// ---------- hall geometry ----------
const G=[];
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(x0,y0,z0,x1,y1,z1,m){const p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
const cell=i=>[(i%4)/4,floor(i/4)/4,(i%4+1)/4,floor(i/4)/4+.25];
// a flat panel on a side wall (s=-1 left, +1 right), centred at y, z, facing the corridor
function wall(s,y,z,w,h,m,uv,off=.02){const x=s*(HW-off),y0=s<0?y-w/2:y+w/2,y1=s<0?y+w/2:y-w/2;quad([x,y0,z-h/2],[x,y1,z-h/2],[x,y1,z+h/2],[x,y0,z+h/2],m,uv)}
function endwall(far,x,z,w,h,m,uv,off=.02){const y=far?LEN-off:off,x0=far?x-w/2:x+w/2,x1=far?x+w/2:x-w/2;quad([x0,y,z-h/2],[x1,y,z-h/2],[x1,y,z+h/2],[x0,y,z+h/2],m,uv)}
// shell
quad([-HW,0,0],[HW,0,0],[HW,LEN,0],[-HW,LEN,0],2);quad([-.78,1,.006],[.78,1,.006],[.78,LEN-1.6,.006],[-.78,LEN-1.6,.006],3);
quad([-HW,0,HT],[HW,0,HT],[HW,LEN,HT],[-HW,LEN,HT],7);
for(const s of [-1,1]){const x=s*HW,sl=(a,y0,y1,z0,z1,m)=>box(min(x,x-s*a),y0,z0,max(x,x-s*a),y1,z1,m);quad([x,0,0],[x,LEN,0],[x,LEN,HT],[x,0,HT],0);sl(.09,0,LEN,HT-.16,HT,16);
 for(let k=0;k<=7;k++){const y0=k?4+5*(k-1)+.56:0,y1=k<7?4+5*k-.56:LEN;sl(.03,y0,y1,0,1.0,1);sl(.055,y0,y1,0,.14,13);sl(.06,y0,y1,1.0,1.07,13);sl(.04,y0,y1,2.62,2.66,13)}}
for(const far of [0,1]){const y=far?LEN:0,d=far?-1:1;quad([-HW,y,0],[HW,y,0],[HW,y,HT],[-HW,y,HT],0);
 box(-HW,min(y,y+d*.03),0,HW,max(y,y+d*.03),1.0,1);box(-HW,min(y,y+d*.06),1.0,HW,max(y,y+d*.06),1.07,13);box(-HW,min(y,y+d*.055),0,HW,max(y,y+d*.055),.14,13);box(-HW,min(y,y+d*.09),HT-.16,HW,max(y,y+d*.09),HT,16)}
for(let k=0;k<8;k++)box(-HW,1.4+5*k,HT-.2,HW,1.62+5*k,HT,13);
box(-.11,0,HT-.14,.11,LEN,HT,13);
// doors
doors.forEach((d,i)=>{const s=d.s,x=s*HW,y=d.y,xi=a=>[min(x,x-s*a),max(x,x-s*a)];let [a,b]=xi(.085);
 box(a,y-.56,0,b,y-.46,2.2,13);box(a,y+.46,0,b,y+.56,2.2,13);box(a,y-.56,2.1,b,y+.56,2.2,13);box(a,y-.56,2.56,b,y+.56,2.66,13);box(a,y-.56,2.2,b,y-.5,2.56,13);box(a,y+.5,2.2,b,y+.56,2.56,13);
 wall(s,y,1.06,.92,2.08,4,[0,0,1,1],.04);wall(s,y,2.38,1.0,.36,d.lit?18:17,[0,0,1,1],.04);wall(s,y,.15,.84,.2,5,null,.046);
 const ky=y+(s<0?.36:-.36);[a,b]=xi(.1);box(a,ky-.03,1.0,b,ky+.03,1.06,5);
 wall(s,y,1.66,.2,.1,8,[i/16,.75,(i+1)/16,.78125],.046);
 if(d.lit){const x0=s*(HW-.04),x1=s*(HW-.75);quad([x0,y-.42,.004],[x0,y+.42,.004],[x1,y+.42,.004],[x1,y-.42,.004],15,[0,0,1,1])}});
// sconces and pendants
lamps.slice(0,6).forEach(l=>{const s=Math.sign(l.p[0]),y=l.p[1],x=s*HW,xi=(a,b)=>[min(x-s*a,x-s*b),max(x-s*a,x-s*b)];let [a,b]=xi(0,.03);
 box(a,y-.07,1.8,b,y+.07,2.16,5);[a,b]=xi(.03,.2);box(a,y-.015,1.9,b,y+.015,1.93,5);[a,b]=xi(.13,.27);box(a,y-.07,1.93,b,y+.07,1.96,5);[a,b]=xi(.14,.26);box(a,y-.06,1.96,b,y+.06,2.2,6)});
lamps.slice(6,10).forEach(l=>{const y=l.p[1];box(-.012,y-.012,2.86,.012,y+.012,HT-.14,5);box(-.13,y-.13,2.8,.13,y+.13,2.86,5);box(-.11,y-.11,2.46,.11,y+.11,2.8,6);box(-.13,y-.13,2.42,.13,y+.13,2.46,5)});
// wall art, one piece on each stretch of wall opposite a sconce
[[0,1.4,1.1,1.75],[3,1.6,1.1,1.72],[2,1.5,1.0,1.8],[6,1.25,1.25,1.82],[1,1.6,1.05,1.78],[5,1.0,1.3,1.85]].forEach(([c,w,h,z],k)=>{const s=k%2?-1:1;wall(s,6.5+5*k,z,w,h,8,cell(c),.035)});
[[2,6],[0,1],[6,5],[1,0],[5,2],[4,6]].forEach(([c1,c2],k)=>{const s=k%2?1:-1,y=6.5+5*k;wall(s,y-.95,1.72,.5,.5,8,cell(c1),.035);wall(s,y+.95,1.72,.5,.5,8,cell(c2),.035)});
// console table with cups under the team photograph, bench under the landscape
{const y=16.5;box(HW-.42,y-.8,.78,HW-.03,y+.8,.84,13);for(const yy of [y-.74,y+.68])for(const xx of [HW-.4,HW-.1])box(xx,yy,0,xx+.06,yy+.06,.78,13);
 [[-.45,.3],[0,.42],[.45,.26]].forEach(([dy,h])=>{const x=HW-.22;box(x-.05,y+dy-.05,.84,x+.05,y+dy+.05,.87,5);box(x-.015,y+dy-.015,.87,x+.015,y+dy+.015,.84+h*.45,5);box(x-.06,y+dy-.06,.84+h*.45,x+.06,y+dy+.06,.84+h,5)})}
{const y=26.5;box(HW-.46,y-.9,.4,HW-.03,y+.9,.46,13);box(HW-.44,y-.86,.46,HW-.06,y+.86,.53,14);for(const yy of [y-.86,y+.8])for(const xx of [HW-.44,HW-.1])box(xx,yy,0,xx+.06,yy+.06,.4,13)}
// far end: tall window, radiator, banners. near end: double doors, exit sign, clock, plaque
endwall(1,0,2.0,1.7,2.1,9,[0,0,1,1],.05);box(-.95,LEN-.09,.9,.95,LEN,.96,16);box(-.95,LEN-.07,3.05,.95,LEN,3.11,13);box(-.95,LEN-.07,.9,-.89,LEN,3.11,13);box(.89,LEN-.07,.9,.95,LEN,3.11,13);
box(-.7,LEN-.2,.12,.7,LEN-.06,.82,10);endwall(1,-1.32,2.05,.5,1.3,8,cell(4),.03);endwall(1,1.32,2.05,.5,1.3,8,cell(4),.03);
box(-.98,0,0,-.86,.075,2.3,13);box(.86,0,0,.98,.075,2.3,13);box(-.98,0,2.2,.98,.075,2.3,13);endwall(0,-.43,1.1,.84,2.16,4,[0,0,1,1],.035);endwall(0,.43,1.1,.84,2.16,4,[0,0,1,1],.035);
box(-.09,.06,.98,-.04,.11,1.1,5);box(.04,.06,.98,.09,.11,1.1,5);endwall(0,0,2.5,.62,.24,11,[.75,.25,1,.34],.09);endwall(0,1.38,1.75,.5,.5,8,cell(7),.03);endwall(0,-1.38,1.7,.56,.4,8,[0,.5,.5,.86],.03);
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.03);c=mix(c,vec3(.035,.03,.04),f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[5];uniform sampler2D decor;out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
void main(){
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5);float gloss=0.,sh=24.;vec3 emit=vec3(0.);
 if(k==0){float st=smoothstep(.46,.5,abs(fract(al/.16)-.5));base=mix(vec3(.80,.74,.58),vec3(.74,.69,.52),st)*(.93+.1*fbm(vec2(al,w.z)*3.));}
 else if(k==1){vec2 q=vec2(mod(al,.8),w.z-.16);base=wood(vec2(w.z,al),vec3(.40,.215,.105))*(w.z>.16?panel(q,vec2(.8,.84)):1.);gloss=.22;sh=40.;}
 else if(k==2||k==15){float id=floor(w.x/.115),o=h(vec2(id,3.))*3.,sg=floor((w.y+o)/1.3);float e=min(fract(w.x/.115),1.-fract(w.x/.115))*.115,e2=min(fract((w.y+o)/1.3),1.-fract((w.y+o)/1.3))*1.3;
  base=wood(vec2(w.y+id*7.3,w.x),vec3(.36,.2,.10))*(.78+.4*h(vec2(id,sg)))*(.55+.45*smoothstep(0.,.004,min(e,e2)));gloss=.5;sh=70.;if(k==15)emit=vec3(1.,.66,.30)*.42*pow(uv.y,1.6)*smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x);}
 else if(k==3){float x=abs(w.x);vec2 q=fract(w.xy/.26)-.5;float dm=abs(q.x)+abs(q.y);base=vec3(.045,.07,.16)*(.8+.4*vn(w.xy*90.))*(1.+.55*smoothstep(.34,.3,dm));
  base=mix(base,vec3(.55,.40,.14),smoothstep(.02,.012,abs(x-.64))+smoothstep(.008,.004,abs(x-.70))+.6*smoothstep(.05,.04,dm));base=mix(base,vec3(.30,.05,.07),smoothstep(.02,.015,abs(x-.745)));}
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.055,.15,.105)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.3;sh=50.;}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==7){base=vec3(.78,.74,.66)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==9){vec2 p=vec2(uv.x,1.-uv.y);vec3 sky=mix(vec3(.05,.09,.20),vec3(.015,.03,.09),p.y);float mo=length((p-vec2(.68,.74))*vec2(1.7,2.1)/2.1);sky+=vec3(.9,.95,1.)*smoothstep(.07,.062,mo)+vec3(.25,.33,.5)*exp(-mo*9.);
  sky=mix(sky,vec3(.01,.02,.03),smoothstep(.02,0.,p.y-.22-.16*fbm(vec2(p.x*7.,1.))));vec2 g=abs(fract(p*vec2(3.,4.))-.5);float bar=step(.46,max(g.x,g.y*1.0));emit=mix(sky*1.25,vec3(.06,.035,.02),bar);base=vec3(0.);}
 else if(k==10){base=vec3(.11,.10,.10)*(.6+.4*smoothstep(.2,.5,abs(fract(w.x/.07)-.5)*2.));gloss=.35;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.22;sh=40.;}
 else if(k==14){base=vec3(.05,.08,.19)*(.8+.4*vn(w.xy*60.));gloss=.12;}
 else if(k==16){base=vec3(.80,.77,.70);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);vec3 gls=k==18?vec3(1.,.72,.36)*(.55+.25*vn(uv*vec2(5.,2.))):vec3(.03,.035,.05);emit=mix(gls,vec3(.05,.03,.02),bar);base=vec3(0.);gloss=k==17?.5:0.;}
 float ao=(.5+.5*smoothstep(0.,.5,w.z))*(.62+.38*smoothstep(0.,.45,3.3-w.z));if(abs(N.z)>.5)ao*=.62+.38*smoothstep(0.,.5,1.8-abs(w.x));
 if(k==2||k==3||k==15){for(int i=0;i<5;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.6*smoothstep(.5,.08,d);}
  float m=smoothstep(40.-8.,40.-5.5,w.y)*smoothstep(40.-.4,40.-1.6,w.y);vec2 g=abs(fract(vec2((w.x*(1.+(40.-w.y)*.03)/1.7+.5)*3.,(40.-.6-w.y)/7.4*4.))-.5);
  emit+=base*vec3(.5,.62,1.)*.55*m*smoothstep(.95,.8,abs(w.x)*(1.-(40.-w.y)*.02))*(1.-.7*step(.44,max(g.x,g.y)));}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(vec3(.17,.15,.15)+d)*ao+sp*gloss*ao+emit;
 if(k==2){col+=vec3(.035,.03,.028)*pow(1.-max(dot(V,N),0.),3.)*ao;}
 frag=vec4(grade(col,w,eye),1.);}`);
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[57];out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6)base=sweater*(.86+.14*sin(rest.x*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.16,.15,.18)+d*.95)+sp*gloss+base*rim*.25*d;frag=vec4(grade(col,w,eye),1.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

// ---------- hero mesh and animation ----------
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS=NB*12;
const heroVao=gl.createVertexArray();gl.bindVertexArray(heroVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin.slice(info.verts*32).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);
const pose=new Float32Array(FS);
function sample(name,ph,wt){if(wt<=0)return;const [s,N]=info.clips[name],f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const WALK=1.45,RUN=3.7,DW=info.dist.walk*SC,DR=info.dist.run*SC;
function makeChar(x,y,h,look_){return {x,y,h,v:0,w:[1,0,0],ph:random(),idle:random(),...look_}}
function animate(c,dt){const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/WALK,0,1):1-wr,wi=1-ww-wr;
 c.ph+=dt*max(v,.5)/mix(DW,DR,wr);c.idle+=dt*30/48;c.w=[wi,ww,wr]}
function setPose(c){pose.fill(0);sample('idle',c.idle,c.w[0]);sample('walk',c.ph,c.w[1]);sample('run',c.ph,c.w[2])}
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.26,.035,.05],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.13,.14,.19],shirt:[.86,.86,.84]},
 {sweater:[.035,.14,.09],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.55,.50,.42],shirt:[.84,.80,.66]},
 {sweater:[.36,.37,.40],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 {sweater:[.62,.56,.40],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.14,.13,.13],shirt:[.9,.9,.92]}];
const player=makeChar(.2,35.5,PI,LOOKS[0]);
const npcs=[{...makeChar(-.95,22,0,LOOKS[1]),a:5,b:33,dir:1,lane:-.95,wait:0},{...makeChar(.9,12,PI,LOOKS[2]),a:3,b:30,dir:-1,lane:.9,wait:0},
 {...makeChar(-1.25,11.5,-PI/2,LOOKS[3]),still:1},{...makeChar(.95,26.3,PI/2,LOOKS[4]),still:1}];
const chars=[player,...npcs];

// ---------- painted wall art, signs and door numbers ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;
 const at=(i,f)=>{x.save();x.translate((i%4)*S,floor(i/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f();x.restore()};
 const frame=(a='#7a5a22',b='#c9a24a')=>{x.fillStyle='#2a1708';x.fillRect(0,0,S,S);const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,b);g.addColorStop(.5,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(8,8,S-16,S-16);x.fillStyle='#3a260d';x.fillRect(34,34,S-68,S-68);x.fillStyle='#e9dfc6';x.fillRect(40,40,S-80,S-80)};
 const serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';
 const crest=(cx,cy,s)=>x.drawImage(heroImg,1792,0,256,256,cx-s/2,cy-s/2,s,s);
 at(0,()=>{frame();x.fillStyle='#0d1836';x.fillRect(40,40,S-80,S-80);x.strokeStyle='#c9a24a';x.lineWidth=5;x.beginPath();x.moveTo(140,90);x.lineTo(372,90);x.lineTo(372,260);x.quadraticCurveTo(372,370,256,420);x.quadraticCurveTo(140,370,140,260);x.closePath();x.stroke();x.fillStyle='#152552';x.fill();
  crest(256,215,170);serif(44);x.fillStyle='#c9a24a';x.fillText('XIII',256,340);serif(20,'italic');x.fillText('ad astra per ardua',256,448)});
 at(1,()=>{frame('#5b4318','#b08a3c');let g=x.createLinearGradient(0,40,0,300);g.addColorStop(0,'#2d4466');g.addColorStop(.6,'#c99766');g.addColorStop(1,'#e8c48a');x.fillStyle=g;x.fillRect(40,40,S-80,S-80);
  x.fillStyle='#f3e2b0';x.beginPath();x.arc(350,250,26,0,7);x.fill();[['#33485a',290,60],['#243a44',320,90],['#16282b',360,130]].forEach(([col,y0,a],i)=>{x.fillStyle=col;x.beginPath();x.moveTo(40,472);for(let px=40;px<=472;px+=8)x.lineTo(px,y0-a*.3*Math.sin(px*.012+i*2)-a*.2*Math.sin(px*.031+i));x.lineTo(472,472);x.fill()});
  x.fillStyle='#b98a52';x.fillRect(40,400,432,6);x.fillStyle='#31505c';x.fillRect(40,406,432,66);x.fillStyle='#0d1a1c';for(let i=0;i<9;i++){x.beginPath();x.moveTo(70+i*48,410);x.lineTo(84+i*48,300+((i*37)%50));x.lineTo(98+i*48,410);x.fill()}});
 at(2,()=>{frame('#1d1d1d','#444');x.fillStyle='#d8cdb4';x.fillRect(40,40,S-80,S-80);x.fillStyle='#b9ab8c';x.fillRect(70,70,S-140,300);x.fillStyle='#8d7f66';x.fillRect(70,250,S-140,120);
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const px=108+i*42+r*10,py=250-r*46;x.fillStyle=r?'#4b4234':'#3a3226';x.beginPath();x.arc(px,py-48,12,0,7);x.fill();x.fillRect(px-15,py-36,30,60);x.fillStyle='#e5dcc6';x.fillRect(px-4,py-34,8,14)}
  x.strokeStyle='#5a4c36';x.lineWidth=4;for(let i=0;i<4;i++){x.beginPath();x.moveTo(90+i*100,360);x.lineTo(150+i*100,285);x.stroke()}serif(22);x.fillStyle='#3a3226';x.fillText('FIRST EIGHT  ·  HEAD OF THE BAY',256,405);serif(16,'italic');x.fillText('Academy Boat Club',256,436)});
 at(3,()=>{x.fillStyle='#3a220f';x.fillRect(0,0,S,S);x.fillStyle='#b88d5a';x.fillRect(16,16,S-32,S-32);for(let i=0;i<2600;i++){x.fillStyle=i%2?'rgba(80,50,20,.22)':'rgba(240,210,160,.16)';x.fillRect(16+(i*7919)%480,16+(i*104729)%480,2,2)}
  const paper=(px,py,w,h,col,rot,f)=>{x.save();x.translate(px,py);x.rotate(rot);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4,5,w,h);x.fillStyle=col;x.fillRect(0,0,w,h);f&&f(w,h);x.fillStyle='#b3261e';x.beginPath();x.arc(w/2,10,6,0,7);x.fill();x.restore()};
  const lines=(w,h,n=7)=>{x.fillStyle='rgba(40,40,60,.55)';for(let i=0;i<n;i++)x.fillRect(12,44+i*15,(w-24)*(.6+.4*((i*37)%10)/10),3)};
  paper(40,44,150,190,'#f2ead6',-.04,(w,h)=>{serif(15);x.fillStyle='#12224a';x.fillText('QUIET HOURS',w/2,26);lines(w,h,9)});paper(214,36,130,150,'#e9d36b',.05,(w,h)=>{serif(14);x.fillStyle='#3a2a00';x.fillText('CREW TRYOUTS',w/2,26);lines(w,h,5)});
  paper(360,52,112,150,'#f3f1ea',-.02,(w,h)=>{serif(13);x.fillStyle='#7a1420';x.fillText('LOST: KEYS',w/2,26);lines(w,h,6)});paper(60,260,170,120,'#d9e6f0',.03,(w,h)=>{serif(15);x.fillStyle='#12224a';x.fillText('WINTER FORMAL',w/2,26);lines(w,h,4)});
  paper(252,214,200,150,'#0d1836',-.03,(w,h)=>{crest(w/2,62,70);serif(15);x.fillStyle='#c9a24a';x.fillText('NORTH HALL',w/2,112);x.fillText('HOUSE MEETING · SUN',w/2,132)});paper(110,392,150,84,'#f2ead6',.06,(w,h)=>lines(w,h,2));paper(300,384,150,96,'#f7c9c9',-.05,(w,h)=>{serif(13);x.fillStyle='#5a0d16';x.fillText('RIDE BOARD',w/2,26);lines(w,h,3)})});
 at(4,()=>{x.fillStyle='#0d1836';x.fillRect(0,0,S,S);x.fillStyle='#c9a24a';x.fillRect(0,0,S,26);x.fillRect(0,S-26,S,26);x.fillRect(96,26,20,S);x.fillRect(396,26,20,S);x.fillStyle='#7a1420';x.fillRect(116,26,14,S);x.fillRect(382,26,14,S);crest(256,150,210);serif(54);x.fillStyle='#c9a24a';x.fillText('XIII',256,330);serif(22);x.fillText('NORTH',256,400);x.fillText('HALL',256,430)});
 at(5,()=>{frame();let g=x.createRadialGradient(256,200,30,256,256,300);g.addColorStop(0,'#5c4630');g.addColorStop(1,'#17100a');x.fillStyle=g;x.fillRect(40,40,S-80,S-80);x.fillStyle='#16110d';x.beginPath();x.moveTo(110,472);x.quadraticCurveTo(130,330,256,318);x.quadraticCurveTo(382,330,402,472);x.fill();
  x.fillStyle='#b58a66';x.beginPath();x.ellipse(256,220,62,80,0,0,7);x.fill();x.fillStyle='#8f6a4c';x.beginPath();x.ellipse(276,230,44,70,0,0,7);x.fill();x.fillStyle='#d9d4c8';x.beginPath();x.ellipse(256,160,66,34,0,PI,0);x.fill();x.fillStyle='#e9e4d8';x.beginPath();x.moveTo(232,312);x.lineTo(256,360);x.lineTo(280,312);x.fill();
  x.fillStyle='#7a1420';x.fillRect(250,330,12,70);x.fillStyle='#c9a24a';x.fillRect(156,440,200,24);serif(14);x.fillStyle='#2a1708';x.fillText('FOUNDER · MDCCCLXXXVII',256,453)});
 at(6,()=>{frame('#3b2a10','#b08a3c');x.fillStyle='#0a1024';x.fillRect(40,40,S-80,S-80);x.strokeStyle='#c9a24a';x.fillStyle='#c9a24a';for(const [r,lw] of [[190,3],[150,2],[60,2]]){x.lineWidth=lw;x.beginPath();x.arc(256,256,r,0,7);x.stroke()}
  for(let i=0;i<13;i++){const a=i/13*2*PI-PI/2;x.lineWidth=2;x.beginPath();x.moveTo(256+60*cos(a),256+60*sin(a));x.lineTo(256+190*cos(a),256+190*sin(a));x.stroke();const m=a+PI/13,px=256+170*cos(m),py=256+170*sin(m);serif(i==12?26:17);x.fillStyle=i==12?'#e9544a':'#c9a24a';x.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII'][i],px,py);
   x.fillStyle=i==12?'#e9544a':'#e9dfc6';for(let s=0;s<3+i%3;s++){const rr=85+((i*31+s*47)%50),aa=a+.08+(s*.13)%.36;x.beginPath();x.arc(256+rr*cos(aa),256+rr*sin(aa),s?2:3.4,0,7);x.fill()}}
  serif(18,'italic');x.fillStyle='#c9a24a';x.fillText('the thirteenth',256,248);x.fillText('sign',256,270)});
 at(7,()=>{x.fillStyle='#2a1708';x.fillRect(0,0,S,S);x.fillStyle='#b08a3c';x.beginPath();x.arc(256,256,240,0,7);x.fill();x.fillStyle='#efe8d4';x.beginPath();x.arc(256,256,214,0,7);x.fill();x.fillStyle='#1a1a22';serif(40);
  for(let i=1;i<=12;i++){const a=i/12*2*PI-PI/2;x.fillText(['I','II','III','IIII','V','VI','VII','VIII','IX','X','XI','XII'][i-1],256+172*cos(a),256+172*sin(a))}
  const hand=(a,l,w)=>{x.save();x.translate(256,256);x.rotate(a);x.fillRect(-w/2,-l,w,l+18);x.restore()};hand((11+41/60)/12*2*PI,110,12);hand(41/60*2*PI,165,7);x.beginPath();x.arc(256,256,12,0,7);x.fill()});
 // plaque (two cells wide), exit sign, door numbers
 x.save();x.translate(0,1024);let g=x.createLinearGradient(0,0,0,360);g.addColorStop(0,'#3d2410');g.addColorStop(1,'#22130a');x.fillStyle=g;x.fillRect(0,0,1024,740);x.strokeStyle='#c9a24a';x.lineWidth=8;x.strokeRect(28,28,968,680);x.fillStyle='#c9a24a';serif(110);x.fillText('NORTH HALL',512,210);serif(60,'normal');x.fillText('Second Floor',512,360);x.fillText('Rooms 201 – 214',512,470);serif(44,'italic');x.fillText('Lights out at eleven',512,610);x.restore();
 x.save();x.translate(1536,512);x.fillStyle='#04140a';x.fillRect(0,0,512,184);x.fillStyle='#35e07a';x.font='bold 120px Arial,Helvetica,sans-serif';x.fillText('EXIT',256,98);x.restore();
 doors.forEach((d,i)=>{x.save();x.translate(i*128,1536);x.fillStyle='#3a260d';x.fillRect(0,0,128,64);const gg=x.createLinearGradient(0,0,0,64);gg.addColorStop(0,'#d9b862');gg.addColorStop(1,'#8f6d28');x.fillStyle=gg;x.beginPath();x.ellipse(64,32,58,27,0,0,7);x.fill();x.fillStyle='#2a1a06';serif(34);x.fillText(d.n,64,34);x.restore()});
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=PI,camPitch=.1,dragging=false,state='intro',clock=0,free=null;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);
cv.addEventListener('pointerdown',e=>{dragging=true;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointerup',()=>dragging=false);
cv.addEventListener('pointermove',e=>{if(dragging){camYaw+=e.movementX*.005;camPitch=clamp(camPitch+e.movementY*.004,-.25,.6)}});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:.2,y:35.5,h:PI,v:0});camYaw=PI;state='play';clock=0;$('end').style.opacity=0;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
function update(dt){clock+=dt;
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0);camYaw+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(keys.KeyE?1:0)-(keys.KeyQ?1:0))*1.9*dt;
 if(state!=='play')f=r=0;const moving=f||r,top=keys.ShiftLeft||keys.ShiftRight?RUN:WALK;
 if(moving){const want=camYaw+atan2(r,f);player.h+=angd(want,player.h)*min(1,dt*9)}
 player.v+=((moving?top:0)-player.v)*min(1,dt*(moving?5:8));
 player.x=clamp(player.x+sin(player.h)*player.v*dt,-1.42,1.42);player.y=clamp(player.y+cos(player.h)*player.v*dt,.75,LEN-1.0);
 if(player.y>15.5&&player.y<17.5)player.x=min(player.x,1.05);if(player.y>25.4&&player.y<27.6)player.x=min(player.x,1.0);
 if(moving&&!dragging)camYaw+=angd(player.h,camYaw)*min(1,dt*1.3)*(.5+.5*cos(angd(player.h,camYaw)));
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*min(1,dt*6);if(n.wait<1.2)n.h+=angd(th,n.h)*min(1,dt*4)}
  else{n.h+=angd(th,n.h)*min(1,dt*5);n.v+=(1.3-n.v)*min(1,dt*3);let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;n.x+=(clamp(lane,-1.35,1.35)-n.x)*min(1,dt*2);n.y+=cos(n.h)*n.v*dt;if((n.dir>0&&n.y>goal)||(n.dir<0&&n.y<goal)){n.dir*=-1;n.wait=2.5}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){$('goal').textContent='Stairwell · '+max(0,player.y-1.6).toFixed(0)+' m';if(player.y<1.7){state='done';$('end').style.opacity=1}}}
function camera(){if(free)return free;const t=[player.x,player.y,1.52],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=2.9;
 for(const [ax,lim] of [[0,HW-.22],[1,null]]){if(ax===0&&abs(d[0])>1e-4){const tx=d[0]>0?(t[0]+lim)/d[0]:(t[0]-lim)/d[0];dist=min(dist,abs(tx))}}
 if(d[1]>1e-4)dist=min(dist,(t[1]-.25)/d[1]);if(d[1]<-1e-4)dist=min(dist,(LEN-.3-t[1])/-d[1]);if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25)/d[2]);
 dist=max(dist,.6);const o=.32*min(1,dist/2),sx=clamp(t[0]+d[1]*o,-HW+.3,HW-.3)-t[0],sy=-d[0]*o;return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+sx,t[1]+sy,t[2]+.1],fov:.95}}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=1280;cv.height=720}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.08,90),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(i<10?1+.03*sin(clock*7+i*2.1):1)],i*4);LC.set(l.c,i*3)});
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,c.eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC)};
 common(hallPr);gl.uniform3fv(hallPr.u.chars,new Float32Array(chars.flatMap(k=>[k.x,k.y,0])));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of chars){setPose(k);const a=PI-k.h,cs=cos(a)*SC,sn=sin(a)*SC,ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([cs,sn,0,0,-sn,cs,0,0,0,0,SC,0,k.x+cs*ox,k.y+sn*ox,SC*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h,v:o.v??0});camYaw=o.yaw??player.h;camPitch=o.pitch??.1;free=o.cam||null;state='play';$('title').style.display='none';
  for(let i=0;i<(o.steps??60);i++){player.v=o.v??0;const kv=player.v;update(1/60);player.v=kv;if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
