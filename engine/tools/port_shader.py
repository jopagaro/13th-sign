"""Translate the web road shader (GLSL ES 3) into a Godot spatial shader: python3 engine/tools/port_shader.py <env.frag> <out.gdshader>
The maths is kept word for word and still works in road coordinates (z up). What changes:
- what it drew by itself (ambient, baked lamps, distance fog) becomes EMISSION; what lamps light up (alb) becomes ALBEDO,
  so Godot's real lights (head lamps with shadows) light the same surfaces;
- the painted head lamp cone and the wet road's mirror pass are switched off: Godot's spot lights and screen-space reflections do those."""
import sys;sys.path.insert(0,__file__.rsplit("/",1)[0]);import re,sys
src=open(sys.argv[1]).read()
src=re.sub(r'#version.*\n|precision [^;]*;\n?','',src)
src=re.sub(r'//[^\n]*','',src).replace('gl_FragCoord','fragc')
src=re.sub(r'(?<![\w.])(E|TAU|PI|INF)(?![\w])',r'\1_',src)
src=re.sub(r'(?<![\w.])pass(?![\w])','0.',src).replace('uniform float brake,time,0.;','uniform float brake,time,pass;')
src=re.sub(r'\b(texture|textureLod|textureSize|textureGrad|texelFetch)\(\s*(road|forest|bark|academy|signs|hall|city|refl|wref)\b',r'\1(t_\2',src)
head,body=src.split('void main(){',1)
body=body.rstrip().rstrip('}')
# declarations the web had as inputs and uniforms
head=head.replace('in vec2 v;in vec3 w,co,lt;flat in int k;','')
head=head.replace('uniform sampler2D road,forest,bark,academy,signs,hall,city,refl,wref;','\n'.join(f'uniform sampler2D t_{t} : filter_linear_mipmap_anisotropic, repeat_enable;' for t in 'road forest bark academy signs hall city'.split())+'\nuniform sampler2D t_refl : hint_default_black;\nuniform sampler2D t_wref : hint_default_black;')
head=head.replace('uniform vec3 eye,hp,hd;uniform vec4 car,bike,air,mir;uniform float brake,time,pass;uniform vec2 res;',
 'uniform vec3 hp;uniform vec3 hd;uniform vec2 res=vec2(1600.,900.);uniform vec4 mir=vec4(0.,0.,1.,-1e9);uniform vec4 car;uniform vec4 bike;uniform vec4 air;uniform float brake;uniform float time;')
head=head.replace('out vec4 frag;','')
head=re.sub(r'vec3 wetMirror\(float rough,float jitter\)\{.*?return s\*\.2;\}','vec3 wetMirror(float rough,float jitter){return vec3(0.);}',head,flags=re.S)
# helpers read w and eye: Godot gives functions no access to varyings, so they become arguments-free globals set at the start of fragment()
need=['w','eye','v','co','lt']
G='\n'.join([
 'shader_type spatial;','render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_lambert,specular_schlick_ggx;',
 'varying vec3 vw;varying vec2 vv;varying vec3 vco;varying vec3 vlt;varying flat int vk;varying vec3 veye;',
 head,
 'void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vec3 c=CAMERA_POSITION_WORLD;veye=vec3(c.x,-c.z,c.y);vv=UV;vco=COLOR.rgb;',
 ' float L=UV2.y;vec3 e=vec3(floor(L/65536.),mod(floor(L/256.),256.),mod(L,256.))/255.;vlt=e*e*3.;vk=int(UV2.x+.5);}',
 'void webmain(vec3 w,vec3 eye,vec2 v,vec3 co,vec3 lt,int k,vec4 fragc,inout vec3 OUTC,inout float OUTF,inout vec3 ALB,inout int MODE){',
 body.replace('car.w','0.').replace('bike.w','0.'),
 'ALB=alb;}',
 'void fragment(){',
 'vec3 w=vw;vec3 eye=veye;vec2 v=vv;vec3 co=vco;vec3 lt=vlt;int k=vk;vec4 fragc=FRAGCOORD;vec3 OUTC=vec3(0.);float OUTF=0.;vec3 alb=vec3(0.);int MODE=0;',
 'webmain(w,eye,v,co,lt,k,fragc,OUTC,OUTF,alb,MODE);',
 'if(MODE==1){ALBEDO=vec3(0.);EMISSION=pow(max(OUTC,vec3(0.)),vec3(2.2));}else{/*EPI*/}',
 '}'])
# functions that use w/eye: give them the two as parameters
fn=re.findall(r'\n?((?:vec[234]|float|void|int)\s+(\w+)\(([^)]*)\)\{)',G)
uses={}
for sig,name,args in fn:
    i=G.index(sig)+len(sig);depth=1;j=i
    while depth:depth+={'{':1,'}':-1}.get(G[j],0);j+=1
    txt=G[i:j];uses[name]=[x for x in('w','eye','k','v','co','lt','fragc') if re.search(r'(?<![\w.])'+x+r'(?![\w])',txt) and not re.search(r'(?<![\w.])'+x+r'(?![\w])',args) and not re.search(r'\b(?:int|float|vec[234]|ivec[234])\s+'+x+r'\s*[=;,)]|,\s*'+x+r'\s*=(?!=)',txt)]
changed=True
while changed:  # a function that calls one that needs w needs w too
    changed=False
    for sig,name,args in fn:
        i=G.index(sig)+len(sig);depth=1;j=i
        while depth:depth+={'{':1,'}':-1}.get(G[j],0);j+=1
        for o,u in uses.items():
            if o!=name and re.search(r'\b'+o+r'\(',G[i:j]):
                for x in u:
                    if x not in uses[name] and not re.search(r'(?<![\w.])'+x+r'(?![\w])',args):uses[name].append(x);changed=True
for sig,name,args in fn:
    if name in('vertex','fragment') or not uses[name]:continue
    T={'w':'vec3','eye':'vec3','k':'int','v':'vec2','co':'vec3','lt':'vec3','fragc':'vec4'};extra=','.join(T[x]+' '+x for x in uses[name])
    G=G.replace(sig,sig.replace(name+'('+args+')',name+'('+(args+',' if args.strip() else '')+extra+')'),1)
for name,u in uses.items():
    if not u or name in('vertex','fragment'):continue
    # calls: add the arguments (skip the definition itself)
    G=re.sub(r'(?<![\w])'+name+r'\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)',lambda m:m.group(0) if m.group(1).startswith(('float ','vec2 ','vec3 ','vec4 ','int ','out ','inout ')) or re.search(r'\b(vec[234]|int|float) \w+$',m.group(1).rstrip()) else name+'('+(m.group(1)+',' if m.group(1).strip() else '')+','.join(u)+')',G)

# the end of the web's main: frag=vec4(...,1.) becomes the outputs
G=G.replace('if(k>=100){frag=vec4(col*(k==108||k==109?1.:1.-fog*.9),1.);return;}','if(k>=100){OUTC=col*(k==108||k==109?1.:1.-fog*.9);MODE=1;return;}')
G=G.replace('frag=vec4(mix(col,air.rgb,fog*.92),1.);','OUTC=mix(col,air.rgb,fog*.92);OUTF=fog;')
G=G.replace('/*EPI*/','''
 vec3 nn=facet(w,eye);vec3 ng=vec3(nn.x,nn.z,-nn.y);NORMAL=normalize((VIEW_MATRIX*vec4(ng,0.)).xyz);
 ALBEDO=pow(max(alb,vec3(0.)),vec3(2.2))*.35*(1.-OUTF);
 EMISSION=pow(max(OUTC,vec3(0.)),vec3(2.2));
 ROUGHNESS=(k==1||k==68)?.045:.85;SPECULAR=(k==1||k==68)?.75:.2;METALLIC=0.;
''')
for a,b in[('const float','const float')]:G=G.replace(a,b)
open(sys.argv[2],'w').write(G)
# the same for blended chunks (mist, light shafts, halos baked into geometry): added light, no lighting of their own
A=G.replace('render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_lambert,specular_schlick_ggx;','render_mode blend_add,unshaded,cull_disabled,depth_draw_never,fog_disabled;')
A=A.replace('if(MODE==1){ALBEDO=vec3(0.);EMISSION=pow(max(OUTC,vec3(0.)),vec3(2.2));}else{','ALBEDO=pow(max(OUTC,vec3(0.)),vec3(2.2));if(false){')
open(sys.argv[2].replace('.gdshader','_add.gdshader'),'w').write(A)
print(len(G),'characters;',sum(1 for u in uses.values() if u),'functions take w/eye')

from glslport import unshadow
for f in(sys.argv[2],sys.argv[2].replace('.gdshader','_add.gdshader')):
    t=unshadow(open(f).read()); open(f,'w').write(t)
