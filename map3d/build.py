"""The 13th Sign: the world as one explorable 3D map.

    python3 -B map3d/build.py            (from the repo root; ~30 s)

Reads map3d/data/world.json (every road traced from its page's own code and set down in the campus frame by
map3d/tools/trace.cjs + map3d/tools/frames.py), adds the roads the atlas draws to the plan (docs/polish/WORLD-ATLAS.md §3,
docs/polish/tools/atlas/render_proposed.py) with the fix wave's moves (Harbour Heights over the bridge, the Boatyards, Ascension Head),
shapes the land round them, plants it, builds the city, and writes one self-contained page:
    map3d/The-13th-Sign-World-Map.html   (map3d/source/page.html.tmpl + map.js + map.css + this world, inlined)
Frame: campus metres, x east, y north, z up (sea level 0), origin the quad's armillary (docs/CAMPUS.md)."""
import json, os, math, base64, zlib, io, re, sys
import numpy as np
import warnings; warnings.filterwarnings('ignore')
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SHOTS = os.path.join(ROOT, 'docs', 'polish', 'shots')
W = json.load(open(os.path.join(HERE, 'data', 'world.json')))
KUZ = 268.0            # Keep Up's z is metres from its start at the Lodge Gate; the Academy stands ~268 m above the sea
rng = np.random.default_rng(13)

# ------------------------------------------------------------------ helpers (km in, km out)
def catmull(P, n=10):
    P = np.asarray(P, float)
    if len(P) < 3: return P
    Q = np.vstack([P[0] * 2 - P[1], P, P[-1] * 2 - P[-2]]); out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1]); return np.array(out)
S = lambda *pts, n=10: catmull([np.asarray(p, float) for p in pts], n)
def cat(*parts):
    out = []
    for p in parts:
        p = np.asarray(p, float)
        if p.ndim == 1: p = p[None]
        if out and len(p) and np.hypot(*(out[-1][-1][:2] - p[0][:2])) < 1e-4: p = p[1:]
        out.append(p)
    return np.vstack(out)
def resample(P, step=0.01):
    """polyline (n,k) -> evenly spaced by `step` km in xy (other columns interpolated)"""
    P = np.asarray(P, float); d = np.hypot(*np.diff(P[:, :2], axis=0).T); c = np.concatenate([[0], np.cumsum(d)])
    if c[-1] < 1e-9: return P[:1]
    t = np.linspace(0, c[-1], max(2, int(c[-1] / step) + 1))
    return np.stack([np.interp(t, c, P[:, k]) for k in range(P.shape[1])], 1)
def Tr(k, a=None, b=None, rev=False, zoff=0.0):
    """a traced road (campus km, z in m absolute)"""
    p = np.array([[q[1] / 1000, q[2] / 1000, q[3] + zoff] for q in W[k]['pts'] if (a is None or q[0] >= a) and (b is None or q[0] <= b)])
    return p[::-1] if rev else p
def Tat(k, s, zoff=0.0):
    q = min(W[k]['pts'], key=lambda q: abs(q[0] - s)); return np.array([q[1] / 1000, q[2] / 1000, q[3] + zoff])
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ the domain
X0, X1, Y0, Y1 = -7.5, 7.0, -11.5, 6.5
R = 0.025
NX = int(round((X1 - X0) / R)) + 1; NY = int(round((Y1 - Y0) / R)) + 1
xs = X0 + np.arange(NX) * R; ys = Y0 + np.arange(NY) * R; X, Y = np.meshgrid(xs, ys)

# ------------------------------------------------------------------ land: Marin (the Academy's side), Port Aurelia, the East Bay
NORTH = [(-6.4, 7.6), (2.2, 7.6), (2.35, 4.8), (2.6, 3.6), (2.85, 2.6), (3.3, 1.95), (3.6, 1.3), (3.5, 1.0), (3.3, 0.78), (3.55, 0.5), (3.8, -0.05), (3.95, -0.55), (3.75, -0.95), (3.3, -1.12), (3.05, -1.45), (2.75, -1.5), (2.55, -1.8),
         (2.15, -2.0), (1.8, -2.18), (1.6, -2.3), (1.4, -2.62), (1.1, -2.8), (0.75, -2.84), (0.4, -2.9), (0.2, -3.1), (-0.05, -3.45), (-0.3, -3.62), (-0.55, -3.7), (-0.9, -3.79), (-1.3, -3.86), (-2.0, -3.99), (-2.6, -4.05),
         (-3.2, -4.1), (-3.65, -4.2), (-3.92, -4.4), (-4.12, -4.25), (-4.42, -3.6), (-4.7, -2.8), (-4.95, -2.0), (-5.15, -1.3), (-5.28, -0.5), (-5.33, 0.3), (-5.28, 1.1),
         (-5.2, 1.9), (-5.06, 2.55), (-4.93, 2.92), (-4.62, 2.72), (-4.0, 2.33), (-3.2, 2.0), (-2.4, 1.76), (-1.6, 1.56), (-0.8, 1.4), (0.0, 1.29), (0.6, 1.33), (0.98, 1.55),
         (0.72, 1.86), (0.0, 2.02), (-0.9, 2.16), (-1.8, 2.36), (-2.7, 2.62), (-3.6, 2.96), (-4.4, 3.36), (-4.85, 3.7), (-5.2, 3.86), (-5.45, 4.3), (-5.8, 5.4), (-6.1, 6.6)]
CITY = [(-0.25, -4.86), (-0.6, -4.87), (-1.0, -4.92), (-1.9, -4.97), (-2.6, -5.04), (-3.2, -5.15), (-3.8, -5.3), (-4.05, -5.6), (-4.15, -6.3),
        (-4.2, -7.2), (-4.25, -8.2), (-4.3, -9.9), (-4.4, -12.5), (4.9, -12.5), (4.7, -9.9), (4.45, -9.0), (4.35, -8.4), (4.15, -7.7), (3.6, -7.1), (2.9, -6.5), (2.35, -5.9), (2.05, -5.5),
        (1.4, -5.2), (0.95, -5.06), (0.6, -4.98), (0.1, -4.9)]
EAST = [(8.5, 7.6), (4.6, 7.6), (4.75, 4.8), (4.95, 3.2), (5.05, 1.2), (4.9, -0.8), (5.05, -2.8), (5.3, -4.2), (5.55, -6.0), (5.75, -8.5), (5.95, -12.5), (8.5, -12.5)]
LANDS = [NORTH, CITY, EAST]
from matplotlib.path import Path
def inside(poly, X_, Y_): return Path(poly).contains_points(np.c_[X_.ravel(), Y_.ravel()]).reshape(X_.shape)
HARB = [tuple(np.array(v) / 1000) for v in json.load(open(os.path.join(HERE, 'data', 'city.json')))['harbour']]
north = inside(NORTH, X, Y); city = inside(CITY, X, Y) & ~inside(HARB, X, Y); east = inside(EAST, X, Y); land = north | city | east

def blur(a, r):
    """three box blurs of radius r cells (~ a gaussian), edges clamped"""
    a = a.astype(np.float64)
    for _ in range(3):
        p = np.pad(a, ((r + 1, r), (0, 0)), mode='edge'); c = np.cumsum(p, 0); a = (c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)
        p = np.pad(a, ((0, 0), (r + 1, r)), mode='edge'); c = np.cumsum(p, 1); a = (c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)
    return a
def fbm(oct=5, f=0.6, seed=1):
    r = np.random.default_rng(seed); v = np.zeros_like(X); a = 1; tot = 0
    for o in range(oct):
        n, m = int((X1 - X0) * f) + 3, int((Y1 - Y0) * f) + 3
        A = Image.fromarray(r.random((m, n)).astype(np.float32), 'F').resize((NX, NY), Image.BICUBIC)
        v += a * (np.asarray(A) * 2 - 1); tot += a; f *= 2.1; a *= .5
    return v / tot * 1.6
def g(x0, y0, sx, sy=None):
    sy = sy or sx; return np.exp(-(((X - x0) / sx) ** 2 + ((Y - y0) / sy) ** 2) / 2)

# ------------------------------------------------------------------ the shape of the land (m), as the atlas's, a little more of it
H = (25 + 330 * g(-1.6, -1.3, .8) + 280 * g(.15, -.4, .85, 1.5) + 210 * g(-.1, -2.3, .65, 1.1) + 230 * g(.9, -.5, .55) + 230 * g(-4.45, -.9, .42, 2.4)
     + 120 * g(-3.1, -1.9, .9, 1.3) + 170 * g(-3.3, -3.55, .7, .35) + 190 * g(-1.6, 3.7, 2.6, .7) + 120 * g(-1.4, .55, 1.4, .45) + 240 * g(-2.5, 6.0, 3.0, 1.2)
     + 330 * g(6.6, -2, .9, 8) * east + 170 * g(-1.25, -3.6, .75, .2) + 140 * g(3.4, -.5, .4)
     + city * (40 * g(-.3, -5.1, .45, .22) + 60 * g(1.15, -6.0, .22) + 70 * g(-3.45, -5.42, .45, .17) + 130 * g(.1, -8.6, 1.1, .8) + 70 * g(-1.0, -7.6, .7, .7) + 25 * g(-0.85, -6.35, .45, .3) + 40 * g(.9, -6.9, .6)))
H = H * (1 + .13 * fbm(5, .5, 3)) + 12 * fbm(4, 2.2, 7) + 5 * fbm(3, 6, 9)
# the interior valley floor is flat-ish
val = np.exp(-(((X + 3.3) / .75) ** 2 + ((Y + 1.9) / 1.15) ** 2))
H = H * (1 - .55 * val) + 70 * .55 * val
# Blackwell's summit: the observatory's knoll at 440 m
H = np.where(g(-1.6, -1.3, .12) > .3, np.maximum(H, 300 + 140 * g(-1.6, -1.3, .12)), H)
# the city: lower, smoother
H = np.where(city, H * .8 + 6, H)

# the coast: blurred land mask; cliffs on the ocean and the strait, gentle on the bay
mask = blur(land.astype(float), 5)
cliff = np.clip(1.4 - (X + 2.2) * 0.8, 0, 1) * north + np.clip((-0.5 - X) * 1.2, 0, 1) * city
BIGSUR_M = (Y < -3.4) * (Y > -4.5) * (X < -0.45) * (X > -2.3)
cliff = np.clip(cliff + BIGSUR_M * 1.0 + (Y < -3.4) * (Y > -4.5) * (X <= -2.3) * (X > -4.3) * .45, 0, 1)
cliff = blur(cliff, 6)
ramp = .5 + .08 + .32 * (1 - cliff)                      # how far in (mask units) before the land reaches its full height
Hland = 1.6 + (H - 1.6) * sm(.5, ramp, mask)
Hland += cliff * 28 * sm(.5, .53, mask) + blur(BIGSUR_M.astype(float), 4) * 30 * sm(.5, .52, mask)                   # a cliff edge on the ocean side
# downtown and the docks stand level at Keep Up's city height (cityZ, ~25 m), the quays straight down to the inner harbour
_w = np.clip(1.8 * np.maximum(g(-1.85, -6.15, .8, .62), g(-2.5, -7.1, .45, .42)), 0, 1) * city * sm(.5, .53, mask)
Hland = Hland * (1 - _w) + (24 + 3 * fbm(3, 2, 5)) * _w
Hsea = -2 - 45 * sm(.5, 0.0, mask) - 25 * np.clip(-(X + 5.4), 0, 3)
H = np.where(mask >= .5, Hland, Hsea)

# ------------------------------------------------------------------ the roads
KU = Tr('keep-up', 60, 9530, zoff=KUZ); KU_S = np.array([q[0] for q in W['keep-up']['pts'] if 60 <= q[0] <= 9530])
def kuat(s): return Tat('keep-up', s, KUZ)
PLAZA = kuat(6215)
HLp = np.array([[(-1 - p[1]) / 1000, (-65 - p[2]) / 1000, p[3] + KUZ] for p in json.load(open(os.path.join(HERE, 'data', 'keep-up.json')))['HL']])
HOUSE13 = HLp[76]; BEL = HLp[87]
# ---- Port Aurelia as the game builds it (map3d/tools/city.py -> data/city.json): Keep Up's downtown is south-west of the bridge's foot;
# Scorpio's world is tied to it by KCITY.place, Gemini fitted on Scorpio's docks; Aries and the drive to Siberia leave from Altair's kerb
CJ = json.load(open(os.path.join(HERE, 'data', 'city.json'))); CP = {k: np.array(v) / 1000 for k, v in CJ['places'].items()}
def CR(k, a=None, b=None, z=None):
    P = np.array([[q[1] / 1000, q[2] / 1000, (q[3] if z is None else z)] for q in CJ['routes'][k] if (a is None or q[0] >= a) and (b is None or q[0] <= b)]); return P
ALTAIR = Tat('keep-up', 8900, KUZ)[:2]; ORPHEUS = CP['orpheus']; SIBERIA = CP['siberia']; CITYHALL = CP['cityhall']; OLDQ = np.array([-1.62, -6.72])
KUCITY = Tr('keep-up', 6215, 8900, zoff=KUZ)                                     # the bridge's end -> Altair (traced)
SCO = CR('scorpio', 0, 4398); GEMI = CR('gemini', 0, None); ATOS_T = CR('altair-to-siberia', 0, None, 25.0); ARIES_T = CR('aries', 0, None, 25.0)
SCO_ORPH = CR('scorpio', -80, 156)                                               # Orpheus's street, the quay to the crossing
SCO_HOME = CR('scorpio', 3930, 4202)                                             # Siberia's door down Kessler Street to the crossing (the race home's start)
# not placed by the shared frame (dotted): Aries and the drive to Siberia are their own compressed cities (set down from Altair's kerb with
# Keep Up's heading, as their pages begin); the Long Way Home's city legs are drawn to plan
LONGPIER = np.array([ARIES_T[-40, :2], ARIES_T[-1, :2]])
LWH_CITY = S(SIBERIA, (-2.25, -6.15), (-2.05, -5.95), (-1.85, -5.6), (-1.95, -5.1), (-2.5, -5.12), (-2.95, -5.2), (-3.2, -5.26), (-3.6, -5.42), (-4.0, -5.55),
             (-3.85, -5.62), (-3.3, -5.6), (-2.7, -5.55), (-2.2, -5.35), (-1.5, -5.15), (-0.9, -5.08), PLAZA[:2])
PRESIDIO = LWH_CITY

#REMOVED ALTAIR = 
#REMOVED J = 
#REMOVED FWY = 
#REMOVED WATERFRONT = 
#REMOVED LONGPIER = 
#REMOVED ATOS = 
#REMOVED GEM = 
#REMOVED KESSLER = 
HILL = S(BEL[:2], (-0.33, -5.25), (-0.12, -5.45), (0.25, -5.64), (0.7, -5.82), (1.15, -5.98), (1.5, -6.1), ORPHEUS)            # over Signal Hill, along the crest
HARBOR = S(BEL[:2], (-0.42, -5.3), (-0.12, -5.72), (0.2, -6.12), (0.55, -6.42), (0.95, -6.55), (1.4, -6.56), (1.7, -6.42), ORPHEUS)   # down through Lantern Row, the flats
LANTERN = np.array([0.75, -6.48])
# fix-libra's real race (routes/shared/ways-line.js, traced from Keep Up's page): No. 13 → Beaumont St → the Belvedere → Lantern Street → Lantern Foot, then
# hill: Little Italy, the Piazza, San Lorenzo, Broadway → Orpheus;  harbor: Front Street, the Embarcadero, the Market Hall, Market, Union → Orpheus
_KW = json.load(open(os.path.join(HERE, 'data', 'keep-up.json')))['WAYS']
kw = lambda q: np.array([(-1 - q[1]) / 1000, (-65 - q[2]) / 1000, q[3] + KUZ])
WAY_HILL = np.array([kw(q) for q in _KW['hill']]); WAY_HARB = np.array([kw(q) for q in _KW['harbor']]); WAY_FORK = _KW['M']['fork']
WAY_HARB_SPLIT = WAY_HARB[np.array([q[0] for q in _KW['harbor']]) >= WAY_FORK - 10]
WAY_ST = {r[0]: kw([0] + r[1:]) for r in _KW['streets']}; WAY_SP = {k: kw([0, v[0], v[1], -243.1]) for k, v in _KW['spots'].items()}
#REMOVED SCORP = 
#REMOVED PRESIDIO = 
ELY = np.array([0.32, -5.06])
TOELY = S(PLAZA[:2], (-0.45, -5.08), (-0.1, -5.06), (0.2, -5.06), ELY)
REG = Tr('regents', 356, 4825); AQ = Tr('aquarius', 0, 7586); AQIN = Tr('aquarius', -1300, 0)
GATES = np.array([0.428, -0.006]); FORK = np.array([0.68, 0.02]); COVE = REG[-1][:2]; GARAGE = Tat('aquarius', 0)
LINK17 = S(kuat(3400)[:2], (0.21, -2.55), (0.19, -2.68), AQIN[0][:2], n=6)
SOL = np.array([-2.85, -3.97]); LIGHT = np.array([-3.84, -4.24])
# v2: the Cove → round the East Head → past the boatyards → along the shore under the tunnels → right under the bridge's north approach → Big Sur → gold hills → the Solarium
COAST = cat(S(COVE, (3.38, 0.45), (3.6, -0.1), (3.55, -0.68), (3.12, -1.05), (2.75, -1.33), (2.3, -1.72), (1.85, -1.98), (1.5, -2.28), GARAGE[:2]), AQIN[::-1][:, :2],
            S(AQIN[0][:2], (0.05, -3.0), (-0.12, -3.35), (-0.36, -3.53), (-0.53, -3.6), (-0.9, -3.7), (-1.25, -3.8), (-1.6, -3.79), (-2.0, -3.9), (-2.45, -3.94), SOL))
BIGSUR = S((-0.62, -3.63), (-0.9, -3.7), (-1.25, -3.8), (-1.6, -3.79), (-2.0, -3.9))
CANCER = S(SOL, (-3.1, -4.02), (-3.5, -4.08), (-3.72, -4.12), (-3.85, -4.3), (-3.97, -4.2), (-3.86, -4.08), (-3.6, -4.03), (-3.3, -3.99), (-3.05, -3.94), SOL)
COUNTY = S(SOL, (-2.8, -3.55), (-2.9, -3.05), (-3.0, -2.6), (-3.15, -2.15))
EASTHEAD = np.array([3.62, -0.5])
VALLEY = S((-3.15, -2.15), (-3.0, -1.6), (-2.85, -0.9), (-2.75, -0.45))
YARD = np.array([-3.15, -2.15]); GATEH = np.array([-2.75, -0.45])
LAP = S((-3.15, -2.15), (-3.35, -1.65), (-3.7, -1.5), (-3.95, -1.85), (-3.8, -2.35), (-3.45, -2.5), (-3.15, -2.15))
ARROYO = S((-3.15, -2.15), (-3.35, -1.6), (-3.6, -1.42), (-3.95, -1.45), (-4.3, -1.35), (-4.65, -1.4), (-4.95, -1.3))
HWY = S((-4.95, -1.3), (-5.05, -0.6), (-5.1, 0.2), (-5.05, 1.0), (-5.0, 1.5), (-4.9, 2.2), (-4.7, 2.55), (-4.3, 2.42), (-3.5, 2.08), (-2.6, 1.83), (-1.7, 1.63), (-0.8, 1.48), (0.0, 1.4), (0.55, 1.45))
HWYS = S((-4.95, -1.3), (-4.75, -2.2), (-4.45, -3.0), (-4.1, -3.6), (-3.72, -4.12))
SCHOOLHILL = S((0.55, 1.45), (0.72, 1.15), (0.5, 0.88), (0.8, 0.62), (0.58, 0.36), (0.74, 0.12), FORK, GATES)
SHORE_E = S((0.55, 1.45), (1.15, 1.28), (1.9, 1.42), (2.6, 1.32), (3.1, 1.08), COVE)
LANE_W = S((-2.5, 1.8), (-2.58, 1.1), (-2.7, 0.35), GATEH)
CONRAD = S(GATEH, (-2.55, -0.62), (-2.25, -0.55), (-2.42, -0.8), (-2.08, -0.76), (-2.28, -1.02), (-1.95, -0.98), (-2.12, -1.22), (-1.84, -1.17), (-1.93, -1.42), (-1.68, -1.36), (-1.6, -1.3), n=6)
TOP = np.array([-1.6, -1.3])
HEAD = kuat(4720)[:2]
OLDSTATE = S(TOP, (-1.48, -1.48), (-1.35, -1.8), (-1.55, -2.1), (-1.2, -2.4), (-1.32, -2.75), (-0.95, -3.05), (-0.8, -3.32), HEAD + [-0.06, 0.02], HEAD)
AVENUE = np.array([[0.07, -0.006], GATES])
ROAD_NORTH = S((0.55, 1.45), (1.0, 2.6), (1.4, 4.0), (1.6, 6.5))          # on north, out of the map (Highway 1 to the north)
ROAD_EAST = S(COVE, (3.6, 1.6), (3.0, 3.0), (2.4, 4.6), (2.0, 6.5))

# ------------------------------------------------------------------ heights for the roads; carve the land to them
def zof(P):  # bilinear sample of H at km points
    fx = (P[:, 0] - X0) / R; fy = (P[:, 1] - Y0) / R; i = np.clip(fx.astype(int), 0, NX - 2); j = np.clip(fy.astype(int), 0, NY - 2); u = fx - i; v = fy - j
    return H[j, i] * (1 - u) * (1 - v) + H[j, i + 1] * u * (1 - v) + H[j + 1, i] * (1 - u) * v + H[j + 1, i + 1] * u * v
DIST = np.full(H.shape, 9e9)                             # metres to the nearest road, for the trees
def stamp(P, r_out, flat=12.0, amount=1.0, skip=None):
    """pull the land to the road's z: fully within `flat` m, fading out to r_out m"""
    P = resample(P, .008); d = np.full(H.shape, 9e9); zt = np.zeros(H.shape); k = int(r_out / 1000 / R) + 2
    for n, (x, y, z) in enumerate(P):
        if skip is not None and skip(n, x, y): continue
        i, j = int((x - X0) / R), int((y - Y0) / R); i0, i1, j0, j1 = max(i - k, 0), min(i + k + 1, NX), max(j - k, 0), min(j + k + 1, NY)
        if i0 >= i1 or j0 >= j1: continue
        dd = np.hypot(X[j0:j1, i0:i1] - x, Y[j0:j1, i0:i1] - y) * 1000; sub = d[j0:j1, i0:i1]; m = dd < sub
        sub[m] = dd[m]; zt[j0:j1, i0:i1][m] = z
    w = (1 - sm(flat, r_out, d)) * amount
    H[:] = H * (1 - w) + zt * w
    np.minimum(DIST, d, out=DIST)
def smoothz(z, n=9):
    k = np.ones(n) / n; p = np.pad(z, n // 2, mode='edge'); return np.convolve(p, k, 'valid')
# the Academy's plateau and the observatory's knoll
sch = sm(0.36, 0.16, np.hypot(X - 0.05, (Y + 0.02) * 1.15)); H[:] = H * (1 - sch) + 268 * sch
obs = sm(0.08, 0.03, np.hypot(X - TOP[0], Y - TOP[1])); H[:] = H * (1 - obs) + 440 * obs
kuskip = lambda lo, hi: None
KU_BRIDGE = (4880, 6170); KU_TUN = [(3620, 4150), (4280, 4720)]
def ku_open(s): return not (4745 <= s <= KU_BRIDGE[0] or KU_BRIDGE[0] - 30 <= s <= KU_BRIDGE[1] + 10 or any(a - 10 <= s <= b + 10 for a, b in KU_TUN))
KU_OPEN = np.array([ku_open(s) for s in KU_S])
# traced roads first
for seg in np.split(np.arange(len(KU)), np.where(np.diff(KU_OPEN.astype(int)) != 0)[0] + 1):
    if KU_OPEN[seg[0]]: stamp(KU[seg], 140, 14)
stamp(HLp, 90, 10); stamp(KUCITY, 90, 12); stamp(SCO, 70, 10, .85); stamp(GEMI, 70, 10, .85); stamp(SCO_ORPH, 60, 8, .85); stamp(WAY_HILL, 80, 10, .8); stamp(WAY_HARB_SPLIT, 80, 10, .8); stamp(REG, 140, 12); stamp(AQ, 140, 12); stamp(AQIN, 120, 12)
# the land under the bridge's ends meets the deck; the strait stays open
# roads drawn to the plan: draped, smoothed, carved
def drape(P, n=15):
    P = resample(P, .01); z = smoothz(zof(P), n); return np.c_[P[:, :2], np.maximum(z, 2.5)]
PLAN = {}
for name, P in [
                ('PRESIDIO', PRESIDIO), ('TOELY', TOELY), ('LINK17', LINK17), ('COAST', COAST), ('CANCER', CANCER), ('COUNTY', COUNTY), ('VALLEY', VALLEY),
                ('LAP', LAP), ('ARROYO', ARROYO), ('HWY', HWY), ('HWYS', HWYS), ('SCHOOLHILL', SCHOOLHILL), ('SHORE_E', SHORE_E), ('LANE_W', LANE_W), ('CONRAD', CONRAD),
                ('OLDSTATE', OLDSTATE), ('AVENUE', AVENUE), ('ROAD_NORTH', ROAD_NORTH), ('ROAD_EAST', ROAD_EAST)]:
    PLAN[name] = drape(P, 25 if name in ('CONRAD', 'OLDSTATE') else 15)
# ends that must meet the traced roads' heights
def pin_end(name, which, z, over=.35):
    P = PLAN[name]; L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]); d = L if which == 0 else L[-1] - L
    w = sm(over, 0, d); P[:, 2] = P[:, 2] * (1 - w) + z * w
pin_end('PRESIDIO', 1, PLAZA[2]); pin_end('TOELY', 0, PLAZA[2]); pin_end('PRESIDIO', 0, 25.0)
pin_end('OLDSTATE', 1, kuat(4720)[2]); pin_end('OLDSTATE', 0, 440, .15); pin_end('CONRAD', 1, 440, .15)
pin_end('LINK17', 0, kuat(3400)[2], .1); pin_end('LINK17', 1, AQIN[0][2], .1)
pin_end('SCHOOLHILL', 1, REG[0][2], .3); pin_end('AVENUE', 0, 268, .1); pin_end('AVENUE', 1, REG[0][2], .1)
# the coast road keeps low along the strait: right under the bridge's approach, then cut into the Big Sur cliffs above the surf
_P = PLAN['COAST']; _cap = np.interp(_P[:, 0], [-2.9, -2.4, -1.7, -1.1, -0.75, -0.4, 0.3], [30, 36, 54, 48, 22, 16, 16])
_P[:, 2] = smoothz(np.where((_P[:, 1] < -2.6) & (_P[:, 0] < 0.3), np.minimum(_P[:, 2], _cap), _P[:, 2]), 9)
for k in ('WATERFRONT', 'COAST', 'CANCER', 'SHORE_E', 'HWY'):                      # shore roads stay near the water where the land is low
    pass
for name, P in PLAN.items():
    if name == 'AVENUE': continue
    stamp(P, 70 if name not in ('CONRAD', 'OLDSTATE') else 45, 8, .9)
# re-drape on the carved land, keeping the pinned ends
for name, P in PLAN.items():
    z = zof(P); P[:, 2] = np.where(np.abs(P[:, 2] - z) < 25, z, P[:, 2]) + .6
# the sea stays sea where a road was carved along it
H[:] = np.where((mask < .5) & (H > -1.5), np.minimum(H, -1.5), H)

# ------------------------------------------------------------------ cover
nz = fbm(4, 1.6, 11); nz2 = fbm(3, 5, 17)
fr = 1.25 * g(.25, -1.1, 1.25, 1.9) + .75 * g(-1.35, -1.75, .55, .9) + .55 * g(.2, 3.0, 1.0, .7) + .35 * g(1.7, .3, .6, .6) + .9 * g(0, 0, .55) + .2 * nz + .35 * g(-.6, 4.8, 1.2, .8)
redwood = north * sm(.5, .68, fr) * sm(6, 30, H)
gy, gx = np.gradient(H, R * 1000, R * 1000)
slope = np.hypot(gx, gy)
northface = np.clip(-gy * 4, -1, 1)                               # +1 where the slope faces north
oak = land * (1 - redwood) * np.clip(.25 + .55 * northface + .35 * nz2 + .4 * sm(.05, .25, slope) * (northface > 0) - .25 * city, 0, 1) * sm(5, 20, H)
VINE = np.clip(1.2 - (((X + 3.35) / .62) ** 2 + ((Y + 1.95) / 1.0) ** 2), 0, 1) ** .5 * north
VINE = np.maximum(VINE, np.clip(1.2 - (((X + 2.85) / .3) ** 2 + ((Y + 0.95) / .35) ** 2), 0, 1) ** .5 * north * .9)
oak *= 1 - sm(.1, .4, VINE)
presidio = city * sm(-2.85, -3.1, X) * sm(-5.75, -5.62, Y) * sm(-5.12, -5.2, Y)
presidio = np.clip(presidio + city * (((X - 1.15) / .12) ** 2 + ((Y + 6.0) / .1) ** 2 < 1) * .7, 0, 1)   # Signal Hill's park
urban = city * (1 - presidio)
urban = np.maximum(urban, ((np.hypot(X - COVE[0] + .08, Y - COVE[1]) < .16) & land) * .7)
sand = (mask >= .5) * sm(.62, .52, mask) * (1 - sm(.3, .6, cliff)) * sm(14, 6, H)
fields = north * np.clip(1 - (((X + 3.1) / 1.0) ** 2 + ((Y + 1.6) / 1.5) ** 2), 0, 1) * (1 - sm(.1, .3, VINE)) * sm(.12, .06, slope)
fields = np.maximum(fields, north * (np.hypot(X - 1.72, Y - 0.15) < .22) * .9)
roadnear = sm(60, 12, DIST)
COV = np.stack([redwood, oak, VINE, urban], -1); COV2 = np.stack([sand, presidio, fields, roadnear], -1)
COV = np.where(land[..., None] | (mask[..., None] >= .5), COV, 0); COV2 = np.where((mask[..., None] >= .45), COV2, 0)

# ------------------------------------------------------------------ trees
TREES = []  # x, y (m), type, height (m), rot (0-255), var
def plant(mask_p, n, typ, hmin, hmax, minroad=16, ex=None):
    px = rng.uniform(X0, X1, n); py = rng.uniform(Y0, Y1, n); i = ((px - X0) / R).astype(int); j = ((py - Y0) / R).astype(int)
    p = mask_p[j, i]; keep = (rng.random(n) < p) & (DIST[j, i] > minroad) & (H[j, i] > 3)
    if ex is not None: keep &= ~ex(px, py)
    for x, y in zip(px[keep], py[keep]):
        k = min(1.0, 0.42 + np.hypot(x, y) / 0.75) if typ == 0 else 1.0           # shorter round the school, so the map can see it
        TREES.append((x * 1000, y * 1000, typ, rng.uniform(hmin, hmax) * k, rng.integers(256), rng.integers(256)))
SCHOOLBOX = lambda x, y: (((x + 0.01) / 0.2) ** 2 + ((y + 0.02) / 0.17) ** 2 < 1) | ((np.abs(y + 0.006) < 0.035) & (x > 0) & (x < 0.45))
plant(redwood * .75, 700000, 0, 48, 78, 20, SCHOOLBOX)
r_s = np.hypot(X, Y)
plant((r_s < .7) * sm(.7, .25, r_s) * north * 1.0, 160000, 0, 62, 92, 18, SCHOOLBOX)            # the old giants round the school
plant(oak * .30, 900000, 1, 13, 22, 14)
plant(presidio * .7 * (city * sm(-2.85, -3.1, X)), 220000, 2, 18, 28, 14)
coastcy = north * sm(.65, .53, mask) * (mask >= .52) * sm(.1, .5, cliff)
plant(coastcy * .5, 300000, 2, 13, 22, 12)
# the Big Sur stretch: cypress on the ledges above the road, sea stacks in the surf below
STACKS = []
for q in resample(BIGSUR, .012):
    for _ in range(3):
        x, y = q[0] + rng.normal(0, .01), q[1] + rng.uniform(.02, .13); i, j = int((x - X0) / R), int((y - Y0) / R)
        if H[j, i] > 8 and DIST[j, i] > 10: TREES.append((x * 1000, y * 1000, 2, rng.uniform(13, 22), rng.integers(256), rng.integers(256)))
for q in resample(np.vstack([BIGSUR, [[-2.3, -3.97]]]), .07):
    for _ in range(2):
        x, y = q[0] + rng.normal(0, .03), q[1] - rng.uniform(.11, .22); i, j = int((x - X0) / R), int((y - Y0) / R)
        if H[j, i] < -3: STACKS.append([round(x * 1000, 1), round(y * 1000, 1), round(rng.uniform(9, 24), 1), round(rng.uniform(14, 42), 1)])
plant(urban * (1 - sm(.3, .6, g(-1.75, -5.75, .6, .4))) * (1 - sm(.3, .6, g(-2.5, -6.85, .5, .5))) * .03, 300000, 4, 12, 18, 12)          # street trees
for (ax_, ay_), (bx_, by_) in [((-3.9, -2.7), (-3.4, -2.75)), ((-2.6, -1.2), (-2.6, -0.65)), ((-3.75, -1.1), (-3.2, -1.05)), ((1.55, 0.05), (1.9, 0.0))]:
    for t in np.linspace(0, 1, int(np.hypot(bx_ - ax_, by_ - ay_) / .03)):
        TREES.append(((ax_ + (bx_ - ax_) * t) * 1000 + rng.normal(0, 3), (ay_ + (by_ - ay_) * t) * 1000 + rng.normal(0, 3), 3, rng.uniform(38, 52), rng.integers(256), rng.integers(256)))
print('trees', len(TREES), {t: sum(1 for q in TREES if q[2] == t) for t in range(5)})

# ------------------------------------------------------------------ buildings: boxes (x, y, w, d, h, rot, style, roof)
B = []
def bld(x, y, w, d, h, rot=0.0, style=0, roof=0.0):
    B.append((x, y, w, d, h, rot, style, roof))
CITYROT = math.radians(-9)
def inpoly(poly, x, y): return Path(poly).contains_point((x, y))
cityP = Path(CITY)
ca, sa = math.cos(CITYROT), math.sin(CITYROT)
DT = (1.75, -6.15)
def district(x, y):
    if ((x + 1.75) / .75) ** 2 + ((y + 5.75) / .5) ** 2 < 1: return 'downtown'           # Keep Up's: Meridian, Union, Marlowe Street (Altair), Orpheus
    if ((x + 2.5) / .62) ** 2 + ((y + 6.85) / .62) ** 2 < 1: return 'docks'              # Scorpio's and Gemini's: CT5, North Yard, the Coal Road
    if ((x - OLDQ[0]) / .4) ** 2 + ((y - OLDQ[1]) / .3) ** 2 < 1: return 'old'           # the drive to Siberia's Old Quarter
    if -0.6 < x < 0.0 and -5.16 < y < -4.94: return 'heights'
    if 0.12 < x < 0.75 and -5.2 < y < -4.95: return 'marina'
    if ((x - 1.15) / .3) ** 2 + ((y + 6.0) / .22) ** 2 < 1: return 'signal'
    return 'res'
road_cells = DIST
def near_road(x, y, m):
    i, j = int((x - X0) / R), int((y - Y0) / R)
    return DIST[j, i] < m
BLK, BLKD, ST = .115, .085, .018                     # block length (km), depth, street width
for u in np.arange(-6.0, 6.0, BLK + ST):
    for v in np.arange(-8.0, 3.0, BLKD + ST):
        cx = ca * u - sa * v + .4; cy = sa * u + ca * v - 7.3
        if not cityP.contains_point((cx, cy)): continue
        i, j = int((cx - X0) / R), int((cy - Y0) / R)
        if not (0 <= i < NX and 0 <= j < NY) or presidio[j, i] > .3 or mask[j, i] < .62: continue
        dist_ = district(cx, cy)
        if dist_ == 'heights': continue                    # the Heights get their own row houses below
        if DIST[j, i] < 28 and dist_ != 'docks': continue
        rot = CITYROT
        def put(du, dv, w, d, h, style, roof=0):
            x = cx + (ca * du - sa * dv) / 1000; y = cy + (sa * du + ca * dv) / 1000
            if cityP.contains_point((x, y)) and not near_road(x, y, 14 + max(w, d) * .3):
                ii, jj = int((x - X0) / R), int((y - Y0) / R)
                if mask[jj, ii] > .6: bld(x * 1000, y * 1000, w, d, h, rot, style, roof)
        Lb, Db = BLK * 1000, BLKD * 1000
        if dist_ == 'downtown':
            k = math.exp(-(((cx + 1.9) / .42) ** 2 + ((cy + 5.72) / .3) ** 2))
            for du in (-Lb / 4, Lb / 4):
                for dv in (-Db / 4, Db / 4):
                    if rng.random() < .9:
                        h = 25 + 220 * k * rng.uniform(.35, 1) ** 2 + rng.uniform(0, 20)
                        bld_w = rng.uniform(.34, .46) * Lb
                        put(du, dv, bld_w, rng.uniform(.36, .46) * Db, h, 2 if rng.random() < .55 else 3)
        elif dist_ == 'docks':
            if rng.random() < .5:
                put(0, 0, Lb * .8, Db * .7, rng.uniform(10, 16), 5)
            else:
                for du in np.arange(-Lb / 2 + 8, Lb / 2 - 6, 14):
                    for dv in np.arange(-Db / 2 + 6, Db / 2 - 4, 5):
                        if rng.random() < .8: put(du, dv, 12, 2.6, 2.6 * rng.integers(1, 5), 6)
        elif dist_ == 'old':
            for du in np.arange(-Lb / 2 + 10, Lb / 2 - 8, 19):
                for dv in (-Db / 2 + 12, Db / 2 - 12):
                    put(du, dv, 18, 22, rng.uniform(14, 24), 4)
        elif dist_ == 'marina':
            for du in np.arange(-Lb / 2 + 8, Lb / 2 - 6, 16):
                for dv in (-Db / 2 + 10, Db / 2 - 10):
                    if rng.random() < .8: put(du, dv, 14, 18, rng.uniform(8, 12), 0, 0)
        else:
            sig = dist_ == 'signal'
            # rows of houses round the block's edge, gardens in the middle (San Francisco)
            for du in np.arange(-Lb / 2 + 6, Lb / 2 - 4, 9.5):
                for dv in (-Db / 2 + 10, Db / 2 - 10):
                    if rng.random() < .93:
                        h = rng.uniform(9, 14) + (8 if sig else 0) * rng.random()
                        put(du, dv, 9, 19, h, 1 if rng.random() < .28 else 0, rng.uniform(2.5, 4) if rng.random() < .35 else 0)
            for dv in np.arange(-Db / 2 + 26, Db / 2 - 24, 9.5):
                for du in (-Lb / 2 + 10, Lb / 2 - 10):
                    if rng.random() < .9: put(du, dv, 19, 9, rng.uniform(9, 13), 0)
# Harbour Heights: painted row houses along Beaumont Street, Cliff Avenue and the streets between (routes/shared/heights.js)
HLm = HLp
def along(P, step, off, fn):
    P = resample(P, step / 1000)
    for k in range(1, len(P) - 1):
        t = P[k + 1, :2] - P[k - 1, :2]; t = t / np.hypot(*t); nrm = np.array([t[1], -t[0]])
        for side in (-1, 1):
            q = P[k, :2] + nrm * side * off / 1000; fn(q, math.atan2(t[1], t[0]), side)
def rowhouse(q, a, side):
    i, j = int((q[0] - X0) / R), int((q[1] - Y0) / R)
    if DIST[j, i] < 9 or mask[j, i] < .6: return
    bld(q[0] * 1000, q[1] * 1000, 8.5, 17, rng.uniform(10, 14), a, 1, rng.uniform(2.5, 4.5))
along(HLp[5:], 9.0, 15, rowhouse)
for dy in (-0.045, -0.09):                                 # the streets below and above Beaumont Street
    P = HLp[63:93].copy(); P[:, 1] += dy * (1 if dy > -0.05 else 1); along(P, 9.0, 15, rowhouse)
for k in np.arange(-0.52, -0.02, .085):                    # cross streets down the hill
    P = np.array([[k, -4.95, 0], [k + .01, -5.18, 0]]); along(P, 9.0, 14, rowhouse)
print('buildings', len(B))

# ------------------------------------------------------------------ the scenes, in story order
def ku_range(a, b, rev=False):
    p = Tr('keep-up', a, b, zoff=KUZ); return p[::-1] if rev else p
def ku_flags(a, b, rev=False):
    s = KU_S[(KU_S >= a) & (KU_S <= b)]; s = s[::-1] if rev else s
    t = [any(x <= v <= y for x, y in KU_TUN) for v in s]; br = [KU_BRIDGE[0] <= v <= KU_BRIDGE[1] for v in s]
    return np.array(t), np.array(br)
P_ = PLAN
def part(P, dotted=False, tunnel=None):
    return {'P': np.asarray(P, float), 'dotted': dotted, 'tunnel': tunnel}
def ku_part(a, b, rev=False):
    t, _ = ku_flags(a, b, rev); return part(ku_range(a, b, rev), tunnel=t)
HLz = HLp
DESC = {}
ORPH_IN = CR('scorpio', 0, 156)[::-1]                                             # the crossing -> Orpheus's kerb
ROUTES = [
 ('1', 'fri', 'Keep Up', '11:00 PM', 'Lodge Gate → Summit Gas → Blackwood Pass → the two mountain tunnels → Ascension Head → Ascension Bridge → downtown (Meridian, Union) → Altair', [ku_part(60, 8900)]),
 ('2', 'fri', 'Aries', '12:10 AM', 'Altair → under the freeway → the Embarcadero → Pier Row → the Ferry Terminal → under the bridge → Cannery Market → the Long Pier. Dotted: the page’s own city, set down from Altair’s kerb; its “bridge” and waterfront are not Ascension Bridge’s', [part(ARIES_T, True)]),
 ('3', 'fri', 'The drive to Siberia', '12:40 AM', 'Altair’s block on Marlowe Street → the Financial District → the Old Quarter → the canal drawbridge → Siberia at the docks Dotted: its page’s own city, set down from Altair’s kerb; in Scorpio’s and Gemini’s docks Siberia is 130 m from Altair)', [part(ATOS_T, True)]),
 ('4', 'fri', 'Gemini', '2:00 AM', 'one lap of the docks from Siberia’s door: Container Terminal 5, North Yard, the Coal Road, Refinery Road, Canal Street', [part(GEMI)]),
 ('5', 'fri', 'The race home', '3:16 AM', 'Kessler Street → Union Street → Keep Up’s road backwards: downtown, the bridge, the tunnels, the pass, the Lodge Gate', [part(SCO_HOME), ku_part(60, 8745, True)]),
 ('6', 'sat', 'The Regents', '11:00 AM', 'Front Gates → the bay road: Chapel Grade, the Elbows, Hale Farm → Ellery Cove', [part(REG)]),
 ('7', 'sat', 'The coast road', '12:10 PM', 'Ellery Cove → round the East Head → past the Boatyards → right under the bridge, below Ascension Head → the Big Sur cliffs → the gold hills → the Solarium', [part(P_['COAST'])]),
 ('8', 'sat', 'Cancer', '1:40 PM', 'the Solarium → out along the cliffs, round the lighthouse → back', [part(P_['CANCER'])]),
 ('9', 'sat', 'The road inland', '2:50 PM', 'the Solarium → up round the mountain → the interior valley', [part(P_['COUNTY'])]),
 ('10', 'sat', 'Taurus', '4:00 PM', 'one lap of the vines at Sterling Vineyard', [part(P_['LAP'])]),
 ('11', 'sat', 'Sagittarius', '5:10 PM', 'the vineyard → Arroyo Grade → Highway 1 north along the ocean → the North Bay → School Hill → the Front Gates', [part(cat(P_['ARROYO'], P_['HWY'], P_['SCHOOLHILL']))]),
 ('12', 'sat', 'The drive to dinner', '7:25 PM', 'Lodge Gate → the pass → the bridge → left at Bridge Plaza → Cliff Avenue → the sweep → Beaumont Street → No. 13', [ku_part(60, 6215), part(HLz[:78])]),
 ('13', 'sat', 'Hill or harbor', '10:05 PM', 'No. 13 → Beaumont Street → the Belvedere → down Lantern Street to Lantern Foot; then the hill (Little Italy, round the Piazza past San Lorenzo, Broadway) or the harbor (dotted: Front Street, the Embarcadero, the Market Hall, Market and Union) → Orpheus. Never the bridge.',
  [part(cat(WAY_HILL, ORPH_IN)), part(cat(WAY_HARB_SPLIT, Tr('keep-up', 7935, 8731, zoff=KUZ), CR('scorpio', 0, 142)[::-1]), True)]),
 ('14', 'sat', 'Scorpio', '10:40 PM', 'Orpheus → Canal Street → Refinery Road → the Coal Road tunnel → North Yard → Container Terminal 5 → Kessler Street → Union Street → City Hall', [part(SCO)]),
 ('15', 'sat', 'Leo', '11:50 PM', 'City Hall square → Keep Up’s road backwards: Union, Meridian, the bridge → round the island at Ascension Head → back over the bridge → downtown → Altair', [ku_part(4807, 8470, True), ku_part(4807, 8900)]),
 ('16', 'sat', 'Virgo', '1:35 AM', 'Marlowe Street → Keep Up’s road backwards: downtown, the bridge, the tunnels, the pass → the Lodge Gate', [ku_part(60, 8900, True)]),
 ('17', 'sun', 'Garage Day (the drive in)', '11:45 AM', 'Lodge Gate → down Blackwood Pass → a lane along the shore → the Boatyards, Naomi’s garage', [ku_part(60, 3400), part(P_['LINK17']), part(AQIN)]),
 ('18', 'sun', 'Aquarius', '2:30 PM', 'the Boatyards → Harbor Grade → the ridge → Vista Point → the summit → Hale Farm → Ellery Cove', [part(AQ)]),
 ('19', 'sun', 'The Rivalry', '4:30 PM', 'Ellery Cove → up the bay road → the Front Gates', [part(REG[::-1])]),
 ('20', 'sun', 'Capricorn', '5:05 PM', 'Front Gates → down School Hill → the North Bay → the shore hills → Conrad’s gatehouse → 31 corners → the dome', [part(cat(P_['SCHOOLHILL'][::-1], P_['HWY'][::-1][:int(np.argmin(np.hypot(P_['HWY'][::-1][:, 0] + 2.5, P_['HWY'][::-1][:, 1] - 1.82)))], P_['LANE_W'], P_['CONRAD']))]),
 ('21', 'sun', 'Capricorn, the far side', '6:20 PM', 'the dome → the old state road → Ascension Head → the bridge → Elysium', [part(P_['OLDSTATE']), ku_part(4720, 6215), part(P_['TOELY'], True)]),
 ('22', 'sun', 'Pisces (the road up)', '10:50 PM', 'Elysium → the bridge in the fog → the old state road → the observatory', [part(P_['TOELY'][::-1], True), ku_part(4720, 6215, True), part(P_['OLDSTATE'][::-1])]),
 ('23', 'sun', 'The Long Way Home', '2:00 AM', 'the dome → into the fog → the docks → the waterfront → the headland tunnel → the ocean beach → the bridge → the pass → the Lodge Gate (the city legs drawn to plan, dotted)',
  [part(P_['CONRAD'][::-1]), part(P_['PRESIDIO'], True), ku_part(60, 6215, True)]),
]
# the dream joins of the Long Way Home (dotted arcs, on purpose)
def arc(a, b, lift=250, n=40):
    a = np.asarray(a, float); b = np.asarray(b, float); t = np.linspace(0, 1, n)[:, None]
    p = a[:2] + (b[:2] - a[:2]) * t; z = a[2] + (b[2] - a[2]) * t[:, 0] + lift * np.sin(np.pi * t[:, 0]); return np.c_[p, z]
ROUTES[-1][5].insert(1, dict(part(arc(np.r_[GATEH, zof(GATEH[None])[0] + 5], np.r_[SIBERIA, 8], 500), True), dream=True))
# tunnels on the plan roads (Coal Road, the headland)
def tunnel_flags(P, segs):
    t = np.zeros(len(P), bool)
    for a, b in segs:
        a = np.asarray(a); b = np.asarray(b); ab = b - a; L = ab @ ab
        u = np.clip(((P[:, :2] - a) @ ab) / L, 0, 1); d = np.hypot(*(P[:, :2] - (a + u[:, None] * ab)).T); t |= (d < .04) & (u > 0.02) & (u < .98)
    return t
TUNS = [((-3.2, -5.26), (-3.6, -5.42))]
for r in ROUTES:
    for p in r[5]:
        if p['tunnel'] is None: p['tunnel'] = tunnel_flags(p['P'], TUNS)

# ------------------------------------------------------------------ the road network (every road once, grey)
NET = [('hwy', ku_range(60, 6215)), ('road', HLp), ('road', WAY_HILL), ('road', WAY_HARB_SPLIT)] + [('hwy' if k in ('FWY', 'HWY', 'HWYS') else 'lane' if k in ('CONRAD', 'LANE_W', 'AVENUE') else 'road', P) for k, P in PLAN.items()] \
      + [('road', REG), ('road', AQ), ('road', AQIN)]

# ------------------------------------------------------------------ places
def at3(p, dz=0):
    p = np.asarray(p, float)
    if len(p) == 3: return [round(p[0] * 1000, 1), round(p[1] * 1000, 1), round(p[2] + dz, 1)]
    return [round(p[0] * 1000, 1), round(p[1] * 1000, 1), round(float(zof(p[None])[0]) + dz, 1)]
PLACES = [  # name, sub, point, kind, prio (1 = always), shot, line
 ('Redwood Academy', 'the school, ~270 m up in the redwoods', [0.02, 0.0, 268], 'school', 1, 'school-avenue', 'One ring of buildings round one quad, one clock tower. Two gates: the Lodge Gate (south, the city road) and the Front Gates (east, the bay road).'),
 ('Lodge Gate', 'the city road: Keep Up, Libra, the roads home', [0.0, -0.114, 268], 'gate', 2, 'lodge-lane', 'The redwood lane south from the student car park. Friday 11 PM: the Keep Up grid. Monday 7:20 AM: the Long Way Home ends here.'),
 ('Front Gates', 'the bay road, School Hill', GATES, 'gate', 2, 'school-avenue', 'End of the avenue, 392 m east of Main. Outside: the fork, the bay road down to Ellery Cove, School Hill down to the North Bay.'),
 ('Summit Gas', 'Keep Up s 545', kuat(545), 'place', 3, None, 'The gas station on the lane, the last light before the pass.'),
 ('Blackwood Pass', 'Raven Cut, Widow Creek, Lantern Point, the Giants', kuat(2110), 'area', 2, 'keepup-pass', 'Down through the redwoods from the school to the tunnels.'),
 ('Mountain Tunnels', 'No. 1 and No. 2', kuat(4150), 'place', 3, None, 'Two tunnels through the headland, Widow Gorge between them.'),
 ('Ascension Head', 'the overlook; Leo’s roundabout', HEAD, 'place', 2, 'ascension-head', 'The north end of the bridge, where the tunnels come out of the mountain. The coast road passes right under the approach below it.'),
 ('Ascension Bridge', 'the Golden Gate of the game', [-0.535, -4.3, 61], 'bridge', 1, 'bridge-aerial', '1.3 km over the strait, deck ~60 m above the water. Every road between the school and the city crosses it.'),
 ('Harbour Heights', 'Beaumont Street, the painted row houses', [-0.3, -5.06, 90], 'district', 2, 'heights-aerial', 'Port Aurelia’s nice hill, just over the bridge: Bridge Plaza, Cliff Avenue, the sweep round the Overlook, Beaumont Street.'),
 ('13 Beaumont Street', 'Bianca’s house; the Libra dinner', HOUSE13, 'home', 2, 'house13', 'The grand stone house with the green awning. Its back windows look over the strait to the bridge and the school’s mountain.'),
 ('Elysium', 'the Marina', ELY, 'club', 2, 'elysium', 'The club at the Marina, just east of the bridge’s foot. Sunday night.'),
 ('Altair', 'Marlowe Street, downtown', ALTAIR, 'club', 2, 'altair', 'The Friday club, at Keep Up’s metre 8900; Keep Up finishes at its kerb, Aries and the drive to Siberia leave from it.'),
 ('Orpheus', 'downtown, off Union Street', ORPHEUS, 'club', 2, None, 'Down a side street off Keep Up’s road at 8745, by the quay. The Libra race ends at its kerb; Scorpio starts here.'),
 ('City Hall square', 'Leo’s start, Scorpio’s finish', CITYHALL, 'place', 3, None, ''),
 ('Signal Hill', 'the tower in the park', [1.15, -6.0], 'place', 3, None, 'East of the Heights, the other way from downtown.'),
 ('Siberia', 'Kessler Street, the docks', SIBERIA, 'club', 2, 'siberia', 'The warehouse club on Kessler Street, as Scorpio and Gemini build it. Gemini laps from its door; the race home leaves from it.'),
 ('The docks', 'CT5, North Yard, the Coal Road', CP['ct5'], 'district', 3, None, ''),
 ('The Old Quarter', 'the canal drawbridge', OLDQ, 'place', 3, None, 'On the drive to Siberia; its page’s own city, placed here by hand.'),
 ('Long Pier', 'the end of Aries (its own city)', LONGPIER[1], 'place', 4, 'aries', ''),
 ('Ferry Terminal', 'the waterfront', (-1.12, -4.98), 'place', 4, None, ''),
 ('The Presidio', 'woods and the headland tunnel', [-3.45, -5.4], 'area', 3, None, ''),
 ('East Head', 'the coast road rounds it', EASTHEAD, 'place', 3, None, 'The headland south of Ellery Cove. The coast road goes round it before it turns west along the bay.'),
 ('the Big Sur stretch', 'cliffs, cypress, sea stacks, fog', (-1.25, -3.82), 'area', 2, 'bigsur', 'Just past the bridge the coast road is cut into the cliffs above the surf for about a kilometre and a half; then the gold hills again.'),
 ('Lantern Street', 'down the Heights’ north face', WAY_ST['Lantern Street'], 'place', 3, None, 'Libra’s race drops off Beaumont Street here, past the Belvedere, to Lantern Foot where the two ways part.'),
 ('Little Italy', 'the Piazza, San Lorenzo', WAY_SP['piazza'], 'place', 3, None, 'The hill way: Corso Avenue, round three sides of the Piazza past the steps of San Lorenzo, then Broadway.'),
 ('The Embarcadero', 'the Market Hall', WAY_ST['The Embarcadero'], 'place', 3, None, 'The harbor way: Front Street, down Pier Street, along the piers to the Market Hall and its clock tower, up Market Street.'),
 ('Cypress Point', 'Cancer’s cliffs', (-3.3, -4.06), 'place', 4, None, ''),
 ('Ellery Cove', 'the Crab Pot, the oyster fair', COVE, 'village', 2, 'crabpot', 'The village on the bay where the Regents finish and the Rivalry starts.'),
 ('Hale Farm', 'the bay road', Tat('regents', 3000)[:2], 'place', 3, None, ''),
 ('The Boatyards', 'Naomi’s garage, AKIYAMA MOTO', GARAGE, 'garage', 2, 'garage', 'An old shipyard on the bay shore at the foot of the pass; Naomi’s shop is its machine shop. Reached from the pass along the shore road.'),
 ('Vista Point', 'the whole bay and the bridge', Tat('aquarius', 3160), 'place', 3, 'vista', ''),
 ('The Solarium', 'the north coast', SOL, 'place', 2, 'solarium', 'Where the coast road ends, in the gold hills past the Big Sur cliffs. Cancer starts here; the road inland climbs from here.'),
 ('The lighthouse', 'Cypress Point', LIGHT, 'lighthouse', 2, 'lighthouse', 'The tip of the north coast, round which Cancer turns.'),
 ('Sterling Vineyard', 'the interior valley', YARD, 'place', 2, 'vineyard', 'The Taurus lap; Sagittarius starts here.'),
 ('Highway 1', 'Salmon Creek, Gull Rock', [-5.05, 0.2], 'place', 3, None, 'North along the ocean, sea on the left.'),
 ('The observatory', 'the white dome, 440 m', np.r_[TOP, 440], 'observatory', 1, 'observatory', 'On Blackwell’s Mountain. Capricorn climbs 31 corners to it; Pisces comes back up in the fog.'),
 ('Conrad’s gatehouse', 'the foot of the 31 corners', GATEH, 'place', 3, 'gatehouse', ''),
 ('School Hill', 'down to the North Bay', [0.7, 0.75], 'place', 4, None, ''),
]
# the pin check: each route's ends against the nearest pin (map3d/README.md)
if os.environ.get('PINCHECK'):
    PP = [(a, np.asarray(p, float)[:2]) for a, b, p, k, pr, s_, ln in PLACES] + [('Bridge Plaza', PLAZA[:2]), ('Siberia door', SIBERIA)]
    for r in ROUTES:
        segs = [q for q in r[5] if not q.get('dream')]
        for tag, pt in (('start', segs[0]['P'][0, :2]), ('end', segs[-1]['P'][-1, :2])):
            n, d = min(((a, np.hypot(*(pt - p))) for a, p in PP), key=lambda t: t[1])
            print('pin %-3s %-28s %-5s %-24s %5.0f m %s' % (r[0], r[2][:28], tag, n[:24], d * 1000, ' <-- far' if d > .15 else ''))
AREAS = [  # name, point (km), size class, style
 ('PACIFIC OCEAN', (-6.4, -2.0), 1, 'water'), ('THE BAY', (3.95, -3.2), 1, 'water'), ('the Strait', (-1.9, -4.45), 2, 'water'), ('the North Bay', (-2.2, 2.1), 2, 'water'),
 ('PORT AURELIA', (1.2, -7.6), 1, 'land'), ('Blackwell’s Mountain', (-1.75, -0.6), 2, 'land'), ('the redwoods', (0.6, -1.5), 2, 'forest'), ('the interior valley', (-3.45, -2.9), 2, 'land'),
 ('East Bay hills', (6.3, -1.0), 3, 'land'), ('the north shore hills', (-1.2, 4.0), 3, 'land'), ('Downtown', (-1.95, -5.75), 3, 'land'),
]
# ------------------------------------------------------------------ pictures from the game (docs/polish/shots, git-ignored; embedded small)
SHOT = {
 'r1': 'friday/keepup-s02193.jpg', 'r2': 'friday/aries-s02800.jpg', 'r3': 'night/after/tosib-run-s00000.jpg', 'r4': 'friday/gemini-s01210.jpg', 'r5': 'night/after/gh-s02300.jpg',
 'r6': 'satday/after/regents-road-d2400.jpg', 'r7': 'satday/after/cancer-w-v-br-under.jpg', 'r8': 'satday/after/cancer-race-d0045.jpg', 'r9': 'satday/after/taurus-road-t025.jpg',
 'r10': 'satday/after/taurus-race-d0004.jpg', 'r11': 'satday/after/sag-gates-v-bay.jpg', 'r12': 'libra/after/02-drive-bridge-plaza-turn-v2.jpg', 'r13': 'libra/after/03-aerial-heights-and-bridge-v2.jpg',
 'r14': 'saturday/scorpio-race-d0015.jpg', 'r15': 'saturday/leo-race-d0045.jpg', 'r16': 'night/after/virgo-s01400.jpg', 'r17': 'aquarius/after/g-10-shore.jpg', 'r18': 'aquarius/after/g-44-vista.jpg',
 'r19': 'sunday-fix/after/riv-terms-tour05-m2136.jpg', 'r20': 'sunday/cap-gate-tour10-m3264.jpg', 'r21': 'sunday/cap-after-01.jpg', 'r22': 'sunday-fix/after/pis-02.jpg', 'r23': 'sunday-fix/after/pis-tour12-m-2064.jpg',
 'school-avenue': 'satday/after/regents-gates-v-avenue.jpg', 'lodge-lane': 'school/after/after-ku-j-lane-to-gate.jpg', 'keepup-pass': 'friday/keepup-s00439f.jpg', 'ascension-head': 'friday/keepup-s04824f.jpg',
 'bridge-aerial': 'friday/keepupx-aerial-bridge.jpg', 'heights-aerial': 'libra/after/03-aerial-heights-and-bridge-v2.jpg', 'house13': 'libra/after/05-house-front-v2.jpg',
 'elysium': 'sunday-fix/after/ely-front-marquee.jpg', 'altair': 'friday/aries-s01200.jpg', 'siberia': 'night/after/tosib-run-s00000.jpg', 'aries': 'friday/aries-s02800.jpg',
 'crabpot': 'satday/after/regents-crab-v-village.jpg', 'garage': 'aquarius/after/g-21-garage-front.jpg', 'vista': 'aquarius/after/g-44-vista.jpg', 'boatyards': 'aquarius/after/g-13-boatyards-high.jpg',
 'solarium': 'satday/after/cancer-solarium-t003.jpg', 'lighthouse': 'satday/after/cancer-race-d0045.jpg', 'vineyard': 'satday/after/taurus-place-v-yard-high.jpg',
 'observatory': 'sunday-fix/after/obs-v-dome-close.jpg', 'bigsur': 'satday/after/cancer-race-d0007.jpg', 'gatehouse': 'sunday/cap-gate-22-gatehouse.jpg',
}
IMG = {}; seen = {}
for k, f in SHOT.items():
    p = os.path.join(SHOTS, f)
    if not os.path.exists(p): print('no shot', f); continue
    if f in seen: IMG[k] = seen[f]; continue
    im = Image.open(p).convert('RGB'); im.thumbnail((480, 270), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=74, optimize=True, progressive=True)
    IMG[k] = seen[f] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

# ------------------------------------------------------------------ the camera's set views (campus metres; yaw: the way the camera looks, clockwise from north)
VIEWS = {
 'sw': {'t': [-200, -3000, 80], 'dist': 15500, 'yaw': 36, 'pitch': 32},
 'top': {'t': [-300, -2500, 0], 'dist': 24500, 'yaw': 0, 'pitch': 89},
 'school': {'t': [60, -260, 250], 'dist': 2600, 'yaw': 15, 'pitch': 40},
 'bridge': {'t': [-380, -4400, 60], 'dist': 3000, 'yaw': 78, 'pitch': 20},
 'city': {'t': [-1550, -5850, 40], 'dist': 5200, 'yaw': -18, 'pitch': 36},
 'cove': {'t': [2500, -900, 40], 'dist': 5600, 'yaw': 292, 'pitch': 30},
 'coast': {'t': [-2100, -3800, 60], 'dist': 4600, 'yaw': 28, 'pitch': 25},
 'valley': {'t': [-3300, -1900, 90], 'dist': 5000, 'yaw': 62, 'pitch': 31},
}
INTRO = ('Redwood Academy sits about 270 m up in the redwoods. The Lodge Gate road goes down Blackwood Pass, through two tunnels and over Ascension Bridge '
         'into Port Aurelia. The Front Gates road goes down the bay to Ellery Cove; from there the coast road rounds the East Head, passes the Boatyards, runs '
         'right under the bridge, along the Big Sur cliffs and on through the gold hills to the Solarium, the lighthouse and the valley.')
if os.environ.get("DUMPH"): np.save(os.environ["DUMPH"], H)
# the lines and places the 2D atlas render (tools/render_v2b.py) draws, so the two maps agree
_r2 = lambda P: [[round(float(q[0]), 4), round(float(q[1]), 4)] for q in resample(np.asarray(P, float), .02)]
json.dump({'routes': [{'n': r[0], 'day': r[1], 'name': r[2], 'time': r[3], 'desc': r[4], 'parts': [{'P': _r2(q['P']), 'dotted': bool(q['dotted'])} for q in r[5] if not q.get('dream')]} for r in ROUTES],
           'harbour': [list(v) for v in HARB], 'cranes': [[float(c[0]) for c in CJ['cranes']], [float(c[1]) for c in CJ['cranes']]],
           'streets': {'KUCITY': _r2(KUCITY), 'SCO': _r2(SCO), 'GEMI': _r2(GEMI), 'HL': _r2(HLp), 'HILL': _r2(WAY_HILL), 'HARB': _r2(WAY_HARB_SPLIT), 'LWH': _r2(LWH_CITY), 'TOELY': _r2(TOELY)},
           'tunnels': [[list(map(float, a_)), list(map(float, b_))] for a_, b_ in TUNS],
           'places': {k: [round(float(v[0]), 4), round(float(v[1]), 4)] for k, v in {'ALTAIR': ALTAIR, 'ORPHEUS': ORPHEUS, 'SIBERIA': SIBERIA, 'CITYHALL': CITYHALL, 'OLDQ': OLDQ,
                      'HOUSE13': HOUSE13, 'PLAZA': PLAZA, 'ELY': ELY, 'CT5': CP['ct5'], 'NORTHYARD': CP['northyard'], 'COALROAD': CP['coalroad'], 'QUAY': CP['quay'],
                      'FERRY': (-1.12, -4.98), 'EMB': WAY_ST['The Embarcadero'], 'LITTLEITALY': WAY_SP['piazza'], 'PRESIDIO': (-3.45, -5.45), 'LONGPIER': LONGPIER[1]}.items()}},
          open(os.path.join(HERE, 'data', 'city-lines.json'), 'w'))
# ------------------------------------------------------------------ write
def b64z(a): return base64.b64encode(zlib.compress(np.ascontiguousarray(a).tobytes(), 9)).decode()
def flat(P, q=1):
    P = np.asarray(P, float); return [round(float(v), q) for v in np.c_[P[:, 0] * 1000, P[:, 1] * 1000, P[:, 2]].ravel()]
HZ = np.clip(np.round((H + 200) * 20), 0, 65535).astype('<u2')
cov = np.clip(np.round(COV * 255), 0, 255).astype(np.uint8); cov2 = np.clip(np.round(COV2 * 255), 0, 255).astype(np.uint8)
TR = np.zeros(len(TREES), dtype=[('x', '<i2'), ('y', '<i2'), ('t', 'u1'), ('h', 'u1'), ('r', 'u1'), ('v', 'u1')])
for n, (x, y, t, h, r_, v) in enumerate(TREES): TR[n] = (int(round(x / 2)), int(round(y / 2)), t, int(min(h, 255)), r_, v)
BB = np.zeros(len(B), dtype=[('x', '<i2'), ('y', '<i2'), ('w', 'u1'), ('d', 'u1'), ('h', 'u1'), ('r', 'u1'), ('s', 'u1'), ('f', 'u1')])
for n, (x, y, w, d, h, rot, st, roof) in enumerate(B):
    BB[n] = (int(round(x / 2)), int(round(y / 2)), int(min(w, 255)), int(min(d, 255)), int(min(h, 255)), int(round((rot % math.pi) / math.pi * 255)) % 256, st, int(min(roof * 10, 255)))
def route_out(r):
    n, d, name, t, desc, parts = r
    out = []
    for p in parts:
        P = resample(p['P'], .012) if len(p['P']) > 1 else p['P']
        tun = p['tunnel']
        if tun is not None and len(tun) == len(p['P']):
            # carry the flags across the resample by nearest original point
            src = np.asarray(p['P'])[:, :2]; idx = [int(np.argmin(np.hypot(*(src - q[:2]).T))) for q in P]; tun = np.asarray(tun)[idx]
        else: tun = np.zeros(len(P), bool)
        out.append({'pts': flat(P), 'dotted': bool(p['dotted']), 'dream': bool(p.get('dream')), 'tun': [int(v) for v in tun]})
    return {'n': n, 'day': d, 'name': name, 'time': t, 'desc': desc, 'parts': out, 'shot': 'r' + n if 'r' + n in IMG else None}
data = {
 'grid': {'x0': X0 * 1000, 'y0': Y0 * 1000, 'dx': R * 1000, 'nx': NX, 'ny': NY},
 'heights': b64z(HZ), 'cover': b64z(cov), 'cover2': b64z(cov2),
 'trees': b64z(TR), 'nTrees': len(TR), 'buildings': b64z(BB), 'nBuildings': len(BB),
 'roads': [{'kind': k, 'pts': flat(resample(P, .015))} for k, P in NET],
 'routes': [route_out(r) for r in ROUTES],
 'places': [{'name': a, 'sub': b, 'p': at3(np.asarray(p, float)), 'kind': k, 'prio': pr, 'shot': s if s in IMG else None, 'line': ln} for a, b, p, k, pr, s, ln in PLACES],
 'areas': [{'name': a, 'p': at3(np.asarray(p, float)), 'size': s, 'style': st} for a, p, s, st in AREAS],
 'lm': {
  'bridge': {'x': -535.0, 'y0': float(kuat(4880)[1] * 1000), 'y1': float(kuat(6170)[1] * 1000), 't1': float(kuat(5150)[1] * 1000), 't2': float(kuat(5900)[1] * 1000),
             'deck0': float(kuat(4880)[2]), 'deckm': float(kuat(5150)[2]), 'deck1': float(kuat(6170)[2])},
  'school': [0, 0, 268], 'frontGates': at3(np.r_[GATES, 260]), 'observatory': [TOP[0] * 1000, TOP[1] * 1000, 440], 'lighthouse': at3(LIGHT), 'solarium': at3(SOL), 'elysium': at3(ELY),
  'summitGas': at3(kuat(545)), 'garage': at3(GARAGE), 'boatyard': at3(Tat('aquarius', -380)), 'hale': at3(Tat('regents', 3000)), 'vineyard': at3(YARD), 'gatehouse': at3(GATEH), 'cove': at3(COVE),
  'signal': at3((1.15, -6.0)), 'ferry': at3((-1.12, -4.98)), 'vista': at3(Tat('aquarius', 3160)), 'head': at3(kuat(4720)), 'house13': at3(HOUSE13), 'plaza': at3(PLAZA),
  'siberia': at3(SIBERIA), 'altair': at3(ALTAIR), 'orpheus': at3(ORPHEUS),
  'tunnels': [[at3(kuat(a)), at3(kuat(b))] for a, b in KU_TUN] + [[at3(a), at3(b)] for a, b in TUNS],
  'cranes': [at3(np.array(v) / 1000) for v in CJ['cranes']],
  'piers': [[x * 1000, -5.06 + 0.0] for x in []],
  'longPier': [flat(np.c_[LONGPIER, [3, 3]])],
  'approach': [at3(kuat(s_)) for s_ in range(4730, 4901, 15)], 'stacks': STACKS, 'easthead': at3(EASTHEAD),
 },
 'shots': IMG,
 'views': VIEWS, 'intro': INTRO,
}
if '--preview' in sys.argv:
    sh = np.clip(.75 + (-np.gradient(H, axis=1) * .8 + np.gradient(H, axis=0) * .8) * .05, .3, 1.3)
    col = np.where((H > 0)[..., None], np.array([.83, .74, .49]) * (1 - COV[..., :1]) + np.array([.18, .3, .2]) * COV[..., :1], np.array([.4, .6, .75]))
    col = col * (1 - .5 * COV[..., 1:2]) ; col = np.where(COV[..., 3:4] > .5, np.array([.8, .78, .74]), col)
    img = (np.clip(col * sh[..., None], 0, 1) * 255).astype(np.uint8)[::-1]
    im = Image.fromarray(img); from PIL import ImageDraw; d = ImageDraw.Draw(im)
    px = lambda P: [((p[0] - X0) / R, (Y1 - p[1]) / R) for p in P]
    for k, P in NET: d.line(px(P), fill=(60, 60, 60), width=1)
    cols = {'fri': (63, 127, 216), 'sat': (224, 138, 30), 'sun': (46, 158, 106)}
    for r in ROUTES:
        for p in r[5]: d.line(px(p['P']), fill=cols[r[1]], width=2)
    for b_ in B[::3]: d.point(px([(b_[0] / 1000, b_[1] / 1000)]), fill=(90, 70, 70))
    os.makedirs(os.path.join(SHOTS, 'map3d'), exist_ok=True); im.save(os.path.join(SHOTS, 'map3d', 'preview.png')); print('preview')
    hz = np.clip((H + 50) / 600, 0, 1); Image.fromarray((hz[::-1] * 255).astype(np.uint8)).save(os.path.join(SHOTS, 'map3d', 'height.png'))
    sys.exit()
os.makedirs(os.path.join(HERE, 'data'), exist_ok=True)
js = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
src = os.path.join(HERE, 'source')
html = open(os.path.join(src, 'page.html.tmpl'), encoding='utf8').read()
html = html.replace('/*CSS*/', open(os.path.join(src, 'map.css'), encoding='utf8').read())
html = html.replace('/*WORLD*/', 'window.WORLD=' + js + ';')
html = html.replace('/*JS*/', open(os.path.join(src, 'map.js'), encoding='utf8').read())
out = os.path.join(HERE, 'The-13th-Sign-World-Map.html'); open(out, 'w', encoding='utf8').write(html)
print('wrote', out, '%.1f MB' % (len(html.encode()) / 1e6), 'grid', NX, NY, 'roads', len(NET), 'shots', len(IMG))
