# w3-people: npcpose.mjs dump -> 640x360 side-view frames (fixed camera, floor ticks every 25 cm) in a folder, for sbs.sh
#   python3 -B film_npc_frames.py set look dump.json outdir cy
import sys,os,json,numpy as np;sys.path.insert(0,'docs/motion/tools/core');from render import *
set_,look,fn,od=sys.argv[1:5];cy=float(sys.argv[5]) if len(sys.argv)>5 else 1.7;os.makedirs(od,exist_ok=True)
S=Set(set_,look);NB=S.I['bones']
for i,fr in enumerate(json.load(open(fn))):
  M=np.array(fr['M']).reshape(NB,3,4);P,N=S.skin(M);W=place(P,S.tall,fr['x'],fr['y'],0,fr['h']);Nw=rot_n(N,fr['h'])
  draw(S,W,Nw,'side',size=(640,360),centre=(0,cy,.85),span=2.1,ground=lambda x,y:0,marks=np.arange(-3,9,.25)).save(f'{od}/{i:04d}.jpg',quality=90)
print(od,i+1)
