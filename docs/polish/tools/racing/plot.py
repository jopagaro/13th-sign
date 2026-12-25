# racing: position graphs from docs/polish/tools/racing/out/{before,now}-{good,weak}-<race>.json (graphs.sh) into docs/polish/shots/racing/
# Each race: before (left) and now (right). A line per rival: metres ahead of the player (above 0) or behind (below 0), over the player's
# distance. Solid: the reference driver; dashed: a weaker one. A rubber band shows as rivals glued near 0 whatever the driver does.
import json,os,sys
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'out');S=os.path.join(H,'../../shots/racing');os.makedirs(S,exist_ok=True)
RACES=[('keep-up','Keep Up · Fri 11 PM'),('aries','Aries · Fri 12:10 AM'),('gemini','Gemini · Fri 2 AM (bike)'),('regents','The Regents · Sat 11 AM'),
 ('cancer','Cancer · Sat 1:40 PM'),('taurus','Taurus · Sat 4 PM'),('sagittarius','Sagittarius · Sat 5:10 PM'),('scorpio','Scorpio · Sat 10:40 PM (bike)'),
 ('leo','Leo · Sat 11:50 PM'),('virgo','Virgo · Sun 1:35 AM'),('aquarius','Aquarius · Sun 2:30 PM (bike)'),('rivalry','The Rivalry · Sun 4:30 PM'),
 ('capricorn','Capricorn · Sun 6:10 PM'),('pisces','The Long Way Home · Mon 2 AM')]
COL=['#d0402b','#2f6fd0','#2a9d5c','#c08a1a','#8a4fc0','#1a9aa8','#c04f8a']
def load(k,w,f):
  p=os.path.join(O,f'{k}-{w}-{f}.json')
  return json.load(open(p)) if os.path.exists(p) else None
def lines(ax,d,ls,lw):
  if not d:return
  fin=d['finish'];tr=[t for t in d['trace'] if t[0]<=fin+5]
  for j,n in enumerate(d['names']):
    xs=[t[0] for t in tr];ys=[max(-260,min(260,t[2][j])) for t in tr]
    ax.plot(xs,ys,ls,color=COL[j%7],lw=lw,label=n if ls=='-' else None)
def res(d):
  # from the trace at the line (a page may move its rivals after the flag): the nearest rival's gap over the speed there
  if not d:return 'n/a'
  tr=[t for t in d['trace'] if t[0]<=d['finish']]
  if not tr or not d['names']:return 'won' if d['won'] else 'lost'
  t=tr[-1];j=max(range(len(t[2])),key=lambda i:t[2][i]);g=t[2][j];v=max(5,t[4][j] if g>0 else t[3])
  return ('lost' if g>0 else 'won')+f' by {abs(g)/v:.1f}s'
def one(f,title,ax2):
  for ax,k in zip(ax2,['before','now']):
    g=load(k,'good',f);w=load(k,'weak',f)
    ax.axhline(0,color='#888',lw=.8);lines(ax,g,'-',1.4);lines(ax,w,'--',1)
    ax.set_ylim(-260,260);ax.set_title(f'{title}\n{k}: good {res(g)} · weak {res(w)}',fontsize=7.5)
    ax.tick_params(labelsize=6);ax.grid(alpha=.25)
    if g:ax.legend(fontsize=5.5,loc='upper left',ncol=4)
fig,axs=plt.subplots(len(RACES),2,figsize=(11,2.2*len(RACES)))
for (f,t),a2 in zip(RACES,axs):one(f,t,a2)
fig.text(.5,.995,'Rivals: metres ahead of the player (+) or behind (-) over the race. Solid: reference driver. Dashed: weaker driver.',ha='center',va='top',fontsize=9)
fig.tight_layout(rect=(0,0,1,.99));fig.savefig(os.path.join(S,'position-graphs.png'),dpi=110)
for f,t in RACES:
  fig,a2=plt.subplots(1,2,figsize=(11,2.6));one(f,t,a2);fig.tight_layout();fig.savefig(os.path.join(S,f'graph-{f}.png'),dpi=110);plt.close(fig)
# a table of margins
rows=[]
for f,t in RACES:
  r=[t]
  for k in ['before','now']:
    for w in ['good','weak']:r.append(res(load(k,w,f)))
  rows.append(r)
open(os.path.join(S,'margins.txt'),'w').write('\n'.join(' | '.join(r) for r in rows)+'\n')
print('\n'.join(' | '.join(r) for r in rows))
