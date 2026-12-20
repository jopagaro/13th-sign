"""North Hall's world shader (web assets/places/hall/world.frag) -> Godot spatial shader:
python3 tools/port_hall.py assets/places/hall/world.frag assets/places/hall/scene.json shaders/place_hall.gdshader
Keeps the web's surfaces word for word (wallpaper, panelling, floors, stairs, windows with the grounds traced behind them, doors,
books, fireplace...) and hands them to Godot's lighting: base -> ALBEDO, emit -> EMISSION, gloss/shininess -> ROUGHNESS/SPECULAR,
the web's own ao -> AO. The web's lamps, cube shadow maps, people shadows and fog/grade are left out: Godot does those now.
The web works in display colours, so base and emit are turned to linear before they reach Godot.
Uniform arrays that do not move (MO, MA window light patches; chars, where people stand) are baked from scene.json."""
import re,sys,json
sys.path.insert(0,__file__.rsplit('/',1)[0])
from glslport import unshadow,int_vec_args
src=open(sys.argv[1]).read();scene=json.load(open(sys.argv[2]));U=scene['uniforms']
src=re.sub(r'//[^\n]*','',src)
src=re.sub(r'#version[^\n]*\n|precision [^\n]*\n','',src)
head,body=src.split('void main(){',1)
def drop(code,name):
    m=re.search(r'\n[\w ]+?\b'+name+r'\(([^)]*)\)\{',code)
    j=code.index('{',m.start())+1;d=1
    while d:d+={'{':1,'}':-1}.get(code[j],0);j+=1
    return code[:m.start()]+code[j:]
for f in 'shd shd1 body lights grade'.split():head=drop(head,f)
# uniforms: drop the web's own (inputs, lamps, shadow maps); bake the fixed arrays
head=re.sub(r'\nin vec3 w_,n;.*?\n','\n',head);head=re.sub(r'\nuniform vec4 L\[NL\].*?\n','\n',head)
def arr(name,t,n):
    v=U[name]['v'];k=int(t[-1]);items=[f'{t}('+','.join(f'{float(x):.6f}' for x in v[i*k:i*k+k])+')' for i in range(n)]
    return f'const {t} {name}[{n}]={t}[{n}]('+','.join(items)+');\n'
consts=arr('MO','vec4',8)+arr('MA','vec4',8)+arr('chars','vec3',8)
uniforms='''uniform vec3 eye;
uniform float tm;
uniform float day=1.;
uniform sampler2D decor:filter_linear_mipmap,repeat_enable;
uniform sampler2D damask:filter_linear_mipmap,repeat_enable;
uniform sampler2DArray ptex:filter_linear_mipmap,repeat_enable;
'''
head=head.replace('const vec3 MOON=vec3(-.575,.463,.674),FOGC=vec3(.02,.034,.068);','const vec3 MOON=vec3(-.575,.463,.674);const vec3 FOGC=vec3(.02,.034,.068);')
head=re.sub(r'#define (NL|SK|SN|SF|STX)\b[^\n]*\n','',head)
for a,b in (('vec2(1,0)','vec2(1.,0.)'),('vec2(0,1)','vec2(0.,1.)'),('vec2(1,1)','vec2(1.,1.)')):head=head.replace(a,b)
# the surface: everything main() works out before it lights
cut=body.index('vec3 sp;vec3 d=lights(')
surf=body[:cut]
surf=surf.replace('frag=vec4(1.-exp(-c*1.1),1.);return;','emit=1.-exp(-c*1.1);base=vec3(0.);')
fn=('void surface(vec3 w_,vec3 n,vec2 uv,int k,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float ao,inout vec3 N){\n'
    +surf.replace('vec3 V=normalize(eye-w_),N=normalize(n);','vec3 V=normalize(eye-w_);N=normalize(n);')
         .replace('vec3 base=vec3(.5);float gloss=0.,sh=24.;vec3 emit=vec3(0.);','')
         .replace('float ao=(','ao=(')+'}\n')
out='''shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
'''+uniforms+consts+head.strip()+'\n'+fn+'''
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));}
void fragment(){
 vec3 base=vec3(.5),emit=vec3(0.),N=vec3(0.,0.,1.);float gloss=0.,sh=24.,ao=1.;
 surface(v_w,v_n,UV,v_k,base,emit,gloss,sh,ao,N);
 ALBEDO=lin(clamp(base,0.,1.));EMISSION=lin(1.-exp(-emit*1.5))*EMIT_K;
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-gloss),.08,1.):.9;
 SPECULAR=gloss>0.?.25+.35*gloss:.2;AO=clamp(ao,0.,1.);AO_LIGHT_AFFECT=AO_K;
}
'''
out=out.replace('uniform vec3 eye;','uniform vec3 eye;\nconst float EMIT_K=1.6;\nconst float AO_K=.5;')
out=int_vec_args(unshadow(out))
open(sys.argv[3],'w').write(out)
print(len(out),'characters')
