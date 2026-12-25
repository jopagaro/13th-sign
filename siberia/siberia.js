'use strict';
// The 13th Sign: SIBERIA, the underground club. On-foot engine from the dorm demo (WebGL 2, no libraries); the place is in geo.js, bikes.js, scene.js, people.js, art.js.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4, and was shut down at 8)
{const e=gl&&gl.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=3.3,SC=1.088,NL=22;   // fun-entry: 22 (sidedoor.js adds the lamp behind the roller door)
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NC '+NC+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

/*#geo.js*/
/*#bikes.js*/
/*#scene.js*/
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
const F3=v=>Number(v).toFixed(3);
// Lamps do not shine through the mezzanine deck or through the wall between the corridor and the hall (except at its doorway).
// (fix-clubs) grade(): the air over the lit dance floor glows a little (m_)
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];
const float MZS=${F3(MZ-.12)};const vec4 MZA=vec4(${F3(-HX-1)},-1.,${F3(HX+1)},${F3(MW)}),MZB=vec4(${F3(-HX-1)},-1.,${F3(-HX+MW)},${F3(MY)}),DOOR=vec4(${F3(-CX)},-1.,${F3(CX)},2.5);
float inr(vec2 q,vec4 r){vec2 d=min(q-r.xy,r.zw-q);return smoothstep(-.1,.14,min(d.x,d.y));}
float occ(vec3 a,vec3 b){float s=1.,da=a.z-MZS,db=b.z-MZS;
 if(da*db<0.){vec2 q=mix(a.xy,b.xy,da/(da-db));s*=1.-max(inr(q,MZA),inr(q,MZB));}
 da=a.y;db=b.y;if(da*db<0.){float t=da/(da-db);s*=inr(vec2(mix(a.x,b.x,t),mix(a.z,b.z,t)),DOOR);}
 da=a.y-${F3(HY)};db=b.y-${F3(HY)};if(da*db<0.){float t=da/(da-db);s*=inr(vec2(mix(a.x,b.x,t),mix(a.z,b.z,t)),vec4(${F3(RD0)},-1.,${F3(RD1)},${F3(RDH)}));}return s;}   // fun-entry: the end wall, open only at the roller door (sidedoor.js)
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);vec3 o=w+N*.05;
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);if(i==NL-1&&r2>30.)continue;l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*occ(o,L[i].xyz);if(i==NL-1)a*=smoothstep(30.,14.,r2);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.024);c=mix(c,vec3(.006,.016,.048),f);vec3 m_=mix(eye,w,.5);c+=vec3(.06,.16,.5)*.06*(1.-exp(-length(eye-w)*.12))*inr(m_.xy,vec4(${F3(-DX)},${F3(DY0)},${F3(DX)},${F3(DY1)}))*smoothstep(3.2,.6,m_.z);c=1.-exp(-c*1.55);c=mix(c,c*c*(3.-2.*c),.35);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;uniform float tm,door,roll;uniform vec3 chars[NC];out vec3 w,n;out vec2 uv;flat out int k;
void main(){w=a;n=b;uv=c;k=int(d+.5);
 // siberia-exits: the street door's leaf (everything on it, between its frame posts) swings out on its hinge at x -.52 by door radians (DOOR, below)
 // siberia-walkin (24 Dec): the leaf's own panel (k 67) runs to x ±.52, the posts' faces, so it was left standing shut while its window and bar swung: it is taken by its material
 if(door>0.&&a.y>${F3(CY+.03)}&&a.y<${F3(CY+.16)}&&(abs(a.x)<.515||k==67&&abs(a.x)<.53)&&a.z>${F3(LZ-.01)}&&a.z<${F3(LZ+2.065)}){float cs=cos(door),sn=sin(door);vec2 hg=vec2(-.52,${F3(CY)}),dd=w.xy-hg;w.xy=hg+vec2(dd.x*cs+dd.y*sn,dd.y*cs-dd.x*sn);n.xy=vec2(n.x*cs+n.y*sn,n.y*cs-n.x*sn);}
 // fun-entry: the roller door's panel (k 27, in its frame on the end wall) rolls up into its head box by roll (entry.js: the walk in by the bike door)
 if(roll>0.&&k==27&&a.y>${F3(HY-.08)}&&a.x>${F3(RD0-.01)}&&a.x<${F3(RD1+.01)}){w.z=mix(a.z,${F3(RDH-.02)}+a.z*.03,roll);}
 // the plastic strips sway a little and part round the player
 if(k==36){float t=c.y*c.y,ph=floor(a.x*5.+.5)*1.7;vec2 e=a.xy-chars[0].xy;float nr=smoothstep(1.,.2,abs(e.x))*smoothstep(1.2,.1,abs(e.y))*step(chars[0].z,1.5);
  w.y+=t*(.03*sin(tm*1.3+ph)+.015*sin(tm*2.9+ph*1.3))+t*nr*.5*e.y/(abs(e.y)+.2);w.x+=t*nr*.3*e.x/(abs(e.x)+.12);w.z+=t*nr*.1;}
 gl_Position=vp*vec4(w,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];uniform sampler2D decor;uniform float tm,bt;out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
// lamp and tube colours, by index
const vec3 EM[10]=vec3[10](vec3(.10,.32,1.),vec3(.35,.80,1.),vec3(.78,.90,1.),vec3(1.,.97,.92),vec3(.45,.25,1.),vec3(.25,1.,.45),vec3(1.,.62,.18),vec3(1.,.1,.06),vec3(1.,.55,.22),vec3(.02,.4,.12));
// plain colours for small parts (material 60 + index): rgb and shine
const vec4 PAL[16]=vec4[16](vec4(.03,.03,.035,.4),vec4(.10,.11,.12,.3),vec4(.30,.31,.33,.25),vec4(.55,.55,.52,.15),vec4(.75,.75,.72,.1),vec4(.75,.55,.05,.2),vec4(.5,.04,.03,.35),vec4(.03,.06,.18,.3),
 vec4(.02,.02,.02,.05),vec4(.32,.24,.15,0.),vec4(.6,.38,.18,.9),vec4(.8,.3,.05,.2),vec4(.05,.15,.6,.2),vec4(.05,.3,.12,.5),vec4(.9,.9,.9,.3),vec4(.16,.17,.19,.6));
// what polished metal sees: a dark room, blue tubes overhead, a glowing floor, a few hot streaks
vec3 env(vec3 R){float u=R.z,a=atan(R.y,R.x);vec3 c=vec3(.006,.012,.03);
 c+=vec3(.10,.32,1.)*smoothstep(.15,.85,u)*(.35+.3*sin(a*5.+u*4.));c+=vec3(.6,.85,1.)*pow(max(0.,sin(a*3.+1.)),10.)*smoothstep(.55,.0,abs(u-.1))*.9;
 c+=vec3(.15,.45,1.)*smoothstep(-.1,-.8,u)*.22;return c;}
// poured concrete: mottling, pour lines, formwork joints and tie holes on walls, saw cuts on floors
vec3 concrete(vec2 q,float wall){float n1=fbm(q*1.1),n2=fbm(q*6.+3.),n3=vn(q*70.);vec3 c=vec3(.30,.31,.325)*(.55+.62*n1)*(.86+.28*n2)*(.93+.14*n3);
 if(wall>.5){vec2 g=vec2(q.x/1.25,q.y/.9),f=fract(g);float j=min(min(f.x,1.-f.x)*1.25,min(f.y,1.-f.y)*.9);c*=.66+.34*smoothstep(0.,.012,j);
  vec2 t=(fract(g*vec2(2.,1.)+vec2(.5,.5))-.5)*vec2(.625,.9);c*=1.-.75*smoothstep(.024,.014,length(t));
  float st=vn(vec2(q.x*4.,1.))*vn(vec2(q.x*19.,q.y*.5+3.));c*=1.-.45*smoothstep(.2,.6,st);c*=.62+.38*smoothstep(0.,.7,q.y);c+=vec3(.02,.025,.02)*smoothstep(.62,.8,fbm(q*.7+9.));}
 else{vec2 f=fract(q/3.);float j=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*3.;c*=.75*(.55+.45*smoothstep(0.,.012,j));c*=1.-.5*smoothstep(.5,.75,fbm(q*.45+17.));
  float cr=abs(vn(q*1.7+40.)-.5);c*=.7+.3*smoothstep(0.,.012,cr);}
 return c;}
// what a tube shows. p runs 0..1 across the glass (y up), var picks the programme, seed tells sets apart, wq is the place on the wall
vec3 crt(vec2 p,float var,float seed,vec2 wq,out float lit){vec3 c=vec3(0.);lit=1.;
 if(var<.5){vec2 z=(wq-vec2(0.,3.35))*vec2(1.,1.25);float r=length(z),a=atan(z.y,z.x),rr=r*.9-tm*.35,ring=smoothstep(.25,.0,abs(fract(rr)-.5)-.12),sg=step(.5,fract(a*.955+floor(rr)*.31+tm*.07));
  c=mix(vec3(.015,.05,.28),vec3(.22,.58,1.),ring*sg)+vec3(.7,.9,1.)*smoothstep(.05,.0,abs(fract(wq.x*.11-bt*.125)-.5)-.015)*.9+vec3(.4,.7,1.)*pow(1.-fract(bt),3.)*.22;}
 else if(var<1.5){vec2 g=vec2(p.x*38.,(1.-p.y)*22.+floor(tm*3.+seed*7.)),id=floor(g),f=fract(g);float len=3.+h(vec2(id.y,seed))*34.*step(.2,h(vec2(id.y*1.7,seed+2.)));
  float wd=step(.18,h(vec2(floor(id.x/(2.+floor(h(vec2(id.y,3.))*5.))),id.y+seed)));vec2 q=floor(f*vec2(6.,8.));
  float on=step(.45,h(id*17.+q*3.1+seed))*step(q.x,4.)*step(1.,q.y)*step(q.y,6.5)*step(id.x,len)*step(1.,id.x)*wd;
  vec3 tc=mod(seed,3.)<.5?vec3(.2,1.,.4):mod(seed,3.)<1.5?vec3(.6,.85,1.):vec3(1.,.7,.2);c=tc*on*1.25+tc*.035;}
 else if(var<2.5){float i=floor(p.x*7.),v=7.-i;vec3 b=vec3(mod(floor(v/2.),2.),mod(floor(v/4.),2.),mod(v,2.))*.75;
  if(p.y<.34){float j=floor(p.x*7.);b=vec3(.08+.13*mod(j+floor(tm*1.2),7.))*step(.12,p.y)+vec3(.05,.2,.6)*step(p.y,.12)*step(.5,fract(p.x*3.5-tm*.3));}
  c=mix(vec3(dot(b,vec3(.33))),b,.8);}
 else if(var<3.5){float s=h(floor(p*vec2(150.,110.))+floor(tm*24.)*vec2(7.,13.)+seed);c=vec3(.8,.88,1.)*s*s*.8*(1.-.5*smoothstep(.08,0.,abs(fract(p.y*1.3-tm*.4)-.5)));}
 else if(var<4.5){float y=.5+.28*sin(p.x*9.+tm*4.+seed)*sin(p.x*2.3-tm*1.7)+.05*sin(p.x*70.+tm*20.)*pow(1.-fract(bt),2.),d=abs(p.y-y);
  c=vec3(.2,1.,.5)*(smoothstep(.02,0.,d)+.3*exp(-d*25.));vec2 gg=abs(fract(p*vec2(8.,6.))-.5);c+=vec3(.04,.22,.1)*step(.47,max(gg.x,gg.y));}
 else if(var<5.5){float nb=14.,i=floor(p.x*nb),fx=fract(p.x*nb),lv=.12+.85*h(vec2(i,floor(bt*4.)+seed))*(.45+.55*pow(1.-fract(bt),1.5))*(1.-.4*i/nb);
  c=mix(vec3(.08,.35,1.),vec3(.6,.95,1.),p.y)*step(p.y,lv)*step(.25,fract(p.y*16.))*step(.12,fx)*step(fx,.88)*1.2+vec3(.0,.02,.07);}
 else if(var<6.5){vec2 z=p-.5;z.x*=1.3;float r=length(z),a=atan(z.y,z.x),ck=abs(step(.5,fract(.3/(r+.03)+tm*.9+seed))-step(.5,fract(a*1.2732+tm*.12)));
  c=mix(vec3(.01,.03,.2),vec3(.3,.65,1.),ck)*smoothstep(0.,.3,r);}
 else if(var<7.5){vec2 o=mod(seed,2.)<.5?vec2(.75,0.):vec2(.25,.25);c=texture(decor,o+vec2(p.x,1.-p.y)*.25).rgb*1.2;}
 else if(var<8.5){lit=0.;}
 else{float rw=floor((1.-p.y)*18.),fr=fract((1.-p.y)*18.),on=step(.35,h(vec2(rw,seed)))*step(.07,p.x)*step(p.x,.12+.7*h(vec2(rw,seed+5.)))*step(.3,fr)*step(fr,.8)*step(.4,h(vec2(floor(p.x*70.),rw+seed)));
  c=vec3(.02,.05,.5)+vec3(.8,.85,.9)*on+vec3(.8)*step(.92,p.x)*step(p.y,.08)*step(.5,fract(tm*1.5));}
 return c;}
void main(){
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);vec3 base=vec3(.5);float gloss=0.,sh=24.,alpha=1.,refl=0.;vec3 emit=vec3(0.);
 if(k==31){base=concrete(q,abs(N.z)>.5?0.:1.);gloss=.06;}
 else if(k==32){base=concrete(q,0.)*.62;float wet=smoothstep(.5,.72,fbm(q*.4+5.));gloss=.35+.9*wet;sh=60.+80.*wet;refl=.05+.3*wet;base*=1.-.35*wet;}
 else if(k==30){vec3 t=texture(decor,uv).rgb;base=mix(concrete(q,1.),vec3(.72,.76,.8)*(.75+.25*vn(q*40.)),t.r*smoothstep(.2,.55,fbm(q*5.)+.25));gloss=.06;}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==12){base=vec3(.012,.014,.018);gloss=1.2;sh=120.;refl=.5;}
 else if(k==27){float f=fract(w.z/.085),rib=sin(f*3.1416);base=vec3(.10,.115,.14)*(.45+.6*rib)*(.8+.3*fbm(q*vec2(3.,9.)))*(.7+.3*smoothstep(0.,.8,w.z));gloss=.35*rib;sh=30.;}
 else if(k==33){float s=h(floor(q*46.+vn(q*11.)*3.)),rib=uv.y>50.?abs(fract(q.x/.2)-.5):1.;base=vec3(.36,.39,.42)*(.84+.2*s)*(.72+.4*fbm(q*2.3));
  float sm=abs(fract(uv.x/1.2)-.5)*1.2;base*=.6+.4*smoothstep(0.,.012,sm);if(uv.y>50.)base*=.6+.5*smoothstep(0.,.3,rib);gloss=.55;sh=40.;refl=.12;}
 else if(k==34){base=vec3(.03);gloss=1.6;sh=90.;refl=1.;}
 else if(k==35){vec2 g=q/vec2(.06,.03);float d=min(abs(fract(g.x+g.y)-.5),abs(fract(g.x-g.y)-.5)),wr=1.-smoothstep(.07,.13,d),fw=fwidth(g.x)+fwidth(g.y);
  alpha=mix(wr,.36,smoothstep(.35,1.1,fw));base=vec3(.025,.027,.03);gloss=.9;sh=30.;}
 else if(k==36){float e=min(uv.x,1.-uv.x),ed=smoothstep(.1,0.,e),sc=fbm(vec2(al*40.,w.z*1.5));alpha=.26+.34*ed+.2*smoothstep(.55,.8,sc)*uv.y+.12*sc;
  base=vec3(.50,.66,.86)*(.7+.5*sc);gloss=1.4*(.4+sc);sh=22.;}
 else if(k==37){float var=floor(uv.x*.5),seed=floor(uv.y*.25),lit;vec2 p=vec2(uv.x-2.*var,uv.y-4.*seed);vec3 c=crt(p,var,seed,vec2(al,w.z),lit);
  vec2 e=min(p,1.-p);float vg=smoothstep(0.,.07,e.x)*smoothstep(0.,.09,e.y),ln=fwidth(p.y)*240.;c*=mix(.72+.28*sin(p.y*240.*6.2832),.86,smoothstep(.25,.6,ln));
  c*=(.9+.1*sin(tm*47.+seed*5.))*(1.-.22*smoothstep(.12,0.,abs(fract(p.y*.8-tm*.23+seed*.37)-.5)));
  emit=(c*1.25+vec3(.012,.02,.03))*vg*lit;base=vec3(.015,.018,.02);gloss=.9;sh=80.;refl=.16;}
 else if(k==38){vec2 id=floor(uv),f=fract(uv);float fr=fract(bt),bar=floor(bt/8.),pat=mod(bar,4.),on;vec2 cc=id-vec2(2.5,3.5);
  if(pat<.5)on=mod(id.x+id.y+floor(bt),2.);else if(pat<1.5)on=step(.5,fract((max(abs(cc.x),abs(cc.y))-floor(bt))/3.+.01));else if(pat<2.5)on=step(abs(id.y-mod(floor(bt*2.),8.)),.5)+step(abs(id.x-mod(floor(bt),6.)),.5);else on=step(.55,h(id+floor(bt*2.)));
  on=min(on,1.);float hq=h(id+bar*3.);vec3 colr=hq<.45?vec3(.08,.30,1.):hq<.75?vec3(.25,.75,1.):hq<.9?vec3(.80,.92,1.):vec3(.42,.22,1.);
  float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),fm=smoothstep(.03,.045,e),tb=.6+.4*(exp(-pow((f.x-.28)*6.,2.))+exp(-pow((f.x-.72)*6.,2.)));
  float lv=mix(.07,1.,on)*(.5+.5*pow(1.-fr,2.));emit=colr*lv*tb*(.6+.4*smoothstep(0.,.2,e))*fm*1.7*(.9+.1*vn(uv*30.));vec2 cl=abs(fract(f*6.)-.5);emit*=1.-.16*smoothstep(.46,.5,max(cl.x,cl.y));emit+=colr*lv*.45*smoothstep(.012,0.,abs(e-.075))*fm;   // (fix-clubs) the diffuser's cells and a lit inner edge: glass with depth
  base=mix(vec3(.11,.12,.13),vec3(.03),fm);gloss=1.;sh=90.;refl=.2;}
 else if(k==39){base=concrete(q,1.);vec2 p=uv*2.-1.;p.x*=1.9;float t=tm*.35,r=length(p),a=atan(p.y,p.x),rr=r*2.6-t*.9;
  float ring=smoothstep(.2,.0,abs(fract(rr)-.5)-.16)*step(.42,fract(a/6.2832*3.+floor(rr)*.37+t*.15*(mod(floor(rr),2.)*2.-1.)));
  vec2 g=p*3.+vec2(t*.6,sin(t)*.4);float gr=smoothstep(.06,.0,min(abs(fract(g.x)-.5),abs(fract(g.y)-.5)))*.35*step(1.1,r+.4*sin(t*.7));
  float sw=smoothstep(.04,0.,abs(fract(p.x*.25+t*.2)-.5))*.8,bx=step(.86,h(floor(p*vec2(5.,4.))+floor(bt)))*.6;
  float mk=smoothstep(0.,.02,uv.x)*smoothstep(1.,.98,uv.x)*smoothstep(0.,.03,uv.y)*smoothstep(1.,.97,uv.y);
  emit=(vec3(.2,.5,1.)*ring+vec3(.6,.8,1.)*(gr+sw)+vec3(.45,.3,1.)*bx+vec3(.015,.03,.08))*mk*(base*3.+.04)*1.5;gloss=.06;}
 else if(k==40){int i=int(uv.x+.5);emit=EM[i]*uv.y;base=vec3(0.);}
 else if(k==41){float f=pow(abs(dot(N,V)),1.6);emit=EM[int(uv.x+.5)]*f*uv.y*.28*(.5+.5*fbm(w.xy*1.7+vec2(w.z*1.3-tm*.13,tm*.08)));alpha=0.;   // (fix-clubs) a little more haze in the beams, drifting
 base=vec3(0.);}
 else if(k==42){base=vec3(.028,.028,.03)*(.7+.6*vn(q*160.));gloss=.25;sh=20.;}
 else if(k==43){vec2 g=fract(q/.014)-.5;float hole=smoothstep(.34,.22,length(g)),lod=smoothstep(.4,1.2,fwidth(q.x)/.014);vec2 c=fract(uv)-.5;float cone=smoothstep(.42,.4,length(c))*(.5+.5*smoothstep(.1,.12,length(c)));
  float rim=smoothstep(.03,.0,abs(length(c)-.4))+.6*smoothstep(.02,.0,abs(length(c)-.11));base=mix(vec3(.05,.052,.056)*(1.-.75*hole),vec3(.032),lod)+vec3(.05,.055,.065)*(cone+rim)*mix(hole,.35,lod);gloss=.5;sh=30.;}
 else if(k==44){base=vec3(.60,.56,.45)*(.82+.2*fbm(q*5.))*(1.-.3*smoothstep(.5,.8,fbm(q*2.+3.)));gloss=.2;sh=20.;}
 else if(k==45){float sc=vn(vec2(q.x*3.,q.y*90.))*vn(q*vec2(60.,4.));base=vec3(.15,.165,.19)*(.6+.55*fbm(q*2.5))*(.85+.4*sc);
  vec2 g=vec2(q.x/1.2,q.y);float sm=abs(fract(g.x)-.5)*1.2;base*=.55+.45*smoothstep(0.,.008,sm);vec2 rv=vec2(sm-.035,(fract(q.y/.2)-.5)*.2);base+=vec3(.12)*smoothstep(.014,.008,length(rv));gloss=.8;sh=28.;refl=.1;}
 else if(k==46){vec2 g=q/.05,id=floor(g),f=fract(g)-.5;float o=mod(id.x+id.y,2.);vec2 e=o<.5?f:f.yx;float lz=smoothstep(.5,.3,abs(e.x)*4.+abs(e.y)*1.25),lod=smoothstep(.3,1.,fwidth(g.x));
  base=vec3(.13,.14,.155)*(.7+.75*mix(lz,.3,lod))*(.8+.3*fbm(q*1.5));gloss=.5+.6*mix(lz,.3,lod);sh=40.;refl=.06;}
 else if(k==47){float s=step(.5,fract((q.x+q.y)/.16));base=mix(vec3(.03),vec3(.72,.52,.04),s)*(.55+.5*fbm(q*9.));gloss=.15;}
 else if(k==48){vec3 c=EM[int(uv.x+.5)];base=c*.12;emit=c*.1*uv.y;gloss=1.3;sh=70.;refl=.25;}
 else if(k==49){vec2 g=q/.2;g.x+=.5*floor(g.y);float tuft=smoothstep(0.,.25,length(fract(g)-.5));base=vec3(.06,.065,.08)*(.55+.45*tuft);gloss=.8;sh=22.;}
/*#bikes.glsl*/
 else if(k>=60){vec4 c=PAL[k-60];base=c.rgb;gloss=c.a;sh=30.;}
 // dirt in the corners: walls darken toward the floor, floors toward the walls
 float ao=1.;if(k==31||k==39||k==30)ao*=abs(N.z)<.5?.6+.4*smoothstep(0.,.55,w.z):1.;
 if(k==32){float dw=w.y>0.?min(${F3(HX)}-abs(w.x),min(w.y+step(abs(w.x),${F3(CX)})*9.,${F3(HY)}-w.y)):${F3(CX)}-abs(w.x);ao*=.55+.45*smoothstep(0.,.7,dw);}
 if(k==32||k==38||k==46){for(int i=0;i<NC;i++){vec3 d=w-chars[i];ao*=1.-.6*smoothstep(.5,.08,length(d.xy))*step(abs(d.z),.4);}}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);
 if(k==36){vec3 s2;d+=lights(w,-N,V,sh,s2)*.9;sp+=s2*.4;}
 vec3 col=base*(vec3(.012,.017,.03)+d)*ao+sp*gloss*ao+emit;
 if(refl>0.){float fr=.25+.75*pow(1.-max(dot(V,N),0.),3.);col+=env(reflect(-V,N))*refl*fr*(k==34?vec3(2.2,2.3,2.4):vec3(1.))*(.35+.65*min(1.,d.b*1.5+.3));}
 if(k==41){frag=vec4(emit,0.);return;}
 col=grade(col,w,eye);frag=alpha<1.?vec4(col*alpha+(k==36?(1.-exp(-sp*gloss*1.5))*(1.-alpha):vec3(0.)),alpha):vec4(col,1.);
 // strips between the camera and the player, or right in front of the lens, thin out so he can be seen through them
 if(k==36){vec3 pc=vec3(chars[0].xy,chars[0].z+1.05);float da=eye.y+1.2,db=pc.y+1.2,f=smoothstep(.25,1.,length(eye-w));
  if(da*db<0.&&pc.z<2.4){vec3 q=mix(eye,pc,da/(da-db));float r=length((w-q).xz*vec2(1.,.55));f*=mix(1.,.1+.9*smoothstep(.45,1.25,r),smoothstep(0.,.35,abs(db)));}frag*=f;}}`);
/*#crowd.glsl.js*/
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[126];out vec4 vk;out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);vk=mt/255.;gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform float sheen;uniform sampler2D atlas;out vec4 frag;${W_DECL}
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6){base=sweater*(.86+.14*sin(rest.x*820.)*(1.-sheen));gloss=.04+sheen;sh=20.+30.*sheen;}
 else if(k==7)base=shirt;else if(k==8){base=trousers;gloss=.04+sheen*.5;}else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 ${W_MAT}vec3 sp;vec3 d=lights(w,N,V,sh,sp);d+=vec3(.14,.38,1.)*.8*inr(w.xy,vec4(${F3(-DX-.5)},${F3(DY0-.5)},${F3(DX+.5)},${F3(DY1+.5)}))*smoothstep(1.9,.15,w.z-${F3(DZ)})*max(.45-.55*N.z,0.);   // (fix-clubs) the lit floor's colour from below
 ${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.014,.02,.036)+d*.95)+sp*gloss+base*rim*.3*d;float A=min(1.,see+dot(sp,vec3(gloss*.33)));frag=vec4(grade(col,w,eye)*A,A);}`);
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
const WALK=1.35,RUN=4.0,DW=info.dist.walk*SC,DR=info.dist.run*SC,ease=(k,dt)=>1-exp(-k*dt);
/*#crowd.js*/
/*#npcstep.js*/
/*#steer.js*/
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...womanLook(look_)}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
// motion-npc-clubs: the crowd (not Eli) steps with NPC.step (../people/npcstep.js): phase by distance only, shorter steps when slow, fades on every clip change, own rates, heads to c.heed
function animate(c,dt){if(isW(c)&&c!==player)return NPC.step(c,dt);const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 // a new clip fades in over the old one
 if(c.clip!==c.was){if(c.was){c.clip0=c.was;c.idle0=c.idle;c.mixT=0;c.idle=.15}c.was=c.clip}if(c.mixT<1){c.mixT=min(1,c.mixT+dt*3);c.idle0+=dt/durOf({model:c.model,clip:c.clip0})}
 c.ph+=dt*max(v,.35)/(isW(c)?strideW(wr,c):mix(DW,DR,wr));c.idle+=dt/durOf(c);for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
// standing still: trunk and legs as the model was built, arms as in the middle of the walk, a little of the idle mixed in so he breathes
const STAND=(()=>{const [s,N]=info.clips.walk,m=new Float32Array(FS),o=new Float32Array(FS);for(let i=0;i<N;i++)for(let k=0;k<FS;k++)m[k]+=ANIM[(s+i)*FS+k]/N;
 for(let b=0;b<NB;b++){if(b<5||b>12){o[b*12]=o[b*12+5]=o[b*12+10]=1;continue}
  const C=m.subarray(24,36),A=m.subarray(b*12,b*12+12);for(let r=0;r<3;r++){const q=[C[r],C[4+r],C[8+r]];for(let c=0;c<4;c++)o[b*12+r*4+c]=q[0]*(A[c]-(c===3?C[3]:0))+q[1]*(A[4+c]-(c===3?C[7]:0))+q[2]*(A[8+c]-(c===3?C[11]:0))}}
 return o})();
// the men have no dance clip, so theirs is worked out here from the standing pose: knees give on every second beat (the club's track runs at 170) with the feet planted,
// hips go side to side over four, the trunk turns a little and the forearms come up. Bones: 0-4 trunk to head, 5-8 and 9-12 arms, 13-15 and 16-18 legs; matrices are 3 rows x 4.
const M34={mul(a,b){const o=new Array(12);for(let r=0;r<3;r++)for(let c=0;c<4;c++)o[r*4+c]=a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0);return o},
 at(m,p){return [0,1,2].map(r=>m[r*4]*p[0]+m[r*4+1]*p[1]+m[r*4+2]*p[2]+m[r*4+3])},
 // a turn by angle t about unit axis u that carries point p to q
 turn(u,t,p,q){const c=cos(t),s=sin(t),k=1-c,[x,y,z]=u,R=[c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k],o=[];for(let r=0;r<3;r++)o.push(R[r*3],R[r*3+1],R[r*3+2],q[r]-R[r*3]*p[0]-R[r*3+1]*p[1]-R[r*3+2]*p[2]);return o},
 swing(a,b,p,q){const A=norm(a),B=norm(b),x=cross(A,B),l=hypot(...x);return M34.turn(l>1e-6?x.map(v=>v/l):[1,0,0],atan2(l,dot(A,B)),p,q)}};
function groove(c){const t=BEAT/2+c.dance,dn=.5+.5*cos(t*2*PI),s=sin(t*PI),big=.8+.4*((c.dance*7)%1),P0=[1.25,.005,.62],T=[.034*s*big,.006,-.018-.030*dn*big];
 const U=M34.mul(M34.turn([0,0,1],.10*s*big,P0,add(P0,T)),M34.turn([0,1,0],-.045*s*big,P0,P0)),ch=[1.25,.005,.98],C=M34.mul(U,M34.mul(M34.turn([0,0,1],-.16*s*big,ch,ch),M34.turn([1,0,0],.05+.045*dn,ch,ch))),nk=[1.25,.015,1.18],Hd=M34.mul(C,M34.turn([1,0,0],-.03+.10*dn,nk,nk));
 const put=(b,m)=>{for(let k=0;k<12;k++)pose[b*12+k]=m[k]},st=b=>[...STAND.subarray(b*12,b*12+12)];put(0,U);put(1,U);put(2,C);put(3,Hd);put(4,Hd);
 for(const [b,e,q] of [[5,[.9047,-.0216,.8641],1],[9,[1.5953,-.0216,.8641],-1]]){const E=M34.at(st(b+1),e),up=1.02+.22*s*q+.16*dn,F=M34.mul(C,M34.mul(M34.turn([0,0,1],-.42*q,E,E),M34.turn([1,0,0],-up,E,E)));put(b,M34.mul(C,st(b)));put(b+1,M34.mul(C,st(b+1)));put(b+2,M34.mul(F,st(b+2)));put(b+3,M34.mul(F,st(b+3)))}
 for(const [b,H,K,A] of [[13,[1.1699,-.0263,.6],[1.1321,.0174,.2],[1.0971,.0578,-.17]],[16,[1.3301,-.0263,.6],[1.3679,.0174,.2],[1.4029,.0578,-.17]]]){
  const h=M34.at(U,H),v=sub(A,h),L=hypot(...v),l1=hypot(...sub(K,H)),l2=hypot(...sub(A,K)),n=norm(v),D=min(L,l1+l2-1e-4),a=(D*D+l1*l1-l2*l2)/(2*D),r=sqrt(max(0,l1*l1-a*a)),pole=norm([n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]]),k=add(h,add(mul(n,a),mul(pole,r)));
  put(b,M34.swing(sub(K,H),sub(k,h),H,h));put(b+1,M34.swing(sub(A,K),sub(A,k),K,k));put(b+2,[1,0,0,0,0,1,0,0,0,0,1,0])}}
function setPose(c){if(isW(c))return c===player?setPoseW(c):NPC.pose(c);if(c.dance!==undefined)return groove(c);pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2];const st=c.clip==='idle'?.86:c.clip==='talk'?.6:0,wi=c.w[0]/s;sample(c.clip,c.idle,wi*(1-st));if(st)for(let k=0;k<FS;k++)pose[k]+=wi*st*STAND[k];sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s)}
/*#people.js*/
/*#frame.js*/
const cast=n=>npcs.find(c=>c.who===n);
// one small light that goes with him, so he is never only an outline; while somebody talks it is the light on that face
lamp([0,0,1.9],.4,[.5,.62,.95]);const near=lamps[lamps.length-1],NEAR={i:.85,c:[.5,.62,.95]},FACE={i:1.15,c:[1,.86,.72]};

/*#art.js*/
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=START.h,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START.x,camY=START.y,camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START.x,y:START.y,z:0,h:START.h,v:0,vx:0,vy:0});player.z=camZ=floorZ(player.x,player.y);camYaw=START.h;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;if(!campaign?.mission.here)$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
const clear=(x,y)=>inA(x,y)&&!BOXES.some(b=>(b[4]===undefined||b[4]===LV())&&x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1,lv] of BOXES)if((lv===undefined||lv===LV())&&c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 const bx=c.x,by=c.y,near=(x,y)=>min(...npcs.map(n=>abs(c.z-n.z)<1?hypot(x-n.x,y-n.y):9));
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4&&abs(c.z-n.z)<1){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}
 // furniture or a person may have pushed him through a wall or into the next thing: then he stays where he was (or goes on, if that takes him away from the person), and is never left outside
 if(!clear(c.x,c.y)){if(clear(bx,by)&&near(bx,by)>near(ox,oy)){c.x=bx;c.y=by;return}if(clear(ox,oy)){c.x=ox;c.y=oy}else if(!inA(c.x,c.y)){let q=null,l=9;for(const a of AREAS)if(a[4]===2||a[4]===LV()){const x=clamp(c.x,a[0],a[2]),y=clamp(c.y,a[1],a[3]),e=hypot(x-c.x,y-c.y);if(e<l){l=e;q=[x,y]}}if(q)[c.x,c.y]=q}c.vx=c.vy=0}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10))}}
// the beat: the music's own clock when the club cue is playing, otherwise 140 a minute
let BEAT=0,beatN=0,lastPh=0,BPM_=BPS*60;   // motion-npc-clubs: BPM_, the tempo the dancers are fitted to
function beat(dt){const S=window.Sound13,st=S&&S.music&&S.music.state();if(st&&st.bpm>0&&st.section!=='stopped'&&st.section!=='ended'){BPM_=st.bpm;if(st.phase<lastPh-.5)beatN++;lastPh=st.phase;BEAT=beatN+st.phase}else{BPM_=BPS*60;BEAT+=dt*BPS;beatN=floor(BEAT)}}
// sound, if ../audio/sound13.js was packed in: the club's cue heard through the wall in the corridor, opening up past the curtain
function sound(p){const S=window.Sound13;if(!S||testing||state!=='play'&&state!=='talk')return;if(!sound.on){sound.on=1;S.scene('siberia-door',{fade:1});S.door&&S.door('close',{heavy:true})}
 const o=clamp(.1+.22*(p.y+11)/10,.1,.32)+.68*clamp((p.y+1.6)/5,0,1);if(abs(o-(sound.o??-1))>.01){sound.o=o;S.music.openness(o)}
 const hall=p.y>1;if(hall!==sound.hall){sound.hall=hall;S.space&&S.space(hall?'club':'hall',hall?.25:.3)}}
// The two visits share the room. A checkpoint after the key or the room
// checks resumes with the walk out, without replaying either conversation.
const campaign=testing?null:window.Sign13;
let outbound=false;
function leaveClub(){
 outbound=true;state='play';
 campaign.mission.objective(campaign.mission.step().id==='going-home'?'Go out the way you came in, to the Porsche':'Marcus\u2019s bike, the red one \u00b7 out by the roller door');
}
// Marcus's motorcycle, the red one nearest the roller door (scene.js, the bike bay; bikes.glsl paints it): Gemini rides it out of that door,
// up the ramp to Kessler Street (../routes/kessler-street.js, the roller door at u 26 to 31), and back in by it
const BIKE={x:-4.3,y:17.9,label:'Marcus\u2019s bike'};
// siberia-exits: the street door. Shut on the way in; at 3:15 (going-home) it swings out as he comes up the steps, and the step ends with him in the
// doorway, the street's light round him, so the last picture (held while Going Home loads) is the way out, open. DOOR.a: radians open, eased to DOOR.to
const DOOR={a:0,to:0};
function openDoor(){if(DOOR.to)return;DOOR.to=1;AREAS.push([-.42,CY-1.2,.42,-11.4,0]);const S=window.Sound13;if(S&&S.door&&!testing)S.door('open',{heavy:true})}
// transitions (24 Dec, the user: no chop leaving Siberia at 3:15): the step now ends at the shut door, Eli on the landing facing it, the camera over his
// right shoulder (OUT.cam), and Going Home opens on that same picture (../routes/going-home/walkout.js WO.cam: the landing built to these metres): it opens
// the door there, onto the real street, and he walks across to the Porsche. Theo, Aria and Gemma stop at the foot of the steps, behind the camera.
// OUT.cam is this page's walking camera with him at OUT.mark (follow(): camYaw PI, camPitch .1, camD 2.9, .32 to his right): his metres, x y z.
const OUT={at:-9.3,mark:[0,-11.15],stay:[[.55,-7.15],[-.5,-6.7],[.1,-6.25]],cam:{eye:[-.318,-8.264,2.779],at:[-.318,-12.145,2.37],fov:.95},on:0,t0:0,from:null,there:0};
function outDoor(p){
 if(OUT.on){
  // transitions (qa-friday): his walk to the mark ends here too, whatever became of sim (a skip or another driver may have replaced it), so the exit cannot stall
  if(!OUT.there&&(hypot(OUT.mark[0]-p.x,OUT.mark[1]-p.y)<.12||sim!==OUT.sim||clock-OUT.t0>5.5)){if(sim===OUT.sim)sim=null;OUT.there=clock}
  const k=clamp((clock-OUT.t0)/1.6,0,1),q=k*k*(3-2*k),F=OUT.from,C=OUT.cam;free={eye:F.eye.map((v,i)=>mix(v,C.eye[i],q)),at:F.at.map((v,i)=>mix(v,C.at[i],q)),fov:mix(F.fov,C.fov,q)};
  if(OUT.there){p.h+=angd(PI,p.h)*.12;p.vx=p.vy=0;p.x+=(OUT.mark[0]-p.x)*.2;p.y+=(OUT.mark[1]-p.y)*.2;if(k>=1&&abs(angd(PI,p.h))<.03&&clock-OUT.there>.5){p.h=PI;state='done';campaign.goal()}}
  return}
 OUT.on=1;OUT.t0=clock;const c=camera();OUT.from={eye:c.eye.slice(),at:c.at.slice(),fov:c.fov};
 [theo_,aria,gemma].forEach((n,k)=>{n.trail=null;n.path=[OUT.stay[k]];n.back=PI;n.heed=player});
 sim=OUT.sim={f:1,r:0,run:false,to:OUT.mark,left:5,done:()=>{OUT.there=OUT.there||clock}}}
const way=()=>outbound&&campaign.mission.step().id!=='going-home'?BIKE:outbound?START:GOAL;
// transitions (24 Dec, FR6 and FR7): the bike door. Gemini (../routes/gemini/bikedoor.js) starts and ends in the bay behind the roller door
// (sidedoor.js), and the two pages meet there on one picture with nobody in it. Bay metres, as Gemini has them: a along the street, w in from
// Siberia's front, z up from the bay's floor; here x = RDX + a, y = HY + 14 - w.
//  · out (2:00, step siberia): at Marcus's bike the panel rolls up and the camera goes from him out through the curtain to the foot of the ramp,
//    looking up it (BAY.c6: a -.7, w 12, z 1.55); Gemini opens there, and the bike comes through the curtain past the camera and up to the street.
//  · in (3:15, step going-home): this page opens on the ramp looking down at the curtain (BAY.c7: a .35, w 5.6, z 1.75 over the ramp), where
//    Gemini ended with the bike through it, and the camera comes on through the curtain to them by the bikes; the panel rolls down behind it.
const BAY={on:'',t0:0,from:null,cs:null,res:[],
 c6:{eye:[RDX-.7,HY+2,1.55],at:[RDX-.2,HY+14,3.7],fov:50*PI/180},
 c7:{eye:[RDX+.35,HY+8.4,2.7*(1-5.6/9.5)+1.75],at:[RDX,HY,1.25],fov:50*PI/180}};
const baySm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function bayWay(P,u){const n=P.length-1,k=min(n-1,Math.floor(u*n)),t=u*n-k,a=P[max(0,k-1)],b=P[k],c=P[k+1],d=P[min(n,k+2)];
 return [0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t))}
function bayLamp(){if(typeof RDLAMP==='object')RDLAMP.i=2.2*min(1,ENTRY.roll*1.5)}
function bayOut(){if(BAY.on)return;BAY.on='out';BAY.t0=clock;const c=camera();BAY.from={eye:c.eye.slice(),at:c.at.slice(),fov:c.fov};state='done';Object.assign(player,{v:0,vx:0,vy:0})}
function bayIn(cs){BAY.on='in';BAY.t0=0;BAY.cs=cs;BAY.held=!!(campaign&&campaign.join);if(BAY.held)campaign.join.whenShown(()=>{BAY.held=false});ENTRY.roll=1;bayLamp();free={...BAY.c7}}
const bayWait=()=>BAY.on==='in'?new Promise(r=>BAY.res.push(r)):Promise.resolve();
function bayTick(){
 if(BAY.on==='out'){const t=clock-BAY.t0,F=BAY.from,C=BAY.c6,k=baySm((t-.5)/2.8);ENTRY.roll=baySm((t-.15)/1.4);bayLamp();
  free={eye:bayWay([F.eye,[RDX,HY-1.7,1.75],[RDX-.4,HY+.9,1.65],C.eye],k),at:bayWay([F.at,[RDX,HY+5,1.9],[RDX-.3,HY+11,3.1],C.at],k),fov:F.fov+(C.fov-F.fov)*k};
  if(t>3.7&&BAY.on==='out'){BAY.on='gone';campaign.goal()}return}
 if(BAY.on==='in'){if(!BAY.t0){if(BAY.held)return;BAY.t0=clock+.5}
  const t=clock-BAY.t0,C=BAY.c7,To=T.on&&T.cam?T.cam:follow(),k=BAY.cs&&BAY.cs.skipped?1:baySm(t/2.6);
  free={eye:bayWay([C.eye,[RDX+.1,HY+3.2,1.9],[RDX,HY-.9,1.8],To.eye],k),at:bayWay([C.at,[RDX,HY-3,1.4],[To.at[0],To.at[1]+1,To.at[2]],To.at],k),fov:C.fov+(To.fov-C.fov)*k};
  if(k>=1){free=null;BAY.on='down';BAY.t0=clock;BAY.res.splice(0).forEach(r=>r())}return}
 if(BAY.on==='down'){ENTRY.roll=1-baySm((clock-BAY.t0)/1.6);bayLamp();if(ENTRY.roll<=0){ENTRY.roll=0;BAY.on=''}}}
function byBikes(){
 Object.assign(player,{x:MARK[0],y:MARK[1],h:atan2(gemma.x-MARK[0],gemma.y-MARK[1]),vx:0,vy:0});
 camX=player.x;camY=player.y;camYaw=player.h;player.z=camZ=floorZ(camX,camY);
}
// ---------- talking. Everybody in the ring turns to whoever speaks; the camera (altair-one/frame.js) looks at the speaker over the listener's shoulder and glides from one to the next
const T=TalkCam({clear:(x,y,z)=>inC(x,y,z)&&!POSTS.some(a=>inB(a,x,y,z)),people:()=>chars});
let ring=null;
function gather(who){
 if(ring)return;
 ring={who,say:null,hear:null,was:new Map(who.map(n=>[n,[n.clip,n.h]]))};
 T.begin(follow());
 $('goal').textContent='';$('keys').textContent='';showTip('');
}
function turnTo(say,hear){ring.say=say;ring.hear=hear;T.frame(say,hear)}
// to: {line number: name} where a line is not meant for Eli; cue(line,skipped): the beats without words
function converse(id,{to={},cue,letterbox}={}){
 let last=ring.who[0];
 const rest=n=>ring.was.has(n)?ring.was.get(n)[0]:'stand';
 return campaign.dialogue.play(id,{letterbox,onLine(name,line,i,info){
  for(const n of ring.who)n.says=0;
  if(!name||info&&info.skipped){if(!name){player.clip='idle';cue&&cue(line,info&&info.skipped)}return}
  const say=name==='ELI'?player:cast(name)||last,hear=say===player?last:to[i]?cast(to[i]):player;
  if(say!==player){last=say;say.says=performance.now()}
  player.clip=say===player?'talk':'idle';
  for(const n of ring.who)if(!n.path)n.clip=n===say&&!/glass/.test(rest(n))?'talk':rest(n)==='talk'?'stand':rest(n);
  turnTo(say,hear);
 }}).then(()=>{player.clip='idle';for(const n of ring.who){n.says=undefined;if(!n.path)n.clip=rest(n)}});
}
// the walking camera again. toward: a place he goes to next; it settles as near to that direction as there is room for it
function disperse(toward){
 for(const [n,[clip,h]] of ring.was){n.heed=null;if(!n.path&&!n.stays)n.back=h}   // motion-npc-clubs: heads come back
 ring=null;
 if(toward){
  const want=atan2(toward.x-player.x,toward.y-player.y);let best=null;
  for(let a=-1.5;a<=1.51;a+=.15){
   camYaw=want+a;const c=camTarget(),e=c.t.map((v,i)=>v-c.d[i]*c.dist),c2=abs(a)*.5+(3-c.dist)+npcs.reduce((s,n)=>s+max(0,1.1-hypot(n.x-e[0],n.y-e[1]))*3,0);
   if(!best||c2<best[0])best=[c2,camYaw];
  }
  camYaw=best[1];
 }else camYaw=player.h;
 camPitch=.1;camD=camTarget().dist;lastLook=clock+1;
 T.end(follow);
}
const gemma=cast('GEMMA'),marcus=cast('MARCUS'),aria=cast('ARIA'),theo_=cast('THEO'),doorman=cast('DOORMAN');
// where Eli stands for the talk by the bikes, and where Theo is all of a sudden
const MARK=[-3.2,14.19],THEO=[-2.1,13.95];
const BIKES={
 'siberia-gemma':{to:{0:'GEMMA',11:'GEMMA',12:'MARCUS',13:'GEMMA',19:'GEMMA'},   // fun-pace: the line numbers after the trim (Marcus/Gemma at each other, Theo's 'I got here.' to Gemma)
 cue(line){
  if(line.cue==='theo-walks-up'){theoHere();ring.who.push(theo_);turnTo(theo_,player)}
  else if(line.cue==='marcus-gives-key')turnTo(marcus,player);
 }},
 'siberia-after':{to:{4:'ARIA',5:'GEMMA'},cue(line){
  if(line.cue==='marcus-finds-something'){marcus.h=-1.9;ring.say=ring.hear=null;T.frame(marcus,player)}
  else if(line.cue==='gemma-looks-at-aria')turnTo(aria,gemma);
 }},
 'siberia-briggs':{cue(line){if(line.cue==='everyone-looks-at-theo')turnTo(theo_,player)}}
};
// he set off when the talk began; if the lines were hurried he does the rest of the way at once, behind the camera
function theoHere(){
 if(theo_.path){theo_.path=null;[theo_.x,theo_.y]=THEO}
 theo_.clip='stand';
}
function bikesReady(){
 theo_.x=THEO[0];theo_.y=THEO[1];theo_.h=-1.3;
}
// the talks by the bikes are cutscenes (Sign13.cutscene): Esc, X or the pad's B puts him on his mark at once and skips the lines (their cues still run, so Theo is there)
async function bikeTalk(id){
 state='talk';
 const who=[gemma,marcus,aria],cs=campaign.cutscene.begin({label:id,skip(){if(sim&&sim.done){const f=sim.done;sim=null;byBikes();f()}}});
 try{
 if(id==='siberia-gemma'){
  gather(who);
  for(const n of who)n.stays=1;
  ring.say=player;ring.hear=gemma;
  T.frame(aria,{...player,x:MARK[0],y:MARK[1],is:player});
  theo_.path=[[3.3,15.2],[2.2,14.5],[-.6,14.35],THEO];
  await new Promise(done=>sim={f:0,r:0,run:0,to:MARK,left:2.6,done});
 }else gather([...who,theo_]);
 ring.say=null;
 await ENTRY.beforeGemma(id,x=>converse(x,{letterbox:true}));   // fun-entry: "Gemma's expecting me." at the door
 await converse(id,{letterbox:true,...BIKES[id]});
 }finally{cs.end()}
}
// 3:15 (going-home): the whole return is one cutscene, from the first picture until he is sent to the door. A skip lands there: talks over (their flags set),
// Charlie's texts go on arriving by themselves, the camera back behind him, 'Go out the way you came in'
async function returnVisit(cs){
 const S=campaign;
 state='talk';
 if(!S.flag('dlg.siberia-after'))await bikeTalk('siberia-after');
 else{gather([gemma,marcus,aria,theo_]);T.frame(player,gemma)}
 // his phone: they wait for him to read it
 ring.say=null;T.frame(player,gemma);
 await cs.guard(S.phone.receiveScript('charlie-room-checks'));
 // fun-walktalk: Briggs is talked about on the way out (seeOut, below), not standing by the bikes; a talk that cannot walk is played here as before
 if(!S.flag('dlg.siberia-briggs')){
  await S.cutscene.wait(window.WalkTalk?700:1900);
  if(!window.WalkTalk)await bikeTalk('siberia-briggs');
 }
 disperse(START);
 leaveClub();
}
// fun-walktalk (24 Dec): at 3:15 Theo, Aria and Gemma see him out. They fall in behind him one after the other on the way he walks (the corridor
// is one person wide), and the talk about Briggs goes on as they go (../systems/walktalk.js): he keeps the keys, walking pace (Shift runs),
// Enter hurries a line, Esc skips it. If he leaves Theo behind it waits, and Theo says so. The street door opens when the talk is over.
// A skipped return (Esc in the cutscene above) skips this talk too, as before.
const trail=[];let seeing=null;
function seeOut(skipped){
 const S=campaign;if(!window.WalkTalk||S.flag('dlg.siberia-briggs'))return;
 if(skipped){S.flag('dlg.siberia-briggs',1);S.save();return}
 const crew=[theo_,aria,gemma];trail.length=0;trail.push([player.x,player.y]);
 crew.forEach((n,k)=>{n.path=null;n.stays=0;n.back=undefined;n.trail=trailer(1.2*(k+1),[n.x,n.y])});   // transitions (qa-friday): each waits on its own spot until he has walked its gap
 seeing=WalkTalk.play('siberia-briggs',{near:()=>hypot(theo_.x-player.x,theo_.y-player.y)<4.5,catchup:[{who:'THEO',text:'Eli. Room checks.'},{who:'THEO',text:'The door\u2019s this way.'}],
  onLine(name,line){for(const n of crew){n.says=0;n.heed=player}const c=name&&name!=='ELI'&&cast(name);if(c){c.says=performance.now();for(const n of crew)if(n!==c)n.heed=c}if(line.cue==='everyone-looks-at-theo')for(const n of crew)if(n!==theo_)n.heed=theo_}})
  .then(()=>{seeing=null;for(const n of crew)n.says=undefined});
}
// a place on his way, gap metres behind him (where he has walked, so it is clear of walls and posts); they walk there, and run to catch up
// home: where it stood when he set off; until he has walked further than gap it stays there (it was trail[0], his own spot: all three walked into him)
function trailer(gap,home){return (n,dt)=>{
 let s=0,q=home||trail[0];for(let i=trail.length-1;i>0;i--){const a=trail[i],b=trail[i-1],l=hypot(a[0]-b[0],a[1]-b[1]);if(s+l>=gap){const t=(gap-s)/l;q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];break}s+=l}
 const d=hypot(q[0]-n.x,q[1]-n.y),ox=n.x,oy=n.y;n.clip='stand';
 if(d>.08)NPC.walkTo(n,q[0],q[1],dt,{pace:min(RUN,max(NPC.pace(n,1.1),d*1.5)),last:true});else{n.sp=0;if(n.heed)NPC.face(n,n.heed,dt)}
 n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4);n.z+=(floorZ(n.x,n.y)-n.z)*ease(14,dt)}}
function trailStep(){if(!trail.length)return;const l=trail[trail.length-1];if(hypot(player.x-l[0],player.y-l[1])>.1){trail.push([player.x,player.y]);if(trail.length>400)trail.shift()}}
// visual-places (24 Dec): the SIBERIA step card is centred over the doorman's framed face; his first line waits until it has gone (at most 6 s)
function afterCard(){return new Promise(r=>{const J=window.Sign13&&Sign13.join,t0=performance.now(),k=()=>{if(!document.querySelector('.s13-card.on')||performance.now()-t0>6000)setTimeout(r,250);else setTimeout(k,100)};J&&J.whenShown?J.whenShown(()=>setTimeout(k,60)):k()})}
// the man on the door stands across the top of the steps, and lets him by when he has said so
function doorTalk(){
 // siberia-walkin (24 Dec): he has just walked in off Kessler Street through the open steel door (the drive's last steps), so it stands open behind him
 // and swings shut once the doorman has let him by
 // a cutscene (Sign13.cutscene): a skip ends it as it ends anyway, the doorman already aside and the door already shut
 state='talk';DOOR.a=1.75;DOOR.to=1;gather([doorman]);T.frame(doorman,player);T.snap();const cs=campaign.cutscene.begin({label:'siberia-door'});
 cs.wait(1500).then(afterCard).then(()=>ENTRY.door(cs,id=>converse(id,{cue(){turnTo(doorman,player)}}))).then(   // fun-entry: his reply after "Full." (entry.js)
()=>{DOOR.to=0;disperse({x:0,y:0});doormanAside();
  if(cs.skipped){DOOR.a=0;doorman.path=null;doorman.back=undefined;[doorman.x,doorman.y]=ASIDE;doorman.h=-1.9}
  state='play';const S=window.Sound13;if(S&&S.door&&!testing)S.door('close',{heavy:true})}).finally(()=>cs.end());
}
const ASIDE=[.93,-9.72];
function doormanAside(){doorman.path=[ASIDE];doorman.back=-1.9}
// ---------- the other talks: optional, each with somebody who is there
const sideTalks=[
 {id:'siberia-theo',radius:1.9,label:'Somebody at the old computers'},
 {id:'siberia-line',radius:2.0,label:'Ask about the line'},
 {id:'siberia-barman',radius:2.25,label:'Talk to the barman'},
 {id:'siberia-gemma',radius:1.9,label:'Talk to Gemma'}
];
for(const t of sideTalks)t.actor=npcs.find(n=>n.talkId===t.id)||gemma;
const controls=$('keys').textContent;
let lightsTouched=-10;
function nearbyTalk(p){
 if(outbound||state!=='play'||ring)return;
 return sideTalks.find(({actor:q,radius})=>abs(p.z-q.z)<.65&&hypot(p.x-q.x,p.y-q.y)<radius);
}
// fun-favours (systems/favours.js): Marcus's water (ask him once Gemma has lent his bike, the barman, back to him)
const favNear=p=>state==='play'&&!ring&&!campaign.busy&&globalThis.Sign13Favours?Sign13Favours.near('siberia',p,{MARCUS:marcus,BARMAN:(sideTalks.find(t=>t.id==='siberia-barman')||{}).actor},{outbound}):null;
function talkToGuest(){
 const fv=favNear(player);
 if(fv){state='talk';gather([fv.actor]);converse(fv.lines,{cue(){turnTo(fv.actor,player)}}).then(()=>fv.done()).then(()=>{disperse();state='play'});return}
 const t=nearbyTalk(player);
 if(!t||campaign.busy)return;
 const {id,actor}=t;
 if(id==='siberia-door-side'){state='talk';gather([actor]);ENTRY.sideDoorman(x=>converse(x,{cue(){turnTo(actor,player)}})).then(()=>{disperse();state='play'});return}   // fun-entry: the doorman, after the bike door (entry.js)
 if(id==='siberia-gemma'){
  bikeTalk(id).then(()=>{
   campaign.flag('contact.gemma',1);campaign.mission.task('gemma');disperse(BIKE);leaveClub();   // siberia-exits: the camera turns toward the bike he is sent to (it turned to the front door, the wrong way)
  });
  return;
 }
 const key='talk.'+id,n=campaign.flag(key)||0,more=window.Sign13Data.dialogue[id+'.repeat'];
 state='talk';gather([actor]);
 // On the second repeat, the dance floor dips on "I touched it."
 if(id==='siberia-theo'&&n===2)lightsTouched=clock;
 converse(n&&more?[more[min(n,more.length)-1]]:id,{cue(){turnTo(actor,player)}}).then(()=>{
  campaign.flag(key,n+1);campaign.save();disperse();state='play';
 });
}
// what E does here; or a quiet word about somebody he has not met yet
function guestHint(p){
 const S=campaign;
 if(p.y>1)guestHint.inside=1;   // siberia-exits: he has been into the hall (the hint at the street door is for coming back to it)
 if(S.busy||ring)return '';
 const fv=favNear(p);if(fv)return '<b>'+(S.input.device==='pad'?'A':'E')+'</b>'+fv.label;   // fun-favours
 const fh=!outbound||!globalThis.Sign13Favours?'':Sign13Favours.hint('siberia',p,{MARCUS:marcus},{outbound});if(fh)return fh;
 const t=nearbyTalk(p);
 if(t){
  const label=t.id==='siberia-theo'&&S.flag('talk.'+t.id)?'Talk to Theo':t.label;
  return '<b>'+(S.input.device==='pad'?'A':'E')+'</b>'+label;
 }
 if(!outbound&&p.z<.65&&p.x>3.4&&p.y>5&&p.y<8.6&&!S.flag('talk.siberia-line'))return 'Someone is waiting upstairs';
 // siberia-exits: back up at the street door, which only lets him out at 3:15 (going-home): say where he is meant to go instead
 if(guestHint.inside&&p.y<START.y+2.2&&way()!==START)return outbound?'Not this way \u00b7 Gemini starts from the roller door, at Marcus\u2019s red bike':'Not yet \u00b7 Aria and Gemma are inside, by the bikes';
 return '';
}
let tipped='';
function showTip(hint){
 const el=$('tip');
 if(hint&&hint!==tipped)el.innerHTML=tipped=hint;
 el.style.opacity=hint?1:0;
}
function campaignTick(p){
 const S=campaign,target=way(),d=hypot(p.x-target.x,p.y-target.y);
 showTip(guestHint(p));
 const keys=S.busy?'':controls;
 if($('keys').textContent!==keys)$('keys').textContent=keys;
 $('goal').textContent=S.busy?'':(target===BIKE?BIKE.label:outbound?'Way out':GOAL.label)+' \u00b7 '+d.toFixed(0)+' m';
 if(S.busy||p.z>=1)return;
 if(target===BIKE){if(d<.9)bayOut()}   // transitions (24 Dec): out through the roller door to Gemini's first picture (BAY, above)
 else if(outbound){if(p.y<OUT.at&&!seeing)outDoor(p)}   // siberia-exits: was the door opening at -9.1 and the step ending in the doorway; transitions (24 Dec): ends at the shut door (outDoor below)
}
/*#entry.js*/
function startCampaign(){
 const S=campaign;if(!S)return;
 S.boot({manual:true,fadeIn:false});S.ui.fade(false,1);
 if(!S.mission.here){S.phone.enabled=false;return}
 $('start').onclick();
 $('place').lastChild.textContent='Level B2 · Saturday · '+S.time.label();
 S.input.on('advance',talkToGuest);
 if(S.flag('dlg.siberia-door')||S.mission.step().id==='going-home'){[doorman.x,doorman.y]=ASIDE;doorman.h=-1.9}
 if(S.mission.step().id==='going-home'){
  byBikes();bikesReady();state='talk';gather([gemma,marcus,aria,theo_]);
  marcus.h=-1.9;T.frame(marcus,player);T.snap();const cs=S.cutscene.begin({label:'going-home'});bayIn(cs);cs.wait(1500).then(bayWait).then(()=>returnVisit(cs)).finally(()=>{const k=cs.skipped;cs.end();seeOut(k)});   // fun-walktalk: then they see him out, talking
 }else if(S.mission.tasksLeft()===0){
  byBikes();bikesReady();leaveClub();
 }else{
  if(!S.flag('dlg.siberia-door')){
   if(ENTRY.isSide())ENTRY.arrive();else doorTalk();   // fun-entry: in by the bike door (entry.js), or the doorman's check
  }
  S.after(60000,()=>{if(!outbound)S.phone.receiveScript('charlie-did-you-ask')});
 }
}
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;beat(dt);const p=player;sound(p);if(BAY.on)bayTick();DOOR.a+=(DOOR.to*1.75-DOOR.a)*ease(2.6,dt);
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(keys.KeyE&&!campaign?.mission.here?1:0)-(keys.KeyQ?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'||campaign?.busy)f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 STEER.move(p,{m,top,want,k,dt,to,ground:floorZ});   /* motion-player: ../people/steer.js (was: velocity eased straight toward the stick; he now goes the way he faces, pivots from standing, brakes into a reversal, slows for stairs) */const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;STEER.turn(p,dt);   /* motion-player: capped, eased turn rate (was: heading chased the velocity at 11/s with no limit, 20 rad/s reversals) */
 if(sim&&sim.done&&(hypot(sim.to[0]-p.x,sim.to[1]-p.y)<.1||(sim.left-=dt)<0)){const f=sim.done;sim=null;f()}
 if(ring&&ring.say&&!sim){
  // motion-npc-clubs: the others look with the head and a little of the chest (c.heed); the body turns past that only, at a capped rate and stepping (../people/npcstep.js)
  const face=(c,q,k)=>{if(c!==player&&isW(c)){if(q&&q!==c){c.heed=q;if(!c.path&&!/^(sit|stool)/.test(c.clip||''))NPC.face(c,q,dt,{dead:k>5?.25:.45})}return}if(!c.path){const a=atan2(q.x-c.x,q.y-c.y);if(c===player)STEER.face(c,a,dt,k);else c.h+=angd(a,c.h)*ease(k,dt)}};   /* motion-player: Eli turns to the speaker at his standing rate, stepping (was eased with no cap, 7-9 rad/s) */
  for(const c of [player,...ring.who])face(c,c===ring.say?ring.hear:ring.say,c===ring.say?6:3.5);
 }
 T.step(dt);
 {const s=ring&&ring.say,q=s||p,o=s?FACE:NEAR,e=ease(4,dt),ce=T.on?T.cam.eye:[camX-sin(camYaw)*2,camY-cos(camYaw)*2],v=norm([ce[0]-q.x,ce[1]-q.y,0]),to=[q.x+v[0]*.85,q.y+v[1]*.85,q.z+(s?1.95:2.0)];
  for(let i=0;i<3;i++){near.p[i]=s?near.p[i]+(to[i]-near.p[i])*ease(7,dt):mix(near.p[i],to[i],hypot(near.p[0]-to[0],near.p[1]-to[1])<.5?1:ease(7,dt));near.c[i]+=(o.c[i]-near.c[i])*e}near.i+=(o.i-near.i)*e}
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 trailStep();for(const n of npcs){if(n.trail){n.trail(n,dt);continue}if(n.path){stroll(n,dt);continue}if(n.still){n.v=0;if(n.back!==undefined){if(abs(NPC.turn(n,n.back,dt,{cap:1.8}))<.01)n.back=undefined}if(n.dance!==undefined){if(isW(n))n.idle=BEAT/NPC.beats(BPM_,durOf(n),n.clip==='sway')+n.dance;n.h=n.h0+.18*sin(BEAT*PI/16+n.dance*3)}continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  // motion-npc-clubs: dancers keep to the music by the loop length nearest their clip's own (NPC.beats), men and women alike; the two walkers brake to their ends, turn round
  // there by steps (NPC.turn), and change lane for Eli by steering, moving along their heading, not by sliding sideways
  if(n.wait>0){n.wait-=dt;n.v=0;if(n.wait<1.7)NPC.turn(n,th,dt,{cap:2.2})}
  else{const ahead=n.dir*(player.y-n.y),near=ahead>0&&ahead<2.6&&abs(n.x-player.x)<1.4&&abs(n.z-player.z)<1,pc=n.sp||NPC.pace(n),left=n.dir*(goal-n.y),want=min(near?min(.55,pc):pc,sqrt(2*1.4*max(0,left)));n.v=max(0,n.v+clamp(want-n.v,-2.2*dt,1.2*dt));
   let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7&&abs(n.z-player.z)<1)lane+=lane>player.x?.35:-.35;NPC.turn(n,atan2(lane-n.x,n.dir*1.6),dt,{cap:1.4,k:3});n.x+=sin(n.h)*n.v*dt;n.y+=cos(n.h)*n.v*dt;if(left<.02){n.dir*=-1;n.wait=2.5;n.v=0}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){if(campaign?.mission.here)return campaignTick(p);const gd=hypot(p.x-GOAL.x,p.y-GOAL.y);$('goal').textContent=GOAL.label+' · '+gd.toFixed(0)+' m';if(gd<GOAL.r&&p.z<1){state='done';finish()}}}
// somebody walks a few steps of their own: n.path, places one after the other; n.back is where they look afterwards
// motion-npc-clubs: along the heading (no crabbing round a corner), a little over their own walk's pace, braking into the last place (NPC.walkTo)
function stroll(n,dt){
 const [x,y]=n.path[0],last=n.path.length===1,ox=n.x,oy=n.y;n.clip='stand';
 const left=NPC.walkTo(n,x,y,dt,{pace:NPC.pace(n,1.1),last});n.v=hypot(n.x-ox,n.y-oy)/max(dt,1e-4);
 if(left<(last?.015:.12)){n.path.shift();if(!n.path.length){n.path=null;n.v=0;n.sp=0}}
}
// scene hand-off: with #next=<relative url> fade out and go there, otherwise show this scene's end card
function finish(){const nx=(location.hash.match(/next=([^&]+)/)||[])[1];if(nx){$('fade').style.opacity=1;setTimeout(()=>{location.href=decodeURIComponent(nx)},1700)}else $('end').style.opacity=1}
// where the camera may be: boxes of free air (CAM) less the solid lumps inside them (CAMX), both from scene.js
const inB=(a,x,y,z)=>x>=a[0]&&x<=a[3]&&y>=a[1]&&y<=a[4]&&z>=a[2]&&z<=a[5],inC=(x,y,z)=>CAM.some(a=>inB(a,x,y,z))&&!CAMX.some(a=>inB(a,x,y,z));
// the point it looks from is over his head, moved a little if that is too near a wall; the camera may come all the way in to it, and he fades as it does
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],
  // tested on the line to the lens, which sits a little to his right, as well as straight behind him
  ok=s=>{const x=t[0]-d[0]*s,y=t[1]-d[1]*s,z=t[2]-d[2]*s+.12,o=.32*min(1,s/2);return inC(x,y,z)&&!POSTS.some(a=>inB(a,x,y,z)||inB(a,x+d[1]*o,y-d[0]*o,z))};let dist=3.0;
 if(!ok(0)){near:for(let r=.04;r<.7;r+=.04)for(let i=0;i<24;i++){const x=t[0]+r*cos(i*PI/12),y=t[1]+r*sin(i*PI/12);if(inC(x,y,t[2]+.12)){t[0]=x;t[1]=y;break near}}}
 for(let s=.1;s<=3.01;s+=.1)if(!ok(s)){let a=s-.1,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 return {t,d,dist:max(dist,0)}}
// how solid someone is drawn: they fade out as the camera gets within arm's length
// (the talking camera keeps its distance by itself: there, only somebody right in the lens is left out)
const solid=(k,e)=>T.on?clamp((hypot(k.x-e[0],k.y-e[1])-.3)/.15,0,1):abs(k.z+1-e[2])<1.4?clamp((hypot(k.x-e[0],k.y-e[1])-.38)/.5,0,1):1;
const camera=()=>free||T.on&&T.cam||follow();
function follow(){const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],fov:.95+.07*fovK}}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=1280;cv.height=720}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.004,.008,.02,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view);
 const floorLight=1-.75*sin(PI*clamp((clock-lightsTouched)/2.5,0,1))**2;
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(l.bt?floorLight:1)*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))*(1+(l.bt||0)*((1-BEAT%1)**2-.35))],i*4);LC.set(l.c,i*3)});
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,c.eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC)};
 common(hallPr);gl.uniform1f(hallPr.u.door,DOOR.a);gl.uniform1f(hallPr.u.roll,ENTRY.roll);const CP=new Float32Array(NC*3).fill(-99);chars.forEach((k,i)=>CP.set([k.x,k.y,k.z],i*3));gl.uniform3fv(hallPr.u.chars,CP);gl.uniform1f(hallPr.u.tm,clock);gl.uniform1f(hallPr.u.bt,BEAT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,opaqueN);const fw=norm(sub(c.at,c.eye));
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 const put=k=>{setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1)),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]))},held=[];
 for(const k of [...chars].sort((a,b)=>solid(b,c.eye)-solid(a,c.eye))){const ce=[k.x-c.eye[0],k.y-c.eye[1],k.z+1-c.eye[2]],vis=solid(k,c.eye);if(vis<.03||dot(ce,fw)<-1.5)continue;put(k);isW(k)||gl.uniform4fv(charPr.u.B,pose);
  if(vis>.97&&(k.glass||/glass/.test(k.clip))&&hypot(ce[0],ce[1])<12&&isW(k)&&CROWD[k.model].info.glass)held.push(k);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.uniform1f(charPr.u.sheen,k.sheen||0);
  const body=()=>{if(isW(k)){const r=hypot(k.x-c.eye[0],k.y-c.eye[1]);drawWoman(k,charPr.u,r<3.5?0:r<8?1:2);gl.bindVertexArray(heroVao);gl.bindTexture(gl.TEXTURE_2D,atlasTex)}else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)};
  // faded: lay down the nearest surface first, then blend only that, so no insides show through
  if(vis>.97)body();else{gl.colorMask(false,false,false,false);body();gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);body();gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}}
 // the glasses in their hands, clear, over everything solid
 if(held.length){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const k of held){const M=CROWD[k.model],r=M.part.get(M.info.glass[0])[0];put(k);gl.bindVertexArray(M.vao);gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.uniform4fv(charPr.u.B,M.pose);gl.uniform1f(charPr.u.fem,M.fem);gl.drawElements(gl.TRIANGLES,r[1],gl.UNSIGNED_INT,r[0]*4)}gl.uniform1f(charPr.u.fem,0);gl.depthMask(true);gl.disable(gl.BLEND)}
 // see-through pass: mesh, plastic strips and glass blended over what is behind them, then light beams added on top
 gl.useProgram(hallPr.p);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,opaqueN,hallCount-opaqueN);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);await loadCrowd(tex);decorTex=tex(art(im));
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state],shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.z!==undefined)player.z=o.z;player.z=floorZ(player.x,player.y);if(o.x!==undefined){camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();startCampaign();window.ready=true})();