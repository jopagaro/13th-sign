"""python3 strand_fix.py <hero.json> <hero.bin>...: two loose strands of the hero's hair hang across his left eye and read as a scar.
Collapses their triangles to nothing, in place; sizes and counts stay the same, so nothing else has to change."""
import json,sys
import numpy as np
info=json.load(open(sys.argv[1]));nv,ni=info['verts'],info['indices']
for f in sys.argv[2:]:
    d=bytearray(open(f,'rb').read());v=np.frombuffer(d,np.uint8,nv*32).reshape(nv,32);P=v[:,:12].copy().view('<f4').reshape(nv,3);k=v[:,28]
    T=np.frombuffer(d,'<u4',ni,nv*32).reshape(-1,3).copy()
    _,idx=np.unique(np.round(P*1e5).astype(np.int64),axis=0,return_inverse=True);idx=idx.ravel();up=list(range(idx.max()+1))
    def root(i):
        while up[i]!=i:up[i]=up[up[i]];i=up[i]
        return i
    hair=k[T[:,0]]==2
    for a,b,c in T[hair]:
        r=root(idx[a]);up[root(idx[b])]=r;up[root(idx[c])]=root(r)
    hv=np.unique(T[hair]);q=P[hv];sel=hv[(q[:,1]<-.06)&(q[:,2]<1.342)&(q[:,0]>1.265)&(q[:,0]<1.3)];cut={root(idx[i]) for i in sel}
    n=0
    for i in np.where(hair)[0]:
        if root(idx[T[i,0]]) in cut:T[i]=T[i,0];n+=1
    d[nv*32:nv*32+ni*4]=T.astype('<u4').tobytes();open(f,'wb').write(d);print(f,n,'triangles of',ni//3)
