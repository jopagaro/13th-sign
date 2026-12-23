# motion-entry: how far each thigh's roll is from the one its knee's bend plane asks for (the trouser wring), per frame
#   python3 hinge.py <motion folder> clip [clip...]
import json,sys,numpy as np
D=sys.argv[1].rstrip('/')+'/';M=json.load(open(D+'motion.json'));S=json.load(open(D+'skeleton.json'));raw=np.fromfile(D+'motion.bin','<i2').reshape(-1,171).astype(float)
B=S['bones'];bind=np.array(S['bind']);ix={n:i for i,n in enumerate(B)}
def q2m(q):x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def clipq(n):c=M['clips'][n];x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4)/32767;return q/np.linalg.norm(q,axis=-1,keepdims=True)
def plane(q,s):
    t,c,f=ix['thigh_'+s],ix['calf_'+s],ix['foot_'+s];a=bind[c]-bind[t];a/=np.linalg.norm(a);c0=bind[f]-bind[c];c0/=np.linalg.norm(c0)
    d=np.einsum('fab,b->fa',q2m(q[:,c]),c0);n=np.cross(a,d);bend=np.degrees(np.arcsin(np.clip(np.linalg.norm(n,axis=-1),0,1)));bend=np.where((d@a)<0,180-bend,bend)
    return a,n,bend
ref={}
for s in 'lr':
    a,n,bend=plane(clipq('walk'),s);m=n[bend>15].mean(0);m-=a*(m@a);ref[s]=m/np.linalg.norm(m)
for cn in sys.argv[2:]:
    q=clipq(cn);print(cn)
    for s in 'lr':
        a,n,bend=plane(q,s);h=ref[s];nn=n-a[None]*(n@a)[:,None];ang=np.degrees(np.arctan2(np.cross(h,nn)@a,nn@h))
        print(' ',s,' '.join('%d:%d/%d'%(i,b,g) for i,(b,g) in enumerate(zip(bend,ang))))
