# plan of Port Aurelia around the 10 PM race: Keep Up's road, footprints, the Heights, Orpheus's street, and (if given) the race lines
# python3 citymap.py city.json out.png [lines.json]
import json,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
d=json.load(open(sys.argv[1]));fig,ax=plt.subplots(figsize=(16,14),dpi=90)
ax.axhspan(4600,4868,color='#9cc3dd')
for P in d['foot']:ax.add_patch(Polygon(P,closed=True,fc='#bbb',ec='#888',lw=.3))
kl=d['KL'];ax.plot([p[1] for p in kl],[p[2] for p in kl],'-',c='#333',lw=2.5,label="Keep Up's road (KL)")
for p in kl:
  if p[0]%200==0:ax.text(p[1]+8,p[2],str(p[0]),fontsize=7)
ax.plot([p[1] for p in d['OC']],[p[2] for p in d['OC']],'-',c='purple',lw=2.5,label="Orpheus's street")
ax.plot([p[1] for p in d['HL']],[p[2] for p in d['HL']],'-',c='#c60',lw=2.5,label='Heights road')
if 'LB' in d and len(sys.argv)<4:
  ax.plot([p[0] for p in d['LB']],[p[1] for p in d['LB']],':',c='b',lw=1.2,label='old race: harbor');ax.plot([p[0] for p in d['LH']],[p[1] for p in d['LH']],':',c='g',lw=1.2,label='old race: Signal Hill')
if len(sys.argv)>3:
  L=json.load(open(sys.argv[3]))
  for k,c in [('N','#d22'),('W','#06c')]:
    if k in L:
      P=L[k];ax.plot([p[0] for p in P],[p[1] for p in P],'-',c=c,lw=3,label=L.get(k+'name',k))
      for i in range(0,len(P),250):ax.text(P[i][0]+10,P[i][1]+10,f'{i}m z{P[i][2]:.0f}',fontsize=7,color=c)
  for t in L.get('marks',[]):ax.plot(t[0],t[1],'k*',ms=10);ax.text(t[0]+12,t[1],t[2],fontsize=9)
ax.set_xlim(-200,2700);ax.set_ylim(4700,6500);ax.set_aspect('equal');ax.grid(alpha=.3);ax.legend(loc='upper left')
ax.set_title('Port Aurelia, plan (Keep Up metres: x east, y away from the bridge)');plt.savefig(sys.argv[2],bbox_inches='tight')
