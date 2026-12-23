# motion-entry: per-frame twist (roll about the bone's own axis) and swing step of chosen bones in a motion library clip
#   python3 twist.py <motion folder> <clip> bone [bone...]
import json,sys,numpy as np
D=sys.argv[1].rstrip('/')+'/';M=json.load(open(D+'motion.json'));S=json.load(open(D+'skeleton.json'));raw=np.fromfile(D+'motion.bin','<i2').reshape(-1,171).astype(float)
B=S['bones'];par=S['parents'];bind=np.array(S['bind']);ix={n:i for i,n in enumerate(B)}
c=M['clips'][sys.argv[2]];x=raw[c['at']:c['at']+c['n']];q=x[:,:168].reshape(-1,42,4)/32767;q/=np.linalg.norm(q,axis=-1,keepdims=True)
kids={i:[j for j,p in enumerate(par) if p==i] for i in range(42)}
for bn in sys.argv[3:]:
    b=ix[bn];ch=kids[b][0] if len(kids[b])==1 else [k for k in kids[b] if 'middle' in B[k]][0];a=bind[ch]-bind[b];a/=np.linalg.norm(a)
    lq=q[:,b];tw=np.degrees(2*np.arctan2(lq[:,:3]@a,lq[:,3]));tw=(tw+180)%360-180
    d=np.abs((lq[1:]*lq[:-1]).sum(-1));st=np.degrees(2*np.arccos(np.clip(d,0,1)))
    print(bn,'axis->',B[ch]);print(' twist',' '.join('%d:%.0f'%(i,t) for i,t in enumerate(tw)));print(' step ',' '.join('%d:%.0f'%(i+1,t) for i,t in enumerate(st) if t>8))
