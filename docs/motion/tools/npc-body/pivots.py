# motion-npc (wave 3): the joints of a road model (racekit/media/cast/<m>) from its own clips: the point two bones carry alike in every frame
import json,sys,numpy as np
R='/Users/johnpaulroche/coding projects/Racing/wt-master/racekit/media/cast/'
def load(m):
    j=json.load(open(R+m+'.json'));b=open(R+m+'.bin','rb').read()[j['at']:]
    a=np.frombuffer(b,'<i2').astype(float)/8192;NB=len(j['bones']);F=len(a)//(8*NB);return j,a[:F*8*NB].reshape(F,NB,8)
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def T(d):
    r=d[:4]/np.linalg.norm(d[:4]);du=d[4:]/np.linalg.norm(d[:4]);x,y,z,w=r;a,b,c,e=du
    # t = 2 * dual * conj(real)
    t=2*np.array([-e*x+a*w-b*z+c*y,-e*y+a*z+b*w-c*x,-e*z-a*y+b*x+c*w]);return qm(r),t
m=sys.argv[1] if len(sys.argv)>1 else 'w_vera'
j,A=load(m);B=j['bones'];ix=B.index
pairs=[('pelvis','thighL'),('pelvis','thighR'),('thighL','shinL'),('thighR','shinR'),('shinL','footL'),('shinR','footR'),('footL','toeL'),('footR','toeR'),('pelvis','spine'),('spine','chest'),('chest','neck'),('neck','head'),('clavL','uparmL'),('uparmL','foreL'),('foreL','handL'),('chest','clavL')]
for p,c in pairs:
    M=[];V=[]
    for f in range(A.shape[0]):
        Rp,tp=T(A[f,ix(p)]);Rc,tc=T(A[f,ix(c)]);M.append(Rp-Rc);V.append(tc-tp)
    M=np.vstack(M);V=np.concatenate(V);x,res,rk,sv=np.linalg.lstsq(M,V,rcond=None);r=np.sqrt(np.mean((M@x-V)**2))
    print('%-14s'%(p+'>'+c),np.round(x,3),'rms %.4f'%r,'sv',np.round(sv,2))
