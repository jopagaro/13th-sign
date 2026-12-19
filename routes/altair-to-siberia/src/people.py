"""Standing figures for the pavements: the game's own hero posed from his animation clips, thinned out and written as static meshes in the
kit's street-car format (media/cars.json + cars.bin), next to the long black town car copied from racekit/media.
Run from the route folder:  python3 src/people.py      (numpy and PIL only)"""
import numpy as np,json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[3];src=root/'siberia'/'media';out=Path(__file__).resolve().parents[1]/'media'
info=json.loads((src/'hero.json').read_text());raw=np.fromfile(src/'hero.bin',np.uint8);n=info['verts']
v=raw[:n*32].reshape(n,32)
P=v[:,:12].copy().view('<f4').reshape(n,3).astype(float);N=v[:,12:15].copy().view(np.int8).astype(float)/127
uv=v[:,16:20].copy().view('<u2').reshape(n,2)/65535;bi=v[:,20:24];bw=v[:,24:28]/255.;bw/=bw.sum(1,keepdims=True);mt=v[:,28]
tri=raw[n*32:].copy().view('<u4').reshape(-1,3).astype(int)
anim=np.fromfile(src/'hero.anim','<f4').reshape(-1,19,3,4)
at=np.asarray(Image.open(src/'hero.png').convert('RGB')).astype(float)/255
px=at[np.clip((uv[:,1]*at.shape[0]).astype(int),0,at.shape[0]-1),np.clip((uv[:,0]*at.shape[1]).astype(int),0,at.shape[1]-1)]
col=np.zeros((n,3));mat=np.zeros(n,int)
for k,c,m in[(1,None,0),(2,None,0),(3,(.12,.09,.08),0),(4,(.4,.35,.2),0),(5,(.62,.385,.25),0),(6,(.5,.5,.5),4),(7,(.75,.75,.78),0),(8,(.075,.08,.10),0),(9,(.07,.05,.045),1),(10,(.03,.03,.03),0),(11,(.6,.6,.62),2)]:
    s=mt==k;col[s]=px[s] if c is None else c;mat[s]=m
col[mt==2]*=.55
parts={}
blob=bytearray()
def add(name,pos,nor,color,material,T):
    m=np.zeros((len(pos),18),np.uint8)
    m[:,:6]=np.round(pos*9000).astype('<i2').view(np.uint8).reshape(-1,6)
    m[:,6:9]=np.round(nor*127).astype(np.int8).view(np.uint8);m[:,14:17]=np.clip(np.round(color*255),0,255);m[:,17]=material
    while len(blob)%4:blob.append(0)
    a=len(blob);blob.extend(m.tobytes())
    while len(blob)%4:blob.append(0)
    b=len(blob);blob.extend(T.astype('<u4').tobytes());parts[name]={'v':[a,len(pos)],'i':[b,T.size,0]};print(name,len(pos),'verts',len(T),'tris')
def pose(name,clip,f,flip=False):
    M=anim[info['clips'][clip][0]+int(f*info['clips'][clip][1])]
    B=(M[bi]*bw[:,:,None,None]).sum(1)
    p=np.einsum('nij,nj->ni',B[:,:,:3],P)+B[:,:,3];q=np.einsum('nij,nj->ni',B[:,:,:3],N)
    p[:,0]-=1.25;p[:,2]+=.238;p*=1.088;p[:,:2]*=-1;q[:,:2]*=-1
    T=tri.copy()
    if flip:p[:,0]*=-1;q[:,0]*=-1;T=T[:,::-1]
    # hair cards are many thin sheets: keep the skull cap and drop every other card, the rest is welded on a grid
    size=np.where(np.isin(mt,(1,3)),.013,np.where(mt==2,.032,np.where(mt==5,.016,.027)))
    key=np.concatenate([np.floor(p/size[:,None]).astype(int),mt[:,None].astype(int)],1)
    _,inv,cnt=np.unique(key,axis=0,return_inverse=True,return_counts=True);inv=inv.ravel();K=len(cnt)
    av=lambda a:np.stack([np.bincount(inv,a[:,i],K)/cnt for i in range(a.shape[1])],1)
    pp,nn,cc=av(p),av(q),av(col);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
    kk=np.zeros(K,int);kk[inv]=mat
    T=inv[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    _,u=np.unique(np.sort(T,1),axis=0,return_index=True);T=T[np.sort(u)]
    pp[:,2]-=pp[:,2].min() if clip!='sit' else 0
    add(name,pp,nn,cc,kk,T)
pose('man_idle','idle',.1);pose('man_talk','talk',.25);pose('man_tell','talk',.62,True);pose('man_walk','walk',.2);pose('man_wait','idle',.6,True);pose('man_sit','sit',.3)
o=json.loads((root/'racekit/media/cars.json').read_text())['towncar'];B=(root/'racekit/media/cars.bin').read_bytes()
while len(blob)%4:blob.append(0)
a=len(blob);blob.extend(B[o['v'][0]:o['v'][0]+18*o['v'][1]])
while len(blob)%4:blob.append(0)
b=len(blob);c=o['i'];blob.extend(B[c[0]:c[0]+4*(c[1]+c[2])]);parts['towncar']={'v':[a,o['v'][1]],'i':[b,c[1],c[2]]}
(out/'cars.bin').write_bytes(bytes(blob));(out/'cars.json').write_text(json.dumps(parts));print(len(blob)//1024,'kB')
