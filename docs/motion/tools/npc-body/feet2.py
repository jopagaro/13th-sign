# motion-npc-routes: foot slide of route walkers (racekit/rider.js RIDER.stand), from per-frame probes.
#   python3 -B feet.py LOG [label]     LOG: lines 'f<k> {"m":model,"o":[x,y,z],"y":yaw,"mv":[[clip,ph,w],..],"v":p.v}'
#   python3 -B feet.py --clip MODEL    checks the clip itself (walk at its own pace must not slide; where each foot lands)
import json,sys,re,numpy as np
import os;ROOT="/Users/johnpaulroche/coding projects/Racing/wt-master"
_M={}
def model(n):
    if n in _M:return _M[n]
    I=json.load(open(f'{ROOT}/racekit/media/cast/{n}.json'));b=open(f'{ROOT}/racekit/media/cast/{n}.bin','rb').read()
    NB=len(I['bones']);V=I['v'];raw=np.frombuffer(b[:V*24],dtype=np.uint8).reshape(V,24)
    pos=raw[:,0:6].copy().view('<i2').astype(float)/9000;jt=raw[:,16:20].astype(int);wt=raw[:,20:24].astype(float)/255
    A=np.frombuffer(b[I['at']:],dtype='<i2').astype(float).reshape(-1,NB,8)/8192
    feet={}
    for sd in 'LR':
        ids=[I['bones'].index('foot'+sd),I['bones'].index('toe'+sd)];dom=jt[np.arange(V),wt.argmax(1)]
        m=np.isin(dom,ids);P=pos[m];lo=P[:,2]<P[:,2].min()+.05;feet[sd]=(P[lo].mean(0),ids[0])
    _M[n]=(I,A,feet);return _M[n]
def dq_apply(q,d,l):
    w=q[3];qv=q[:3];return l+2*np.cross(qv,np.cross(qv,l)+w*l)+2*(w*d[:3]-d[3]*qv+np.cross(qv,d[:3]))
def blend(n,mv):
    I,A,feet=model(n);NB=len(I['bones']);B=np.zeros((NB,8))
    for clip,ph,share in mv:
        if share<=0:continue
        at0,k=(I['clips'].get(clip) or I['clips']['stand'])[:2];x=((ph%1)+1)%1*k;i=int(np.floor(x))%k;f=x-np.floor(x)
        for a,w in (((at0+i),share*(1-f)),((at0+(i+1)%k),share*f)):
            if w<=0:continue
            F=A[a];s=np.where((F[:,:4]*B[:,:4]).sum(1)<0,-w,w);B+=F*s[:,None]
    return B
def footpts(n,mv,dq=None):
    I,A,feet=model(n);B=np.array(dq,float).reshape(-1,8)/8192 if dq is not None else blend(n,mv);out={}
    for sd,(p,j) in feet.items():
        # the shader blends per vertex over its joints; the sole points are rigid on their foot bone, so one bone is enough
        q=B[j,:4];d=B[j,4:];m=np.linalg.norm(q);out[sd]=dq_apply(q/m,d/m,p)
    return out
def world(o,yaw,p):
    c,s=np.cos(-yaw),np.sin(-yaw);return np.array([o[0]+p[0]*c-p[1]*s,o[1]+p[0]*s+p[1]*c,o[2]+p[2]])
def analyse(rows,dt,label=''):
    F=[];V=[];G=[]
    for r in rows:
        fp=footpts(r['m'],r['mv'],r.get('dq'));F.append([world(r['o'],r['y'],fp[k]) for k in 'LR']);V.append(r.get('v',0));G.append(r['o'][2])
    F=np.array(F);V=np.array(V);G=np.array(G);h=F[:,:,2]-G[:,None]
    lo=np.minimum(h[:,0],h[:,1]).min()
    sl=[];per=[]
    for f in range(1,len(F)):
        for k in (0,1):
            if h[f,k]<lo+.008 and h[f-1,k]<lo+.008:
                v=np.hypot(*(F[f,k,:2]-F[f-1,k,:2]))/dt;sl.append(v);per.append((f,k,v))
    sl=np.array(sl) if sl else np.zeros(1)
    body=np.array([np.hypot(*(np.array(rows[f]['o'][:2])-np.array(rows[f-1]['o'][:2])))/dt for f in range(1,len(rows))])
    dist=body.sum()*dt;slid=sum(v for _,_,v in per)*dt
    print(f'{label:24s} frames {len(rows)}  body {dist:5.2f} m (max {body.max():.2f} m/s)  planted-foot slide: median {np.median(sl):.3f} m/s, 90% {np.percentile(sl,90):.3f}, max {sl.max():.3f};  total slid {slid:.3f} m ({100*slid/max(dist,.01):.0f}% of the distance)')
    return F,per,body
if __name__=='__main__':
    if sys.argv[1]=='--clip':
        n=sys.argv[2];I,A,_=model(n);T=I['clips']['walk'][2];st=I['stride'];dt=1/120
        for vv in (1.0,):
            rows=[];x=0;ph=0;v=st/T
            for f in range(int(2.2/dt)):rows.append({'m':n,'o':[0,x,0],'y':0,'mv':[['walk',ph,1]],'v':v});x+=v*dt;ph+=v*dt/st
            analyse(rows,dt,f'{n} walk +y yaw0')
            rows=[];x=0;ph=0
            for f in range(int(2.2/dt)):rows.append({'m':n,'o':[x,0,0],'y':-np.pi/2,'mv':[['walk',ph,1]],'v':v});x+=v*dt;ph+=v*dt/st
            analyse(rows,dt,f'{n} walk +x yaw-pi/2')
            rows=[];x=0;ph=0
            for f in range(int(2.2/dt)):rows.append({'m':n,'o':[x,0,0],'y':np.pi/2,'mv':[['walk',ph,1]],'v':v});x+=v*dt;ph+=v*dt/st
            analyse(rows,dt,f'{n} walk +x yaw+pi/2')
        # where each foot lands
        k=I['clips']['walk'][1];hs=[];
        for i in range(k*4):
            fp=footpts(n,[['walk',i/(k*4),1]]);hs.append((fp['L'][2],fp['R'][2],fp['L'][1],fp['R'][1]))
        hs=np.array(hs);lo=hs[:,:2].min()
        print('walk phase, left/right foot height above lowest (cm), y forward:')
        print(' '.join(f'{i/(k*4):.2f}:{100*(a-lo):.0f}/{100*(b-lo):.0f}' for i,(a,b,c,d) in enumerate(hs)))
    else:
        rows=[];dt=float(sys.argv[3]) if len(sys.argv)>3 else 1/30
        for line in open(sys.argv[1]):
            m=re.match(r'f\d+ (\{.*\})',line.strip().strip('"'))
            if m:
                s=m.group(1).replace('\\"','"');rows.append(json.loads(s))
        analyse(rows,dt,sys.argv[2] if len(sys.argv)>2 else sys.argv[1])
