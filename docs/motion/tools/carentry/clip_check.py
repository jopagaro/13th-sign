# motion-core: every clip of Eli's motion library (opening/people/motion: castkit/moves.py output) checked for pops, loop seams, wrist twist and knee bends
import json,numpy as np
import sys;D=(sys.argv[1] if len(sys.argv)>1 else 'opening/people/motion').rstrip('/')+'/';M=json.load(open(D+'motion.json'));S=json.load(open(D+'skeleton.json'));raw=np.fromfile(D+'motion.bin','<i2').reshape(-1,171).astype(float)
B=S['bones'];par=S['parents'];bind=np.array(S['bind']);ix={n:i for i,n in enumerate(B)}
def q2m(q):x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def fk(q,o):
    L=q2m(q);R=L.copy();P=np.zeros(q.shape[:-1]+(3,));P[:,0]=bind[0]+o
    for b in range(1,42):p=par[b];R[:,b]=R[:,p]@L[:,b];P[:,b]=P[:,p]+np.einsum('fab,b->fa',R[:,p],bind[b]-bind[p])
    return R,P
ang=lambda a,b:np.degrees(np.arccos(np.clip((a*b).sum(-1)/np.linalg.norm(a,axis=-1)/np.linalg.norm(b,axis=-1),-1,1)))
print('%-11s %4s %5s | %-22s | %-18s | knee bend min/max L R | wrist twist max L R'%('clip','n','fps','worst frame step (deg)','loop seam'))
for n,c in M['clips'].items():
    x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4)/32767;q/=np.linalg.norm(q,axis=-1,keepdims=True);o=x[:,168:]/20000;R,P=fk(q,o)
    d=np.abs((q[1:]*q[:-1]).sum(-1));st=np.degrees(2*np.arccos(np.clip(d,0,1)))*(c['fps']/60);w=st.max(1);f=w.argmax();med=np.median(w)
    seam='';
    if c.get('loop'):s=np.degrees(2*np.arccos(np.clip(np.abs((q[0]*q[-1]).sum(-1)),0,1))).max()*(c['fps']/60);seam='%.1f'%s+(' !' if s>3*max(med,.5) else '')
    kn=[];tw=[]
    for s_ in 'lr':
        th,ca,fo,ha,mi=ix['thigh_'+s_],ix['calf_'+s_],ix['foot_'+s_],ix['hand_'+s_],ix['middle_01_'+s_]
        kn.append(ang(P[:,ca]-P[:,th],P[:,fo]-P[:,ca]))
        # twist of the hand about the forearm, from the bind: the hand's own rotation relative to the forearm, measured about the forearm axis
        la=ix['lowerarm_'+s_];ax=bind[ha]-bind[la];ax/=np.linalg.norm(ax)
        # swing-twist: twist angle = 2*atan2(dot(v,axis), w) of the local quaternion of the hand
        lq=q[:,ha];t=np.degrees(2*np.arctan2(lq[:,:3]@ax,lq[:,3]));t=(t+180)%360-180;tw.append(np.abs(t).max())
    print('%-11s %4d %5.1f | %5.1f @%3d %-9s (med %.1f) | %-18s | %3.0f/%3.0f %3.0f/%3.0f | %3.0f %3.0f'%(n,c['n'],c['fps'],w[f],f,B[st[f].argmax()],med,seam,kn[0].min(),kn[0].max(),kn[1].min(),kn[1].max(),tw[0],tw[1]))
