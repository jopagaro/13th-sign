# rigid fits of pages that drive Keep Up's road (Going Home, Virgo, Pisces' end, the Pisces road) onto Keep Up's, and where their own ends land
import json, math, numpy as np, sys, os
D = lambda k: json.load(open('map3d/data/%s.json' % k))
def arr(k): return np.array([q[:4] for q in D(k)['pts']], float)
def at(P, s): i = int(np.argmin(abs(P[:, 0] - s))); return P[i, 1:4]
def kfit(A, B):
    ca, cb = A.mean(0), B.mean(0); H = (A - ca).T @ (B - cb); U, S, Vt = np.linalg.svd(H); R = Vt.T @ U.T
    if np.linalg.det(R) < 0: Vt[-1] *= -1; R = Vt.T @ U.T
    return lambda p: (R @ (np.asarray(p, float) - ca)) + cb
KU = arr('keep-up')
def fitrev(k, s0, s1, off, step=20):
    """page metre s (s0..s1) is Keep Up's metre off - s"""
    P = arr(k); ss = np.arange(s0, s1, step)
    A = np.array([at(P, s)[:2] for s in ss]); B = np.array([at(KU, off - s)[:2] for s in ss])
    f = kfit(A, B); r = np.hypot(*(np.array([f(a) for a in A]) - B).T)
    dz = np.array([at(P, s)[2] - at(KU, off - s)[2] for s in ss])
    return f, r, dz, P
def best(k, s0, s1, guess):
    o = min(range(guess - 80, guess + 81, 2), key=lambda o: fitrev(k, s0, s1, o)[1].mean()); return o
for k, s0, s1, g in [('going-home', 560, 7200, 7268), ('virgo', 560, 7200, 7268)]:
    o = best(k, s0, s1, g); f, r, dz, P = fitrev(k, s0, s1, o)
    print(k, 'KU metre = %d - s' % o, 'rms %.2f m, max %.2f m' % (math.sqrt((r**2).mean()), r.max()), 'dz mean %.1f sd %.1f' % (dz.mean(), dz.std()))
    for s in [0, 100, 300, 520, 528]: print('   %s s=%d -> KU frame (%.1f, %.1f)' % (k, s, *f(at(P, s)[:2])))
    json.dump({'off': o}, open('docs/polish/tools/links/fit-%s.json' % k, 'w'))
