"""Reads the race demo's 911 (../game/media) and offers the small mesh tools porsche_door.py is built from."""
import json,math,os
from pathlib import Path
import numpy as np
# motion-interior: EC_RIG=<folder with 3d.dat + parts.json> reads another rig (the media/porsche.* of 23 Dec are cut from git d5fd848's, see ../README.md)
here=Path(__file__).resolve().parent.parent;game=Path(os.environ['EC_RIG']) if os.environ.get('EC_RIG') else here.parent/'game'/'media'
VT=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('c','u1',4)])
LETTERS=(16,19)      # the maker's script on the rear panel and deck lid
def load():
    """-> list of (part number, key 's' or 'g', corner positions [T,3,3], normals [T,3,3], colours [T,4])"""
    parts=json.loads((game/'parts.json').read_text());raw=(game/'3d.dat').read_bytes();out=[]
    def world(i):
        m=np.eye(4)
        while i>=0:
            a=parts[i]['m'];l=np.eye(4);l[:3,:3]=np.array(a[:9]).reshape(3,3).T;l[:3,3]=a[9:12];m=l@m;i=parts[i]['p']
        return m
    for i,o in enumerate(parts):
        j=i
        while parts[j]['p']>=0:j=parts[j]['p']
        if j or o['n'].startswith(('Driver','Hero')) or o['n']=='D':continue
        M=world(i)
        for key in 'sg':
            if key not in o:continue
            s,n,cnt=o[key];v=np.frombuffer(raw,VT,n,s);ix=np.frombuffer(raw,'<u2',cnt,s+18*n).reshape(-1,3)
            p=v['p']/9000@M[:3,:3].T+M[:3,3];nn=v['n']/126@M[:3,:3].T;c=v['c'].copy();k=c[:,3];k[k==9]=8;k[k>=10]=1
            if key=='g':c[:,3]=5
            out.append((i,key,p[ix],nn[ix],c[ix[:,0]]))
    return out
def comps(P,C):
    """labels connected pieces (corners welded by position, within one colour)"""
    key=np.c_[np.round(P.reshape(-1,3)*4500).astype(np.int64),np.repeat(C.astype(np.int64)@[1,256,65536,1<<24],3)]
    _,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel().reshape(-1,3);par=np.arange(inv.max()+1)
    while True:
        m=par[inv].min(1);q=par.copy()
        for k in range(3):np.minimum.at(q,inv[:,k],m)
        q=q[q]
        if (q==par).all():break
        par=q
    return np.unique(par[inv[:,0]],return_inverse=True)[1].ravel()
