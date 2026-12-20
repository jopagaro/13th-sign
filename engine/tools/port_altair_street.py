"""The street outside Altair -> Godot. Run after tools/dump_altair.mjs and `python3 tools/capture_glb.py altair_street 24`:
python3 tools/port_altair_street.py
1. assets/places/altair_street/scene.json: the lamps as the page set them (LC is rgb + a 'downward only' weight here, four floats a lamp;
   the four lamps of the parked cars' lights are left out, and the one lamp standing inside the block behind Altair's
   front, x 17.5, which the web's wrapped lighting let shine through the black glass), the parked cars (cars: as place_scene.gd reads them, plus 'asset', the
   engine/assets/cars name), start (beside the Porsche, where he stands once he has shut its door), and the door, the valet bay and
   the people as data.
2. shaders/place_altair_street.gdshader: the web's surfaces word for word (wet asphalt with its lines and the valet box, pavement,
   kerbs, granite and black glass of Altair's front, the studded door, the neon, the far facades and their windows, the sky dome)
   handed to Godot's lighting: base -> ALBEDO, emit -> EMISSION, gloss/shininess -> ROUGHNESS/SPECULAR; wet ground is made smooth
   so SSR shows the street in it. The street's painted surroundings (envc) stay as a little emission on polished things.
   The web's lamps, the door-gap light, people and car blobs, mirror pass, lamp streaks and grade are left out.
Then run tools/relocate.py on the shader."""
import re,sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from glslport import unshadow,int_vec_args
dst=Path('assets/places/altair_street')
S=json.load(open(dst/'scene.json'))
C=json.load(open('assets/capture/altair_street/capture.json'));U={k:{'f':u['f'],'v':u['v'][-1]} for k,u in C['progs']['24']['uni'].items()}   # as the page set them (scene.json is trimmed below, so this can run again)
# ---- 1. scene.json
L=np.array(U['L']['v'],float).reshape(-1,4);LC=np.array(U['LC']['v'],float).reshape(-1,4)
S['lamps']=[{'p':l[:3].round(3).tolist(),'i':round(l[3],3),'c':c[:3].round(3).tolist(),'down':round(c[3],2)} for l,c in zip(L,LC) if l[3]>.05 and l[0]<12.2]
S['uniforms']={k:v for k,v in U.items() if k in ('DRY',)}
S['samplers']={k:v for k,v in S['samplers'].items() if k=='decor'}
if (dst/'refl.png').exists():(dst/'refl.png').unlink()
PX=4.52;PI=np.pi
cars=[('porsche','e911',PX,21.5,0,[-1,0,0]),('aria','aria',PX,12.3,0,[.95,.10,.07]),
 ('suv','offroad',PX+.02,4.9,0,[.03,.07,.05]),('towncar','saloon',PX,31.6,0,[.012,.012,.016]),('suv','offroad',PX,38.9,0,[.2,.21,.23]),('sedan','saloon',PX-.03,45.4,0,[.02,.035,.1]),('porsche','e911',PX,55.6,0,[.25,.26,.3]),
 ('sedan','saloon',-PX,8.4,PI,[.018,.018,.022]),('suv','offroad',-PX,15.0,PI,[.3,.3,.32]),('towncar','saloon',-PX+.03,33.6,PI,[.22,.2,.17]),('sedan','saloon',-PX,40.6,PI,[.16,.02,.03]),('suv','offroad',-PX,47.2,PI,[.015,.016,.02]),('porsche','e911',-PX,56.2,PI,[.02,.02,.026]),
 ('sedan','saloon',PX,84,0,[.2,.2,.22]),('suv','offroad',-PX,92,PI,[.05,.05,.06]),('towncar','saloon',PX,97,0,[.02,.02,.03]),('sedan','saloon',-PX,-8,PI,[.25,.25,.27]),('suv','offroad',PX,-4,0,[.02,.02,.03])]
# paint: the web's tint over each car's own colours; [-1,0,0] = the car's own red (the Porsche, as the page shows it)
S['cars']=[{'mesh':m,'asset':a,'x':round(x,3),'y':round(y,3),'h':round(h,4),'paint':p} for m,a,x,y,h,p in cars]
S['bikes']=[{'asset':'d996','x':4.72,'y':17.05,'h':-.62,'lean':.197,'note':"Vera's Ducati on its stand, between the Porsche and Aria's car"}]
S['start']=[3.28,20.5,.96]                  # out of the Porsche, on the road side of it (EnterCar's out mark), as the page begins
S['layout']={
 'kerb_h':.15,'pavement_from_x':5.5,'facade_x':12.1,
 'door':{'outside':[12.1,24.96,.15],'h':1.5708,'width':1.02,'height':2.92,'leaf_hinge':[12.1,24.435],'pull_spot':[10.9,25.05],
   'note':'Altair front door, right leaf of the pair at x=12.1, y 24.44..25.47; walking in = +x. Through it is altair at (.54,-4.6), heading +y'},
 'joins':{'club':'altair','rule':'street (x,y,z) -> club (.54-(y-24.96), -4.6+(x-12.1), z-.15)'},
 'arrival':{'porsche_parked':[PX,21.5,0],'porsche_h':0,'get_in_spot':[3.3,20.95],'get_in_look':[3.702,21.04],
   'aria_car':[PX,12.3,0],'valet_bay':{'c':[4.4,26.4],'half':[1.02,2.05]},
   'note':'the Porsche arrives southbound-lane kerbside facing +y (h 0) at x 4.52; the road runs along y, its centre line x=0, kerbs at |x|=5.5'},
 'people':[{'who':'Aria (outside, after)','x':6.2,'y':19.2,'note':'the street talk is triggered near here once she is out with him'},
   {'who':'doorman / queue','pairs':[[9.55,27.25],[8.25,29.75],[8.85,30.5],[6.55,33.2],[9.08,23.62],[9.0,22.55]]},
   {'who':'across the road','pairs':[[-8.95,19],[-7.5,18.92],[7.35,37.08]]}],
 'mission':{'walk_out':[[7.6,25.1],[3.25,24.55],[3.25,20.96]],'car_spot':[3.3,20.95]}}
json.dump(S,open(dst/'scene.json','w'))
# ---- 2. the shader
src=(dst/'world.frag').read_text()
src=re.sub(r'//[^\n]*','',src);src=re.sub(r'#version[^\n]*\n|precision [^\n]*\n','',src)
head,body=src.split('void main(){',1)
def drop(code,name):
    m=re.search(r'\n[\w ]+?\b'+name+r'\(([^)]*)\)\{',code)
    j=code.index('{',m.start())+1;d=1
    while d:d+={'{':1,'}':-1}.get(code[j],0);j+=1
    return code[:m.start()]+code[j:]
for f in 'gap lights grade'.split():head=drop(head,f)
head=re.sub(r'#define[^\n]*\n','',head)
head=re.sub(r'\nin vec3 w,n;[^\n]*\n','\n',head);head=re.sub(r'\nuniform vec4 L\[NL\][^\n]*\n','\n',head)
head=head.replace('const vec3 FOGC=vec3(.020,.028,.055);','')
for a,b in (('vec2(1,0)','vec2(1.,0.)'),('vec2(0,1)','vec2(0.,1.)'),('vec2(1,1)','vec2(1.,1.)')):head=head.replace(a,b)
surf=body[:body.index(' float ao=abs(N.z)<.5?')]
surf=(surf.replace(' if(mir>.5&&w.z<.004)discard;\n','')
          .replace(' vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;\n','')
          .replace('vec3 base=vec3(.5);float gloss=0.,sh=24.,env=0.,wet=0.,rough=1.,dr=0.;vec3 emit=vec3(0.);','float rough=1.,dr=0.;')
          .replace('frag=vec4(pow(1.-exp(-sky*1.5),vec3(.95)),1.);return;}','emit=sky;base=vec3(0.);sky_=1.;return;}'))
assert 'frag' not in surf and 'chars' not in surf,'web-only things left in the surface'
fn=('void surface(vec3 w,vec3 n,vec2 uv,int k,float tm,vec3 eye,vec3 V,vec3 N,inout vec3 base,inout vec3 emit,inout float gloss,inout float sh,inout float env,inout float wet,inout float sky_){\n'
    +surf+'}\n')
COMMON='''uniform float DRY=0.;
uniform sampler2D decor:source_color,filter_linear_mipmap,repeat_enable;
uniform float EMIT_K=1.5;
uniform float REFL_K=1.0;
uniform float SKY_K=1.0;
'''
VERTEX='''varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=(MODEL_MATRIX*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);
 v_k=int(floor(UV2.x+.5));}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
'''
FRAG='''void fragment(){
 vec3 cp=CAMERA_POSITION_WORLD;vec3 eye=vec3(cp.x,-cp.z,cp.y);
 vec3 w=v_w;vec3 V=normalize(eye-w);vec3 N=normalize(v_n);if(dot(V,N)<0.)N=-N;
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,env=0.,wet=0.,sky_=0.;
 surface(w,v_n,UV,v_k,TIME,eye,V,N,base,emit,gloss,sh,env,wet,sky_);
 // the sky dome stands far off: it neither takes the moon's shadow pass nor gives one
 if(sky_>.5){ALBEDO=vec3(0.);EMISSION=lin(1.-exp(-emit*1.5))*EMIT_K*SKY_K;ROUGHNESS=1.;SPECULAR=0.;}
 else{
 float ao=abs(N.z)<.5?.55+.45*smoothstep(0.,.9,w.z):1.;
 ALBEDO=lin(clamp(base,0.,1.));
 vec3 re=vec3(0.);if(env>0.){float fres=pow(1.-max(dot(V,N),0.),4.);re=envc(reflect(-V,N),v_k==35||v_k==46?.45:v_k==38?.6:0.)*env*(.06+.9*fres)*ao*REFL_K;}
 EMISSION=lin(1.-exp(-(emit+re)*1.5))*EMIT_K;
 AO=ao;AO_LIGHT_AFFECT=.5;
 float r=gloss>0.?clamp(sqrt(2./(sh+2.))+.25*(1.-min(gloss,1.)),.04,1.):.9;
 if(v_k==31||v_k==32)r=mix(.75,.04,wet);
 ROUGHNESS=r;SPECULAR=gloss>0.?.25+.35*min(gloss,1.):.15;}
}
'''
code=('// made by tools/port_altair_street.py from assets/places/altair_street/world.frag -- edit the generator, not this file\nshader_type spatial;\n'
      'render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;\n'+COMMON+head.strip()+'\n'+VERTEX+fn+FRAG)
code=int_vec_args(unshadow(code))
Path('shaders/place_altair_street.gdshader').write_text(code);print('place_altair_street',len(code),'lamps',len(S['lamps']),'cars',len(S['cars']))
