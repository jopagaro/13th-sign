# w3-city: old and new lines of Aries and the drive to Siberia over Keep Up's world (KU metres), for docs/polish/done-city.md
#   python3 docs/polish/tools/city/routes_diagram.py OLD_ARIES.json OLD_DRIVE.json out.png
import json, math, sys, os
import numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
R = os.path.join(os.path.dirname(__file__), '..', '..', '..', '..')
D = lambda k: json.load(open(os.path.join(R, 'map3d', 'data', k + '.json')))
ku = D('keep-up'); P = np.array([q[:3] for q in ku['pts']])
at = lambda s: P[int(np.argmin(abs(P[:, 0] - s))), 1:3]
def head(arr, s): a = arr[int(np.argmin(abs(arr[:, 0] - s + 5))), 1:3]; b = arr[int(np.argmin(abs(arr[:, 0] - s - 5))), 1:3]; return math.atan2(b[0] - a[0], b[1] - a[1])
def old(path):  # the old pages were set down from Altair's kerb with Keep Up's heading (map3d/tools/city.py before 23 Dec)
    a = np.array([q[:3] for q in json.load(open(path))['pts']]); th = head(P, 8900) - head(a, 0); p0 = a[int(np.argmin(abs(a[:, 0])))][1:3]
    c, s = math.cos(th), math.sin(th); d = a[:, 1:3] - p0
    return at(8900) + np.c_[d[:, 0] * c + d[:, 1] * s, -d[:, 0] * s + d[:, 1] * c], a[:, 0]
fig, ax = plt.subplots(figsize=(8, 11)); ax.set_aspect('equal')
ax.axhspan(2000, 4868, color='#9cc3df'); ax.axhline(4868, color='k', lw=.5)
m = (P[:, 0] > 4000) & (P[:, 0] <= 8900); ax.plot(P[m, 1], P[m, 2], color='#888', lw=4, label='Keep Up (to Altair)')
for f, c, n in [(sys.argv[1], '#e9a', 'Aries before'), (sys.argv[2], '#9bd', 'drive before')]:
    xy, s = old(f); ax.plot(xy[:, 0], xy[:, 1], '--', color=c, lw=1.5, label=n)
for k, c, n, end in [('aries', '#c03', 'Aries now', 4491), ('altair-to-siberia', '#14c', 'the drive now', 4490)]:
    a = np.array([q[:3] for q in D(k)['pts']]); a = a[a[:, 0] <= end]; ax.plot(a[:, 1], a[:, 2], color=c, lw=2.5, label=n)
for nm, p in [('Altair', at(8900)), ('Ascension Bridge (south approach)', (534, 4880)), ('Long Pier', (-73, 4662)), ('Siberia', (2325, 6252))]:
    ax.plot(*p, 'k*', ms=10); ax.annotate(nm, p, (6, 6), textcoords='offset points', fontsize=8)
ax.set_xlim(3200, -2600); ax.set_ylim(2200, 11000); ax.legend(fontsize=7, loc='lower left'); ax.set_title('Aries and the drive to Siberia, before and after (Keep Up world, m; x flipped so the map reads like v2b)', fontsize=8)
plt.savefig(sys.argv[3], dpi=90, bbox_inches='tight')
