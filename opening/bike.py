"""Theo's silver motorcycle for the student car park on Saturday (saturday.js carPark): the game's own superbike, as Siberia parks it
(../siberia/media/bike.bin, made by ../siberia/src/bike_extract.py from the bike race's mesh, without its maker's lettering), turned into the
courtyard's car format (../courtyard/src/car_export.py: 14 bytes a vertex, then the indices, opaque first and glass after) so that the quad draws it
like any parked car. Built standing on its side stand: the bars turned to the left, leaning to the left, a stand from the frame to the ground,
as ../siberia/bikes.js bike() builds it. Mesh axes as the cars': x right, y forward (nose), z up, tyres on z = 0. Nothing is written to disk."""
import json, math, struct
from pathlib import Path

LEAN, STEER = .17, .42

def kinds(c):
    """the bike's own colours and kinds (Siberia's bikes.glsl, Theo's paint) to the courtyard car shader's (k 0 plain, 1 matt, 2 bright metal, 3 dark gloss, 4 paint, 5 glass, 6 rear lamp)"""
    r, g, b, kd = c
    R, G, B = r / 255, g / 255, b / 255
    gold = R > .6 and .35 < G < .5 and B < .3
    seat = .45 < R < .56 and G < .3
    clip = lambda v: max(0, min(255, round(v * 255)))
    col = lambda rgb, k: (clip(rgb[0]), clip(rgb[1]), clip(rgb[2]), k)
    if gold: return col((.70, .42, .13), 3)          # Theo's bike: its forks and fittings bronze (vr 1 in bikes.glsl), base x .6 in k 3
    if kd == 0: return col((.03, .03, .035), 1) if seat else (r, g, b, 0)
    if kd == 1: return col((min(1, R / .8), min(1, G / .8), min(1, B / .8)), 1)
    if kd == 2 or kd == 7: return (r, g, b, 2)
    if kd == 3: return col((min(1, R / .6), min(1, G / .6), min(1, B / .6)), 3)
    if kd == 4: return (r, g, b, 4)
    if kd == 5: return col((.02, .027, .05), 3)
    if kd == 6: return col((.42, .02, .02), 6)
    return (r, g, b, 0)

def rot(p, ax, a):
    c, s = math.cos(a), math.sin(a); x, y, z = p
    if ax == 'z': return (x * c - y * s, x * s + y * c, z)
    if ax == 'y': return (x * c + z * s, y, -x * s + z * c)

def stand(top, foot, r=.013):
    """a square bar from top to foot, and a little pad under it"""
    d = [foot[i] - top[i] for i in range(3)]; L = math.sqrt(sum(v * v for v in d)); d = [v / L for v in d]
    a = (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)
    u = (d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]); ul = math.sqrt(sum(v * v for v in u)); u = [v / ul for v in u]
    w = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])
    V, I = [], []
    neg = lambda v: [-x for x in v]
    for n0, e0 in ((u, w), (w, neg(u)), (neg(u), neg(w)), (neg(w), u)):
        base = len(V)
        for end in (top, foot):
            for s in (-1, 1):
                V.append(([end[i] + n0[i] * r + e0[i] * r * s for i in range(3)], n0))
        I += [base, base + 2, base + 3, base, base + 3, base + 1]
    return V, I

def yard_bike(root):
    src = Path(root) / 'siberia' / 'media'
    index = json.loads((src / 'bike.json').read_text()); dat = (src / 'bike.bin').read_bytes()
    P, N, C, opaque, glass = [], [], [], [], []
    def lean(p): p = rot(p, 'y', -LEAN); return (p[0], p[1], p[2] + .085 * (1 - math.cos(LEAN)))
    for part in index:
        o, nv, nt = part['o'], part['v'], part['t']; at = part['at']; base = len(P)
        for i in range(nv):
            px, py, pz, nx, ny, nz, _, _, _, r, g, b, kd = struct.unpack_from('<3h3bB2H4B', dat, o + i * 18)
            p, n = (px / 9000, py / 9000, pz / 9000), (nx / 127, ny / 127, nz / 127)
            if part['steer']: p, n = rot(p, 'z', STEER), rot(n, 'z', STEER)
            p = (p[0] + at[0], p[1] + at[1], p[2] + at[2])
            P.append(lean(p)); N.append(rot(n, 'y', -LEAN))
            C.append((r, g, b, 5) if part['n'] == 'screen' else kinds((r, g, b, kd)))
        idx = struct.unpack_from('<%dH' % nt, dat, o + nv * 18)
        (glass if part['n'] == 'screen' else opaque).extend(base + j for j in idx)
    # the side stand, on the left: from under the frame to the ground (bikes.js), in these axes
    sv, si = stand((-.186, -.12, .333), (-.376, -.05, .02))
    sv2, si2 = stand((-.376, -.07, .012), (-.376, -.03, .012), .03)
    for V, I in ((sv, si), (sv2, si2)):
        base = len(P)
        for p, n in V: P.append(tuple(p)); N.append(tuple(n)); C.append((40, 40, 44, 3))
        opaque.extend(base + j for j in I)
    out = bytearray()
    for p, n, c in zip(P, N, C):
        out += struct.pack('<3h3bB4B', *(max(-32767, min(32767, round(v * 9000))) for v in p), *(max(-127, min(127, round(v * 126))) for v in n), 0, *c)
    out += struct.pack('<%dI' % len(opaque), *opaque) + struct.pack('<%dI' % len(glass), *glass)
    mn = [round(min(p[i] for p in P), 3) for i in range(3)]; mx = [round(max(p[i] for p in P), 3) for i in range(3)]
    return {'verts': len(P), 'opaque': [0, len(opaque)], 'glass': [len(opaque), len(glass)], 'min': mn, 'max': mx}, bytes(out)

if __name__ == '__main__':
    info, b = yard_bike(Path(__file__).resolve().parent.parent); print(info, len(b))
