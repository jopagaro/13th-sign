"""Every page's approach to Redwood Academy on the campus plan (docs/CAMPUS.md frame). Reads data/<page>.json from trace.cjs.
python3 docs/polish/tools/approaches/render.py  ->  docs/polish/shots/approaches/approaches.png"""
import json, os, math
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
H = os.path.dirname(os.path.abspath(__file__)); D = lambda p: json.load(open(os.path.join(H, 'data', p + '.json')))
OUT = os.path.join(H, '../../shots/approaches/approaches.png')
BLD = [(-34.5,-20,-22,20,'North Hall'),(22,-35.1,34.5,35.1,'Main'),(-22,20,8.8,33,''),(8.8,20,22,42,'Chapel'),(-34.5,20,-22,33,''),(-5.2,-28.7,5.2,-19.3,''),
       (-22,-28,-4.4,-20,''),(4.4,-28,22,-20,''),(9.2,-56.9,14.9,-51.6,'Lodge'),(-26,37,9,43.8,''),(-76.5,-12,-60.5,14,'Whitcombe'),(-70,-66,-40,-40,'Athletic')]
PAGES = [('keep-up','#d62728','Keep Up (Fri 11 PM) out of the Lodge Gate; Libra, Leo, Pisces, Going Home, Virgo: the same lane (Keep Up\'s line)'),
         ('regents','#1f77b4','The Regents (Sat 11 AM): drive round the wall, avenue, Front Gates, bay road'),
         ('rivalry','#17becf','The Rivalry (Sun 4:30): the Regents\' road reversed'),
         ('sagittarius','#2ca02c','Sagittarius (Sat 5 PM): up School Hill, set down by its own school (gates at 427.2)'),
         ('capricorn','#ff7f0e','Capricorn (Sun 5:05): out of the Front Gates, set down by its own school (gates at 427.2)'),
         ('pisces','#9467bd','Pisces (Mon 7 AM): up the lane to the Lodge Gate')]
def plan(ax):
    for x0,y0,x1,y1,n in BLD:
        ax.add_patch(Rectangle((x0,y0),x1-x0,y1-y0,fc='#c9b9a6',ec='#6b5a48',lw=.6,zorder=2))
        if n: ax.text((x0+x1)/2,(y0+y1)/2,n,fontsize=5,ha='center',va='center',zorder=3,clip_on=True)
    ax.add_patch(Rectangle((-15,-57),30,29,fc='#bbbbbb',ec='#666',lw=.6,zorder=1)); ax.add_patch(Rectangle((-22,-20),44,40,fc='#d8e4c4',ec='#888',lw=.4,zorder=1))
    ax.plot([38.5,430.5],[-5.8,-5.8],color='#8a6d3b',lw=3,alpha=.35,zorder=1,solid_capstyle='butt'); ax.text(240,-14,'the avenue on the plan: y -5.8, 392 m from the steps',fontsize=6,ha='center',color='#6b4f1d',clip_on=True)
    ax.plot([0,0,52.8,52.8],[-57,-64.9,-64.9,-16],color='#8a6d3b',lw=2,alpha=.35,zorder=1)
fig = plt.figure(figsize=(16,9),dpi=110)
A = fig.add_axes([.03,.08,.5,.85]); B = fig.add_axes([.56,.50,.42,.43]); C = fig.add_axes([.56,.06,.42,.38])
for ax,(x0,x1,y0,y1),t in [(A,(-180,1000,-640,260),'The school and every page\'s road near it, each set down by its own school (campus metres, north up)'),
                           (B,(330,480,-60,120),'The Front Gates: where each page puts the piers'),(C,(-90,40,-470,-30),'The Lodge Gate and the redwood lane south')]:
    plan(ax); ax.set_xlim(x0,x1); ax.set_ylim(y0,y1); ax.set_aspect('equal'); ax.set_title(t,fontsize=9); ax.grid(alpha=.15); ax.tick_params(labelsize=6)
for p,c,lab in PAGES:
    try: o = D(p)
    except Exception: continue
    xs=[q[1] for q in o['pts']]; ys=[q[2] for q in o['pts']]
    for ax in (A,B,C): ax.plot(xs,ys,color=c,lw=1.6 if p!='rivalry' else 1,ls='-' if p!='rivalry' else '--',label=lab if ax is A else None,zorder=4)
m = {p: D(p)['marks'] for p,_,_ in PAGES}
def pier(ax,x,y,c,txt=None,s=40):
    ax.scatter([x],[y],s=s,marker='s',color=c,ec='k',lw=.5,zorder=6)
    if txt: ax.annotate(txt,(x,y),xytext=(6,4),textcoords='offset points',fontsize=6,color=c)
r=m['regents']; pier(B,*r['pierL'],'#1f77b4','Regents/Rivalry piers (s 356, ±8.1)'); pier(B,*r['pierR'],'#1f77b4')
for y in (-5.8-6.2,-5.8+6.2): pier(B,430.5,y,'#2ca02c')
B.annotate('Sagittarius + Capricorn piers (academy.js avenue(): x 430.5, ±6.2, 3.5 m, small)',(430.5,0.4),xytext=(-250,-60),textcoords='offset points',fontsize=6,color='#2ca02c',arrowprops=dict(arrowstyle='->',lw=.5))
B.annotate('Sagittarius/Capricorn "gates" mark: 427.2\n(piers drawn 3.3 m further out)',(427.2,-5.8),xytext=(-200,40),textcoords='offset points',fontsize=6,arrowprops=dict(arrowstyle='->',lw=.5))
B.text(335,110,'The Regents\' avenue bends left 34° (s 130-260) and right 42° (s 330-450):\nset down by its own school its gates stand 93 m north of\nwhere Sagittarius and Capricorn put theirs. Each page is right\nabout its own school; they differ only on this map.',fontsize=6,va='top')
k=m['keep-up']; pier(C,*k['laneL'],'#d62728'); pier(C,*k['laneR'],'#d62728','Keep Up\'s lane gates, s 392 (Going Home, Virgo, Pisces the same)')
pier(C,-1,-57,'#333','Lodge Gate (0,-57): one builder, every page',s=60)
C.text(-85,-80,'Keep Up starts 8 m outside the Lodge Gate (s 0 = campus (-1,-65)).\nThe lane falls 4.9 m to its gates at s 392, Summit Gas at s 545.\nGoing Home, Virgo (KROAD) and Pisces run Keep Up\'s lane backwards:\nsame line, same gates, same Lodge Gate.',fontsize=6,va='top')
A.legend(loc='lower right',fontsize=6.5,framealpha=.9)
A.annotate('Capricorn\'s fork (s -3985), 265 m out',tuple(m['capricorn']['fork']),xytext=(10,20),textcoords='offset points',fontsize=6,color='#ff7f0e',arrowprops=dict(arrowstyle='->',lw=.5,color='#ff7f0e'))
A.annotate('Sagittarius: School Hill (SG.climb 8100)',tuple(m['sagittarius']['climb']),xytext=(-40,-30),textcoords='offset points',fontsize=6,color='#2ca02c',arrowprops=dict(arrowstyle='->',lw=.5,color='#2ca02c'))
z=f"Height of the Front Gates above each page's sea: Regents {r['zGate']-r['zEnd']:.0f} m (above Ellery Cove); Sagittarius {m['sagittarius']['z']-m['sagittarius']['zBay']:.0f} m (above its North Bay road at SG.bay); Capricorn gate z {m['capricorn']['z']:.0f} (fix-sunday's new SCHOOLHILL; the atlas had 42)."
fig.text(.03,.025,z,fontsize=8); fig.text(.03,.005,'BEFORE (the pages as built at 12:00, 23 Dec). Traced from each page\'s own route code: docs/polish/tools/approaches/trace.cjs + pages.cjs, render.py.',fontsize=7,color='#555')
fig.savefig(OUT); print(OUT)
