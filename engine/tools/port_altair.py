"""Altair (the club) -> Godot. Run after tools/dump_altair.mjs and `python3 tools/capture_glb.py altair 3`:
python3 tools/port_altair.py
1. assets/places/altair/scene.json: start (just inside the street door), the page's people (Vera, her friends, Aria, the bar), the door,
   the web's strip lights (SA/SB/SK) and spots kept as data; lamps as the page set them.
2. assets/places/altair/see.glb: what the web drew after everything solid, with blend ONE,SRC_ALPHA (the drinkware, the display case
   lids, the pinlight cones in the haze, the goal rings): one mesh 'add', drawn as added light. The moving beams (k 69, turned into
   place in the web's vertex shader each frame) are left out. place.glb (capture_glb.py) holds only the solid part.
3. shaders/place_altair.gdshader (solid) and place_altair_add.gdshader (added light): the web's surfaces word for word (black lacquer,
   the cobalt back bar and its recesses, the bottles and labels, glass blocks, leather, stone floor, the harbour window, the DJ wall)
   handed to Godot's lighting: base -> ALBEDO, emit -> EMISSION, gloss/shininess -> ROUGHNESS/SPECULAR. The page's pool texture
   (the pinlights' pools, a baked light map seen from above) is kept as light on the surface; the page's cheap mirror (env: the back
   bar wall or the ceiling dots, seen along the reflection) stays as emission on lacquer, steel and glass, since the dark room gives
   SSR little. The web's lamps, strips, spots, floor/mirror render passes, people blobs, haze and grade are left out.
Then run tools/relocate.py on both shaders."""
import re,sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from glslport import unshadow,int_vec_args
from glb import Glb
cap=Path('assets/capture/altair');dst=Path('assets/places/altair')
C=json.load(open(cap/'capture.json'));S=json.load(open(dst/'scene.json'))
U={k:{'f':u['f'],'v':u['v'][-1]} for k,u in C['progs']['3']['uni'].items()}   # as the page set them (scene.json is trimmed below, so this can run again)
# ---- 1. scene.json
A=lambda n,w:np.array(U[n]['v'],float).reshape(-1,w)
S['strips']=[{'a':a[:3].round(3).tolist(),'b':b[:3].round(3).tolist(),'i':round(a[3],3),'c':c.round(3).tolist()} for a,b,c in zip(A('SA',4),A('SB',4),A('SK',3))]
S['spots']=[{'p':p[:3].round(3).tolist(),'d':d[:3].round(3).tolist(),'cos':round(p[3],3),'c':c.round(3).tolist()} for p,d,c in zip(A('SPp',4),A('SPd',4),A('SPc',3))]
S['uniforms']={k:v for k,v in U.items() if k in ('MD','HL','hz')}
S['samplers']={k:v for k,v in S['samplers'].items() if k in ('decor','dots','city','pool')}
for f in ('refl.png','mirr.png'):
    if (dst/f).exists():(dst/f).unlink()
S['start']=[.54,-3.4,0.]                    # just inside the street door, facing into the club (web heading 0 = +y)
S['layout']={
 'door':{'inside':[.54,-4.6,0],'h':0,'width':1.02,'height':2.92,'hinge':[1.065,-4.6],'note':'the right leaf of the pair (x 0..1.07) is the street door; its twin on the street is altair_street door. Inside face y=-4.6, walking out = -y'},
 'joins':{'street':'altair_street','street_point':[12.1,24.96,.15],'street_h':1.5708,'club_point':[.54,-4.6,0],'club_h':0,
   'rule':'club (x,y,z) -> street (12.1+(y+4.6), 24.96-(x-.54), z+.15): club +y is street +x'},
 'people':[
   {'who':'Vera','x':-2.16,'y':12.35,'h':1.471,'note':'watching across the room; she is reached at (-1.35,11.75), then walks out with him via (.5,-2.6),(.54,-4.2),(.54,-5.7)'},
   {'who':"Vera's friend",'x':1.3,'y':5.52,'h':.3},{'who':"Vera's friend",'x':1.27,'y':6.46,'h':2.892},
   {'who':'Aria','x':1.31,'y':11.55,'h':2.121,'note':'at the bar; the meeting spot for him is (.74,11.3)'},
   {'who':'bartender','x':3.08,'y':7.5,'h':-1.771},{'who':'second bartender','x':3.08,'y':12.9,'h':-1.221},
   {'who':'DJ','x':0,'y':21.68,'h':3.1416,'z':.3}],
 'mission':{'friends_trigger':[.6,6.0],'vera_talk':[-1.35,11.75],'aria_meet':[.74,11.3],'way_out':[[.54,-2.7],[.54,-5.25]]},
 'lounge_z':.3}
json.dump(S,open(dst/'scene.json','w'))
# the strips become rows of small lamps for Godot (godot.json 'lamps'; its other settings are kept as tuned by hand)
G=json.load(open(dst/'godot.json')) if (dst/'godot.json').exists() else {}
lamps=[]
for s_ in S['strips']:
    a,b=np.array(s_['a']),np.array(s_['b']);n=max(1,int(np.ceil(np.linalg.norm(b-a)/1.4)))
    for t in (np.arange(n)+.5)/n:lamps.append({'p':(a+(b-a)*t).round(3).tolist(),'i':round(s_['i']*G.get('strip_k',2.5)/max(1,n**.5),3),'r':G.get('strip_r',3.2),'c':s_['c']})
G['lamps']=lamps;json.dump(G,open(dst/'godot.json','w'),indent=0)
# ---- 2. see.glb: the part of the hall drawn after the people, added
d=next(d for d in C['draws'] if d['buf']==1);n0=d['count']
raw=np.fromfile(cap/'buf1.bin','<f4').reshape(-1,9)[n0:]
k=np.floor(raw[:,8]+.5).astype(int);t=np.repeat((k.reshape(-1,3)!=69).all(1),3)&np.repeat(np.isfinite(raw).all(1).reshape(-1,3).all(1),3);v=raw[t]
g=Glb()
pos=np.stack([v[:,0],v[:,2],-v[:,1]],1);nor=np.stack([v[:,3],v[:,5],-v[:,4]],1);nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-6)
at=dict(POSITION=g.acc(pos.astype('<f4'),'VEC3',34962,bounds=True),NORMAL=g.acc(nor.astype('<f4'),'VEC3',34962),
    TEXCOORD_0=g.acc(v[:,6:8].astype('<f4'),'VEC2',34962),TEXCOORD_1=g.acc(np.stack([v[:,8],np.zeros(len(v))],1).astype('<f4'),'VEC2',34962))
g.j['meshes'].append(dict(name='add',primitives=[dict(attributes=at,material=g.material('add'))]))
g.j['scenes'][0]['nodes'].append(g.node(name='add',mesh=0))
g.save(dst/'see.glb')
# ---- 3. shaders
src=(dst/'world.frag').read_text()
src=re.sub(r'//[^\n]*','',src);src=re.sub(r'#version[^\n]*\n|precision [^\n]*\n','',src)
head,body=src.split('void main(){',1)
def drop(code,name):
    m=re.search(r'\n[\w ]+?\b'+name+r'\(([^)]*)\)\{',code)
    j=code.index('{',m.start())+1;d=1
    while d:d+={'{':1,'}':-1}.get(code[j],0);j+=1
    return code[:m.start()]+code[j:]
for f in 'lights grade moon'.split():head=drop(head,f)
head=re.sub(r'#define (NL|NM|NS|NC)\b[^\n]*\n','',head)
head=re.sub(r'\nin vec3 w,n;[^\n]*\n','\n',head);head=re.sub(r'\nuniform vec4 L\[NL\][^\n]*\n','\n',head)
head=head.replace('uniform vec3 MD;','uniform vec3 MD=vec3(.006,.63,0.);')
head=head.replace('const vec3 AMB=vec3(.010,.014,.030);','')
for a,b in (('vec2(1,0)','vec2(1.,0.)'),('vec2(0,1)','vec2(0.,1.)'),('vec2(1,1)','vec2(1.,1.)')):head=head.replace(a,b)
# harbour() and env() read tm and the city / dots pictures: tm is handed in
head=head.replace('vec3 harbour(vec3 d){','vec3 harbour(vec3 d,float tm){')
surf=body[:body.index(' float ao=1.;if(k==41')]
surf=(surf.replace('vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;','')
          .replace('vec3 base=vec3(.5);float gloss=0.,sh=24.,alpha=1.,rf=0.,bl=.06;vec3 emit=vec3(0.),Nr=N;','vec3 Nr=N;')
          .replace('harbour(normalize(w-eye))','harbour(normalize(w-eye),tm)'))
# the moving beams are not here
surf=re.sub(r'\n else if\(k==69\)\{[^\n]*\n','\n',surf)
assert 'SPd' not in surf and 'chars' not in surf,'web-only uniforms left in the surface'
fn=('void surface(vec3 w,vec3 n,vec2 uv,int k,float tm,vec3 eye,vec3 V,inout vec3 N,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float alpha,inout float rf,inout float bl){\n'
    +surf+'\n if(rf>0.){float nv=max(dot(V,N),0.);emit+=env(w,reflect(-V,Nr),bl)*(.04+.96*pow(1.-nv,5.))*rf*REFL_K;}\n}\n')
COMMON='''uniform vec3 HL=vec3(-4.35,0.,.32);
uniform sampler2D decor:source_color,filter_linear_mipmap,repeat_enable;
uniform sampler2D dots:filter_linear,repeat_enable;
uniform sampler2D city:filter_linear_mipmap,repeat_enable;
uniform sampler2D pool:filter_linear;
// emission strength (the room is lit mostly by what glows), the page's cheap mirror, and the pinlight pools
uniform float EMIT_K=1.5;
uniform float REFL_K=1.0;
uniform float POOL_K=1.0;
uniform float AMB_K=1.0;
uniform float FLOOR_R=.1;
'''
VERTEX='''varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
'''
FRAG='''void fragment(){
 vec3 cp=CAMERA_POSITION_WORLD;vec3 eye=vec3(cp.x,-cp.z,cp.y);
 vec3 w=v_w;vec3 V=normalize(eye-w);vec3 N=normalize(v_n);if(dot(V,N)<0.)N=-N;
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,alpha=1.,rf=0.,bl=.06;
 surface(w,v_n,UV,v_k,TIME,eye,V,N,base,emit,gloss,sh,alpha,rf,bl);
'''
OUT={
 'place_altair':('render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;',FRAG+''' ALBEDO=lin(clamp(base,0.,1.));
 // the pinlight pools (the page's light map from above) and its faint blue lift away from the bar, as light the surface gives back
 float lift=1.+2.6*max(smoothstep(1.2,-1.6,w.x),smoothstep(15.,18.,w.y));
 vec3 lit=texture(pool,(w.xy-PO)/PS).rgb*1.5*max(N.z*.85+.15,0.)*POOL_K+vec3(.010,.014,.030)*lift*AMB_K;
 EMISSION=lin(1.-exp(-(emit+base*lit)*1.5))*EMIT_K;
 vec3 ng=vec3(N.x,N.z,-N.y);NORMAL=normalize((VIEW_MATRIX*vec4(ng,0.)).xyz);
 ROUGHNESS=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-min(gloss,1.)),.04,1.):.9;
 if(v_k==41)ROUGHNESS=FLOOR_R;
 SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.15;
}
'''),
 'place_altair_add':('render_mode blend_add,cull_disabled,depth_draw_never,unshaded;',FRAG+''' ALBEDO=lin(1.-exp(-emit*1.5))*EMIT_K;
}
'''),
}
for name,(mode,frag) in OUT.items():
    code='// made by tools/port_altair.py from assets/places/altair/world.frag -- edit the generator, not this file\nshader_type spatial;\n'+mode+'\n'+COMMON+head.strip()+'\n'+VERTEX+fn+frag
    code=int_vec_args(unshadow(code))
    Path(f'shaders/{name}.gdshader').write_text(code);print(name,len(code))
print('see.glb',len(v),'vertices added')
