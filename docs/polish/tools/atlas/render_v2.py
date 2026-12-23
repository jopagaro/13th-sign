"""world-proposed-v2.png (v1 = render_proposed.py, plus the user's 23 Dec corrections): the one world, reorganized to the user's description (docs/polish/WORLD-ATLAS.md).
Frame: campus kilometres (x east, y north, the quad at 0,0), the frame docs/CAMPUS.md and docs/map use. Keep Up's road, the Regents' road and
Aquarius' road are drawn as traced from their code (they already agree with each other in this frame); everything else is drawn to the plan."""
import json, os, textwrap, numpy as np
from matplotlib.path import Path
from matplotlib.patches import PathPatch, Polygon, Circle, Rectangle, FancyArrowPatch
from common import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'map')
W = json.load(open(os.path.join(HERE, 'data', 'world-current.json')))
def T(k, a=None, b=None, rev=False):
    p = np.array([[q[1] / 1000, q[2] / 1000] for q in W[k]['pts'] if (a is None or q[0] >= a) and (b is None or q[0] <= b)])
    return p[::-1] if rev else p
def Tat(k, s):
    q = min(W[k]['pts'], key=lambda q: abs(q[0] - s)); return np.array([q[1] / 1000, q[2] / 1000])
S = lambda *pts, n=10: catmull(pts, n)
cat = lambda *parts: np.vstack([np.asarray(p, float) for p in parts])
X0, X1, Y0, Y1 = -5.9, 5.3, -9.7, 4.55
rng = np.random.default_rng(13)

# ------------------------------------------------------------------ land and water
NORTH = [(-5.65, 4.8), (2.35, 4.8), (2.6, 3.6), (2.85, 2.6), (3.3, 1.95), (3.6, 1.3), (3.5, 1.0), (3.3, 0.78), (3.55, 0.5), (3.8, -0.05), (3.95, -0.55), (3.75, -0.95), (3.3, -1.12), (3.05, -1.45), (2.75, -1.5), (2.55, -1.8),
         (2.15, -2.0), (1.8, -2.18), (1.62, -2.56), (1.3, -2.7), (0.8, -3.02), (0.42, -3.22), (0.32, -3.48), (0.0, -3.53), (-0.3, -3.66), (-0.8, -3.78), (-1.2, -3.9), (-1.55, -3.86), (-2.0, -3.99), (-2.6, -4.05),
         (-3.2, -4.1), (-3.65, -4.2), (-3.92, -4.4), (-4.12, -4.25), (-4.42, -3.6), (-4.7, -2.8), (-4.95, -2.0), (-5.15, -1.3), (-5.28, -0.5), (-5.33, 0.3), (-5.28, 1.1),
         (-5.2, 1.9), (-5.06, 2.55), (-4.93, 2.92), (-4.62, 2.72), (-4.0, 2.33), (-3.2, 2.0), (-2.4, 1.76), (-1.6, 1.56), (-0.8, 1.4), (0.0, 1.29), (0.6, 1.33), (0.98, 1.55),
         (0.72, 1.86), (0.0, 2.02), (-0.9, 2.16), (-1.8, 2.36), (-2.7, 2.62), (-3.6, 2.96), (-4.4, 3.36), (-4.85, 3.7), (-5.2, 3.86), (-5.45, 4.3)]
CITY = [(-0.45, -5.0), (-1.0, -5.02), (-1.85, -5.0), (-1.85, -4.78), (-2.05, -4.78), (-2.05, -5.02), (-2.6, -5.05), (-3.2, -5.15), (-3.8, -5.3), (-4.05, -5.6), (-4.15, -6.3),
        (-4.2, -7.2), (-4.25, -8.2), (-4.3, -9.9), (4.7, -9.9), (4.45, -9.0), (4.35, -8.4), (4.15, -7.7), (3.6, -7.1), (2.9, -6.5), (2.35, -5.9), (2.0, -5.5), (1.4, -5.24),
        (0.6, -5.14), (0.0, -5.08)]
EAST = [(5.4, 4.8), (4.75, 4.8), (4.95, 3.2), (5.05, 1.2), (4.9, -0.8), (5.05, -2.8), (5.4, -4.2)]
LANDS = [NORTH, CITY, EAST]
def inside(poly, X, Y):
    return Path(poly).contains_points(np.c_[X.ravel(), Y.ravel()]).reshape(X.shape)
R = 0.02; xs = np.arange(X0, X1 + R, R); ys = np.arange(Y0, Y1 + R, R); X, Y = np.meshgrid(xs, ys)
from PIL import Image as _I
def fbm(X, Y, oct=5, f=0.6, seed=1):
    """value noise, summed over octaves; f is cycles per km of the first octave; about -1..1"""
    r = np.random.default_rng(seed); v = np.zeros_like(X); a = 1; tot = 0
    for o in range(oct):
        n, m = int((X1 - X0) * f) + 3, int((Y1 - Y0) * f) + 3
        A = _I.fromarray(r.random((m, n)).astype(np.float32), 'F').resize((X.shape[1], X.shape[0]), _I.BICUBIC)
        v += a * (np.asarray(A) * 2 - 1); tot += a; f *= 2.1; a *= .5
    return v / tot * 1.6
def g(x0, y0, sx, sy=None):
    sy = sy or sx; return np.exp(-(((X - x0) / sx) ** 2 + ((Y - y0) / sy) ** 2) / 2)
north = inside(NORTH, X, Y); city = inside(CITY, X, Y); east = inside(EAST, X, Y); land = north | city | east
H = (25 + 440 * g(-1.6, -1.3, .85) + 300 * g(.15, -.4, .85, 1.5) + 210 * g(-.1, -2.3, .65, 1.1) + 230 * g(.9, -.5, .55) + 230 * g(-4.45, -.9, .42, 2.4)
     + 120 * g(-3.1, -1.9, .9, 1.3) + 170 * g(-3.3, -3.55, .7, .35) + 190 * g(-1.6, 3.7, 2.6, .7) + 120 * g(-1.4, .55, 1.4, .45)
     + 300 * g(5.6, 0, .5, 4) * east + 220 * g(-1.25, -3.6, .75, .2) + 140 * g(3.4, -.5, .4) + city * (80 * g(.3, -5.72, .55, .2) + 90 * g(1.1, -5.98, .25) + 70 * g(-2.8, -5.65, .8, .35) + 130 * g(.1, -8.6, 1.1, .8)))
H = H * (1 + .12 * fbm(X, Y, 5, .5, 3)) + 12 * fbm(X, Y, 4, 2.2, 7)
H[~land] = 0
gy, gx = np.gradient(H, R * 1000, R * 1000)
shade = np.clip(.8 + (-gx * .7 + gy * .7) * .75, .42, 1.12)          # light from the north-west
# cover: redwoods on the school's mountain (east of Blackwell's summit, round the Academy, down the pass to the tunnels), gold grass and oaks west and south
nz = fbm(X, Y, 4, 1.6, 11)
fr = 1.25 * g(.25, -1.1, 1.25, 1.9) + .75 * g(-1.35, -1.75, .55, .9) + .55 * g(.2, 3.0, 1.0, .7) + .35 * g(1.7, .3, .6, .6) + .2 * nz
redwood = north & (fr > .55)
valley = north & (((X + 3.35) / .62) ** 2 + ((Y + 1.95) / 1.0) ** 2 < 1)
grass = land & ~redwood & ~valley & ~city
img = np.zeros(X.shape + (4,))
GOLD = np.array([.83, .74, .49]); GOLD2 = np.array([.73, .66, .42]); RED = np.array([.18, .30, .20]); VINE = np.array([.56, .6, .36]); CITYC = np.array([.84, .81, .75]); EASTC = np.array([.72, .70, .55])
col = np.where(grass[..., None], GOLD + (GOLD2 - GOLD) * np.clip(.5 + .5 * nz, 0, 1)[..., None], 0)
col = np.where(redwood[..., None], RED * (.85 + .25 * np.clip(.5 + .4 * nz, 0, 1))[..., None], col)
col = np.where(valley[..., None], VINE, col)
col = np.where(city[..., None], CITYC, col); col = np.where(east[..., None], EASTC, col)
lift = np.clip(H / 500, 0, 1)[..., None] * .08
img[..., :3] = np.clip(col * shade[..., None] + lift + .025 * fbm(X, Y, 3, 8, 21)[..., None], 0, 1); img[..., 3] = 1

fig = plt.figure(figsize=(24, 26), dpi=100); fig.patch.set_facecolor('#f4efe4')
ax = fig.add_axes([0.012, 0.03, 0.715, 0.842]); ax.set_xlim(X0, X1); ax.set_ylim(Y0, Y1); ax.set_aspect('equal'); ax.axis('off')
ax.add_patch(Rectangle((X0, Y0), X1 - X0, Y1 - Y0, color='#7fa7c0', zorder=0))
# deep water darker away from the shore
dist = np.where(land, 0, 1.0); 
from matplotlib.colors import LinearSegmentedColormap
wat = np.zeros(X.shape + (4,)); deep = np.clip(1 - np.exp(-((X + 5.4) * -1).clip(0) * 2), 0, 1)
wat[..., :3] = np.array([.42, .61, .74]) * (1 - .25 * deep[..., None]) + .03 * fbm(X, Y, 3, 3, 5)[..., None]; wat[..., 3] = 1
ax.imshow(wat, extent=(X0 - R / 2, X1 + R / 2, Y0 - R / 2, Y1 + R / 2), origin='lower', zorder=0.5, interpolation='bilinear')
for L in LANDS:                                                          # shallows
    ax.add_patch(Polygon(L, closed=True, fill=False, ec='#b4d3df', lw=14, joinstyle='round', zorder=1))
    ax.add_patch(Polygon(L, closed=True, fill=False, ec='#d9ebef', lw=6, joinstyle='round', zorder=1.1))
verts, codes = [], []
for L in LANDS:
    verts += list(L) + [L[0]]; codes += [Path.MOVETO] + [Path.LINETO] * (len(L) - 1) + [Path.CLOSEPOLY]
clip = PathPatch(Path(verts, codes), transform=ax.transData, fc='none', ec='none')
ax.add_patch(clip)
im = ax.imshow(img, extent=(X0 - R / 2, X1 + R / 2, Y0 - R / 2, Y1 + R / 2), origin='lower', zorder=2, interpolation='bicubic'); im.set_clip_path(clip)
for L in LANDS: ax.add_patch(Polygon(L, closed=True, fill=False, ec='#5d6d62', lw=1.1, zorder=2.5))
cs = ax.contour(xs, ys, np.where(land, H, np.nan), levels=list(range(50, 500, 50)), colors='#3a3020', linewidths=.45, alpha=.35, zorder=2.6)
cs.set_clip_path(clip)
# trees: redwoods as dark spires, oaks as round dots on the gold
def scatter(mask, n, **k):
    ii = np.argwhere(mask); pick = ii[rng.choice(len(ii), min(n, len(ii)), replace=False)]
    px = xs[pick[:, 1]] + rng.uniform(-R / 2, R / 2, len(pick)); py = ys[pick[:, 0]] + rng.uniform(-R / 2, R / 2, len(pick))
    ax.scatter(px, py, **k)
scatter(redwood, 9000, marker='^', s=9, c='#13241a', alpha=.55, lw=0, zorder=3)
scatter(redwood, 3000, marker='^', s=14, c='#3d5c3f', alpha=.6, lw=0, zorder=3)
scatter(grass & north & (H > 60), 2200, marker='o', s=7, c='#4f5a2c', alpha=.55, lw=0, zorder=3)
scatter(east, 500, marker='o', s=6, c='#4f5a2c', alpha=.4, lw=0, zorder=3)
# vineyard rows
vp = Polygon([(-3.35 + .6 * np.cos(t), -1.95 + .95 * np.sin(t)) for t in np.linspace(0, 6.28, 60)], closed=True, fc='none', ec='none'); ax.add_patch(vp)
for k in np.arange(-4.2, -2.5, .035):
    ln, = ax.plot([k, k + .25], [-3.0, -0.9], color='#4b5a24', lw=.7, alpha=.55, zorder=3); ln.set_clip_path(vp)
# the city: a grid of streets on the built ground, towers downtown, piers and cranes at the docks, the Presidio's woods
cityp = Polygon(CITY, closed=True, fc='none', ec='none'); ax.add_patch(cityp)
park = (X < -1.7) & (Y > -6.3) & city
scatter(park, 900, marker='o', s=10, c='#3e5a3a', alpha=.6, lw=0, zorder=3)
for i, v in enumerate(np.arange(-4.5, 5, .1)):
    for P_ in ([(v, -10), (v + .9, -4.6)], [(-4.5, v - 5.5), (5, v - 4.4)]):
        ln, = ax.plot(*zip(*P_), color='#a39a88', lw=.55 if i % 4 else 1.0, alpha=.7, zorder=3.2); ln.set_clip_path(cityp)
for _ in range(70):
    cx, cy = rng.normal(1.75, .22), rng.normal(-6.15, .16); w = rng.uniform(.03, .07)
    ax.add_patch(Rectangle((cx, cy), w, w * rng.uniform(.8, 1.6), color='#5b5f68', alpha=.85, zorder=3.4))
for y_ in np.arange(-8.75, -7.65, .16):
    ax.add_patch(Rectangle((4.15 + .05 * (y_ + 8.7), y_), .42, .055, color='#8d8b86', zorder=3.3))
for y_ in np.arange(-8.7, -7.8, .22): ax.plot(4.62 + .05 * (y_ + 8.7), y_ + .03, marker='$\u03A0$', ms=9, color='#b5432f', zorder=3.5)
for x_ in np.arange(-0.1, 1.9, .25): ax.add_patch(Rectangle((x_, -5.11), .035, .14, color='#8d8b86', zorder=3.3))   # the waterfront's piers
ax.add_patch(Rectangle((-2.0, -5.0), .1, .28, color='#8d8b86', zorder=3.3))                                         # the Long Pier
# boatyards on the north shore: hulls and slips
for i in range(6): ax.add_patch(Rectangle((1.42 + .06 * i, -2.62 + .05 * i), .05, .16, angle=-35, color='#ece6d8', ec='#6b6b6b', lw=.4, zorder=3.3))

# ------------------------------------------------------------------ the roads
KU = T('keep-up', 0, 6170)
KUC = S((-0.53, -4.97), (-0.5, -5.3), (-0.35, -5.5), (-0.2, -5.95), (0.4, -6.25), (1.05, -6.32), (1.4, -6.25), (1.55, -6.05), (1.6, -5.98))   # Keep Up downtown, drawn to the plan
J = np.array([-0.35, -5.5])
FWY = S((3.25, -8.1), (2.5, -7.45), (1.7, -6.9), (0.8, -6.55), (0.05, -6.15), (-0.3, -5.65), (-0.45, -5.35), (-0.53, -5.0))
WATERFRONT = S((1.6, -5.98), (1.85, -5.8), (2.05, -5.55), (1.5, -5.32), (0.95, -5.22), (0.35, -5.16), (-0.53, -5.12), (-0.95, -5.13), (-1.4, -5.1), (-1.95, -5.06), (-1.95, -4.85))
ATOS = S((1.6, -5.98), (1.85, -6.2), (2.1, -6.55), (2.35, -6.9), (2.55, -7.15), (2.8, -7.4), (3.0, -7.65), (3.25, -7.95), (3.35, -8.2))
GEM = S((3.35, -8.2), (3.75, -8.1), (4.12, -8.25), (4.15, -8.7), (3.9, -9.05), (3.45, -9.1), (3.1, -8.8), (3.05, -8.45), (3.35, -8.2))
KESSLER = S((3.35, -8.2), (2.7, -7.55), (2.1, -6.9), (1.6, -6.5), (1.45, -6.38))
HEIGHTS = S((-0.35, -5.5), (-0.25, -5.62), (-0.05, -5.7), (0.45, -5.73), (0.85, -5.74))
HILL = S((0.45, -5.73), (0.85, -5.78), (1.15, -5.98), (1.5, -6.1), (1.85, -6.2))
HARBOR = S((0.45, -5.73), (0.32, -5.98), (0.5, -6.35), (0.95, -6.6), (1.4, -6.62), (1.72, -6.45), (1.85, -6.2))
SCORP = S((1.85, -6.2), (2.2, -6.7), (2.55, -7.2), (2.85, -8.4), (3.1, -8.9), (3.45, -9.1), (3.9, -9.05), (4.15, -8.7), (4.12, -8.25), (3.75, -8.1), (3.35, -8.2))
PRESIDIO = S((-1.95, -5.06), (-2.4, -5.3), (-3.0, -5.62), (-3.75, -5.85), (-3.92, -6.6), (-3.9, -7.6), (-3.85, -8.6))
REG = T('regents', 356, 4825); AQ = T('aquarius', 0, 5800); AQ2 = T('aquarius', 5800, 7586)
GATES = np.array([0.43, 0.0]); FORK = np.array([0.68, 0.02]); COVE = REG[-1]
SOL = np.array([-2.85, -3.97]); LIGHT = np.array([-3.82, -4.2])
COAST = S(COVE, (3.38, 0.45), (3.6, -0.1), (3.55, -0.68), (3.12, -1.05), (2.75, -1.38), (2.3, -1.78), (1.75, -2.02), (1.45, -2.42), (1.0, -2.72), (0.5, -3.0), (0.2, -3.3), (-0.15, -3.46), (-0.53, -3.6), (-0.9, -3.68), (-1.25, -3.8), (-1.6, -3.76), (-2.0, -3.88), (-2.45, -3.92), SOL)
BIGSUR = S((-0.62, -3.63), (-0.9, -3.68), (-1.25, -3.8), (-1.6, -3.76), (-2.0, -3.88))
CANCER = S(SOL, (-3.1, -4.0), (-3.5, -4.08), (-3.72, -4.12), (-3.85, -4.28), (-3.97, -4.2), (-3.86, -4.08), (-3.6, -4.05))
COUNTY = S(SOL, (-2.8, -3.55), (-2.9, -3.05), (-3.0, -2.6), (-3.15, -2.15))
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
OLDSTATE = S(TOP, (-1.48, -1.48), (-1.35, -1.8), (-1.55, -2.1), (-1.2, -2.4), (-1.32, -2.75), (-0.95, -3.05), (-0.8, -3.35), (-0.62, -3.5))
HEAD = np.array([-0.62, -3.5])
BRIDGE = np.array([[-0.53, -3.62], [-0.53, -5.0]])
ELY = np.array([0.0, -5.25])
TOELY = S((-0.53, -5.0), (-0.5, -5.2), (-0.25, -5.25), ELY)
AVENUE = np.array([[0.07, 0.0], GATES]); LODGE = np.array([0.0, -0.06])
ROADS = [KU, KUC, FWY, WATERFRONT, ATOS, GEM, KESSLER, HEIGHTS, HILL, HARBOR, SCORP, PRESIDIO, REG, AQ, COAST, CANCER, COUNTY, VALLEY, LAP, ARROYO, HWY, HWYS, SCHOOLHILL, SHORE_E,
         LANE_W, CONRAD, OLDSTATE, TOELY, AVENUE]
for r in ROADS:
    ax.plot(r[:, 0], r[:, 1], color='#3b3a36', lw=4.4, solid_capstyle='round', solid_joinstyle='round', zorder=5, alpha=.75)
    ax.plot(r[:, 0], r[:, 1], color='#f7f3ea', lw=2.6, solid_capstyle='round', solid_joinstyle='round', zorder=5.1)
for a, b in [(3620, 4150), (4280, 4720)]:                              # Keep Up's two mountain tunnels
    t = T('keep-up', a, b); ax.plot(t[:, 0], t[:, 1], color='#f7f3ea', lw=5, zorder=5.2); ax.plot(t[:, 0], t[:, 1], color='#3b3a36', lw=2.2, ls=(0, (2, 1.5)), zorder=5.3)
t = S((3.45, -9.1), (3.9, -9.05)); ax.plot(t[:, 0], t[:, 1], color='#3b3a36', lw=2.2, ls=(0, (2, 1.5)), zorder=5.3)          # Coal Road tunnel
t = S((-2.4, -5.3), (-3.0, -5.62)); ax.plot(t[:, 0], t[:, 1], color='#3b3a36', lw=2.2, ls=(0, (2, 1.5)), zorder=5.3)          # the tunnel through the headland
# Ascension Bridge, international orange
ax.plot(*BRIDGE.T, color='#2a1a14', lw=7.5, zorder=6, solid_capstyle='butt'); ax.plot(*BRIDGE.T, color='#c8442b', lw=5, zorder=6.1, solid_capstyle='butt')
for yt in (-3.95, -4.67): ax.add_patch(Rectangle((-0.6, yt - .025), .14, .05, color='#7a2416', zorder=6.2))

# ------------------------------------------------------------------ the scenes, in story order
LANE = {'fri': -.045, 'sat': 0, 'sun': .045, 'mon': .07}
ROUTES = [  # (number, day, name, time, polyline, dotted)
 ('1', 'fri', 'Keep Up', '11:00 PM', cat(KU, KUC), 0),
 ('2', 'fri', 'Aries', '12:10 AM', WATERFRONT, 0),
 ('3', 'fri', 'The drive to Siberia', '12:40 AM', ATOS, 0),
 ('4', 'fri', 'Gemini', '2:00 AM', GEM, 0),
 ('5', 'fri', 'The race home', '3:16 AM', cat(S((3.35, -8.2), (3.25, -8.1)), FWY, KU[::-1]), 0),
 ('6', 'sat', 'The Regents', '11:00 AM', REG, 0),
 ('7', 'sat', 'The coast road', '12:10 PM', COAST, 0),
 ('8', 'sat', 'Cancer', '1:40 PM', CANCER, 0),
 ('9', 'sat', 'The road inland', '2:50 PM', COUNTY, 0),
 ('10', 'sat', 'Taurus', '4:00 PM', LAP, 0),
 ('11', 'sat', 'Sagittarius', '5:10 PM', cat(ARROYO, HWY, SCHOOLHILL), 0),
 ('12', 'sat', 'The drive to dinner', '7:25 PM', cat(KU, S((-0.53, -4.97), (-0.5, -5.3), J), HEIGHTS[:-2]), 0),
 ('13', 'sat', 'Hill or flats', '10:05 PM', HILL, 0),
 ('14', 'sat', 'Scorpio', '10:40 PM', cat(SCORP, KESSLER), 0),
 ('15', 'sat', 'Leo', '11:50 PM', cat(KUC[::-1], T('keep-up', 4720, 6170)[::-1], [HEAD]), 0),
 ('16', 'sat', 'Virgo', '1:35 AM', cat(S((1.6, -5.98), (1.5, -6.4), (1.7, -6.9)), FWY[np.argmin(np.abs(FWY[:, 0] - 1.7)):], KU[::-1]), 0),
 ('17', 'sun', 'Garage Day (drive in)', '11:45 AM', cat(T('keep-up', 0, 3300), S(Tat('keep-up', 3300), (0.55, -2.5), (1.0, -2.6), (1.3, -2.48))), 1),
 ('18', 'sun', 'Aquarius', '2:30 PM', cat(AQ, AQ2), 0),
 ('19', 'sun', 'The Rivalry', '4:30 PM', REG[::-1], 0),
 ('20', 'sun', 'Capricorn', '5:05 PM', cat(SCHOOLHILL[::-1], HWY[::-1][:int(np.argmin(np.hypot(HWY[::-1][:, 0] + 2.5, HWY[::-1][:, 1] - 1.82)))], LANE_W, CONRAD), 0),
 ('21', 'sun', 'Capricorn, the far side', '6:20 PM', cat(OLDSTATE, BRIDGE, TOELY[1:]), 0),
 ('22', 'sun', 'Pisces (the road up)', '10:50 PM', cat(TOELY[::-1], BRIDGE[::-1], OLDSTATE[::-1]), 0),
 ('23', 'sun', 'The Long Way Home', '2:00 AM', cat(CONRAD[::-1]), 0),
]
LWH_DREAM = [cat(GATEH, (0.6, -3.0), (3.35, -8.2)), ]
def draw(P, c, lane, dotted=0, lw=3.4):
    P = offset(P, lane)
    ax.plot(P[:, 0], P[:, 1], color='white', lw=lw + 2.2, alpha=.85, zorder=7, solid_capstyle='round', ls=(0, (1.2, 1.2)) if dotted else '-')
    ax.plot(P[:, 0], P[:, 1], color=c, lw=lw, zorder=7.1, solid_capstyle='round', ls=(0, (1.2, 1.2)) if dotted else '-')
for n, d, name, t, P, dot in ROUTES: draw(P, DAY[d], LANE[d], dot)
draw(HARBOR, DAY['sat'], 0, 1)        # Libra's other way: the flats
# the Long Way Home: down Conrad's road into the fog, a dream join to the docks, the waterfront, the headland tunnel, the city's ocean coast, then the bridge and the pass
lwh = DAY['sun']
draw(cat(KESSLER[::-1][:1], ATOS[::-1], WATERFRONT[:-2][int(len(WATERFRONT) * .0):]), lwh, .085)
draw(PRESIDIO, lwh, .045)
draw(cat(FWY[-3:], KU[::-1]), lwh, .09)
for a, b in [(GATEH, (3.3, -8.15)), ((-3.85, -8.6), (-0.5, -5.25))]:
    ax.add_patch(FancyArrowPatch(a, b, connectionstyle='arc3,rad=-.25', arrowstyle='-|>', mutation_scale=16, color=lwh, lw=2, ls=(0, (2, 3)), zorder=6.9, alpha=.85))
# a numbered chip for each scene, on its road
CHIP = {'13': .5, '1': .2, '2': .45, '3': .5, '4': .55, '5': .18, '6': .45, '7': .55, '8': .55, '9': .5, '10': .5, '11': .35, '12': .985, '14': .35, '15': .7, '16': .1,
        '17': .82, '18': .3, '19': .7, '20': .38, '21': .35, '22': .2, '23': .5}
CHIPOFF = {'1': (.16, -.05), '5': (.15, 0), '15': (-.17, 0), '16': (.0, -.12), '12': (.2, -.1), '22': (-.17, 0), '21': (.15, .05), '19': (0, .14), '6': (.05, -.22), '17': (.15, -.05),
           '13': (.05, .17), '2': (0, .14), '14': (.15, 0), '3': (-.14, .05), '4': (.15, 0), '9': (.15, 0), '20': (0, .15), '23': (.15, 0), '7': (.15, .0), '11': (-.15, 0), '8': (0, -.15), '10': (0, .14), '18': (.15, 0)}
for n, d, name, t, P, dot in ROUTES:
    p, _ = point_at(offset(P, LANE[d]), CHIP[n]); o = CHIPOFF.get(n, (0, 0)); q = p + o
    if o != (0, 0): ax.plot([p[0], q[0]], [p[1], q[1]], color=DAY[d], lw=1.2, zorder=8)
    ax.add_patch(Circle(q, .082, color=DAY[d], ec='white', lw=1.8, zorder=9)); ax.text(*q, n, ha='center', va='center', fontsize=10 if len(n) > 1 else 11, color='white', family=SANS2, weight='bold', zorder=10)

# ------------------------------------------------------------------ places
def place(p, s, dx=.08, dy=0, size=11, c='#1d1d1d', font=SANS, w='normal', mk='o', ms=5, mc='#1d1d1d', ha='left', va='center', z=12, hc='white'):
    if mk: ax.plot(*p, mk, ms=ms, color=mc, mec='white', mew=1.1, zorder=z)
    text(ax, p[0] + dx, p[1] + dy, s, size, c, font, w, ha=ha, va=va, hc=hc)
def area(x, y, s, size=13, c='#2a2418', font=SERIF, style='italic', rot=0, alpha=1, **k):
    ax.text(x, y, s, fontsize=size, color=c, family=font, style=style, rotation=rot, ha='center', va='center', alpha=alpha, zorder=11, path_effects=halo(3, '#ffffff', .55), **k)
# water and land names
area(-5.55, -6.6, 'P A C I F I C\n\nO C E A N', 20, '#2f5670', rot=90); area(3.9, -2.6, 'T H E   B A Y', 22, '#2f5670'); area(-2.3, -4.48, 'the Strait', 14, '#2f5670', rot=-3)
area(-2.4, 2.18, 'the North Bay', 14, '#2f5670', rot=14); area(5.12, 1.8, 'East Bay hills', 11, '#4a4234', rot=90)
area(-1.75, -0.55, 'BLACKWELL\u2019S\nMOUNTAIN', 13, '#2a2418', SANS2, 'normal', weight='bold'); area(-0.75, 0.45, 'the redwoods', 14, '#e8efe0', SERIF, 'italic')
area(-1.15, 0.95, 'grass hills', 11, '#4a4234'); area(-3.5, -2.85, 'the interior valley', 12, '#2a2418'); area(1.3, -7.6, 'P O R T   A U R E L I A', 19, '#2a2418', SERIF, 'normal', weight='bold')
area(-0.6, 3.5, 'the north shore hills', 11, '#4a4234'); area(-2.9, -6.2, 'the Presidio', 11, '#e8efe0')
# the Academy
ax.add_patch(Rectangle((-0.09, -0.06), .17, .11, color='#7a3f34', ec='white', lw=1.2, zorder=12))
text(ax, -0.15, 0.12, 'REDWOOD ACADEMY', 15, '#5b2a20', SERIF, 'bold', ha='right'); text(ax, -0.15, -0.02, 'in the redwoods, ~270 m up', 10.5, '#5b2a20', SANS2, ha='right', va='top')
place(LODGE, 'Lodge Gate \u2192 the city', .07, -.12, 10, mc='#7a3f34'); place(GATES, 'Front Gates', .0, .12, 10, mc='#7a3f34', ha='center')
place(Tat('keep-up', 392), 'Academy gates', -.08, 0, 9.5, ha='right'); place(Tat('keep-up', 545), 'Summit Gas', -.08, -.04, 10.5, ha='right', w='bold')
place(Tat('keep-up', 1450), 'Raven Cut', -.08, 0, 9.5, ha='right', mk=None); place(Tat('keep-up', 1730), 'Widow Creek', .09, 0, 9.5, mk=None)
place(Tat('keep-up', 2110), 'Lantern Point', -.08, 0, 9.5, ha='right'); place(Tat('keep-up', 2800), 'The Giants', .09, 0, 9.5, mk=None)
place(Tat('keep-up', 1000), 'BLACKWOOD PASS', .12, 0, 11, '#f3ecd0', SANS2, 'bold', mk=None, hc='#1d2a20')
place(Tat('keep-up', 3880), 'Mountain Tunnels\nNo. 1 and No. 2', .1, 0, 10, mk=None)
place(HEAD, 'Ascension Head\n(the overlook; Leo\u2019s roundabout)', -.08, .1, 10, ha='right', w='bold')
text(ax, -0.4, -4.62, 'ASCENSION\nBRIDGE', 13, '#7a2416', SANS2, 'bold')
place(TOP, 'the observatory (white dome), 440 m', .06, .1, 11, '#0f4f4a', w='bold', mk='*', ms=13, mc='#0f766e')
place(GATEH, 'Conrad\u2019s gatehouse', -.08, .05, 10, ha='right'); place(np.array([-1.47, -1.47]), 'upper gate', .07, -.03, 9)
place(OLDSTATE[len(OLDSTATE) // 2], 'the old state road', .08, 0, 10, mk=None)
place(YARD, 'STERLING VINEYARD', .08, .05, 11, '#2a2418', SANS2, 'bold')
place(ARROYO[len(ARROYO) // 2], 'Arroyo Grade', 0, .1, 9.5, mk=None, ha='center')
place(np.array([-4.95, -1.3]), 'Highway 1 junction', .08, -.07, 9.5)
place(HWY[18], 'Salmon Creek', .09, 0, 9.5); place(HWY[28], 'Gull Rock gas', .09, 0, 9.5)
place(HWY[int(len(HWY) * .3)], 'HIGHWAY 1', .1, -.3, 10.5, '#4a4234', SANS2, 'bold', mk=None)
place(np.array([-4.72, 2.6]), 'the headland', .05, .14, 9.5, mk=None)
place(SCHOOLHILL[12], 'School Hill', .1, 0, 10, mk=None)
place(COVE, 'ELLERY COVE\n(the Crab Pot, the oyster fair)', .1, .08, 11, '#2a2418', SANS2, 'bold')
place(Tat('regents', 3000), 'Hale Farm', 0, .1, 9.5, ha='center'); 
place(Tat('regents', 1300), 'the Elbows', 0, -.09, 9.5, mk=None, ha='center'); place(Tat('regents', 4100), 'Shore Road', 0, -.09, 9.5, mk=None, ha='center')
place(Tat('aquarius', 0), 'THE BOATYARDS\nNaomi\u2019s garage', -.1, .12, 10.5, '#14532d', SANS2, 'bold', mk='s', ms=7, mc='#14532d', ha='right')
place(Tat('aquarius', 3160), 'Vista Point', .08, 0, 9.5); place(Tat('aquarius', 4000), 'summit knoll\n(radio mast)', .06, -.14, 9)
place(SOL, 'THE SOLARIUM', 0, .13, 10.5, '#2a2418', SANS2, 'bold', ha='center', mk='s', ms=6)
place(LIGHT + [-.1, -.12], 'the lighthouse', -.05, -.1, 10.5, '#2a2418', SANS2, 'bold', mk='*', ms=12, mc='#f4e27a', ha='center')
place(np.array([-3.3, -4.04]), 'Cypress Point', 0, .1, 9, mk=None, ha='center')
for x_, y_ in [(-0.85, -3.86), (-1.05, -3.93), (-1.32, -3.99), (-1.5, -3.93), (-1.78, -3.97), (-1.95, -4.05), (-1.15, -4.03)]:
    ax.add_patch(Circle((x_, y_), .018 + .01 * rng.random(), color='#4a4540', ec='white', lw=.6, zorder=3.6))
ax.plot(*BIGSUR.T, color='#6b3f2a', lw=1.2, ls=(0, (1, 1.2)), zorder=4.9, alpha=.0)
for t_ in np.linspace(.05, .95, 18):
    p_, _ = point_at(BIGSUR, t_); ax.plot(p_[0] + rng.uniform(-.03, .03), p_[1] + .07 + rng.uniform(0, .05), marker='o', ms=4.5, color='#1f3b2a', alpha=.85, zorder=4.8)
text(ax, -1.3, -4.22, 'the Big Sur stretch: cut into the cliffs above the surf,\ncypress, sea stacks, fog. Then the gold hills.', 10, '#5b2a20', SANS2, 'bold', ha='center')
# the city
place(ELY, 'ELYSIUM', .08, -.05, 10.5, '#0f4f4a', SANS2, 'bold', mk='D', ms=6, mc='#0f766e')
place(np.array([0.45, -5.73]), '13 Beaumont Street', .0, .12, 10.5, '#9a1b1b', SANS2, 'bold', mk='s', ms=7, mc='#b91c1c', ha='center')
area(0.12, -5.95, 'Harbour Heights', 12, '#7a1717', SERIF, 'italic', weight='bold')
place(np.array([1.15, -5.98]), 'Signal Hill', 0, -.11, 10, ha='center', mk='^', ms=6)
place(np.array([0.95, -6.6]), 'Lantern Row (the flats)', 0, -.13, 10, ha='center', mk='s', ms=5)
place(np.array([1.6, -5.98]), 'Altair (Marlowe St)', .09, .02, 10, w='bold'); place(np.array([1.45, -6.38]), 'City Hall square', -.07, -.06, 9.5, ha='right')
place(np.array([1.85, -6.2]), 'Orpheus', .08, -.04, 10, w='bold')
place(np.array([2.05, -5.55]), 'Embarcadero', .08, 0, 9.5, mk=None); place(np.array([0.95, -5.22]), 'Ferry Terminal', 0, .12, 9, mk=None, ha='center')
place(np.array([-1.2, -5.11]), 'Cannery Market', 0, -.12, 9, mk=None, ha='center'); place(np.array([-1.95, -4.85]), 'Long Pier', -.06, .07, 9.5, ha='right')
place(np.array([2.35, -6.9]), 'Old Quarter', -.08, 0, 9, mk=None, ha='right'); place(np.array([2.8, -7.4]), 'canal drawbridge', -.08, 0, 9, mk=None, ha='right')
place(np.array([3.35, -8.2]), 'SIBERIA\nKessler Street', -.08, -.1, 10.5, '#2a2418', SANS2, 'bold', ha='right', mk='D', ms=6)
place(np.array([4.2, -8.0]), 'the docks', .1, .25, 10.5, '#2a2418', SANS2, 'bold', mk=None)
place(np.array([3.67, -9.1]), 'Coal Road Tunnel', 0, -.12, 9, mk=None, ha='center'); place(FWY[30], 'the freeway', -.05, -.1, 9.5, mk=None, ha='right')
place(np.array([-3.92, -7.2]), 'the city\u2019s ocean beach', .09, 0, 9.5, mk=None); place(np.array([-3.8, -5.3]), 'Land\u2019s End', -.05, .1, 9, mk=None)
place(J + [0, 0], 'the bridge\u2019s end (no fork)', -.07, -.1, 9, ha='right')
# what moves: ghost of Beaumont Street before the bridge
ghost = Tat('libra', 4900)
ax.plot(*ghost, 's', ms=9, mfc='none', mec='#b91c1c', mew=2, zorder=12); text(ax, ghost[0] + .45, ghost[1] - .18, 'Beaumont Street was here,\nbefore the bridge: it moves\nacross, to Harbour Heights', 10, '#b91c1c', SANS2, 'bold', ha='left')
ax.add_patch(FancyArrowPatch(ghost + [.03, -.05], (0.4, -5.62), connectionstyle='arc3,rad=-.35', arrowstyle='-|>', mutation_scale=18, color='#b91c1c', lw=2, ls=(0, (4, 3)), zorder=11))
# scale and north
ax.plot([3.4, 4.4], [-9.45, -9.45], color='#1d1d1d', lw=3, zorder=12); text(ax, 3.9, -9.33, '1 km', 10.5, ha='center')
ax.annotate('N', xy=(4.2, 4.3), xytext=(4.2, 3.75), ha='center', fontsize=18, family=SERIF, arrowprops=dict(arrowstyle='-|>', lw=2, color='#1d1d1d'), zorder=12)

# ------------------------------------------------------------------ title and panel
fig.text(.012, .962, 'One world: the proposed map, v2', family=SERIF, fontsize=38, color='#2a2418')
fig.text(.012, .945, 'Redwood Academy high in the redwoods. Lodge Gate: down Blackwood Pass, through the tunnels, over Ascension Bridge into Port Aurelia. Front Gates: the bay road to Ellery Cove, the hills to the observatory, School Hill to the North Bay.', family=SANS2, fontsize=12.5, color='#3d3628')
fig.text(.012, .930, 'What changed from v1:  the coast from Ellery Cove to the bridge is longer (round the East Head and past the boatyards); the coast road passes right under the bridge\u2019s north end, below Ascension Head and Keep Up\u2019s tunnel mouth;', family=SANS2, fontsize=12.5, color='#9a1b1b', weight='bold')
fig.text(.012, .917, 'then a short Big Sur stretch (cliffs, cypress, sea stacks, fog) before the gold hills, the Solarium and the lighthouse. Libra\u2019s 10 PM race leaves Beaumont Street by a new road: over Signal Hill or through Lantern Row, never the bridge.', family=SANS2, fontsize=12.5, color='#9a1b1b', weight='bold')
fig.text(.012, .902, 'Keep Up\u2019s, the Regents\u2019 and Aquarius\u2019 roads are drawn as traced from their code; the rest to the plan. Campus kilometres, north up. Lanes: Friday inside, Sunday outside; dotted = a drive not played yet, or the race\u2019s other way.', family=SANS2, fontsize=11, color='#6b604c')
px = .742; y = .893
fig.text(px, y, 'THE WEEKEND, IN ORDER', family=SANS2, fontsize=15, weight='bold', color='#2a2418'); y -= .016
DESC = {'1': 'Lodge Gate \u2192 Blackwood Pass \u2192 tunnels \u2192 Ascension Bridge \u2192 downtown \u2192 Altair', '2': 'Altair \u2192 the waterfront, west under the bridge \u2192 Long Pier',
        '3': 'Altair \u2192 Old Quarter \u2192 canal \u2192 Siberia at the docks', '4': 'one lap of the docks from Siberia\u2019s door', '5': 'Kessler St \u2192 freeway \u2192 bridge \u2192 tunnels \u2192 pass \u2192 Lodge Gate',
        '6': 'Front Gates \u2192 the bay road \u2192 Ellery Cove', '7': 'the Cove \u2192 round the East Head \u2192 past the boatyards \u2192 under the bridge \u2192 Big Sur cliffs \u2192 gold hills \u2192 the Solarium', '8': 'Solarium \u2192 round the lighthouse \u2192 back',
        '9': 'Solarium \u2192 up round the mountain \u2192 the interior valley', '10': 'one lap of the vines', '11': 'vineyard \u2192 Arroyo Grade \u2192 Highway 1 north \u2192 North Bay \u2192 School Hill \u2192 Front Gates',
        '12': 'Lodge Gate \u2192 pass \u2192 bridge \u2192 up Harbour Heights \u2192 13 Beaumont Street', '13': 'a new road from Beaumont St: over Signal Hill, or down through Lantern Row (dotted) \u2192 Orpheus. No bridge.',
        '14': 'Orpheus \u2192 Coal Road Tunnel \u2192 the docks \u2192 Kessler St \u2192 City Hall square', '15': 'square \u2192 bridge \u2192 round Ascension Head \u2192 back \u2192 Altair',
        '16': 'Altair \u2192 freeway \u2192 bridge \u2192 tunnels \u2192 pass \u2192 Lodge Gate', '17': 'Lodge Gate \u2192 down the pass \u2192 a lane to the boatyards (to add)',
        '18': 'boatyards \u2192 Harbor Grade \u2192 Vista Point \u2192 summit \u2192 Hale Farm \u2192 Ellery Cove', '19': 'Ellery Cove \u2192 up the bay road \u2192 Front Gates',
        '20': 'Front Gates \u2192 School Hill \u2192 the shore hills \u2192 gatehouse \u2192 31 corners \u2192 the dome', '21': 'the dome \u2192 old state road \u2192 Ascension Head \u2192 bridge \u2192 Elysium',
        '22': 'Elysium \u2192 bridge in the fog \u2192 old state road \u2192 the observatory', '23': 'the dome \u2192 fog \u2192 the docks \u2192 waterfront \u2192 headland tunnel \u2192 ocean beach \u2192 bridge \u2192 pass \u2192 Lodge Gate'}
cur = None
for n, d, name, t, P, dot in ROUTES:
    if d != cur:
        cur = d; y -= .008; fig.text(px, y, {'fri': 'FRIDAY NIGHT', 'sat': 'SATURDAY', 'sun': 'SUNDAY'}[d], family=SANS2, fontsize=12.5, weight='bold', color=DAY[d]); y -= .0145
    fig.patches.append(Circle((px + .007, y + .003), .0058, transform=fig.transFigure, color=DAY[d], ec='white', lw=1.2))
    fig.text(px + .007, y + .003, n, ha='center', va='center', family=SANS2, fontsize=9 if len(n) > 1 else 10, weight='bold', color='white')
    fig.text(px + .018, y + .0035, name, family=SANS2, fontsize=12, weight='bold', color='#2a2418', va='center'); fig.text(px + .2, y + .0035, t, family=SANS2, fontsize=10.5, color='#6b604c', va='center', ha='right')
    lines = textwrap.wrap(DESC[n], 52); fig.text(px + .018, y - .006, '\n'.join(lines), family=SANS2, fontsize=10.5, color='#4a4234', va='top', linespacing=1.25)
    y -= .0132 + .0083 * len(lines)
y -= .01; fig.text(px, y, 'Monday 7:20 AM: The Gates. The Long Way Home ends at the Lodge Gate.', family=SANS2, fontsize=10.5, color=DAY['mon'], weight='bold')
y -= .028; fig.text(px, y, 'KEY', family=SANS2, fontsize=13, weight='bold', color='#2a2418'); y -= .016
for c, lab in [('#2f4d34', 'redwood forest (the Academy\u2019s mountain)'), ('#cdb77a', 'gold grass and live oaks'), ('#8e9a5a', 'vineyards, the interior valley'), ('#d6d0c4', 'Port Aurelia'), ('#7fa7c0', 'sea and bay')]:
    fig.patches.append(Rectangle((px, y - .004), .014, .009, transform=fig.transFigure, color=c, ec='#555', lw=.5)); fig.text(px + .02, y, lab, family=SANS2, fontsize=10.5, va='center'); y -= .0135
fig.lines.append(plt.Line2D([px, px + .014], [y, y], color='#c8442b', lw=5, transform=fig.transFigure)); fig.text(px + .02, y, 'Ascension Bridge', family=SANS2, fontsize=10.5, va='center'); y -= .0135
fig.lines.append(plt.Line2D([px, px + .014], [y, y], color='#3b3a36', lw=2.2, ls=(0, (2, 1.5)), transform=fig.transFigure)); fig.text(px + .02, y, 'tunnel', family=SANS2, fontsize=10.5, va='center'); y -= .0135
fig.lines.append(plt.Line2D([px, px + .014], [y, y], color=DAY['sun'], lw=2, ls=(0, (2, 3)), transform=fig.transFigure)); fig.text(px + .02, y, 'the Long Way Home\u2019s fog joins (a dream, on purpose)', family=SANS2, fontsize=10.5, va='center')
fig.savefig(os.path.join(OUT, 'world-proposed-v2.png'), facecolor=fig.get_facecolor()); print('ok')
