# w3-people: renders npcpose.mjs dumps (old | new) side by side, front and side views, into a contact sheet or an mp4 strip
#   python3 -B film_npc.py set look old.json new.json out.png [first] [n]
import sys,json,numpy as np;sys.path.insert(0,'docs/motion/tools/core');from render import *
set_,look,fo,fn,out=sys.argv[1:6];a0=int(sys.argv[6]) if len(sys.argv)>6 else 0;n=int(sys.argv[7]) if len(sys.argv)>7 else 10
S=Set(set_,look);NB=S.I['bones']
rows=[]
for f in (fo,fn):
  F=json.load(open(f))[a0:a0+n];r1=[];r2=[]
  for fr in F:
    M=np.array(fr['M']).reshape(NB,3,4);P,N=S.skin(M);W=place(P,S.tall,fr['x'],fr['y'],0,fr['h']);Nw=rot_n(N,fr['h'])
    r1.append(draw(S,W,Nw,'side',centre=(fr['x'],fr['y'],.9),span=2.0,ground=lambda x,y:0,marks=np.arange(-3,9,.25)))
    r2.append(draw(S,W,Nw,'front',centre=(fr['x'],fr['y'],.9),span=2.0,ground=lambda x,y:0))
  rows+= [r1,r2]
sheet(rows,'rows: old side, old front, new side, new front').save(out);print(out)
