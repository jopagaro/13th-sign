"""Siberia (the club under the warehouses) -> Godot. Run after tools/dump_siberia.mjs and `python3 tools/capture_glb.py siberia 3`:
python3 tools/port_siberia.py
1. assets/places/siberia/scene.json: the lamps as the page placed them (not one frame's flicker), and the page's layout for the game:
   start (the service door landing), goal (Gemma), bikes, doors, areas, boxes, glows.
2. assets/places/siberia/see.glb: what the web drew after everything solid: see_* (wire mesh of the machine-room cage, the plastic strip
   curtain) blended, add_* (the beams under lamps and screens) added. place.glb (capture_glb.py) holds only the solid part.
3. shaders/place_siberia.gdshader (solid), place_siberia_see.gdshader (blended), place_siberia_add.gdshader (added light):
   the web's surfaces word for word (concrete, steel, the lit glass floor, tubes and screens, bar, booths, bikes) handed to Godot's
   lighting: base -> ALBEDO, emit -> EMISSION, gloss/shininess -> ROUGHNESS/SPECULAR, corner dirt -> AO. The web's lamps, deck
   occlusion, fog and grade are left out. tm and bt (clock and beat) come from TIME (140 a minute, as the page runs without music).
   The polished metal's painted surroundings (env) stay, as a little emission, since the dark room gives SSR little to show.
Then run tools/relocate.py on the three shaders."""
import re,sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from glslport import unshadow,int_vec_args
from glb import Glb
cap=Path('assets/capture/siberia');dst=Path('assets/places/siberia')
P=json.load(open(cap/'place.json'));C=json.load(open(cap/'capture.json'));S=json.load(open(dst/'scene.json'))
# ---- 1. scene.json
S['lamps']=[{'p':l['p'],'i':l['i'],'c':l['c']} for l in P['lamps']]
S['uniforms']={k:v for k,v in S['uniforms'].items() if k in ('eye',)}
st,gl=P['START'],P['GOAL']
S['start']=[st['x'],st['y'],st['h']]
S['goal']={'x':gl['x'],'y':gl['y'],'r':gl['r'],'label':gl['label']}
S['layout']={'consts':P['consts'],'areas':P['AREAS'],'boxes':P['BOXES'],'glows':P['glows'],
 'bikes':[{'x':-5.85,'y':15.55,'h':-.14,'paint':'blue','note':"nearest Gemma; the page does not say which is Marcus's"},{'x':-5.8,'y':16.9,'h':.1,'paint':'silver'},{'x':-5.9,'y':18.25,'h':-.05,'paint':'black'}],
 'service_door':{'p':[0,-12,.85],'out':[0,-1],'w':2.6},'roller_door':{'x0':-6.55,'x1':-4.15,'y':20,'h':3.3,'out':[0,1]},
 'curtain':{'y':0,'x0':-1.3,'x1':1.3},'walkway_z':3.0}
json.dump(S,open(dst/'scene.json','w'))
# ---- 2. see.glb
pid=C['draws'][0]['prog'];bid=C['draws'][0]['buf'];n0,n1,n2=C['parts']
raw=np.fromfile(cap/f'buf{bid}.bin','<f4').reshape(-1,9)
g=Glb()
for kind,(a,b) in (('see',(n0,n0+n1)),('add',(n0+n1,n0+n1+n2))):
    v=raw[a:b];ok=np.repeat(np.isfinite(v).all(1).reshape(-1,3).all(1),3);v=v[ok]
    pos=np.stack([v[:,0],v[:,2],-v[:,1]],1);nor=np.stack([v[:,3],v[:,5],-v[:,4]],1);nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-6)
    at=dict(POSITION=g.acc(pos.astype('<f4'),'VEC3',34962,bounds=True),NORMAL=g.acc(nor.astype('<f4'),'VEC3',34962),
        TEXCOORD_0=g.acc(v[:,6:8].astype('<f4'),'VEC2',34962),TEXCOORD_1=g.acc(np.stack([v[:,8],np.zeros(len(v))],1).astype('<f4'),'VEC2',34962))
    g.j['meshes'].append(dict(name=kind,primitives=[dict(attributes=at,material=g.material(kind))]))
    g.j['scenes'][0]['nodes'].append(g.node(name=kind,mesh=len(g.j['meshes'])-1))
g.save(dst/'see.glb')
# ---- 3. shaders
src=(dst/'world.frag').read_text()
src=re.sub(r'//[^\n]*','',src);src=re.sub(r'#version[^\n]*\n|precision [^\n]*\n|#define[^\n]*\n','',src)
head,body=src.split('void main(){',1)
def drop(code,name):
    m=re.search(r'\n[\w ]+?\b'+name+r'\(([^)]*)\)\{',code)
    j=code.index('{',m.start())+1;d=1
    while d:d+={'{':1,'}':-1}.get(code[j],0);j+=1
    return code[:m.start()]+code[j:]
for f in 'inr occ lights grade'.split():head=drop(head,f)
head=re.sub(r'\nin vec3 w,n;[^\n]*\n','\n',head);head=re.sub(r'\nuniform vec4 L\[NL\][^\n]*\n','\n',head);head=re.sub(r'\nconst float MZS[^\n]*\n','\n',head)
for a,b in (('vec2(1,0)','vec2(1.,0.)'),('vec2(0,1)','vec2(0.,1.)'),('vec2(1,1)','vec2(1.,1.)')):head=head.replace(a,b)
surf=body[:body.index('vec3 sp;vec3 d=lights(')]
surf=re.sub(r'\n if\(k==32\|\|k==38\|\|k==46\)\{for\(int i=0;i<NC;i\+\+\)[^\n]*\n','\n',surf)   # blobs under the page's own people
assert 'chars' not in surf
surf=(surf.replace('vec3 V=normalize(eye-w),N=normalize(n);','vec3 V=normalize(eye-w);N=normalize(n);')
          .replace('vec3 base=vec3(.5);float gloss=0.,sh=24.,alpha=1.,refl=0.;vec3 emit=vec3(0.);','')
          .replace('float ao=1.;','ao=1.;'))
fn=('void surface(vec3 w,vec3 n,vec2 uv,int k,float tm,float bt,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float alpha,inout float refl,inout float ao,inout vec3 N){\n'
    +surf+'}\n')
# crt() reads tm and bt too: hand them in
head=head.replace('vec3 crt(vec2 p,float var,float seed,vec2 wq,out float lit){','vec3 crt(vec2 p,float var,float seed,vec2 wq,float tm,float bt,out float lit){')
fn=fn.replace('crt(p,var,seed,vec2(al,w.z),lit)','crt(p,var,seed,vec2(al,w.z),tm,bt,lit)')
COMMON='''uniform vec3 eye;
uniform sampler2D decor:source_color,filter_linear_mipmap,repeat_enable;
const float EMIT_K=1.7;
const float REFL_K=.5;
const float AO_K=.5;
'''
VERTEX='''varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));
 if(v_k==36){float t=UV.y*UV.y,ph=floor(v_w.x*5.+.5)*1.7;float dy=t*(.03*sin(TIME*1.3+ph)+.015*sin(TIME*2.9+ph*1.3));VERTEX+=(inverse(MODEL_MATRIX)*vec4(0.,0.,-dy,0.)).xyz;}}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
'''
FRAG='''void fragment(){
 vec3 base=vec3(.5),emit=vec3(0.),N=vec3(0.,0.,1.);float gloss=0.,sh=24.,alpha=1.,refl=0.,ao=1.;
 surface(v_w,v_n,UV,v_k,TIME,TIME*2.3333,base,emit,gloss,sh,alpha,refl,ao,N);
'''
OUT={
 'place_siberia':('render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;',FRAG+''' ALBEDO=lin(clamp(base,0.,1.));
 vec3 V=normalize(eye-v_w);vec3 re=vec3(0.);
 if(refl>0.){float fr=.25+.75*pow(1.-max(dot(V,N),0.),3.);re=env(reflect(-V,N))*refl*fr*(v_k==34?vec3(2.2,2.3,2.4):vec3(1.))*REFL_K;}
 EMISSION=(lin(1.-exp(-emit*1.5))+lin(re))*EMIT_K;
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-gloss),.06,1.):.9;
 SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.2;AO=clamp(ao,0.,1.);AO_LIGHT_AFFECT=AO_K;
}
'''),
 'place_siberia_see':('render_mode blend_mix,cull_disabled,depth_draw_never,diffuse_burley,specular_schlick_ggx;',FRAG+''' ALBEDO=lin(clamp(base,0.,1.));EMISSION=lin(1.-exp(-emit*1.5))*EMIT_K;
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-gloss),.06,1.):.9;SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.2;
 if(v_k==36)BACKLIGHT=ALBEDO*.9;
 vec3 pc=CAMERA_POSITION_WORLD;ALPHA=clamp(alpha,0.,1.)*smoothstep(.25,1.,length(VERTEX));
}
'''),
 'place_siberia_add':('render_mode blend_add,cull_disabled,depth_draw_never,unshaded;',FRAG+''' ALBEDO=lin(emit)*EMIT_K*.6;
}
'''),
}
for name,(mode,frag) in OUT.items():
    code='shader_type spatial;\n'+mode+'\n'+COMMON+head.strip()+'\n'+VERTEX+fn+frag
    if name=='place_siberia_see':code=code.replace('vec3 pc=CAMERA_POSITION_WORLD;','')
    code=int_vec_args(unshadow(code))
    Path(f'shaders/{name}.gdshader').write_text(code);print(name,len(code))
print('see.glb',n1,'blended',n2,'added; lamps',len(S['lamps']))
