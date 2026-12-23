import json,glob,os,matplotlib
matplotlib.use('Agg');import matplotlib.pyplot as plt
fs=sorted(glob.glob('data/*.json'));n=len(fs);c=5;r=(n+c-1)//c
fig,ax=plt.subplots(r,c,figsize=(c*4,r*4))
for a,f in zip(ax.flat,fs):
    o=json.load(open(f));p=o['pts']
    if not p: continue
    xs=[q[1] for q in p];ys=[q[2] for q in p];a.plot(xs,ys,'-',lw=1);a.plot(xs[0],ys[0],'go');a.plot(xs[-1],ys[-1],'rs')
    for q in p[::50]: a.annotate(str(int(q[0])),(q[1],q[2]),fontsize=6)
    a.set_aspect('equal');a.set_title(o['page']+' '+str(o.get('title','')),fontsize=9)
plt.tight_layout();plt.savefig('../../shots/atlas/quick.png',dpi=70)
