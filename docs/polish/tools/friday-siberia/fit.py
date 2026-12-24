from geo import *
def fit(oldA, s0, s1, P, Q):
    a=at(oldA,s0); b=at(oldA,s1); va=b-a; vb=np.array(Q)-np.array(P)
    k=np.hypot(*vb)/np.hypot(*va); th=math.atan2(vb[0],vb[1])-math.atan2(va[0],va[1])
    c,s_=math.cos(th),math.sin(th); d=(oldA[:,1:3]-a)*k
    return np.c_[oldA[:,0], P[0]+d[:,0]*c+d[:,1]*s_, P[1]-d[:,0]*s_+d[:,1]*c], k, math.degrees(th)
door=at(new,4490)
if __name__=='__main__':
 for s_join in [115, 150, 200, 300]:
     P=at(new,s_join) if s_join<=620 else None
     C,k,th=fit(old,0,2941,P,door)
     h0=(math.degrees(head(old,5))+th)%360; h1=(math.degrees(head(old,2930))+th)%360
     print(s_join,'scale %.3f rot %.1f start-heading %.0f end-heading %.0f (Kessler SW = %.0f)'%(k,th,h0,h1,(math.degrees(head(new,4420))+180)%360))
     for s in [964,1262,1545,1876,2090,2560,2800]: print('   ',s,at(C,s).round(0))
 print('canal pin -1941,-6224; drawbridge now', at(new,3758).round(0), 'crossing', [-2187.3,-6081.7], 'orpheus', [-2322.4,-6003.7], 'altair',[-2267,-6220])
