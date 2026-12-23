# w3-city: lays a page's road the way its world.js does (1 m steps, heading = h0 + sum of eased bends) from a point of Keep Up's world (KU),
# prints where it passes, writes the line for plotku.py.   python3 design.py aries|drive [out.json]
import json, math, sys, os
import numpy as np
R = os.path.join(os.path.dirname(__file__), '..', '..', '..', '..')
ku = json.load(open(os.path.join(R, 'map3d', 'data', 'keep-up.json'))); P = np.array([q[:4] for q in ku['pts']])
def kat(s):
    i = int(np.clip(np.searchsorted(P[:, 0], s) - 1, 0, len(P) - 2)); a, b = P[i], P[i + 1]; f = (s - a[0]) / (b[0] - a[0]); return a[1:3] + (b[1:3] - a[1:3]) * f
def khead(s): a, b = kat(s - 5), kat(s + 5); return math.atan2(b[0] - a[0], b[1] - a[1])
O = kat(8745); h8 = khead(8745); FW = np.array([math.sin(h8), math.cos(h8)]); RT = np.array([math.cos(h8), -math.sin(h8)])
LAP = lambda x, y: O + RT * x + FW * (y + 272)
TOLAP = lambda p: (float(np.dot(p - O, RT)), float(np.dot(p - O, FW) - 272))
def sm(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def lay(p0, h0, bends, s0, s1):
    T = {}; x, y = p0
    H = lambda s: h0 + sum(math.radians(d) * sm(a, b, s) for a, b, d in bends)
    for j in range(0, s1 + 1): T[j] = (x, y); h = H(j + .5); x += math.sin(h); y += math.cos(h)
    x, y = p0
    for j in range(0, s0 - 1, -1): h = H(j - .5); x -= math.sin(h); y -= math.cos(h); T[j - 1] = (x, y)
    return T, H
def bends_of(segs, s=0):
    """segs: ('S', metres) or ('T', degrees, arc metres): straights and eased corners -> [[a,b,deg]] in the page's form"""
    out = []
    for g in segs:
        if g[0] == 'S': s += g[1]
        else: out.append([s, s + g[2], g[1]]); s += g[2]
    return out, s
