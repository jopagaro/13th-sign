"""characters: frame strips of moves13 moves (film.mjs in node, render.py's software renderer), Eli and a schoolboy, side and front.
   python3 -B docs/polish/tools/characters/film.py out.png scene [scene ...] [--frames 10] [--views side,front]"""
import sys,json,subprocess,numpy as np
from pathlib import Path
R=Path(__file__).resolve().parents[4];sys.path.insert(0,str(R/'docs/motion/tools/core'))
import os;os.chdir(R)
from render import Set,place,rot_n,draw,sheet
from PIL import Image,ImageDraw
TMP=Path('/private/tmp/claude-501/s/722965113166/scratchpad/ch');TMP.mkdir(parents=True,exist_ok=True)
args=sys.argv[1:];out=args.pop(0);nf=10;views=['side','front']
if '--frames' in args:i=args.index('--frames');nf=int(args[i+1]);del args[i:i+2]
if '--views' in args:i=args.index('--views');views=args[i+1].split(',');del args[i:i+2]
E=Set('opening/people/eli/e','eli');sets={}
def merge(parts):
    """two people in one picture: draw each, then paste the nearer one over by depth per triangle (both go through one painter pass)"""
rows=[]
for sc in args:
    f=TMP/('film_%s.bin'%sc);m=json.loads(subprocess.run(['node','docs/polish/tools/characters/film.mjs',sc,str(f),str(nf)],check=True,capture_output=True,text=True,env={**os.environ}).stdout.strip().splitlines()[-1])
    N=None
    if m['look']:N=sets.get(m['look']) or Set(os.environ.get('CSET','opening/people/cast/s'),m['look']);sets[m['look']]=N
    solo=sc.startswith('c:')
    eb,nb=m['eb'],m['nb'];W=4+eb*12+(4+nb*12 if nb else 0);A=np.fromfile(f,'<f4').reshape(-1,W).astype(float)
    cx=np.mean(A[:,0]);cy=np.mean(A[:,1])
    if nb:cx=(cx+np.mean(A[:,4+eb*12]))/2;cy=(cy+np.mean(A[:,4+eb*12+1]))/2
    if solo:cx=np.mean(A[:,4+eb*12]);cy=np.mean(A[:,4+eb*12+1])
    for v in views:
        row=[]
        for r in A:
            x,y,z,h=r[:4];P,Nn=E.skin(r[4:4+eb*12].reshape(eb,3,4));Wp=place(P,E.tall,x,y,z,h);Nw=rot_n(Nn,h);parts=[] if solo else [(E,Wp,Nw)]
            if nb:q=r[4+eb*12:];x2,y2,z2,h2=q[:4];P2,N2=N.skin(q[4:].reshape(nb,3,4));parts.append((N,place(P2,N.tall,x2,y2,z2,h2),rot_n(N2,h2)))
            # one painter pass over both: stack the triangles
            class Mix:pass
            M=Mix();off=0;Ts=[];cols=[];Ws=[];Ns=[]
            for S_,Wq,Nq in parts:Ts.append(S_.T+off);cols.append(S_.col);Ws.append(Wq);Ns.append(Nq);off+=len(Wq)
            M.T=np.concatenate(Ts);M.col=np.concatenate(cols);row.append(draw(M,np.concatenate(Ws),np.concatenate(Ns),v,size=(300 if nb and not solo and v=='side' else 200,250),centre=(cx,cy+(.4 if nb and not solo and v=='side' else 0),.85),span=2.4,ground=lambda a,b:0))
        rows.append(row)
im=sheet(rows,'  '.join(args));d=ImageDraw.Draw(im)
im.save(out);print(out,im.size)
