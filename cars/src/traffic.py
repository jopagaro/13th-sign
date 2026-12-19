"""Moving street cars for the racing roads: saloon, offroad (the courtyard's parked saloon and 4x4 with turning, steering wheels and
road lamps) and taxi (a new long, upright American saloon with a lit roof sign).
Run: Blender --background --factory-startup --disable-autoexec --python traffic.py -- [saloon] [offroad] [taxi]
Writes ../media/<name>.json + .dat in the format of kit.export_car (see README)."""
import os, sys, json, struct, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import numpy as np, bpy
import parked_kit as K
from parked_kit import *

MATS.update({'lining': (0, (30, 28, 34)), 'doorcard': (0, (44, 38, 36)), 'hide': (0, (92, 78, 68)), 'sign': (7, (255, 214, 120)), 'ink': (0, (14, 12, 16)), 'cream': (1, (222, 214, 190)), 'cap': (3, (104, 104, 110)), 'taxi2': (1, (20, 19, 24)),
             'glow': (6, (255, 60, 30)), 'brakebar': (6, (150, 16, 12)), 'plate': (0, (150, 148, 140)), 'lens': (7, (196, 202, 210)), 'alloy': (3, (96, 97, 104)), 'chrome': (2, (112, 110, 112))})
_wheels = K.wheels


def wheels_apart(car, S):
    w = Car(); (hubcaps if S.get('hubcap') else _wheels)(w, S); car.wheel = w


K.wheels = wheels_apart


def hubcaps(car, S):
    """steel wheel with a pressed, slotted hubcap"""
    R, w, Rr, n = S['R'], S['tw'], S['Rr'], 28; s = R - Rr
    tyre = [(w/2 - 0.022, Rr - 0.004), (w/2 - 0.016, Rr + 0.012), (w/2, Rr + 0.42 * s), (w/2 - 0.003, R - 0.034), (w/2 - 0.022, R - 0.008),
            (w/2 - 0.05, R), (-w/2 + 0.04, R), (-w/2, R - 0.03), (-w/2 + 0.02, Rr - 0.004)]
    cap_ = [(w/2 - 0.004, 0), (w/2 - 0.004, 0.035), (w/2 - 0.018, 0.06), (w/2 - 0.03, 0.10), (w/2 - 0.016, Rr * 0.8), (w/2 - 0.012, Rr - 0.012), (w/2 - 0.02, Rr + 0.004)]
    for yc in S['axles']:
        c = np.array([S['track'] / 2, yc, R])
        car.lathe(c, tyre, n, 'tyre', mirror=True, angle=50); car.lathe(c, cap_, n, 'cap', mirror=True, angle=50)
        car.lathe(c, [(-w/2 + 0.04, 0), (-w/2 + 0.04, Rr - 0.028)], n, 'liner', mirror=True)
        for k in range(10):
            a = 2 * math.pi * k / 10; er = np.array([0, math.cos(a), math.sin(a)]); et = np.array([0, -math.sin(a), math.cos(a)]); p = c + X3 * (w/2 - 0.0145) + er * Rr * 0.72
            car.add([p - er * .026 - et * .012, p + er * .03 - et * .02 + X3 * .003, p + er * .03 + et * .02 + X3 * .003, p - er * .026 + et * .012], [(0, 1, 2, 3)], 'ink', mirror=True)


def text(car, txt, pos, size, U, V, mat, font='DIN Condensed Bold.ttf'):
    """flat lettering: U to the reader's right, V up"""
    d = bpy.data.curves.new('t', 'FONT'); d.body = txt; d.size = size; d.align_x = 'CENTER'; d.align_y = 'CENTER'; d.resolution_u = 2; d.fill_mode = 'FRONT'
    try: d.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/' + font)
    except Exception: pass
    ob = bpy.data.objects.new('t', d); bpy.context.scene.collection.objects.link(ob); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    U, V = np.array(U, float), np.array(V, float); vs = [np.array(pos) + U * v.co.x + V * v.co.y for v in me.vertices]; N = np.cross(U, V)
    F = []
    for p in me.polygons:
        f = list(p.vertices); n = np.cross(vs[f[1]] - vs[f[0]], vs[f[2]] - vs[f[0]]); F.append(f if n @ N > 0 else f[::-1])
    car.add(vs, F, mat); bpy.data.objects.remove(ob)


# ---------------------------------------------------------------- the parked cars, with lamps a following driver can read
def saloon_details(car, S, tub, gh):
    K.sedan_details(car, S, tub, gh)
    fr = frame(tub.on((0.68, -2.36, 0.885), yaw(152)), yaw(152))
    for v in (0.012, 0.038): car.decal(tub, fr, rect(-0.205, v, 0.205, v + 0.016, 0.006), 0.0065, 'glow', mirror=True)
    o = gh.on((0, -1.38, 1.2), Z3); f2 = frame(o, gh.nrm(o)); car.decal(gh, f2, rect(-0.20, 0.285, 0.20, 0.31, 0.008), 0.011, 'brakebar', facing=0.5)


def offroad_details(car, S, tub, gh):
    K.suv_details(car, S, tub, gh)


# ---------------------------------------------------------------- city taxi
def taxi_details(car, S, tub, gh):
    glazing(car, gh, FR_SIDE, [(0.80, 1.02), (0.22, 1.35), (-0.40, 1.395), (-1.02, 1.36), (-1.30, 1.06)], [0.03, 0.10, 0.2, 0.09, 0.04],
            [[(0, -0.03, True)], [(0, -0.12, False), (0, -0.98, True)], [(0, -1.03, False)]], 'chrome', mirror=True)
    o = gh.on((0, 0.62, 1.2), Z3); fr = frame(o, gh.nrm(o))
    glazing(car, gh, fr, [(-0.74, -0.34), (0.74, -0.34), (0.62, 0.35), (-0.62, 0.35)], [0.05] * 4, [[]], 'chrome', ins=0.012, facing=0.55)
    o = gh.on((0, -1.50, 1.2), Z3); fr = frame(o, gh.nrm(o))
    glazing(car, gh, fr, [(-0.71, -0.27), (0.71, -0.27), (0.60, 0.30), (-0.60, 0.30)], [0.06] * 4, [[]], 'chrome', ins=0.012, facing=0.5)
    car.decal(gh, fr, rect(-0.17, -0.235, 0.17, -0.205, 0.008), 0.011, 'brakebar', facing=0.4)
    wipers(car, tub, gh, (-0.62, -0.03), 0.58, 1.15)
    # front: wide egg-crate grille between two blocks of lamps
    gr = [(-0.36, 0.83), (0.36, 0.83), (0.34, 0.655), (-0.34, 0.655)]
    car.decal(tub, FR_FRONT, outline(gr, 0.03), 0.003, 'chrome', facing=0.25); car.decal(tub, FR_FRONT, outline(gr, 0.03, 0.016), 0.0055, 'black', facing=0.25)
    for z in (0.70, 0.742, 0.784): car.ribbon(tub, FR_FRONT, [(-0.325, z), (0, z), (0.325, z)], 0.010, 0.0085, 'satin', facing=0.25)
    for x in np.linspace(-0.27, 0.27, 7): car.ribbon(tub, FR_FRONT, [(x, 0.672), (x, 0.815)], 0.008, 0.0085, 'satin', facing=0.25)
    n = yaw(16, 8); fr = frame(tub.on((0.63, 2.5, 0.745), n), n); hl = [(-0.22, -0.085), (0.27, -0.085), (0.27, 0.08), (-0.22, 0.08)]
    car.decal(tub, fr, outline(hl, 0.025), 0.003, 'chrome', mirror=True); lens = outline(hl, 0.025, 0.012)
    car.decal(tub, fr, clip(lens, 0, 0.17, False), 0.0055, 'lens', mirror=True); car.decal(tub, fr, clip(lens, 0, 0.178, True), 0.0055, 'amber', mirror=True)
    lamp_pair(car, tub, fr, [(-0.02, 0.0)], 0.06)
    car.decal(tub, FR_FRONT, outline([(-0.55, 0.40), (0.55, 0.40), (0.50, 0.30), (-0.50, 0.30)], 0.03), 0.003, 'black', facing=0.15); plate(car, tub, FR_FRONT, 0.44)
    # bumper strips and flank moulding
    k = dict(facing=0.2, mirror=True)
    car.ribbon(tub, FR_FRONT, [(0.0, 0.60), (0.80, 0.60)], 0.035, 0.005, 'trim', **k); car.ribbon(tub, FR_REAR, [(0.0, 0.585), (0.82, 0.585)], 0.035, 0.005, 'trim', **k)
    car.ribbon(tub, FR_SIDE, [(1.06, 0.555), (0.0, 0.555), (-0.95, 0.555)], 0.05, 0.005, 'trim', **k)
    car.ribbon(tub, FR_SIDE, [(1.97, 0.60), (2.40, 0.60)], 0.035, 0.005, 'trim', **k); car.ribbon(tub, FR_SIDE, [(-1.86, 0.585), (-2.5, 0.585)], 0.035, 0.005, 'trim', **k)
    # rear: upright red lamps at the corners joined by a reflector band, the sight most players will get
    n = yaw(162); fr = frame(tub.on((0.73, -2.6, 0.83), n), n); tl = [(-0.24, -0.095), (0.20, -0.095), (0.20, 0.09), (-0.24, 0.09)]
    car.decal(tub, fr, outline(tl, 0.02), 0.003, 'ink', mirror=True); car.decal(tub, fr, outline(tl, 0.02, 0.010), 0.0055, 'tail', mirror=True)
    car.decal(tub, fr, rect(-0.215, -0.07, -0.08, -0.02, 0.008), 0.008, 'rlens', mirror=True)
    for v in (-0.045, 0.0, 0.045): car.ribbon(tub, fr, [(-0.07, v), (0.185, v)], 0.006, 0.008, 'ink', mirror=True)
    car.decal(tub, fr, rect(-0.06, 0.008, 0.185, 0.038, 0.006), 0.0075, 'glow', mirror=True)
    car.decal(tub, FR_REAR, rect(-0.46, 0.775, 0.46, 0.895, 0.015), 0.003, 'ink', facing=0.3)
    car.decal(tub, FR_REAR, rect(0.19, 0.79, 0.445, 0.88, 0.01), 0.0055, 'taildk', facing=0.3, mirror=True); plate(car, tub, FR_REAR, 0.765)
    car.ribbon(tub, FR_REAR, [(0, 0.93), (0.40, 0.93)], 0.02, 0.005, 'chrome', **k)
    car.lathe(np.array([0.52, -2.50, 0.29]), [(-0.02, 0.024), (0.08, 0.028), (0.08, 0.035), (-0.02, 0.035)], 12, 'satin', axis='-y')
    # shut lines
    wl = 0.008; o = 0.0025
    for L in ([(0.86, 1.0), (0.84, 0.60), (0.82, 0.25)], [(-0.075, 1.0), (-0.075, 0.25)], [(-1.14, 1.03), (-1.12, 0.80), (-1.0, 0.60), (-0.93, 0.42), (-0.91, 0.25)], [(0.82, 0.25), (-0.91, 0.25)]):
        car.ribbon(tub, FR_SIDE, L, wl, o, 'ink', **k)
    car.ribbon(tub, FR_TOP, [(0.76, 0.98), (0.755, 1.7), (0.72, 2.25), (0.64, 2.38), (0.36, 2.42), (0.0, 2.43)], wl, o, 'ink', **k)
    car.ribbon(tub, FR_TOP, [(0.74, -1.80), (0.73, -2.35), (0.71, -2.48)], wl, o, 'ink', **k)
    handle(car, tub, 0.09, 0.93, 'trim'); handle(car, tub, -0.92, 0.94, 'trim')
    h = tub.on((0.95, 0.76, 0.95), X3); mirror_unit(car, np.array([h[0] + 0.035, 0.76, 1.09]), (0.10, 0.05, 0.066), (h[0] - 0.06, 0.78, 1.02), 'paint')
    # livery: two rows of chequers along the belt and a fleet number on the rear wing
    for r in range(2):
        for i in range(44):
            y0 = 0.99 - i * 0.046
            if (i + r) % 2 == 0 and y0 - .046 > -1.02: car.decal(tub, FR_SIDE, rect(y0 - 0.046, 0.765 + r * .046, y0, 0.811 + r * .046), 0.003, 'ink', facing=0.3, mirror=True)
    for sd in (1, -1):
        p = tub.on((sd * .95, -1.95, .80), X3 * sd) + X3 * sd * .006; text(car, '7M13', p, .17, (0, sd, 0), (0, 0, 1), 'ink')
        p = tub.on((sd * .95, .43, .665), X3 * sd) + X3 * sd * .006; text(car, 'HARBOR CAB', p, .12, (0, sd, 0), (0, 0, 1), 'ink')
    p = tub.on((.0, -2.16, 2), Z3)
    # roof sign: a lit loaf on a black foot, lettered front and back
    c = gh.on((0, -0.18, 3), Z3)
    car.box(c + Z3 * .012, (.62, .20, .04), 'trim')
    sh = []; hx, hy, hz = .28, .085, .155
    for z, sx, sy in ((.03, 1, 1), (.11, .97, .86), (.145, .93, .66), (.155, .88, .45)):
        sh.append([c + np.array([x * sx, y * sy, z]) for x, y in rpoly([(hx, -hy), (hx, hy), (-hx, hy), (-hx, -hy)], .035, 3, True)])
    m = len(sh[0]); V = np.array([q for r in sh for q in r]); F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(3) for j in range(m)] + [tuple(3 * m + j for j in range(m))]
    car.add(V, F, 'sign', angle=50)
    for sd in (1, -1): text(car, 'TAXI', c + np.array([0, sd * .0865, .076]), .115, (-sd, 0, 0), np.array([0, -sd * .13, 1]), 'ink', 'Arial Black.ttf')
    a = gh.on((.25, -1.05, 3), Z3); car.box(a + Z3 * .22, (.006, .006, .46), 'ink')


TAXI = dict(
    name='taxi', paint=(232, 160, 14), paintkind=1, yR=-2.62, yF=2.54, step=0.115, hubcap=True,
    zt=prof([(-2.62, 0.56), (-2.60, 0.70), (-2.565, 1.0), (-1.80, 1.045), (-0.9, 1.04), (0.4, 1.02), (1.05, 1.015), (1.80, 0.965), (2.46, 0.865), (2.52, 0.66), (2.54, 0.55)],
            [0.03, 0.05, 0.12, 0.3, 0.3, 0.25, 0.3, 0.07, 0.04]),
    zb=prof([(-2.62, 0.48), (-2.605, 0.35), (-2.45, 0.29), (-1.9, 0.23), (2.0, 0.22), (2.42, 0.23), (2.52, 0.29), (2.54, 0.45)], [0.03, 0.06, 0.15, 0.1, 0.05, 0.03]),
    crown=spl([(-2.62, 0.0), (-2.5, 0.02), (-1.9, 0.028), (-1.0, 0.035), (1.05, 0.035), (1.8, 0.045), (2.38, 0.04), (2.5, 0.02), (2.54, 0)]),
    Xb=spl([(-2.62, 0.935), (-1.4, 0.972), (0, 0.972), (1.6, 0.968), (2.54, 0.93)]), tuck=0.06, tum=0.030, fw=0.6, d1=0.07, d3=0.04,
    arches=[(1.50, 0.343, 0.388), (-1.41, 0.343, 0.388)], wellx=0.52, axles=[1.50, -1.41], track=1.63, R=0.343, tw=0.225, Rr=0.225, discr=0.17,
    gy=(-2.02, 1.12), gstep=0.11, gextra=[0.30, -1.18],
    gzr=prof([(-2.02, 0.96), (-1.20, 1.43), (-0.40, 1.475), (0.28, 1.43), (1.12, 0.90)], [0.20, 0.4, 0.16]),
    gx=spl([(-2.02, 0.80), (-1.2, 0.86), (-0.3, 0.88), (0.6, 0.87), (1.12, 0.82)]), gcrown=spl([(-2.02, 0.06), (-1.2, 0.05), (-0.3, 0.032), (0.3, 0.045), (1.12, 0.09)]),
    gsink=0.05, gtan=0.42, gfil=0.07, details=taxi_details)
TAXI['X'] = lambda y: TAXI['Xb'](y) * cap((2.54 - y) / 0.36, 2.8) * cap((y + 2.62) / 0.30, 3.0)

SALOON = dict(K.SEDAN, name='saloon', details=saloon_details)
OFFROAD = dict(K.SUV, name='offroad', details=offroad_details)
OFFROAD['X'], SALOON['X'] = K.SUV['X'], K.SEDAN['X']
LAMPS = dict(saloon=dict(head=(.64, 2.30, .735), tail=(.68, -2.40, .885)), offroad=dict(head=(.70, 2.33, .985), tail=(.80, -2.36, 1.0)), taxi=dict(head=(.62, 2.46, .745), tail=(.73, -2.58, .83)))


def cabin(car, S):
    """what one sees through the windows when they are open: dark lining, seats, dash and steering wheel (only drawn with ROUTE people:true)"""
    c = Car(); C = S['cabin']; V, F, mats, N, ang = car.chunks[car.gh_chunk]; V = np.array(V, float); N = np.array(N, float)
    c.add(V - N * .016, [f[::-1] for f in F], 'lining', angle=60)
    (x, y0, y1, z0, z1), (dx, dy, dz) = C['box'], C['seat']; P = [(sx * x, y, z) for z in (z0, z1) for sx, y in ((-1, y0), (1, y0), (1, y1), (-1, y1))]
    c.add(P, [(0, 1, 2, 3)], 'under'); c.add(P, [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], 'doorcard')
    def pad(o, sz, tilt=0.0, mat='hide', k=.3):
        """a cushion: a box with rounded edges, leaning back by `tilt`"""
        sx, sy, sz = np.array(sz) / 2; R = []; ca, sa = math.cos(tilt), math.sin(tilt)
        for w, h in ((.80, -1), (.97, -.82), (1, -.3), (1, .3), (.97, .82), (.78, 1)):
            R.append([np.array(o) + np.array([a, b * ca - h * sz * sa, b * sa + h * sz * ca]) for a, b in rpoly([(sx * w, -sy * w), (sx * w, sy * w), (-sx * w, sy * w), (-sx * w, -sy * w)], k * min(sx, sy), 2, True)])
        m = len(R[0]); Q = [q for r in R for q in r]; c.add(Q, [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(5) for j in range(m)] + [tuple(5 * m + j for j in range(m))], mat, angle=70)
    for s in (-1, 1):
        o = np.array([s * (.338 - dx * 1), -.40 + dy, .74 + dz]); pad(o, (.50, .13, .60), .22); pad(o + [0, -.055, .315], (.24, .08, .11), .12); pad(o + [0, .30, -.30], (.50, .52, .14))
    if C['rear'] is not None: pad((0, C['rear'], .74 + dz), (1.22, .14, .56), .28)
    pad((0, y1 - .16, z1 - .10), (2 * x - .04, .42, .24), 0, 'trim', .2); w = np.array([-.337 + dx, .331 + dy, .817 + dz]); pad(w + [0, .14, .00], (.34, .24, .13), 0, 'trim')
    n = 24; ring = [w + .172 * (math.cos(a) * np.array([1., 0, 0]) + math.sin(a) * np.array([0, .38, .925])) for a in np.arange(n) * 2 * math.pi / n]; ax = np.array([0, .925, -.38]); Q = []
    for p in ring:
        e = unit(p - w)
        for k in range(6): Q.append(p + .0135 * (math.cos(k * math.pi / 3) * e + math.sin(k * math.pi / 3) * ax))
    c.add(Q, [(i * 6 + k, ((i + 1) % n) * 6 + k, ((i + 1) % n) * 6 + (k + 1) % 6, i * 6 + (k + 1) % 6) for i in range(n) for k in range(6)], 'trim', angle=80)
    for a in (.1, math.pi - .1, -math.pi / 2): e = math.cos(a) * np.array([1., 0, 0]) + math.sin(a) * np.array([0, .38, .925]); t = np.cross(e, ax); c.add([w - t * .02, w + e * .165 - t * .012, w + e * .165 + t * .012, w + t * .02], [(0, 1, 2, 3)], 'satin')
    return c


def tris(car):
    """chunks -> list of (9-float positions, normals, kind, rgb) per triangle"""
    out = []
    for V, F, mats, N, angle in car.chunks:
        V = np.asarray(V, float); me = bpy.data.meshes.new('x'); me.from_pydata(V.tolist(), [], [list(f) for f in F]); me.update()
        me.polygons.foreach_set('use_smooth', [True] * len(F)); me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(angle)
        if N is not None: me.normals_split_custom_set_from_vertices([tuple(unit(n)) for n in N])
        me.calc_normals_split(); me.calc_loop_triangles()
        for t in me.loop_triangles: out.append(([V[i] for i in t.vertices], [unit(n) for n in t.split_normals], *MATS[mats[t.polygon_index]]))
        bpy.data.meshes.remove(me)
    return out


def save(name, S, car):
    parts = [dict(n='STREET • ' + name, p=-1, m=[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0])]; blob = b''; total = 0

    def pack(part, T, org=(0, 0, 0)):
        nonlocal blob, total
        for key, want in (('s', False), ('g', True)):
            vs = {}; ix = []
            for P, N, k, c in T:
                if (k == 5) != want: continue
                q = np.round((np.array(P) - org) * 9000).astype(int)
                if not np.abs(np.cross(q[1] - q[0], q[2] - q[0])).sum(): continue
                for p, n in zip(q, N): ix.append(vs.setdefault(struct.pack('<hhhbbbBHHBBBB', *map(int, p), *(int(round(a * 126)) for a in n), 0, 0, 65535, *c, k), len(vs)))
            if ix:
                assert len(vs) < 65536; part[key] = [len(blob), len(vs), len(ix)]; blob += b''.join(vs) + struct.pack('<%dH' % len(ix), *ix); total += len(ix) // 3
    body = dict(n='Street • body', p=0, m=parts[0]['m']); parts.append(body); pack(body, tris(car)); W = tris(car.wheel); opt = {}
    for key, c in (('blinds', car.blinds), ('cabin', cabin(car, S))): opt[key] = len(parts); q = dict(n='Street • ' + key, p=1, m=parts[0]['m']); parts.append(q); pack(q, tris(c))
    for sx in (-1, 1):
        for yc, end in zip(S['axles'], ('front', 'rear')):
            o = np.array([sx * S['track'] / 2, yc, S['R']]); T = [t for t in W if t[0][0][0] * sx > 0 and abs(t[0][0][1] - yc) < 1]
            parts.append(dict(n='Hub • ' + end, p=0, m=[1, 0, 0, 0, 1, 0, 0, 0, 1, *map(float, o.round(4))])); w = dict(n='Street • wheel', p=len(parts) - 1, m=parts[0]['m']); parts.append(w); pack(w, T, o)
    L = {k: [[s * x, y, z] for s in (-1, 1)] for k, (x, y, z) in LAMPS[name].items()}
    P = np.array([p for t in tris(car) for p in t[0]]); size = [round(float(P[:, i].max() - P[:, i].min()), 2) for i in (0, 1)] + [round(float(P[:, 2].max()), 2)]
    meta = dict(title=name, wheelR=S['R'], wheelbase=S['axles'][0] - S['axles'][1], size=size, lamps=L, name=name, tris=total, bytes=len(blob), optional=opt, hide=['cabin'], seat=S['cabin']['seat'], parts=parts)
    med = os.path.join(os.path.dirname(HERE), 'media'); open(os.path.join(med, name + '.dat'), 'wb').write(blob); json.dump(meta, open(os.path.join(med, name + '.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
    print('EXPORT', name, 'tris', total, 'bytes', len(blob), 'size', size)


SALOON['cabin'] = dict(box=(.72, -1.35, .92, .36, .985), seat=(-.045, .02, .08), rear=-1.02)
OFFROAD['cabin'] = dict(box=(.80, -1.60, .95, .50, 1.13), seat=(-.075, .04, .36), rear=-.98)
TAXI['cabin'] = dict(box=(.76, -1.45, .90, .36, 1.0), seat=(-.06, .0, .105), rear=-1.10)
ALL = dict(saloon=SALOON, offroad=OFFROAD, taxi=TAXI)
for name in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []) or list(ALL): save(name, ALL[name], K.build(ALL[name]))
