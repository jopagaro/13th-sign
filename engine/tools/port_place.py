"""A web place's world shader (courtyard style) -> Godot spatial shader: python3 port_place.py <world.frag> <out.gdshader>
Keeps the web's surfaces (what each material looks like: brick, flags, lawn, windows, signs) and hands them to Godot's lighting:
base -> ALBEDO, emit -> EMISSION, the bumped normal -> NORMAL, gloss/shininess/wetness -> ROUGHNESS and SPECULAR. The web's own lamps,
shadows, mirror and fog are left out: Godot's lights, shadows, reflections and fog do that now."""
import re,sys
sys.path.insert(0,__file__.rsplit('/',1)[0])
from glslport import unshadow,split_uniforms,mat2_args,int_vec_args
src=open(sys.argv[1]).read()
src=re.sub(r'//[^\n]*','',src)
src=re.sub(r'#ifdef MIRROR.*?#else(.*?)#endif',r'\1',src,flags=re.S)
src=re.sub(r'#ifndef MIRROR.*?#endif','',src,flags=re.S)
src=re.sub(r'(?<![\w.])(E|TAU|PI|INF)(?![\w])',r'\1_',src)
head,body=src.split('void main(){',1)
# the inputs become function parameters
head=re.sub(r'\b(?:flat )?in [^;]*;','',head).replace('out vec4 frag;','')
head=re.sub(r'uniform (?:highp )?(?:sampler2DShadow|usampler2D)[^;]*;','',head).replace('uniform mat4 sm,dm;','')
head=head.replace('float al;','')
# lighting helpers are Godot's job now
def drop(code,name):
    m=re.search(r'\n[\w ]+?\b'+name+r'\(([^)]*)\)\{',code)
    if not m:return code
    j=code.index('{',m.start())+1;d=1
    while d:d+={'{':1,'}':-1}.get(code[j],0);j+=1
    return code[:m.start()]+code[j:]
for f in 'atten zone cone pick lights personShade cabinLight moonlit ambient air'.split():head=drop(head,f)
head=re.sub(r'uniform vec4 L\[NL\],LB\[NL\];uniform vec3 LC\[NL\];','',head)
cut=body.index('vec3 col,sp=vec3(0.),d;')
body=body[:cut]
OUTS='base emit gloss sh wet rough N trans shade hh ground'.split()
T={'base':'vec3','emit':'vec3','gloss':'float','sh':'float','wet':'float','rough':'float','N':'vec3','trans':'float','shade':'float','hh':'float','ground':'bool'}
fn=('void surface(vec3 w,vec3 n,vec2 uv,float ao,vec3 par,int k,vec4 fragc,'+','.join(f'inout {T[o]} o_{o}' for o in OUTS)+'){float al;\n'+body.replace('gl_FragCoord','fragc')
    +'\n'+';'.join(f'o_{o}={o}' for o in OUTS)+';}')
# helpers that read the inputs get them as parameters
IN={'w':'vec3','n':'vec3','uv':'vec2','k':'int','par':'vec3','eye':None}
G=head+'\n'+fn
fns=re.findall(r'\n((?:vec[234]|float|void|int|bool)\s+(\w+)\(([^)]*)\)\{)',G)
uses={}
for sig,name,args in fns:
    i=G.index(sig)+len(sig);d=1;j=i
    while d:d+={'{':1,'}':-1}.get(G[j],0);j+=1
    txt=G[i:j];uses[name]=[x for x in('w','uv','par') if name!='surface' and re.search(r'(?<![\w.])'+x+r'(?![\w])',txt) and not re.search(r'(?<![\w.])'+x+r'(?![\w])',args) and not re.search(r'\b(?:int|float|vec[234])\s+'+x+r'\s*[=;,)]',txt)]
for sig,name,args in fns:
    if uses.get(name):
        G=G.replace(sig,sig.replace(name+'('+args+')',name+'('+args+','+','.join(IN[x]+' '+x for x in uses[name])+')'),1)
for name,u in uses.items():
    if not u:continue
    G=re.sub(r'(?<![\w])'+name+r'\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)',lambda m:m.group(0) if re.search(r'\b(vec[234]|int|float|bool) \w+$',m.group(1).rstrip()) or m.group(1).startswith(('vec2 ','vec3 ','float ','out ','inout ')) else name+'('+m.group(1)+','+','.join(u)+')',G)
out='''shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;varying float v_ao;varying vec3 v_par;
uniform vec3 eye;uniform vec2 res=vec2(1600.,900.);
'''+G+'''
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.001));v_ao=clamp((UV2.x-float(v_k))/.99,0.,1.);float P=UV2.y;float zq=mod(P,1024.);P=floor(P/1024.);v_par=vec3(floor(P/128.)/50.,mod(P,128.)/50.,(zq-512.)/10.);}
void fragment(){
 vec3 c=CAMERA_POSITION_WORLD;
 vec3 base=vec3(.5),emit=vec3(0.),N=vec3(0.,0.,1.);float gloss=0.,sh=24.,wet=0.,rough=3.,trans=0.,shade=1.,hh=0.;bool ground=false;
 surface(v_w,v_n,UV,v_ao,v_par,v_k,FRAGCOORD,base,emit,gloss,sh,wet,rough,N,trans,shade,hh,ground);
 vec3 ng=vec3(N.x,N.z,-N.y);NORMAL=normalize((VIEW_MATRIX*vec4(ng,0.)).xyz);
 ALBEDO=clamp(base,0.,1.);EMISSION=emit;
 float r=gloss>0.?sqrt(2./(sh+2.)):.88;r=mix(r,.06+.05*rough,clamp(wet,0.,1.));
 ROUGHNESS=clamp(r,.03,1.);SPECULAR=gloss>0.||wet>.05?.5:.3;AO=clamp(v_ao,0.,1.)*shade;AO_LIGHT_AFFECT=.6;
 if(trans>0.){BACKLIGHT=base*trans;}
}
'''
out=out.replace('uniform vec3 eye;uniform float tm;','uniform float tm;')
out=int_vec_args(mat2_args(split_uniforms(unshadow(out)))).replace('uniform highp ','uniform ')
open(sys.argv[2],'w').write(out)
print(len(out),'characters')
