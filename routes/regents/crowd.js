// ---------- onlookers and parked cars ----------
// Ten people of the clubs' crowd kit in day clothes, and Brooks (10) and Fitz (11) of the school cast, seated (crowd-data.js, made by src/crowd.py). Positions of six moments sit in a texture; the shader goes from one to the next.
const ONLOOKERS=[];// {p:[x,y,z], h: heading they face, look, size, tint, ph}
const crowdPr=program(`layout(location=0) in vec4 c;uniform mat4 vp,m;uniform highp isampler2D pos;uniform int base,cnt;uniform float ph;out vec3 w,n;out vec3 co;flat out float sk;
ivec4 T(int f){int i=base+f*cnt+gl_VertexID;return texelFetch(pos,ivec2(i%2048,i/2048),0);}
vec3 O(int a){vec2 e=vec2(float((a<<24)>>24),float((a<<16)>>24))/127.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}
void main(){float q=fract(ph)*6.;int f=int(q);ivec4 a=T(f),b=T((f+1)%6);float t=smoothstep(0.,1.,q-float(f));vec4 P=m*vec4(mix(vec3(a.xyz),vec3(b.xyz),t)/8192.,1.);w=P.xyz;n=mat3(m)*mix(O(a.w),O(b.w),t);co=c.rgb;sk=c.a*255.;gl_Position=vp*P;}`,`
in vec3 w,n,co;flat in float sk;uniform vec3 eye,tint;out vec4 frag;
${GLSL_LIGHT}
void main(){vec3 E=normalize(eye-w),N=normalize(n);if(dot(N,E)<0.)N=-N;vec3 al=co*co*(sk<.5?tint:vec3(1.));float nl=dot(N,dySunD),vis=dySun(w,N,max(nl,0.));
 vec3 c=al*(dySunC*vis*(sk>.5?vec3(max((nl+.25)/1.25,0.))*vec3(1.,.93,.9):vec3(max(nl,0.)))+dyAmb(N));c+=al*dySunC*vis*pow(1.-max(dot(N,E),0.),4.)*.25;frag=vec4(dyTone(dyHaze(c,w,eye)),1.);}`);
// the same people for the shadow maps: no light and no textures read there, since the map being drawn must not be read
const crowdDep=program(`uniform mat4 vp,m;uniform highp isampler2D pos;uniform int base,cnt;uniform float ph;
ivec4 T(int f){int i=base+f*cnt+gl_VertexID;return texelFetch(pos,ivec2(i%2048,i/2048),0);}
void main(){float q=fract(ph)*6.;int f=int(q);gl_Position=vp*m*vec4(mix(vec3(T(f).xyz),vec3(T((f+1)%6).xyz),smoothstep(0.,1.,q-float(f)))/8192.,1.);}`,`out vec4 frag;void main(){frag=vec4(1.);}`);
let crowdT=null;const crowdVao=[];
function crowdSetup(){
 const D=CROWDATA,u8=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a},col=u8(D.col),ix=u8(D.ix);
 crowdT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,crowdT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16I,D.w,D.h);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,D.w,D.h,gl.RGBA_INTEGER,gl.SHORT,new Int16Array(u8(D.tex).buffer));
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 let at4=0;for(const [f,n,base,cnt,dur] of D.looks){const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(col.slice(at4,at4+cnt*4));attr(0,4,gl.UNSIGNED_BYTE,4,0,true);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix.slice(f*2,(f+n)*2),gl.STATIC_DRAW);gl.bindVertexArray(null);crowdVao.push({vao,n,base,cnt,dur});at4+=cnt*4}}
// S: a shadow map, or nothing for the picture itself
function drawPeople(t,S){
 const L=[];for(const p of ONLOOKERS){const e=sub(p.p,eye),d=hypot(...e);if(d>(S?S.half+18:170)||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))continue;L.push(p)}if(!L.length)return;
 const u=use(S?crowdDep:crowdPr);if(!S)DAYLIGHT.bind(u);gl.uniformMatrix4fv(u.vp,false,S?S.p:VP);gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(gl.TEXTURE_2D,crowdT);gl.uniform1i(u.pos,12);gl.activeTexture(gl.TEXTURE0);
 for(const p of L){const o=crowdVao[p.look];p.M=p.M||mm(tr(p.p),mm(rz(PI-p.h),[p.size,0,0,0,0,p.size,0,0,0,0,p.size,0,0,0,0,1]));gl.uniformMatrix4fv(u.m,false,p.M);gl.uniform1i(u.base,o.base);gl.uniform1i(u.cnt,o.cnt);gl.uniform1f(u.ph,t/o.dur*.8+p.ph);if(!S)gl.uniform3fv(u.tint,p.tint);gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,o.n,gl.UNSIGNED_SHORT,0)}
 gl.bindVertexArray(null)}
// somebody at s, x, facing the compass heading of the road plus `turn`; z is the height above the road
let who=0;function person(s,x,turn,look=who%10,z=0){const i=who++,g=.72+.6*hsh(i,3);ONLOOKERS.push({p:at(s,x,z),h:heading(s)+turn,look,size:.965+.06*hsh(i,5),ph:hsh(i,7),tint:i<10?[1,1,1]:[g*(.85+.3*hsh(i,11)),g,g*(.85+.35*hsh(i,13))]})}
// Tripp, Charlie and Sebastian at the wheel: the school cast's heads on the kit's seated drivers (ROUTE opponents: driver)
function castDrivers(){if(!PEOPLE||data.cast)return;   // the kit has the three of them itself now: racekit/media/cast
 const u8=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
 for(const [n,[c,v,t,i]] of Object.entries(CROWDATA.drivers))PEOPLE[n]={body:{vao:meshVao(u8(v),0,c,u8(i)),t}}}
// parked cars: [mesh, s, x, turn, paint]. Drawn with the street's own shader when near
const PARKED=[];
function parkedInView(){const out=[];for(const c of PARKED){if(!c.M){c.q=at(c[1],c[2],c[5]||0);c.M=c[5]===undefined?mm(tr(c.q),rz(-heading(c[1])-c[3])):mm(tr(c.q),rz(-heading(c[1])-c[3]))}
 const e=sub(c.q,eye),z=dot(e,fwd),d=hypot(...e);if(d>260||z<-5||abs(dot(e,right))>z*1.9/focus+6)continue;out.push({m:CARMESH[c[0]],k:'car',s:c[1],M:c.M,d:max(z,1),vis:1,paint:PAINTS[c[4]],brake:0,steer:0,lean:0})}return out}
