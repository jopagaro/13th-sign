"""Let a place's shader stand anywhere in the joined world: it reads positions back in its own place's frame.
Adds uniforms place_inv (world -> place) and place_m (place -> world); run after a port_*.py generator. Safe to run twice."""
import re,sys
for p in sys.argv[1:]:
    s=open(p).read()
    if 'place_inv' in s: print(p,'already'); continue
    s=re.sub(r'(shader_type spatial;[^\n]*\n(?:render_mode[^\n]*\n)?)',r'\1uniform mat4 place_inv = mat4(1.0);\nuniform mat4 place_m = mat4(1.0);\n',s,count=1)
    s=s.replace('MODEL_MATRIX*','(place_inv*MODEL_MATRIX)*').replace('MODEL_MATRIX *','(place_inv*MODEL_MATRIX)*')
    s=s.replace('CAMERA_POSITION_WORLD','(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz')
    s=s.replace('VIEW_MATRIX*vec4(ng,0.)','VIEW_MATRIX*place_m*vec4(ng,0.)')
    open(p,'w').write(s);print(p,s.count('place_inv'))
