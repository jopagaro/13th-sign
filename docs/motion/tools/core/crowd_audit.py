# motion-core audit: measures the crowd path (opening/people/crowd/crowd.js + the per-page animate()) on a forged set, numerically.
#   python3 -B docs/motion/tools/core/crowd_audit.py [opening/people/cast/s]
import json,sys,numpy as np
base=sys.argv[1] if len(sys.argv)>1 else 'opening/people/cast/s'
I=json.load(open(base+'.json'));NB=I['bones'];A=np.fromfile(base+'.anim','<f4').reshape(-1,NB,3,4).astype(float)
N=I['bone_names'];ix={n:i for i,n in enumerate(N)};bind=np.array(I['bind']);SC=1.088;tall=1.0
def clip(n):s,k=I['clips'][n];return A[s:s+k]
def joints(M):return np.einsum('...jab,jb->...ja',M[...,:3],bind)+M[...,3]
def sample(n,ph):                                       # crowd.js sampleW: linear in matrices between frames
    C=clip(n);k=len(C);f=(ph%1)*k;i=int(np.floor(f))%k;j=(i+1)%k;t=f-np.floor(f);return C[i]*(1-t)+C[j]*t
feet=[ix['Foot.L'],ix['Toe.L'],ix['Foot.R'],ix['Toe.R']]
print('== clips',{k:(v[1],I['dur'][k]) for k,v in I['clips'].items()},'dist',I['dist'])
# 1. where each foot is planted over the phase, walk vs run (does phase 0 mean the same foot in both?)
for n in ('walk','run'):
    C=clip(n);P=joints(C);zL=np.minimum(P[:,ix['Foot.L'],2],P[:,ix['Toe.L'],2]);zR=np.minimum(P[:,ix['Foot.R'],2],P[:,ix['Toe.R'],2]);k=len(C)
    lo=zL.min();onL=zL<lo+.02;onR=zR<zR.min()+.02
    def first(on):
        for f in range(k):
            if on[f] and not on[f-1]:return f/k
    print('%-5s frames %d  left lands at phase %.2f (on %.0f%%), right lands at %.2f; left foot forward-most at %.2f'%(n,k,first(onL),onL.mean()*100,first(onR),P[:,ix['Foot.L'],1].argmin()/k))
# 2. loop seam: the jump from the last frame to the first, against a normal frame step (per bone, degrees)
def ang(Ma,Mb):
    R=np.einsum('...ab,...cb->...ac',Ma[...,:3],Mb[...,:3]);c=(np.trace(R,axis1=-2,axis2=-1)-1)/2;return np.degrees(np.arccos(np.clip(c,-1,1)))
for n in I['clips']:
    C=clip(n);st=ang(C[1:],C[:-1]);seam=ang(C[:1],C[-1:])[0];b=seam.argmax();med=np.median(st.max(1))
    if seam.max()>2*max(med,1):print('   seam %-8s last->first %.1f deg at %s (a normal step is %.1f deg)'%(n,seam.max(),N[b],med))
    big=st.max(1);f=big.argmax()
    if big[f]>4*np.median(big)+2:print('   pop  %-8s frame %d->%d %.1f deg at %s (median step %.1f)'%(n,f,f+1,big[f],N[st[f].argmax()],np.median(big)))
# 3. shrink: linear blend of matrices of two clips at one phase (walk/run blend, idle/walk) -> det^(1/3) of the bone's 3x3
def shrink(a,b,w,phs):
    out=[]
    for ph in phs:
        M=sample(a,ph)*(1-w)+sample(b,ph)*w;R=M[:,:,:3];d=np.cbrt(np.linalg.det(R));out.append(d)
    out=np.array(out);j=out.min(0).argmin();return out.min(),N[j]
for a,b in (('walk','run'),('idle','walk'),('stand','walk'),('idle','talk'),('walk','sit')):
    s,j=shrink(a,b,.5,np.linspace(0,1,24,endpoint=False));print('   50%% %s/%s blend: smallest bone scale %.3f (%s)  -> %.0f%% volume loss'%(a,b,s,j,(1-s**3)*100))
# 4. foot slip of the per-page animate(): WALK=1.35, RUN=4, ww=v/(WALK*.55) below walk, ph+=dt*max(v,.35)/stride, w eased at 10/s (steady state here)
WALK,RUN=1.35,4.0;DW=I['dist']['walk']*SC*tall;DR=I['dist']['run']*SC*tall
def pose(v,ph,idle_t=0.):
    wr=np.clip((v-WALK)/(RUN-WALK),0,1);ww=np.clip(v/(WALK*.55),0,1) if v<WALK else 1-wr;w=[1-ww-wr,ww,wr];s=sum(w)
    M=np.zeros((NB,3,4))
    if w[0]>0:M+=w[0]/s*sample('idle',idle_t)
    M+=w[1]/s*sample('walk',ph)+w[2]/s*sample('run',ph);return M,wr
print('== foot slip of the crowd walk at steady speed (planted = the lower shoe, while it is within 2 cm of its lowest)')
rows=[]
for v in (.15,.3,.5,.75,1.0,1.2,1.35,1.8,2.4,3.0,4.0,5.0):
    dt=1/120;ph=0;x=0;Ps=[];T=2.4
    for f in range(int(T/dt)):
        wr=np.clip((v-WALK)/(RUN-WALK),0,1);M,_=pose(v,ph);J=joints(M)*SC*tall;J[:,1]-=x      # x: metres travelled forward (-y)
        Ps.append(J[feet]);ph+=dt*max(v,.35)/(DW*(1-wr)+DR*wr);x+=v*dt
    Ps=np.array(Ps);z=np.stack([Ps[:,0:2,2].min(1),Ps[:,2:4,2].min(1)],1);low=z.argmin(1);fz=z.min()
    sl=[]
    for f in range(1,len(Ps)):
        k=low[f]
        if z[f,k]<fz+.02 and low[f-1]==k:a=Ps[f,2*k:2*k+2,:2].mean(0);b=Ps[f-1,2*k:2*k+2,:2].mean(0);sl.append(np.hypot(*(a-b))/dt)
    sl=np.array(sl);rows.append((v,np.median(sl),np.percentile(sl,90)))
    print('   v %.2f m/s: planted shoe slides median %.2f m/s, 90%% %.2f m/s  (%.0f%% of the speed)  cadence %.2f steps/s'%(v,np.median(sl),np.percentile(sl,90),100*np.median(sl)/v,2*max(v,.35)/(DW*(1-np.clip((v-WALK)/(RUN-WALK),0,1))+DR*np.clip((v-WALK)/(RUN-WALK),0,1))))
print('   natural cadence of the clips: walk %.2f steps/s at %.2f m/s, jog %.2f steps/s at %.2f m/s'%(2/I['dur']['walk'],DW/I['dur']['walk'],2/I['dur']['run'],DR/I['dur']['run']))
