# Motorcycle kit: wheels, forks, frames, engines and lofted bodywork for the race bikes. Runs after core.py (game/src or cars/src) in
# the same namespace, as the car kit does. Units metres, +Y forward, +Z up, origin on the ground at mid wheelbase (the rig of 3d.dat, root 20).
# Every bike shares the rider's contact points of racekit (bike.js riderPose, rider.js): hips (0,-.303,.861), grips (±.265,.361,.917),
# pegs (±.227,-.301,.475), wheel radius .304, axles at y ±.704; and the parts of the rig:
#   24 rear wheel   (spins; local origin at the rear axle, axle along X)
#   25 front wheel  (spins; local origin at the front axle)
#   26 forks        (steers; local origin at the front axle)
#   27 body         (frame coordinates: everything else)
# moto996.py makes the rig's own (Vera's 996, the player's bike); bikes.py makes the others as cars/media/<name>.json/.dat whose parts say
# which rig part they stand in for (r), so engine.js keeps the rig's poses, lean and rider.
EXTRA_SPECS = {}
def BM(name, c, spec, mid, glow=0):
 m = material(name, c, spec, glow=glow) if not glow else neon(name, c, glow)
 EXTRA_SPECS[m] = mid; return m
# material ids as engine.js reads them: 0 matte/rubber, 1 enamel, 2 chrome, 3 satin metal, 4 paint, 5 glass, 6 tail lamp, 7 head lamp, 8 leather
tread = BM('Tyre tread', '07070a', .01, 0)
wall = BM('Tyre wall', '17161b', .02, 0)
disc_m = BM('Brake disc', '8a8c90', .5, 3)
brembo = BM('Caliper gold', 'c08a2a', .35, 3)
caseb = BM('Engine cases', '2b2c31', .25, 3)
head_m = BM('Cylinder heads', '6e6f74', .35, 3)
alu = BM('Aluminium frame', '9fa2a8', .45, 3)
anod = BM('Anodised black', '17181c', .3, 1)
satin = BM('Satin black', '101114', .12, 1)
lensc = BM('Lamp lens', 'c9ced6', .6, 2)
steel = BM('Brushed steel', '86888e', .55, 3)
seat_m = BM('Seat', '17171b', .04, 8)
chain_m = BM('Chain', '3a3a3e', .3, 3)
dial_m = BM('Dial face', 'e8e4da', .05, 0)
spring_m = BM('Shock spring', 'd8a019', .3, 3)
rad_m = BM('Radiator', '0e0f12', .1, 0)
TRELLIS = BM('Trellis red', 'b4161e', .3, 1)
TLC = BM('Tail lamp core', 'ff3a22', 0, 6, glow=1.6)
EXTRA_SPECS.update({tire: 0, blk: 0})


def disc(c, axis, r, m, n=16, r2=0):
 # filled circle (or ring) facing axis at c
 c = V(c); w = V(axis).normalized(); u, v = perp(w)
 if r2: grid([[c + (u * cos(i * T / n) + v * sin(i * T / n)) * q for i in range(n + 1)] for q in (r2, r)], m, smooth=False)
 else: B.patch([c + (u * cos(i * T / n) + v * sin(i * T / n)) * r for i in range(n)], [tuple(range(n))], m, False)


def lofty(st, y, k):
 # monotone spline through the stations' column k at y (as moto.py)
 def m(i):
  a = st[max(0, i - 1)]; p = st[i]; b = st[min(len(st) - 1, i + 1)]; g = (b[k] - a[k]) / (b[0] - a[0])
  for u, v in ((a, p), (p, b)):
   if u is not v:
    sl = (v[k] - u[k]) / (v[0] - u[0])
    if sl * g <= 0: return 0
    g = math.copysign(min(abs(g), 3 * abs(sl)), g)
  return g
 if y <= st[0][0]: return st[0][k]
 for i in range(len(st) - 1):
  p, q = st[i:i + 2]
  if y <= q[0]:
   d = q[0] - p[0]; t = sat((y - p[0]) / d)
   return lerp(p[k], q[k], t * t * (3 - 2 * t)) + (t * (1 - t) ** 2 * m(i) - t * t * (1 - t) * m(i + 1)) * d
 return st[-1][k]


# A station: (y, top z, top x, widest x, height of widest, lower edge z, lower edge x). A section runs from the top edge out to the widest
# point and in to the lower edge (a closed top when top x is 0).
def section(st, y, s, n=8, p=.75, zcap=None):
 zt, xt, W, zw, zb, xb = [lofty(st, y, k) for k in range(1, 7)]
 pts = [(s * (xt + (W - xt) * sin(i * pi / 2 / n) ** p), y, zw + (zt - zw) * cos(i * pi / 2 / n) ** p) for i in range(n + 1)] + \
       [(s * (xb + (W - xb) * cos(i * pi / 2 / n) ** p), y, zw - (zw - zb) * sin(i * pi / 2 / n) ** p) for i in range(1, n + 1)]
 if zcap is not None:
  # trim the top of the section down to zcap (a panel's trailing edge): points above move down the curve onto zcap
  c = zcap(y)
  if c is not None:
   j = 0
   while j < len(pts) - 1 and pts[j][2] > c: j += 1
   if j > 0:
    a, b = pts[j - 1], pts[j]; t = (a[2] - c) / max(1e-9, a[2] - b[2]); q = tuple(lerp(a[e], b[e], t) for e in range(3))
    pts = [q] * j + pts[j:]
 return pts


def skin(st, m, steps=40, p=.75, n=8, y0=None, y1=None, zcap=None, sides=(-1, 1)):
 a = st[0][0] if y0 is None else y0; b = st[-1][0] if y1 is None else y1
 ys = sorted(set([lerp(a, b, i / steps) for i in range(steps + 1)] + [q[0] for q in st if a < q[0] < b]))
 for s in sides: grid([section(st, y, s, n, p, zcap) for y in ys], m, rev=s < 0)
 return ys


def sidex(st, y, z, p=.75):
 zt, xt, W, zw, zb, xb = [lofty(st, y, k) for k in range(1, 7)]
 if z >= zw: return xt + (W - xt) * sin(acos(sat((z - zw) / max(1e-6, zt - zw)) ** (1 / p))) ** p
 return xb + (W - xb) * cos(asin(sat((zw - z) / max(1e-6, zw - zb)) ** (1 / p))) ** p


def on_side(st, s, y, z, d=.003, p=.75): return V((s * (sidex(st, y, z, p) + d), y, z))


def side_patch(st, s, y0, y1, zlo, zhi, m, ny=8, nz=4, d=.003, p=.75):
 # a patch lying on the side of a lofted body: zlo, zhi numbers or functions of y
 zl = zlo if callable(zlo) else (lambda y: zlo); zh = zhi if callable(zhi) else (lambda y: zhi)
 rows = [[on_side(st, s, lerp(y0, y1, i / ny), lerp(zl(lerp(y0, y1, i / ny)), zh(lerp(y0, y1, i / ny)), j / nz), d, p) for i in range(ny + 1)] for j in range(nz + 1)]
 grid(rows, m, rev=s > 0)


# ---------------------------------------------------------------- wheels
def tyre(w, r, rr, n=48, grooves=10, front=True):
 """round sport tyre on axle X: half width w, radius r, bead radius rr; grooves: slanted tread cuts round the crown"""
 h = r - rr; drop = w * .62
 def crown(x): return r - drop * (1 - cos(asin(min(1, abs(x) / (w * 1.02)))))
 prof = [(-w * .74, rr - .006), (-w * .86, rr + .008), (-w * .97, rr + .30 * h), (-w * .995, rr + .52 * h)]
 for i in range(11):
  a = -1 + 2 * i / 10; x = w * .975 * sin(a * pi / 2.2) / sin(pi / 2.2); prof.append((x, crown(x)))
 prof += [(w * .995, rr + .52 * h), (w * .97, rr + .30 * h), (w * .86, rr + .008), (w * .74, rr - .006)]
 rows = [[(a, b * cos(i * T / n), b * sin(i * T / n)) for i in range(n + 1)] for a, b in prof]
 grid(rows[:4], wall); grid(rows[3:-3], tire); grid(rows[-4:], wall)
 # tread: pairs of long slanted cuts, half the depth of a groove proud so they read at a distance
 for k in range(grooves):
  for sd in (-1, 1):
   ph = T * k / grooves + (T / grooves * .5 if sd > 0 else 0)
   pts = []
   for j in range(7):
    t = j / 6; x = sd * w * lerp(.10, .78, t); a = ph + .42 * t * (1 if front else 1.15)
    rad = crown(x) + .0012; pts.append((x, rad * cos(a), rad * sin(a)))
   path3(pts, (.0016, .0042), tread, 4)
 return crown


def wheel_face(rr, w, spokes=3, style='blade', side=1, rim_m=None, spoke_m=None, n=48, dish=.0, hub_r=.05):
 """rim barrel, lips and a spoked face; the face lies dish m to the 'side' of the wheel centre"""
 rim_m = rim_m or anod; spoke_m = spoke_m or rim_m
 xl = w * .78
 grid([[(a, b * cos(i * T / n), b * sin(i * T / n)) for i in range(n + 1)] for a, b in [(-xl, rr), (-xl * .9, rr * .955), (xl * .9, rr * .955), (xl, rr)]], rim_m)
 for s in (-1, 1): ring((s * xl, 0, 0), X, rr + .002, .006, polish if style != 'flat' else rim_m, n, 5)
 off = side * dish
 # hub
 tube((-w * .55, 0, 0), (w * .55, 0, 0), hub_r, rim_m, 20)
 r0, r1 = hub_r * .9, rr * .95
 for k in range(spokes):
  for e in ((0,) if style != 'pair' else (-1, 1)):
   a0 = T * k / spokes + e * .13
   pts = []; rad = []
   for t, aw, tw, dx in [(0, .018, .030, .012), (.25, .016, .026, .018), (.6, .013, .020, .012), (.88, .012, .022, .0), (1, .014, .028, -.006)] if style != 'pair' else \
                         [(0, .012, .016, .010), (.4, .010, .013, .014), (1, .010, .016, -.004)]:
    rr2 = lerp(r0, r1, t); a = a0 + (.10 * t * t if style == 'curve' else 0) + (e * .10 * t if style == 'pair' else 0)
    pts.append((off + side * dx, rr2 * cos(a), rr2 * sin(a))); rad.append((aw, tw))
   path3(pts, rad, spoke_m, 8)


def disc_rotor(x, R, ri, m=None, bolts=6, carrier=True, n=40):
 m = m or disc_m
 grid([[(x, q * cos(i * T / n), q * sin(i * T / n)) for i in range(n + 1)] for q in (ri, R)], m, smooth=False)
 grid([[(x + .004, q * cos(i * T / n), q * sin(i * T / n)) for i in range(n + 1)] for q in (R, ri)], m, smooth=False)
 ring((x + .002, 0, 0), X, R, .002, m, n, 4)
 # drillings: dark dots in rings
 for i in range(30):
  a = T * i / 30 + (.05 if i % 2 else 0); q = lerp(ri, R, .35 if i % 2 else .7)
  for dx in (-.0004, .0044): disc((x + dx, q * cos(a), q * sin(a)), X, .0045, satin, 6)
 if carrier:
  for i in range(bolts):
   a = T * i / bolts; p = V((x + .002, ri * cos(a), ri * sin(a))); tube(p - X * .004, p + X * .006, .007, polish, 8)
  for i in range(5):
   a = T * (i + .5) / 5; tube((x + .002, .055 * cos(a), .055 * sin(a)), (x + .002, ri * cos(a), ri * sin(a)), .009, anod, 6)


def sprocket(x, R, n=38):
 grid([[(x, q * cos(i * T / n), q * sin(i * T / n)) for i in range(n + 1)] for q in (.06, R - .006)], anod, smooth=False)
 for i in range(n):
  a = T * (i + .5) / n; tube((x, (R - .008) * cos(a), (R - .008) * sin(a)), (x, (R + .004) * cos(a), (R + .004) * sin(a)), .0032, anod, 4)
 for i in range(5):
  a = T * i / 5; disc((x + .002, .085 * cos(a), .085 * sin(a)), X, .013, satin, 10)


def bike_wheel(front, spec):
 """the whole wheel on its axle: tyre, rim and spokes, discs (front pair or rear one), rear sprocket and hub nut"""
 r = .304; w = spec.get('fw', .060) if front else spec.get('rw', .093); rr = .2159
 tyre(w, r, rr, 52, 10 if front else 12, front)
 face = spec.get('face', 1)   # which side shows the spokes' face (the open side of a single-sided rear)
 wheel_face(rr, w, spec.get('spokes', 3), spec.get('spoke_style', 'blade'), face if not front else 1, spec.get('rim', anod), spec.get('spoke_m'), dish=(.012 if front else .022))
 if front:
  for s in (-1, 1): disc_rotor(s * .066 - (.002 if s > 0 else 0), .160, .112)
  for s in (-1, 1): tube((s * .055, 0, 0), (s * .075, 0, 0), .022, polish, 12)
 else:
  arm = spec.get('arm_side', -1)   # single-sided: discs, sprocket and the arm on this side; the other side shows a big nut
  if spec.get('single', False):
   disc_rotor(arm * .072, .122, .085, carrier=False); sprocket(arm * .052, .102)
   tube((-arm * .05, 0, 0), (-arm * .082, 0, 0), .038, polish, 6); ball((-arm * .083, 0, 0), (.012, .03, .03), polish, 12, 6)
   tube((-arm * .085, 0, 0), (-arm * .092, 0, 0), .014, brembo, 12)
  else:
   disc_rotor(.072, .110, .078, carrier=False); sprocket(-.058, .102)
   tube((-.09, 0, 0), (.09, 0, 0), .016, polish, 10)


# ---------------------------------------------------------------- forks (origin at the front axle)
RAKE = V((0, -.287, .638)).normalized()
def caliper(x, R=.145, ang=2.70, m=None, side=1):
 m = m or brembo
 c = V((x, R * cos(ang), R * sin(ang))); t = V((0, -sin(ang), cos(ang))); rad = V((0, cos(ang), sin(ang)))
 rot = Matrix([[1, 0, 0], [0, t.y, rad.y], [0, t.z, rad.z]])
 # a radial four-pot: body across the disc, two pots each side, the mounting ears behind
 ball(c, (.026, .048, .026), m, 14, 8, rot, .45)
 for e in (-1, 1): ball(c + t * (e * .021) + X * side * .014, (.012, .016, .016), m, 10, 6, rot, .6)
 tube(c + rad * .02 + t * .035, c + rad * .05 + t * .02, .006, anod, 6)


def fork(spec):
 kind = spec.get('fork', 'usd'); xs = spec.get('fork_x', .092); L = .74
 up_m = spec.get('fork_m', gold); lo_m = spec.get('slider_m', polish)
 for s in (-1, 1):
  a = V((s * xs, 0, 0))
  # axle clamp foot
  ball(a + V((0, -.012, .01)), (.026, .05, .045), anod if kind == 'usd' else alu, 14, 8, k=.55)
  if kind == 'usd':
   tube(a + RAKE * .02, a + RAKE * .33, .022, lo_m, 18); tube(a + RAKE * .30, a + RAKE * .34, .031, anod, 18)
   tube(a + RAKE * .34, a + RAKE * L, .030, up_m, 18)
  else:
   tube(a + RAKE * .02, a + RAKE * .40, .031, alu, 18); tube(a + RAKE * .40, a + RAKE * L, .021, lo_m, 18)
  tube(a + RAKE * L, a + RAKE * (L + .012), .024, anod, 14); disc(a + RAKE * (L + .013), RAKE, .017, polish, 12)
  caliper(s * .066, side=s)
 # triple clamps and stem
 for t, h, m in ((.60, .026, anod), (L - .045, .02, spec.get('clamp_m', alu))):
  p = RAKE * t; box(p, (2 * xs + .07, .07, h), m, R(x=-.42))
 tube(RAKE * .60, RAKE * (L - .03), .016, anod, 10)
 # front mudguard hugging the tyre
 fm = spec.get('fender_m', scarlet)
 grid([[((.064 - .022 * abs(i / 10.5 - 1) ** 3) * sin(j * pi / 14), (.330 + .012 * cos(j * pi / 14)) * cos(i * .080 + .80), (.330 + .012 * cos(j * pi / 14)) * sin(i * .080 + .80)) for j in range(-6, 7)] for i in range(22)], fm)
 for s in (-1, 1): quad((s * .066, -.12, .292), (s * .066, .12, .306), (s * .080, -.02, .19), (s * .080, -.062, .15), fm)
 # brake lines
 for s in (-1, 1): path3([(s * .07, -.10, .11), (s * .10, -.13, .30), (s * .06, -.24, .58), (s * .03, -.28, .66)], .0045, satin, 5)


# ---------------------------------------------------------------- frame-side parts
def trellis(nodes, links, r=.0105, m=None):
 m = m or TRELLIS
 for s in (-1, 1):
  P = {k: V((s * x, y, z)) for k, (x, y, z) in nodes.items()}
  for a, b in links: tube(P[a], P[b], r, m, 8)
  for k in P: ball(P[k], (r * 1.25,) * 3, m, 8, 5)


def l_twin(spec):
 """Ducati-style L-twin: front cylinder near level, rear upright, dry clutch on the right"""
 cm = spec.get('case_m', caseb); hm = spec.get('head_m', head_m)
 ball((0, -.04, .40), (.115, .19, .14), cm, 18, 10, k=.55)
 for p, d, ln in (((0, .10, .42), V((0, .97, .24)).normalized(), .25), ((0, -.11, .52), V((0, -.25, .97)).normalized(), .24)):
  a = V(p); b = a + d * ln
  tube(a, b, .062, cm, 18)
  for j in range(7): ring(a.lerp(b, .25 + j * .1), d, .065, .006, hm, 18, 4)
  ball(b, (.075, .07, .07), hm, 14, 8, k=.6)
  box(b + d * .05, (.13, .05, .05), satin, None)
 # belt covers and the dry clutch
 for s, m in ((1, satin), (-1, satin)): box((s * .118, .02, .52), (.01, .22, .14), m, R(x=-.55))
 c = V((.118, -.11, .36)); tube(c, c + X * .03, .095, polish, 28); tube(c + X * .03, c + X * .035, .085, satin, 24)
 for i in range(8):
  a = T * i / 8; disc(c + X * .036 + V((0, .055 * cos(a), .055 * sin(a))), X, .012, anod, 8)
 tube((-.118, -.02, .36), (-.142, -.02, .36), .08, cm, 24)


def inline_four(spec):
 """across-frame four: sump, block, head and cam cover leaning forward, clutch cover right, generator left"""
 cm = spec.get('case_m', caseb); hm = spec.get('head_m', head_m)
 box((0, -.02, .34), (.30, .34, .18), cm); ball((0, -.04, .27), (.16, .18, .08), cm, 14, 8, k=.6)
 lean = R(x=-.55)
 box((0, .10, .55), (.36, .16, .24), hm, lean)
 for j in range(8): box(V((0, .10, .55)) + lean @ V((0, 0, -.09 + j * .022)), (.37, .17, .006), cm, lean)
 box((0, .16, .70), (.34, .14, .07), spec.get('cam_m', satin), lean)
 tube((.15, -.06, .38), (.185, -.06, .38), .095, cm, 26); tube((.185, -.06, .38), (.19, -.06, .38), .07, polish, 22)
 tube((-.15, -.02, .42), (-.185, -.02, .42), .08, cm, 24)
 # four headers sweeping down under the engine
 for i in range(4):
  x = -.105 + .07 * i
  path3([(x, .20, .46), (x, .30, .36), (x * .8, .27, .19), (x * .5, .12, .14), (x * .3, -.08, .15)], .019, steel, 8)


def swingarm_single(spec):
 """single-sided arm on spec['arm_side'] with an eccentric hub at the axle, a short stub on the other side"""
 s = spec.get('arm_side', -1); m = spec.get('arm_m', alu)
 P0 = V((s * .115, -.13, .42)); P1 = V((s * .112, -.704, .304))
 rows = []
 for i in range(13):
  t = i / 12; c = P0.lerp(P1, t); h = lerp(.105, .075, t); w = lerp(.055, .042, t)
  rows.append([c + V((x * w * .5, 0, z * h * .5)) for x, z in ((-1, -.7), (-1, .7), (-.7, 1), (.7, 1), (1, .7), (1, -.7), (.7, -1), (-.7, -1), (-1, -.7))])
 grid(rows, m)
 # the hub housing and its clamp
 tube(P1 + X * s * .03, P1 - X * s * .045, .072, m, 28); tube(P1 + X * s * .03, P1 + X * s * .034, .05, polish, 20)
 # pivot, cross tube and the stub on the open side
 tube((-.15, -.13, .42), (.15, -.13, .42), .032, m, 16)
 for e in (-1, 1): ring((e * .15, -.13, .42), X, .03, .006, polish, 16, 4)
 tube(V((-s * .11, -.13, .42)), V((-s * .11, -.30, .40)), .03, m, 12)
 # brake caliper under the rear disc, and the chain
 rc = P1 + V((0, -.02, -.12)); box(rc + X * s * .035, (.03, .09, .045), brembo)
 chain(spec, s)


def swingarm_double(spec):
 m = spec.get('arm_m', alu)
 for s in (-1, 1):
  P0 = V((s * .12, -.13, .42)); P1 = V((s * .115, -.704, .304))
  rows = []
  for i in range(11):
   t = i / 10; c = P0.lerp(P1, t); h = lerp(.11, .06, t) + (.03 * sin(t * pi) if spec.get('banana') and s > 0 else 0); w = .038
   rows.append([c + V((x * w * .5, 0, z * h * .5)) for x, z in ((-1, -.7), (-1, .7), (-.7, 1), (.7, 1), (1, .7), (1, -.7), (.7, -1), (-.7, -1), (-1, -.7))])
  grid(rows, m)
  box(P1 + V((s * .0, -.03, 0)), (.03, .06, .05), polish)
  # brace under the right arm (the CBR's), plain on the left
  if spec.get('brace') and s > 0: path3([P0 + V((0, -.08, -.08)), P0.lerp(P1, .45) + V((0, 0, -.11)), P0.lerp(P1, .85) + V((0, 0, -.04))], .014, m, 8)
 tube((-.15, -.13, .42), (.15, -.13, .42), .03, m, 16)
 box((0, -.33, .40), (.2, .05, .06), m)
 rc = V((.105, -.704, .304)) + V((0, -.03, -.11)); box(rc, (.03, .09, .045), brembo)
 chain(spec, -1)


def chain(spec, s):
 x = s * .085; a = V((x, -.02, .40)); b = V((x, -.704, .304)); d = (b - a).normalized(); n = V((0, -d.z, d.y))
 path3([a + n * .045, b + n * .102], .0075, chain_m, 5); path3([a - n * .045, b - n * .102], .0075, chain_m, 5)
 ring(a, X, .045, .006, chain_m, 18, 4)


def shock(top, bot, spring=None):
 top = V(top); bot = V(bot); d = (top - bot).normalized()
 tube(bot, top, .012, polish, 10); tube(bot, bot.lerp(top, .3), .025, anod, 14)
 pts = []
 for i in range(57):
  t = i / 56; a = t * T * 7; u, v = perp(d); pts.append(bot.lerp(top, .32 + .58 * t) + (u * cos(a) + v * sin(a)) * .032)
 path3(pts, .0065, spring or spring_m, 5)
 ball(top, (.022,) * 3, anod, 8, 5); ball(bot, (.022,) * 3, anod, 8, 5)


def rearsets(spec):
 for s in (-1, 1):
  p = V((s * .205, -.301, .462))
  tube(p - X * s * .045, p + X * s * .055, .011, alu, 10); ring(p + X * s * .055, X, .008, .004, polish, 10, 4)
  box((s * .17, -.28, .52), (.012, .07, .16), alu, R(x=.35))
  tube((s * .19, -.26, .46), (s * .19, -.14, .40), .005, polish, 5)   # gear / brake lever


def clipons(spec):
 for s in (-1, 1):
  a = V((s * .075, .436, .921)); b = V((s * .328, .336, .913))
  tube(a, b, .0125, spec.get('bar_m', polish), 10); tube(V((s * .215, .381, .918)), b, .0175, satin, 12)
  tube(b, b + (b - a).normalized() * .012, .02, anod, 10)
  for z in (.018, .024): ring((s * .22, .378, .917), X, z, .003, steel, 14)
  # levers
  path3([(s * .225, .40, .93), (s * .27, .44, .925), (s * .34, .41, .915)], .0045, alu, 5)
  box((s * .14, .41, .93), (.05, .04, .035), satin)


def mirror(st, s, y, z, m, arm=.10, glass_m=None):
 p = on_side(st, s, y, z, 0)
 q = p + V((s * arm, -.02, .045))
 tube(p, q, .008, satin, 6)
 ball(q + V((s * .02, 0, .01)), (.065, .03, .036), m, 14, 8, R(z=s * .1), .7)
 ball(q + V((s * .02, -.026, .01)), (.055, .006, .028), steel, 12, 6, None, .65)


def dash(y=.50, z=.88):
 box((0, y, z), (.20, .04, .09), satin, R(x=.5))
 for x, r in ((0, .036), (-.06, .02), (.06, .02)):
  disc((x, y + .006, z + .018), (0, .5, .87), r, dial_m, 16); ring((x, y + .006, z + .018), (0, .5, .87), r, .003, polish, 16, 4)


def radiator(y=.43, z0=.30, z1=.66, w=.20):
 grid([[(x * w, y - .03 * abs(x), z) for x in (-1, -.5, 0, .5, 1)] for z in (z0, z1)], rad_m, smooth=False)
 for i in range(9):
  zz = lerp(z0 + .02, z1 - .02, i / 8); path3([(-w, y - .03 + .004, zz), (0, y + .004, zz), (w, y - .03 + .004, zz)], .0025, anod, 4)
 box((0, y - .03, (z0 + z1) / 2), (.04, .02, z1 - z0), anod)


def tail_light(y, z, w=.06, h=.016, kind='slit'):
 if kind == 'slit':
  ball((0, y, z), (w, .016, h), redlight, 18, 8, k=.5)
  ball((0, y - .004, z), (w * .82, .014, h * .5), TLC, 14, 6, k=.5)
 else:
  for s in (-1, 1): ball((s * w, y, z), (.03, .014, h), redlight, 14, 8, k=.5)


def indicators(yf, zf, xf, yr, zr, xr):
 for s in (-1, 1):
  ball((s * xr, yr, zr), (.026, .022, .015), amber, 10, 6)
  tube((s * (xr - .03), yr + .01, zr), (s * (xr - .01), yr, zr), .006, satin, 5)
