"""AFTER: every page's approach to Redwood Academy, and the fork outside the Front Gates. Reads data/<page>.json (trace.cjs) and data/out-<page>.txt (probe.cjs,
each page's road out of its own Front Gates in the gates' frame). Writes shots/approaches/approaches-after.png, then approaches.png = before over after.
python3 docs/polish/tools/approaches/render_after.py"""
import json, os
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D = lambda p: json.load(open(os.path.join(H, 'data', p + '.json')))
S = os.path.join(H, '../../shots/approaches')
def O(p):
    t = open(os.path.join(H, 'data', 'out-' + p + '.txt')).read(); return json.loads(t[t.index('{'):t.rindex('}') + 1])
exec(open(os.path.join(H, 'render.py')).read().split('fig = plt.figure')[0].split('import matplotlib.pyplot as plt')[1].replace("H = os.path","_H = os.path"))  # BLD, PAGES, plan()
C = {'regents':'#1f77b4','rivalry':'#17becf','sagittarius':'#2ca02c','capricorn':'#ff7f0e','keep-up':'#d62728','pisces':'#9467bd'}
fig = plt.figure(figsize=(16,9),dpi=110)
A = fig.add_axes([.03,.08,.5,.85]); B = fig.add_axes([.56,.50,.42,.43]); Cx = fig.add_axes([.56,.06,.42,.38])
plan(A); A.set_xlim(-180,1000); A.set_ylim(-640,260); A.set_aspect('equal'); A.grid(alpha=.15); A.tick_params(labelsize=6)
A.set_title('AFTER: every page\'s road, each set down by its own school; forks and fingerposts (campus metres, north up)',fontsize=9)
lab = {'keep-up':'Keep Up / Libra / Leo / Going Home / Virgo: the lane (lane gates now open inward)','regents':'The Regents: bay road, fork at s 735 (School Hill stub, left)',
       'rivalry':'The Rivalry: the same road in','sagittarius':'Sagittarius: up School Hill; a Y at s 9200 (mirrored: the bay road on the left going out)',
       'capricorn':'Capricorn: out, right bend as the Rivalry, fork at M.fork (bay road stub, right)','pisces':'Pisces: up the lane'}
for p,c in C.items():
    o = D(p); A.plot([q[1] for q in o['pts']],[q[2] for q in o['pts']],color=c,lw=1.6 if p!='rivalry' else 1,ls='-' if p!='rivalry' else '--',label=lab[p],zorder=4)
    m = o['marks']
    if 'stub' in m and isinstance(m['stub'],list):
        A.plot([q[0] for q in m['stub']],[q[1] for q in m['stub']],color=c,lw=3,alpha=.5,zorder=5)
        A.scatter([m['gore'][0]],[m['gore'][1]],marker='^',s=40,color='w',ec=c,lw=1.2,zorder=7)
A.scatter([],[],marker='^',s=40,color='w',ec='k',label='fingerpost: REDWOOD ACADEMY / ELLERY COVE / NORTH BAY')
A.legend(loc='lower right',fontsize=6.3,framealpha=.92)
# gate-local: every page's road out of its own Front Gates
B.set_title('Out of the Front Gates on each page, in the gates\' own frame (out = right, metres)',fontsize=9)
for p in ['regents','rivalry','capricorn','sagittarius']:
    o = O(p); c = C[p]
    B.plot([q[0] for q in o['road']],[q[1] for q in o['road']],color=c,lw=1.6 if p!='rivalry' else 1,ls='-' if p!='rivalry' else '--',label=p)
    if 'inside' in o: B.plot([q[0] for q in o['inside']],[q[1] for q in o['inside']],color=c,lw=1,alpha=.6)
    B.plot([q[0] for q in o['stub']],[q[1] for q in o['stub']],color=c,lw=3,alpha=.45); B.scatter([o['gore'][0]],[o['gore'][1]],marker='^',s=40,color='w',ec=c,lw=1.2,zorder=6)
for y in (-8.1,8.1): B.scatter([0],[y],marker='s',s=30,color='#555',zorder=7)
B.text(5,14,'the piers (GATES.front, one design)',fontsize=6)
B.text(-380,-150,'left: the avenue inside (Regents/Rivalry ease 34°;\nSagittarius, Capricorn straight)',fontsize=6,color='#555')
B.text(40,95,'School Hill on the left going out, the bay road on the right\n(Sagittarius mirrored: its race line turns left at the fork)',fontsize=7)
B.set_xlim(-400,470); B.set_ylim(-200,160); B.set_aspect('equal'); B.grid(alpha=.15); B.tick_params(labelsize=6); B.legend(fontsize=6,loc='lower left')
plan(Cx); Cx.set_xlim(-90,40); Cx.set_ylim(-470,-30); Cx.set_aspect('equal'); Cx.grid(alpha=.15); Cx.tick_params(labelsize=6); Cx.set_title('The Lodge Gate and the redwood lane south',fontsize=9)
for p in ['keep-up','pisces']:
    o = D(p); Cx.plot([q[1] for q in o['pts']],[q[2] for q in o['pts']],color=C[p],lw=1.6)
k = D('keep-up')['marks']
for q in (k['laneL'],k['laneR']): Cx.scatter([q[0]],[q[1]],marker='s',s=40,color=C['keep-up'],ec='k',lw=.5,zorder=6)
Cx.annotate('lane gates, s 392: leaves now fold back inward, up the lane\n(Keep Up, Libra, Leo; Going Home, Virgo, Pisces through KROAD / school.js)',tuple(k['laneR']),xytext=(20,40),textcoords='offset points',fontsize=6,arrowprops=dict(arrowstyle='->',lw=.5))
Cx.scatter([-1],[-57],marker='s',s=60,color='#333',zorder=6); Cx.annotate('Lodge Gate (0,-57): one builder',(-1,-57),xytext=(8,-14),textcoords='offset points',fontsize=6)
r = D('regents')['marks']; sg = D('sagittarius')['marks']
fig.text(.03,.025,f"Front Gates height: Regents/Rivalry {r['zGate']:.0f} m ({r['zGate']-r['zEnd']:.0f} m above the Cove), Capricorn {D('capricorn')['marks']['z']:.0f} m, Sagittarius {sg['z']:.0f} m (left: its race line climbs School Hill in 1.3 km).",fontsize=8)
fig.text(.03,.005,'AFTER (fix-approaches, 23 Dec). trace.cjs + pages.cjs + probe.cjs, render_after.py.',fontsize=7,color='#555')
fig.savefig(os.path.join(S,'approaches-after.png'))
a = Image.open(os.path.join(S,'approaches-before.png')); b = Image.open(os.path.join(S,'approaches-after.png'))
w = max(a.width,b.width); o = Image.new('RGB',(w,a.height+b.height),'white'); o.paste(a,(0,0)); o.paste(b,(0,a.height)); o.save(os.path.join(S,'approaches.png'))
print('ok')
