# Makes lighter copies of the shared street cars (racekit/media/cars.*) by merging vertices on a small grid. Run from the route folder.
import numpy as np,json
src='../../racekit/media/';I=json.load(open(src+'cars.json'));B=open(src+'cars.bin','rb').read()
dt=np.dtype([('p','<i2',3),('n','i1',3),('pad','i1'),('uv','<u2',2),('m','u1',4)]);assert dt.itemsize==18
out=b'';idx={}
for name,o in I.items():
    V=np.frombuffer(B,dt,o['v'][1],o['v'][0]);off,a,b=o['i'];F=np.frombuffer(B,'<u4',a+b,off)
    P=V['p']/9000.;g=.034
    side=np.abs(P[:,2]-.3)<.35
    key=np.concatenate([np.round(P/g).astype(int),np.round(V['n']/127.*1.3).astype(int),V['m'].astype(int)],1)
    _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    W=V[first].copy();cnt=np.bincount(inv)
    for j in range(3):
        W['p'][:,j]=np.round(np.bincount(inv,V['p'][:,j])/cnt);W['n'][:,j]=np.clip(np.bincount(inv,V['n'][:,j].astype(float))/cnt,-127,127)
    def tris(f):
        t=inv[f.reshape(-1,3)];pk=np.round(W['p'][t]/9000./.002).astype(int)
        ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);t=t[ok];s=np.sort(t,1);_,u=np.unique(s,axis=0,return_index=True);return t[np.sort(u)].ravel().astype('<u4')
    A,G=tris(F[:a]),tris(F[a:])
    v0=len(out);out+=W.tobytes();out+=b'\0'*(-len(out)%4);i0=len(out);out+=A.tobytes()+G.tobytes()
    idx[name]={'v':[v0,len(W)],'i':[i0,len(A),len(G)]};print(name,a//3,'->',len(A)//3,'verts',len(W))
open('media/cars.bin','wb').write(out);json.dump(idx,open('media/cars.json','w'));print(len(out))
