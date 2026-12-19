#!/usr/bin/env python3
# Parked street cars for the Altair street scene (three invented mid-2000s types,
# no badges, no real models): sedan, suv, towncar.
#
# Run from anywhere (needs only python3 + numpy):
#     python3 gen_cars.py            # writes ../media/cars.bin and ../media/cars.json
#     python3 gen_cars.py --check    # re-reads those two files and prints counts/bounds
#
# Output layout: metres, +Y front, +Z up, left-hand drive, tyres on z=0.
#   vertex (18 bytes LE): int16 xyz = metres*9000, int8 normal*127, pad,
#                         uint16 u,v (0), uint8 rgb, uint8 kind
#   indices: uint32 triangles, opaque first, glass straight after.
#   kind: 0 matte, 1 semi-gloss black, 2 polished metal, 3 satin metal,
#         4 body paint (white, tinted by the engine), 5 glass, 6 red lens, 7 clear lens
#
# How the cars are made: the lower body and the greenhouse are each a loft of
# B-spline cross-sections along the length (side profile, plan and section
# parameters are smooth curves of y). Wheel arches trim the lower edge of the
# body sections along circles. Lamps, grille, shut lines and trim are patches
# projected onto that surface and lifted a few millimetres.
import json, math, os, sys, warnings
import numpy as np

warnings.filterwarnings('ignore')        # numpy matmul warnings on this platform are spurious

SCALE = 9000.0
LIFT = 1.4                 # all projected trim is lifted off the skin by its own offset times this
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'media')

PAINT = (255, 255, 255)
GLASS = (3, 5, 17)
BLACK = (17, 15, 26)
DARK = (10, 10, 13)
ALLOY = (135, 130, 128)
CHROME = (150, 148, 146)
RED = (120, 10, 14)
CLEAR = (200, 205, 215)


# ------------------------------------------------------------------ maths
def unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v, axis=-1, keepdims=True)
    return v / np.maximum(n, 1e-12)


def pchip(xs, ys):
    """Monotone cubic through key points (no overshoot)."""
    xs = np.asarray(xs, float); ys = np.asarray(ys, float)
    h = np.diff(xs); d = np.diff(ys) / h
    m = np.zeros_like(xs)
    for k in range(1, len(xs) - 1):
        if d[k - 1] * d[k] > 0:
            w1 = 2 * h[k] + h[k - 1]; w2 = h[k] + 2 * h[k - 1]
            m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k])
    m[0] = d[0]; m[-1] = d[-1]

    def f(x):
        x = np.asarray(x, float); xc = np.clip(x, xs[0], xs[-1])
        k = np.clip(np.searchsorted(xs, xc) - 1, 0, len(xs) - 2)
        t = (xc - xs[k]) / h[k]
        return ((2 * t**3 - 3 * t**2 + 1) * ys[k] + (t**3 - 2 * t**2 + t) * h[k] * m[k]
                + (-2 * t**3 + 3 * t**2) * ys[k + 1] + (t**3 - t**2) * h[k] * m[k + 1])
    return f


def profile(keys, yR, yF, a=0.05):
    """Side-view curve z(y). Near both ends the abscissa is warped like a square
    root so the curve meets the tip with a vertical tangent (round nose/tail)."""
    def q(y):
        y = np.asarray(y, float)
        dF = np.maximum(yF - y, 0); dR = np.maximum(y - yR, 0)
        return y - (np.sqrt(dF * (dF + a)) - dF) + (np.sqrt(dR * (dR + a)) - dR)
    ks = sorted(keys)
    f = pchip(q([k[0] for k in ks]), [k[1] for k in ks])
    return lambda y: f(q(y))


def keys(pts):
    pts = sorted(pts)
    return pchip([p[0] for p in pts], [p[1] for p in pts])


_basis = {}


def bspline_half(ctrl_half, nd=260):
    """Dense samples of a clamped cubic B-spline through the mirrored control
    polygon; returns the right half (bottom -> centre line) and its parameter."""
    full = np.vstack([ctrl_half, ctrl_half[::-1] * [-1, 1]])
    n = len(full)
    if n not in _basis:
        k = 3
        kn = np.concatenate([[0] * k, np.arange(n - k + 1), [n - k] * k]).astype(float)
        t = np.linspace(0, (n - k) / 2.0, nd)
        B = np.zeros((nd, n + k))
        for i in range(len(kn) - 1):
            B[:, i] = (t >= kn[i]) & (t < kn[i + 1])
        for d in range(1, k + 1):
            Bn = np.zeros_like(B)
            for i in range(len(kn) - 1 - d):
                a = kn[i + d] - kn[i]; b = kn[i + d + 1] - kn[i + 1]
                if a > 0: Bn[:, i] += (t - kn[i]) / a * B[:, i]
                if b > 0: Bn[:, i] += (kn[i + d + 1] - t) / b * B[:, i + 1]
            B = Bn
        _basis[n] = (B[:, :n], t)
    B, t = _basis[n]
    D = B @ full
    D[-1, 0] = 0.0
    return D, t


def arclen(D):
    return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(D, axis=0), axis=1))])


def smooth_normals(P, T):
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    N = np.zeros_like(P)
    for k in range(3):
        np.add.at(N, T[:, k], fn)
    return unit(N)


def grid_tris(J, M, main=None):
    """Triangles of a J x M vertex grid (index j*M+i). main[j,i] chooses the
    (j,i)-(j+1,i+1) diagonal for that quad."""
    j, i = np.meshgrid(np.arange(J - 1), np.arange(M - 1), indexing='ij')
    a = (j * M + i).ravel(); b = ((j + 1) * M + i).ravel()
    c = (j * M + i + 1).ravel(); d = ((j + 1) * M + i + 1).ravel()
    t1 = np.stack([a, b, c], 1); t2 = np.stack([b, d, c], 1)
    if main is not None:
        mm = main.ravel()
        t1[mm] = np.stack([a, b, d], 1)[mm]; t2[mm] = np.stack([a, d, c], 1)[mm]
    T = np.empty((len(a) * 2, 3), int)
    T[0::2] = t1; T[1::2] = t2
    return T          # triangle 2q and 2q+1 belong to quad q = j*(M-1)+i


def drop_degenerate(P, T):
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    return np.linalg.norm(fn, axis=1) > 1e-10


# ------------------------------------------------------------------ mesh store
class Mesh:
    def __init__(s):
        s.P = []; s.N = []; s.C = []; s.K = []; s.T = []; s.n = 0

    def add(s, P, N, T, kind, col, flip=False):
        P = np.asarray(P, float).reshape(-1, 3); T = np.asarray(T, int).reshape(-1, 3)
        if len(T) == 0: return
        N = np.asarray(N, float).reshape(-1, 3)
        used = np.unique(T)
        remap = -np.ones(len(P), int); remap[used] = np.arange(len(used))
        P = P[used]; N = N[used]; T = remap[T]
        if flip:
            T = T[:, ::-1]; N = -N
        # make every triangle wind the way its vertex normals point
        fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
        bad = (fn * (N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]])).sum(1) < 0
        T = T.copy(); T[bad] = T[bad][:, ::-1]
        s.P.append(P); s.N.append(N); s.T.append(T + s.n)
        s.K.append(np.full(len(P), kind, np.uint8))
        s.C.append(np.tile(np.array(col, np.uint8), (len(P), 1)))
        s.n += len(P)

    def soup(s, P, T, kind, col, flip=False, mirror=False):
        """Add with normals computed from the triangles (smooth)."""
        P = np.asarray(P, float).reshape(-1, 3); T = np.asarray(T, int).reshape(-1, 3)
        T = T[drop_degenerate(P, T)]
        if flip: T = T[:, ::-1]
        s.add(P, smooth_normals(P, T), T, kind, col)
        if mirror:
            Pm = P * [-1, 1, 1]; Tm = T[:, ::-1]
            s.add(Pm, smooth_normals(Pm, Tm), Tm, kind, col)

    def arrays(s):
        return (np.vstack(s.P), np.vstack(s.N), np.vstack(s.C), np.concatenate(s.K), np.vstack(s.T))


# ------------------------------------------------------------------ primitives
def rot(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx


def sbox(M, c, h, kind, col, R=None, e=0.35, nu=16, nv=9, mirror=False):
    """Rounded box (superellipsoid). e -> 0 is a sharp box, 1 an ellipsoid."""
    u = np.linspace(-math.pi, math.pi, nu + 1); v = np.linspace(-math.pi / 2, math.pi / 2, nv + 1)
    U, V = np.meshgrid(u, v, indexing='ij')
    f = lambda w: np.sign(w) * np.abs(w) ** e
    g = lambda w: np.sign(w) * np.abs(w) ** (2 - e)
    P = np.stack([f(np.cos(V)) * f(np.cos(U)), f(np.cos(V)) * f(np.sin(U)), f(np.sin(V))], -1) * h
    N = np.stack([g(np.cos(V)) * g(np.cos(U)), g(np.cos(V)) * g(np.sin(U)), g(np.sin(V))], -1) / np.asarray(h, float)
    P = P.reshape(-1, 3); N = unit(N.reshape(-1, 3))
    if R is not None:
        P = P @ R.T; N = N @ R.T
    P = P + c
    T = grid_tris(nu + 1, nv + 1)
    T = T[drop_degenerate(P, T)]
    M.add(P, N, T, kind, col)
    if mirror:
        M.add(P * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1], kind, col)


def lathe_x(prof, seg, phase=0.0):
    """Revolve a profile of (x, r) points about the X axis. Returns P, T."""
    prof = np.asarray(prof, float)
    a = phase + np.linspace(0, 2 * math.pi, seg + 1)
    P = np.stack([np.repeat(prof[:, 0][None], seg + 1, 0),
                  prof[:, 1][None] * np.cos(a)[:, None],
                  prof[:, 1][None] * np.sin(a)[:, None]], -1).reshape(-1, 3)
    return P, grid_tris(seg + 1, len(prof))


def smooth_poly(pts, n):
    """Open clamped cubic B-spline through a control polygon, n samples."""
    pts = np.asarray(pts, float); m = len(pts); k = 3
    kn = np.concatenate([[0] * k, np.arange(m - k + 1), [m - k] * k]).astype(float)
    t = np.linspace(0, m - k - 1e-9, n)
    B = np.zeros((n, m + k))
    for i in range(len(kn) - 1):
        B[:, i] = (t >= kn[i]) & (t < kn[i + 1])
    for d in range(1, k + 1):
        Bn = np.zeros_like(B)
        for i in range(len(kn) - 1 - d):
            a = kn[i + d] - kn[i]; b = kn[i + d + 1] - kn[i + 1]
            if a > 0: Bn[:, i] += (t - kn[i]) / a * B[:, i]
            if b > 0: Bn[:, i] += (kn[i + d + 1] - t) / b * B[:, i + 1]
        B = Bn
    return B[:, :m] @ pts


def tube(M, p0, p1, r, kind, col, seg=12, cap=True, capcol=None):
    p0 = np.asarray(p0, float); p1 = np.asarray(p1, float)
    ax = unit(p1 - p0)
    a = unit(np.cross(ax, [0, 0, 1] if abs(ax[2]) < 0.9 else [1, 0, 0])); b = np.cross(ax, a)
    ang = np.linspace(0, 2 * math.pi, seg + 1)
    ring = np.cos(ang)[:, None] * a + np.sin(ang)[:, None] * b
    P = np.concatenate([p0 + ring * r, p1 + ring * r])
    N = np.concatenate([ring, ring])
    T = np.array([[i, i + 1, seg + 1 + i] for i in range(seg)] + [[i + 1, seg + 2 + i, seg + 1 + i] for i in range(seg)])
    M.add(P, N, T, kind, col)
    if cap:
        for p, s in ((p0, -1), (p1, 1)):
            Pc = np.concatenate([[p], p + ring * r]); Nc = np.tile(ax * s, (len(Pc), 1))
            Tc = np.array([[0, i + 1, i + 2] if s > 0 else [0, i + 2, i + 1] for i in range(seg)])
            M.add(Pc, Nc, Tc, kind, capcol if (capcol and s > 0) else col)


def torus(M, c, R0, r, Rm, kind, col, nu=28, nv=8):
    u = np.linspace(0, 2 * math.pi, nu + 1); v = np.linspace(0, 2 * math.pi, nv + 1)
    U, V = np.meshgrid(u, v, indexing='ij')
    P = np.stack([(R0 + r * np.cos(V)) * np.cos(U), (R0 + r * np.cos(V)) * np.sin(U), r * np.sin(V)], -1).reshape(-1, 3)
    N = np.stack([np.cos(V) * np.cos(U), np.cos(V) * np.sin(U), np.sin(V)], -1).reshape(-1, 3)
    M.add(P @ Rm.T + c, N @ Rm.T, grid_tris(nu + 1, nv + 1), kind, col)


def quad(M, p, kind, col, mirror=False):
    p = np.asarray(p, float)
    n = unit(np.cross(p[1] - p[0], p[3] - p[0]))
    M.add(p, np.tile(n, (4, 1)), [[0, 1, 2], [0, 2, 3]], kind, col)
    if mirror:
        pm = p[::-1] * [-1, 1, 1]
        M.add(pm, np.tile(n * [-1, 1, 1], (4, 1)), [[0, 1, 2], [0, 2, 3]], kind, col)


# ------------------------------------------------------------------ projection of patches
class Collider:
    def __init__(s, P, T, N):
        T = T[drop_degenerate(P, T)]
        s.P, s.T, s.N = P, T, N
        s.fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])

    def cast(s, O, d):
        """Parallel rays from points O along d. Returns hit mask, position, normal."""
        d = unit(d); O = np.asarray(O, float).reshape(-1, 3)
        a = np.cross(d, [0, 0, 1.0])
        if np.linalg.norm(a) < 1e-6: a = np.cross(d, [0, 1.0, 0])
        a = unit(a); b = np.cross(d, a)
        ou, ov, ow = O @ a, O @ b, O @ d
        T = s.T[(s.fn @ d) < 0]
        tu, tv, tw = s.P @ a, s.P @ b, s.P @ d
        A, B, C = T[:, 0], T[:, 1], T[:, 2]
        umin = np.minimum(np.minimum(tu[A], tu[B]), tu[C]); umax = np.maximum(np.maximum(tu[A], tu[B]), tu[C])
        vmin = np.minimum(np.minimum(tv[A], tv[B]), tv[C]); vmax = np.maximum(np.maximum(tv[A], tv[B]), tv[C])
        keep = (umax >= ou.min()) & (umin <= ou.max()) & (vmax >= ov.min()) & (vmin <= ov.max())
        T = T[keep]; A, B, C = T[:, 0], T[:, 1], T[:, 2]
        hit = np.zeros(len(O), bool); pos = np.zeros((len(O), 3)); nor = np.zeros((len(O), 3))
        if len(T) == 0: return hit, pos, nor
        e1u = tu[B] - tu[A]; e1v = tv[B] - tv[A]; e2u = tu[C] - tu[A]; e2v = tv[C] - tv[A]
        den = e1u * e2v - e2u * e1v
        den = np.where(np.abs(den) < 1e-14, 1e-14, den)
        for c0 in range(0, len(O), 256):
            sl = slice(c0, c0 + 256)
            pu = ou[sl, None] - tu[A][None]; pv = ov[sl, None] - tv[A][None]
            w1 = (pu * e2v - e2u * pv) / den; w2 = (e1u * pv - pu * e1v) / den
            inside = (w1 >= -1e-6) & (w2 >= -1e-6) & (w1 + w2 <= 1 + 1e-6)
            dep = tw[A] + w1 * (tw[B] - tw[A]) + w2 * (tw[C] - tw[A])
            dep = np.where(inside, dep, np.inf)
            k = np.argmin(dep, axis=1); r = np.arange(len(k))
            ok = np.isfinite(dep[r, k])
            hit[sl] = ok
            W1 = w1[r, k][:, None]; W2 = w2[r, k][:, None]
            pos[sl] = O[sl] + (dep[r, k] - ow[sl])[:, None] * d * ok[:, None]
            nor[sl] = unit(s.N[A[k]] * (1 - W1 - W2) + s.N[B[k]] * W1 + s.N[C[k]] * W2)
        return hit, pos, nor


def frame(view, yaw=0.0, origin=(0, 0, 0)):
    a, b, d = {'front': ((1, 0, 0), (0, 0, 1), (0, -1, 0)),
               'rear': ((1, 0, 0), (0, 0, 1), (0, 1, 0)),
               'right': ((0, 1, 0), (0, 0, 1), (-1, 0, 0)),
               'left': ((0, 1, 0), (0, 0, 1), (1, 0, 0)),
               'top': ((1, 0, 0), (0, 1, 0), (0, 0, -1))}[view]
    Rz = rot(z=yaw)
    return dict(o=np.array(origin, float), a=Rz @ np.array(a, float), b=np.array(b, float), d=Rz @ np.array(d, float))


def decal(M, col, fr, uv, kind, colour, off=0.004, mirror=False, jump=0.10, closed=False):
    """Project a grid of (u,v) points [nu,nv,2] onto the collider and add it as a
    patch lifted by off along the surface normal."""
    uv = np.asarray(uv, float); nu, nv = uv.shape[:2]
    for mir in ((False, True) if mirror else (False,)):
        o, a, b, d = fr['o'].copy(), fr['a'].copy(), fr['b'].copy(), fr['d'].copy()
        if mir:
            o[0] *= -1; a[0] *= -1; d[0] *= -1
        O = o + uv[..., :1].reshape(-1, 1) * a + uv[..., 1:].reshape(-1, 1) * b - d * 6.0
        hit, pos, nor = col.cast(O, d)
        P = pos + nor * off * LIFT
        T = grid_tris(nu, nv)
        if closed:
            pass
        ok = hit[T].all(1)
        dep = P @ d
        ok &= (dep[T].max(1) - dep[T].min(1)) < jump
        T = T[ok]
        T = T[drop_degenerate(P, T)]
        if len(T) == 0: continue
        M.add(P, nor, T, kind, colour)


def ruled(u0, u1, lo, hi, nu, nv, cos=False):
    t = np.linspace(0, 1, nu + 1)
    if cos: t = 0.5 - 0.5 * np.cos(t * math.pi)
    u = u0 + (u1 - u0) * t
    l = np.array([lo(x) for x in u]) if callable(lo) else np.full(len(u), lo, float)
    h = np.array([hi(x) for x in u]) if callable(hi) else np.full(len(u), hi, float)
    s = np.linspace(0, 1, nv + 1)
    return np.stack([np.repeat(u[:, None], nv + 1, 1), l[:, None] + (h - l)[:, None] * s[None]], -1)


def fill(outline, nr=5):
    """Polar fill of a star-shaped closed outline [n,2]."""
    o = np.asarray(outline, float); c = o.mean(0)
    r = np.linspace(0, 1, nr + 1) ** 0.8
    return c + (o[:, None, :] - c) * r[None, :, None]


def ribbon(poly, w):
    p = np.asarray(poly, float)
    t = np.gradient(p, axis=0); t = unit(t)
    n = np.stack([-t[:, 1], t[:, 0]], -1)
    return np.stack([p - n * w / 2, p + n * w / 2], 1)


def resample(poly, step):
    p = np.asarray(poly, float)
    s = arclen(p); n = max(2, int(math.ceil(s[-1] / step)) + 1)
    t = np.linspace(0, s[-1], n)
    return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], -1)


def superellipse(cu, cv, ru, rv, e=2.5, n=40):
    a = np.linspace(0, 2 * math.pi, n + 1)
    f = lambda w: np.sign(w) * np.abs(w) ** (2.0 / e)
    return np.stack([cu + ru * f(np.cos(a)), cv + rv * f(np.sin(a))], -1)


def poly_round(pts, n=6, r=0.3):
    """Closed polygon with corners rounded (quadratic), r = fraction of edge."""
    pts = np.asarray(pts, float); out = []
    m = len(pts)
    for k in range(m):
        p0, p1, p2 = pts[k - 1], pts[k], pts[(k + 1) % m]
        a = p1 + (p0 - p1) * r; b = p1 + (p2 - p1) * r
        for t in np.linspace(0, 1, n + 1):
            out.append((1 - t) ** 2 * a + 2 * t * (1 - t) * p1 + t * t * b)
    out.append(out[0])
    return np.array(out)


# ------------------------------------------------------------------ lower body
def stations(must, lo, hi, maxgap, tips=True, tip_first=0.0008, tip_ratio=1.42, tip_n=18):
    ys = set(round(float(y), 5) for y in must if lo <= y <= hi)
    ys.add(lo); ys.add(hi)
    if tips:
        d = tip_first
        for k in range(tip_n):
            ys.add(round(lo + d, 5)); ys.add(round(hi - d, 5)); d *= tip_ratio
    ys = sorted(ys)
    # thin out points that crowd each other (keep must points)
    mustset = set(round(float(y), 5) for y in must) | {lo, hi}
    out = [ys[0]]
    for y in ys[1:]:
        dist_tip = min(abs(y - lo), abs(hi - y))
        mingap = max(0.0006, min(0.03, 0.22 * dist_tip))
        if y - out[-1] < mingap and y not in mustset:
            continue
        out.append(y)
    res = [out[0]]
    for y in out[1:]:
        gap = y - res[-1]
        if gap > maxgap:
            n = int(math.ceil(gap / maxgap))
            res += [res[-1] + gap * k / n for k in range(1, n)]
        res.append(y)
    return np.array(res)


class Car:
    pass


def arch_z(S, y):
    z = -1.0
    for yc in (S.axF, S.axR):
        d = abs(y - yc)
        if d < S.archR:
            z = max(z, S.archZ + math.sqrt(S.archR**2 - d * d))
    return z


BODY_COUNTS = [3, 1, 2, 6, 3, 4, 6, 9]   # row intervals: floor, under-lip, sill band, lower side, crease, upper side, shoulder, top
BODY_T = [2.0, 5.35, 6.25, 8.0, 9.3]     # spline parameter of: sill corner, below crease, above crease, shoulder, top


def body_section(S, y):
    W = float(S.W(y)); zb = float(S.zb(y)); zt = max(float(S.zt(y)), zb)
    zs = zb + float(S.fs(y)) * (zt - zb)
    H = zs - zb; T = zt - zs
    tuck = min(S.tuck, 0.12 * W); tum = min(S.tum, 0.12 * W); sh = min(S.sh, 0.3 * W); ru = min(S.sill_r, 0.3 * W)
    wb = float(S.waist); cz = S.crease * min(1.0, H / 0.5)
    C = np.array([[0.0, zb],
                  [0.45 * W, zb],
                  [W - tuck - ru, zb],
                  [W - tuck, zb + 0.03 * H],
                  [W - 0.35 * tuck, zb + 0.22 * H],
                  [W - 0.06 * tuck, zb + (wb - 0.22) * H],
                  [W, zb + wb * H - cz],
                  [W, zb + wb * H + cz],
                  [W - 0.5 * tum, zb + 0.5 * (wb + 1) * H],
                  [W - tum, zs],
                  [W - tum - sh, zs + 0.55 * T],
                  [0.55 * W, zt - 0.10 * T],
                  [0.20 * W, zt]])
    D, t = bspline_half(C)
    mx = D[:, 0].max()
    if mx > 1e-9: D[:, 0] *= W / mx
    zc = D[-1, 1]
    if zc - zb > 1e-9: D[:, 1] = zb + (D[:, 1] - zb) * (zt - zb) / (zc - zb)
    D[0, 0] = 0.0
    return D, t, zb, zs


def body_half_ring(S, y):
    D, t, zb, zs = body_section(S, y)
    s = arclen(D)
    n = sum(BODY_COUNTS) + 1
    if s[-1] < 1e-9:
        return np.tile(D[0], (n, 1))
    a_sill = float(np.interp(BODY_T[0], t, s))
    s_fix = float(np.interp(BODY_T[1], t, s))
    k0 = int(np.searchsorted(t, BODY_T[0])); k1 = int(np.searchsorted(t, BODY_T[1]))
    za = arch_z(S, y)
    s_cut = a_sill
    if za > zb + 1e-5:
        s_cut = float(np.interp(za, D[k0:k1, 1], s[k0:k1]))
        s_cut = max(a_sill, min(s_cut, s_fix - 0.02))
    s_cl = float(np.interp(zb + S.clad_h, D[k0:k1, 1], s[k0:k1]))
    s_cl = max(s_cl, s_cut + S.clad_arch)
    s_cl = min(s_cl, s_cut + 0.6 * (s_fix - s_cut))
    lip = min(0.03, 0.3 * s_cut)
    anchors = [s_cut, s_cl, s_fix] + [float(np.interp(tt, t, s)) for tt in BODY_T[2:]] + [s[-1]]
    tg = list(np.linspace(0, s_cut - lip, BODY_COUNTS[0] + 1))
    for k, c in enumerate(BODY_COUNTS[2:]):
        tg += list(np.linspace(anchors[k], anchors[k + 1], c + 1)[:-1])
    tg.append(s[-1])
    tg = np.array(tg)
    R = np.stack([np.interp(tg, s, D[:, 0]), np.interp(tg, s, D[:, 1])], -1)
    nf = BODY_COUNTS[0] + 1
    if za > zb + 1e-5:
        # inside a wheel arch: the floor rows become the flat roof of the wheel well
        xc = R[nf, 0]; zc = R[nf, 1]
        fr = np.concatenate([np.linspace(0, 1 - lip / max(xc, 1e-6), BODY_COUNTS[0] + 1), [1.0]])
        R[:nf + 1, 0] = xc * fr; R[:nf + 1, 1] = zc
    return R


def build_body(S):
    must = []
    for yc in (S.axF, S.axR):
        # where the arch circle meets the sill
        for sgn in (-1, 1):
            lo, hi = 0.0, S.archR
            for _ in range(40):
                mid = (lo + hi) / 2
                yy = yc + sgn * mid
                if S.archZ + math.sqrt(S.archR**2 - mid * mid) > float(S.zb(yy)): lo = mid
                else: hi = mid
            dmax = lo
            n = 9
            ph = np.linspace(0, math.pi / 2, n + 1)
            for p in ph:
                must.append(yc + sgn * dmax * math.sin(p))
    ys = stations(must, S.yR, S.yF, S.maxgap)
    half = np.array([body_half_ring(S, y) for y in ys])       # [J,Mh,2]
    J, Mh = half.shape[:2]
    M = 2 * Mh - 1
    P = np.zeros((J, M, 3))
    P[:, :Mh, 0] = half[:, :, 0]; P[:, :Mh, 2] = half[:, :, 1]
    P[:, Mh - 1:, 0] = -half[:, ::-1, 0]; P[:, Mh - 1:, 2] = half[:, ::-1, 1]
    P[:, :, 1] = ys[:, None]
    # wheel-arch lips: push the skin out a little around each arch opening
    for yc in (S.axF, S.axR):
        d = np.sqrt((P[:, :, 1] - yc) ** 2 + (P[:, :, 2] - S.archZ) ** 2) - S.archR
        f = np.clip(1 - d / S.flare_w, 0, 1) ** 2 * (d > -0.02)
        side = np.clip((np.abs(P[:, :, 0]) / np.maximum(S.W(P[:, :, 1]), 1e-6) - 0.75) / 0.2, 0, 1)
        P[:, :, 0] += np.sign(P[:, :, 0]) * S.flare * f * side
    # close the ring under the car: last vertex of the ring = first
    Pf = P.reshape(-1, 3)
    T = grid_tris(J, M)
    keep = drop_degenerate(Pf, T)
    # weld the two floor-centre seams for normals
    Tw = T.copy(); vi = Tw % M; Tw[vi == M - 1] -= (M - 1)
    N = smooth_normals(Pf, Tw[keep])
    N = N.reshape(J, M, 3)
    N[:, M - 1] = N[:, 0]
    N[0] = [0, -1, 0]; N[-1] = [0, 1, 0]
    return dict(ys=ys, P=P, N=N, T=T, keep=keep, J=J, M=M, Mh=Mh)


# ------------------------------------------------------------------ greenhouse
def bubble_section(S, y):
    xb = float(S.gx(y)); z0 = float(S.gz0(y)); zr = max(float(S.gzr(y)), z0 + 0.004)
    cr = min(float(S.gcr(y)), 0.75 * (zr - z0))
    zrail = zr - cr; hs = zrail - z0; L = S.lean * hs
    bulge = S.gbulge * min(1.0, hs / 0.3)
    xr = xb - L
    rr = min(S.grr, 0.4 * xr)
    C = np.array([[xb, z0],
                  [xb - 0.30 * L + bulge, z0 + 0.38 * hs],
                  [xb - 0.72 * L + 0.6 * bulge, z0 + 0.78 * hs],
                  [xr, zrail],
                  [xr - rr, zrail + 0.60 * cr],
                  [0.52 * xr, zr - 0.08 * cr],
                  [0.18 * xr, zr]])
    D, t = bspline_half(C)
    zc = D[-1, 1]
    if zc - z0 > 1e-9: D[:, 1] = z0 + (D[:, 1] - z0) * (zr - z0) / (zc - z0)
    return D, t


def build_bubble(S):
    ns, npl, nt = S.g_rows
    must = list(S.g_must)
    ys = stations(must, S.gy0, S.gy1, S.g_maxgap, tips=False)
    Mh = ns + npl + nt + 1
    half = np.zeros((len(ys), Mh, 2))
    for j, y in enumerate(ys):
        D, t = bubble_section(S, y)
        s = arclen(D)
        s_rail = float(np.interp(2.5, t, s))
        sA = max(s_rail - S.pillar[0], 0.0)
        sB = min(s_rail + S.pillar[1], 0.8 * s[-1])
        sA = min(sA, sB)
        tg = np.concatenate([np.linspace(0, sA, ns + 1)[:-1], np.linspace(sA, sB, npl + 1)[:-1], np.linspace(sB, s[-1], nt + 1)])
        half[j, :, 0] = np.interp(tg, s, D[:, 0]); half[j, :, 1] = np.interp(tg, s, D[:, 1])
    J = len(ys); M = 2 * Mh - 1
    P = np.zeros((J, M, 3))
    P[:, :Mh, 0] = half[:, :, 0]; P[:, :Mh, 2] = half[:, :, 1]
    P[:, Mh - 1:, 0] = -half[:, ::-1, 0]; P[:, Mh - 1:, 2] = half[:, ::-1, 1]
    P[:, :, 1] = ys[:, None]
    # diagonals follow sloped glass edges on the side rows
    main = np.zeros((J - 1, M - 1), bool)
    for edge in S.g_edges:
        ye = edge['y']
        for h in range(ns):
            ya, yb = ye[h], ye[h + 1]
            j = int(np.argmin(np.abs(ys - min(ya, yb))))
            if abs(ys[j] - min(ya, yb)) > 1e-4 or j + 1 >= J or abs(ys[j + 1] - max(ya, yb)) > 1e-4:
                continue
            rising = yb > ya          # edge moves to +y as it goes up
            main[j, h] = rising
            main[j, M - 2 - h] = not rising
    # the default diagonal on the mirrored half is the mirror of 'anti' = 'main'
    base = np.zeros((J - 1, M - 1), bool)
    base[:, Mh - 1:] = True
    for edge in S.g_edges:
        pass
    mainf = base.copy()
    for edge in S.g_edges:
        ye = edge['y']
        for h in range(ns):
            ya, yb = ye[h], ye[h + 1]
            j = int(np.argmin(np.abs(ys - min(ya, yb))))
            if abs(ys[j] - min(ya, yb)) > 1e-4 or j + 1 >= J or abs(ys[j + 1] - max(ya, yb)) > 1e-4:
                continue
            rising = yb > ya
            mainf[j, h] = rising
            mainf[j, M - 2 - h] = not rising
    Pf = P.reshape(-1, 3)
    T = grid_tris(J, M, mainf)
    keep = drop_degenerate(Pf, T)
    N = smooth_normals(Pf, T[keep]).reshape(J, M, 3)
    # classify triangles
    vj = np.repeat(np.arange(J), M); vi = np.tile(np.arange(M), J)
    vh = np.minimum(vi, M - 1 - vi).astype(float)
    ty = Pf[T][:, :, 1].mean(1); th = vh[T].mean(1)
    kind = np.full(len(T), 4)
    side = th < ns; top = th > ns + npl
    scr = top & (ty > S.g_hdr); bl = top & (ty < S.g_bl)
    kind[scr | bl] = 5
    hrow = np.clip(th, 0, ns)
    for lo_e, hi_e, k in S.g_side:
        ylo = np.interp(hrow, np.arange(ns + 1), lo_e['y']) if isinstance(lo_e, dict) else lo_e
        yhi = np.interp(hrow, np.arange(ns + 1), hi_e['y']) if isinstance(hi_e, dict) else hi_e
        kind[side & (ty > ylo) & (ty < yhi)] = k
    return dict(ys=ys, P=P, N=N, T=T, keep=keep, kind=kind, J=J, M=M, Mh=Mh)


def ribbon3d(M, P, N, w, off, kind, colour):
    """Strip of width w laid along a path of surface points P with normals N."""
    P = np.asarray(P, float); N = unit(N)
    t = unit(np.gradient(P, axis=0))
    b = unit(np.cross(N, t))
    V = np.stack([P + N * off - b * w / 2, P + N * off + b * w / 2], 1).reshape(-1, 3)
    M.add(V, np.repeat(N, 2, axis=0), grid_tris(len(P), 2), kind, colour)


def dlo_trim(M, S, G):
    """Bright surround of the side glass: up the front corner, along the roof
    rail edge of the glass and down the rear edge."""
    if not S.dlo: return
    w, kind, colour = S.dlo
    ns = S.g_rows[0]; ys = G['ys']; Mr = G['M']
    e = S.g_edges[0]['y']
    jf = int(np.argmin(np.abs(ys - S.dlo_front)))
    je = [int(np.argmin(np.abs(ys - yy))) for yy in e]
    path = [(jf, h) for h in range(1, ns + 1)] + [(j, ns) for j in range(jf - 1, je[ns], -1)] + [(je[h], h) for h in range(ns, 0, -1)]
    for left in (False, True):
        P = np.array([G['P'][j, (Mr - 1 - h) if left else h] for j, h in path])
        N = np.array([G['N'][j, (Mr - 1 - h) if left else h] for j, h in path])
        ribbon3d(M, P, N, w, 0.005, kind, colour)


def edge(y_bottom, y_top, ns):
    return dict(y=list(np.linspace(y_bottom, y_top, ns + 1)))


# ------------------------------------------------------------------ wheel
def build_wheel(S):
    """Wheel in local coordinates: axle along X, outer face at +X, centre at origin."""
    W = Mesh()
    R = S.tyreR; hw = S.tyreW / 2; rr = S.rimR
    seg = 30
    prof = smooth_poly([(-hw + 0.012, rr), (-hw, rr + 0.012), (-hw - 0.004, 0.5 * (R + rr)), (-hw + 0.004, R - 0.022), (-hw + 0.03, R - 0.002),
                        (-hw + 0.06, R), (hw - 0.06, R), (hw - 0.03, R - 0.002), (hw - 0.004, R - 0.022), (hw + 0.004, 0.5 * (R + rr)),
                        (hw, rr + 0.012), (hw - 0.012, rr)], 19)
    P, T = lathe_x(prof, seg)
    W.soup(P, T, 0, (14, 14, 16))
    # rim lip and barrel
    xo = hw - 0.012
    lip = [(xo, rr + 0.002), (xo + 0.006, rr - 0.004), (xo + 0.004, rr - 0.012), (xo - 0.006, rr - 0.018)]
    P, T = lathe_x(lip, seg)
    W.soup(P, T, 2, ALLOY)
    barrel = [(xo - 0.006, rr - 0.018), (xo - 0.06, rr - 0.026), (-hw + 0.03, rr - 0.03)]
    P, T = lathe_x(barrel, seg)
    W.soup(P, T, 3, (58, 57, 60))
    # back wall, brake disc, inner face
    xb = xo - 0.105
    P, T = lathe_x([(xb, rr - 0.027), (xb, 0.0)], seg); W.soup(P, T, 0, (8, 8, 10))
    P, T = lathe_x([(xo - 0.075, 0.72 * rr), (xo - 0.075, 0.05)], seg); W.soup(P, T, 3, (70, 69, 72))
    P, T = lathe_x([(-hw + 0.012, rr), (-hw + 0.012, 0.0)], 16); W.soup(P, T, 0, (8, 8, 10), flip=True)
    # spokes
    n = S.spokes; w0, w1 = S.spoke_w; dish = S.dish
    r0 = 0.05; r1 = rr - 0.014
    nr = 5
    rs = np.linspace(r0, r1, nr + 1)
    f = (r1 - rs) / (r1 - r0)
    xs = xo - 0.004 - dish * f ** 1.6
    ws = w0 + (w1 - w0) * (1 - f) ** S.spoke_pow
    dep = 0.03
    for k in range(n):
        a = 2 * math.pi * k / n + S.spoke_phase
        er = np.array([0, math.cos(a), math.sin(a)]); et = np.array([0, -math.sin(a), math.cos(a)]); ex = np.array([1.0, 0, 0])
        topL = rs[:, None] * er + xs[:, None] * ex - ws[:, None] / 2 * et
        topR = rs[:, None] * er + xs[:, None] * ex + ws[:, None] / 2 * et
        botL = topL - dep * ex - 0.004 * et; botR = topR - dep * ex + 0.004 * et
        # top face: slightly crowned using a centre line
        mid = rs[:, None] * er + (xs[:, None] + 0.004) * ex
        G = np.stack([topL, mid, topR], 1).reshape(-1, 3)
        W.soup(G, grid_tris(nr + 1, 3), 2, ALLOY)
        G = np.stack([botL, topL], 1).reshape(-1, 3); W.soup(G, grid_tris(nr + 1, 2), 2, (100, 97, 96))
        G = np.stack([topR, botR], 1).reshape(-1, 3); W.soup(G, grid_tris(nr + 1, 2), 2, (100, 97, 96))
    # hub
    xh = xo - 0.004 - dish
    hubp = [(xh - 0.03, S.hubR + 0.006), (xh + 0.002, S.hubR), (xh + 0.008, S.hubR - 0.008), (xh + 0.010, S.capR + 0.004)]
    P, T = lathe_x(hubp, 20); W.soup(P, T, 2, ALLOY)
    capp = [(xh + 0.010, S.capR + 0.004), (xh + 0.016, S.capR), (xh + 0.019, S.capR * 0.6), (xh + 0.020, 0.0)]
    P, T = lathe_x(capp, 20); W.soup(P, T, 2, S.cap_col)
    if S.lugs:
        for k in range(5):
            a = 2 * math.pi * (k + 0.5) / 5
            c = np.array([xh + 0.006, 0.6 * (S.hubR + S.capR) * math.cos(a), 0.6 * (S.hubR + S.capR) * math.sin(a)])
            tube(W, c, c + [0.012, 0, 0], 0.008, 3, (45, 45, 48), seg=6)
    return W.arrays()


def place_wheels(M, S):
    P, N, C, K, T = build_wheel(S)
    for yc, ph in ((S.axF, 0.3), (S.axR, 1.1)):
        for sgn in (1, -1):
            Rm = rot(x=ph * sgn)
            Pw = P @ Rm.T; Nw = N @ Rm.T
            Pw = Pw * [sgn, 1, 1] + [sgn * S.wheelX, yc, S.tyreR]
            Nw = Nw * [sgn, 1, 1]
            Tw = T if sgn > 0 else T[:, ::-1]
            # split by (kind, colour) so the store keeps them grouped
            key = K.astype(int) * 16777216 + C[:, 0].astype(int) * 65536 + C[:, 1].astype(int) * 256 + C[:, 2]
            tk = key[Tw[:, 0]]
            for kv in np.unique(tk):
                sel = Tw[tk == kv]
                M.add(Pw, Nw, sel, int(K[sel[0, 0]]), tuple(int(c) for c in C[sel[0, 0]]))


# ------------------------------------------------------------------ assembly
def emit_grid(M, G, mask, kind, col, flip=False, offset=0.0):
    T = G['T'][mask]
    if len(T) == 0: return
    P = G['P'].reshape(-1, 3); N = G['N'].reshape(-1, 3)
    M.add(P + N * offset, N, T, kind, col, flip=flip)


def build_car(S):
    M = Mesh()
    B = build_body(S); G = build_bubble(S)
    Bp = B['P'].reshape(-1, 3); Bn = B['N'].reshape(-1, 3)
    Gp = G['P'].reshape(-1, 3); Gn = G['N'].reshape(-1, 3)
    colB = Collider(Bp, B['T'][B['keep']], Bn)
    colG = Collider(Gp, G['T'][G['keep']], Gn)
    colA = Collider(np.vstack([Bp, Gp]), np.vstack([B['T'][B['keep']], G['T'][G['keep']] + len(Bp)]), np.vstack([Bn, Gn]))
    J, Mr, Mh = B['J'], B['M'], B['Mh']

    # ---- cabin opening: body top faces that sit under the greenhouse
    O = Bp + [0, 0, 5.0]
    hit, pos, _ = colG.cast(O, [0, 0, -1.0])
    under = hit & (pos[:, 2] > Bp[:, 2] + 0.012) & (Bn[:, 2] > 0.3)
    T = B['T']
    hole = under[T].all(1)
    # ---- body faces by row band
    vi = np.tile(np.arange(Mr), J)
    vh = np.minimum(vi, Mr - 1 - vi)
    th = vh[T].mean(1)
    keep = B['keep'] & ~hole
    ty = Bp[T][:, :, 1].mean(1)
    nf = BODY_COUNTS[0]
    floor = th < nf
    ends = (ty > S.yF - S.end_paint[0]) | (ty < S.yR + S.end_paint[1])
    low = (th >= nf) & (th < nf + 1 + BODY_COUNTS[2])
    dark = floor & ~ends
    emit_grid(M, B, keep & dark, 0, (6, 6, 8))
    if S.clad:
        cl = (low | (floor & ends)) & ~dark
        emit_grid(M, B, keep & cl, 1, S.clad_col)
        emit_grid(M, B, keep & ~cl & ~dark, 4, PAINT)
    else:
        emit_grid(M, B, keep & ~dark, 4, PAINT)

    # ---- inner walls of the wheel wells
    for yc in (S.axF, S.axR):
        xw = S.wheelX - S.tyreW / 2 - 0.07
        z1 = S.archZ + S.archR + 0.03
        for sgn in (1, -1):
            zlo = float(S.zb(yc)) + 0.005; ya = yc - S.archR + 0.02; yb = yc + S.archR - 0.02
            p = [(sgn * xw, ya, zlo), (sgn * xw, yb, zlo), (sgn * xw, yb, z1), (sgn * xw, ya, z1)]
            quad(M, p, 0, (5, 5, 7)); quad(M, p[::-1], 0, (5, 5, 7))

    # ---- greenhouse
    gk = G['kind']; gkeep = G['keep']
    emit_grid(M, G, gkeep & (gk == 4), 4, PAINT)
    emit_grid(M, G, gkeep & (gk == 1), 1, BLACK)
    emit_grid(M, G, gkeep & (gk == 5), 5, GLASS)
    emit_grid(M, G, gkeep & (gk != 5), 0, S.liner_col, flip=True, offset=-0.012)

    dlo_trim(M, S, G)
    # ---- interior
    interior(M, S, G)
    # ---- wheels
    place_wheels(M, S)
    # ---- details particular to each car
    S.details(M, S, colB, colG, colA)
    return M


def interior(M, S, G):
    ys = G['ys']; Mh = G['Mh']; col = S.trim_col
    # belt-level deck just above the body top, spanning from glass to glass:
    # scuttle and dash top in front, door tops along the sides, parcel shelf behind.
    zd = S.zt(ys) + 0.008
    xe = np.zeros(len(ys))
    for j in range(len(ys)):
        hx = G['P'][j, :Mh, 0]; hz = G['P'][j, :Mh, 2]
        if zd[j] < hz[-1] - 1e-4:
            xe[j] = max(float(np.interp(zd[j], hz, hx)) - 0.004, 0.0)
    xi = np.maximum(xe - 0.13, 0.0)
    j0 = int(np.argmin(np.abs(ys - S.open[0]))); j1 = int(np.argmin(np.abs(ys - S.open[1])))
    rows = np.stack([np.stack([sx * xv, ys, zd], 1) for sx, xv in ((-1, xe), (-1, xi), (1, xi), (1, xe))], 1)   # [J,4,3]
    T = grid_tris(len(ys), 4)
    q = np.arange(len(T)) // 2
    qj = q // 3; qk = q % 3
    solid = ~((qk == 1) & (qj >= j0) & (qj < j1))
    M.soup(rows.reshape(-1, 3), T[solid], 0, col, flip=True)
    # tub under the opening: walls, floor, ends
    zf = S.floor
    sl = slice(j0, j1 + 1)
    top = rows[sl, 2]; bot = top.copy(); bot[:, 2] = zf
    M.soup(np.stack([top, bot], 1).reshape(-1, 3), grid_tris(len(top), 2), 0, col, mirror=True)
    M.soup(np.stack([bot, bot * [-1, 1, 1]], 1).reshape(-1, 3), grid_tris(len(top), 2), 0, col)
    for k, fl in ((0, True), (-1, False)):
        p = [bot[k], top[k], top[k] * [-1, 1, 1], bot[k] * [-1, 1, 1]]
        quad(M, p if fl else p[::-1], 0, col)
    zb = float(S.gz0(S.cab1 - 0.3))
    # dashboard, binnacle, steering wheel
    yd = S.cab1 - 0.02
    sbox(M, (0, yd - 0.22, zb - 0.02), (float(S.gx(yd - 0.3)) - 0.03, 0.30, 0.12), 0, S.dash_col, e=0.45, nu=20, nv=8)
    sbox(M, (-0.37, yd - 0.36, zb + 0.07), (0.19, 0.13, 0.06), 0, S.dash_col, e=0.6, nu=12, nv=6)
    sw = np.array([-0.37, yd - 0.60, zb + 0.05])
    Rm = rot(x=math.radians(-68))
    torus(M, sw, 0.185, 0.016, Rm, 1, (16, 15, 18), nu=24, nv=6)
    sbox(M, sw + Rm @ np.array([0, 0, -0.03]), (0.06, 0.06, 0.035), 0, (16, 15, 18), R=Rm, e=0.8, nu=10, nv=5)
    for a in (0.0, 2.2, -2.2 + 2 * math.pi):
        dirv = Rm @ np.array([math.sin(a), -math.cos(a), 0])
        tube(M, sw + Rm @ np.array([0, 0, -0.02]), sw + dirv * 0.18, 0.012, 0, (16, 15, 18), seg=6, cap=False)
    tube(M, sw, sw + Rm @ np.array([0, 0, -0.3]), 0.03, 0, (14, 14, 16), seg=8, cap=False)
    # seats
    sc = S.seat_col
    for ysr, kindrow in S.seat_rows:
        zc = zb - 0.08
        if kindrow == 'front':
            for sx in (-0.37, 0.37):
                Rb = rot(x=math.radians(-17))
                sbox(M, (sx, ysr - 0.09, zc + 0.02), (0.235, 0.075, 0.33), 0, sc, R=Rb, e=0.5, nu=14, nv=8)
                sbox(M, (sx, ysr - 0.19, zc + 0.44), (0.125, 0.05, 0.095), 0, sc, R=Rb, e=0.65, nu=12, nv=6)
                sbox(M, (sx, ysr + 0.20, zc - 0.30), (0.24, 0.26, 0.07), 0, sc, e=0.5, nu=12, nv=5)
        else:
            Rb = rot(x=math.radians(-22))
            wbench = float(S.gx(ysr)) - 0.10
            sbox(M, (0, ysr - 0.10, zc + 0.0), (wbench, 0.08, 0.31), 0, sc, R=Rb, e=0.4, nu=18, nv=8)
            for sx in ((-0.40, 0.40) if kindrow == 'bench2' else (-0.42, 0.0, 0.42)):
                sbox(M, (sx, ysr - 0.22, zc + 0.40), (0.12, 0.05, 0.085), 0, sc, R=Rb, e=0.65, nu=12, nv=6)
            sbox(M, (0, ysr + 0.20, zc - 0.30), (wbench, 0.27, 0.07), 0, sc, e=0.45, nu=14, nv=5)


# ---- shared detail helpers
def plate(M, col, fr, u, v, w=0.305, h=0.155, off=0.012, tilt=None):
    O = fr['o'] + u * fr['a'] + v * fr['b'] - fr['d'] * 6
    hit, pos, nor = col.cast(O[None], fr['d'])
    if not hit[0]: return
    n = -fr['d'] if tilt is None else unit(nor[0] * tilt + (-fr['d']) * (1 - tilt))
    a = unit(np.cross([0, 0, 1.0], n)); b = np.cross(n, a)
    c = pos[0] + n * off
    for sc, kind, colr, o2 in ((1.0, 3, (112, 112, 108), 0.0), (1.09, 1, BLACK, -0.004)):
        hw, hh = w / 2 * sc, h / 2 * (sc if sc == 1 else 1.16)
        quad(M, [c + n * o2 - a * hw - b * hh, c + n * o2 + a * hw - b * hh, c + n * o2 + a * hw + b * hh, c + n * o2 - a * hw + b * hh], kind, colr)


def handle(M, col, y, z, kind, colour, length=0.17):
    for view, sgn in (('right', 1), ('left', -1)):
        fr = frame(view)
        O = fr['o'] + y * fr['a'] + z * fr['b'] - fr['d'] * 6
        hit, pos, nor = col.cast(O[None], fr['d'])
        if not hit[0]: continue
        c = pos[0] + nor[0] * 0.012
        sbox(M, c, (0.014, length / 2, 0.016), kind, colour, e=0.7, nu=10, nv=6)
        decal(M, col, fr, fill(superellipse(y, z - 0.004, length / 2 + 0.012, 0.03, 3, 24), 3), 0, DARK, off=0.003)


def shut(M, col, view, poly, w=0.007, mirror=False, off=0.0035, step=0.035, colour=(4, 4, 6), yaw=0.0, origin=(0, 0, 0)):
    fr = frame(view, yaw, origin)
    decal(M, col, fr, ribbon(resample(poly, step), w), 0, colour, off=off, mirror=mirror)
    if view == 'right':
        decal(M, col, frame('left'), ribbon(resample(poly, step), w), 0, colour, off=off)


def strip(M, col, view, poly, w, kind, colour, off=0.006, mirror=False, step=0.04, yaw=0.0, origin=(0, 0, 0), both=False):
    fr = frame(view, yaw, origin)
    decal(M, col, fr, ribbon(resample(poly, step), w), kind, colour, off=off, mirror=mirror)
    if both:
        decal(M, col, frame('left'), ribbon(resample(poly, step), w), kind, colour, off=off)


def screen_base(S, colB, colG, xs):
    """y where the windscreen rises out of the scuttle, for each x."""
    yy = np.arange(S.gy1 + 0.03, S.gy1 - 0.6, -0.004)
    X, Y = np.meshgrid(xs, yy, indexing='ij')
    O = np.stack([X.ravel(), Y.ravel(), np.full(X.size, 5.0)], 1)
    hb, pb, _ = colB.cast(O, [0, 0, -1.0]); hg, pg, _ = colG.cast(O, [0, 0, -1.0])
    above = (hg & hb & (pg[:, 2] > pb[:, 2])).reshape(X.shape)
    out = []
    for k in range(len(xs)):
        idx = np.argmax(above[k]) if above[k].any() else len(yy) - 1
        out.append(yy[idx])
    return np.array(out)


def mirrors(M, S, y, z, kind=4, colour=PAINT, out=0.095):
    xg = float(S.gx(y)); xo = float(S.W(y)) + out
    hw = 0.078; xc = xo - hw
    for sgn in (1, -1):
        sbox(M, (sgn * (xg + 0.03), y + 0.012, z - 0.03), (0.05, 0.028, 0.02), 1, BLACK, e=0.7, nu=10, nv=5)
        sbox(M, (sgn * xc, y, z), (hw, 0.045, 0.058), kind, colour, R=rot(z=-sgn * 0.16), e=0.6, nu=16, nv=9)
        sbox(M, (sgn * (xc + 0.002), y - 0.034, z), (hw * 0.86, 0.016, 0.046), 2, (60, 62, 66), R=rot(z=-sgn * 0.16), e=0.5, nu=12, nv=6)


def wipers(M, S, colB, colG):
    xs = np.array([-0.62, -0.38, -0.14, 0.02, 0.26, 0.5])
    yb = screen_base(S, colB, colG, xs)
    for k0 in (0, 3):
        for k in (k0, k0 + 1):
            p0 = np.array([xs[k], yb[k] - 0.035, 0]); p1 = np.array([xs[k + 1], yb[k + 1] - 0.035, 0])
            for p in (p0, p1):
                h, pos, _ = colG.cast(np.array([[p[0], p[1], 5.0]]), [0, 0, -1.0])
                p[2] = pos[0, 2] + 0.012 if h[0] else float(S.gz0(p[1])) + 0.05
            tube(M, p0, p1, 0.006, 0, (8, 8, 10), seg=5, cap=False)


def cowl(M, S, colB, colG, wx):
    xs = np.linspace(-wx, wx, 21)
    yb = screen_base(S, colB, colG, xs)
    uv = np.stack([np.stack([xs, yb - 0.01], 1), np.stack([xs, yb + 0.075], 1)], 1)
    decal(M, colB, frame('top'), uv, 0, (7, 7, 9), off=0.004)


def grille_bars(M, col, fr, outline_fn, u0, u1, zs, w, kind=2, colour=CHROME, off=0.012, n=14):
    for z in zs:
        us = np.linspace(u0, u1, n)
        us = np.array([u for u in us if outline_fn(u, z)])
        if len(us) < 2: continue
        decal(M, col, fr, ribbon(np.stack([us, np.full(len(us), z)], 1), w), kind, colour, off=off)


def exhaust(M, S, x, z, r=0.032, twin=False):
    xs = [x, x + 2.6 * r * (1 if x > 0 else -1)] if twin else [x]
    for xx in xs:
        p0 = np.array([xx, S.yR + 0.20, z]); p1 = np.array([xx, S.yR + 0.045, z])
        tube(M, p0, p1, r, 2, CHROME, seg=12, cap=False)
        tube(M, p0, p1 + [0, 0.02, 0], r * 0.86, 0, (4, 4, 5), seg=12, cap=True)


# ------------------------------------------------------------------ the three cars
def base_spec():
    S = Car()
    S.clad = False; S.clad_col = (22, 22, 25); S.clad_h = 0.06; S.clad_arch = 0.0
    S.flare = 0.012; S.flare_w = 0.085
    S.maxgap = 0.11; S.g_maxgap = 0.085
    S.liner_col = (20, 19, 22); S.trim_col = (12, 12, 14); S.dash_col = (15, 15, 18); S.seat_col = (27, 25, 26)
    S.gbulge = 0.022; S.grr = 0.09
    S.lugs = True; S.cap_col = ALLOY; S.spoke_pow = 1.0; S.spoke_phase = 0.0
    S.dlo = None; S.dlo_front = 0.87
    S.waist = 0.74; S.crease = 0.004; S.sill_r = 0.06; S.end_paint = (0.30, 0.30)
    return S


def sedan():
    S = base_spec(); S.name = 'sedan'
    yF, yR = 2.45, -2.45; S.yF, S.yR = yF, yR
    S.axF, S.axR = 1.565, -1.335
    S.tyreR, S.tyreW, S.rimR = 0.335, 0.235, 0.232; S.wheelX = 0.79
    S.archR, S.archZ = 0.388, 0.340
    S.spokes, S.spoke_w, S.dish, S.hubR, S.capR = 10, (0.020, 0.036), 0.022, 0.07, 0.03
    capF = lambda y: (1 - np.clip((y - (yF - 0.58)) / 0.58, 0, 1) ** 2.9) ** (1 / 2.9)
    capR = lambda y: (1 - np.clip(((yR + 0.50) - y) / 0.50, 0, 1) ** 3.1) ** (1 / 3.1)
    Wm = keys([(yR, 0.895), (-1.5, 0.918), (0.0, 0.925), (1.5, 0.915), (yF, 0.885)])
    S.W = lambda y: Wm(y) * capF(np.asarray(y, float)) * capR(np.asarray(y, float))
    S.zb = profile([(yR, 0.56), (-2.435, 0.44), (-2.39, 0.36), (-2.25, 0.315), (-1.9, 0.275), (-1.6, 0.225), (-0.9, 0.185),
                    (1.1, 0.185), (1.8, 0.205), (2.2, 0.225), (2.36, 0.25), (2.425, 0.31), (yF, 0.52)], yR, yF)
    S.zt = profile([(yR, 0.56), (-2.44, 0.70), (-2.415, 0.87), (-2.37, 0.975), (-2.28, 1.005), (-2.0, 1.022), (-1.55, 1.028),
                    (-1.0, 1.01), (0.5, 0.995), (0.95, 0.988), (1.4, 0.965), (1.9, 0.918), (2.2, 0.872), (2.36, 0.822),
                    (2.42, 0.768), (2.442, 0.67), (yF, 0.52)], yR, yF)
    S.fs = keys([(yR, 0.78), (yR + 0.15, 0.90), (-2.0, 0.945), (-1.2, 0.958), (0.9, 0.958), (1.5, 0.925), (2.0, 0.895), (2.3, 0.84), (yF, 0.75)])
    S.tuck, S.tum, S.sh = 0.05, 0.055, 0.09
    S.waist = 0.765
    zs = lambda y: S.zb(y) + S.fs(y) * (S.zt(y) - S.zb(y))
    # greenhouse
    S.gy1, S.gy0 = 1.03, -1.67
    tap = keys([(S.gy0, 0.90), (-1.0, 0.965), (-0.2, 1.0), (S.gy1, 0.985)])
    S.gx = lambda y: (S.W(y) - 0.072) * tap(y)
    S.gz0 = lambda y: zs(y) - 0.03
    S.gzr = keys([(S.gy0, float(S.gz0(S.gy0))), (-1.62, 1.045), (-1.50, 1.13), (-1.27, 1.30), (-1.07, 1.403), (-0.85, 1.436), (-0.45, 1.450),
                  (-0.05, 1.432), (0.13, 1.398), (0.30, 1.34), (0.60, 1.185), (0.95, 0.985), (S.gy1, float(S.gz0(S.gy1)))])
    S.gcr = keys([(S.gy0, 0.02), (-1.4, 0.07), (-1.05, 0.06), (-0.4, 0.052), (0.13, 0.068), (0.5, 0.085), (0.9, 0.06), (S.gy1, 0.02)])
    S.lean = 0.44
    S.g_rows = (6, 4, 8)
    S.pillar = (0.045, 0.045)
    S.g_hdr, S.g_bl = 0.13, -1.07
    ns = S.g_rows[0]
    e_rear = edge(-1.20, -1.02, ns)
    S.g_edges = [e_rear]
    S.g_side = [(e_rear, 0.87, 5), (-0.185, -0.095, 1), (0.87, 1.2, 1)]
    S.g_must = [S.g_hdr, S.g_bl, -0.185, -0.095, 0.87] + e_rear['y']
    # interior
    S.cab1, S.cab0 = 0.86, -1.50; S.floor = 0.40
    S.dlo = (0.014, 2, CHROME)
    S.seat_rows = [(-0.10, 'front'), (-0.98, 'bench3')]
    S.open = (-1.28, 0.36)
    S.details = sedan_details
    return S


def sedan_details(M, S, colB, colG, colA):
    yF, yR = S.yF, S.yR
    fF = frame('front'); fR = frame('rear'); fT = frame('top')
    # ---- nose
    gpts = [(-0.34, 0.755), (0.34, 0.755), (0.27, 0.585), (-0.27, 0.585)]
    gout = poly_round(gpts, 5, 0.22)
    decal(M, colB, fF, fill(gout, 5), 0, (6, 6, 8), off=0.004)
    inside = lambda u, z: abs(u) < 0.265 + (z - 0.585) / 0.17 * 0.07 - 0.012
    grille_bars(M, colB, fF, inside, -0.35, 0.35, [0.608, 0.634, 0.660, 0.686, 0.712, 0.736], 0.009, off=0.010, n=40)
    decal(M, colB, fF, ribbon(np.array([(0.0, 0.592), (0.0, 0.67), (0.0, 0.748)]), 0.022), 2, CHROME, off=0.013)
    decal(M, colB, fF, ribbon(resample(gout, 0.03), 0.018), 2, CHROME, off=0.008)
    lo = lambda u: 0.625 + 0.075 * ((u - 0.33) / 0.5) ** 1.3
    hi = lambda u: 0.745 + 0.085 * ((u - 0.33) / 0.5) - 0.05 * max(0, (u - 0.70) / 0.13) ** 2
    lamp(M, colB, 'front', 0.55, (0, yF, 0), 0.33, 0.83, lo, hi, 7, CLEAR, nu=14, nv=4)
    for sgn in (1, -1):
        fl = frame('front', yaw=-sgn * 0.55, origin=(0, yF, 0))
        for cu, r in ((0.44, 0.040), (0.575, 0.046)):
            decal(M, colB, fl, ribbon(superellipse(sgn * cu, 0.5 * (lo(cu) + hi(cu)), r, r, 2, 18), 0.007), 2, CHROME, off=0.007)
    decal(M, colB, fF, fill(superellipse(0, 0.36, 0.46, 0.042, 3.5, 40), 4), 0, (6, 6, 8), off=0.004)
    for sgn in (1, -1):
        ff = frame('front', yaw=-sgn * 0.35, origin=(0, yF, 0))
        decal(M, colB, ff, fill(superellipse(sgn * 0.66, 0.37, 0.085, 0.04, 2.8, 20), 3), 0, (6, 6, 8), off=0.004)
        decal(M, colB, ff, fill(superellipse(sgn * 0.66, 0.37, 0.05, 0.026, 2.4, 20), 3), 7, CLEAR, off=0.007)
    plate(M, colB, fF, 0, 0.48)
    shut(M, colB, 'front', [(-0.84, 0.57), (-0.4, 0.56), (0.4, 0.56), (0.84, 0.57)], w=0.006)
    # ---- bonnet
    for sgn in (1, -1):
        shut(M, colB, 'top', [(sgn * 0.775, 0.97), (sgn * 0.765, 1.5), (sgn * 0.72, 2.0), (sgn * 0.62, 2.26), (sgn * 0.42, 2.335)], w=0.007)
    shut(M, colB, 'top', [(-0.42, 2.335), (0, 2.345), (0.42, 2.335)], w=0.007)
    cowl(M, S, colB, colG, 0.74)
    wipers(M, S, colB, colG)
    # ---- flanks
    zs = lambda y: float(S.zb(y) + S.fs(y) * (S.zt(y) - S.zb(y)))
    for y in (0.74, -0.14):
        shut(M, colB, 'right', [(y, 0.20), (y, zs(y) - 0.01)])
    shut(M, colB, 'right', [(-0.93, 0.20), (-0.90, 0.42), (-0.985, 0.62), (-1.03, 0.80), (-1.04, zs(-1.0) - 0.01)])
    shut(M, colB, 'right', [(0.74, 0.215), (-0.93, 0.215)], w=0.006)
    handle(M, colB, 0.02, 0.835, 4, PAINT)
    handle(M, colB, -0.80, 0.845, 4, PAINT)
    belt = [(y, float(S.gz0(y)) + 0.045) for y in np.linspace(-1.19, 0.90, 30)]
    strip(M, colG, 'right', belt, 0.016, 2, CHROME, off=0.005, both=True)
    decal(M, colB, frame('right'), ribbon(superellipse(-1.82, 0.83, 0.075, 0.07, 3, 28), 0.006), 0, (4, 4, 6), off=0.0035)
    for sgn, view in ((1, 'right'), (-1, 'left')):
        decal(M, colB, frame(view), fill(superellipse(2.02, 0.60, 0.05, 0.018, 2.5, 16), 2), 1, (150, 85, 22), off=0.004)
    mirrors(M, S, 0.80, float(S.gz0(0.8)) + 0.13)
    # ---- tail
    lo = lambda u: 0.745 + 0.01 * ((u - 0.36) / 0.4)
    hi = lambda u: 0.895 + 0.03 * ((u - 0.36) / 0.4) - 0.04 * max(0, (u - 0.68) / 0.1) ** 2
    lamp(M, colB, 'rear', 0.45, (0, yR, 0), 0.34, 0.78, lo, hi, 6, RED, nu=12, nv=3)
    lamp(M, colB, 'rear', 0.45, (0, yR, 0), 0.38, 0.56, lambda u: lo(u) + 0.022, lambda u: lo(u) + 0.058, 7, CLEAR, nu=5, nv=1, off=0.007, rim=0)
    shut(M, colB, 'rear', [(-0.62, 0.92), (-0.63, 0.75), (-0.60, 0.61), (0.60, 0.61), (0.63, 0.75), (0.62, 0.92)], w=0.007)
    for sgn in (1, -1):
        shut(M, colB, 'top', [(sgn * 0.62, -2.36), (sgn * 0.66, -2.0), (sgn * 0.69, -1.66)], w=0.007)
    plate(M, colB, fR, 0, 0.74)
    strip(M, colB, 'rear', [(-0.30, 0.85), (0.30, 0.85)], 0.022, 2, CHROME, off=0.008)
    decal(M, colB, fR, fill(superellipse(0, 0.335, 0.62, 0.03, 3.5, 40), 3), 0, (6, 6, 8), off=0.004)
    exhaust(M, S, 0.50, 0.275); exhaust(M, S, -0.50, 0.275)


def lamp(M, col, view, yaw, origin, u0, u1, lo, hi, kind, colour, nu=12, nv=3, off=0.004, rim=0.008):
    """Mirrored pair of lamp lenses projected from a frame turned toward the corner."""
    for sgn in (1, -1):
        fl = frame(view, yaw=(-sgn if view == 'front' else sgn) * yaw, origin=origin)
        g = ruled(u0, u1, lo, hi, nu, nv)
        if sgn < 0: g = g[::-1].copy(); g[..., 0] *= -1
        decal(M, col, fl, g, kind, colour, off=off)
        if rim:
            edge_pts = np.concatenate([g[:, 0], g[-1, 1:], g[::-1, -1][1:], g[0, ::-1][1:]])
            decal(M, col, fl, ribbon(resample(edge_pts, 0.03), rim), 0, (4, 4, 6), off=off + 0.001)


def roof_bars(M, S, colG, x, y0, y1, n=10):
    for sgn in (1, -1):
        ys = np.linspace(y0, y1, n + 1)
        O = np.stack([np.full(n + 1, sgn * x), ys, np.full(n + 1, 5.0)], 1)
        h, pos, _ = colG.cast(O, [0, 0, -1.0])
        pts = pos + [0, 0, 0.042]
        for k in range(n):
            tube(M, pts[k], pts[k + 1], 0.014, 3, (48, 48, 52), seg=6, cap=(k in (0, n - 1)))
        for k in (0, n // 2, n):
            sbox(M, pos[k] + [0, 0, 0.018], (0.022, 0.06, 0.026), 1, BLACK, e=0.7, nu=8, nv=4)


def suv():
    S = base_spec(); S.name = 'suv'
    yF, yR = 2.40, -2.40; S.yF, S.yR = yF, yR
    S.axF, S.axR = 1.50, -1.38
    S.tyreR, S.tyreW, S.rimR = 0.385, 0.265, 0.252; S.wheelX = 0.825
    S.archR, S.archZ = 0.455, 0.395
    S.flare, S.flare_w = 0.026, 0.11
    S.clad = True; S.clad_h = 0.13; S.clad_arch = 0.055; S.clad_col = (24, 24, 27)
    S.spokes, S.spoke_w, S.dish, S.hubR, S.capR = 6, (0.042, 0.078), 0.03, 0.078, 0.034
    capF = lambda y: (1 - np.clip((y - (yF - 0.55)) / 0.55, 0, 1) ** 3.0) ** (1 / 3.0)
    capR = lambda y: (1 - np.clip(((yR + 0.42) - y) / 0.42, 0, 1) ** 3.4) ** (1 / 3.4)
    Wm = keys([(yR, 0.955), (-1.4, 0.972), (0.0, 0.975), (1.5, 0.968), (yF, 0.94)])
    S.W = lambda y: Wm(y) * capF(np.asarray(y, float)) * capR(np.asarray(y, float))
    S.zb = profile([(yR, 0.68), (-2.385, 0.48), (-2.33, 0.39), (-2.2, 0.345), (-1.9, 0.31), (-0.9, 0.30),
                    (1.0, 0.30), (1.9, 0.30), (2.2, 0.31), (2.33, 0.34), (2.385, 0.42), (yF, 0.64)], yR, yF)
    S.zt = profile([(yR, 0.68), (-2.392, 0.96), (-2.365, 1.14), (-2.30, 1.225), (-2.0, 1.25), (0.0, 1.248),
                    (0.95, 1.238), (1.2, 1.222), (1.7, 1.178), (2.15, 1.118), (2.31, 1.058), (2.37, 0.965), (2.393, 0.83), (yF, 0.64)], yR, yF)
    S.fs = keys([(yR, 0.80), (yR + 0.12, 0.93), (-2.0, 0.962), (0.9, 0.962), (1.5, 0.935), (2.0, 0.915), (2.28, 0.86), (yF, 0.78)])
    S.tuck, S.tum, S.sh = 0.045, 0.06, 0.10
    S.waist = 0.74
    zs = lambda y: S.zb(y) + S.fs(y) * (S.zt(y) - S.zb(y))
    S.gy1, S.gy0 = 1.04, -2.365
    tap = keys([(S.gy0, 0.94), (-1.6, 0.975), (-0.2, 1.0), (S.gy1, 0.985)])
    S.gx = lambda y: (S.W(y) - 0.08) * tap(y)
    S.gz0 = lambda y: zs(y) - 0.03
    S.gzr = keys([(S.gy0, float(S.gz0(S.gy0))), (-2.33, 1.28), (-2.24, 1.43), (-2.10, 1.605), (-1.98, 1.69), (-1.7, 1.712), (-0.8, 1.725),
                  (-0.1, 1.714), (0.16, 1.682), (0.34, 1.615), (0.62, 1.445), (0.96, 1.238), (S.gy1, float(S.gz0(S.gy1)))])
    S.gcr = keys([(S.gy0, 0.02), (-2.2, 0.06), (-1.9, 0.06), (-0.4, 0.055), (0.14, 0.07), (0.5, 0.085), (0.9, 0.06), (S.gy1, 0.02)])
    S.lean = 0.30
    S.g_rows = (6, 4, 8)
    S.pillar = (0.05, 0.05)
    S.g_hdr, S.g_bl = 0.16, -1.99
    ns = S.g_rows[0]
    e_rear = edge(-2.04, -1.86, ns)
    S.g_edges = [e_rear]
    S.g_side = [(e_rear, 0.88, 5), (-0.185, -0.095, 1), (-1.14, -1.05, 1), (0.88, 1.2, 1)]
    S.g_must = [S.g_hdr, S.g_bl, -0.185, -0.095, -1.14, -1.05, 0.88] + e_rear['y']
    S.cab1, S.cab0 = 0.87, -2.22; S.floor = 0.62
    S.dlo = (0.016, 1, BLACK); S.dlo_front = 0.88
    S.open = (-1.32, 0.37)
    S.seat_rows = [(-0.10, 'front'), (-1.02, 'bench3')]
    S.details = suv_details
    return S


def suv_details(M, S, colB, colG, colA):
    yF, yR = S.yF, S.yR
    fF = frame('front'); fR = frame('rear')
    zs = lambda y: float(S.zb(y) + S.fs(y) * (S.zt(y) - S.zb(y)))
    # ---- nose
    gout = poly_round([(-0.40, 1.02), (0.40, 1.02), (0.37, 0.775), (-0.37, 0.775)], 5, 0.2)
    decal(M, colB, fF, fill(gout, 5), 0, (6, 6, 8), off=0.004)
    inside = lambda u, z: abs(u) < 0.352 + (z - 0.775) / 0.245 * 0.03
    grille_bars(M, colB, fF, inside, -0.40, 0.40, [0.822, 0.898, 0.974], 0.036, off=0.012, n=40)
    decal(M, colB, fF, ribbon(resample(gout, 0.03), 0.022), 2, CHROME, off=0.008)
    lo = lambda u: 0.865 + 0.03 * ((u - 0.43) / 0.45)
    hi = lambda u: 1.02 + 0.05 * ((u - 0.43) / 0.45) - 0.05 * max(0, (u - 0.76) / 0.12) ** 2
    lamp(M, colB, 'front', 0.5, (0, yF, 0), 0.43, 0.88, lo, hi, 7, CLEAR, nu=14, nv=4)
    for sgn in (1, -1):
        fl = frame('front', yaw=-sgn * 0.5, origin=(0, yF, 0))
        for cu, r in ((0.54, 0.052), (0.68, 0.046)):
            decal(M, colB, fl, ribbon(superellipse(sgn * cu, 0.5 * (lo(cu) + hi(cu)), r, r, 2, 18), 0.008), 2, CHROME, off=0.007)
    decal(M, colB, fF, fill(superellipse(0, 0.60, 0.50, 0.055, 3.5, 40), 4), 0, (6, 6, 8), off=0.004)
    decal(M, colB, fF, fill(superellipse(0, 0.455, 0.42, 0.05, 3.5, 40), 4), 3, (96, 96, 100), off=0.006)
    for sgn in (1, -1):
        ff = frame('front', yaw=-sgn * 0.35, origin=(0, yF, 0))
        decal(M, colB, ff, fill(superellipse(sgn * 0.70, 0.61, 0.075, 0.062, 2.6, 20), 3), 0, (6, 6, 8), off=0.004)
        decal(M, colB, ff, fill(superellipse(sgn * 0.70, 0.61, 0.045, 0.04, 2.0, 20), 3), 7, CLEAR, off=0.007)
    plate(M, colB, fF, 0, 0.69)
    # ---- bonnet
    for sgn in (1, -1):
        shut(M, colB, 'top', [(sgn * 0.82, 0.99), (sgn * 0.81, 1.5), (sgn * 0.77, 2.0), (sgn * 0.68, 2.24), (sgn * 0.46, 2.31)], w=0.007)
    shut(M, colB, 'top', [(-0.46, 2.31), (0, 2.32), (0.46, 2.31)], w=0.007)
    cowl(M, S, colB, colG, 0.78)
    wipers(M, S, colB, colG)
    # ---- flanks
    for y in (0.76, -0.14):
        shut(M, colB, 'right', [(y, 0.44), (y, zs(y) - 0.01)])
    shut(M, colB, 'right', [(-0.905, 0.44), (-0.90, 0.62), (-0.97, 0.80), (-1.06, 0.92), (-1.095, zs(-1.1) - 0.01)])
    handle(M, colB, 0.02, 1.085, 4, PAINT)
    handle(M, colB, -0.93, 1.10, 4, PAINT)
    belt = [(y, float(S.gz0(y)) + 0.045) for y in np.linspace(-2.02, 0.90, 36)]
    strip(M, colG, 'right', belt, 0.02, 1, BLACK, off=0.005, both=True)
    decal(M, colB, frame('right'), ribbon(superellipse(-1.93, 1.04, 0.08, 0.075, 3, 28), 0.006), 0, (4, 4, 6), off=0.0035)
    mirrors(M, S, 0.80, float(S.gz0(0.8)) + 0.15, out=0.11)
    roof_bars(M, S, colG, 0.60, -1.85, 0.0)
    # ---- tail
    lamp(M, colB, 'rear', 0.55, (0, yR, 0), 0.58, 0.87, lambda u: 0.90, lambda u: 1.175, 6, RED, nu=8, nv=5)
    lamp(M, colB, 'rear', 0.55, (0, yR, 0), 0.62, 0.83, lambda u: 0.93, lambda u: 0.985, 7, CLEAR, nu=5, nv=1, off=0.007, rim=0)
    lamp(M, colG, 'rear', 0.55, (0, yR, 0), 0.685, 0.80, lambda u: 1.235, lambda u: 1.52 - 0.5 * (u - 0.685), 6, RED, nu=4, nv=6)
    shut(M, colB, 'rear', [(-0.70, 1.18), (-0.72, 0.84), (-0.68, 0.655), (0.68, 0.655), (0.72, 0.84), (0.70, 1.18)], w=0.008)
    plate(M, colB, fR, 0, 0.92)
    strip(M, colB, 'rear', [(-0.34, 1.05), (0.34, 1.05)], 0.03, 2, CHROME, off=0.008)
    decal(M, colB, fR, fill(superellipse(0, 0.47, 0.40, 0.045, 3.5, 40), 3), 3, (96, 96, 100), off=0.006)
    lamp(M, colB, 'rear', 0.4, (0, yR, 0), 0.60, 0.80, lambda u: 0.56, lambda u: 0.60, 6, (90, 8, 10), nu=5, nv=1, rim=0)
    exhaust(M, S, 0.56, 0.36, r=0.036)


def towncar():
    S = base_spec(); S.name = 'towncar'
    yF, yR = 2.75, -2.75; S.yF, S.yR = yF, yR
    S.axF, S.axR = 1.80, -1.19
    S.tyreR, S.tyreW, S.rimR = 0.345, 0.225, 0.216; S.wheelX = 0.835
    S.archR, S.archZ = 0.40, 0.345
    S.flare, S.flare_w = 0.008, 0.07
    S.spokes, S.spoke_w, S.dish, S.hubR, S.capR = 16, (0.010, 0.020), 0.012, 0.095, 0.075
    S.lugs = False; S.cap_col = CHROME
    capF = lambda y: (1 - np.clip((y - (yF - 0.42)) / 0.42, 0, 1) ** 3.6) ** (1 / 3.6)
    capR = lambda y: (1 - np.clip(((yR + 0.40) - y) / 0.40, 0, 1) ** 3.8) ** (1 / 3.8)
    Wm = keys([(yR, 0.955), (-1.5, 0.972), (0.0, 0.975), (1.6, 0.972), (yF, 0.955)])
    S.W = lambda y: Wm(y) * capF(np.asarray(y, float)) * capR(np.asarray(y, float))
    S.zb = profile([(yR, 0.56), (-2.732, 0.41), (-2.67, 0.335), (-2.4, 0.30), (-1.75, 0.245), (-0.75, 0.20),
                    (1.3, 0.20), (2.3, 0.225), (2.62, 0.255), (2.725, 0.33), (yF, 0.53)], yR, yF)
    S.zt = profile([(yR, 0.56), (-2.744, 0.73), (-2.73, 0.85), (-2.69, 0.935), (-2.6, 0.965), (-2.2, 0.99), (-1.55, 1.005),
                    (0.0, 1.005), (1.1, 0.995), (1.9, 0.97), (2.4, 0.94), (2.66, 0.905), (2.722, 0.835), (2.743, 0.71), (yF, 0.53)], yR, yF)
    S.fs = keys([(yR, 0.80), (yR + 0.12, 0.92), (-2.2, 0.955), (-1.2, 0.965), (1.0, 0.965), (1.9, 0.95), (2.5, 0.93), (2.68, 0.87), (yF, 0.78)])
    S.tuck, S.tum, S.sh = 0.04, 0.04, 0.07
    S.waist = 0.75; S.crease = 0.003
    zs = lambda y: S.zb(y) + S.fs(y) * (S.zt(y) - S.zb(y))
    S.gy1, S.gy0 = 1.19, -1.73
    tap = keys([(S.gy0, 0.95), (-1.0, 0.98), (-0.2, 1.0), (S.gy1, 0.985)])
    S.gx = lambda y: (S.W(y) - 0.085) * tap(y)
    S.gz0 = lambda y: zs(y) - 0.03
    S.gzr = keys([(S.gy0, float(S.gz0(S.gy0))), (-1.68, 1.00), (-1.58, 1.11), (-1.40, 1.32), (-1.25, 1.44), (-1.0, 1.47), (-0.5, 1.48),
                  (0.0, 1.466), (0.30, 1.425), (0.48, 1.355), (0.78, 1.195), (1.10, 0.995), (S.gy1, float(S.gz0(S.gy1)))])
    S.gcr = keys([(S.gy0, 0.02), (-1.5, 0.06), (-1.2, 0.05), (-0.4, 0.045), (0.30, 0.06), (0.7, 0.08), (1.05, 0.06), (S.gy1, 0.02)])
    S.lean = 0.33; S.grr = 0.075
    S.g_rows = (6, 4, 8)
    S.pillar = (0.045, 0.04)
    S.g_hdr, S.g_bl = 0.30, -1.26
    ns = S.g_rows[0]
    e_rear = edge(-0.90, -0.86, ns)
    S.g_edges = [e_rear]
    S.g_side = [(e_rear, 1.02, 5), (-0.065, 0.035, 1), (1.02, 1.4, 1)]
    S.g_must = [S.g_hdr, S.g_bl, -0.065, 0.035, 1.02] + e_rear['y']
    S.cab1, S.cab0 = 1.02, -1.55; S.floor = 0.42
    S.dlo = (0.018, 2, CHROME); S.dlo_front = 1.02
    S.seat_rows = [(0.02, 'front'), (-0.98, 'bench2')]
    S.open = (-1.30, 0.50)
    S.details = towncar_details
    return S


def towncar_details(M, S, colB, colG, colA):
    yF, yR = S.yF, S.yR
    fF = frame('front'); fR = frame('rear')
    zs = lambda y: float(S.zb(y) + S.fs(y) * (S.zt(y) - S.zb(y)))
    # ---- nose: upright bright grille, wide lamps, chrome bumper strip
    gout = poly_round([(-0.31, 0.865), (0.31, 0.865), (0.31, 0.585), (-0.31, 0.585)], 5, 0.14)
    decal(M, colB, fF, fill(gout, 5), 0, (6, 6, 8), off=0.004)
    for u in np.linspace(-0.27, 0.27, 13):
        decal(M, colB, fF, ribbon(np.stack([np.full(9, u), np.linspace(0.60, 0.85, 9)], 1), 0.014), 2, CHROME, off=0.012)
    decal(M, colB, fF, ribbon(resample(gout, 0.03), 0.028), 2, CHROME, off=0.010)
    lo = lambda u: 0.70
    hi = lambda u: 0.845 - 0.02 * max(0, (u - 0.80) / 0.1)
    lamp(M, colB, 'front', 0.45, (0, yF, 0), 0.37, 0.80, lo, hi, 7, CLEAR, nu=12, nv=3)
    lamp(M, colB, 'front', 1.0, (0, yF, 0), 0.60, 0.70, lambda u: 0.705, lambda u: 0.83, 1, (150, 85, 22), nu=5, nv=3)
    for sgn in (1, -1):
        fl = frame('front', yaw=-sgn * 0.45, origin=(0, yF, 0))
        decal(M, colB, fl, ribbon(np.array([(sgn * 0.585, 0.705), (sgn * 0.585, 0.77), (sgn * 0.585, 0.84)]), 0.012), 2, CHROME, off=0.008)
        o = poly_round([(sgn * 0.36, 0.855), (sgn * 0.81, 0.855), (sgn * 0.81, 0.69), (sgn * 0.36, 0.69)], 4, 0.1)
        decal(M, colB, fl, ribbon(resample(o, 0.04), 0.012), 2, CHROME, off=0.007)
    strip(M, colB, 'front', [(-0.93, 0.50), (-0.5, 0.50), (0.5, 0.50), (0.93, 0.50)], 0.05, 2, CHROME, off=0.008, step=0.05)
    decal(M, colB, fF, fill(superellipse(0, 0.375, 0.46, 0.035, 3.5, 40), 4), 0, (6, 6, 8), off=0.004)
    plate(M, colB, fF, 0, 0.50, off=0.02)
    # ---- bonnet
    for sgn in (1, -1):
        shut(M, colB, 'top', [(sgn * 0.84, 1.14), (sgn * 0.835, 1.8), (sgn * 0.82, 2.4), (sgn * 0.78, 2.60)], w=0.007)
    shut(M, colB, 'top', [(-0.78, 2.60), (-0.4, 2.64), (0, 2.65), (0.4, 2.64), (0.78, 2.60)], w=0.007)
    cowl(M, S, colB, colG, 0.80)
    wipers(M, S, colB, colG)
    # ---- flanks: long doors, bright strips
    for y in (1.02, -0.015):
        shut(M, colB, 'right', [(y, 0.215), (y, zs(y) - 0.01)])
    shut(M, colB, 'right', [(-0.775, 0.215), (-0.775, 0.42), (-0.82, 0.60), (-0.87, 0.78), (-0.88, zs(-0.88) - 0.01)])
    handle(M, colB, 0.11, 0.845, 2, CHROME)
    handle(M, colB, -0.76, 0.845, 2, CHROME)
    belt = [(y, float(S.gz0(y)) + 0.048) for y in np.linspace(-0.90, 1.04, 28)]
    strip(M, colG, 'right', belt, 0.022, 2, CHROME, off=0.005, both=True)
    rub = [(y, 0.50) for y in np.linspace(-2.66, 2.66, 60) if abs(y - S.axF) > S.archR + 0.035 and abs(y - S.axR) > S.archR + 0.035]
    segs = [[p for p in rub if p[0] < S.axR], [p for p in rub if S.axR < p[0] < S.axF], [p for p in rub if p[0] > S.axF]]
    for sg in segs:
        strip(M, colB, 'right', sg, 0.03, 2, CHROME, off=0.007, both=True, step=0.06)
    sill = [(y, float(S.zb(y)) + 0.06) for y in np.linspace(S.axR + S.archR + 0.03, S.axF - S.archR - 0.03, 20)]
    strip(M, colB, 'right', sill, 0.035, 2, CHROME, off=0.006, both=True, step=0.08)
    decal(M, colB, frame('left'), ribbon(superellipse(-1.95, 0.84, 0.08, 0.07, 3, 28), 0.006), 0, (4, 4, 6), off=0.0035)
    mirrors(M, S, 0.94, float(S.gz0(0.94)) + 0.12, kind=2, colour=CHROME)
    # ---- tail
    lo = lambda u: 0.63
    hi = lambda u: 0.90 - 0.03 * max(0, (u - 0.80) / 0.1)
    lamp(M, colB, 'rear', 0.5, (0, yR, 0), 0.60, 0.88, lo, hi, 6, RED, nu=8, nv=6)
    lamp(M, colB, 'rear', 0.5, (0, yR, 0), 0.63, 0.76, lambda u: 0.655, lambda u: 0.705, 7, CLEAR, nu=4, nv=1, off=0.007, rim=0)
    decal(M, colB, fR, ruled(-0.56, 0.56, 0.69, 0.80, 16, 2), 6, (95, 8, 11), off=0.004)
    strip(M, colB, 'rear', [(-0.58, 0.825), (0.58, 0.825)], 0.03, 2, CHROME, off=0.008, step=0.05)
    strip(M, colB, 'rear', [(-0.93, 0.50), (-0.5, 0.50), (0.5, 0.50), (0.93, 0.50)], 0.05, 2, CHROME, off=0.008, step=0.05)
    shut(M, colB, 'rear', [(-0.74, 0.93), (-0.75, 0.75), (-0.72, 0.60), (0.72, 0.60), (0.75, 0.75), (0.74, 0.93)], w=0.007)
    for sgn in (1, -1):
        shut(M, colB, 'top', [(sgn * 0.74, -2.66), (sgn * 0.77, -2.2), (sgn * 0.79, -1.74)], w=0.007)
    plate(M, colB, fR, 0, 0.745, off=0.014)
    decal(M, colB, fR, fill(superellipse(0, 0.365, 0.55, 0.028, 3.5, 40), 3), 0, (6, 6, 8), off=0.004)
    exhaust(M, S, 0.58, 0.285, r=0.03)


CARS = [sedan, suv, towncar]


# ------------------------------------------------------------------ export
def pack(M):
    P, N, C, K, T = M.arrays()
    glass = K[T[:, 0]] == 5
    T = np.vstack([T[~glass], T[glass]])
    v = np.zeros(len(P), dtype=np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('pad', 'u1'), ('uv', '<u2', 2), ('c', 'u1', 3), ('k', 'u1')]))
    q = np.round(P * SCALE)
    assert np.abs(q).max() < 32767
    # drop triangles that collapse once positions are quantised
    T = T[np.linalg.norm(np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]]), axis=1) > 0]
    glass = K[T[:, 0]] == 5
    v['p'] = q.astype(np.int16)
    v['n'] = np.clip(np.round(unit(N) * 127), -127, 127).astype(np.int8)
    v['c'] = C; v['k'] = K
    return v.tobytes(), T.astype('<u4').tobytes(), len(P), int((~glass).sum() * 3), int(glass.sum() * 3)


def main():
    os.makedirs(OUT, exist_ok=True)
    blob = bytearray(); index = {}
    for make in CARS:
        S = make()
        M = build_car(S)
        P = np.vstack(M.P)
        zmin = P[:, 2].min()
        vb, ib, nv, no, ng = pack(M)
        while len(blob) % 4: blob.append(0)
        vo = len(blob); blob += vb
        while len(blob) % 4: blob.append(0)
        io = len(blob); blob += ib
        index[S.name] = {'v': [vo, nv], 'i': [io, no, ng]}
        print('%-8s %6d verts %6d opaque idx %5d glass idx  zmin %.3f' % (S.name, nv, no, ng, zmin))
    with open(os.path.join(OUT, 'cars.bin'), 'wb') as f: f.write(blob)
    with open(os.path.join(OUT, 'cars.json'), 'w') as f: json.dump(index, f, separators=(',', ':'))
    print('wrote cars.bin (%d bytes) and cars.json' % len(blob))


def check():
    idx = json.load(open(os.path.join(OUT, 'cars.json')))
    data = open(os.path.join(OUT, 'cars.bin'), 'rb').read()
    dt = np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('pad', 'u1'), ('uv', '<u2', 2), ('c', 'u1', 3), ('k', 'u1')])
    assert dt.itemsize == 18
    for name, e in idx.items():
        vo, nv = e['v']; io, no, ng = e['i']
        assert vo % 4 == 0 and io % 4 == 0
        v = np.frombuffer(data, dt, nv, vo)
        t = np.frombuffer(data, '<u4', no + ng, io).reshape(-1, 3)
        p = v['p'] / SCALE
        assert t.max() < nv
        k = v['k']
        go = k[t[:no // 3]]; gg = k[t[no // 3:]]
        assert (go != 5).all() and (gg == 5).all(), 'glass range wrong'
        assert (v['c'][k == 4] == 255).all(), 'paint must be white'
        nl = np.linalg.norm(v['n'].astype(float), axis=1)
        fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
        agree = ((fn * v['n'][t[:, 0]].astype(float)).sum(1) > 0).mean()
        print('%s: %d verts, %d opaque tris, %d glass tris' % (name, nv, no // 3, ng // 3))
        print('   bbox x %.3f..%.3f  y %.3f..%.3f  z %.3f..%.3f   size %.2f x %.2f x %.2f' % (
            p[:, 0].min(), p[:, 0].max(), p[:, 1].min(), p[:, 1].max(), p[:, 2].min(), p[:, 2].max(),
            np.ptp(p[:, 1]), np.ptp(p[:, 0]), np.ptp(p[:, 2])))
        print('   per kind:', {int(a): int(b) for a, b in zip(*np.unique(k, return_counts=True))})
        print('   normal length %.0f..%.0f, winding agrees with normals on %.1f%% of triangles' % (nl.min(), nl.max(), agree * 100))


if __name__ == '__main__':
    if '--check' in sys.argv: check()
    else: main(); check()
