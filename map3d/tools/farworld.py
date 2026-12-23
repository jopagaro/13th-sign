"""The far world: one land, sea and set of landmarks that every road page draws beyond its own near scenery.

    python3 -B map3d/tools/farworld.py        (from the repo root; ~40 s)   -> routes/shared/farworld-data.js

It runs map3d/build.py's land (heights, cover, the city's boxes, the places) without writing the map page, and packs:
  * the land: heights on a 50 m grid over the map's domain (campus metres, x east, y north, sea level 0), with the land lowered
    20.7 m towards the sea so that Keep Up's own sea, city and school agree with it (Keep Up z + 247.3 = far-world z);
  * an outer ring to +-40 km on a 500 m grid: the map's edge carried on outward (the Pacific west, the hills north and east, the
    peninsula south), with distant ranges;
  * cover on a 100 m grid: redwood, oak and cypress, vines and fields, town;
  * the city's buildings (the tallest few thousand of map3d's boxes);
  * the landmarks at their true places: Ascension Bridge (from Keep Up's own trace), the observatory, the lighthouse, the Solarium,
    the cranes, the school, the sea stacks, the highway lamps;
  * each road page's frame: page (x, y, z) -> campus = (a x + b y + tx, c x + d y + ty, z + dz), fitted from the traced roads
    (map3d/data/*.json, city.json) and, for the pages map3d draws to plan, from the plan roads.
routes/shared/farworld.js draws it."""
import os, sys, json, math, base64, io, contextlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); M3 = os.path.dirname(HERE); ROOT = os.path.dirname(M3)
OUT = os.path.join(ROOT, 'routes', 'shared', 'farworld-data.js')
KUZ_TRUE = 247.3          # Keep Up's start above its own sea (seaZ = cityZ - 4.2 = -247.3)
SHIFT = 268.0 - KUZ_TRUE  # map3d puts Keep Up 20.7 m higher

# ---------------------------------------------------------------- run map3d's land, quietly
G = {'__name__': 'map3d_build', '__file__': os.path.join(M3, 'build.py')}
src = open(os.path.join(M3, 'build.py'), encoding='utf8').read()
src = src[:src.index('# ------------------------------------------------------------------ pictures from the game')]
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src, os.path.join(M3, 'build.py'), 'exec'), G)
np_ = np
H = G['H']; X0, Y0, R = G['X0'], G['Y0'], G['R']; NX, NY = G['NX'], G['NY']
COV, COV2 = G['COV'], G['COV2']; coastcy = G['coastcy']
def fw_h(h):
    """map3d height -> far-world height: land lowered towards the sea by SHIFT (all of it above 25 m)"""
    return np.where(h > 0, h - SHIFT * np.clip(h / 25.0, 0, 1), h)

# ---------------------------------------------------------------- the fine land: 50 m
STEP = 2                                        # map cells (25 m) per far-world cell
Hf = fw_h(H[::STEP, ::STEP]); FY, FX = Hf.shape; FR = R * STEP * 1000; FX0, FY0 = X0 * 1000, Y0 * 1000
def enc16(a, lo=-200.0, q=20.0): return np.clip(np.round((a - lo) * q), 0, 65535).astype('<u2')
def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

# ---------------------------------------------------------------- the outer ring: 500 m to +-40 km
OR = 500.0; OX0 = OY0 = -40000.0; ON = 161
ox = OX0 + np.arange(ON) * OR; OXg, OYg = np.meshgrid(ox, ox)
def sample_fine(xm, ym):
    fx = np.clip((xm - FX0) / FR, 0, FX - 1.001); fy = np.clip((ym - FY0) / FR, 0, FY - 1.001)
    i = fx.astype(int); j = fy.astype(int); u = fx - i; v = fy - j
    return Hf[j, i] * (1 - u) * (1 - v) + Hf[j, i + 1] * u * (1 - v) + Hf[j + 1, i] * (1 - u) * v + Hf[j + 1, i + 1] * u * v
r = np.random.default_rng(7)
def noise(x, y, f, seed):
    """smooth value noise (bicubic-resized random) on the outer grid"""
    from PIL import Image
    rr = np.random.default_rng(seed); n = int(80000 * f / 1000) + 3
    A = Image.fromarray(rr.random((n, n)).astype(np.float32), 'F').resize((ON, ON), Image.BICUBIC)
    return np.asarray(A) * 2 - 1
edge = sample_fine(OXg, OYg)                                  # the map's edge carried outward
xin = (OXg >= FX0) & (OXg <= FX0 + (FX - 1) * FR); yin = (OYg >= FY0) & (OYg <= FY0 + (FY - 1) * FR)
out = ~(xin & yin)
dx = np.maximum(np.maximum(FX0 - OXg, OXg - (FX0 + (FX - 1) * FR)), 0); dy = np.maximum(np.maximum(FY0 - OYg, OYg - (FY0 + (FY - 1) * FR)), 0)
dout = np.hypot(dx, dy)                                       # metres beyond the map
landish = edge > 0
n1 = noise(OXg, OYg, 6, 3); n2 = noise(OXg, OYg, 20, 5)
ranges = (180 + 260 * np.clip(dout / 9000, 0, 1) + 160 * n1 + 60 * n2) * np.clip(dout / 2500, 0, 1)
Hout = np.where(landish, np.maximum(edge, 8) + np.maximum(ranges, 0), np.minimum(edge, -6) - 30 * np.clip(dout / 3000, 0, 1))
# the Pacific: everything west of the coast's line stays sea; the peninsula south and the hills north and east stay land
Hout = np.where(OXg < -9000 + 1500 * np.clip((OYg - 8000) / 30000, 0, 1) * (OYg > 8000), np.minimum(Hout, -40), Hout)
Ho = np.where(out, Hout, sample_fine(OXg, OYg))

# ---------------------------------------------------------------- cover: 100 m
CS = 4
def pool(a):
    a = a[:(a.shape[0] // CS) * CS, :(a.shape[1] // CS) * CS]
    return a.reshape(a.shape[0] // CS, CS, a.shape[1] // CS, CS).mean((1, 3))
red = pool(COV[..., 0]); oak = pool(np.clip(COV[..., 1] + coastcy * .8 + COV2[..., 1], 0, 1)); vine = pool(np.clip(COV[..., 2] + .6 * COV2[..., 2], 0, 1)); town = pool(COV[..., 3])
CY, CX = red.shape; CR_ = R * CS * 1000
cov = np.clip(np.round(np.stack([red, oak, vine, town], -1) * 255), 0, 255).astype(np.uint8)

# ---------------------------------------------------------------- buildings: the city's boxes (x, y, w, d, h, rot, style, roof), metres
B = np.array(G['B'], float)
big = B[:, 4] >= 28
rest = np.where(~big)[0]; keep = np.r_[np.where(big)[0], r.choice(rest, size=min(len(rest), 5200 - int(big.sum())), replace=False)] if (~big).any() else np.where(big)[0]
B = B[keep]
bb = np.zeros(len(B), dtype=[('x', '<i2'), ('y', '<i2'), ('w', 'u1'), ('d', 'u1'), ('h', 'u1'), ('r', 'u1')])
bb['x'] = np.round(B[:, 0] / 2); bb['y'] = np.round(B[:, 1] / 2)
bb['w'] = np.clip(np.round(B[:, 2]), 1, 255); bb['d'] = np.clip(np.round(B[:, 3]), 1, 255); bb['h'] = np.clip(np.round(B[:, 4]), 1, 255)
bb['r'] = np.round((B[:, 5] % math.pi) / math.pi * 255).astype(int) % 256 + 0 * B[:, 6]
bz = fw_h(np.array([float(G['zof'](np.array([[x / 1000, y / 1000]]))[0]) for x, y in B[:, :2]]))
bzq = np.clip(np.round(bz * 4), -32768, 32767).astype('<i2')

# ---------------------------------------------------------------- landmarks
W = G['W']
ku = json.load(open(os.path.join(M3, 'data', 'keep-up.json')))
KP = {round(q[0]): q[1:] for q in ku['pts']}
def kuc(s, x=0.0):
    """Keep Up's road at metre s (x metres to the right) in far-world metres"""
    k = min(KP, key=lambda t: abs(t - s)); a = KP[k]; b = KP[min(KP, key=lambda t: abs(t - s - 10))]
    h = math.atan2(b[0] - a[0], b[1] - a[1]); px, py = a[0] + math.cos(h) * x, a[1] - math.sin(h) * x
    return [-1 - px, -65 - py, a[2] + KUZ_TRUE]
bridge = {'deck': [kuc(s) for s in range(4880, 6171, 30)], 'tw': [kuc(5150), kuc(5900)], 'z0': kuc(5150)[2], 'top': 132.6, 'cab': 11.3}
def zat(p): return float(fw_h(G['zof'](np.array([p[:2]]))[0]))
pl = lambda p: [round(float(p[0]) * 1000, 1), round(float(p[1]) * 1000, 1)]
TOP = G['TOP']; LIGHT = G['LIGHT']; SOL = G['SOL']
lm = {'dome': pl(TOP) + [zat(TOP)], 'light': pl(LIGHT) + [max(zat(LIGHT), 18.0)], 'sol': pl(SOL) + [zat(SOL)], 'school': [20.0, 0.0, 247.3],
      'gas': pl(G['kuat'](545)) + [zat(G['kuat'](545))],
      'cranes': [[c[0], c[1]] for c in G['CJ']['cranes']], 'stacks': [[round(s_[0] * 1000 if abs(s_[0]) < 50 else s_[0], 1), round(s_[1] * 1000 if abs(s_[1]) < 50 else s_[1], 1)] + [round(float(v), 1) for v in s_[2:4]] for s_ in G['STACKS']][:160],
      'cove': pl(G['COVE']), 'garage': pl(G['GARAGE']), 'ely': pl(G['ELY'])}
# lamps along the highways and the city's main roads, every 60 m, in the far-world frame (z on the land)
lamps = []
def lampline(P, step=.06, dz=9.0, onland=True):
    P = G['resample'](np.asarray(P, float)[:, :2], step)
    for q in P:
        z = zat(q)
        if onland and z < 1.5: continue
        lamps.append([round(q[0] * 1000), round(q[1] * 1000), round(z + dz)])
lampline(G['KUCITY']); lampline(G['HLp']); lampline(G['SCO']); lampline(G['WAY_HILL']); lampline(G['WAY_HARB_SPLIT'])
for name in ('PRESIDIO', 'TOELY', 'SHORE_E'):
    if name in G['PLAN']: lampline(G['PLAN'][name], .09)
for P in (G['GEMI'],): lampline(P, .05)
lamps = np.array(lamps, dtype='<i2') if lamps else np.zeros((0, 3), '<i2')

# ---------------------------------------------------------------- the pages' frames: page -> campus (far world)
D = {}
def load(p):
    if p not in D: D[p] = json.load(open(os.path.join(M3, 'data', p + '.json')))
    return D[p]
def fit(P, Q, w=None):
    """rigid (rotation + translation) least squares, page points P -> campus points Q"""
    P = np.asarray(P, float); Q = np.asarray(Q, float); w = np.ones(len(P)) if w is None else np.asarray(w, float)
    pc = (P * w[:, None]).sum(0) / w.sum(); qc = (Q * w[:, None]).sum(0) / w.sum()
    Hm = ((P - pc) * w[:, None]).T @ (Q - qc); U, S_, Vt = np.linalg.svd(Hm); Rm = Vt.T @ U.T
    if np.linalg.det(Rm) < 0: Vt[-1] *= -1; Rm = Vt.T @ U.T
    t = qc - Rm @ pc; err = np.sqrt((((P @ Rm.T + t) - Q) ** 2).sum(1).mean())
    return [float(Rm[0, 0]), float(Rm[0, 1]), float(Rm[1, 0]), float(Rm[1, 1]), float(t[0]), float(t[1])], err
def pagept(p, s):
    P = load(p)['pts']; q = min(P, key=lambda q: abs(q[0] - s)); return q[1:3]
def arcpts(poly, dists):
    """points at arc lengths (m) along a km polyline"""
    P = np.asarray(poly, float)[:, :2] * 1000; c = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    return np.stack([np.interp(dists, c, P[:, 0]), np.interp(dists, c, P[:, 1])], 1), c[-1]
frames = {}; report = []
frames['keep-up'] = frames['libra'] = frames['leo'] = [-1, 0, 0, -1, -1, -65, KUZ_TRUE]
FRONT = (428.0, -5.8); rg = load('regents'); g = pagept('regents', 356)
frames['regents'] = frames['rivalry'] = frames['aquarius'] = [0, 1, -1, 0, FRONT[0] - g[1], FRONT[1] + g[0], 0.0]
# Going Home and Virgo: past J=520 the road is Keep Up's backwards, ku = 7260 - s
ss = [s for s in range(700, 7100, 50)]
P = [pagept('going-home', s) for s in ss]; Q = [kuc(7260 - s)[:2] for s in ss]
f, e = fit(P, Q); frames['going-home'] = frames['virgo'] = f + [4.2]; report.append(('going-home', e))
cj = json.load(open(os.path.join(M3, 'data', 'city.json')))
for p, dz in (('gemini', 4.2), ('pisces', 5.0), ('aries', 4.2), ('altair-to-siberia', 4.2)):
    C = {round(q[0]): q[1:3] for q in cj['routes'][p]}; ss = [s for s in C if s >= 0]
    f, e = fit([pagept(p, s) for s in ss], [C[s] for s in ss]); frames[p] = f + [dz]; report.append((p, e))
frames['scorpio'] = frames['gemini']
# Aries and the drive to Siberia now lay their roads in Keep Up's world (routes/aries/acity.js): Keep Up's x, y; their z is Keep Up's + cityZ (243.1)
frames['aries'] = frames['altair-to-siberia'] = [-1, 0, 0, -1, -1, -65, KUZ_TRUE - 243.1]
# the observatory (its own engine): x east, y north, the dome's middle at (0, 0), its terrace z 0 at the far world's summit
frames['observatory'] = [1.0, 0.0, 0.0, 1.0, float(lm['dome'][0]), float(lm['dome'][1]), float(lm['dome'][2])]
PL = G['PLAN']
# Cancer: the coast road's last 2.4 km into the Solarium (its bridge at -2250 is the map's crossing) and the race out to the lighthouse
coast_rev = np.asarray(PL['COAST'], float)[::-1]
d1 = np.arange(0, 2400, 40); A1, _ = arcpts(coast_rev, d1)
d2 = np.arange(0, 1880, 40); A2, _ = arcpts(PL['CANCER'], d2)
P = [pagept('cancer', -s) for s in d1] + [pagept('cancer', s) for s in d2]; Q = list(A1) + list(A2)
f, e = fit(P, Q); frames['cancer'] = f + [0.0]; report.append(('cancer', e))
# Sagittarius, Taurus and Capricorn: their roads are shorter than the map's lines (Sagittarius' Highway 1 is 5.5 km on the page, 9.4 km on the
# map), so no one turn puts the whole road on the map. Each stretch gets its own frame, fitted to the map's line there (nearest points, so a
# shorter page road slides along the map's), its ends held to where the map's stretches meet; the page blends from one to the next by s
# (framesS: [s, a, b, c, d, tx, ty, dz] keys), at a turn or in the forest, where a slow swing of the far world goes unseen.
def icp(page, s0, s1, poly, f0, anchors=(), it=40):
    P = np.array([pagept(page, s) for s in np.arange(s0, s1, 40)]); L = arcpts(poly, [0])[1]; Pl, _ = arcpts(poly, np.arange(0, L, 20)); Pl = Pl[:, :2]; f = f0
    for _ in range(it):
        X = np.c_[f[0] * P[:, 0] + f[1] * P[:, 1] + f[4], f[2] * P[:, 0] + f[3] * P[:, 1] + f[5]]
        Q = Pl[:, :2][np.argmin(((X[:, None, :] - Pl[None, :, :]) ** 2).sum(2), 1)]
        PP = list(P) + [pagept(page, sa) for sa, _ in anchors]; QQ = list(Q) + [np.asarray(qa, float) for _, qa in anchors]
        f, e = fit(PP, QQ, [1] * len(P) + [len(P) * .5] * len(anchors))
    X = np.c_[f[0] * P[:, 0] + f[1] * P[:, 1] + f[4], f[2] * P[:, 0] + f[3] * P[:, 1] + f[5]]
    return f, float(np.sqrt(((X[:, None, :] - Pl[None, :, :]) ** 2).sum(2).min(1)).mean())
def seg_frames(page, segs, dz, blend):
    """segs: (s0, s1, map polyline km, anchors [(page s, campus point)]); keys at each stretch's ends, pulled in by blend/2 at a shared end"""
    keys = []; f = None
    for i, (a, b, poly, anch) in enumerate(segs):
        _, L = arcpts(poly, [0]); ss = np.linspace(a, b, 40); A_, _ = arcpts(poly, (ss - a) / (b - a) * L)
        f0, _ = fit([pagept(page, t) for t in ss], list(A_)); f, e = icp(page, a, b, poly, f0, anch); report.append(('%s %d..%d' % (page, a, b), e))
        k0 = a + (blend / 2 if i else -1e5); k1 = b - (blend / 2 if i < len(segs) - 1 else -1e5)
        keys += [[k0] + f + [dz], [k1] + f + [dz]]
    return keys
P0 = lambda poly: np.asarray(poly, float)[0, :2] * 1000; P1 = lambda poly: np.asarray(poly, float)[-1, :2] * 1000
ARR, HWY_, SH = G['ARROYO'], G['HWY'], G['SCHOOLHILL']
framesS = {}
framesS['sagittarius'] = seg_frames('sagittarius', [(0, 2390, ARR, [(2390, P1(ARR))]), (2460, 7900, HWY_, [(2460, P1(ARR))]), (8000, 9440, SH, [(9440, FRONT)])], 0.0, 500)
# Taurus is the vineyard: the Arroyo Grade's frame, its own z 140.6 below Sagittarius'
framesS['taurus'] = [[k[0]] + k[1:7] + [140.6] for k in framesS['sagittarius'][:2]]
frames['sagittarius'] = framesS['sagittarius'][0][1:]; frames['taurus'] = framesS['taurus'][0][1:]
hw = PL['HWY'][::-1]; k = int(np.argmin(np.hypot(hw[:, 0] + 2.5, hw[:, 1] - 1.82)))
cap1 = G['cat'](PL['SCHOOLHILL'][::-1], hw[:k])
framesS['capricorn'] = seg_frames('capricorn', [(-4250, -620, cap1, [(-4250, FRONT)]), (-620, 0, PL['LANE_W'], [(-620, P0(PL['LANE_W']))]),
                                                (0, 7201, G['cat'](PL['CONRAD'], PL['OLDSTATE']), [(0, P0(PL['CONRAD']))])], 0.0, 600)   # one frame over the climb, the dome and the old state road: no swing at the top, where the view is
frames['capricorn'] = framesS['capricorn'][0][1:]
def frame_at(page, s):
    K = framesS[page]
    if s <= K[0][0]: return K[0][1:]
    for k0, k1 in zip(K, K[1:]):
        if s <= k1[0]:
            t = (s - k0[0]) / max(k1[0] - k0[0], 1e-6); t = t * t * (3 - 2 * t)
            a0, a1 = math.atan2(k0[3], k0[1]), math.atan2(k1[3], k1[1]); da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi; an = a0 + da * t
            return [math.cos(an), -math.sin(an), math.sin(an), math.cos(an)] + [k0[i] + (k1[i] - k0[i]) * t for i in (5, 6, 7)]
    return K[-1][1:]
# the Pisces road (observatory/road): from Elysium at the Marina over Ascension Bridge (its 1300 m main span is the map's 750, so the span is fitted
# middle to middle), then up the old state road to the upper gate (G 4109), which is Capricorn's upper gate (4575) turned round, as frames.py has it
def _ap(f, x, y): return f[0] * x + f[1] * y + f[4], f[2] * x + f[3] * y + f[5]
_ss = list(range(1000, 2301, 25)); _fa, _ea = fit([pagept('observatory-road', t) for t in _ss], [kuc(5900 - (t - 1000) * 750 / 1300)[:2] for t in _ss]); report.append(('observatory-road bridge', _ea))
_cg = frame_at('capricorn', 4575); _cq = load('capricorn')['pts']; _q = min(_cq, key=lambda q: abs(q[0] - 4575)); _q2 = min(_cq, key=lambda q: abs(q[0] - 4595))
_gc = _ap(_cg, _q[1], _q[2]); _gc2 = _ap(_cg, _q2[1], _q2[2]); _hc = math.atan2(_gc[0] - _gc2[0], _gc[1] - _gc2[1])   # campus heading going up (Capricorn reversed)
_op = load('observatory-road')['pts']; _o1 = min(_op, key=lambda q: abs(q[0] - 4089)); _o2 = min(_op, key=lambda q: abs(q[0] - 4109))
_hp = math.atan2(_o2[1] - _o1[1], _o2[2] - _o1[2]); _r = _hp - _hc   # heading is clockwise from north: campus = page heading - _r
_fb = [math.cos(_r), -math.sin(_r), math.sin(_r), math.cos(_r)]; _fb += [_gc[0] - (_fb[0] * _o2[1] + _fb[1] * _o2[2]), _gc[1] - (_fb[2] * _o2[1] + _fb[3] * _o2[2])]
_oe = min(_op, key=lambda q: abs(q[0] - 4450)); _fb[4:] = [lm['dome'][0] - (_fb[0] * _oe[1] + _fb[1] * _oe[2]), lm['dome'][1] - (_fb[2] * _oe[1] + _fb[3] * _oe[2])]   # its lot is the dome's
_dza = float(bridge['z0']) - 44.0; _dzb = float(lm['dome'][2]) - float(_oe[3])
framesS['observatory-road'] = [[-1e5] + _fa + [_dza], [2420] + _fa + [_dza], [3800] + _fb + [_dzb], [1e5] + _fb + [_dzb]]
frames['observatory-road'] = framesS['observatory-road'][0][1:]
# each page's own road(s) in the far world, every 40 m: the far world leaves a corridor round them to the page's own scenery
def apply(f, x, y): return f[0] * x + f[1] * y + f[4], f[2] * x + f[3] * y + f[5]
def thin(P, step=40.0):
    out = [P[0]]
    for q in P[1:]:
        if math.hypot(q[0] - out[-1][0], q[1] - out[-1][1]) >= step: out.append(q)
    return out
roads = {}
kuline = [[-1 - q[1], -65 - q[2]] for q in ku['pts'] if 0 <= q[0] <= 9530]
extra = [[q[0] * 1000, q[1] * 1000] for P in (G['HLp'], G['WAY_HILL'], G['WAY_HARB_SPLIT']) for q in P]
roads['keep-up'] = thin(kuline) + [[1e9, 1e9]] + thin(extra)
for p in ('regents', 'aquarius', 'cancer', 'sagittarius', 'taurus', 'capricorn', 'gemini', 'pisces', 'aries', 'altair-to-siberia', 'observatory-road'):
    roads[p] = thin([list(apply(frame_at(p, q[0]) if p in framesS else frames[p], q[1], q[2])) for q in load(p)['pts']])
roads['rivalry'] = roads['regents']; roads['scorpio'] = thin([[q[1], q[2]] for q in cj['routes']['scorpio']]) + [[1e9, 1e9]] + roads['gemini']
roads['going-home'] = roads['virgo'] = roads['libra'] = roads['leo'] = roads['keep-up']
roads = {k: [[round(a), round(b)] if a < 1e8 else [32767, 32767] for a, b in v] for k, v in roads.items()}
frames = {k: [round(v, 6) if abs(v) < 2 else round(v, 1) for v in f] for k, f in frames.items()}

# ---------------------------------------------------------------- write
data = {
    'fine': {'x0': FX0, 'y0': FY0, 'r': FR, 'nx': FX, 'ny': FY, 'h': b64(enc16(Hf))},
    'outer': {'x0': OX0, 'y0': OY0, 'r': OR, 'n': ON, 'h': b64(enc16(Ho))},
    'cover': {'x0': FX0, 'y0': FY0, 'r': CR_, 'nx': CX, 'ny': CY, 'c': b64(cov)},
    'bld': {'n': len(bb), 'b': b64(bb), 'z': b64(bzq)},
    'lamps': {'n': len(lamps), 'p': b64(lamps)},
    'bridge': bridge, 'lm': lm, 'frames': frames, 'framesS': {k: [[round(v, 6) if abs(v) < 2 else round(v, 1) for v in key] for key in K] for k, K in framesS.items()}, 'roads': roads,
}
js = ('// GENERATED by map3d/tools/farworld.py from map3d/build.py\'s land: do not edit by hand. The far world\'s data (campus metres, sea level 0;\n'
      '// Keep Up z + 247.3). routes/shared/farworld.js draws it.\nconst FWD=' + json.dumps(data, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
print('wrote', OUT, '%.0f KB' % (len(js) / 1024), 'fine', FX, FY, 'cover', CX, CY, 'buildings', len(bb), 'lamps', len(lamps))
for p, e in report: print('fit %-18s rms %.0f m' % (p, e))
print(json.dumps(frames))
