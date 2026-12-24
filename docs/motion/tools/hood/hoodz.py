"""motion-hood: the 911's top surface (rig, game/media) along two lines across the car, for routes/virgo/story.js HOODZ:
 hip  at y 1.84 (the perched hips), the support a pelvis 0.22 m wide finds (max of the surface less a round of 2 m^-1 about its middle)
 hand at y 1.44 (where the hands go down), the surface itself. Run from entercar/src:  python3 -B ../../docs/motion/tools/hood/hoodz.py"""
import sys;sys.path.insert(0,'.')
from carlib import *
P=np.concatenate([q[2] for q in load() if q[0] in (10,11) and q[1]=='s']);cen=P.mean(1);nz=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);up=abs(nz[:,2])/np.maximum(np.linalg.norm(nz,axis=1),1e-12)>.3
def surf(x,y,r=.02):
    m=up&(abs(cen[:,0]-x)<r)&(abs(cen[:,1]-y)<r)
    return float(P[m][:,:,2].max()) if m.any() else np.nan
xs=np.round(np.arange(-.84,.8401,.04),3)
def row(y):
    v=np.array([surf(x,y) for x in xs]);ok=~np.isnan(v);return np.interp(xs,xs[ok],v[ok])
fine=np.round(np.arange(-.86,.861,.01),3);sy=lambda y:np.interp(fine,xs,row(y))
H=sy(1.84);hip=[max(H[j]-2*(fine[j]-x)**2 for j in range(len(fine)) if abs(fine[j]-x)<=.11) for x in xs]
hand=row(1.44)
print('x0',xs[0],'dx .04');print('hip:['+','.join('%.3f'%v for v in hip)+']');print('hand:['+','.join('%.3f'%v for v in hand)+']')
