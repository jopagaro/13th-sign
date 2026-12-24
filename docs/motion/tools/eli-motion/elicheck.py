# motion-eli: what roamcheck.py cannot see once Motion draws him: his shoes and body as drawn (roam2.mjs logs). python3 -B elicheck.py LOG [LOG2]
# - planted-shoe slide: a ball that Motion has on the ground (on) two frames running, how far it moved over the floor (total and peak m/s)
# - shoes under the floor (below -1 cm) and the lowest point
# - pelvis and head: speed changes faster than 30 m/s^2 in one frame (a pop of the body), and the hand-over share changing faster than 1/.25 s
# - with LOG2: the same keys, the same answer? largest difference in his place, heading and the drawn feet, frame by frame
import sys,json,math
def load(f):return [json.loads(l.split(' ',1)[1]) for l in open(f) if l.startswith('f')]
L=load(sys.argv[1]);n=len(L)
sl=[0,0];pk=[0,0];low=9;under=0;pops=[];sh=[]
for i in range(1,n):
  a,b=L[i-1],L[i];dt=b['dt']
  if dt<=0 or not b.get('emo') or not a.get('emo'):continue
  for k,(fa,fb) in enumerate([(a.get('fl'),b.get('fl')),(a.get('fr'),b.get('fr'))]):
    # the point the shoe stands on (heel, ball or toe: 'at', with its index) where logged, else the ball
    ca,cb=(a.get('at') or [None,None])[k],(b.get('at') or [None,None])[k]
    if ca and cb:
      if a['on'][k] and b['on'][k] and ca[-1]==cb[-1]:d=math.hypot(cb[0]-ca[0],cb[1]-ca[1]);sl[k]+=d;pk[k]=max(pk[k],d/dt)
    elif fa and fb and a.get('on') and b.get('on') and a['on'][k] and b['on'][k]:
      d=math.hypot(fb[0]-fa[0],fb[1]-fa[1]);sl[k]+=d;pk[k]=max(pk[k],d/dt)
    if fb:low=min(low,fb[2]);under+=fb[2]<-.01
  if i>=2 and L[i-2].get('pel') and a.get('pel') and b.get('pel') and a['dt']>0:
    for key in ('pel','hd'):
      p0,p1,p2=L[i-2].get(key),a.get(key),b.get(key)
      if not (p0 and p1 and p2) or None in p0+p1+p2:continue
      u1=[(p1[j]-p0[j])/a['dt'] for j in range(3)];u2=[(p2[j]-p1[j])/dt for j in range(3)];acc=math.dist(u1,u2)/dt
      if acc>30 and not (math.hypot(p2[0]-p1[0],p2[1]-p1[1])>1):pops.append((i,key,round(acc)))
  if abs(b['share']-a['share'])/dt>4.01:sh.append((i,a['share'],b['share']))
T=sum(r['dt'] for r in L)
# the walk camera's distance: its largest change in one frame, and how many frames it came in by more than 0.25 m
cd=[(i,L[i]['camD']-L[i-1]['camD']) for i in range(1,n) if L[i].get('camD') is not None and L[i-1].get('camD') is not None]
big=[c for c in cd if c[1]<-.25]
print('%s: %d frames, %.1f s; Motion on %d frames'%(sys.argv[1].split('/')[-1],n,T,sum(1 for r in L if r.get('emo') and r.get('share',0)>0)))
print(' planted slide L %.3f m (peak %.2f m/s), R %.3f m (peak %.2f m/s)'%(sl[0],pk[0],sl[1],pk[1]))
print(' lowest shoe ball %.3f m; frames below -1 cm: %d'%(low,under))
print(' body pops (>30 m/s^2): %d %s'%(len(pops),pops[:8]))
print(' camera distance: largest step in %.3f m, out %.3f m; frames coming in by more than 0.25 m: %d'%(-min([c[1] for c in cd]+[0]),max([c[1] for c in cd]+[0]),len(big)))
print(' share steps: %d %s'%(len(sh),sh[:5]))
if len(sys.argv)>2:
  M=load(sys.argv[2]);m=min(n,len(M));dp=dy=df=0
  for i in range(m):
    a,b=L[i],M[i];dp=max(dp,math.hypot(a['s']-b['s'],a['x']-b['x']));dy=max(dy,abs(math.atan2(math.sin(a['y']-b['y']),math.cos(a['y']-b['y']))))
    if a.get('fl') and b.get('fl'):df=max(df,math.dist(a['fl'],b['fl']),math.dist(a['fr'],b['fr']))
  print(' against %s (%d frames): place %.2e m, heading %.2e rad, feet %.2e m'%(sys.argv[2].split('/')[-1],m,dp,dy,df))
