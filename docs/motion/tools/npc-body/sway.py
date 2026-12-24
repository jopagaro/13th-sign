# motion-npc: how much a model's walk sways its hips: pelvis roll (about forward, +y) and side shift (x), over the walk clip
import sys,numpy as np
from pivots import load,T
for m in sys.argv[1:]:
    j,A=load(m);B=j['bones'];c=j['clips']['walk'];pe=B.index('pelvis');ch=B.index('chest')
    roll=[];sx=[];yaw=[];cyaw=[]
    for f in range(c[0],c[0]+c[1]):
        R,t=T(A[f,pe]);roll.append(np.degrees(np.arctan2(R[2,0],R[0,0])));yaw.append(np.degrees(np.arctan2(R[1,0],R[0,0])));sx.append(t[0]+R[0]@[0,0,1])
        R2,_=T(A[f,ch]);cyaw.append(np.degrees(np.arctan2(R2[1,0],R2[0,0])))
    pk=lambda a:(max(a)-min(a))/2
    print('%-14s pelvis roll ±%.1f°  side ±%.1f cm  pelvis yaw ±%.1f°  chest yaw ±%.1f°'%(m,pk(roll),100*pk(sx),pk(yaw),pk(cyaw)))
