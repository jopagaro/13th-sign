"""(copy of courtyard/src/make_cars.py, used by traffic.py; the paint material id became a setting, and window openings can be cut)
Procedural parked-car props for the courtyard car park: a mid-2000s executive saloon and an upright luxury 4x4.

Generic designs (no badges). Each car is built from two lofted shells (lower body "tub" + greenhouse), wheel arches cut
with a boolean, and every surface detail (glass, lamps, grille, shut lines, trim) made as a "decal": the body faces under
an outline are copied, clipped to the outline and lifted a few millimetres, so details follow the body exactly.

Run:  Blender --background --factory-startup --disable-autoexec --python make_cars.py -- <output folder> [sedan] [suv]

Writes <name>.bin + <name>.json in the "prop" format (see car_export.py of the courtyard scene):
  vertex = 14 bytes LE (as in the reference porsche.bin): int16 x,y,z (metres*9000), int8 nx,ny,nz (*126), uint8 0, uint8 r,g,b, uint8 kind
  then uint32 indices, opaque triangles first, glass (kind 5) triangles after.
Axes: metres, Z up, front of the car = +Y, origin on the ground under the middle of the car.
"""
import bpy, bmesh, sys, json, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.interpolate import poly_3d_calc

# name -> (kind, sRGB)
MATS = {
    'paint': (4, (118, 124, 130)), 'under': (0, (12, 11, 16)), 'black': (0, (17, 15, 26)), 'liner': (0, (10, 9, 13)),
    'tyre': (0, (26, 25, 29)), 'plate': (0, (212, 210, 198)), 'rubber': (0, (22, 21, 27)),
    'trim': (1, (17, 20, 36)), 'chrome': (2, (144, 133, 123)), 'alloy': (2, (150, 150, 156)),
    'satin': (3, (68, 67, 78)), 'barrel': (3, (58, 57, 64)), 'disc': (3, (104, 102, 108)),
    'rlens': (1, (150, 120, 118)),
    'glass': (5, (3, 5, 17)), 'tail': (6, (254, 41, 18)), 'taildk': (6, (168, 20, 14)),
    'head': (7, (254, 236, 190)), 'lens': (7, (226, 232, 236)), 'amber': (7, (254, 135, 27)),
}
X3, Y3, Z3 = np.eye(3)
OFFSET = 1.4      # scales how far every decal layer is lifted off the body (z-fighting margin at 25 m)
norm = np.linalg.norm


def unit(v):
    v = np.asarray(v, float)
    return v / (norm(v) + 1e-12)


# ---------------------------------------------------------------- curves
def spl(keys):
    """smooth cubic through (x,y) keys, clamped outside"""
    k = np.array(keys, float); x = k[:, 0]; y = k[:, 1]; m = np.gradient(y, x)

    def f(t):
        t = np.clip(t, x[0], x[-1]); i = np.clip(np.searchsorted(x, t) - 1, 0, len(x) - 2)
        h = x[i + 1] - x[i]; s = (t - x[i]) / h
        return ((2 * s**3 - 3 * s**2 + 1) * y[i] + (s**3 - 2 * s**2 + s) * h * m[i]
                + (-2 * s**3 + 3 * s**2) * y[i + 1] + (s**3 - s**2) * h * m[i + 1])
    return f


def rpoly(pts, cuts, n=6, closed=False):
    """polyline with each corner replaced by a quadratic bezier that starts `cut` before the corner"""
    pts = np.array(pts, float); N = len(pts); out = []
    rng = range(N) if closed else range(1, N - 1)
    if not closed: out.append(pts[0])
    for c, i in enumerate(rng):
        p = pts[i]; a = pts[(i - 1) % N] - p; b = pts[(i + 1) % N] - p; la = norm(a); lb = norm(b)
        d = min(cuts[c] if hasattr(cuts, '__len__') else cuts, 0.48 * la, 0.48 * lb)
        s = p + a / la * d; e = p + b / lb * d
        for t in np.linspace(0, 1, n + 1): out.append((1 - t)**2 * s + 2 * t * (1 - t) * p + t * t * e)
    if not closed: out.append(pts[-1])
    return np.array(out)


def prof(pts, cuts, n=10):
    c = rpoly(pts, cuts, n)
    return lambda y: np.interp(y, c[:, 0], c[:, 1])


def cap(t, n):
    t = np.clip(t, 0, 1)
    return (1 - (1 - t)**n)**(1 / n)


def fil(C, cuts, nstr, nfil):
    """control polygon -> fixed-count samples: straight pieces (nstr segments each) and filleted corners (nfil)"""
    C = np.array(C, float); out = []; prev = C[0]
    for i in range(1, len(C) - 1):
        p = C[i]; a = C[i - 1] - p; b = C[i + 1] - p; la = norm(a) + 1e-9; lb = norm(b) + 1e-9
        d = min(cuts[i - 1], 0.48 * la, 0.48 * lb); s = p + a / la * d; e = p + b / lb * d
        for k in range(nstr[i - 1]): out.append(prev + (s - prev) * k / nstr[i - 1])
        for k in range(nfil[i - 1]):
            t = k / nfil[i - 1]; out.append((1 - t)**2 * s + 2 * t * (1 - t) * p + t * t * e)
        prev = e
    for k in range(nstr[-1] + 1): out.append(prev + (C[-1] - prev) * k / nstr[-1])
    return np.array(out)


def inset(poly, d):
    """inset a convex polygon by d (intersections of the offset edges)"""
    P = np.array(poly, float); n = len(P); c = P.mean(0); L = []
    for i in range(n):
        a = P[i]; b = P[(i + 1) % n]; e = unit(b - a); nn = np.array([-e[1], e[0]])
        if nn @ (c - a) < 0: nn = -nn
        L.append((a + nn * d, e))
    out = []
    for i in range(n):
        (a, e), (b, f) = L[i - 1], L[i]
        t = np.linalg.solve(np.array([e, -f]).T, b - a)[0]; out.append(a + e * t)
    return np.array(out)


def clip(poly, axis, val, keep_greater=True):
    """clip a polygon with the half plane p[axis] > val (or < val)"""
    P = np.array(poly, float); out = []; s = 1 if keep_greater else -1
    for i in range(len(P)):
        a = P[i]; b = P[(i + 1) % len(P)]; da = s * (a[axis] - val); db = s * (b[axis] - val)
        if da >= 0: out.append(a)
        if da * db < 0: out.append(a + (b - a) * da / (da - db))
    return np.array(out)


def outline(base, cuts, ins=0.0, n=4):
    b = inset(base, ins) if ins else np.array(base, float)
    c = [max(0.006, x - ins * 0.8) for x in (cuts if hasattr(cuts, '__len__') else [cuts] * len(b))]
    return rpoly(b, c, n, closed=True)


def rect(u0, v0, u1, v1, r=0.0, n=3):
    b = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    return rpoly(b, [r] * 4, n, closed=True) if r else np.array(b, float)


def circ(u, v, r, n=12):
    a = np.arange(n) * 2 * math.pi / n
    return np.c_[u + r * np.cos(a), v + r * np.sin(a)]


def frame(O, N):
    """decal frame: u = outboard/right, v = up, looking at the surface against N"""
    N = unit(N)
    if abs(N[2]) > 0.999: return (np.array(O, float), X3, Y3, N)
    V = unit(Z3 - (Z3 @ N) * N); U = np.cross(N, V)
    if U[0] < -1e-6 or (abs(U[0]) < 1e-6 and U[1] < 0): U = -U
    return (np.array(O, float), U, V, N)


def yaw(deg, pitch=0.0):
    a = math.radians(deg); p = math.radians(pitch)
    return np.array([math.sin(a) * math.cos(p), math.cos(a) * math.cos(p), math.sin(p)])


O0 = np.zeros(3)
FR_SIDE = frame(O0, X3); FR_FRONT = frame(O0, Y3); FR_REAR = frame(O0, -Y3); FR_TOP = frame(O0, Z3)


# ---------------------------------------------------------------- surfaces
class Surf:
    def __init__(s, V, F):
        s.V = np.array(V, float); s.F = [tuple(f) for f in F]
        s.Fi = np.array([(list(f) + [f[-1]] * 4)[:4] for f in s.F])
        fn = np.zeros((len(s.F), 3)); vn = np.zeros_like(s.V)
        for fi, f in enumerate(s.F):
            p = s.V[list(f)]; n = np.cross(p, np.roll(p, -1, 0)).sum(0); fn[fi] = n
            for i in f: vn[i] += n
        s.fn = fn / (norm(fn, axis=1, keepdims=True) + 1e-12); s.vn = vn / (norm(vn, axis=1, keepdims=True) + 1e-12)
        s.bvh = BVHTree.FromPolygons([Vector(v) for v in s.V], [list(f) for f in s.F]); s.fine = None

    def nrm(s, co):
        s = s.fine or s          # shading normals come from a much finer tessellation of the same surface
        loc, n, idx, d = s.bvh.find_nearest(Vector(co))
        f = s.F[idx]; w = poly_3d_calc([Vector(s.V[i]) for i in f], loc)
        n = sum(s.vn[i] * wi for i, wi in zip(f, w))
        return n / (norm(n) + 1e-12)

    def cast(s, o, d):
        loc, n, idx, dist = s.bvh.ray_cast(Vector(o), Vector(d))
        return None if loc is None else np.array(loc)

    def on(s, target, N):
        """point of the surface seen from direction N near `target`"""
        N = unit(N); h = s.cast(np.array(target, float) + N * 3.0, -N)
        return h if h is not None else np.array(target, float)


class Car:
    def __init__(s): s.chunks = []

    def add(s, V, F, mat, N=None, angle=40, mirror=False):
        V = np.asarray(V, float).reshape(-1, 3); F = [list(f) for f in F]
        if not F: return
        mats = list(mat) if isinstance(mat, list) else [mat] * len(F)
        N = None if N is None else np.asarray(N, float)
        s.chunks.append((V, F, mats, N, angle))
        if mirror:
            s.chunks.append((V * [-1, 1, 1], [f[::-1] for f in F], mats, None if N is None else N * [-1, 1, 1], angle))

    # ---- decals
    def decal(s, surf, fr, poly, off, mat, facing=0.15, dwin=None, mirror=False, subdiv=False):
        O, U, V, N = fr; poly = np.asarray(poly, float)
        P = surf.V - O; pu = (P @ U)[surf.Fi]; pv = (P @ V)[surf.Fi]
        lo = poly.min(0); hi = poly.max(0)
        m = (surf.fn @ N > facing) & (pu.max(1) > lo[0]) & (pu.min(1) < hi[0]) & (pv.max(1) > lo[1]) & (pv.min(1) < hi[1])
        if dwin is not None:
            pn = (P @ N)[surf.Fi]; m &= (pn.max(1) > dwin[0]) & (pn.min(1) < dwin[1])
        sel = np.nonzero(m)[0]
        if not len(sel): return 0
        bm = bmesh.new(); vm = {}
        for fi in sel:
            vs = []
            for i in surf.F[fi]:
                if i not in vm: vm[i] = bm.verts.new(surf.V[i])
                vs.append(vm[i])
            bm.faces.new(vs)
        if subdiv and surf.fine:     # optional (unused: with int8 normals the finer glass showed banding): split faces in four on the smooth surface
            bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
            for v in bm.verts: v.co = surf.fine.bvh.find_nearest(v.co)[0]
        C = O + poly[:, 0].mean() * U + poly[:, 1].mean() * V
        for k in range(len(poly)):
            a = poly[k]; b = poly[(k + 1) % len(poly)]
            A = O + a[0] * U + a[1] * V; e = (b[0] - a[0]) * U + (b[1] - a[1]) * V
            if norm(e) < 1e-7 or not bm.faces: continue
            pn = unit(np.cross(e, N))
            if pn @ (C - A) > 0: pn = -pn
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6,
                                   plane_co=Vector(A), plane_no=Vector(pn), clear_outer=True)
        if not bm.faces: bm.free(); return 0
        bm.verts.index_update(); nr = []; vv = []
        for v in bm.verts:
            n = surf.nrm(v.co); nr.append(n); vv.append(np.array(v.co) + n * off * OFFSET)
        F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
        s.add(vv, F, mat, nr, mirror=mirror)
        return len(F)

    def ribbon(s, surf, fr, pts, w, off, mat, closed=False, **kw):
        pts = np.asarray(pts, float)
        if closed: pts = np.vstack([pts, pts[:1]])
        for a, b in zip(pts[:-1], pts[1:]):
            d = b - a; L = norm(d)
            if L < 1e-6: continue
            d /= L; n = np.array([-d[1], d[0]]) * w / 2; e = d * w / 2
            s.decal(surf, fr, [a - e - n, b + e - n, b + e + n, a - e + n], off, mat, **kw)

    # ---- primitives
    def box(s, c, size, mat, R=None, mirror=False, angle=30):
        h = np.array(size, float) / 2
        P = np.array([(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], float) * h
        if R is not None: P = P @ np.array(R).T
        s.add(P + c, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, angle=angle, mirror=mirror)

    def ellipsoid(s, c, r, mat, nu=10, nv=6, R=None, shape=None, mirror=False, angle=60):
        """shape(P)->P lets the caller squash the unit sphere before scaling; mat may be a function of the unit-sphere face centre"""
        V = [(0, 0, 1)]
        for j in range(1, nv):
            t = math.pi * j / nv
            for i in range(nu): a = 2 * math.pi * i / nu; V.append((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)))
        V.append((0, 0, -1)); V = np.array(V); F = []
        for i in range(nu): F.append((0, 1 + i, 1 + (i + 1) % nu))
        for j in range(nv - 2):
            for i in range(nu):
                a = 1 + j * nu + i; b = 1 + j * nu + (i + 1) % nu; F.append((a, a + nu, b + nu, b))
        b0 = 1 + (nv - 2) * nu
        for i in range(nu): F.append((len(V) - 1, b0 + (i + 1) % nu, b0 + i))
        if shape: V = shape(V.copy())
        mats = [mat(V[list(f)].mean(0)) for f in F] if callable(mat) else mat
        P = V * np.array(r, float)
        if R is not None: P = P @ np.array(R).T
        s.add(P + c, F, mats, angle=angle, mirror=mirror)

    def lathe(s, c, prof_xr, n, mat, axis='x', mirror=False, angle=40, cap0=False):
        """revolve an (axial, radius) profile; walking the profile counter-clockwise in (axial, radius) gives outward normals"""
        pr = np.array(prof_xr, float); V = []; F = []
        for k in range(n):
            a = 2 * math.pi * k / n; ca, sa = math.cos(a), math.sin(a)
            for x, r in pr:
                V.append((x, r * ca, r * sa) if axis == 'x' else (r * ca, -x, r * sa) if axis == '-y' else (-r * ca, x, r * sa))
        m = len(pr)
        for k in range(n):
            k2 = (k + 1) % n
            for i in range(m - 1):
                if pr[i, 1] < 1e-9 and pr[i + 1, 1] < 1e-9: continue
                q = [k * m + i, k * m + i + 1, k2 * m + i + 1, k2 * m + i]
                if pr[i, 1] < 1e-9: q = [k * m + i, k * m + i + 1, k2 * m + i + 1]
                elif pr[i + 1, 1] < 1e-9: q = [k * m + i, k * m + i + 1, k2 * m + i]
                F.append(q)
        mats = mat if isinstance(mat, str) else [mat[i] for k in range(n) for i in range(m - 1)
                                                 if not (pr[i, 1] < 1e-9 and pr[i + 1, 1] < 1e-9)]
        s.add(np.array(V) + c, F, mats, angle=angle, mirror=mirror)


# ---------------------------------------------------------------- body shells
NSTR_T, NFIL_T = [1, 1, 1, 7], [3, 5, 5]


def tub_half(S, y, m=1):
    X = float(S['X'](y)); zb = float(S['zb'](y)); zt = float(S['zt'](y))
    H = max(zt - zb, 1e-4); cr = min(float(S['crown'](y)), 0.3 * H)
    sc = min(1.0, X / 0.5); tuck = S['tuck'] * sc; tum = S['tum'] * sc
    xb = X - tuck; xs = X - tum; xref = max(float(S['Xb'](y)) - S['tum'], 1e-6)
    zs = zt - cr * (xs / xref)**2; zw = zb + S['fw'] * (zs - zb)
    P = fil([(0, zb), (xb, zb), (X, zw), (xs, zs), (0, zs)], [S['d1'] * sc, 9, S['d3'] * sc], [n * m for n in NSTR_T], [n * m for n in NFIL_T])
    k0 = (NSTR_T[0] + NFIL_T[0] + NSTR_T[1] + NFIL_T[1]) * m
    P[k0:, 1] += cr * np.clip((xs**2 - P[k0:, 0]**2) / xref**2, 0, None)
    return P


def stations(y0, y1, step, extra=(), fine=False):
    offs = [0, 0.003, 0.010, 0.022, 0.04, 0.065, 0.10, 0.14, 0.19, 0.25]
    if fine: offs = sorted(set(offs + [0.0015, 0.006, 0.016, 0.03, 0.052, 0.082, 0.12, 0.165, 0.22, 0.28]))
    n = int(round((y1 - y0 - 0.62) / step))
    ys = [y0 + o for o in offs] + [y1 - o for o in offs] + list(np.linspace(y0 + 0.31, y1 - 0.31, n + 1)) + list(extra)
    ys = sorted(ys); out = [ys[0]]
    for y in ys[1:]:
        if y - out[-1] > 0.002: out.append(y)
    return out


def loft(rings, closed, mat_of):
    """rings: list of (R,3) arrays, same R. Returns V, F, mats with outward winding (rings run counter-clockwise seen from behind)"""
    R = len(rings[0]); V = np.vstack(rings); F = []; M = []
    for i in range(len(rings) - 1):
        for j in range(R if closed else R - 1):
            j2 = (j + 1) % R
            F.append((i * R + j, (i + 1) * R + j, (i + 1) * R + j2, i * R + j2)); M.append(mat_of(i, j))
    return V, F, M


def weld(V, F, M, dist=2e-5):
    names = sorted(set(M)); bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]
    for f, m in zip(F, M):
        try: bm.faces.new([vs[i] for i in f]).material_index = names.index(m)
        except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=dist)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    V2 = np.array([v.co[:] for v in bm.verts]); F2 = [[v.index for v in f.verts] for f in bm.faces]
    M2 = [names[f.material_index] for f in bm.faces]; bm.free()
    return V2, F2, M2


def build_tub(S, m=1):
    ys = stations(S['yR'], S['yF'], S['step'] / (1 if m == 1 else 3), fine=m > 1); rings = []
    for y in ys:
        h = tub_half(S, y, m)
        rings.append(np.array([(x, y, z) for x, z in h] + [(-x, y, z) for x, z in h[-2:0:-1]]))
    ns = len(h); R = 2 * ns - 2

    def mat_of(i, j):
        k = (j if j < ns - 1 else R - 1 - j) // m          # segment index on the half section
        if k < 2: return 'under'
        if k < S.get('sillrows', 4): return S.get('sillmat', 'paint')
        return 'paint'
    return weld(*loft(rings, True, mat_of))


NSTR_G, NFIL_G = [3, 6], [5]


def gh_half(S, y, m=1):
    zr = float(S['gzr'](y)); zbelt = float(S['zt'](y) - S['crown'](y)); z0 = zbelt - S['gsink']; xg = float(S['gx'](y))
    cr = float(S['gcrown'](y)); zrail = max(zr - cr, z0 + 0.002); cr = max(zr - zrail, 0.0)
    xr = xg - max(0.0, zrail - zbelt) * S['gtan']
    P = fil([(xg, z0), (xr, zrail), (0, zrail)], [S['gfil']], [n * m for n in NSTR_G], [n * m for n in NFIL_G])
    k0 = NSTR_G[0] * m
    P[k0:, 1] += cr * np.clip(1 - (P[k0:, 0] / max(xr, 1e-6))**2, 0, 1)
    return P


def build_gh(S, m=1):
    y0, y1 = S['gy']; n = int(round((y1 - y0) / S['gstep'])) * (1 if m == 1 else 4)
    ys = sorted(set(np.round(list(np.linspace(y0, y1, n + 1)) + list(S.get('gextra', [])), 4)))
    rings = []
    for y in ys:
        h = gh_half(S, y, m)
        rings.append(np.array([(x, y, z) for x, z in h] + [(-x, y, z) for x, z in h[-2::-1]]))
    ns = len(h); R = 2 * ns - 1
    gm = S.get('gmat', lambda y, k: 'paint')

    def mat_of(i, j):
        k = (j if j < ns - 1 else R - 2 - j) // m
        return gm(0.5 * (ys[i] + ys[i + 1]), k)
    V, F, M = loft(rings, False, mat_of)
    # beyond the ends of the roof line the sections collapse to flat flaps at the base height: drop those
    live = [i for i, f in enumerate(F) if any(V[j][2] > float(S['zt'](V[j][1]) - S['crown'](V[j][1])) - S['gsink'] + 0.004 for j in f)]
    return V, [F[i] for i in live], [M[i] for i in live]


def cut_arches(S, V, F, M):
    """boolean-difference four closed cylinders out of the closed tub; the cylinder walls that remain are the wheel-well liners"""
    names = sorted(set(M)) + ['liner']
    col = bpy.context.scene.collection

    def mk(name, V, F, mi):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [list(f) for f in F]); me.update()
        for n in names: me.materials.append(bpy.data.materials.get(n) or bpy.data.materials.new(n))
        me.polygons.foreach_set('material_index', mi); ob = bpy.data.objects.new(name, me); col.objects.link(ob); return ob
    tub = mk('tub', V, F, [names.index(m) for m in M])
    cv = []; cf = []; n = 40
    for yc, zc, R in S['arches']:
        for sg in (1, -1):
            b = len(cv)
            for x in (sg * S['wellx'], sg * 1.5):
                for k in range(n):
                    a = 2 * math.pi * k / n; cv.append((x, yc + R * math.cos(a), zc + R * math.sin(a)))
            for k in range(n):
                k2 = (k + 1) % n; cf.append((b + k, b + k2, b + n + k2, b + n + k))
            cf.append(tuple(b + k for k in range(n))); cf.append(tuple(b + n + k for k in range(n)))
    cut = mk('cut', cv, cf, [names.index('liner')] * len(cf))
    bm = bmesh.new(); bm.from_mesh(cut.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(cut.data); bm.free()
    mod = tub.modifiers.new('b', 'BOOLEAN'); mod.operation = 'DIFFERENCE'; mod.object = cut; mod.solver = 'EXACT'
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(tub.evaluated_get(dg))
    V2 = np.array([v.co[:] for v in me.vertices]); F2 = [list(p.vertices) for p in me.polygons]
    M2 = [names[p.material_index] for p in me.polygons]
    col.objects.unlink(tub); col.objects.unlink(cut)
    return V2, F2, M2


def arch_lip(car, S, tub):
    """a small rolled bead around each wheel opening (covers the boolean edge, catches the light like a real arch lip)"""
    w, t = S.get('lipw', 0.04), S.get('lipt', 0.007)
    for yc, zc, R in S['arches']:
        rows = []
        for k in range(41):
            th = math.radians(-50 + 280 * k / 40); e = np.array([0, math.cos(th), math.sin(th)])
            c = np.array([0, yc, zc]); ok = True; row = []
            for rr, lift in ((R + w, 0.0012), (R + 0.55 * w, t), (R + 0.006, t), (R - 0.004, t * 0.2)):
                p = c + e * rr; h = tub.cast(p + X3 * 2, -X3)
                if h is None or p[2] < float(S['zb'](p[1])) + 0.07: ok = False; break
                row.append(h + tub.nrm(h) * lift)
            if ok:
                row.append(row[-1] + np.array([-0.03, 0, 0]) - e * 0.004); rows.append(row)
            else:
                if len(rows) > 1: _lip_emit(car, rows)
                rows = []
        if len(rows) > 1: _lip_emit(car, rows)


def _lip_emit(car, rows):
    m = len(rows[0]); V = np.array([p for r in rows for p in r]); F = []
    for i in range(len(rows) - 1):
        for j in range(m - 1): F.append((i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j))
    # orientation: make the first face point outboard (+x)
    p = V[list(F[0])]; n = np.cross(p[1] - p[0], p[2] - p[0])
    if n[0] < 0: F = [f[::-1] for f in F]
    car.add(V, F, 'paint', angle=75, mirror=True)


# ---------------------------------------------------------------- wheels
def wheels(car, S):
    R, w, Rr, n = S['R'], S['tw'], S['Rr'], S.get('wseg', 28)
    s = R - Rr
    tyre = [(w/2 - 0.022, Rr - 0.004), (w/2 - 0.016, Rr + 0.012), (w/2, Rr + 0.42 * s), (w/2 - 0.003, R - 0.034), (w/2 - 0.022, R - 0.008),
            (w/2 - 0.05, R), (-w/2 + 0.04, R), (-w/2, R - 0.03), (-w/2 + 0.02, Rr - 0.004)]
    rim = [(-w/2 + 0.03, Rr - 0.03), (w/2 - 0.075, Rr - 0.026), (w/2 - 0.03, Rr - 0.014), (w/2 - 0.022, Rr - 0.004), (w/2 - 0.019, Rr + 0.006), (w/2 - 0.026, Rr + 0.007)]
    xh, xr_ = w/2 - S.get('dish', 0.065), w/2 - 0.034
    r0, r1 = 0.05, Rr - 0.016
    hub = [(xh + 0.012, 0), (xh + 0.012, 0.03), (xh + 0.006, 0.056), (xh - 0.03, 0.064)]
    for yc in S['axles']:
        c = np.array([S['track'] / 2, yc, R])
        car.lathe(c, tyre, n, 'tyre', mirror=True, angle=50)
        car.lathe(c, rim, n, ['barrel', 'barrel', 'alloy', 'alloy', 'alloy'], mirror=True, angle=50)
        car.lathe(c, [(-w/2 + 0.04, 0), (-w/2 + 0.04, Rr - 0.028)], n, 'liner', mirror=True)
        car.lathe(c, [(0.012, 0.06), (0.012, S.get('discr', 0.16))], n, 'disc', mirror=True)
        car.lathe(c, hub, 12, 'alloy', mirror=True, angle=50)
        # caliper block behind the spokes
        car.box(c + np.array([0.02, -S.get('discr', 0.16) + 0.03, 0.0]), (0.05, 0.07, 0.17), 'trim', mirror=True)
        V = []; F = []
        for a in S['spokes']:
            a = math.radians(a); er = np.array([0, math.cos(a), math.sin(a)]); et = np.array([0, -math.sin(a), math.cos(a)])
            b = len(V); K = 4
            for k in range(K):
                u = k / (K - 1); r = r0 + (r1 - r0) * u; xf = xh + (xr_ - xh) * u**1.6
                hw = S['spw'][0] + (S['spw'][1] - S['spw'][0]) * u; dep = 0.035 - 0.012 * u
                for tt, dx in ((-hw * 1.15, -dep), (-hw, -0.007), (-hw * 0.5, 0), (hw * 0.5, 0), (hw, -0.007), (hw * 1.15, -dep)):
                    V.append(c + X3 * (xf + dx) + er * r + et * tt)
            for k in range(K - 1):
                for j in range(5): F.append((b + k * 6 + j, b + (k + 1) * 6 + j, b + (k + 1) * 6 + j + 1, b + k * 6 + j + 1))
        car.add(V, F, 'alloy', angle=50, mirror=True)


# ---------------------------------------------------------------- assembly
def build(S):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    MATS['paint'] = (S.get('paintkind', 4), S['paint'])
    car = Car(); car.blinds = Car(); car.holes = []
    tV, tF, tM = build_tub(S); tub = Surf(tV, tF); tub.fine = Surf(*build_tub(S, 2)[:2])
    gV, gF, gM = build_gh(S); gh = Surf(gV, gF); gh.fine = Surf(*build_gh(S, 2)[:2])
    # wheel arches, then drop tub faces hidden under the greenhouse and greenhouse faces sunk in the tub
    cV, cF, cM = cut_arches(S, tV, tF, tM)
    up = Vector((0, 0, 1))

    def covered(v):                      # greenhouse straight above, with no tub surface in between (so never the floor)
        g = gh.bvh.ray_cast(Vector(v) + up * 1e-3, up); t = tub.bvh.ray_cast(Vector(v) + up * 1e-3, up)
        return g[0] is not None and (t[0] is None or t[3] > g[3])
    under = np.array([covered(v) for v in cV])
    keep = [i for i, f in enumerate(cF) if cM[i] == 'liner' or not all(under[j] for j in f)]
    body = [i for i in keep if cM[i] != 'liner']; lin = [i for i in keep if cM[i] == 'liner']
    car.add(cV, [cF[i] for i in body], [cM[i] for i in body], N=np.array([tub.nrm(v) for v in cV]))
    car.add(cV, [cF[i] for i in lin], 'liner', angle=30)
    sunk = np.array([tub.bvh.ray_cast(Vector(v) + up * 1e-4, up)[0] is not None for v in gV])
    gk = [i for i, f in enumerate(gF) if not all(sunk[j] for j in f)]
    car.gh_chunk = len(car.chunks)
    car.add(gV, [gF[i] for i in gk], [gM[i] for i in gk], N=np.array([gh.nrm(v) for v in gV]))
    arch_lip(car, S, tub)
    wheels(car, S)
    S['details'](car, S, tub, gh); cut_holes(car, gh); car.gh = gh
    return car


def export(car, base):
    vmap = {}; verts = []; idx = [[], []]
    for V, F, mats, N, angle in car.chunks:
        me = bpy.data.meshes.new('x'); me.from_pydata(V.tolist(), [], F); me.update()
        me.polygons.foreach_set('use_smooth', [True] * len(F)); me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(angle)
        if N is not None: me.normals_split_custom_set_from_vertices([tuple(unit(n)) for n in N])
        me.calc_normals_split(); me.calc_loop_triangles()
        for t in me.loop_triangles:
            kind, rgb = MATS[mats[t.polygon_index]]; tri = []
            for vi, n in zip(t.vertices, t.split_normals):
                p = np.round(V[vi] * 9000).astype(int); q = np.round(unit(n) * 126).astype(int)
                key = (int(p[0]), int(p[1]), int(p[2]), int(q[0]), int(q[1]), int(q[2]), 0, rgb[0], rgb[1], rgb[2], kind)
                if key not in vmap: vmap[key] = len(verts); verts.append(key)
                tri.append(vmap[key])
            a, b, c = (np.array(verts[i][:3]) for i in tri)
            if np.abs(np.cross(b - a, c - a)).sum() == 0: continue
            idx[kind == 5] += tri
        bpy.data.meshes.remove(me)
    A = np.array(verts, dtype=np.int64)
    assert np.abs(A[:, :3]).max() < 32767, 'outside the int16 range'
    out = np.zeros(len(A), dtype=np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('pad', 'u1'), ('c', 'u1', 4)]))
    out['p'] = A[:, :3]; out['n'] = A[:, 3:6]; out['c'] = A[:, 7:11]
    io = np.array(idx[0], dtype='<u4'); ig = np.array(idx[1], dtype='<u4')
    open(base + '.bin', 'wb').write(out.tobytes() + io.tobytes() + ig.tobytes())
    P = A[:, :3] / 9000
    info = {'verts': len(A), 'opaque': [0, len(io)], 'glass': [len(io), len(ig)],
            'min': P.min(0).round(3).tolist(), 'max': P.max(0).round(3).tolist()}
    open(base + '.json', 'w').write(json.dumps(info))
    print(base, info, 'triangles', (len(io) + len(ig)) // 3)


# ================================================================ shared details
def glazing(car, gh, fr, base, cuts, panes, trim, trim_off=0.0025, ins=0.016, facing=0.3, mirror=False, under='black', subdiv=False):
    """trim ring (full outline) -> dark underlay (inset) -> glass panes (inset, optionally clipped)"""
    n0 = len(car.chunks)
    if trim: car.decal(gh, fr, outline(base, cuts), trim_off, trim, facing=facing, mirror=mirror)
    else: trim_off = 0.0
    inner = outline(base, cuts, ins if trim else 0.0)
    if under: car.decal(gh, fr, inner, trim_off + 0.0025, under, facing=facing, mirror=mirror)
    solid = list(range(n0, len(car.chunks)))
    for p in panes:
        o = inner
        for ax, val, gt in p: o = clip(o, ax, val, gt)
        car.decal(gh, fr, o, trim_off + 0.005, 'glass', facing=facing, mirror=mirror, subdiv=subdiv)
        if under and hasattr(car, 'blinds'):      # the black behind this pane becomes a part of its own, and the body gets an opening there
            car.blinds.decal(gh, fr, o, trim_off + 0.0025, under, facing=facing, mirror=mirror); car.holes.append((solid, fr, o + (o.mean(0) - o) * .012, facing, mirror))     # a little smaller than the black pane, so no crack shows when it is there


def cut_holes(car, gh):
    """opens the body, the frame and the underlay wherever a pane was recorded by glazing()"""
    for solid, fr, poly, facing, mirror in car.holes:
        for m in ((1, -1) if mirror else (1,)):
            O, U, V, N = (np.array(q, float) * [m, 1, 1] for q in fr); C = O + poly[:, 0].mean() * U + poly[:, 1].mean() * V
            for ci in [car.gh_chunk] + solid:
                Vv, F, mats, NN, ang = car.chunks[ci]; bm = bmesh.new(); bm.faces.layers.int.new('mm'); bm.faces.layers.int.new('sel'); lay = bm.faces.layers.int['mm']; mark = bm.faces.layers.int['sel']; vs = [bm.verts.new(v) for v in Vv]; names = sorted(set(mats))
                for f, mt in zip(F, mats):
                    try: bm.faces.new([vs[i] for i in f])[lay] = names.index(mt)
                    except ValueError: pass
                bm.normal_update(); sel = [f for f in bm.faces if np.array(f.normal) @ N > facing]; sides = []
                if not sel: bm.free(); continue
                for f in sel: f[mark] = 1
                for k in range(len(poly)):
                    a = poly[k]; b = poly[(k + 1) % len(poly)]; A = O + a[0] * U + a[1] * V; e = (b[0] - a[0]) * U + (b[1] - a[1]) * V
                    if norm(e) < 1e-7: continue
                    pn = unit(np.cross(e, N)); pn = -pn if pn @ (C - A) > 0 else pn; sides.append((A, pn)); fs = []
                    for f in bm.faces:
                        if not f[mark]: continue
                        d = [(np.array(v.co) - O) for v in f.verts]; pu = [q @ U for q in d]; pv = [q @ V for q in d]
                        if max(pu) > poly[:, 0].min() and min(pu) < poly[:, 0].max() and max(pv) > poly[:, 1].min() and min(pv) < poly[:, 1].max(): fs.append(f)
                    g = set(fs)
                    for f in fs: g.update(f.verts); g.update(f.edges)
                    bmesh.ops.bisect_plane(bm, geom=list(g), dist=1e-6, plane_co=Vector(A), plane_no=Vector(pn))
                dead = [f for f in bm.faces if f[mark] and all((np.array(f.calc_center_median()) - A) @ pn < 1e-6 for A, pn in sides)]
                bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.verts.index_update()
                car.chunks[ci] = ([np.array(v.co) for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], [names[f[lay]] for f in bm.faces], np.array([gh.nrm(v.co) for v in bm.verts]), ang); bm.free()


def mirror_unit(car, c, r, foot, mat='paint'):
    """door mirror: rounded-box housing with a flat rear face (the glass) on a short arm"""
    def shape(P):
        P = np.sign(P) * np.abs(P)**0.62; P[:, 1] = np.maximum(P[:, 1], -0.55); return P
    car.ellipsoid(c, r, lambda p: 'chrome' if p[1] < -0.549 else mat, nu=12, nv=8, shape=shape, mirror=True, angle=42)
    a = np.array(foot, float); b = c - np.array([r[0] * 0.55, 0, r[2] * 0.55]); m = (a + b) / 2; d = b - a
    car.box(m, (abs(d[0]) + 0.05, r[1] * 1.3, max(abs(d[2]), 0.03) + 0.02), 'trim', mirror=True)


def handle(car, tub, y, z, mat, L=0.17, mirror=True):
    h = tub.on((0.9, y, z), X3)
    car.decal(tub, FR_SIDE, rect(y - L / 2 - 0.012, z - 0.03, y + L / 2 + 0.012, z + 0.022, 0.02), 0.002, 'black', facing=0.3, mirror=mirror)
    car.ellipsoid(h + np.array([0.005, 0, 0]), (0.015, L / 2, 0.016), mat, nu=8, nv=4, mirror=mirror)


def wipers(car, tub, gh, xs, L, y_hi):
    """left-hand drive: pivots at the driver's side and the centre, blades parked pointing to the passenger side"""
    def base(x):
        for y in np.arange(y_hi, y_hi - 0.7, -0.008):
            g = gh.cast((x, y, 3), -Z3); t = tub.cast((x, y, 3), -Z3)
            if g is not None and (t is None or g[2] > t[2] + 0.03): return g
        return np.array([x, y_hi - 0.3, 1.0])
    for x0 in xs:
        a = base(x0); b = base(x0 + L); a = a + gh.nrm(a) * 0.014; b = b + gh.nrm(b) * 0.014
        d = unit(b - a); nn = gh.nrm((a + b) / 2); t = unit(np.cross(nn, d)); nn = np.cross(d, t)
        car.box((a + b) / 2, (norm(b - a), 0.018, 0.012), 'rubber', R=np.array([d, t, nn]).T)
        car.box(a + d * 0.12 - t * 0.03 * 0 + nn * 0.004, (0.26, 0.022, 0.016), 'black', R=np.array([d, t, nn]).T)


def plate(car, tub, fr, z0):
    car.decal(tub, fr, rect(-0.165, z0 - 0.01, 0.165, z0 + 0.16, 0.014), 0.005, 'trim', facing=0.3)
    car.decal(tub, fr, rect(-0.152, z0 + 0.003, 0.152, z0 + 0.147, 0.008), 0.0075, 'plate', facing=0.3)


def lamp_pair(car, tub, fr, us, r, ring='chrome', core='head', off=0.008):
    for u, v in us:
        car.decal(tub, fr, circ(u, v, r), off, ring, mirror=True)
        car.decal(tub, fr, circ(u, v, r * 0.76), off + 0.0025, core, mirror=True)


# ================================================================ SEDAN
def sedan_details(car, S, tub, gh):
    # ---- glass
    glazing(car, gh, FR_SIDE, [(0.88, 1.005), (0.21, 1.325), (-0.35, 1.375), (-0.90, 1.315), (-1.33, 1.05)],
            [0.03, 0.10, 0.20, 0.10, 0.04], [[(0, 0.045, True)], [(0, -0.045, False)]], 'chrome', mirror=True)
    o = gh.on((0, 0.68, 1.2), Z3); fr = frame(o, gh.nrm(o))
    glazing(car, gh, fr, [(-0.72, -0.36), (0.72, -0.36), (0.585, 0.37), (-0.585, 0.37)], [0.05] * 4, [[]], 'rubber', ins=0.012, facing=0.6)
    o = gh.on((0, -1.38, 1.2), Z3); fr = frame(o, gh.nrm(o))
    glazing(car, gh, fr, [(-0.68, -0.30), (0.68, -0.30), (0.56, 0.33), (-0.56, 0.33)], [0.06] * 4, [[]], 'rubber', ins=0.012, facing=0.6)
    wipers(car, tub, gh, (-0.60, -0.03), 0.58, 1.20)
    # ---- front
    gr = [(-0.35, 0.775), (0.35, 0.775), (0.31, 0.585), (-0.31, 0.585)]
    car.decal(tub, FR_FRONT, outline(gr, 0.035), 0.003, 'chrome', facing=0.25)
    car.decal(tub, FR_FRONT, outline(gr, 0.035, 0.018), 0.0055, 'black', facing=0.25)
    for z in (0.622, 0.657, 0.692, 0.727):
        car.ribbon(tub, FR_FRONT, [(-0.30, z), (0, z), (0.30, z)], 0.012, 0.0085, 'chrome', facing=0.25)
    car.decal(tub, FR_FRONT, outline([(-0.34, 0.385), (0.34, 0.385), (0.30, 0.265), (-0.30, 0.265)], 0.03), 0.003, 'black', facing=0.15)
    plate(car, tub, FR_FRONT, 0.415)
    fr = frame(tub.on((0.63, 2.26, 0.74), yaw(24, 14)), yaw(24, 14))
    hl = [(-0.21, -0.07), (0.19, -0.065), (0.30, 0.03), (0.22, 0.085), (-0.21, 0.055)]
    car.decal(tub, fr, outline(hl, 0.03), 0.003, 'chrome', mirror=True)
    lens = outline(hl, 0.03, 0.012)
    car.decal(tub, fr, clip(lens, 0, 0.19, False), 0.0055, 'lens', mirror=True)
    car.decal(tub, fr, clip(lens, 0, 0.19, True), 0.0055, 'amber', mirror=True)
    lamp_pair(car, tub, fr, [(-0.115, -0.005), (0.02, 0.0)], 0.05)
    fr = frame(tub.on((0.60, 2.3, 0.325), yaw(14, -8)), yaw(14, -8))
    car.decal(tub, fr, rect(-0.17, -0.055, 0.17, 0.055, 0.03), 0.003, 'black', mirror=True)
    lamp_pair(car, tub, fr, [(0.06, 0.0)], 0.042, core='lens', off=0.0055)
    car.decal(tub, FR_SIDE, rect(2.0, 0.60, 2.13, 0.635, 0.012), 0.0035, 'amber', facing=0.3, mirror=True)
    # ---- rear
    fr = frame(tub.on((0.68, -2.36, 0.885), yaw(152)), yaw(152))
    tl = [(-0.23, -0.075), (0.20, -0.075), (0.25, 0.055), (-0.23, 0.085)]
    car.decal(tub, fr, outline(tl, 0.03), 0.0035, 'tail', mirror=True)
    car.decal(tub, fr, rect(-0.20, -0.045, 0.17, -0.012, 0.01), 0.006, 'rlens', mirror=True)
    plate(car, tub, FR_REAR, 0.785)
    car.ribbon(tub, FR_REAR, [(-0.30, 0.965), (0, 0.965), (0.30, 0.965)], 0.022, 0.005, 'chrome', facing=0.3)
    car.decal(tub, FR_REAR, outline([(-0.50, 0.455), (0.50, 0.455), (0.46, 0.33), (-0.46, 0.33)], 0.03), 0.003, 'black', facing=0.05)
    car.decal(tub, FR_REAR, rect(0.50, 0.52, 0.70, 0.545, 0.01), 0.0035, 'taildk', facing=0.2, mirror=True)
    car.lathe(np.array([0.43, -2.33, 0.30]), [(-0.02, 0.026), (0.075, 0.03), (0.075, 0.038), (-0.02, 0.038)], 12, 'chrome', axis='-y', mirror=True)
    # ---- shut lines
    k = dict(facing=0.25, mirror=True); wl = 0.008; o = 0.0025
    car.ribbon(tub, FR_SIDE, [(0.90, 0.975), (0.86, 0.60), (0.84, 0.245)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(0.0, 0.985), (0.0, 0.245)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(-1.10, 1.01), (-1.06, 0.78), (-0.93, 0.58), (-0.84, 0.36), (-0.82, 0.245)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(0.84, 0.245), (0.0, 0.245), (-0.82, 0.245)], wl, o, 'black', **k)
    car.ribbon(tub, FR_TOP, [(0.745, 1.02), (0.735, 1.6), (0.68, 2.08), (0.60, 2.2), (0.38, 2.262), (0.0, 2.278)], wl, o, 'black', **k)
    car.ribbon(tub, FR_TOP, [(0.70, -1.66), (0.69, -2.2), (0.665, -2.33)], wl, o, 'black', **k)
    car.ribbon(tub, FR_REAR, [(0.665, 1.05), (0.635, 0.725), (0.0, 0.725)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(-1.72, 0.70), (-2.2, 0.70), (-2.36, 0.71)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(1.95, 0.60), (2.2, 0.585)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(1.13, 0.50), (0.0, 0.50), (-0.87, 0.50)], 0.014, 0.004, 'chrome', **k)
    car.ribbon(tub, FR_SIDE, [(2.0, 0.50), (2.22, 0.50), (2.36, 0.50)], 0.014, 0.004, 'chrome', **k)
    car.ribbon(tub, FR_SIDE, [(-1.78, 0.50), (-2.2, 0.50), (-2.36, 0.50)], 0.014, 0.004, 'chrome', **k)
    car.ribbon(tub, FR_SIDE, rpoly([(-1.72, 0.82), (-1.57, 0.82), (-1.57, 0.95), (-1.72, 0.95)], 0.03, 3, True), 0.007, o, 'black',
               closed=True, facing=0.25)
    # ---- bits
    handle(car, tub, 0.17, 0.925, 'chrome'); handle(car, tub, -0.84, 0.945, 'chrome')
    h = tub.on((0.9, 0.80, 0.93), X3)
    mirror_unit(car, np.array([h[0] + 0.035, 0.80, 1.075]), (0.098, 0.05, 0.064), (h[0] - 0.06, 0.82, 1.01))
    o = gh.on((0, -0.92, 2.0), Z3)
    car.ellipsoid(o + np.array([0, 0, 0.004]), (0.024, 0.085, 0.036), 'paint', nu=8, nv=6,
                  shape=lambda P: P * np.c_[np.ones(len(P)), np.where(P[:, 1] > 0, 1.0, 0.6), np.where(P[:, 2] > 0, 1, 0.2)])


SEDAN = dict(
    name='sedan', paint=(126, 132, 140), yR=-2.425, yF=2.425, step=0.115,
    zt=prof([(-2.425, 0.56), (-2.405, 0.70), (-2.345, 1.055), (-1.72, 1.085), (-0.9, 1.05), (0.4, 1.02), (1.10, 1.02), (1.72, 0.945),
             (2.31, 0.80), (2.395, 0.63), (2.425, 0.54)], [0.03, 0.05, 0.25, 0.3, 0.3, 0.25, 0.3, 0.07, 0.04]),
    zb=prof([(-2.425, 0.47), (-2.41, 0.33), (-2.30, 0.25), (-1.80, 0.20), (1.95, 0.19), (2.30, 0.20), (2.40, 0.25), (2.425, 0.44)],
            [0.03, 0.06, 0.15, 0.1, 0.05, 0.03]),
    crown=spl([(-2.425, 0.0), (-2.3, 0.03), (-1.7, 0.035), (-1.0, 0.04), (1.1, 0.04), (1.7, 0.06), (2.25, 0.05), (2.38, 0.02), (2.425, 0)]),
    Xb=spl([(-2.425, 0.881), (-1.3, 0.928), (0, 0.928), (1.6, 0.923), (2.425, 0.876)]),
    tuck=0.055, tum=0.028, fw=0.6, d1=0.07, d3=0.035,
    arches=[(1.575, 0.34, 0.388), (-1.325, 0.34, 0.388)], wellx=0.50,
    axles=[1.575, -1.325], track=1.60, R=0.34, tw=0.245, Rr=0.246, discr=0.17,
    spokes=[i * 36 for i in range(10)], spw=(0.02, 0.017),
    gy=(-1.86, 1.22), gstep=0.11, gextra=[0.33, -1.02],
    gzr=prof([(-1.86, 0.97), (-1.02, 1.395), (-0.30, 1.46), (0.33, 1.405), (1.22, 0.90)], [0.22, 0.4, 0.18]),
    gx=spl([(-1.86, 0.76), (-1.2, 0.83), (-0.3, 0.85), (0.6, 0.84), (1.22, 0.79)]),
    gcrown=spl([(-1.86, 0.07), (-1.1, 0.06), (-0.3, 0.035), (0.3, 0.05), (1.22, 0.10)]),
    gsink=0.05, gtan=0.5, gfil=0.07,
    details=sedan_details,
)
SEDAN['X'] = lambda y: SEDAN['Xb'](y) * cap((2.425 - y) / 0.42, 2.6) * cap((y + 2.425) / 0.38, 2.8)


# ================================================================ SUV
def suv_details(car, S, tub, gh):
    # ---- glass (the pillars are the dark greenhouse sides themselves: a "floating" roof)
    k = dict(facing=0.3, mirror=True)
    for pane in ([(0.76, 1.215), (0.33, 1.695), (-0.13, 1.71), (-0.13, 1.215)],
                 [(-0.22, 1.215), (-0.22, 1.71), (-1.10, 1.715), (-1.10, 1.215)],
                 [(-1.19, 1.215), (-1.19, 1.715), (-2.0, 1.705), (-2.14, 1.215)]):
        glazing(car, gh, FR_SIDE, pane, [0.035] * 4, [[]], None, mirror=True)
    car.ribbon(gh, FR_SIDE, [(0.80, 1.195), (-0.6, 1.195), (-2.2, 1.195)], 0.016, 0.003, 'chrome', **k)
    o = gh.on((0, 0.72, 3.0), Z3); fr = frame(o, gh.nrm(o))
    glazing(car, gh, fr, [(-0.79, -0.37), (0.79, -0.37), (0.665, 0.37), (-0.665, 0.37)], [0.05] * 4, [[]], None, facing=0.6)
    o = gh.on((0, -2.6, 1.48), -Y3); fr = frame(o, gh.nrm(o))
    glazing(car, gh, fr, [(-0.70, -0.25), (0.70, -0.25), (0.635, 0.25), (-0.635, 0.25)], [0.05] * 4, [[]], None, facing=0.6)
    car.decal(gh, fr, rect(-0.22, 0.262, 0.22, 0.285, 0.008), 0.004, 'taildk', facing=0.5)
    wipers(car, tub, gh, (-0.66, -0.03), 0.62, 1.05)
    # ---- front
    gr = [(-0.41, 1.08), (0.41, 1.08), (0.41, 0.885), (-0.41, 0.885)]
    car.decal(tub, FR_FRONT, outline(gr, 0.03), 0.003, 'chrome', facing=0.25)
    car.decal(tub, FR_FRONT, outline(gr, 0.03, 0.016), 0.0055, 'black', facing=0.25)
    for z in (0.935, 0.982, 1.03):
        car.ribbon(tub, FR_FRONT, [(-0.38, z), (0, z), (0.38, z)], 0.022, 0.0085, 'satin', facing=0.25)
    fr = frame(tub.on((0.69, 2.3, 0.985), yaw(22, 4)), yaw(22, 4))
    hl = [(-0.215, -0.09), (0.22, -0.09), (0.22, 0.09), (-0.215, 0.09)]
    car.decal(tub, fr, outline(hl, 0.03), 0.003, 'chrome', mirror=True)
    lens = outline(hl, 0.03, 0.012)
    car.decal(tub, fr, clip(lens, 0, 0.14, False), 0.0055, 'lens', mirror=True)
    car.decal(tub, fr, clip(lens, 0, 0.14, True), 0.0055, 'amber', mirror=True)
    lamp_pair(car, tub, fr, [(-0.115, 0.0), (0.035, 0.0)], 0.062)
    car.decal(tub, FR_FRONT, outline([(-0.52, 0.615), (0.52, 0.615), (0.46, 0.50), (-0.46, 0.50)], 0.03), 0.003, 'black', facing=0.15)
    plate(car, tub, FR_FRONT, 0.665)
    fr = frame(tub.on((0.70, 2.3, 0.60), yaw(18, -4)), yaw(18, -4))
    lamp_pair(car, tub, fr, [(0.0, 0.0)], 0.05, core='lens', off=0.004)
    car.decal(tub, FR_SIDE, rect(2.03, 0.90, 2.16, 0.94, 0.012), 0.0035, 'amber', facing=0.3, mirror=True)
    # ---- rear
    fr = frame(tub.on((0.80, -2.33, 1.0), yaw(155)), yaw(155))
    tl = [(-0.09, -0.165), (0.11, -0.165), (0.11, 0.15), (-0.09, 0.15)]
    car.decal(tub, fr, outline(tl, 0.03), 0.0035, 'tail', mirror=True)
    lamp_pair(car, tub, fr, [(0.01, 0.075)], 0.058, ring='taildk', core='tail', off=0.006)
    lamp_pair(car, tub, fr, [(0.01, -0.07)], 0.05, ring='taildk', core='rlens', off=0.006)
    plate(car, tub, FR_REAR, 0.90)
    car.ribbon(tub, FR_REAR, [(-0.34, 1.09), (0, 1.09), (0.34, 1.09)], 0.03, 0.005, 'chrome', facing=0.3)
    car.decal(tub, FR_REAR, rect(0.52, 0.60, 0.74, 0.63, 0.01), 0.0035, 'taildk', facing=0.2, mirror=True)
    car.lathe(np.array([-0.55, -2.33, 0.40]), [(-0.02, 0.03), (0.07, 0.034), (0.07, 0.043), (-0.02, 0.043)], 12, 'chrome', axis='-y')
    # ---- shut lines
    k = dict(facing=0.25, mirror=True); wl = 0.009; o = 0.0025
    car.ribbon(tub, FR_SIDE, [(0.86, 1.165), (0.86, 0.36)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(-0.17, 1.17), (-0.17, 0.36)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(-1.14, 1.17), (-1.12, 0.97), (-0.96, 0.82), (-0.79, 0.62), (-0.75, 0.36)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(0.86, 0.36), (-0.75, 0.36)], wl, o, 'black', **k)
    car.ribbon(tub, FR_TOP, [(0.88, 0.98), (0.875, 1.7), (0.84, 2.16), (0.78, 2.245), (0.45, 2.275), (0.0, 2.285)], wl, o, 'black', **k)
    car.ribbon(tub, FR_REAR, [(0.0, 0.84), (0.67, 0.84), (0.67, 1.16)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(-1.72, 0.80), (-2.2, 0.80), (-2.33, 0.80)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(1.97, 0.80), (2.2, 0.80)], wl, o, 'black', **k)
    car.ribbon(tub, FR_SIDE, [(1.0, 0.64), (0.0, 0.64), (-0.72, 0.64)], 0.05, 0.004, 'trim', **k)
    car.ribbon(tub, FR_SIDE, rpoly([(-1.80, 0.97), (-1.64, 0.97), (-1.64, 1.11), (-1.80, 1.11)], 0.03, 3, True), 0.008, o, 'black',
               closed=True, facing=0.25)
    # ---- bits
    handle(car, tub, -0.02, 1.10, 'chrome', L=0.19); handle(car, tub, -0.99, 1.10, 'chrome', L=0.19)
    h = tub.on((0.9, 0.78, 1.1), X3)
    mirror_unit(car, np.array([h[0] + 0.03, 0.80, 1.31]), (0.105, 0.06, 0.085), (h[0] - 0.09, 0.83, 1.23))
    # roof rails
    for ya, yb in ((0.20, -0.55), (-0.55, -1.25), (-1.25, -1.95)):
        a = gh.on((0.60, ya, 3), Z3) + Z3 * 0.045; b = gh.on((0.60, yb, 3), Z3) + Z3 * 0.045; d = unit(b - a)
        car.box((a + b) / 2, (0.032, norm(b - a) + 0.004, 0.022), 'satin', R=np.array([X3, d, np.cross(X3, d)]).T, mirror=True)
    for yf in (0.20, -0.55, -1.25, -1.95):
        a = gh.on((0.60, yf, 3), Z3)
        car.box(a + Z3 * 0.02, (0.04, 0.10, 0.045), 'trim', mirror=True)
    # rear wiper
    a = gh.on((-0.02, -2.6, 1.30), -Y3); b = gh.on((0.40, -2.6, 1.285), -Y3)
    a = a + gh.nrm(a) * 0.014; b = b + gh.nrm(b) * 0.014; d = unit(b - a); nn = gh.nrm(a); t = unit(np.cross(nn, d))
    car.box((a + b) / 2, (norm(b - a), 0.018, 0.012), 'rubber', R=np.array([d, t, np.cross(d, t)]).T)


SUV = dict(
    name='suv', paint=(34, 52, 44), yR=-2.40, yF=2.40, step=0.12,
    zt=prof([(-2.40, 0.62), (-2.39, 0.76), (-2.355, 0.80), (-2.34, 1.165), (-1.5, 1.19), (0.98, 1.19), (1.7, 1.17), (2.31, 1.125),
             (2.385, 0.86), (2.40, 0.64)], [0.02, 0.02, 0.035, 0.3, 0.3, 0.3, 0.06, 0.05]),
    zb=prof([(-2.40, 0.52), (-2.37, 0.42), (-2.1, 0.36), (-1.7, 0.31), (1.9, 0.30), (2.25, 0.33), (2.385, 0.42), (2.40, 0.55)],
            [0.02, 0.08, 0.15, 0.12, 0.06, 0.02]),
    crown=spl([(-2.4, 0), (-2.3, 0.015), (-1.0, 0.02), (1.0, 0.025), (1.8, 0.03), (2.28, 0.03), (2.38, 0.01), (2.4, 0)]),
    Xb=spl([(-2.4, 0.942), (-1.2, 0.972), (1.5, 0.972), (2.4, 0.937)]),
    tuck=0.06, tum=0.03, fw=0.55, d1=0.06, d3=0.035, sillmat='trim', sillrows=3, lipw=0.05, lipt=0.009,
    arches=[(1.50, 0.39, 0.445), (-1.25, 0.39, 0.445)], wellx=0.52,
    axles=[1.50, -1.25], track=1.64, R=0.39, tw=0.255, Rr=0.266, discr=0.18, dish=0.06,
    spokes=[i * 72 + d for i in range(5) for d in (-11, 11)], spw=(0.024, 0.021),
    gy=(-2.35, 1.02), gstep=0.12, gextra=[0.42, -2.11],
    gzr=prof([(-2.35, 1.00), (-2.11, 1.80), (-0.6, 1.825), (0.42, 1.79), (1.02, 1.08)], [0.07, 0.5, 0.10]),
    gx=spl([(-2.35, 0.865), (-2.1, 0.905), (-1.5, 0.925), (0.5, 0.925), (1.02, 0.90)]),
    gcrown=spl([(-2.35, 0.03), (-2.0, 0.03), (0.3, 0.04), (1.02, 0.10)]),
    gsink=0.05, gtan=0.30, gfil=0.06,
    gmat=lambda y, k: 'trim' if (k < 5 or y > 0.47 or y < -2.13) else 'paint',
    details=suv_details,
)
SUV['X'] = lambda y: SUV['Xb'](y) * cap((2.40 - y) / 0.30, 3.2) * cap((y + 2.40) / 0.17, 3.4)

CARS = {'sedan': SEDAN, 'suv': SUV}

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    if not args: raise SystemExit('usage: ... --python make_cars.py -- <output folder> [sedan] [suv]')
    out = args[0].rstrip('/'); which = args[1:] or list(CARS)
    for name in which:
        export(build(CARS[name]), out + '/' + name)
