# fix-trees: wind in the env vertex shaders. Leaves sway, weighted toward spray tips / card tops; trunks and everything else stay put.
import sys,re
W_DAY="if(k==2||k==4||k==28){float t=k==4?fract(b.x*4.):k==2?1.-fract(b.y):.6,f=dot(p.xy,vec2(.071,.093)),g=.55+.45*sin(time*.21+p.x*.004+p.y*.003);p.xy+=vec2(sin(time*1.27+f)+.4*sin(time*2.9+f*1.7),cos(time*1.05+f*.8))*.16*t*g;p.xy+=vec2(sin(time*6.3+dot(p,vec3(1.3,1.7,2.1))),cos(time*5.7+dot(p,vec3(2.3,.7,1.1))))*.025*t;}"
W_NIGHT=lambda ks:"if("+ks+"){float t=1.-clamp(b.y,0.,1.),f=dot(p.xy,vec2(.071,.093)),g=.55+.45*sin(time*.21+p.x*.004+p.y*.003);p.xy+=vec2(sin(time*1.27+f)+.4*sin(time*2.9+f*1.7),cos(time*1.05+f*.8))*.12*t*g;}"
JOBS={
 'regents/day.js':'day','cancer/day.js':'day','rivalry/day.js':'day','taurus/day.js':'mdl','sagittarius/day.js':'mdl','capricorn/day.js':'mdl','aquarius/day.js':'mdl',
 'keep-up/world.js':'ku','leo/kworld.js':'ku','libra/world.js':'ku'}
for f,kind in JOBS.items():
  s=open(f).read()
  if 'fix-trees wind' in s or 'float t=k==4?fract(b.x*4.)' in s: print(f,'already');continue
  if kind=='day':
    a="uniform mat4 vp;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;\nvoid main(){w=a;v=b;co=vec4(c.rgb*2.,c.a);nn=n;k=int(e+.5);gl_Position=vp*vec4(a,1.);}"
    b="uniform mat4 vp;uniform float time;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;\nvoid main(){w=a;v=b;co=vec4(c.rgb*2.,c.a);nn=n;k=int(e+.5);vec3 p=a;"+W_DAY+"gl_Position=vp*vec4(p,1.);}"
  elif kind=='mdl':
    a="uniform mat4 vp,mdl;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;\nvoid main(){vec4 P=mdl*vec4(a,1.);w=P.xyz;v=b;co=vec4(c.rgb*2.,c.a);nn=mat3(mdl)*n;k=int(e+.5);gl_Position=vp*P;}"
    b="uniform mat4 vp,mdl;uniform float time;out vec2 v;out vec3 w,nn;out vec4 co;flat out int k;\nvoid main(){vec4 P=mdl*vec4(a,1.);w=P.xyz;v=b;co=vec4(c.rgb*2.,c.a);nn=mat3(mdl)*n;k=int(e+.5);vec3 p=P.xyz;"+W_DAY+"gl_Position=vp*vec4(p,1.);}"
  else:
    a="uniform mat4 vp;out vec2 v;out vec3 w,co,lt;flat out int k;\nvoid main(){w=a;v=b;co=c;lt=e.rgb*e.rgb*3.;k=int(e.a*255.+.5);gl_Position=vp*vec4(a,1.);}"
    b="uniform mat4 vp;uniform float time;out vec2 v;out vec3 w,co,lt;flat out int k;\nvoid main(){w=a;v=b;co=c;lt=e.rgb*e.rgb*3.;k=int(e.a*255.+.5);vec3 p=a;"+W_NIGHT("k==2||k==22")+"gl_Position=vp*vec4(p,1.);}"
  n=s.count(a)
  if n!=1: print(f,'NOT FOUND',n);continue
  s=s.replace(a,b);open(f,'w').write(s);print(f,'patched')
