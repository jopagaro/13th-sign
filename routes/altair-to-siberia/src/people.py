"""People for the pavements. The women and men of the Siberia crowd (siberia/media f.* and m.*: Microsoft Rocketbox, VALID and CC0 sources, see
CREDITS.md), each in one outfit, thinned out, with the colours baked into the points and the bones kept, so that they can stand, talk and walk.
Written to media/cars.bin after the town car that is copied from racekit/media; media/cars.json lists both ("crowd" is taken out by world.js).
Run from the route folder:  python3 src/people.py      (numpy and PIL only)"""
import numpy as np,json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[3];src=root/'siberia'/'media';out=Path(__file__).resolve().parents[1]/'media'
CLIPS={'f':['idle','stand','talk','walk'],'m':['idle','stand','talk','walk','sit','lean']};STEP=2
blob=bytearray()
def put(b):
    while len(blob)%4:blob.append(0)
    a=len(blob);blob.extend(b);return a
parts={};crowd={'clips':{},'people':{}}
class Model:
    def __init__(s,key,image):
        s.key=key;s.info=json.loads((src/(key+'.json')).read_text());raw=np.fromfile(src/(key+'.bin'),np.uint8);n=s.info['verts']
        v=raw[:n*32].reshape(n,32);s.P=v[:,:12].copy().view('<f4').reshape(n,3).astype(float);s.N=v[:,12:15].copy().view(np.int8).astype(float)/127
        s.uv=v[:,16:20].copy().view('<u2').reshape(n,2)/65535;s.bi=v[:,20:24];s.bw=v[:,24:28]/255.;s.mat=v[:,28].astype(int);s.ao=v[:,29]/255.;s.g=v[:,30]/255.;s.pt=v[:,31]/255.
        s.tri=raw[n*32:].copy().view('<u4').astype(int)
        im=Image.open(src/image).convert('RGBA');at=np.asarray(im).astype(float)/255
        s.tex=at[np.clip((s.uv[:,1]*at.shape[0]).astype(int),0,at.shape[0]-1),np.clip((s.uv[:,0]*at.shape[1]).astype(int),0,at.shape[1]-1)]
        # the clips this road uses, every second frame, as 16-bit numbers in 1/8192
        A=np.fromfile(src/(key+'.anim'),'<f4').reshape(-1,s.info['bones'],12);f=0;F=[];c={}
        for k in CLIPS[key]:
            a,l=s.info['clips'][k];t=A[a:a+l:STEP];c[k]=[f,len(t),s.info['dur'][k]];f+=len(t);F.append(t)
        F=np.concatenate(F);assert abs(F).max()<4;crowd['clips'][key]={'at':put(np.round(F*8192).astype('<i2').tobytes()),'frames':f,'bones':s.info['bones'],'list':c,'stride':s.info['dist']['walk']}
    def colours(s,L,face,hair):
        n=len(s.P);m=s.mat;sd=(1-s.ao)[:,None];q=s.tex[:,:3];c=np.tile([.1,.1,.1],(n,1)).astype(float);V=lambda k:np.array(L[k],float);sk=np.array(face['skin']);k=lambda i:m==i
        if s.key=='f':
            c[k(5)]=(sk*sd**np.array([.55,.85,.95]))[k(5)]
            a=np.clip(s.tex[:,3:]*2-1,0,1);c[k(1)]=(np.array([.05,.034,.026])*hair*(1-a)+q*a)[k(1)]
            c[k(2)]=(q*hair*(.3+.7*sd))[k(2)];c[k(3)]=q[k(3)]*.8
            for i,w in((6,'sweater'),(8,'trousers')):c[k(i)]=(V(w)*(.45+.55*sd))[k(i)]
        else:
            f=(q[:,:1]*2)**1.25;p=s.pt[:,None]
            cl=V('sweater')*(1-q[:,1:2])+V('trousers')*q[:,1:2];cl=cl*(1-q[:,2:3])+V('shirt')*q[:,2:3];cl=np.where(p>.5,V('metal'),cl)
            for i in(6,8):c[k(i)]=(cl*f+.0035*f)[k(i)]
            b=sk*(.2+.8*np.where(p>.5,1,f));b=b*(b*.35+.72)*sd;c[k(5)]=b[k(5)]
            b=q*(1-p)+sk*p;b=b*(b*.35+.72)*sd;c[k(1)]=b[k(1)];c[k(3)]=q[k(3)]*.66
        c[k(9)]=(V('shoe')*sd)[k(9)];c[k(11)]=V('metal')*.55
        return np.clip(c,0,1)
    def person(s,name,look,**o):
        I=s.info;L={'shirt':[.5]*3,**I['looks'][look],**o};face=I['faces'][L['face']];hair=np.array(L.get('hair',[1,1,1]));R=[I['outfits'][L['outfit']],face['range']]+([I['hairdos'][L['hairdo']]] if s.key=='f' else [])
        T=np.concatenate([s.tri[a:a+b] for a,b in R]).reshape(-1,3);col=s.colours(L,face,hair)
        use=np.unique(T);head=np.zeros(len(s.P),bool);a,b=face['range'];head[s.tri[a:a+b]]=1
        m=s.mat;size=np.where(m==2,.024,np.where(head,.0115,np.where(m==5,.015,.023)))
        key=np.concatenate([np.floor(s.P/size[:,None]).astype(int),m[:,None],(s.N[:,1:2]>0).astype(int)],1)[use]
        _,first,inv,cnt=np.unique(key,axis=0,return_index=True,return_inverse=True,return_counts=True);inv=inv.ravel();K=len(cnt)
        av=lambda x:np.stack([np.bincount(inv,x[use][:,i],K)/cnt for i in range(x.shape[1])],1)
        p,n,c=av(s.P),av(s.N),av(col);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);rep=use[first]
        back=np.zeros(len(s.P),int);back[use]=inv;T=back[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];_,u=np.unique(np.sort(T,1),axis=0,return_index=True);T=T[np.sort(u)]
        if K>65535:raise SystemExit('too many points')
        v=np.zeros((K,20),np.uint8);v[:,:6]=np.round(p*9000).astype('<i2').view(np.uint8).reshape(-1,6);v[:,6:9]=np.round(n*127).astype(np.int8).view(np.uint8)
        v[:,9]=np.isin(m[rep],(2,)).astype(int)+2*np.isin(m[rep],(9,11)).astype(int)
        v[:,10:13]=np.round(np.sqrt(c)*255)                                   # square root: the darks keep their steps
        bw=s.bw[rep];o4=np.argsort(-bw,1)[:,:3];w=np.take_along_axis(bw,o4,1);w/=w.sum(1,keepdims=True);v[:,13:16]=np.take_along_axis(s.bi[rep],o4,1);v[:,16:19]=np.round(w*255)
        crowd['people'][name]={'set':s.key,'v':[put(v.tobytes()),K],'i':[put(T.astype('<u2').tobytes()),T.size],'tall':L.get('tall',1)};print(name,K,'points',len(T),'triangles')
W=Model('f','f.png');M=Model('m','m.jpg')
W.person('w1','waves_lbd',sweater=[.05,.05,.06]);W.person('w2','club_jeans');W.person('w3','club_silver',sweater=[.2,.05,.07]);W.person('w4','club_black',sweater=[.06,.09,.08]);W.person('w5','club_cobalt',sweater=[.02,.045,.16])
M.person('m1','charcoal_blazer');M.person('m2','navy_blazer');M.person('m3','slate_knit');M.person('m4','grey_blazer');M.person('m5','brown_blazer');M.person('m6','black_knit',face=2,sweater=[.2,.17,.12]);M.person('m7','wine_shirt',face=5)
M.person('door','charcoal_blazer',outfit='suit',face=10,sweater=[.014,.014,.018],trousers=[.014,.014,.018],shirt=[.3,.3,.32],tall=1.07)
o=json.loads((root/'racekit/media/cars.json').read_text())['towncar'];B=(root/'racekit/media/cars.bin').read_bytes()
a=put(B[o['v'][0]:o['v'][0]+18*o['v'][1]]);c=o['i'];b=put(B[c[0]:c[0]+4*(c[1]+c[2])]);parts['towncar']={'v':[a,o['v'][1]],'i':[b,c[1],c[2]]};parts['crowd']=crowd
(out/'cars.bin').write_bytes(bytes(blob));(out/'cars.json').write_text(json.dumps(parts,separators=(',',':')));print(len(blob)//1024,'kB')
