"""motion-hood: stick-figure preview of castkit/perch.py's moves over the 911's nose (side and front), python3 -B pv.py <out.png> [model] [cx] [seat...]"""
import sys,json;from pathlib import Path
R0=Path(__file__).resolve().parents[4];sys.path.insert(0,str(R0/'castkit'));sys.path.insert(0,str(R0/'entercar/src'))
import numpy as np,race,perch
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
race.MODELS=Path('/Users/johnpaulroche/Documents/Codex/2026-12-21/new-chat-3/Cast/Playground/Models')
out=sys.argv[1];model=sys.argv[2] if len(sys.argv)>2 else '01_VeraMoretti_Night';cx=float(sys.argv[3]) if len(sys.argv)>3 else -.3
cfg=json.loads(sys.argv[4]) if len(sys.argv)>4 else {}
SY=1.92                                    # the seat point's y on the car (Virgo HOOD.s, the car at s 0)
s=race.body(model);B=race.B
def frames(c,n):S,T=s.g.skin(c,n);G=B@S[...,:3]@B.T;return G,np.einsum('fjab,jb->fja',G,s.p)+S[...,3]@B.T,float(T)
cap=[];one=lambda G,T:cap.append(T.copy()) or 0
mv=perch.moves(s,race.__dict__,frames,one,**{'seat':.68,**{k:v for k,v in cfg.items() if k!='lift'}})
# the car: the 911's surface near x = cx (rig, game/media)
from carlib import load
P=np.concatenate([q[2] for q in load() if q[0] in (10,11) and q[1]=='s']);cen=P.mean(1)
band=lambda x0,w=.03:cen[abs(cen[:,0]-x0)<w]
lift=float(cfg.get('lift',0))
bones=[(s.par[j],j) for j in range(1,len(s.n)) if s.par[j]>0 and not any(t in s.n[j] for t in ('Pony','Brow','Lid','Jaw','Forelock','Visor','Index','Middle','Ring','Little','Thumb'))]
fig,ax=plt.subplots(2,3,figsize=(18,10))
picks=[('hood a0',cap[0]),('hood a.5',cap[15]),('on 0',cap[30]),('on .3',cap[30+9]),('on .55',cap[30+17]),('on .8',cap[30+25])]
for a,(t,T) in zip(ax.ravel(),picks):
    b=band(cx+0.)
    a.scatter(b[:,1],b[:,2],s=1,c='#c33');a.set_aspect('equal');a.set_xlim(1.0,3.0);a.set_ylim(-.05,1.7);a.set_title(t);a.axhline(0,c='k')
    for p,j in bones:
        d=s.n[j];col='b' if d.endswith('.L') else 'g' if d.endswith('.R') else 'k'
        a.plot([T[p,1]+SY,T[j,1]+SY],[T[p,2]+lift,T[j,2]+lift],c=col,lw=2)
plt.tight_layout();plt.savefig(out,dpi=60)
# front view of the perch
fig,a=plt.subplots(1,2,figsize=(14,7));T=cap[0]
for ax_,yy in zip(a,(1.66,2.0)):
    b=cen[abs(cen[:,1]-yy)<.03];ax_.scatter(b[:,0],b[:,2],s=1,c='#c33');ax_.set_aspect('equal');ax_.set_xlim(-1,1);ax_.set_ylim(0,1.6);ax_.set_title('front, car section y %.2f'%yy)
    for p,j in bones:
        d=s.n[j];col='b' if d.endswith('.L') else 'g' if d.endswith('.R') else 'k';ax_.plot([T[p,0]+cx,T[j,0]+cx],[T[p,2]+lift,T[j,2]+lift],c=col,lw=2)
plt.tight_layout();plt.savefig(out.replace('.png','-front.png'),dpi=60)
print('hip',cap[0][s.i['Hips']].round(3),'ankles',cap[0][s.i['Foot.L']].round(3),cap[0][s.i['Foot.R']].round(3),'wrists',cap[0][s.i['Hand.L']].round(3),cap[0][s.i['Hand.R']].round(3))
