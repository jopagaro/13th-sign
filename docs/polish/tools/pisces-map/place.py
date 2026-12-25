import json, math, numpy as np
D='/private/tmp/claude-501/s/722965113166/scratchpad/pm/data/'
L=lambda k: json.load(open(D+k+'.json'))
ku=L('keep-up'); ps=L('pisces')
A=lambda o: np.array([q[:4] for q in o['pts']],float)
KA=A(ku); PA=A(ps)
def at(P,s): i=int(np.argmin(abs(P[:,0]-s))); return P[i,1:3].copy()
KU=lambda p: np.array([-1-p[...,0], -65-p[...,1]]).T
def rot(v,th): c,s=math.cos(th),math.sin(th); return np.c_[v[:,0]*c+v[:,1]*s, -v[:,0]*s+v[:,1]*c]
pa,pb=at(PA,930),at(PA,2220); qa,qb=at(KA,6170),at(KA,4880)
th=math.atan2(*(pb-pa))-math.atan2(*(qb-qa))
f=lambda P: KU(qa+rot(P-pa,-th))
C=f(PA[:,1:3])/1000.
M=ps['M']
marks=[('S0 obs gate',-10792),('mtn end/fog',M['fog']),('docks',M['docks']),('shed',M['shed']),('water',M['water']),('tunnel',M['tunnel']),('coast',M['coast']),('sea fog',M['sea']),('JB',560),('deck',930),('head',2228),('tun2',2850),('finish',5480),('lodge',5880)]
for n,s in marks:
    i=int(np.argmin(abs(PA[:,0]-s))); print(n.ljust(14),s,'campus km (%.2f, %.2f) z %.0f'%(C[i,0],C[i,1],PA[i,3]))
np.save(D+'pis_campus.npy',np.c_[PA[:,0],C,PA[:,3]])
# keep-up campus
KC=KU(KA[:,1:3])/1000.; np.save(D+'ku_campus.npy',np.c_[KA[:,0],KC])
print('length mismatch', np.hypot(*(pb-pa))-np.hypot(*(qb-qa)))
