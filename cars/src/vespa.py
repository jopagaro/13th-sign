# A parked Italian scooter for the Piazza in Little Italy (fix-libra, polish 23 Dec 2026). No marque, no badges: the classic shape.
#   steel monocoque with the two round-hipped side cowls, a flat floorboard with rubber strips, a curved legshield with a chrome edge and a horn
#   grille on its tie, the handlebar casing with a round headlamp, chrome bars and round mirrors, a long two-up saddle, a chrome rack, a deep
#   rounded front mudguard over a 10-inch wheel on its single-sided arm, split silver rims, a centre stand and the silencer under the right cowl.
# Built on the rig of the 996 (game/media/3d.dat, root 20) like cars/src/bikes.py, so it parks as a kit bike (PARKED {mesh:'vespa'}); its
# wheels are smaller than the rig's, so each wheel and the mudguard sit offset from the rig's axles (rear axle y -.59, front y +.59, r .205).
# The paint is material 4, so every parked one takes its own colour (paint in PARKED).
#   python3 cars/tools/nobpy.py cars/src/vespa.py            -> cars/media/vespa.json + .dat
import os, sys, struct, json
HERE = os.path.dirname(os.path.abspath(__file__))
for _s in ('core', 'bikekit'): exec(compile(open(os.path.join(HERE, _s + '.py')).read(), _s + '.py', 'exec'))

PAINT = BM('Scooter paint', 'a9d6c4', .34, 4)
RIM = BM('Scooter rim', 'b7bac0', .5, 3)
RUB = BM('Floor rubber', '141416', .03, 0)
GRILLE = BM('Horn grille', '6c6e73', .45, 3)
TAIL = BM('Tail lens', 'a3150f', .4, 6)
WR, RR, AX = .205, .127, .59          # wheel radius, rim radius, axles at y +-AX
RIG_AX, RIG_Z = .704, .304


def shift(n0, d):
 d = V(d)
 for i in range(n0, len(B.v)): B.v[i] = V(B.v[i]) + d


# ---------------------------------------------------------------- wheels (local origin: the rig's axle)
def scooter_wheel(front):
 n0 = len(B.v)
 tyre(.052, WR, RR, 44, 8, front)
 wheel_face(RR, .052, 5, 'blade', 1, RIM, RIM, 40, .004, .042)
 # the split rim's bolts round the hub, and a chrome hub cap
 for k in range(5):
  a = T * k / 5 + .3; ball((.03, .072 * cos(a), .072 * sin(a)), (.006, .008, .008), polish, 8, 4)
 ball((.034, 0, 0), (.012, .034, .034), polish, 14, 6)
 shift(n0, (0, (-AX + RIG_AX) if front else (AX - RIG_AX), WR - RIG_Z))


# ---------------------------------------------------------------- the front: mudguard and arm (local origin: the rig's front axle)
def front_end():
 n0 = len(B.v); c = V((0, AX, WR))
 rows = []; inner = []
 for i in range(19):
  a = lerp(-.55, 2.05, i / 18)                       # from behind the top of the wheel round to low in front
  row = []
  for j in range(11):
   ph = lerp(-pi / 2, pi / 2, j / 10); x = .108 * sin(ph); rad = WR + .028 + .036 * cos(ph) ** .7
   row.append(c + V((x, sin(a) * rad, cos(a) * rad)))
  rows.append(row); inner.append([c + V((q.x * .97, (q - c).y * .975, (q - c).z * .975)) for q in row])
 grid(rows, PAINT); grid(inner, satin, rev=True)
 # its chrome crest on the nose
 path3([c + V((0, sin(a) * (WR + .066), cos(a) * (WR + .066))) for a in (.35, .75, 1.15, 1.5)], .007, polish, 6)
 # the single-sided arm on the left, the damper beside it
 tube(c + V((-.075, -.02, .02)), c + V((-.075, -.05, .36)), .028, PAINT, 12)
 tube(c + V((-.072, -.13, .08)), c + V((-.072, -.06, .34)), .016, satin, 10)
 ring(c + V((-.072, -.10, .21)), V((0, .2, .93)), .024, .004, spring_m, 12, 4)
 tube(c + V((-.05, 0, 0)), c + V((-.09, 0, 0)), .03, polish, 12)
 shift(n0, (0, -RIG_AX, -RIG_Z))


# ---------------------------------------------------------------- the body (frame coordinates)
# station: (y, top z, top x, widest x, height of widest, lower edge z, lower edge x)
COWL = [(-.90, .70, .00, .05, .66, .60, .03), (-.86, .735, .03, .13, .62, .44, .07), (-.76, .75, .07, .22, .53, .31, .11),
        (-.60, .755, .095, .27, .47, .265, .135), (-.42, .75, .10, .275, .45, .26, .14), (-.27, .72, .095, .25, .45, .275, .135),
        (-.17, .65, .08, .20, .45, .30, .12), (-.11, .55, .06, .14, .42, .31, .10), (-.05, .45, .04, .10, .37, .30, .08), (-.01, .37, .0, .06, .33, .30, .05)]


def legshield():
 def pt(x, z, back=0):
  k = x / .25; y = .44 + .055 * (1 - k * k) - .085 * (z - .28) - back
  return V((x * (1 - .14 * sat((z - .6) / .4)), y, z))
 def top(x): return 1.03 - .12 * (abs(x) / .25) ** 4
 cols = [lerp(-.25, .25, i / 16) for i in range(17)]
 rows = [[pt(x, lerp(.29, top(x), j / 12)) for x in cols] for j in range(13)]
 back = [[pt(x, lerp(.29, top(x), j / 12), .014) for x in cols] for j in range(13)]
 grid(rows, PAINT, rev=True); grid(back, PAINT)
 # the chrome beading round its edge
 edge = [rows[j][0] for j in range(13)] + [rows[12][i] for i in range(17)] + [rows[j][16] for j in range(12, -1, -1)]
 path3([q + V((0, .006, 0)) for q in edge], .0075, polish, 6)
 # the tie down its middle with the horn grille
 ball(pt(0, .74) + V((0, .03, 0)), (.05, .028, .21), PAINT, 16, 10)
 ball(pt(0, .84) + V((0, .052, 0)), (.034, .010, .05), GRILLE, 14, 6)
 for z in (.815, .835, .855, .875): tube(pt(-.03, z) + V((0, .062, 0)), pt(.03, z) + V((0, .062, 0)), .003, polish, 5)


def headset():
 c = V((0, .40, 1.10))
 ball(c, (.135, .115, .068), PAINT, 20, 10, R(x=-.12))
 ball(c + V((0, -.02, .055)), (.10, .075, .02), satin, 16, 6)                      # the speedometer's dark top
 ball(c + V((0, -.03, .072)), (.035, .02, .006), dial_m, 12, 4)
 # the headlamp in its nose: chrome rim and lens
 ring(c + V((0, .10, .005)), Y, .060, .011, polish, 28, 6)
 ball(c + V((0, .104, .005)), (.058, .016, .058), lensc, 18, 8)
 # the steering column down to the mudguard
 tube(c + V((0, .07, -.05)), V((0, .56, .47)), .034, PAINT, 14)
 # bars, grips, levers, mirrors
 for s in (-1, 1):
  tube(c + V((s * .12, -.01, .01)), V((s * .30, .39, 1.115)), .013, polish, 10)
  tube(V((s * .30, .39, 1.115)), V((s * .40, .385, 1.11)), .019, satin, 12)
  path3([(s * .16, .43, 1.13), (s * .27, .46, 1.12), (s * .35, .44, 1.105)], .005, polish, 5)
  tube(V((s * .20, .41, 1.14)), V((s * .29, .43, 1.29)), .006, polish, 6)
  ring(V((s * .295, .43, 1.33)), Y, .046, .006, polish, 20, 4); disc((s * .295, .429, 1.33), Y, .044, glass, 18)


def floor():
 box((0, .13, .285), (.34, .52, .035), PAINT)
 for x in (-.12, -.06, 0, .06, .12): box((x, .13, .305), (.022, .46, .008), RUB)
 for s in (-1, 1): box((s * .171, .13, .29), (.012, .52, .03), polish)
 # the floor's tunnel up into the cowls, and the skirt under it
 box((0, .13, .245), (.30, .50, .05), satin)


def rear():
 skin(COWL, PAINT, 34, .7, 9)
 # the top between the cowls under the saddle, closed
 ys = [lerp(-.88, -.02, i / 16) for i in range(17)]; grid([[V((-lofty(COWL, y, 2) - .002, y, lofty(COWL, y, 1))) for y in ys], [V((lofty(COWL, y, 2) + .002, y, lofty(COWL, y, 1))) for y in ys]], PAINT)
 # chrome strakes along the cowls
 for s in (-1, 1): path3([on_side(COWL, s, y, .43, .004, .7) for y in (-.74, -.62, -.48, -.34, -.24)], .005, polish, 5)
 # the saddle, its piping, and the chrome rack behind it
 ball((0, -.43, .79), (.15, .37, .062), seat_m, 22, 10, R(x=.03), .8)
 for s in (-1, 1): path3([(s * .13, -.72, .80), (s * .12, -.86, .80), (s * .06, -.92, .80)], .009, polish, 6)
 path3([(-.06, -.92, .80), (0, -.93, .80), (.06, -.92, .80)], .009, polish, 6)
 for x in (-.05, .05): tube((x, -.74, .805), (x, -.90, .805), .006, polish, 6)
 tail_light(-.905, .69, .05, .02)
 # engine and silencer under the right cowl, the centre stand
 box((.11, -.55, .22), (.10, .34, .16), caseb)
 tube((.13, -.38, .16), (.15, -.82, .22), .055, satin, 16); tube((.15, -.82, .22), (.15, -.88, .23), .018, polish, 10)
 for s in (-1, 1): tube((s * .10, -.10, .27), (s * .14, -.18, .012), .011, polish, 8)
 tube((-.15, -.185, .012), (.15, -.185, .012), .011, polish, 8)


def body():
 rear(); floor(); legshield(); headset()


# ---------------------------------------------------------------- export (as bikes.py)
def specs():
 names = 'metal:2 polish:2 iron:3 gold:3 cherry:4 scarlet:4 glass:5 redlight:6 amber:7 lamp:7 leather:8'.split()
 d = {globals()[k]: int(v) for k, v in (n.split(':') for n in names) if k in globals()}; d.update(EXTRA_SPECS); return d


def pack_mesh(o, SP):
 d = o.data; d.calc_loop_triangles(); d.calc_normals_split(); out = {}
 def matinfo(m):
  c = [int(255 * sat((1.055 * t ** (1 / 2.4) - .055))) for t in m.diffuse_color[:3]]
  return (*c, SP.get(m, 1 if m == carbon else 0))
 for trans in (False, True):
  vs = {}; ind = []
  for tri in d.loop_triangles:
   m = d.materials[tri.material_index]
   if (m == glass) != trans: continue
   col = matinfo(m)
   for k in tri.loops:
    l = d.loops[k]; co = d.vertices[l.vertex_index].co
    q = struct.pack('<hhhbbbBHHBBBB', *(int(j * 9000) for j in co), *(int(j * 126) for j in l.normal), 0, 0, 65535, *col)
    ind.append(vs.setdefault(q, len(vs)))
  if ind:
   assert len(vs) < 65536, (o.name, len(vs))
   out['g' if trans else 's'] = (b''.join(vs), struct.pack('<%dH' % len(ind), *ind), len(vs), len(ind))
 return out


def build(name='vespa'):
 makecol('BIKE • ' + name)
 root = pivot('BIKE • ' + name)
 scooter_wheel(False); w24 = done(name + ' • rear wheel', root)
 scooter_wheel(True); w25 = done(name + ' • front wheel', root)
 front_end(); f26 = done(name + ' • mudguard and arm', root)
 body(); b27 = done(name + ' • body', root)
 SP = specs(); parts = [dict(n=root.name, p=-1, m=[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0])]; blob = b''; tris = 0
 for r, o in ((24, w24), (25, w25), (26, f26), (27, b27)):
  q = dict(n=o.name, p=0, m=[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], r=r)
  for k, (v, ix, nv, ni) in pack_mesh(o, SP).items():
   q[k] = [len(blob), nv, ni]; blob += v + ix; tris += ni // 3
  parts.append(q)
 med = os.path.join(os.path.dirname(HERE), 'media')
 meta = dict(title='Italian scooter', kind='bike', name=name, wheelR=.304, wheelbase=1.408, size=[.82, 1.86, 1.42],
             lamps=dict(head=[[0, .51, 1.105]], tail=[[0, -.91, .69]]), tris=tris, bytes=len(blob), parts=parts)
 open(os.path.join(med, name + '.dat'), 'wb').write(blob); json.dump(meta, open(os.path.join(med, name + '.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
 print('EXPORT', name, 'tris', tris, 'bytes', len(blob), {p['n']: p.get('s', [0, 0, 0])[2] // 3 for p in parts[1:]})


build()
