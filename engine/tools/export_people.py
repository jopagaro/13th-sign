"""The people of the web game as rigged glTF files, one per look: python3 engine/tools/export_people.py
COLOR_0 keeps the game's own four bytes: material id, shade, gloss, part. The look's colours go into <name>.json."""
import json,sys,io
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).parent));from glb import Glb,split,compact
ROOT=Path(__file__).resolve().parents[2];P=ROOT/'opening/people';OUT=ROOT/'engine/assets/people'
SC=1.088;A=np.array([[1,0,0],[0,0,1],[0,-1,0]],float);OFF=np.array([1.25,0,-.238])
to=lambda p:((np.asarray(p,float)-OFF)*SC)@A.T
SK=json.loads((P/'motion/skeleton.json').read_text())
def quat(R):
    q=np.empty(R.shape[:-2]+(4,));m=R
    K=np.zeros(R.shape[:-2]+(4,4));xx,yy,zz=m[...,0,0],m[...,1,1],m[...,2,2]
    K[...,0,0]=xx-yy-zz;K[...,1,1]=yy-xx-zz;K[...,2,2]=zz-xx-yy;K[...,3,3]=xx+yy+zz
    for a,b,v in[(0,1,m[...,0,1]+m[...,1,0]),(0,2,m[...,0,2]+m[...,2,0]),(1,2,m[...,1,2]+m[...,2,1]),(0,3,m[...,2,1]-m[...,1,2]),(1,3,m[...,0,2]-m[...,2,0]),(2,3,m[...,1,0]-m[...,0,1])]:K[...,a,b]=K[...,b,a]=v
    return np.linalg.eigh(K)[1][...,-1]
def ortho(M):
    u,_,v=np.linalg.svd(M);d=np.sign(np.linalg.det(u@v));u=u.copy();u[...,:,2]*=d[...,None];return u@v
def load(d,k,atlas):
    I=json.loads((P/d/(k+'.json')).read_text());b=(P/d/(k+'.bin')).read_bytes();n=I['verts']
    v=np.frombuffer(b[:n*32],dtype=[('p','<f4',3),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4),('m','u1',4)]);ix=np.frombuffer(b[n*32:],'<u4')
    an=np.frombuffer((P/d/(k+'.anim')).read_bytes(),'<f4').reshape(-1,I['bones'],3,4) if (P/d/(k+'.anim')).exists() else None
    mo=None
    if 'morph' in I:
        mo=np.zeros((n,4,3),'f4');r=np.frombuffer((P/d/(k+'.morph')).read_bytes(),'i1').reshape(-1,4,4);at=I['morph']['at'];mo[at:at+len(r)]=r[...,:3]/127*np.array(I['morph']['scale'])[None,:,None]
    return I,v,ix,an,mo,P/d/atlas
def export(S,name,look,clipset=None):
    I,v,ix,an,mo,atlas=S;flat=lambda o:[tuple(x) for x in(o if isinstance(o[0],list) else [o])]
    rs=flat(I['outfits'].get(look.get('outfit')) or next(iter(I['outfits'].values())))+[tuple(I['faces'][look.get('face',0)]['range'])] if look.get('face',0)<len(I['faces']) and I['faces'][look.get('face',0)].get('range') else flat(I['outfits'][look['outfit']])+[tuple(next(f['range'] for f in I['faces'] if f.get('range')))]
    if look.get('hairdo') in I['hairdos']:rs.append(tuple(I['hairdos'][look['hairdo']]))
    for x in look.get('extras',[]):
        if x in I.get('extras',{}):rs.append(tuple(I['extras'][x]))
    t=np.concatenate([ix[a:a+c] for a,c in rs]).reshape(-1,3);g=Glb();prims=[]
    im=Image.open(atlas);buf=io.BytesIO();im.convert('RGBA').save(buf,'PNG');tex=g.image(buf.getvalue(),'image/png')
    for k,q in split(t,v['m'][t[:,2],0]):
        u,i=compact(q);a=v[u];nn=a['n'][:,:3].astype(float);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
        w=a['w'].astype('f4');w/=np.maximum(w.sum(1,keepdims=True),1)
        at=dict(POSITION=g.acc(to(a['p']).astype('f4'),'VEC3',34962,bounds=True),NORMAL=g.acc((nn@A.T).astype('f4'),'VEC3',34962),TEXCOORD_0=g.acc((a['uv']/65535).astype('f4'),'VEC2',34962),
            COLOR_0=g.acc(a['m'].copy(),'VEC4',34962,norm=True),JOINTS_0=g.acc(a['j'].copy(),'VEC4',34962),WEIGHTS_0=g.acc(w,'VEC4',34962))
        pr=dict(attributes=at,indices=g.acc(i,'SCALAR',34963),material=g.material(f'k{k}',doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tex),metallicFactor=0,roughnessFactor=.7)))
        if mo is not None:pr['targets']=[dict(POSITION=g.acc((mo[u,j]*SC@A.T).astype('f4'),'VEC3',bounds=True)) for j in range(4)]
        prims.append(pr)
    me=dict(name=name,primitives=prims)
    if mo is not None:me['extras']=dict(targetNames=I['morph']['keys']);me['weights']=[0]*4
    g.j['meshes'].append(me)
    N=I['bones'];names=I.get('bone_names',SK['bones']);par=[SK['parents'][SK['bones'].index(b)] if b in SK['bones'] else None for b in names]
    par=[(names.index(SK['bones'][p]) if p is not None and p>=0 else -1) for p in par]
    bind=np.array([SK['bind'][SK['bones'].index(b)] if b in SK['bones'] else [1.25,0,0] for b in names])
    if 'tail' in I:
        for q,(b,at) in enumerate(zip(I['tail']['bones'],I['tail']['at'])):bind[b]=at;par[b]=names.index('Head') if q==0 else I['tail']['bones'][q-1]
    hip=names.index('pelvis');par=[(hip if p==-1 and i!=hip else p) for i,p in enumerate(par)]
    B=to(bind);js=[]
    for i in range(N):js.append(g.node(name=names[i],translation=(B[i]-(B[par[i]] if par[i]>=0 else 0)).tolist()))
    for i in range(N):
        c=[js[q] for q in range(N) if par[q]==i]
        if c:g.j['nodes'][js[i]]['children']=c
    inv=np.tile(np.eye(4,dtype='f4'),(N,1,1));inv[:,3,:3]=-B
    g.j['skins']=[dict(joints=js,inverseBindMatrices=g.acc(inv.reshape(N,16),'MAT4'),skeleton=js[hip])]
    body=g.node(name=name,mesh=0,skin=0);g.j['scenes'][0]['nodes']=[g.node(name='Rig',children=[js[hip],body])]
    if an is not None:
        order=[];
        while len(order)<N:order+=[i for i in range(N) if i not in order and(par[i]<0 or par[i] in order)]
        g.j['animations']=[]
        for c,(s,n) in I['clips'].items():
            f=np.concatenate([an[s:s+n],an[s:s+1]]).astype(float);R=ortho(A@f[...,:3]@A.T);Gp=to(np.einsum('fbij,bj->fbi',f[...,:3],bind)+f[...,3])
            ts=g.acc(np.linspace(0,I['dur'].get(c,n/30),n+1).astype('f4'),'SCALAR',bounds=True);sm=[];ch=[]
            for b in range(N):
                p=par[b];L=R[:,b] if p<0 else np.swapaxes(R[:,p],1,2)@R[:,b];q=quat(L)
                for k in range(1,len(q)):
                    if (q[k]*q[k-1]).sum()<0:q[k]*=-1
                sm.append(dict(input=ts,output=g.acc(q.astype('f4'),'VEC4')));ch.append(dict(sampler=len(sm)-1,target=dict(node=js[b],path='rotation')))
                T=Gp[:,b] if p<0 else np.einsum('fji,fj->fi',R[:,p],Gp[:,b]-Gp[:,p])
                if p<0 or np.abs(T-T[0]).max()>.0015 or np.abs(T[0]-(B[b]-B[p])).max()>.0015:sm.append(dict(input=ts,output=g.acc(T.astype('f4'),'VEC3')));ch.append(dict(sampler=len(sm)-1,target=dict(node=js[b],path='translation')))
            g.j['animations'].append(dict(name=c,samplers=sm,channels=ch))
    g.save(OUT/(name+'.glb'));face=I['faces'][look.get('face',0)] if look.get('face',0)<len(I['faces']) else I['faces'][0]
    (OUT/(name+'.json')).write_text(json.dumps(dict(kind=I.get('kind',1),look=look,skin=face.get('skin'),dur=I['dur'],stride={k:d*SC for k,d in I['dist'].items()}),indent=1))
    print(f'{name:14} {len(t):7} triangles {len(prims):2} surfaces height {to(v["p"][np.unique(t)])[:,1].max():.2f} m  {(OUT/(name+".glb")).stat().st_size//1024} kB')
for d,k,a in[('eli','e','e.webp'),('vera','f','f.png'),('cast','s','s.webp'),('cast','t','t.webp')]:
    S=load(d,k,a)
    if S[3] is None:print(d,k,'has no clips of its own here; borrowed from the school set');S=S[:3]+(load('cast','s','s.webp')[3],)+S[4:];S[0]['clips']=json.loads((P/'cast/s.json').read_text())['clips'];S[0]['dur']=json.loads((P/'cast/s.json').read_text())['dur'];S[0]['dist']=json.loads((P/'cast/s.json').read_text())['dist']
    for n,l in S[0]['looks'].items():export(S,n.replace('_uniform',''),l)
