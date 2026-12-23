import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.patheffects as pe
import numpy as np
SERIF = ['Georgia', 'DejaVu Sans']; SANS = ['Avenir Next Condensed', 'DejaVu Sans']; SANS2 = ['Avenir Next', 'DejaVu Sans']
DAY = {'fri': '#3f7fd8', 'sat': '#e08a1e', 'sun': '#2e9e6a', 'mon': '#9a6ad0'}
def halo(w=3, c='white', a=0.9):
    return [pe.withStroke(linewidth=w, foreground=c, alpha=a)]
def text(ax, x, y, s, size=10, color='#1d1d1d', font=SANS, weight='normal', w=3, hc='white', **k):
    return ax.text(x, y, s, fontsize=size, color=color, family=font, weight=weight, path_effects=halo(w, hc), zorder=k.pop('zorder', 30), **k)
def catmull(P, n=12):
    P = np.asarray(P, float)
    if len(P) < 3: return P
    Q = np.vstack([P[0] * 2 - P[1], P, P[-1] * 2 - P[-2]]); out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1]); return np.array(out)
def offset(P, d):
    P = np.asarray(P, float)
    if abs(d) < 1e-9 or len(P) < 2: return P
    T = np.gradient(P, axis=0); L = np.hypot(T[:, 0], T[:, 1])[:, None]; L[L == 0] = 1; T = T / L
    N = np.stack([T[:, 1], -T[:, 0]], 1)            # to the right of travel
    return P + N * d
def length(P):
    P = np.asarray(P); return float(np.sum(np.hypot(*np.diff(P, axis=0).T)))
def point_at(P, f):
    P = np.asarray(P); seg = np.hypot(*np.diff(P, axis=0).T); c = np.concatenate([[0], np.cumsum(seg)]); t = f * c[-1]
    i = min(np.searchsorted(c, t) - 1, len(P) - 2); i = max(i, 0); q = (t - c[i]) / (seg[i] or 1)
    p = P[i] + (P[i + 1] - P[i]) * q; ang = np.degrees(np.arctan2(*(P[i + 1] - P[i])[::-1])); return p, ang
