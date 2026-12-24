"""motion-hood: stick-figure preview of a perch on the side of Aria's berlinetta (cars/media/aria), her back to the driver's door, the car's centre
0.80 m behind her root (Leo: she at x -3.3, the car at -2.5):  python3 -B pva.py <out.png> '{perch.moves args}'"""
import sys,json;from pathlib import Path
R0=Path(__file__).resolve().parents[4];sys.path.insert(0,str(R0/'castkit'));sys.path.insert(0,str(R0/'entercar/src'))
import numpy as np,race,perch,carlib
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
race.MODELS=Path('/Users/johnpaulroche/Documents/Codex/2026-12-21/new-chat-3/Cast/Playground/Models')
out=sys.argv[1];cfg=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
s=race.body('12_AriaBellini_Night');B=race.B
def frames(c,n):S,T=s.g.skin(c,n);G=B@S[...,:3]@B.T;return G,np.einsum('fjab,jb->fja',G,s.p)+S[...,3]@B.T,float(T)
cap=[];one=lambda G,T:cap.append(T.copy()) or 0
perch.moves(s,race.__dict__,frames,one,**cfg)
g=R0/'cars/media';J=json.loads((g/'aria.json').read_text());parts=J['parts'];raw=(g/'aria.dat').read_bytes()
def world(i):
    m=np.eye(4)
    while i>=0:
        a=parts[i]['m'];l=np.eye(4);l[:3,:3]=np.array(a[:9]).reshape(3,3).T;l[:3,3]=a[9:12];m=l@m;i=parts[i]['p']
    return m
P=[]
for i,o in enumerate(parts):
    if i in J['optional'].values():continue
    M=world(i)
    for key in 'sg':
        if key in o:
            st,n,cnt=o[key];v=np.frombuffer(raw,carlib.VT,n,st);ix=np.frombuffer(raw,'<u2',cnt,st+18*n).reshape(-1,3);P.append((v['p']/9000@M[:3,:3].T+M[:3,3])[ix])
cen=np.concatenate(P).mean(1)
bones=[(s.par[j],j) for j in range(1,len(s.n)) if s.par[j]>0 and not any(t in s.n[j] for t in ('Pony','Brow','Lid','Jaw','Forelock','Visor','Index','Middle','Ring','Little','Thumb'))]
n=len(cap);picks=[('perch a0',cap[0]),('perch a.5',cap[15]),('on 0',cap[30]),('on .4',cap[30+12]),('on .7',cap[30+21]),('on 1',cap[n-1])]
fig,ax=plt.subplots(2,3,figsize=(18,10))
for a,(t,T) in zip(ax.ravel(),picks):
    b=cen[abs(cen[:,1]+.1)<.04];a.scatter(-(b[:,0]+.80),b[:,2],s=1,c='#c33')   # her clip y = -(car x + 0.80)
    a.set_aspect('equal');a.set_xlim(-.9,1.0);a.set_ylim(-.05,1.7);a.set_title(t);a.axhline(0,c='k')
    for p,j in bones:
        d=s.n[j];col='b' if d.endswith('.L') else 'g' if d.endswith('.R') else 'k';a.plot([T[p,1],T[j,1]],[T[p,2],T[j,2]],c=col,lw=2)
plt.tight_layout();plt.savefig(out,dpi=60)
T=cap[0];print('knees',T[s.i['Shin.L']].round(3),T[s.i['Shin.R']].round(3));print('hip',T[s.i['Hips']].round(3),'ankles',T[s.i['Foot.L']].round(3),T[s.i['Foot.R']].round(3),'wrists',T[s.i['Hand.L']].round(3),T[s.i['Hand.R']].round(3))
