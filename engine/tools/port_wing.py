"""The wing's world shader -> Godot spatial shader: python3 tools/port_wing.py assets/places/wing/world.frag shaders/place_wing.gdshader
Keeps the web's surfaces word for word (corridor octagon floor, oak panelling, ashlar tower, worn treads, the great doors, the windows'
views of the quad and the hills) and hands them to Godot's lighting: base -> ALBEDO, emit -> EMISSION, gloss/shininess -> ROUGHNESS
and SPECULAR. The web's light volume, sun shadow map, people's shadows, dust shafts, window reflections, fog and grading are left out:
the sun through the windows, SDFGI, SSR and Godot's tonemapper do that now.
The web drew its colours straight to the screen (no gamma), so base and window colours are taken as sRGB and made linear here."""
import re,sys
sys.path.insert(0,__file__.rsplit('/',1)[0])
from glslport import unshadow,split_uniforms,mat2_args,int_vec_args
src=open(sys.argv[1]).read()
src=re.sub(r'//[^\n]*','',src)
src=re.sub(r'(?<![\w.])(E|TAU|PI|INF)(?![\w])',r'\1_',src)
head,body=src.split('void main(){',1)
# helpers: noise, wood, panels, the palette, trees, the views out of the windows, ashlar
helpers=head[head.index('float h(vec2 p)'):]
# the surface part of main: the window case, then every other material up to where the web starts lighting
win=re.search(r'if\(k==37\)\{(.*?)frag=vec4\(c,1\.\);return;\}',body,re.S).group(1)
win=win.replace('c+=shaft(eye,w)*.4;','')
mats=body[body.index('float fz='):body.index('float ao=1.;')]
fn=('void surface(vec3 w,vec3 N,vec3 V,vec2 uv,int k,inout vec3 o_base,inout vec3 o_emit,inout float o_gloss,inout float o_sh,inout float o_rf){\n'
    ' if(k==37){'+win+'o_base=vec3(0.);o_emit=c;o_gloss=1.;o_sh=400.;o_rf=1.;return;}\n '
    +mats+'\n o_base=base;o_emit=emit;o_gloss=gloss;o_sh=sh;o_rf=rf;}')
out='''// made by tools/port_wing.py from assets/places/wing/world.frag -- edit the generator, not this file
shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
uniform vec3 eye;uniform vec3 sunD=vec3(-.845,-.226,.485);
//DECOR
uniform sampler2D still:filter_linear;uniform mat4 stillM;uniform float stillK=0.;
// how bright the views through the glass are, and a lift for the web's display-space colours once made linear
uniform float winE=1.0;uniform float baseK=1.0;
'''+helpers+'\n'+fn+'''
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);v_k=int(floor(UV2.x+.5));}
void fragment(){
 vec3 c=CAMERA_POSITION_WORLD;vec3 ew=vec3(c.x,-c.z,c.y);
 vec3 V=normalize(ew-v_w);vec3 N=normalize(v_n);if(dot(V,N)<0.)N=-N;
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,rf=0.;
 surface(v_w,N,V,UV,v_k,base,emit,gloss,sh,rf);
 ALBEDO=clamp(lin(base)*baseK,0.,1.);
 if(v_k==37){EMISSION=lin(emit)*winE;ROUGHNESS=.05;SPECULAR=.5;}
 else{EMISSION=lin(emit);
  float r=gloss>0.05?sqrt(2./(sh+2.)):.9;r=mix(.9,r,clamp(gloss*1.6,0.,1.));
  ROUGHNESS=clamp(r,.08,1.);SPECULAR=.25+.35*clamp(rf+gloss*.3,0.,1.);}
}
'''
out=re.sub(r'for\(float (\w+)=([^;]*);([^;]*);\1\+\+\)',r'for(float \1=\2;\3;\1+=1.)',out)
out=int_vec_args(mat2_args(split_uniforms(unshadow(out)))).replace('uniform highp ','uniform ').replace('//DECOR','uniform sampler2D decor:filter_linear_mipmap,repeat_enable;')
open(sys.argv[2],'w').write(out)
print(len(out),'characters')
