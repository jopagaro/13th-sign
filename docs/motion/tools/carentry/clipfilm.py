# motion-entry: a clip of Eli's library through motion.js (eli_dump.mjs), skinned on his Day look: side, front and 3/4 rows
#   python3 clipfilm.py <motion folder> <carin|carout|stairs> <from s> <to s> <frames> <out.png> [label]
import sys,os,subprocess,numpy as np
sys.path.insert(0,'docs/motion/tools/core');from render import *
SPAN=float(os.environ.get('SPAN',2.0));SZ=tuple(int(v) for v in os.environ.get('SZ','180,240').split(','))
D,sc,a,b,n,out=sys.argv[1:7];lab=sys.argv[7] if len(sys.argv)>7 else ''
S=Set('opening/people/eli/e','eli');NB=S.I['bones'];f='/private/tmp/claude-501/s/562095880547/scratchpad/film_%s.bin'%sc
subprocess.run(['node','docs/motion/tools/carentry/eli_dump.mjs',sc,f,n],check=True,env={**os.environ,'MOTION_DIR':D,'FROM':a,'TO':b})
R=np.fromfile(f,'<f4').reshape(-1,4+NB*12);rows=[[],[],[]];mid=R[len(R)//2]
G=(lambda x,y:0) if sc.startswith('car') else (lambda x,y:0 if y<2 else 1.7 if y>4.6 else np.floor((y-2)/.26+1)*.17)
Ws=[]
for r in R:
    x,y,z,h=r[:4];M=r[4:].reshape(NB,3,4).astype(float);P,N=S.skin(M);Ws.append((place(P,S.tall,x,y,z,h),rot_n(N,h)))
allW=np.concatenate([w for w,_ in Ws]);c=tuple((allW.min(0)+allW.max(0))/2)
for W,Nw in Ws:
    if not sc.startswith('car'):c=(c[0],(W[:,1].min()+W[:,1].max())/2,c[2])
    rows[0].append(draw(S,W,Nw,'side',centre=c,span=SPAN,ground=G,size=SZ))
    rows[1].append(draw(S,W,Nw,'front',centre=c,span=SPAN,ground=G,size=SZ))
    k=np.radians(45);cs,sn=np.cos(k),np.sin(k);C=np.array(c);Q=W-C;W3=np.stack([cs*Q[:,0]-sn*Q[:,1],sn*Q[:,0]+cs*Q[:,1],Q[:,2]],-1)+C;N3=np.stack([cs*Nw[:,0]-sn*Nw[:,1],sn*Nw[:,0]+cs*Nw[:,1],Nw[:,2]],-1)
    rows[2].append(draw(S,W3,N3,'front',centre=c,span=SPAN,size=SZ))
sheet(rows,lab).save(out);print(out)
