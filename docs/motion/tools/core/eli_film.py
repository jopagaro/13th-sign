# motion-core: films of Eli's motion.js actor (eli_dump.mjs), front and side, on the floor profile of the scenario
import sys,subprocess,numpy as np
sys.path.insert(0,'docs/motion/tools/core');from render import *
S=Set('opening/people/eli/e','eli');NB=S.I['bones'];OUT='docs/motion/shots/core/'
G={'carin':lambda x,y:0,'carout':lambda x,y:0,'stop':lambda x,y:0,'walk':lambda x,y:0,'turn':lambda x,y:0,'stairs':lambda x,y:0 if y<2 else 1.7 if y>4.6 else np.floor((y-2)/.26+1)*.17,'ramp':lambda x,y:max(0,y)*.2}
LAB={'carin':'motion.js carin (carried old clip), clip frames 57-66 (pop at 61)','carout':'motion.js carout, clip frames 32-41 (pop at 36)','stop':'motion.js: 1.35 m/s, stop in .3 s at 2.9 s (frames 2.4-3.7 s)','stairs':'motion.js: stairs .17/.26 up at 1.0 m/s (2.0-2.9 s)','ramp':'motion.js: 20% ramp down at 1.2 m/s','turn':'motion.js: turn 180 on the spot in .6 s','walk':'motion.js: walk 1.35 m/s, one cycle'}
for sc in sys.argv[1:]:
    f='/private/tmp/claude-501/s/562095880547/scratchpad/eli_%s.bin'%sc;subprocess.run(['node','docs/motion/tools/core/eli_dump.mjs',sc,f,'9' if sc.startswith('car') else '14'],check=True)
    R=np.fromfile(f,'<f4').reshape(-1,4+NB*12);rows=[[],[]];mid=R[len(R)//2]
    for r in R:
        x,y,z,h=r[:4];M=r[4:].reshape(NB,3,4).astype(float);P,N=S.skin(M);W=place(P,S.tall,x,y,z,h);Nw=rot_n(N,h)
        c=(mid[0]-.6,mid[1]-.6,mid[2]+.7) if sc.startswith('car') else (0,mid[1],mid[2]+.9);rows[0].append(draw(S,W,Nw,'side',centre=c,span=2.2,ground=G[sc],marks=np.arange(-3,9,.25)))
        rows[1].append(draw(S,W,Nw,'front',centre=(c[0],y,z+.8) if sc.startswith('car') else (0,y,z+.9),span=2.2,ground=G[sc]))
    im=sheet(rows,LAB[sc]);im.save(OUT+'eli_'+sc+'.png');print(OUT+'eli_'+sc+'.png')
