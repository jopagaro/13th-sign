# motion-entry: how far each joint moved between two motion libraries, per clip (max over frames, cm), and where
#   python3 diffpos.py <old folder> <new folder> clip...
import json,sys,numpy as np
def lib(D):
    D=D.rstrip('/')+'/';M=json.load(open(D+'motion.json'));S=json.load(open(D+'skeleton.json'));raw=np.fromfile(D+'motion.bin','<i2').reshape(-1,171).astype(float);return M,S,raw
def q2m(q):x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def fk(M,S,raw,n):
    c=M['clips'][n];x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4)/32767;q/=np.linalg.norm(q,axis=-1,keepdims=True);o=x[:,168:]/20000;b=np.array(S['bind']);par=S['parents']
    L=q2m(q);R=L.copy();P=np.zeros(q.shape[:-1]+(3,));P[:,0]=b[0]+o
    for i in range(1,42):p=par[i];R[:,i]=R[:,p]@L[:,i];P[:,i]=P[:,p]+np.einsum('fab,b->fa',R[:,p],b[i]-b[p])
    return P*1.088
A=lib(sys.argv[1]);B=lib(sys.argv[2]);N=A[1]['bones']
for n in sys.argv[3:]:
    d=np.linalg.norm(fk(*A,n)-fk(*B,n),axis=-1)*100;j=d.max(0).argmax();print('%-10s max %.1f cm (%s, frame %d); feet %.1f cm; hands %.1f cm'%(n,d.max(),N[j],d[:,j].argmax(),d[:,[N.index('foot_l'),N.index('foot_r'),N.index('ball_l'),N.index('ball_r')]].max(),d[:,[N.index('hand_l'),N.index('hand_r')]].max()))
