"""Quick clearance of his head and arms from the roof's edge, the headlining and the B post, for tuning clips.py.
python3 src/clear.py in|out      prints the depth (cm, 0 = clear) frame by frame. A full triangle check was run in Blender as well; this one only needs numpy."""
import sys
from clips import *
def roof(y):
    bez=lambda t:[-.654*(1-t)**3-.561*3*t*(1-t)**2-.577*3*t*t*(1-t)-.573*t**3,-1.594*(1-t)**3-.594*3*t*(1-t)**2-.418*3*t*t*(1-t)+.074*t**3,.794*(1-t)**3+1.431*3*t*(1-t)**2+1.293*3*t*t*(1-t)+1.256*t**3]
    if y>.074:f=(y-.074)/.643;return [-.573-.109*f,y,1.256-.461*f]
    lo,hi=0,1
    for _ in range(30):m=(lo+hi)/2;lo,hi=(m,hi) if bez(m)[1]<y else (lo,m)
    return [bez(lo)[0],y,bez(lo)[2]]
RIM=np.array([roof(y) for y in np.linspace(-.6,.70,90)]);POST=np.array([[-.58-.11*u,-.41-.03*u,1.29-.5*u] for u in np.linspace(0,1,20)])
J=json.loads((here/'media'/'hero.json').read_text());dt=np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('b','u1',4),('w','u1',4),('m','u1',4)])
v=np.frombuffer((here/'media'/'hero.bin').read_bytes(),dt,J['verts']);dom=v['b'][np.arange(len(v)),v['w'].argmax(1)]
H=v['p'][dom==I['head']][::60]
def tubes(X,C,r):d=np.linalg.norm(X[:,None]-C[None],axis=2).min(1);return max(0,r-d.min())
def report(c,T):
    for i in range(0,int(T*FPS)+1,2):
        P=solve(c,i/FPS);X=P.X[4]+(H-HEAD[4])*SC@P.D[4].T;u=np.clip(abs(X[:,0])/.575,0,1);zr=np.interp(X[:,1],RIM[:,1],RIM[:,2])+.05*(1-u*u)-.022
        up=np.where((X[:,0]>-.56)&(X[:,1]>-.5),X[:,2]-zr,0).max();r=[tubes(X,RIM,.03),max(0,up),tubes(X,POST,.031)]
        arm=[tubes(np.linspace(P.X[I[a+'R']],P.X[I[b+'R']],8),POST,.08) for a,b in (('uparm','forearm'),('forearm','hand'))]
        print('%.2f rim %4.1f lining %4.1f post %4.1f | R arm-post %s | head x %.2f y %.2f top %.2f'%(i/FPS,*[q*100 for q in r],[round(a*100,1) for a in arm],*P.X[4][:2],X[:,2].max()))
if __name__=='__main__':report(*((IN,T_IN) if sys.argv[1]=='in' else (OUT,T_OUT)))
