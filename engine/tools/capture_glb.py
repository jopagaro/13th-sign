"""Captured web scene (assets/capture/<scene>) -> assets/places/<scene>: place.glb, scene.json, the shader sources and pictures.
python3 tools/capture_glb.py <scene> <world program id> [<props program id>]
World meshes (9 floats: pos3 normal3 uv2 k) go in as UV = uv, UV2 = (k, 0), material 'world'.
Props meshes (9 floats: pos3 normal3 c3) go in as UV = c.xy, UV2 = (c.z, 0), material 'props'. Web axes x,y,z(up) -> Godot x,z,-y.
scene.json: lamps (from the program's L / LC uniforms: xyz + intensity, colour), every other uniform value as the page last set it,
and samplers: uniform name -> picture files (several = layers of an array)."""
import sys,json,re,shutil
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from glb import Glb
scene=sys.argv[1];progs=[int(p) for p in sys.argv[2:]]
src=Path('assets/capture')/scene;dst=Path('assets/places')/scene;dst.mkdir(parents=True,exist_ok=True)
cap=json.load(open(src/'capture.json'))
g=Glb();out={'uniforms':{},'samplers':{},'lamps':[],'programs':{}}
for pi,pid in enumerate(progs):
    kind='world' if pi==0 else 'props'
    P=cap['progs'][str(pid)];vs,fs=P['src'];(dst/f'{kind}.vert').write_text(vs);(dst/f'{kind}.frag').write_text(fs)
    uni=P['uni'];out['programs'][kind]=pid
    for name,u in uni.items():
        if u['f']=='uniform1i' and re.search(r'sampler\w*\s+[^;]*\b'+name+r'\b',fs):
            unit=str(u['v'][0])
            d=next((d for d in cap['draws'] if d['prog']==pid),None)
            tid=d['units'].get(unit) if d else None
            if tid is None:continue
            files=sorted(src.glob(f'tex{tid}_*.png'),key=lambda p:int(p.stem.split('_')[1]))
            names=[]
            for f in files:
                n=f'{name}_{f.stem.split("_")[1]}.png' if len(files)>1 else f'{name}.png'
                shutil.copy(f,dst/n);names.append(n)
            out['samplers'][name]=names
        elif not u['f'].startswith('uniformMatrix'):
            out['uniforms'][name]={'f':u['f'],'v':u['v'][-1] if isinstance(u['v'][-1],list) else u['v'][-1]}
    if 'L' in uni and 'LC' in uni and not out['lamps']:
        L=np.array(uni['L']['v'][-1]).reshape(-1,4);C=np.array(uni['LC']['v'][-1]).reshape(-1,3)
        out['lamps']=[{'p':l[:3].tolist(),'i':float(l[3]),'c':c.tolist()} for l,c in zip(L,C) if l[3]>0]
    for d in cap['draws']:
        if d['prog']!=pid:continue
        raw=np.fromfile(src/f"buf{d['buf']}.bin",'<f4').reshape(-1,9)[d['first']:d['first']+d['count']]
        ok=np.repeat(np.isfinite(raw).all(1).reshape(-1,3).all(1),3);v=raw[ok].copy()
        if not len(v):continue
        pos=np.stack([v[:,0],v[:,2],-v[:,1]],1);nor=np.stack([v[:,3],v[:,5],-v[:,4]],1);nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-6)
        uv=v[:,6:8];uv2=np.stack([v[:,8],np.zeros(len(v))],1) if kind=='world' else np.stack([v[:,8],np.ones(len(v))],1)
        cell=np.floor(pos[0::3,0]/12).astype(int)*1000+np.floor(pos[0::3,2]/12).astype(int)
        for c in np.unique(cell):
            t=np.repeat(cell==c,3)
            at=dict(POSITION=g.acc(pos[t].astype('<f4'),'VEC3',34962,bounds=True),NORMAL=g.acc(nor[t].astype('<f4'),'VEC3',34962),
                TEXCOORD_0=g.acc(uv[t].astype('<f4'),'VEC2',34962),TEXCOORD_1=g.acc(uv2[t].astype('<f4'),'VEC2',34962))
            nm=f"{kind}_{d['buf']}_{c}"
            g.j['meshes'].append(dict(name=nm,primitives=[dict(attributes=at,material=g.material(kind))]))
            g.j['scenes'][0]['nodes'].append(g.node(name=nm,mesh=len(g.j['meshes'])-1))
g.save(dst/'place.glb')
json.dump(out,open(dst/'scene.json','w'))
print(scene,len(g.j['meshes']),'meshes',len(out['lamps']),'lamps','samplers',{k:len(v) for k,v in out['samplers'].items()})
