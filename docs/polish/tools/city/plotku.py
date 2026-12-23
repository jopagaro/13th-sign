# w3-city: Keep Up's world (KU frame) with the city pages' streets, for routing Aries and the drive to Siberia.
#   python3 docs/polish/tools/city/plotku.py [out.png] [routes.json]
import json, math, sys, os
import numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
R = os.path.join(os.path.dirname(__file__), '..', '..', '..', '..')
D = lambda k: json.load(open(os.path.join(R, 'map3d', 'data', k + '.json')))
ku = D('keep-up'); P = np.array([q[:4] for q in ku['pts']])
def at(s): return P[int(np.argmin(abs(P[:, 0] - s))), 1:3]
def head(s): a, b = at(s - 5), at(s + 5); return math.atan2(b[0] - a[0], b[1] - a[1])
O = at(8745); h = head(8745); FW = np.array([math.sin(h), math.cos(h)]); RT = np.array([math.cos(h), -math.sin(h)])
LAP = lambda p: O + RT * p[0] + FW * (p[1] + 272)
fig, ax = plt.subplots(figsize=(16, 16)); ax.set_aspect('equal')
ax.axhspan(3000, 4868, color='#9cc3df'); ax.axhline(4868, color='k', lw=.5)
harb = [[-1 - x, -65 - y] for x, y in D('city')['harbour']]; ax.fill(*np.array(harb).T, color='#9cc3df')
m = (P[:, 0] > 4000); ax.plot(P[m, 1], P[m, 2], 'b-', lw=3, label='Keep Up')
for s in range(4800, 9400, 100): p = at(s); ax.text(p[0], p[1], str(s), fontsize=6, color='b')
for c in [6880, 7180, 7310, 7440, 7570, 7890, 8010, 8130, 8250, 8745, 9030, 9160]:
    hh = head(c); r = np.array([math.cos(hh), -math.sin(hh)])
    for e in (-1, 1): a = at(c) + r * e * 8; b = at(c) + r * e * 130; ax.plot([a[0], b[0]], [a[1], b[1]], 'b-', lw=1)
W = ku['WAYS']
for k, col in (('hill', 'orange'), ('harbor', 'm')):
    L = np.array(W[k]); ax.plot(L[:, 1], L[:, 2], '-', color=col, lw=2, label='Libra ' + k)
for n, x, y, z in W['streets']: ax.text(x, y, n, fontsize=7, color='m')
HL = np.array(ku['HL']); ax.plot(HL[:, 1], HL[:, 2], 'g-', lw=2, label='Beaumont (HL)')
G = np.array([q[:4] for q in D('gemini')['pts']]); GL = np.array([LAP(q[1:3]) for q in G]); ax.plot(GL[:, 0], GL[:, 1], 'r-', lw=2, label='Gemini lap')
for s, n in D('gemini')['sections']: p = LAP(G[int(np.argmin(abs(G[:, 0] - s))), 1:3]); ax.text(p[0], p[1], n, fontsize=7, color='r')
sib = LAP([0, 0]); ax.plot(*sib, 'r*', ms=14); ax.text(sib[0] + 10, sib[1], 'SIBERIA', color='r')
alt = at(8900); ax.plot(*alt, 'k*', ms=14); ax.text(alt[0] + 10, alt[1], 'ALTAIR', color='k')
BX = 534
for x, L_, w, k in [[1750,120,17,0],[1880,90,9,1],[2010,125,17,0],[-610,110,16,0],[-470,95,9,1],[150,118,17,0],[285,92,9,1],[430,150,23,2],[600,125,17,0],[735,118,17,0],[870,100,9,1],[1010,128,18,0],[1160,120,17,0],[1310,95,9,1],[1460,125,17,0],[1600,118,17,0]]:
    ax.add_patch(plt.Rectangle((BX + x - w, 4868 - L_), 2 * w, L_, color='#866'))
ax.add_patch(plt.Rectangle((BX - 232 - 78, 4877), 156, 30, color='#a66')); ax.text(BX - 232, 4870, 'KU ferry terminal', fontsize=7)
ax.add_patch(plt.Rectangle((BX - 22, 4855), 44, 42, color='#555')); ax.text(BX + 25, 4850, 'S anchorage', fontsize=7)
if len(sys.argv) > 2:
    for name, pts in json.load(open(sys.argv[2])).items():
        A = np.array(pts); ax.plot(A[:, 0], A[:, 1], '-', lw=2.5, label=name)
        for i in range(0, len(A), 250): ax.text(A[i, 0], A[i, 1], str(i), fontsize=7)
ax.set_xlim(-800, 3400); ax.set_ylim(4500, 7500); ax.invert_xaxis(); ax.invert_yaxis()   # campus north up, east right
ax.legend(loc='lower right'); ax.grid(alpha=.3)
plt.savefig(sys.argv[1] if len(sys.argv) > 1 else '/tmp/ku.png', dpi=70, bbox_inches='tight')
