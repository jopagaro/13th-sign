// The finish of the race picture: the scene is drawn into its own buffer, then the road and the roadside are blurred by how far they moved
// while the shutter was open, bright lamps bloom, and the picture gets a light film finish. The player's vehicle and everyone driving the
// same way stay sharp. #post=off draws straight to the screen, as before.
const POST=(()=>{
 // road-props (24 Dec): shutter 1/60 -> 1/120 and the longest smear .075 -> .04 of the picture: the road went to mush at speed (Taurus's dirt drive)
 const off=/[#&]post=off\b/.test(location.hash),SHUTTER=1/120,none={begin(){},end(){}};
 // ground contact: R metres of reach, strength by night and by day (the day roads also have sun shadows), out to far metres; #ao=off turns it off, ROUTE.ao overrides
 const AO=/[#&]ao=off\b/.test(location.hash)||typeof ROUTE==='object'&&ROUTE.ao===false?null:Object.assign({R:1.3,night:1.,day:.7,far:80},typeof ROUTE==='object'&&ROUTE.ao||{});
 if(off)return none;
 let W=0,H=0,ms,col,dep,msF,F0,mask,maskF,bl=[],ao=[],last=null,ok=true,sk=null;
 const tex=(w,h,i,f,t,filter)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,filter);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);return x};
 const target=(...t)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach(([a,x])=>gl.framebufferTexture2D(gl.FRAMEBUFFER,a,gl.TEXTURE_2D,x,0));return f};
 const rgba=(w,h)=>tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);
 function size(w,h){
  for(const x of [col,dep,mask,...bl.map(b=>b.x)])if(x)gl.deleteTexture(x);for(const f of [msF,F0,maskF,...bl.map(b=>b.f)])if(f)gl.deleteFramebuffer(f);if(ms)ms.forEach(r=>gl.deleteRenderbuffer(r));
  W=w;H=h;const n=min(4,gl.getParameter(gl.MAX_SAMPLES));
  msF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,msF);
  ms=[[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].map(([f,a])=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r);return r});
  ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  col=rgba(w,h);dep=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);F0=target([gl.COLOR_ATTACHMENT0,col],[gl.DEPTH_ATTACHMENT,dep]);
  mask=rgba(w,h);maskF=target([gl.COLOR_ATTACHMENT0,mask]);
  bl=[4,4,12,12].map(d=>{const x=rgba(max(1,w/d|0),max(1,h/d|0));return{x,f:target([gl.COLOR_ATTACHMENT0,x]),w:max(1,w/d|0),h:max(1,h/d|0)}});
  if(sk){gl.deleteTexture(sk.x);gl.deleteFramebuffer(sk.f)}{const sw=max(1,w/4|0),sh=max(1,h/4|0),x=rgba(sw,sh);sk={x,f:target([gl.COLOR_ATTACHMENT0,x]),w:sw,h:sh}}   // cars-shade: the lamps' streak
  for(const a of ao)if(a){gl.deleteTexture(a.x);gl.deleteFramebuffer(a.f)}
  ao=[0,1].map(()=>{const aw=max(1,w/2|0),ah=max(1,h/2|0),x=rgba(aw,ah);return{x,f:target([gl.COLOR_ATTACHMENT0,x]),w:aw,h:ah}});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);last=null
 }
 const V=`out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}`;
 // how far each point of the still world moved across the picture while the shutter was open (rg), and what is a vehicle (b)
 const move=program(V,`in vec2 q;uniform sampler2D dep;uniform vec3 eye,fwd,rgt,upv;uniform vec2 foc;uniform float near,k;uniform mat4 was,box[8];uniform vec4 dim[8];uniform int n;out vec4 frag;
void main(){
 float z=2.*near/max(1.00002-(texture(dep,q).r*2.-1.),1e-6);vec2 p=q*2.-1.;
 vec3 w=eye+min(z,1500.)*(fwd+rgt*p.x*foc.x+upv*p.y*foc.y);float m=0.;
 for(int i=0;i<n;i++){vec3 d=w-box[i][3].xyz,l=vec3(dot(d,box[i][0].xyz),dot(d,box[i][1].xyz),dot(d,box[i][2].xyz));
  if(abs(l.x)<dim[i].x&&abs(l.y)<dim[i].y&&l.z>.05&&l.z<dim[i].z)m=1.;}
 vec4 c=was*vec4(w,1.);vec2 v=c.w>.05?(q-(c.xy/c.w*.5+.5))*k:vec2(0.);float a=length(v*vec2(1.7778,1.));
 v*=min(1.,.04/max(a,1e-5))*(1.-m);frag=vec4(v*6.+.5,m,1.);}`);
 const bright=program(V,`in vec2 q;uniform sampler2D src;uniform vec2 px;out vec4 frag;
void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=texture(src,q+px*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.80,1.05,l);}frag=vec4(c*.25,1.);}`);
 const soft=program(V,`in vec2 q;uniform sampler2D src;uniform vec2 px;out vec4 frag;
void main(){vec3 c=texture(src,q).rgb*.227;c+=(texture(src,q+px*1.385).rgb+texture(src,q-px*1.385).rgb)*.316;c+=(texture(src,q+px*3.231).rgb+texture(src,q-px*3.231).rgb)*.0703;frag=vec4(c,1.);}`);
 // cars-shade (polish, 23 Dec): by night a head lamp seen through a lens leaves a thin horizontal streak, as on film. Only the brightest of the
 // bloom picture (lamps, not lit shirts) is drawn out sideways, at a quarter size: 25 taps, a few tenths of a millisecond.
 const streak=program(V,`in vec2 q;uniform sampler2D src;uniform vec2 px;out vec4 frag;
void main(){vec3 c=vec3(0.);for(int i=-12;i<=12;i++){vec3 s=texture(src,q+vec2(px.x*float(i)*4.,0.)).rgb;float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.3,.8,l)*exp(-abs(float(i))*.27);}frag=vec4(c*.1,1.);}`);
 // Ground contact (render polish, 23 Dec): ambient occlusion from the depth buffer, at half size, within about 70 m. Trunks, rails, posts, kerbs, ferns and
// people get a soft darkening where they meet the ground and each other, so they stand on it instead of floating; the night roads had none at all.
// 12 samples in the hemisphere over the surface (radius R metres), a 4x4 rotation pattern, then a blur that keeps depth edges; lamps and lit windows are spared.
const DEPTH=`uniform sampler2D dep;uniform vec2 foc;uniform float near;
float Z(vec2 u){return 2.*near/max(1.00002-(texture(dep,u).r*2.-1.),1e-6);}
vec3 P(vec2 u){float z=Z(u);return vec3((u*2.-1.)*foc*z,z);}`;
const occl=program(V,`in vec2 q;${DEPTH}uniform vec2 px;uniform float R,amt,far;out vec4 frag;
void main(){
 vec3 c=P(q);if(c.z>far){frag=vec4(1.,1.,1.,1.);return;}
 vec3 l=P(q-vec2(px.x,0.)*2.),r=P(q+vec2(px.x,0.)*2.),d=P(q-vec2(0.,px.y)*2.),t=P(q+vec2(0.,px.y)*2.);
 vec3 dx=abs(r.z-c.z)<abs(c.z-l.z)?r-c:c-l,dy=abs(t.z-c.z)<abs(c.z-d.z)?t-c:c-d,n=normalize(cross(dx,dy));if(dot(n,c)>0.)n=-n;
 ivec2 g=ivec2(gl_FragCoord.xy)&3;float rot=float(g.x*4+g.y)*.3927+float(g.y&1)*.19,o=0.,rr=min(R,c.z*.35);
 // normal-oriented: a sample counts only where the surface seen there rises above this point's own plane, so flat ground never darkens itself
 float bias=.03+.003*c.z;
 for(int i=0;i<8;i++){
  float f=(float(i)+.5)/8.,a=float(i)*2.39996+rot,zc=1.-2.*f,sr=sqrt(1.-zc*zc);vec3 s=vec3(cos(a)*sr,sin(a)*sr,zc);s*=sign(dot(s,n));
  vec3 p=c+s*rr*mix(.2,1.,f*f);vec2 u=p.xy/(p.z*foc)*.5+.5;
  if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 v=P(u)-c;float L=length(v);
  o+=clamp((dot(v,n)-bias)/max(L,1e-3),0.,1.)*(1.-smoothstep(rr,rr*2.,L));}
 float k=1.-smoothstep(far*.55,far,c.z),zf=clamp(c.z/far,0.,1.)*255.;
 frag=vec4(1.-min(.8,o/8.*amt*1.6)*k,floor(zf)/255.,fract(zf),1.);}`);   // g,b: the distance, for the blur
const occlBlur=program(V,`in vec2 q;uniform sampler2D src;uniform vec2 px;uniform float far;out vec4 frag;
void main(){vec4 m=texture(src,q);float z0=m.g+m.b/255.,s=0.,n=0.;
 for(int i=-2;i<=2;i++){vec4 a=texture(src,q+px*float(i));float w=exp(-abs(a.g+a.b/255.-z0)*far/(.04*z0*far+.08))*(1.-abs(float(i))*.15);s+=a.r*w;n+=w;}
 frag=vec4(s/max(n,1e-4),m.g,m.b,1.);}`);
const last2=program(V,`in vec2 q;uniform sampler2D src,mov,b0,b1,occ,sk;uniform float time,blur,edge,day,occOn;out vec4 frag;
float rnd(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// r-feel (racekit/feel.js sets fe0: edge blur, lens dirt, spray on the lens, time; fe1: heat shimmer at x,y, radius, strength). All zero: as before
uniform vec4 fe0,fe1;
float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 feDrop(vec2 q){if(fe0.z<.01)return vec3(0.);   // drops on the lens: one to a cell, each with its own size and life, sliding down; seen through, the picture turns over
 vec2 g=q*vec2(16.,9.),c=floor(g),f=fract(g)-.5;float r=fh(c),life=fract(fe0.w*.13+r*7.),on=step(r,fe0.z*.85)*smoothstep(0.,.06,life)*(1.-smoothstep(.6,1.,life));
 vec2 o=vec2(fh(c+3.1),fh(c+7.7))*.5-.25;o.y+=.5-life*.45*fh(c+1.3)-.25;float rad=mix(.09,.26,fh(c+9.2)),L=length(f-o)/rad;
 if(L>1.||on<=0.)return vec3(0.);return vec3(-(f-o)/vec2(16.,9.)*2.2*(1.-L*L)*on,on*smoothstep(.55,1.,L));}
vec2 feHaze(vec2 q){if(fe1.w<=0.)return vec2(0.);vec2 d=(q-fe1.xy)*vec2(1.7778,1.);d.y-=fe1.z*.7;float h=exp(-dot(d,d)/(fe1.z*fe1.z))*fe1.w;
 return h*vec2(sin(q.y*260.-fe0.w*14.)+.5*sin(q.y*410.+q.x*90.-fe0.w*23.),cos(q.x*200.+q.y*120.-fe0.w*17.))*.0017;}
float feDirt(vec2 q){vec2 p=q*vec2(1.7778,1.)*5.;float a=0.;for(int i=0;i<3;i++){vec2 c=floor(p),f=fract(p)-.5,o=vec2(fh(c),fh(c+5.3))-.5;float r=.12+.3*fh(c+2.7);a+=smoothstep(r,r*.25,length(f-o*.6))*(.3+.7*fh(c+8.1));p=p*1.93+3.7;}return a*.45+.1;}
void main(){
 vec3 dr=feDrop(q);vec2 wq=q+feHaze(q)+dr.xy;   // r-feel
 vec4 m=texture(mov,q);vec3 c=texture(src,wq).rgb;vec2 v=(m.xy-.5)/6.;
 if(blur>0.&&m.b<.5&&length(v)>.0012){
  float j=rnd(gl_FragCoord.xy)-.5,n=1.;
  for(int i=0;i<12;i++){vec2 p=q+v*((float(i)+.5+j)/12.-.5);float w=1.-step(.5,texture(mov,p).b);c+=texture(src,p).rgb*w;n+=w;}
  c/=n;
 }
 if(fe0.x>.01){vec2 d=q-.5;float e=smoothstep(.38,.9,length(d*vec2(1.7778,1.)))*fe0.x;if(e>.01){vec3 a=c;for(int i=1;i<7;i++)a+=texture(src,wq-d*e*.008*float(i)).rgb;c=mix(c,a/7.,min(1.,e*1.2));}}   // r-feel: the edges smear outwards flat out
 if(occOn>1.5){frag=vec4(texture(occ,q).rrr,1.);return;}
 if(occOn>0.){float a=texture(occ,q).r,hi=max(c.r,max(c.g,c.b));c*=mix(1.,a,1.-smoothstep(.5,.95,hi));}
 c+=texture(b0,q).rgb*.20+texture(b1,q).rgb*.17+texture(sk,q).rgb*vec3(.75,.85,1.)*.34*(1.-day);   // cars-shade: + the lamps' streak by night
 c+=texture(b1,q).rgb*feDirt(q)*fe0.y*.6;c=c*(1.-dr.z*.3)+dr.z*.02;   // r-feel: dirt on the lens catching lamps and the sun; the rim of a drop
 // film: shadows keep a little light, highlights roll off instead of clipping. A road by day (DAYLIGHT) has already been through its own filmic curve
 // (dyTone, an ACES fit): it gets only a soft knee over the bloom, so its blacks stay black and its whites white (the curve used to run twice: milky days)
 if(day<.5){c=c*1.02+.004;vec3 hi=max(c-.72,0.);c=min(c,.72)+.28*(1.-exp(-hi/.28));
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.05);}
 else{c*=1.02;vec3 hi=max(c-.9,0.);c=min(c,.9)+.1*(1.-exp(-hi/.1));}
 c+=(rnd(gl_FragCoord.xy+floor(mod(time*24.,64.))*vec2(5.588,3.17))-.5)*.014;
 frag=vec4(c,1.);}`);
 const vao=gl.createVertexArray();
 // roads draw their mirrors into a buffer of their own and then go back to the screen: while a frame is open, the screen is this buffer
 let open=false;const bind=gl.bindFramebuffer.bind(gl);gl.bindFramebuffer=(a,f)=>bind(a,f===null&&open?msF:f);
 const go=(f,w,h,pr,t)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.useProgram(pr.p);Object.entries(t).forEach(([n,x],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(pr.u[n],i)});return pr.u};
 const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
 return{
  begin(){open=false;if(W!==scene.width||H!==scene.height)size(scene.width,scene.height);open=ok;gl.bindFramebuffer(gl.FRAMEBUFFER,null)},
  end(F,S,t){
   if(!ok)return;open=false;
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F0);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.bindVertexArray(vao);
   // a cut, a standstill or a pause has no blur; while paused the last moving picture is kept as it was
   const dt=last?t-last.t:0,cut=!last||dt<0||dt>.15||hypot(...sub(eye,last.eye))>max(2,160*dt);
   if(last&&!dt)last.now=VP;else last={was:cut?null:last.now,dt,now:VP,eye,t};
   const run=!F.phone&&t>=21&&last.was&&last.dt>0;
   if(run){
    const L=[[F.me?F.me.M:F.mc,F.me?'bike':'car']];if(F.slot)L.push([F.mb,'bike']);
    for(const e of fleetList)if(L.length<8&&!e.me&&e.dir>0&&e.d<90)L.push([e.M,e.k,e.m]);
    const u=go(maskF,W,H,move,{dep});gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.fwd,fwd);gl.uniform3fv(u.rgt,right);gl.uniform3fv(u.upv,topV);gl.uniform2f(u.foc,1/(focus*.5625),1/focus);
    gl.uniform1f(u.near,nearZ);gl.uniform1f(u.k,min(3,SHUTTER/last.dt));gl.uniformMatrix4fv(u.was,false,last.was);gl.uniform1i(u.n,L.length);
    gl.uniformMatrix4fv(u['box[0]'],false,L.flatMap(l=>l[0]));gl.uniform4fv(u['dim[0]'],L.flatMap(([M,k,m])=>k==='bike'?[1.15,1.5,2.2,0]:[1.25,max(2.55,(m&&m.len||0)*.5+.2),2.1,0]));tri()
   }
   for(const i of [0,2]){
    const A=bl[i],B=bl[i+1];let u=go(A.f,A.w,A.h,i?soft:bright,{src:i?bl[0].x:col});gl.uniform2f(u.px,i?1/bl[0].w:1/W,i?1/bl[0].h:1/H);tri();
    u=go(B.f,A.w,A.h,soft,{src:A.x});gl.uniform2f(u.px,1/A.w,0);tri();u=go(A.f,A.w,A.h,soft,{src:B.x});gl.uniform2f(u.px,0,1/A.h);tri()
   }
   if(!DAY&&sk){const u=go(sk.f,sk.w,sk.h,streak,{src:bl[0].x});gl.uniform2f(u.px,1/sk.w,1/sk.h);tri()}   // cars-shade: the lamps' streak
   const aoOn=!!AO;
   if(aoOn){
    const A=ao[0],B=ao[1],sh=(pr,f,w,h,tx)=>{const u=go(f,w,h,pr,tx);gl.uniform2f(u.foc,1/(focus*.5625),1/focus);gl.uniform1f(u.near,nearZ);return u};
    let u=sh(occl,A.f,A.w,A.h,{dep});gl.uniform2f(u.px,1/W,1/H);gl.uniform1f(u.R,AO.R);gl.uniform1f(u.amt,DAY?AO.day:AO.night);gl.uniform1f(u.far,AO.far);tri();
    u=go(B.f,B.w,B.h,occlBlur,{src:A.x});gl.uniform2f(u.px,1/A.w,0);gl.uniform1f(u.far,AO.far);tri();
    u=go(A.f,A.w,A.h,occlBlur,{src:B.x});gl.uniform2f(u.px,0,1/A.h);gl.uniform1f(u.far,AO.far);tri();
   }
   const u=go(null,W,H,last2,{src:col,mov:mask,b0:bl[0].x,b1:bl[2].x,occ:ao[0].x,sk:sk.x});gl.uniform1f(u.occOn,aoOn?/[#&]ao=show\b/.test(location.hash)?2:1:0);gl.uniform1f(u.time,t);gl.uniform1f(u.blur,run?1:0);gl.uniform1f(u.day,DAY?1:0);{const fe=typeof FEEL==='object'&&FEEL.on?FEEL.post(t):null;gl.uniform4fv(u.fe0,fe?fe[0]:[0,0,0,0]);gl.uniform4fv(u.fe1,fe?fe[1]:[0,0,0,0])}tri();   // r-feel
   for(let i=5;i>=0;i--){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,null)}
   gl.bindVertexArray(null);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
  }
 }
})();
