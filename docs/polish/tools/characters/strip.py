"""Stick-figure frame strips of clips as castkit makes them for one person (front and side), to choose and check moves without a browser.
   python3 -B docs/polish/tools/characters/strip.py out.png Eli_Day jab hit fall ...     (a name of the cast's own clips, or of castkit/old/ual.json)"""
import sys,json,warnings,re
from pathlib import Path
R=Path(__file__).resolve().parents[4];sys.path.insert(0,str(R/'castkit'));warnings.filterwarnings('ignore')
import numpy as np
from forge import Glb,Rig,pivots,HEAD_AT,SEATED
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
CAST=Path('/Users/johnpaulroche/Documents/Codex/2026-12-21/new-chat-3/Cast/Playground/Models')
def person(look):
    p=next(CAST.glob('*%s.glb'%look));g=Glb(p);tall=float(g.rest[g.jn.index('Head')][1]/HEAD_AT);return g,Rig(g,tall)
U=json.loads((R/'castkit/old/ual.json').read_text());UW=np.fromfile(R/'castkit/old/ual.anim','<f4').reshape(-1,42,3,4).astype(float);UB=pivots(UW)
def frames(g,r,name,n=8):
    if name in U['clips']:a,k=U['clips'][name];M=r.carry(UW[a:a+k],UB,bool(SEATED.search(name)));d=U['dur'][name]
    else:
        T=max(g.acc(q['input']).max() for q in g.ani[name]['samplers']);k=max(8,int(round(T*30)));M,_=g.skin(name,k);M=r.native(M);d=T
    J=np.einsum('fjab,jb->fja',M[...,:3],r.p)+M[...,3];ix=np.linspace(0,len(J)-1,n).round().astype(int);return J[ix],d
def draw(ax,J,r,view,c='k'):
    for j,p in enumerate(r.par):
        if p<0 or re.match('Root|Jaw|Brow|Lid|Forelock|Pony|Visor',r.n[j]):continue
        a,b=J[p],J[j];x=(0 if view=='front' else 1);ax.plot([a[x]*(-1 if x==0 else 1),b[x]*(-1 if x==0 else 1)],[a[2],b[2]],'-',color=('#c33' if r.n[j].endswith('.R') else '#33c' if r.n[j].endswith('.L') else c),lw=1.6)
if __name__=='__main__':
    out,look,*names=sys.argv[1:];g,r=person(look);n=8
    fig,axs=plt.subplots(len(names)*2,n,figsize=(n*1.3,len(names)*2*1.9));axs=np.atleast_2d(axs)
    for i,nm in enumerate(names):
        J,d=frames(g,r,nm,n)
        for f in range(n):
            for v,view in enumerate(('front','side')):
                ax=axs[i*2+v,f];draw(ax,J[f],r,view);c=J[f][:,[0 if view=='front' else 1]].mean();ax.set_xlim(-1.2,1.2) if False else ax.set_xlim((-c if view=='front' else c)-.9,(-c if view=='front' else c)+.9);ax.set_ylim(-.35,1.6);ax.set_aspect('equal');ax.axis('off')
                ax.axhline(-.238,color='#999',lw=.5)
            axs[i*2,0].set_title('%s %.2fs'%(nm,d),fontsize=7,loc='left')
    plt.tight_layout(pad=.1);plt.savefig(out,dpi=70)
