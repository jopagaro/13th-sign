"""Eli's black tie with the bow tie off and the collar open, for the school page: opening/people/eli/o.json, .bin, .morph, .anim, .webp.
Saturday night from Scarlett's "Take it off" to bed (writing/saturday/SCRIPT.md): the same untying as the street races' w_eliopen and eliopen (castkit/race.py untie and openneck),
done on the school's own black tie (castkit/cast.py suit 'x'), so that Virgo's last picture and the school page's first show the same clothes.
   python3 -B opening/people/open.py <folder with the cast's .glb models>          then build the page again (opening/build.py)
people.js wears it as clothes 3 (director.tux===3: opening/satend.js)."""
import sys,io
from pathlib import Path
HERE=Path(__file__).resolve().parent;R=HERE.parent.parent
sys.path.insert(0,str(R/'castkit'));sys.dont_write_bytecode=True
import numpy as np
from PIL import Image
import forge,race
M=Path(sys.argv[1]);name=next(p.stem for p in M.glob('*.glb') if p.stem.endswith('Eli_BlackTie'))
# ---- which corners of the black Gloss are the bow tie: race.untie's test, on the model as castkit/race.py reads it
s=race.Body(M/(name+'.glb'));k=s.g.over[0,0];h=s.p[s.i['Head']];prims=s.g.g['meshes'][0]['primitives'];TIE={}
for pi,q in enumerate(s.pieces):
    if q['name']!='Gloss':continue
    c=race.parts(q);tie=np.zeros(len(c),bool)
    for u in np.unique(c):
        m=c==u;lo,hi=q['P'][m].min(0),q['P'][m].max(0)
        if lo[2]>h[2]-.2*k and hi[2]<h[2]-.08*k and lo[1]>.07*k and max(-lo[0],hi[0])<.08*k:tie|=m
    if tie.any():TIE[prims[pi]['indices']]=tie
assert TIE,'no bow tie found'
# ---- the suit's picture (the painted bow tie on the shirt front): its bytes in the file, to know it when forge opens it
g=s.g;NECK=set()
for p in prims:
    m=g.g['materials'][p['material']];pb=m['pbrMetallicRoughness']
    if m['name'].startswith('Midnight') and 'baseColorTexture' in pb:
        v=g.g['bufferViews'][g.g['images'][g.g['textures'][pb['baseColorTexture']['index']]['source']]['bufferView']];NECK.add(bytes(g.b[g.o+v.get('byteOffset',0):][:v['byteLength']]))
assert NECK,'no suit picture found'
class Untied(forge.Glb):
    """the model as forge reads it, with the bow tie's triangles left out"""
    def acc(s,i):
        a=super().acc(i)
        if i in TIE:t=a[:,0].astype(int).reshape(-1,3);a=t[~TIE[i][t].any(1)].reshape(-1,1).astype(a.dtype)
        return a
class Pictures:
    """PIL's Image for forge, except that the suit's picture comes with the collar open"""
    def __getattr__(s,n):return getattr(Image,n)
    def open(s,f,*a,**o):
        raw=f.getvalue() if hasattr(f,'getvalue') else None;im=Image.open(f,*a,**o)
        if raw in NECK:
            alpha=im.getchannel('A') if 'A' in im.getbands() else None
            px=race.openneck(np.asarray(im.convert('RGB'),float)/255);im=Image.fromarray(np.clip(np.round(px*255),0,255).astype(np.uint8),'RGB')
            if alpha:im.putalpha(alpha)
            print('collar opened on the suit\'s picture',im.size)
        return im
forge.Glb=Untied;forge.Image=Pictures()
forge.forge(M,HERE/'eli'/'o',{'eli':name},native={'idle':'Idle','walk':'Walk'},key='e')
