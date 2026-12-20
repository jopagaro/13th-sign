"""Let a road's shader stand anywhere in the joined world (as tools/relocate.py does for places), and give it two holes:
where a real place stands (Altair's street, the school, Siberia), the road's own stand-in for it is not drawn.
hole_inv<i>: world -> the place's frame; hole_box<i>: (x min, x max, y min, y max) in that place's web coordinates. Safe to run twice."""
import re,sys,subprocess
from pathlib import Path
subprocess.run([sys.executable,str(Path(__file__).with_name('relocate.py'))]+sys.argv[1:],check=True)
for p in sys.argv[1:]:
    s=open(p).read()
    if 'hole_box0' in s: print(p,'holes already'); continue
    s=s.replace('uniform mat4 place_m = mat4(1.0);\n','''uniform mat4 place_m = mat4(1.0);
uniform mat4 hole_inv0 = mat4(1.0);
uniform vec4 hole_box0 = vec4(1.,-1.,1.,-1.);
uniform mat4 hole_inv1 = mat4(1.0);
uniform vec4 hole_box1 = vec4(1.,-1.,1.,-1.);
varying vec3 v_true;
''',1)
    s=re.sub(r'(void vertex\(\)\s*\{)',r'\1v_true=((MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;',s,count=1)
    s=re.sub(r'(void fragment\(\)\s*\{)',r'''\1{vec3 h0=(hole_inv0*vec4(v_true,1.)).xyz;vec3 h1=(hole_inv1*vec4(v_true,1.)).xyz;
 if(h0.x>hole_box0.x&&h0.x<hole_box0.y&&-h0.z>hole_box0.z&&-h0.z<hole_box0.w)discard;
 if(h1.x>hole_box1.x&&h1.x<hole_box1.y&&-h1.z>hole_box1.z&&-h1.z<hole_box1.w)discard;}''',s,count=1)
    open(p,'w').write(s);print(p,'holes',s.count('hole_box'))
