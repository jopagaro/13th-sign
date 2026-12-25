"""A torch in the yard (fun-escape, 24 Dec 2026). opening/build.py calls yard(scene) after adapt2.yard has made the courtyard scene.

One moving spotlight for the yard's shaders (world, mirror, people, cars all use LIGHT's lights()): a warm torch beam, about 10 m long and 22 degrees
either side of its axis, that lights the ground, the walls and anybody in it. It is shadowed by up to 28 boxes (the quad's and car park's hedges, the
parked cars, the south range), the same boxes that block a guard's sight in yardguard.js, so the pool of light is where he can see.
Driven from script through the scene's ENV: ENV.torch = [x, y, z, intensity] (intensity 0 or no ENV.torch: off), ENV.torchD = unit direction,
ENV.torchB = 28 boxes x0,y0,x1,y1 (vec4s), ENV.torchZ = their heights (yardguard.js YardGuard.torch fills all four).
At night only (lights() returns early when the lamps are off), and a fragment outside the beam costs one dot product."""

GLSL = r"""
// a torch carried about the yard (opening/lodgegate/patch.py): TQ where and how bright, TD where it points, TB/TBZ what throws its shadow
uniform vec4 TQ;uniform vec3 TD;uniform vec4 TB[28];uniform vec4 TBZ[7];
float tshade(vec3 a,vec3 b){vec3 d=b-a;d.x=abs(d.x)<1e-4?1e-4:d.x;d.y=abs(d.y)<1e-4?1e-4:d.y;vec2 id=1./d.xy;
 for(int i=0;i<28;i++){vec4 r=TB[i];if(r.z<=r.x)break;vec2 t0=(r.xy-a.xy)*id,t1=(r.zw-a.xy)*id,lo=min(t0,t1),hi=max(t0,t1);float e=max(max(lo.x,lo.y),0.),x=min(min(hi.x,hi.y),.985);
  if(e<x&&a.z+d.z*(d.z<0.?x:e)<TBZ[i>>2][i&3])return 0.;}
 return 1.;}
vec3 torchL(vec3 w,vec3 N){if(TQ.w<=0.)return vec3(0.);vec3 l=TQ.xyz-w;float r2=dot(l,l);if(r2>150.)return vec3(0.);l*=inversesqrt(r2);float c=dot(-l,TD);if(c<.88)return vec3(0.);
 float a=TQ.w*smoothstep(.885,.945,c)*(.8+.35*smoothstep(.975,.996,c))*smoothstep(150.,90.,r2)/(1.+r2*.12);
 return vec3(1.,.9,.72)*a*tshade(TQ.xyz,w)*max(dot(N,l)*.85+.15,0.);}
"""


def yard(s):
    s.sub("// headlamps occupy the last two slots and point along spot.xy", GLSL.strip() + "\n// headlamps occupy the last two slots and point along spot.xy")
    s.sub("return d*lampK;}", "return d*lampK+torchL(w,N);}")
    s.sub("pu(pr,'lampK','uniform1f',NOW.lamp);",
          "pu(pr,'lampK','uniform1f',NOW.lamp);if(ENV.torch&&ENV.torchB){pu(pr,'TQ','uniform4fv',ENV.torch);pu(pr,'TD','uniform3fv',ENV.torchD);pu(pr,'TB','uniform4fv',ENV.torchB);pu(pr,'TBZ','uniform4fv',ENV.torchZ)}else pu(pr,'TQ','uniform4f',0,0,0,0);")
    return s
