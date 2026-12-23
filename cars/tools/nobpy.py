"""nobpy: run the car scripts (cars/src, game/src) without Blender.

A pure-Python + numpy stand-in for the small part of Blender 3.6's `bpy` and `mathutils` that core.py, kit.py and the car files
use: objects with parents, locations and Euler rotations, meshes made with from_pydata, materials (only their colour and name
matter to the exporters), loop triangles and split normals (angle-weighted vertex normals, flat faces, auto smooth by angle).
Shader node trees, renders, cameras, keyframes and the rest are accepted and ignored. Text (FONT curves) gives an empty mesh.

    python3 cars/tools/nobpy.py cars/src/build.py -- v10 [outfolder]
    python3 cars/tools/nobpy.py cars/src/traffic.py -- taxi

The scripts run unchanged: this file puts fake `bpy` and `mathutils` modules in sys.modules, then runs the script as __main__.
Checked against the shipped Blender exports (see cars/tools/README.md).
"""
import sys, math, types, runpy, os
from array import array
import numpy as np

# ------------------------------------------------------------------ mathutils
class Vector:
    __slots__ = ('_v',)
    def __init__(self, seq=(0.0, 0.0, 0.0)):
        object.__setattr__(self, '_v', array('f', seq))  # single precision, as mathutils
    # components
    def _g(i):
        return property(lambda s: s._v[i], lambda s, a: s._v.__setitem__(i, float(a)))
    x = _g(0); y = _g(1); z = _g(2); w = _g(3)  # noqa
    del _g
    @property
    def xy(self): return Vector(self._v[:2])
    @property
    def xyz(self): return Vector(self._v[:3])
    def __len__(self): return len(self._v)
    def __iter__(self): return iter(self._v)
    def __getitem__(self, i):
        if isinstance(i, slice): return tuple(self._v[i])
        return self._v[i]
    def __setitem__(self, i, a): self._v[i] = float(a)
    def __repr__(self): return 'Vector((%s))' % ', '.join('%.4f' % a for a in self._v)
    def copy(self): return Vector(self._v)
    __copy__ = copy
    def __deepcopy__(self, memo): return Vector(self._v)
    def to_tuple(self, p=None): return tuple(self._v) if p is None else tuple(round(a, p) for a in self._v)
    def to_3d(self): return Vector((list(self._v) + [0.0, 0.0, 0.0])[:3])
    def to_2d(self): return Vector(self._v[:2])
    def resized(self, n): return Vector((list(self._v) + [0.0] * n)[:n])
    # arithmetic
    def __add__(self, o): return Vector([a + b for a, b in zip(self._v, o)])
    __radd__ = __add__
    def __sub__(self, o): return Vector([a - b for a, b in zip(self._v, o)])
    def __rsub__(self, o): return Vector([b - a for a, b in zip(self._v, o)])
    def __mul__(self, o):
        if isinstance(o, (int, float, np.floating, np.integer)):
            o = float(o); return Vector([a * o for a in self._v])
        return Vector([a * b for a, b in zip(self._v, o)])
    __rmul__ = __mul__
    def __truediv__(self, o): o = float(o); return Vector([a / o for a in self._v])
    def __neg__(self): return Vector([-a for a in self._v])
    def __pos__(self): return Vector(self._v)
    def __iadd__(self, o): return self + o
    def __isub__(self, o): return self - o
    def __imul__(self, o): return self * o
    def __matmul__(self, o):
        if isinstance(o, Matrix): return o.transposed() @ self
        return sum(a * b for a, b in zip(self._v, o))
    def __eq__(self, o):
        try: return len(o) == len(self._v) and all(a == b for a, b in zip(self._v, o))
        except TypeError: return False
    def __ne__(self, o): return not self.__eq__(o)
    __hash__ = None
    def dot(self, o): return sum(a * b for a, b in zip(self._v, o))
    def cross(self, o):
        a = self._v; b = list(o)
        if len(a) == 2: return a[0] * b[1] - a[1] * b[0]
        return Vector((a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]))
    @property
    def length(self): return math.sqrt(sum(a * a for a in self._v))
    @property
    def length_squared(self): return sum(a * a for a in self._v)
    def normalized(self):
        l = self.length
        return Vector([a / l for a in self._v]) if l > 0 else Vector([0.0] * len(self._v))
    def normalize(self):
        l = self.length
        if l > 0: self._v[:] = array('f', [a / l for a in self._v])
    def lerp(self, o, t): return Vector([a + (b - a) * t for a, b in zip(self._v, o)])
    def angle(self, o, fallback=None):
        la, lb = self.length, Vector(o).length
        if la == 0 or lb == 0: return fallback
        return math.acos(max(-1, min(1, self.dot(o) / (la * lb))))
    def orthogonal(self):
        x, y, z = self._v
        return Vector((-y, x, 0)) if abs(z) < abs(x) + abs(y) else Vector((0, -z, y))
    def to_track_quat(self, track='Z', up='Y'): return Quaternion()
    def freeze(self): return self


class Matrix:
    def __init__(self, rows=None):
        if rows is None: rows = [[1.0, 0, 0, 0], [0, 1.0, 0, 0], [0, 0, 1.0, 0], [0, 0, 0, 1.0]]
        self.rows = [[float(a) for a in r] for r in rows]
    def __len__(self): return len(self.rows)
    def __getitem__(self, i):
        if isinstance(i, slice): return [Vector(r) for r in self.rows[i]]
        return _Row(self.rows[i])
    def __iter__(self): return (Vector(r) for r in self.rows)
    def __repr__(self): return 'Matrix(%r)' % self.rows
    def copy(self): return Matrix(self.rows)
    @staticmethod
    def Identity(n): return Matrix([[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)])
    @staticmethod
    def Translation(v):
        v = list(v); m = Matrix.Identity(4)
        for i in range(3): m.rows[i][3] = v[i]
        return m
    @staticmethod
    def Scale(f, n, axis=None):
        m = Matrix.Identity(n)
        for i in range(min(n, 3)): m.rows[i][i] = f
        return m
    @staticmethod
    def Rotation(angle, n, axis):
        c, s = math.cos(angle), math.sin(angle)
        if isinstance(axis, str):
            r = {'X': [[1, 0, 0], [0, c, -s], [0, s, c]], 'Y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'Z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis]
        else:
            x, y, z = Vector(axis).normalized(); t = 1 - c
            r = [[t*x*x + c, t*x*y - s*z, t*x*z + s*y], [t*x*y + s*z, t*y*y + c, t*y*z - s*x], [t*x*z - s*y, t*y*z + s*x, t*z*z + c]]
        m = Matrix(r)
        return m.to_4x4() if n == 4 else m
    def transposed(self): return Matrix([list(c) for c in zip(*self.rows)])
    def to_4x4(self):
        m = Matrix.Identity(4)
        for i in range(min(3, len(self.rows))):
            for j in range(min(3, len(self.rows[i]))): m.rows[i][j] = self.rows[i][j]
        if len(self.rows) == 4: return Matrix(self.rows)
        return m
    def to_3x3(self): return Matrix([r[:3] for r in self.rows[:3]])
    @property
    def translation(self): return Vector([self.rows[i][3] for i in range(3)])
    @translation.setter
    def translation(self, v):
        for i, a in enumerate(list(v)[:3]): self.rows[i][3] = float(a)
    def __matmul__(self, o):
        if isinstance(o, Matrix):
            b = o.rows
            return Matrix([[sum(r[k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for r in self.rows])
        v = list(o); n = len(self.rows)
        if n == 4 and len(v) == 3:
            p = [sum(r[k] * v[k] for k in range(3)) + r[3] for r in self.rows]
            return Vector(p[:3]) if p[3] in (0, 1) else Vector([a / p[3] for a in p[:3]])
        return Vector([sum(r[k] * v[k] for k in range(len(v))) for r in self.rows])
    def inverted(self): return Matrix(np.linalg.inv(np.array(self.rows)).tolist())
    def to_euler(self, order='XYZ'):
        m = self.rows
        cy = math.hypot(m[0][0], m[1][0])
        if cy > 1e-6: return Euler((math.atan2(m[2][1], m[2][2]), math.atan2(-m[2][0], cy), math.atan2(m[1][0], m[0][0])))
        return Euler((math.atan2(-m[1][2], m[1][1]), math.atan2(-m[2][0], cy), 0))


class _Row(Vector):
    """a row of a matrix that writes back"""
    __slots__ = ()
    def __init__(self, row): object.__setattr__(self, '_v', row)
    def __setitem__(self, i, a): self._v[i] = float(a)


class Euler:
    def __init__(self, a=(0.0, 0.0, 0.0), order='XYZ'):
        self._a = [float(v) for v in a]; self.order = order
    x = property(lambda s: s._a[0], lambda s, v: s._a.__setitem__(0, float(v)))
    y = property(lambda s: s._a[1], lambda s, v: s._a.__setitem__(1, float(v)))
    z = property(lambda s: s._a[2], lambda s, v: s._a.__setitem__(2, float(v)))
    def __iter__(self): return iter(self._a)
    def __len__(self): return 3
    def __getitem__(self, i): return self._a[i]
    def __setitem__(self, i, v): self._a[i] = float(v)
    def copy(self): return Euler(self._a, self.order)
    def to_matrix(self):
        x, y, z = self._a
        rx = Matrix.Rotation(x, 3, 'X'); ry = Matrix.Rotation(y, 3, 'Y'); rz = Matrix.Rotation(z, 3, 'Z')
        return rz @ ry @ rx


class Quaternion:
    def __init__(self, a=(1.0, 0.0, 0.0, 0.0), angle=None):
        if angle is not None:
            ax = Vector(a).normalized(); s = math.sin(angle / 2)
            a = (math.cos(angle / 2), ax.x * s, ax.y * s, ax.z * s)
        self.w, self.x, self.y, self.z = [float(v) for v in a]
    def to_matrix(self):
        w, x, y, z = self.w, self.x, self.y, self.z
        return Matrix([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    def to_euler(self, order='XYZ'): return self.to_matrix().to_euler()
    def __matmul__(self, o):
        if isinstance(o, Quaternion):
            a, b = self, o
            return Quaternion((a.w*b.w - a.x*b.x - a.y*b.y - a.z*b.z, a.w*b.x + a.x*b.w + a.y*b.z - a.z*b.y,
                               a.w*b.y - a.x*b.z + a.y*b.w + a.z*b.x, a.w*b.z + a.x*b.y - a.y*b.x + a.z*b.w))
        return self.to_matrix() @ o


# ------------------------------------------------------------------ anything we do not model
class Dummy:
    """accepts any attribute, call, index or assignment"""
    def __init__(self, *a, **k): object.__setattr__(self, '_d', {})
    def __getattr__(self, k):
        if k.startswith('__'): raise AttributeError(k)
        d = self._d
        if k not in d: d[k] = Dummy()
        return d[k]
    def __setattr__(self, k, v): self._d[k] = v
    def __call__(self, *a, **k): return Dummy()
    def __getitem__(self, k): return Dummy()
    def __setitem__(self, k, v): pass
    def __iter__(self): return iter(())
    def __len__(self): return 0
    def __bool__(self): return True


class NodeSocket(Dummy): pass


class _Nodes(list):
    def new(self, kind):
        n = Dummy(); n.type = kind.replace('ShaderNode', '').upper(); self.append(n); return n
    def remove(self, n):
        if n in self: list.remove(self, n)


class _NodeTree:
    def __init__(self): self.nodes = _Nodes(); self.links = Dummy()


# ------------------------------------------------------------------ meshes
def _blender_names(store, name):
    """Blender's unique names: name, name.001, name.002 ... (63 bytes at most)"""
    name = name.encode('utf8')[:63].decode('utf8', 'ignore')
    if name not in store: return name
    base = name; i = 1
    if len(base) > 4 and base[-4] == '.' and base[-3:].isdigit(): base = base[:-4]
    while True:
        n = '%s.%03d' % (base, i)
        if n not in store: return n
        i += 1


class Material:
    def __init__(self, name):
        self.name = name; self._dc = (0.8, 0.8, 0.8, 1); self.use_nodes = False; self.node_tree = _NodeTree()
        self.blend_method = 'OPAQUE'
    diffuse_color = property(lambda s: s._dc, lambda s, v: setattr(s, '_dc', tuple(float(np.float32(a)) for a in v)))
    def __hash__(self): return id(self)
    def __eq__(self, o): return self is o
    def __repr__(self): return 'Material(%r)' % self.name


class _Seq(list):
    def foreach_set(self, attr, vals): pass
    def foreach_get(self, attr, out): pass


class _Polys:
    def __init__(self, me): self.me = me
    def __len__(self): return len(self.me._faces)
    def foreach_set(self, attr, vals):
        if attr == 'material_index': self.me._mi = list(vals)
        elif attr == 'use_smooth': self.me._smooth = [bool(v) for v in vals]
    def __iter__(self):
        me = self.me
        for i, f in enumerate(me._faces): yield types.SimpleNamespace(vertices=list(f), index=i, material_index=me._mi[i], use_smooth=me._smooth[i])


class _UVLayer:
    def __init__(self): self.data = _UVData(); self.name = 'UVMap'


class _UVData:
    def __init__(self): self.uv = None
    def foreach_set(self, attr, vals): self.uv = np.asarray(vals, float).reshape(-1, 2)
    def __getitem__(self, k): return types.SimpleNamespace(uv=tuple(self.uv[k]) if self.uv is not None else (0.0, 0.0))


class _UVLayers(list):
    def new(self, name='UVMap'):
        l = _UVLayer(); self.append(l); return l
    @property
    def active(self): return self[0] if self else None


class _Mats(list):
    def append(self, m): list.append(self, m)


class _V:
    __slots__ = ('co', 'index')
    def __init__(self, co, i): self.co = co; self.index = i


class _Loop:
    __slots__ = ('normal', 'vertex_index')
    def __init__(self, n, v): self.normal = n; self.vertex_index = v


class _Tri:
    __slots__ = ('loops', 'vertices', 'material_index', 'polygon_index', 'split_normals')
    def __init__(self, loops, verts, mi, pi, sn): self.loops = loops; self.vertices = verts; self.material_index = mi; self.polygon_index = pi; self.split_normals = sn


def _earclip(P):
    """triangulate a simple polygon given as 2D points (counter-clockwise or not); returns index triples"""
    n = len(P); idx = list(range(n)); out = []
    area = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n))
    sgn = 1 if area >= 0 else -1
    def cross(a, b, c): return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * sgn
    guard = 0
    while len(idx) > 3 and guard < 10 * n * n:
        guard += 1; m = len(idx); found = False
        for k in range(m):
            i0, i1, i2 = idx[(k - 1) % m], idx[k], idx[(k + 1) % m]
            a, b, c = P[i0], P[i1], P[i2]
            if cross(a, b, c) <= 1e-18: continue
            ok = True
            for j in idx:
                if j in (i0, i1, i2): continue
                p = P[j]
                if cross(a, b, p) >= 0 and cross(b, c, p) >= 0 and cross(c, a, p) >= 0: ok = False; break
            if ok:
                out.append((i0, i1, i2)); idx.pop(k); found = True; break
        if not found:  # degenerate: cut the first corner
            out.append((idx[-1], idx[0], idx[1])); idx.pop(0)
    if len(idx) == 3: out.append(tuple(idx))
    return out


def _cross_fma(a, b):
    """single-precision cross product as Blender's compiled code does it: a*b - c*d with the first product fused (fma)"""
    a = np.asarray(a, np.float32); b = np.asarray(b, np.float32); A = a.astype(np.float64); B = b.astype(np.float64)
    def t(i, j):
        rd = (a[:, j] * b[:, i]).astype(np.float32).astype(np.float64)
        return (A[:, i] * B[:, j] - rd).astype(np.float32)
    return np.stack([t(1, 2), t(2, 0), t(0, 1)], 1)


def _norm32(n):
    """normalise as Blender does, in single precision: times the reciprocal of the length"""
    n = np.asarray(n, np.float32); d = (n * n).sum(1, dtype=np.float32)
    inv = np.where(d > np.float32(1e-35), np.float32(1) / np.sqrt(np.maximum(d, np.float32(1e-35))), np.float32(0)).astype(np.float32)
    return (n * inv[:, None]).astype(np.float32)


class Mesh:
    def __init__(self, name):
        self.name = name; self.materials = _Mats(); self.uv_layers = _UVLayers(); self.use_auto_smooth = False; self.auto_smooth_angle = math.radians(30)
        self._v = np.zeros((0, 3), np.float32); self._faces = []; self._mi = []; self._smooth = []; self.loop_triangles = []; self.loops = []; self._custom = None
        self.polygons = _Polys(self)
    def from_pydata(self, verts, edges, faces):
        self._vc = None; self._done = None
        self._v = np.array([tuple(v) for v in verts], np.float32).reshape(-1, 3); self._faces = [list(f) for f in faces]
        self._mi = [0] * len(faces); self._smooth = [False] * len(faces)
    def update(self, *a, **k): pass
    def validate(self, *a, **k): return False
    @property
    def vertices(self):
        c = getattr(self, '_vc', None)
        if c is None or len(c) != len(self._v): c = self._vc = [_V(tuple(q), i) for i, q in enumerate(self._v.tolist())]
        return c
    def normals_split_custom_set_from_vertices(self, normals): self._custom = np.asarray(normals, float)
    def calc_normals_split(self): self._compute()
    def calc_loop_triangles(self): self._compute()
    def _compute(self):
        if getattr(self, '_done', None) is not None and self._done == (len(self._v), len(self._faces), self.use_auto_smooth, self.auto_smooth_angle): return
        self._done = (len(self._v), len(self._faces), self.use_auto_smooth, self.auto_smooth_angle)
        P = self._v.astype(np.float64); F = self._faces; nf = len(F)
        if nf == 0: self.loops = []; self.loop_triangles = []; return
        size = np.array([len(f) for f in F]); start = np.concatenate([[0], np.cumsum(size)[:-1]])
        cv = np.fromiter((v for f in F for v in f), int, int(size.sum())); cf = np.repeat(np.arange(nf), size)
        local = np.arange(len(cv)) - start[cf]
        nxt = start[cf] + (local + 1) % size[cf]; prv = start[cf] + (local - 1) % size[cf]
        # face normals as Blender: triangles cross(v0-v1, v1-v2), quads cross of the diagonals, n-gons Newell; single precision
        P32 = self._v
        fn = np.zeros((nf, 3), np.float32)
        for k in (3, 4):
            sel = np.flatnonzero(size == k)
            if not len(sel): continue
            idx = cv[start[sel][:, None] + np.arange(k)]; q = P32[idx]
            if k == 3: d1, d2 = q[:, 0] - q[:, 1], q[:, 1] - q[:, 2]
            else: d1, d2 = q[:, 0] - q[:, 2], q[:, 1] - q[:, 3]
            fn[sel] = _cross_fma(d1, d2)
        ng = np.flatnonzero(size > 4)
        if len(ng):
            a = P32[cv]; b = P32[cv[nxt]]; nw = np.zeros((nf, 3), np.float32)
            m = np.isin(cf, ng); np.add.at(nw, cf[m], np.cross(a[m], b[m]).astype(np.float32)); fn[ng] = nw[ng]
        fn = _norm32(fn).astype(np.float64)
        if len(ng):
            z = ng[~fn[ng].any(1)]; fn[z] = (0, 0, 1)
        # corner angles (as Blender: between the two edges at the corner)
        e1 = P[cv] - P[cv[prv]]; e2 = P[cv[nxt]] - P[cv]
        def nz(e):
            l = np.linalg.norm(e, axis=1); return np.where(l[:, None] > 1e-35, e / np.maximum(l, 1e-300)[:, None], 0)
        ang = np.arccos(np.clip(-(nz(e1) * nz(e2)).sum(1), -1, 1))
        smooth = np.array(self._smooth, bool)
        nv = len(P)
        if self._custom is not None:
            ln_ = self._custom[cv]
        elif not self.use_auto_smooth:
            vn = np.zeros((nv, 3)); np.add.at(vn, cv, fn[cf] * ang[:, None])
            l = np.linalg.norm(vn, axis=1); bad = l <= 1e-35
            vn = vn / np.maximum(l, 1e-300)[:, None]
            if bad.any():
                c = P[bad]; lc = np.linalg.norm(c, axis=1); vn[bad] = np.where(lc[:, None] > 0, c / np.maximum(lc, 1e-300)[:, None], 0)
            ln_ = np.where(smooth[cf][:, None], vn[cv], fn[cf])
        else:
            ln_ = self._split(P, cv, cf, nxt, prv, fn, ang, smooth)
        self._ln = _norm32(ln_)
        nl = self._ln.tolist(); cvl = cv.tolist()
        self.loops = [_Loop(tuple(n), v) for n, v in zip(nl, cvl)]
        tris = []; mi = self._mi; st = start.tolist(); sz = size.tolist()
        for fi in range(nf):
            s0, k = st[fi], sz[fi]
            if k == 3: tt = [(0, 1, 2)]
            elif k == 4: tt = [(0, 1, 2), (0, 2, 3)]
            elif k < 3: continue
            else:
                n = fn[fi]
                if not n.any(): n = np.array([0, 0, 1.0])
                ax = int(np.argmax(np.abs(n))); u = [(ax + 1) % 3, (ax + 2) % 3]
                pts = P[cv[s0:s0 + k]][:, u]
                if n[ax] < 0: pts = pts[:, ::-1]
                tt = _earclip(pts.tolist())
            for t in tt:
                lo = [s0 + j for j in t]
                tris.append(_Tri(lo, [cvl[j] for j in lo], mi[fi], fi, [nl[j] for j in lo]))
        self.loop_triangles = tris

    def _split(self, P, cv, cf, nxt, prv, fn, ang, smooth):
        """auto smooth: edges sharp past the angle, at flat faces, non-manifold or with faces wound against each other;
        each smooth fan round a vertex gets the angle-weighted mean of its faces' normals"""
        cosmax = math.cos(self.auto_smooth_angle)
        nc = len(cv); va = cv; vb = cv[nxt]
        key = np.minimum(va, vb) * (len(P) + 1) + np.maximum(va, vb)
        order = np.argsort(key, kind='stable'); ks = key[order]
        parent = list(range(nc))
        def find(i):
            while parent[i] != i:
                parent[i] = parent[parent[i]]; i = parent[i]
            return i
        # group corners (edge starting at corner c goes c -> nxt[c])
        bounds = np.flatnonzero(np.diff(ks)) + 1; groups = np.split(order, bounds)
        nxtl = nxt.tolist(); cfl = cf.tolist(); val = va.tolist(); sm = smooth.tolist()
        for g in groups:
            if len(g) != 2: continue
            c1, c2 = int(g[0]), int(g[1]); f1, f2 = cfl[c1], cfl[c2]
            if not (sm[f1] and sm[f2]): continue
            if val[c1] == val[c2]: continue  # same direction: wound against each other
            if float(fn[f1] @ fn[f2]) < cosmax: continue
            # c1 runs a->b, c2 runs b->a: join the corners at a and at b
            for x, y in ((c1, nxtl[c2]), (nxtl[c1], c2)):
                rx, ry = find(x), find(y)
                if rx != ry: parent[rx] = ry
        root = np.array([find(i) for i in range(nc)])
        acc = np.zeros((nc, 3)); np.add.at(acc, root, fn[cf] * ang[:, None])
        out = acc[root]; l = np.linalg.norm(out, axis=1)
        out = np.where(l[:, None] > 1e-35, out / np.maximum(l, 1e-300)[:, None], fn[cf])
        return np.where(smooth[cf][:, None], out, fn[cf])


class Curve:
    def __init__(self, name, kind):
        self.name = name; self.type = kind; self.materials = _Mats(); self.body = ''; self.size = 1; self.font = None
    def __setattr__(self, k, v): object.__setattr__(self, k, v)
    def __getattr__(self, k):
        if k.startswith('__'): raise AttributeError(k)
        return Dummy()


class Object:
    def __init__(self, name, data):
        self.name = name; self.data = data; self.parent = None; self._loc = Vector((0, 0, 0)); self._rot = Euler(); self._scale = Vector((1, 1, 1))
        self.type = 'EMPTY' if data is None else 'MESH' if isinstance(data, Mesh) else 'FONT' if isinstance(data, Curve) else 'CAMERA' if isinstance(data, _Camera) else 'OTHER'
        self.empty_display_type = 'PLAIN_AXES'; self.empty_display_size = 1; self.animation_data = None; self.users_collection = [Collection('x')]
        self.hide_render = False; self.hide_viewport = False
    location = property(lambda s: s._loc, lambda s, v: setattr(s, '_loc', Vector(v)))
    rotation_euler = property(lambda s: s._rot, lambda s, v: setattr(s, '_rot', Euler(v)))
    scale = property(lambda s: s._scale, lambda s, v: setattr(s, '_scale', Vector(v)))
    @property
    def matrix_basis(self):
        r = self._rot.to_matrix(); sx, sy, sz = self._scale
        m = Matrix([[r.rows[i][0] * sx, r.rows[i][1] * sy, r.rows[i][2] * sz, self._loc[i]] for i in range(3)] + [[0, 0, 0, 1]])
        return m
    @matrix_basis.setter
    def matrix_basis(self, m):
        m = Matrix(m.rows if isinstance(m, Matrix) else m); self._loc = m.translation
        sx, sy, sz = [math.sqrt(sum(m.rows[i][j] ** 2 for i in range(3))) for j in range(3)]; self._scale = Vector((sx, sy, sz))
        self._rot = Matrix([[m.rows[i][j] / (sx, sy, sz)[j] for j in range(3)] for i in range(3)]).to_euler()
    @property
    def matrix_world(self):
        m = self.matrix_basis
        return self.parent.matrix_world @ m if self.parent else m
    def keyframe_insert(self, *a, **k): return True
    def evaluated_get(self, dep): return self
    def __hash__(self): return id(self)
    def __eq__(self, o): return self is o
    def __repr__(self): return 'Object(%r)' % self.name


class _Camera(Dummy): pass


class Collection:
    def __init__(self, name):
        self.name = name; self.objects = _ObjLink(); self.children = _ObjLink()


class _ObjLink(list):
    def link(self, o):
        if o not in self: self.append(o)
    def unlink(self, o):
        if o in self: self.remove(o)


class _Store(dict):
    def __init__(self, make): super().__init__(); self._make = make
    def new(self, name, *a, **k):
        n = _blender_names(self, name); o = self._make(n, *a, **k); self[n] = o; return o
    def remove(self, o, do_unlink=True):
        for k, v in list(self.items()):
            if v is o: del self[k]
        if isinstance(o, Object):
            for c in _ALL_COLLECTIONS: c.objects.unlink(o)
    def load(self, *a, **k): return Dummy()
    def __iter__(self): return iter(list(self.values()))
    def new_from_object(self, ob, *a, **k): return Mesh('text')


_ALL_COLLECTIONS = []


def _make_bpy():
    bpy = types.ModuleType('bpy')
    data = types.SimpleNamespace()

    def newcol(name):
        c = Collection(name); _ALL_COLLECTIONS.append(c); return c
    data.objects = _Store(lambda n, d: Object(n, d))
    data.meshes = _Store(lambda n: Mesh(n))
    data.materials = _Store(lambda n: Material(n))
    data.collections = _Store(newcol)
    data.curves = _Store(lambda n, kind='CURVE': Curve(n, kind))
    data.cameras = _Store(lambda n: _Camera())
    data.lights = _Store(lambda n, type='POINT': Dummy())
    data.worlds = _Store(lambda n: Dummy())
    data.images = _Store(lambda n, *a, **k: Dummy()); data.fonts = _Store(lambda n: Dummy()); data.textures = _Store(lambda n, *a: Dummy())
    data.actions = _Store(lambda n: Dummy())
    bpy.data = data
    scene = Dummy(); master = newcol('Scene Collection')

    class _SceneObjects:
        def __iter__(self):
            seen = []
            for c in _ALL_COLLECTIONS:
                for o in c.objects:
                    if o not in seen: seen.append(o)
            return iter(seen)
    scene.collection = master; scene.objects = _SceneObjects(); scene.frame_set = lambda *a, **k: None
    ctx = Dummy(); ctx.scene = scene; ctx.evaluated_depsgraph_get = lambda: Dummy(); ctx.view_layer = Dummy()
    bpy.context = ctx; bpy.ops = Dummy()
    bpy.types = types.SimpleNamespace(NodeSocket=NodeSocket, Object=Object, Mesh=Mesh, Material=Material)
    return bpy


def install():
    mu = types.ModuleType('mathutils'); mu.Vector = Vector; mu.Matrix = Matrix; mu.Euler = Euler; mu.Quaternion = Quaternion
    sys.modules['mathutils'] = mu; sys.modules['bpy'] = _make_bpy(); sys.modules['bmesh'] = Dummy()


if __name__ == '__main__':
    install()
    script = os.path.abspath(sys.argv[1]); sys.argv = [script] + sys.argv[2:]
    sys.path.insert(0, os.path.dirname(script)); sys.dont_write_bytecode = True
    runpy.run_path(script, run_name='__main__')
