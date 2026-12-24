'use strict';
// THE SCHOOL'S LOOK, and the other looks that were tried, chosen with look= in the address, e.g. #m=friday&s=courtyard&look=b
//   a  Bully warm        painted warm grade, softer shadows, more fill light, less shine and bloom, flatter surface detail
//   b  Bully + ethereal  a, plus low mist, halos round windows and lamps, a dreamy glow, lifted blacks, softer people
//   c  PS2 storybook     b's light and mist drawn the way a PS2 put it on a television: half the sharpness, a little dither, stronger colour
// look=off turns it off. Two parts:
//   1. the scenes' own shaders are changed as they are compiled (fixed pieces of text, see EDITS), so shadows, fill light, shine, mist and the people are changed where they are lit
//   2. the picture is drawn into a picture of our own instead of the screen, then put on the screen through one more pass (grade, glow, mist, painted simplification)
(()=>{
// a (Bully warm) is the school's look, chosen by the user on 21 Dec 2026; look=off in the address shows the old one, look=b or c the other tests
const id=(location.hash.match(/[#&]look=(a|b|c|off)\b/)||[,'a'])[1];
if(id==='off')return;
// ---------- the knobs ----------
// in the shaders: SH share of shadow filled in, AMB fill light, SP shine, HF fine noise kept, BUMP surface relief kept, YBLM/YS the quad's own bloom and contrast curve,
// HAZE mist (amount, metres to thicken, fall-off with height, brightness of its colour), CHAR the people's light ramp (0 off)
const SHADER={
 a:{SH:.42,AMB:1.32,SP:.45,HF:.3,BUMP:.4,YBLM:.32,YS:.08,HAZE:0,HD:.05,HZF:.35,HAZEG:1.,CHAR:0,CBUMP:1,CTEX:1},
 b:{SH:.48,AMB:1.38,SP:.4,HF:.3,BUMP:.35,YBLM:.42,YS:.04,HAZE:.22,HD:.045,HZF:.28,HAZEG:2.0,CHAR:.7,CBUMP:.35,CTEX:.6},
 c:{SH:.5,AMB:1.4,SP:.35,HF:.2,BUMP:.25,YBLM:.4,YS:.1,HAZE:.32,HD:.08,HZF:.3,HAZEG:1.5,CHAR:.55,CBUMP:.2,CTEX:.5}}[id];
// in the last pass: paint (edge-keeping flattening, 0..1), glow (amount, threshold), orton (soft dreamy diffusion), lift (colour the blacks rise to), gain (white balance),
// lo/hi split tone, sat, con (contrast, 1 = as is), vign, half (draw from the half-size picture: 0 or 1), dith (colour steps, 0 off)
const POST={
 a:{paint:.8,glow:.2,thr:.9,orton:0,lift:[.022,.016,.012],gain:[1.05,1.0,.93],lo:[1.05,.98,.92],hi:[1.03,1.0,.94],sat:1.28,con:.98,vign:.12,half:0,dith:0},
 b:{paint:.65,glow:.5,thr:.86,orton:.28,lift:[.035,.03,.045],gain:[1.04,1.0,.95],lo:[.96,.97,1.07],hi:[1.06,1.0,.9],sat:1.2,con:.88,vign:.22,half:0,dith:0},
 c:{paint:.35,glow:.32,thr:.88,orton:.15,lift:[.04,.03,.035],gain:[1.05,1.0,.93],lo:[1.0,.96,.98],hi:[1.05,1.0,.92],sat:1.3,con:.97,vign:.18,half:1,dith:48}}[id];
// for tuning from a test page: window.LOOK_SET={shader:{...},post:{...}} set before the page's scripts run
// Look a by the hour (23 Dec 2026 polish, docs/polish/audit-art-onfoot.md "Bully + ethereal"): one set of knobs was used all day, so daylight came out flat and milky.
// Now a has three rows, and the picture eases between them over about two seconds as he goes through a door or the hour turns:
//   night  out of doors after dark and at dusk: the Keep Up start, warm lamps, a soft mist and halos, people on the soft light ramp (close to b)
//   day    out of doors by day: real shadows, less fill, a thin warm depth haze, no milkiness
//   inside the rooms (classroom, North Hall, Room 207, the wing, the office), as approved on 21 Dec, with a breath of mist
// b and c stay one fixed row each. The shader knobs live in a uniform block (LKU) shared by every program, so they change without compiling anything again.
const ROWS=id!=='a'?null:{
 night:{shader:{SH:.42,AMB:1.30,SP:.45,HF:.3,BUMP:.4,YBLM:.36,YS:.06,HAZE:.16,HD:.045,HZF:.30,HAZEG:1.8,CHAR:.5,CBUMP:.5,CTEX:.75},
  post:{paint:.75,glow:.42,thr:.84,orton:.18,lift:[.03,.024,.03],gain:[1.04,1.0,.94],lo:[.98,.97,1.04],hi:[1.05,1.0,.91],sat:1.22,con:.94,vign:.18}},
 day:{shader:{SH:.18,AMB:1.08,SP:.40,HF:.3,BUMP:.45,YBLM:.30,YS:.10,HAZE:.06,HD:.02,HZF:.30,HAZEG:1.0,CHAR:.4,CBUMP:.6,CTEX:.8},
  post:{paint:.75,glow:.26,thr:.82,orton:.06,lift:[.026,.02,.012],gain:[1.05,1.0,.93],lo:[1.03,.99,.94],hi:[1.03,1.0,.95],sat:1.2,con:1.0,vign:.12}},
 inside:{shader:{...SHADER,SH:.38,AMB:1.26,HAZE:.04,HD:.06,HZF:.35,HAZEG:1.3},post:{...POST,glow:.24,thr:.88,orton:.04}}};
if(window.LOOK_SET){Object.assign(SHADER,LOOK_SET.shader||{});Object.assign(POST,LOOK_SET.post||{});if(ROWS)for(const r of Object.values(ROWS)){Object.assign(r.shader,LOOK_SET.shader||{});Object.assign(r.post,LOOK_SET.post||{})}}
const KEYS=['SH','AMB','SP','HF','BUMP','YBLM','YS','HAZE','HD','HZF','HAZEG','CHAR','CBUMP','CTEX'],LKB=9;
const DEFS='\nlayout(std140) uniform LKU{vec4 LKv[4];};\n'+KEYS.map((k,i)=>'#define LK_'+k+' LKv['+(i>>2)+'].'+'xyzw'[i&3]).join('\n')+`
vec3 LK_in(vec3 c,vec3 w,vec3 e,vec3 fc){if(LK_HAZE<=0.)return c;float d=length(w-e),h=exp(-max(w.z-e.z+1.2,0.)*LK_HZF),k=LK_HAZE*(1.-exp(-d*LK_HD))*mix(.4,1.,h);
 return mix(c,fc*LK_HAZEG+vec3(.012,.010,.012)*LK_HAZEG,k);}
// the people: light measured in stops against their own colour, pulled together and eased towards soft steps, a little warmer in the shade
vec3 LK_char(vec3 c,vec3 b){if(LK_CHAR<=0.)return c;float lb=dot(b,vec3(.3,.59,.11))+1e-4,L=max(dot(c,vec3(.3,.59,.11))/lb,1e-4),l=log2(L);
 float x=l*1.25+.5,r=(floor(x)+smoothstep(.3,.7,fract(x))-.5)/1.25;float n=mix(l,r,LK_CHAR*.8);n=mix(n,-.6+(n+.6)*.7,LK_CHAR);
 vec3 o=c*exp2(n-l);return o*mix(vec3(1.07,.99,.93),vec3(1.),smoothstep(-2.5,-.3,n)*(1.-.0*LK_CHAR));}
`;
// [where, find, replace]; where: 'all', 'char' (the people's programs only) or 'world' (everything but the people)
const EDITS=[
 // the classrooms, the wing, North Hall, Room 207: the last step before the screen gets mist; the quad's air() too
 ['all',/vec3 grade\(vec3 c,vec3 w,vec3 eye\)\{/,'vec3 grade0(vec3 c,vec3 w,vec3 eye);vec3 grade(vec3 c,vec3 w,vec3 eye){return grade0(LK_in(c,w,eye,LKFOG),w,eye);}vec3 grade0(vec3 c,vec3 w,vec3 eye){'],
 ['all',/vec3 air\(vec3 c,vec3 w\)\{/,'vec3 air0(vec3 c,vec3 w);vec3 air(vec3 c,vec3 w){return air0(LK_in(c,w,eye,FOGC+FOGG*.3+vec3(.004,.006,.012)),w);}vec3 air0(vec3 c,vec3 w){'],
 // fill light
 ['all',/vec3 ambient\(vec3 N\)\{return mix\(AMB0,AMB1,N\.z\*\.5\+\.5\);\}/,'vec3 ambient(vec3 N){return mix(AMB0,AMB1,N.z*.5+.5)*LK_AMB;}'],
 ['all',/vec3 amb\(vec3 w,vec3 N\)\{/,'vec3 amb0(vec3 w,vec3 N);vec3 amb(vec3 w,vec3 N){return amb0(w,N)*LK_AMB;}vec3 amb0(vec3 w,vec3 N){'],
 ['all',/vec3\(\.17,\.15,\.15\)/g,'(vec3(.17,.15,.15)*LK_AMB)'],['all',/vec3\(\.15,\.14,\.165\)/g,'(vec3(.15,.14,.165)*LK_AMB)'],['all',/vec3\(\.16,\.15,\.18\)\*amb/g,'(vec3(.16,.15,.18)*LK_AMB)*amb'],
 // shadows: part of the light a shadow takes away is given back
 ['all',/float mo=moonlit\(w,G\);/,'float mo=moonlit(w,G);mo=mix(mo,max(dot(G,MOON),0.),LK_SH);'],
 ['char',/mo=moonlit\(w,N\);/,'mo=moonlit(w,N);mo=mix(mo,max(dot(N,MOON),0.),LK_SH);'],
 ['all',/return 1\.-\.85\*s\/t;\}/,'return 1.-.85*(1.-LK_SH)*s/t;}'],
 ['all',/if\(sn>\.002\)sn\*=shade\(w\)\*pshade\(w\);/,'if(sn>.002)sn*=mix(shade(w)*pshade(w),1.,LK_SH);'],
 ['all',/if\(sn>\.002\)sn\*=pshade\(w\);/,'if(sn>.002)sn*=mix(pshade(w),1.,LK_SH);'],
 ['all',/if\(su>\.002\)su\*=shade\(w\);/,'if(su>.002)su*=mix(shade(w),1.,LK_SH);'],
 // shine
 ['all',/sp\*gloss/g,'sp*gloss*LK_SP'],['world',/\*shade\+sp\+emit\+MOONC\*pow/,'*shade+sp*LK_SP+emit+LK_SP*MOONC*pow'],['world',/col\+=sp;/,'col+=sp*LK_SP;'],
 // fine surface detail
 ['all',/float fbm\(vec2 p\)\{return \.5\*vn\(p\)\+\.25\*vn\((p\*2\.1[^)]*)\)\+\.125\*vn\((p\*4\.3[^)]*)\)\+\.0625\*vn\(p\*8\.7\);\}/,'float fbm(vec2 p){return .5*vn(p)+.25*vn($1)+.125*mix(.5,vn($2),LK_HF)+.0625*mix(.5,vn(p*8.7),LK_HF);}'],
 ['all',/\(dFdx\(b\)\*r1\+dFdy\(b\)\*r2\)/,'(dFdx(b)*r1+dFdy(b)*r2)*LK_BUMP'],
 // the quad's own bloom and contrast curve
 ['all',/texture\(blm,q\)\.rgb\*\.55/,'texture(blm,q).rgb*LK_YBLM'],['all',/c=mix\(c,c\*c\*\(3\.-2\.\*c\),\.28\)/,'c=mix(c,c*c*(3.-2.*c),LK_YS)'],
 // the people: less fine relief in the cloth, flatter cloth and skin detail, and the light ramp
 ['char',/\.0034\*smoothstep\(\.012,\.002,far\)/,'.0034*LK_CBUMP*smoothstep(.012,.002,far)'],
 ['char',/f=pow\(f,1\.25\);/,'f=mix(1.,pow(f,1.25),LK_CTEX);'],
 ['char',/frag=vec4\(grade\(col,/,'frag=vec4(grade(LK_char(col,base),'],['char',/frag=vec4\(air\(col,/,'frag=vec4(air(LK_char(col,base),'],
];
const stats=new Map();
function edit(src){
 if(!/\bout vec4 \w+/.test(src)||/gl_Position/.test(src))return src;           // fragment shaders only
 const isChar=/uniform float fem,blink/.test(src);let s=src,n=0;
 for(const [where,find,rep] of EDITS){if(where==='char'&&!isChar||where==='world'&&isChar)continue;const t=s.replace(find,rep);if(t!==s){n++;s=t}}
 if(!n)return src;
 const fog=/uniform vec4[^;]*\bfogC\b/.test(s)?'fogC.rgb':'vec3(.035,.03,.04)';
 const i=s.indexOf('\n',s.indexOf('precision'));s=s.slice(0,i)+DEFS+'#define LKFOG '+fog+'\n'+s.slice(i);
 stats.set(n,(stats.get(n)||0)+1);return s}
const P=WebGL2RenderingContext.prototype,src0=P.shaderSource,link0=P.linkProgram;
P.shaderSource=function(sh,src){return src0.call(this,sh,edit(src))};
// every program that took the edits reads its knobs from binding point LKB
P.linkProgram=function(p){link0.call(this,p);if(!ubo)knobs(this);const i=this.getUniformBlockIndex(p,'LKU');if(i!==this.INVALID_INDEX&&i!==4294967295)this.uniformBlockBinding(p,i,LKB)};
// the knobs now (K), where they are going (row), and the blend; ubo holds K for the shaders
const K={shader:{...SHADER},post:JSON.parse(JSON.stringify(POST))};let ubo=null,lastT=0,row=null,lastU='';
// which row the picture should be in: the scene that has him (shell.js's active), and for the quad its hour (its NOW, given out by adapt2.py)
function want(){if(!ROWS)return null;let a=null;try{a=typeof active!=='undefined'?active:null}catch(e){}if(!a&&window.LOOK_ROW)return ROWS[typeof LOOK_ROW==='function'?LOOK_ROW():LOOK_ROW]||ROWS.inside;if(!a||a.name!=='yard')return ROWS.inside;   // other pages: window.LOOK_ROW='night'|'day'|'inside' (or a function giving one)
 const N=a.scene&&a.scene.NOW;return N&&N.day?ROWS.day:ROWS.night}
function ease(){const t=performance.now(),dt=lastT?Math.min(.25,(t-lastT)/1000):1e3;lastT=t;const r=want();if(r){const k=r===row?1-Math.exp(-dt/.6):1-Math.exp(-dt/.6);row=r;
  for(const n of KEYS)K.shader[n]+=(r.shader[n]-K.shader[n])*k;for(const n in r.post){const v=r.post[n];if(Array.isArray(v))K.post[n]=K.post[n].map((x,i)=>x+(v[i]-x)*k);else K.post[n]+=(v-K.post[n])*k}}
 Object.assign(POST,K.post);if(!ubo)return;const d=new Float32Array(16);KEYS.forEach((n,i)=>d[i]=K.shader[n]);const u=Array.from(d,v=>v.toFixed(4)).join();if(u===lastU)return;lastU=u;
 const was=gl.getParameter(gl.UNIFORM_BUFFER_BINDING);gl.bindBuffer(gl.UNIFORM_BUFFER,ubo);gl.bufferSubData(gl.UNIFORM_BUFFER,0,d);gl.bindBuffer(gl.UNIFORM_BUFFER,was)}
// the first picture comes up already in its row, not easing into it
function snap(){const r=want();if(r){K.shader={...r.shader};K.post=JSON.parse(JSON.stringify(r.post))}lastT=0;lastU=''}

// ---------- the last pass ----------
let gl,cv,ok=false,W=0,H=0,ms,msC,msD,T0,F0,levels=[],haze=[],progs={},vao,half=null,fmt;
const VS=`#version 300 es
layout(location=0) in vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const HEAD=`#version 300 es
precision highp float;in vec2 q;out vec4 o;`;
const FS={
 // first step down: keep only what is bright (soft knee), 4 bilinear taps
 pre:HEAD+`uniform sampler2D s;uniform vec2 px;uniform float thr;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(s,q+d*px).rgb;}c*=.25;
 float l=max(c.r,max(c.g,c.b)),s=(l-min(c.r,min(c.g,c.b)))/max(l,1e-3);c*=smoothstep(thr,thr+.12,l)*(.35+.65*smoothstep(.1,.5,s));o=vec4(c,1.);}   // warm, coloured light (lamps, windows) glows more than a pale sky`,
 down:HEAD+`uniform sampler2D s;uniform vec2 px;uniform float thr;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(s,q+d*px).rgb;}o=vec4(c*.25,1.);}`,
 up:HEAD+`uniform sampler2D s;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture(s,q+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(c/16.,1.);}`,
 fin:HEAD+`uniform sampler2D s,g,hz,hf;uniform vec2 px;uniform float paint,glow,orton,sat,con,vign,hlf,dith;uniform vec3 lift,gain,lo,hi;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// symmetric nearest neighbour: of each pair of opposite neighbours, the one nearer the middle's colour; flattens fine texture, keeps edges
vec3 snn(vec2 u){vec3 m=texture(s,u).rgb,a=m;float n=1.;for(int y=-2;y<=0;y++)for(int x=-2;x<=2;x++){if(y==0&&x>=0)break;vec2 d=vec2(x,y)*px*1.4;vec3 p=texture(s,u+d).rgb,r=texture(s,u-d).rgb;vec3 e=p-m,f2=r-m;a+=dot(e,e)<dot(f2,f2)?p:r;n+=1.;}return a/n;}
void main(){vec3 c=texture(s,q).rgb;
 if(hlf>.5){vec3 b=texture(hf,q).rgb,b2=(texture(hf,q+vec2(px.x*2.,0.)).rgb+texture(hf,q-vec2(px.x*2.,0.)).rgb+texture(hf,q+vec2(0.,px.y*2.)).rgb+texture(hf,q-vec2(0.,px.y*2.)).rgb)*.25;c=b+(b-b2)*.35;}
 else if(paint>0.)c=mix(c,snn(q),paint);
 vec3 G=texture(g,q).rgb,Z=texture(hz,q).rgb;
 c+=G*glow*vec3(1.,.9,.75);
 c=mix(c,1.-(1.-c)*(1.-Z*.9),orton);                   // the dreamy diffusion: a soft copy screened over it
 float sky=smoothstep(.02,.12,c.b-max(c.r,c.g)*.92)*.8;                 // blue things (the sky, blue paint) keep their blue
 c=lift+c*(1.-lift);c*=mix(gain,vec3(1.),sky);
 float l=lum(c);c*=mix(mix(lo,hi,smoothstep(.05,.75,l)),vec3(1.),sky);
 l=lum(c);c=mix(vec3(l),c,sat);
 c=(c-.45)*con+.45;
 float m=max(c.r,max(c.g,c.b));if(m>.8)c*=(.8+.2*(1.-exp(-(m-.8)*5.)))/m;   // highlights roll off instead of clipping hard (on the brightest channel, so the hue stays)
 vec2 v=(q-.5)*vec2(1.2,1.);c*=1.-vign*dot(v,v)*2.;
 if(dith>0.){ivec2 p=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);c=floor(c*dith+(float(m[p.y*4+p.x])+.5)/16.)/dith;}   // ordered dither, as 16-bit colour was
 o=vec4(clamp(c,0.,1.),1.);}`};
function program(fs){const p=gl.createProgram();for(const [t,x] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(t);src0.call(gl,s,x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('look: '+gl.getShaderInfoLog(s));gl.attachShader(p,s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('look: '+gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return {p,u}}
const B=P.bindFramebuffer;
function target(w,h,f=fmt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const fb=gl.createFramebuffer();B.call(gl,gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f:fb,w,h}}
function free(){for(const o of [ms,F0])o&&gl.deleteFramebuffer(o);for(const o of [msC,msD])o&&gl.deleteRenderbuffer(o);T0&&gl.deleteTexture(T0);for(const l of [...levels,...haze])gl.deleteTexture(l.t),gl.deleteFramebuffer(l.f);levels=[];haze=[]}
function alloc(w,h){const tb=gl.getParameter(gl.TEXTURE_BINDING_2D),rb=gl.getParameter(gl.RENDERBUFFER_BINDING);free();W=w;H=h;
 ms=gl.createFramebuffer();B.call(gl,gl.FRAMEBUFFER,ms);msC=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,msC);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,msC);
 msD=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,msD);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,msD);
 const r=target(w,h,gl.RGBA8);T0=r.t;F0=r.f;
 let x=w,y=h;for(let i=0;i<6;i++){x=Math.max(1,x>>1);y=Math.max(1,y>>1);levels.push(target(x,y))}
 x=w>>1;y=h>>1;half=target(x,y,gl.RGBA8);haze.push(half);for(let i=0;i<3;i++){x=Math.max(1,x>>1);y=Math.max(1,y>>1);haze.push(target(x,y))}
 gl.bindTexture(gl.TEXTURE_2D,tb);gl.bindRenderbuffer(gl.RENDERBUFFER,rb)}
// made on the first link if the page never calls LOOK.init (the clubs only take the shader edits), from the prototype so no scene counts it as its own
function knobs(g){gl=gl||g;ubo=P.createBuffer.call(gl);gl.bindBuffer(gl.UNIFORM_BUFFER,ubo);gl.bufferData(gl.UNIFORM_BUFFER,64,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,LKB,ubo);gl.bindBuffer(gl.UNIFORM_BUFFER,null);lastU='';ease()}
function init(G,canvas){gl=G;cv=canvas;fmt=gl.getExtension('EXT_color_buffer_float')?gl.RGBA16F:gl.RGBA8;
 for(const k in FS)progs[k]=program(FS[k]);vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
 // the screen, as the scenes ask for it, is our picture
 gl.bindFramebuffer=function(t,fb){if(fb===null&&ok){if(cv.width!==W||cv.height!==H){alloc(cv.width,cv.height);B.call(gl,gl.FRAMEBUFFER,ms)}fb=ms}return B.call(gl,t,fb)};
 // reading the picture back reads the finished (resolved) copy
 const RP=P.readPixels;gl.readPixels=function(...a){if(!ok||gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)!==ms)return RP.apply(gl,a);const d=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),sc=gl.isEnabled(gl.SCISSOR_TEST);gl.disable(gl.SCISSOR_TEST);
  B.call(gl,gl.DRAW_FRAMEBUFFER,F0);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);B.call(gl,gl.READ_FRAMEBUFFER,F0);const r=RP.apply(gl,a);B.call(gl,gl.READ_FRAMEBUFFER,ms);B.call(gl,gl.DRAW_FRAMEBUFFER,d);if(sc)gl.enable(gl.SCISSOR_TEST);return r};
 ok=true;B.call(gl,gl.FRAMEBUFFER,null)}
function pass(pr,dst,set){gl.useProgram(pr.p);B.call(gl,gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);set(pr.u);gl.drawArrays(gl.TRIANGLES,0,3)}
const tex=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
// perf-joins (23 Dec): the state end() puts back is kept in a copy (SH) by thin wrappers on the context, not read back each frame.
// About 20 getParameter/isEnabled calls a frame made the page wait for the graphics process: Chrome 15-29 ms a frame in end(), now 0.1 ms.
// The copy is read for real once, and again after anything that could change state behind the wrappers' backs (a delete of
// something bound, a lost context). LOOK.audit() compares it with the real state (for checks; nothing calls it in play).
const CAPS=()=>[gl.BLEND,gl.DEPTH_TEST,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST];let SH=null,wrapped=null;
function readAll(){const g=gl,at=g.getParameter(g.ACTIVE_TEXTURE),tex={};for(let i=0;i<4;i++){P.activeTexture.call(g,g.TEXTURE0+i);tex[i]=g.getParameter(g.TEXTURE_BINDING_2D)}P.activeTexture.call(g,at);   // (past the wrappers: reading changes nothing)
 const on={};for(const k of CAPS())on[k]=g.isEnabled(k);
 return {p:g.getParameter(g.CURRENT_PROGRAM),v:g.getParameter(g.VERTEX_ARRAY_BINDING),at,vp:Array.from(g.getParameter(g.VIEWPORT)),on,tex,
  bs:g.getParameter(g.BLEND_SRC_RGB),bd:g.getParameter(g.BLEND_DST_RGB),bsa:g.getParameter(g.BLEND_SRC_ALPHA),bda:g.getParameter(g.BLEND_DST_ALPHA),dm:g.getParameter(g.DEPTH_WRITEMASK),cm:Array.from(g.getParameter(g.COLOR_WRITEMASK))}}
function shadow(){
 if(wrapped!==gl){wrapped=gl;const g=gl,w=(n,f)=>{const o=g[n];g[n]=function(...a){const r=o.apply(g,a);if(SH)f(...a);return r}};
  w('useProgram',p=>SH.p=p);w('bindVertexArray',v=>SH.v=v);w('activeTexture',u=>SH.at=u);
  w('bindTexture',(t,x)=>{if(t===g.TEXTURE_2D){const i=SH.at-g.TEXTURE0;if(i>=0&&i<4)SH.tex[i]=x}});
  w('viewport',(x,y,a,b)=>SH.vp=[x|0,y|0,a|0,b|0]);w('enable',k=>{if(k in SH.on)SH.on[k]=true});w('disable',k=>{if(k in SH.on)SH.on[k]=false});
  w('blendFunc',(a,b)=>{SH.bs=SH.bsa=a;SH.bd=SH.bda=b});w('blendFuncSeparate',(a,b,c,d)=>{SH.bs=a;SH.bd=b;SH.bsa=c;SH.bda=d});
  w('depthMask',f=>SH.dm=!!f);w('colorMask',(r,gg,b,a)=>SH.cm=[!!r,!!gg,!!b,!!a]);
  // anything deleted while bound changes a binding behind the copy's back: read it all again at the next end()
  for(const n of ['deleteTexture','deleteVertexArray','deleteProgram'])w(n,()=>SH=null);
  if(cv)for(const e of ['webglcontextlost','webglcontextrestored'])cv.addEventListener(e,()=>SH=null)}
 return SH||(SH=readAll())}
function end(){ease();if(!ok||!W)return;const s=shadow(),S={p:s.p,v:s.v,at:s.at,vp:s.vp.slice(),e:CAPS().map(k=>[k,s.on[k]]),bs:s.bs,bd:s.bd,bsa:s.bsa,bda:s.bda,dm:s.dm,cm:s.cm.slice()};
 const t0=s.tex[0],t1=s.tex[1],t2=s.tex[2],t3=s.tex[3];
 for(const k of [gl.BLEND,gl.DEPTH_TEST,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST])gl.disable(k);gl.depthMask(false);gl.colorMask(true,true,true,true);
 B.call(gl,gl.READ_FRAMEBUFFER,ms);B.call(gl,gl.DRAW_FRAMEBUFFER,F0);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindVertexArray(vao);
 // glow: bright parts, down six times, then back up adding each level to the one above it
 let src={t:T0,w:W,h:H};levels.forEach((d,i)=>{pass(i?progs.down:progs.pre,d,u=>{tex(0,src.t);gl.uniform1i(u.s,0);gl.uniform2f(u.px,.5/src.w,.5/src.h);if(u.thr)gl.uniform1f(u.thr,POST.thr)});src=d});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=levels.length-1;i>0;i--){const s=levels[i];pass(progs.up,levels[i-1],u=>{tex(0,s.t);gl.uniform1i(u.s,0);gl.uniform2f(u.px,1/s.w,1/s.h)})}gl.disable(gl.BLEND);
 // the whole picture, soft (the dreamy diffusion), and the half-size picture
 src={t:T0,w:W,h:H};haze.forEach(d=>{pass(progs.down,d,u=>{tex(0,src.t);gl.uniform1i(u.s,0);gl.uniform2f(u.px,.5/src.w,.5/src.h)});src=d});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);for(let i=haze.length-1;i>1;i--){const s=haze[i];pass(progs.up,haze[i-1],u=>{tex(0,s.t);gl.uniform1i(u.s,0);gl.uniform2f(u.px,1/s.w,1/s.h)})}gl.disable(gl.BLEND);
 pass(progs.fin,null,u=>{tex(0,T0);tex(1,levels[0].t);tex(2,haze[1].t);tex(3,half.t);gl.uniform1i(u.s,0);gl.uniform1i(u.g,1);gl.uniform1i(u.hz,2);gl.uniform1i(u.hf,3);gl.uniform2f(u.px,1/W,1/H);
  for(const k of ['paint','glow','orton','sat','con','vign','dith'])gl.uniform1f(u[k],POST[k]);gl.uniform1f(u.hlf,POST.half);for(const k of ['lift','gain','lo','hi'])gl.uniform3fv(u[k],POST[k])});
 // as it was
 B.call(gl,gl.FRAMEBUFFER,ms);gl.useProgram(S.p);gl.bindVertexArray(S.v);
 for(const [i,t] of [[0,t0],[1,t1],[2,t2],[3,t3]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}gl.activeTexture(S.at);gl.viewport(...S.vp);
 for(const [k,on] of S.e)on?gl.enable(k):gl.disable(k);gl.blendFuncSeparate(S.bs,S.bd,S.bsa,S.bda);gl.depthMask(S.dm);gl.colorMask(...S.cm)}
window.LOOK={id,init(G,canvas){gl=G;if(!ubo)knobs(G);try{init(G,canvas)}catch(x){console.error(x);ok=false}},end,stats,SHADER,POST,K,ROWS,snap,
 // for checks only: where the kept copy of the state differs from the real state ([] when they agree)
 audit(){if(!SH)return [];const r=readAll(),bad=[],same=(x,y)=>Array.isArray(x)?x.length===y.length&&x.every((v,i)=>v===y[i]):x===y;
  for(const k in r){if(k==='on'||k==='tex'){for(const j in r[k])if(r[k][j]!==SH[k][j])bad.push(k+':'+j)}else if(!same(r[k],SH[k]))bad.push(k)}return bad},
 // for timing only: the last pass off (the shader changes stay)
 enable(on){if(!progs.fin)return;ok=!!on;if(!ok)B.call(gl,gl.FRAMEBUFFER,null)}}})();
