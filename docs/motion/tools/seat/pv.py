"""motion-seat: stick figures of a set's clips (side and front), with a chair box; python3 -B pv.py <set> <out.png> clip[:frames] ..."""
import sys,json,numpy as np
from pathlib import Path
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
R=Path(__file__).resolve().parents[4];st=R/sys.argv[1];I=json.loads(Path(str(st)+'.json').read_text());B=I['bones'];A=np.fromfile(str(st)+'.anim','<f4').reshape(-1,B,3,4)
N=I['bone_names'];bd=np.array(I['bind']);par=I['parents']
def pose(f):return np.einsum('jab,jb->ja',A[f,:,:,:3],bd)+A[f,:,:,3]
skip=('Pony','Brow','Lid','Jaw','Forelock','Visor','Index','Middle','Ring','Little','Thumb')
bones=[(par[j],j) for j in range(1,B) if par[j]>0 and not any(t in N[j] for t in skip)]
specs=[]
for a in sys.argv[3:]:
    c,_,fr=a.partition(':');s,n=I['clips'][c];fs=[int(x) for x in fr.split(',')] if fr else [0,n//4,n//2,3*n//4,n-1];specs+=[(c,f,s+f) for f in fs if f<n]
fig,ax=plt.subplots(2,len(specs),figsize=(3*len(specs),7))
ax=np.array(ax).reshape(2,-1)
for k,(c,f,g) in enumerate(specs):
    T=pose(g)
    for row,(i,lab) in enumerate(((1,'y (back)'),(0,'x (left)'))):
        a=ax[row,k];a.set_aspect('equal');a.axhline(-.238,c='k',lw=.5)
        if row==0:a.add_patch(plt.Rectangle((.172+.2-.25 if 'seat' in c else .172-.25,-.238),.5,.476,fill=False,ec='#c33'))
        for p,j in bones:
            col='b' if N[j].endswith('.L') else 'g' if N[j].endswith('.R') else 'k';a.plot([T[p,i],T[j,i]],[T[p,2],T[j,2]],c=col,lw=1.6)
        a.set_xlim((-.6,.8) if i==1 else (.75,1.75));a.set_ylim(-.3,1.35);a.set_title(f'{c} {f}',fontsize=8);a.tick_params(labelsize=6)
plt.tight_layout();plt.savefig(sys.argv[2],dpi=55)
