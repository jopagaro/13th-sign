"""A small glTF binary writer: just what the exporters need."""
import json,struct
import numpy as np
F,U32,U8=5126,5125,5121
class Glb:
    def __init__(s):
        s.j=dict(asset=dict(version='2.0',generator='13th-sign export'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[]);s.b=bytearray()
    def view(s,raw,target=None):
        while len(s.b)%4:s.b.append(0)
        v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(raw))
        if target:v['target']=target
        s.b+=raw;s.j['bufferViews'].append(v);return len(s.j['bufferViews'])-1
    def acc(s,a,kind,target=None,norm=False,bounds=False):
        a=np.ascontiguousarray(a);ct={'f':F,'u':{1:U8,2:5123,4:U32}.get(a.dtype.itemsize)}[a.dtype.kind]
        d=dict(bufferView=s.view(a.tobytes(),target),componentType=ct,count=len(a),type=kind)
        if norm:d['normalized']=True
        if bounds:
            m=a.reshape(len(a),-1);d['min']=m.min(0).tolist();d['max']=m.max(0).tolist()
        s.j['accessors'].append(d);return len(s.j['accessors'])-1
    def material(s,name,**k):
        for i,m in enumerate(s.j['materials']):
            if m['name']==name:return i
        s.j['materials'].append(dict(name=name,**k));return len(s.j['materials'])-1
    def node(s,**k):
        s.j['nodes'].append(k);return len(s.j['nodes'])-1
    def image(s,raw,mime):
        s.j.setdefault('images',[]).append(dict(bufferView=s.view(raw),mimeType=mime));s.j.setdefault('textures',[]).append(dict(source=len(s.j['images'])-1));return len(s.j['textures'])-1
    def save(s,path):
        s.j['buffers']=[dict(byteLength=len(s.b))]
        if not s.j['materials']:del s.j['materials']
        t=json.dumps(s.j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);b=bytes(s.b)+b'\0'*(-len(s.b)%4)
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(struct.pack('<III',0x46546C67,2,28+len(t)+len(b))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(b),0x004E4942)+b)
def split(tris,kinds):
    """groups triangles (n,3) by material id (n)"""
    return [(int(k),tris[kinds==k]) for k in np.unique(kinds)]
def compact(tris):
    used,ix=np.unique(tris,return_inverse=True);return used,ix.reshape(-1).astype('u4')
