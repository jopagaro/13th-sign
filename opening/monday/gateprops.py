"""Monday morning at the gates (../monday.js, step gates): Pembroke's folding chair and his blanket at the Lodge Gate, the blanket folded on the seat once he
has got up, and the two iron leaves of the service gate in the car park's west wall, which Mr. Briggs unlocks. Small meshes in the courtyard's car format
(../quadprops.py, ../../courtyard/src/car_export.py), so the quad draws them like its parked cars and they throw shadows. Axes as the cars': x right,
y forward, z up, heights built in. Nothing is written to disk."""
import math
from quadprops import pack, box

CANVAS, WOOD, WOOL, WOOL2, IRON = (54, 66, 44, 1), (92, 62, 36, 1), (96, 30, 28, 1), (40, 58, 40, 1), (34, 34, 34, 3)


def rod(V, I, a, b, r, c):
    """a square rod from a to b (both on the ground plan or leaning), r its half thickness"""
    ax, ay, az = a; bx, by, bz = b
    dx, dy, dz = bx - ax, by - ay, bz - az; L = math.sqrt(dx * dx + dy * dy + dz * dz) or 1
    d = (dx / L, dy / L, dz / L)
    u = (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)
    s = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]); l = math.sqrt(sum(x * x for x in s)); s = tuple(x / l for x in s)
    t = (d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0])
    P = lambda p, i, j: tuple(p[k] + (s[k] * i + t[k] * j) * r for k in range(3))
    corners = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
    for k in range(4):
        i0, j0 = corners[k]; i1, j1 = corners[(k + 1) % 4]
        n = tuple(s[m] * (i0 + i1) / 2 + t[m] * (j0 + j1) / 2 for m in range(3)); nl = math.sqrt(sum(x * x for x in n)) or 1; n = tuple(x / nl for x in n)
        q = [P(a, i0, j0), P(a, i1, j1), P(b, i1, j1), P(b, i0, j0)]
        o = len(V); V += [(p, n, c) for p in q]; I += [o, o + 1, o + 2, o, o + 2, o + 3]


def chair():
    """a wooden folding camp chair, canvas seat and back, facing +y; the seat 0.45 m up"""
    V, I = [], []
    W, D, Z = .27, .22, .45
    for sx in (-1, 1):
        rod(V, I, (sx * W, -D, 0), (sx * W, D, Z), .016, WOOD)            # the X of each side
        rod(V, I, (sx * W, D, 0), (sx * W, -D, Z), .016, WOOD)
        rod(V, I, (sx * W, -D, Z - .02), (sx * W, -D - .03, .92), .016, WOOD)    # the back posts
        box(V, I, sx * W - .025, -D - .02, .64, sx * W + .025, D + .03, .67, WOOD)   # arms
        rod(V, I, (sx * W, D, Z), (sx * W, D + .01, .65), .014, WOOD)
    box(V, I, -W, -D, Z - .01, W, D, Z + .012, CANVAS)                       # the seat, a little slack
    box(V, I, -W, -D - .045, .66, W, -D - .025, .9, CANVAS)                  # the back
    for y in (-D, D): rod(V, I, (-W, y, Z), (W, y, Z), .012, WOOD)
    return pack(V, I)


def lap():
    """his blanket over his knees while he sits: across the thighs, then down over the shins to a hand above the ground"""
    V, I = [], []
    box(V, I, -.29, -.05, .55, .29, .40, .60, WOOL)
    box(V, I, -.30, .38, .14, .30, .43, .60, WOOL)
    for k in range(6):                                                       # a darker check in the weave
        x = -.26 + k * .104
        box(V, I, x, -.052, .601, x + .022, .40, .603, WOOL2); box(V, I, x, .431, .14, x + .022, .433, .6, WOOL2)
    return pack(V, I)


def folded():
    """the same blanket folded in four on the seat of the chair"""
    V, I = [], []
    box(V, I, -.2, -.16, .457, .2, .14, .53, WOOL)
    for k in range(4):
        x = -.17 + k * .1
        box(V, I, x, -.162, .457, x + .02, .142, .532, WOOL2)
    return pack(V, I)


def leaf():
    """one leaf of the service gate: hinged at the origin, 1.2 m along +x, 1.9 m high; bars, three rails and spear heads, plain black iron"""
    V, I = [], []
    L, H = 1.18, 1.9
    box(V, I, 0, -.03, 0, .05, .03, H + .05, IRON); box(V, I, L - .05, -.03, 0, L, .03, H, IRON)
    for z in (.1, .95, H - .1):
        box(V, I, 0, -.025, z - .025, L, .025, z + .025, IRON)
    x = .14
    while x < L - .06:
        box(V, I, x - .012, -.012, .05, x + .012, .012, H, IRON)
        box(V, I, x - .022, -.022, H, x + .022, .022, H + .05, IRON); box(V, I, x - .01, -.01, H + .05, x + .01, .01, H + .11, IRON)
        x += .12
    rod(V, I, (.05, 0, .14), (L - .05, 0, H - .14), .014, IRON)              # the brace
    box(V, I, L - .09, -.05, .98, L - .02, .05, 1.06, IRON)                  # the lock box where the two leaves meet
    return pack(V, I)


def monday_props():
    return {'campchair': chair(), 'lapblanket': lap(), 'foldblanket': folded(), 'gateleaf': leaf()}


if __name__ == '__main__':
    for k, (i, b) in monday_props().items(): print(k, i['verts'], len(b))
