# The other riders' motorcycles (cars-models, polish 23 Dec 2026). No marques, no badges: shapes and colours.
#   cbr  Theo's and Naomi's Honda: 2004-style litre sportbike, sharp nose with two slanted cat's-eye lamps, silver twin-spar frame,
#        braced double-sided swingarm, one centre-up silencer under a short pointed tail, black wheels with paired spokes
#   r1   Gemma's Yamaha: narrow nose with a central air intake between two small lamps, dark cast frame, gold five-spoke wheels,
#        twin silencers ending in six-sided outlets either side of the tail
#   f4   Scarlett's MV Agusta (and Eli's borrowed black one in Scorpio): needle nose with two lamps stacked in one lens, silver
#        lower fairing, silver trellis and side plates, single-sided swingarm, four organ-pipe silencers under the right of the tail
# Each is the rig of the 996 (game/media/3d.dat, root 20) with its own meshes for parts 24 to 27 (see bikekit.py, engine.js kitCars):
#   python3 cars/tools/nobpy.py cars/src/bikes.py -- cbr r1 f4          -> cars/media/<name>.json + .dat
import os, sys, struct, json
HERE = os.path.dirname(os.path.abspath(__file__))
for _s in ('core', 'bikekit'): exec(compile(open(os.path.join(HERE, _s + '.py')).read(), _s + '.py', 'exec'))

TANK = [(-.25, .80, 0, .10, .76, .72, .09), (-.2, .85, 0, .125, .78, .71, .11), (-.1, .925, 0, .15, .82, .70, .13), (.0, .965, 0, .172, .85, .70, .15),
        (.12, .98, 0, .188, .86, .71, .17), (.24, .965, 0, .18, .86, .74, .16), (.31, .935, 0, .15, .86, .78, .13), (.345, .90, 0, .08, .86, .82, .07)]


def beam(pts, hw, hh, m, n=None):
 """a box-section beam along pts (mostly in the y-z plane): half width hw across X, half height hh"""
 pts = [V(p) for p in pts]; rows = []
 for i, p in enumerate(pts):
  d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); up = X.cross(d).normalized()
  w = hw if not callable(hw) else hw(i / (len(pts) - 1)); h = hh if not callable(hh) else hh(i / (len(pts) - 1))
  rows.append([p + X * (a * w) + up * (b * h) for a, b in ((-1, -.8), (-1, .8), (-.8, 1), (.8, 1), (1, .8), (1, -.8), (.8, -1), (-.8, -1), (-1, -.8))])
 grid(rows, m)


def screen(sw, y0, z0, L, rise, frame_m, n=12):
 pts = [[(sw * sin(a), y0 - L * t - .062 * (1 - cos(a)), z0 + rise * t - .09 * t * t - .04 * (1 - cos(a))) for a in [i * 1.34 / n for i in range(-n, n + 1)]] for t in [j / 13 for j in range(14)]]
 grid(pts[:5], frame_m); grid(pts[4:], glass)
 grid([[(x * f, y - g, z - h) for x, y, z in pts[0]] for f, g, h in [(1, .004, .004), (.97, .12, .0), (.9, .25, -.03)]], satin)
 path3(pts[-1], .005, satin, 7)


def faired(S):
 paint = S.get('paint', scarlet)
 skin(TANK, paint, 30, .8)
 tube((0, .092, .972), (0, .092, .983), .052, steel, 24); ring((0, .092, .982), Z, .037, .004, anod, 24)
 fair = S['fair']; p = S.get('p', .75)
 skin(fair, paint, 70, p, zcap=S['edge'])
 ys = [fair[0][0] + i * (.55 - fair[0][0]) / 16 for i in range(17)]
 grid([[(s * lofty(fair, y, 6), y, lofty(fair, y, 5)) for s in (-1, 1)] for y in ys], S.get('belly_m', paint), rev=True)
 y0 = fair[0][0]; yc = S['edge_y']
 for s in (-1, 1):
  path3([on_side(fair, s, y, S['edge'](y) - .004, .001, p) for y in [y0 + i * (yc - .004 - y0) / 14 for i in range(15)]], .0045, satin, 5)
  mirror(fair, s, .53, .93, paint, .11)
 S['nose'](fair, p)
 screen(*S['screen'], paint)
 dash(.53, .90); radiator(.47, .32, .64, .19); clipons(S); rearsets(S)
 skin(S['tail'], S.get('tail_m', paint), 30, S.get('tp', .7))
 S['seat']()
 S['frame']()
 inline_four(S)
 (swingarm_single if S.get('single') else swingarm_double)(S)
 shock((.06, -.20, .69), (.06, -.34, .40))
 S['exhaust']()
 box((0, -.18, .73), (.17, .2, .10), satin)


# ---------------------------------------------------------------- the Honda
CBR_FAIR = [(-.26, .30, .15, .16, .22, .17, .07), (-.15, .42, .19, .205, .32, .15, .07), (-.02, .58, .20, .215, .42, .14, .07), (.12, .72, .19, .222, .50, .145, .08),
            (.26, .81, .17, .222, .56, .16, .12), (.36, .86, .162, .218, .60, .22, .16), (.44, .95, .16, .214, .65, .37, .17), (.52, .95, .158, .207, .70, .49, .165),
            (.60, .92, .155, .198, .73, .58, .15), (.69, .865, .15, .185, .76, .645, .10), (.72, .875, .10, .175, .77, .672, .02), (.75, .875, 0, .162, .775, .688, 0),
            (.80, .855, 0, .140, .775, .70, 0), (.835, .83, 0, .105, .776, .716, 0), (.852, .812, 0, .06, .778, .735, 0), (.858, .80, 0, .015, .78, .755, 0)]
CBR_TAIL = [(-.935, .925, 0, .025, .912, .90, .02), (-.90, .93, 0, .07, .905, .875, .065), (-.82, .925, 0, .115, .89, .835, .11), (-.70, .91, 0, .14, .86, .78, .135),
            (-.58, .89, 0, .148, .83, .74, .145), (-.48, .86, 0, .145, .80, .71, .14), (-.40, .80, 0, .138, .755, .69, .128), (-.34, .77, 0, .133, .74, .69, .122)]


def cbr_nose(fair, p):
 # two slanted cat's-eye lamps high on the nose, a dark slot for the central intake under them
 for s in (-1, 1):
  c = V((s * .085, .826, .800))
  ball(c, (.068, .018, .021), satin, 18, 8, R(y=s * .32, z=-.42 * s), .55)
  ball(c + Y * .006, (.058, .014, .016), lensc, 18, 8, R(y=s * .32, z=-.42 * s), .55)
  ball(c + Y * .011 - X * s * .018, (.022, .008, .010), lamp, 12, 6, R(y=s * .32, z=-.42 * s), .55)
  ball(c + Y * .011 + X * s * .025, (.018, .008, .008), lamp, 10, 6, R(y=s * .32, z=-.42 * s), .55)
  side_patch(fair, s, .24, .46, lambda y: .45 + .1 * (y - .24), lambda y: .60 + .05 * (y - .24), satin, 8, 2, .002, p)
  for j in range(4): path3([on_side(fair, s, .27 + j * .045, .465, .004, p), on_side(fair, s, .255 + j * .045, .59, .004, p)], .005, anod, 5)
  ball(on_side(fair, s, .62, .74, .0, p) + V((0, .02, 0)), (.03, .012, .008), amber, 10, 6)
 ball((0, .858, .735), (.055, .012, .022), satin, 16, 8, k=.5)
 ball((0, .862, .80), (.10, .012, .045), glass, 22, 8, k=.5)


def cbr_frame():
 for s in (-1, 1):
  beam([(s * .07, .45, .86), (s * .13, .30, .74), (s * .155, .10, .69), (s * .158, -.06, .665), (s * .152, -.16, .58), (s * .14, -.15, .46)], .016, lambda t: .045 - .01 * t, alu)
 tube((0, .47, .92), (0, .42, .70), .036, alu, 14)
 for s in (-1, 1): path3([(s * .11, -.18, .72), (s * .10, -.45, .80), (s * .07, -.80, .86)], .010, satin, 6)


def cbr_exhaust():
 path3([(.03, -.08, .15), (.08, -.22, .17), (.10, -.36, .28), (.08, -.48, .50), (.02, -.56, .60)], .032, steel, 12)
 # the centre-up silencer: a tapered six-sided body in the tail, its big end under the tail lamp
 rows = []
 for t in (0, .5, 1):
  y = lerp(-.56, -.90, t); w = lerp(.07, .095, t); h = lerp(.05, .065, t); z = lerp(.64, .735, t)
  rows.append([V((w * a, y, z + h * b)) for a, b in ((-1, 0), (-.6, 1), (.6, 1), (1, 0), (.6, -1), (-.6, -1), (-1, 0))])
 grid(rows, steel)
 grid([[V((q.x * f, -.903, q.z * f + .735 * (1 - f))) for q in rows[-1]] for f in (1, .85)], polish)
 grid([[V((q.x * f, -.90, q.z * f + .735 * (1 - f))) for q in rows[-1]] for f in (.85, .0)], satin)


def cbr_seat():
 ball((0, -.33, .776), (.13, .19, .042), seat_m, 18, 8, R(x=-.10), .73)
 ball((0, -.62, .905), (.10, .14, .03), paint_of(CBR), 14, 6, R(x=-.12), .7)   # pillion cowl
 tail_light(-.93, .893, .04, .012)
 indicators(0, 0, 0, -.80, .80, .13)


# ---------------------------------------------------------------- the Yamaha
R1_FAIR = [(-.26, .30, .15, .15, .22, .165, .07), (-.15, .42, .185, .198, .32, .15, .07), (-.02, .58, .19, .207, .42, .14, .07), (.12, .72, .18, .212, .50, .145, .08),
           (.26, .81, .16, .212, .56, .16, .12), (.36, .85, .155, .208, .60, .22, .155), (.44, .94, .152, .204, .65, .38, .16), (.52, .94, .15, .196, .69, .50, .155),
           (.60, .905, .145, .185, .72, .59, .14), (.69, .85, .14, .17, .75, .65, .09), (.73, .86, .08, .158, .762, .675, .02), (.77, .855, 0, .14, .765, .69, 0),
           (.82, .83, 0, .112, .765, .705, 0), (.85, .805, 0, .078, .765, .72, 0), (.866, .785, 0, .035, .765, .74, 0), (.872, .772, 0, .01, .766, .755, 0)]
R1_TAIL = [(-.95, .93, 0, .055, .90, .86, .05), (-.90, .93, 0, .10, .895, .83, .095), (-.82, .92, 0, .135, .875, .79, .13), (-.70, .905, 0, .152, .855, .75, .15),
           (-.58, .885, 0, .155, .825, .72, .152), (-.48, .855, 0, .148, .795, .70, .145), (-.40, .80, 0, .14, .755, .69, .13), (-.34, .77, 0, .135, .74, .69, .125)]


def r1_nose(fair, p):
 ball((0, .862, .768), (.052, .016, .036), satin, 18, 8, k=.5)          # the central intake
 ball((0, .858, .768), (.040, .012, .026), anod, 14, 6, k=.5)
 for s in (-1, 1):
  c = V((s * .092, .825, .782))
  ball(c, (.040, .014, .018), satin, 14, 8, R(z=-.55 * s, y=s * .2), .5)
  ball(c + Y * .006, (.032, .010, .013), lensc, 14, 6, R(z=-.55 * s, y=s * .2), .5)
  ball(c + Y * .010, (.015, .008, .008), lamp, 10, 6, None, .5)
  ball(c + V((s * .03, -.02, -.035)), (.025, .010, .006), lamp, 10, 6, R(z=-.55 * s), .5)   # the slim position lamp under each
  side_patch(fair, s, .30, .44, .50, .58, satin, 6, 2, .002, p)
  for j in range(3): path3([on_side(fair, s, .32 + j * .04, .505, .004, p), on_side(fair, s, .32 + j * .04, .575, .004, p)], .004, anod, 4)
  ball(on_side(fair, s, .62, .73, 0, p) + V((0, .02, 0)), (.03, .012, .008), amber, 10, 6)
 ball((0, .862, .79), (.12, .014, .04), glass, 22, 8, k=.5)


R1_FRAME_M = BM('Cast frame gunmetal', '3c3e44', .4, 3)
def r1_frame():
 for s in (-1, 1):
  beam([(s * .07, .45, .86), (s * .13, .30, .75), (s * .152, .10, .70), (s * .155, -.06, .67), (s * .15, -.16, .58), (s * .138, -.15, .46)], .015, lambda t: .05 - .012 * t, R1_FRAME_M)
 tube((0, .47, .92), (0, .42, .70), .036, R1_FRAME_M, 14)
 for s in (-1, 1): path3([(s * .11, -.18, .72), (s * .10, -.45, .80), (s * .07, -.80, .86)], .010, satin, 6)


def r1_exhaust():
 path3([(.03, -.08, .15), (.07, -.22, .18), (.09, -.36, .30), (.07, -.46, .50), (0, -.52, .60)], .030, steel, 12)
 for s in (-1, 1):
  a = V((s * .06, -.52, .64)); b = V((s * .085, -.90, .80)); d = (b - a).normalized()
  path3([(0, -.52, .60), a], .028, steel, 10)
  tube(a, b, .045, steel, 6)                                   # six-sided cans
  tube(b, b + d * .01, .045, polish, 6); tube(b + d * .006, b + d * .012, .034, satin, 6)


def r1_seat():
 ball((0, -.33, .776), (.13, .19, .042), seat_m, 18, 8, R(x=-.10), .73)
 ball((0, -.64, .905), (.11, .15, .03), seat_m, 14, 6, R(x=-.12), .7)
 tail_light(-.945, .875, .05, .016)
 indicators(0, 0, 0, -.80, .79, .14)


# ---------------------------------------------------------------- the MV Agusta
F4_FAIR = [(-.26, .30, .15, .155, .22, .165, .07), (-.15, .42, .19, .20, .32, .15, .07), (-.02, .58, .195, .21, .42, .14, .07), (.12, .72, .185, .215, .50, .145, .08),
           (.26, .81, .16, .215, .56, .16, .12), (.36, .86, .155, .21, .60, .22, .155), (.44, .945, .15, .205, .65, .38, .16), (.52, .945, .148, .195, .69, .50, .155),
           (.60, .91, .142, .18, .73, .59, .14), (.69, .86, .13, .16, .76, .65, .09), (.74, .865, .07, .14, .775, .68, .02), (.79, .86, 0, .115, .78, .70, 0),
           (.84, .845, 0, .085, .785, .715, 0), (.875, .825, 0, .055, .79, .735, 0), (.895, .808, 0, .028, .792, .755, 0), (.902, .80, 0, .008, .795, .77, 0)]
F4_TAIL = [(-.96, .905, 0, .03, .89, .875, .025), (-.92, .915, 0, .075, .885, .85, .07), (-.84, .92, 0, .118, .87, .81, .115), (-.72, .915, 0, .14, .85, .77, .138),
           (-.60, .895, 0, .148, .825, .735, .145), (-.50, .865, 0, .145, .795, .71, .14), (-.41, .80, 0, .138, .755, .69, .128), (-.34, .77, 0, .133, .74, .69, .122)]
F4_SILVER = BM('MV silver', 'a9acb2', .55, 3)


def f4_nose(fair, p):
 # one tall narrow lens on the tip with two round lamps stacked in it
 ball((0, .884, .790), (.040, .016, .062), satin, 16, 10, None, .6)
 for z in (.818, .762):
  ring((0, .893, z), Y, .021, .005, lensc, 18, 5); ball((0, .894, z), (.017, .008, .017), lamp, 12, 6)
 ball((0, .897, .790), (.034, .010, .056), glass, 16, 10, None, .6)
 for s in (-1, 1):
  q = V((s * .085, .83, .705)); ball(q, (.030, .012, .030), satin, 12, 6, R(z=-.5 * s), .5)    # intakes low either side
  side_patch(fair, s, -.26, .66, lambda y: lofty(fair, y, 5) + .002, lambda y: min(.40 + .22 * sat((y - .35) / .3), (F4['edge'](y) or 9) - .01), F4_SILVER, 18, 3, .0045, p)   # silver lower fairing
  ball(on_side(fair, s, .62, .74, 0, p) + V((0, .02, 0)), (.03, .012, .008), amber, 10, 6)


F4_TRELLIS = BM('MV trellis', '8e9196', .45, 3)
def f4_frame():
 trellis({'H1': (.05, .47, .90), 'H2': (.055, .44, .72), 'T1': (.13, .22, .72), 'T2': (.145, .0, .70), 'L1': (.14, .26, .54), 'L2': (.15, .02, .52)},
         [('H1', 'T1'), ('H2', 'T1'), ('H2', 'L1'), ('T1', 'L1'), ('T1', 'T2'), ('L1', 'T2'), ('L1', 'L2'), ('T2', 'L2')], .011, F4_TRELLIS)
 tube((0, .47, .92), (0, .42, .70), .034, F4_TRELLIS, 14)
 for s in (-1, 1):   # the cast side plates round the swingarm pivot
  side = [V((s * .152, y, z)) for y, z in ((.04, .72), (-.16, .70), (-.20, .52), (-.14, .38), (.02, .44))]
  B.patch(side, [tuple(range(len(side)))], F4_SILVER, False)
  B.patch([q + X * s * .012 for q in side], [tuple(reversed(range(len(side))))], F4_SILVER, False)
  path3([(s * .11, -.18, .72), (s * .10, -.45, .80), (s * .07, -.80, .86)], .010, satin, 6)


def f4_exhaust():
 path3([(.03, -.08, .15), (.08, -.22, .18), (.10, -.36, .30), (.09, -.46, .52), (.07, -.55, .62)], .032, steel, 12)
 box((.07, -.62, .66), (.10, .14, .10), satin)
 # four organ pipes under the right of the tail, two over two
 for dx, dz in ((0, 0), (.042, .012), (0, .046), (.042, .058)):
  a = V((.05 + dx, -.62, .63 + dz)); b = V((.07 + dx, -.90, .70 + dz)); d = (b - a).normalized()
  tube(a, b, .019, polish, 14); tube(b - d * .004, b + d * .004, .016, satin, 12)
 box((.09, -.80, .64), (.11, .20, .012), satin)


def f4_seat():
 ball((0, -.33, .776), (.13, .19, .042), seat_m, 18, 8, R(x=-.10), .73)
 tail_light(-.958, .885, .035, .010)
 indicators(0, 0, 0, -.82, .78, .13)


def paint_of(S): return S.get('paint', scarlet)


CBR = dict(fair=CBR_FAIR, tail=CBR_TAIL, p=.6, tp=.6, edge=lambda y: None if y > .12 else .22 + sat((y + .26) / .38) ** 1.7 * .52, edge_y=.12, nose=cbr_nose,
           screen=(.15, .735, .860, .25, .24), seat=lambda: cbr_seat(), frame=cbr_frame, exhaust=cbr_exhaust, single=False, brace=True,
           paint=BM('Honda paint', 'c7c9cf', .3, 4), fw=.060, rw=.093, spokes=3, spoke_style='pair', rim=anod, fork='usd', fork_m=BM('Honda fork', '5b5d63', .4, 3),
           arm_m=alu, head_m=head_m, cam_m=satin, title='Honda-style litre sportbike', lamps=dict(head=[[0, .84, .80]], tail=[[0, -.935, .893]]))
R1 = dict(fair=R1_FAIR, tail=R1_TAIL, p=.7, tp=.68, edge=lambda y: None if y > .10 else .23 + sat((y + .26) / .36) ** 1.5 * .50, edge_y=.10, nose=r1_nose,
          screen=(.145, .742, .852, .25, .23), seat=lambda: r1_seat(), frame=r1_frame, exhaust=r1_exhaust, single=False, brace=False,
          paint=BM('Yamaha paint', '1f47b8', .3, 4), fw=.060, rw=.093, spokes=5, spoke_style='blade', rim=BM('Gold wheel', 'b8862c', .4, 3), fork='usd', fork_m=BM('Yamaha fork', '2a2b30', .4, 3),
          arm_m=R1_FRAME_M, title='Yamaha-style litre sportbike', lamps=dict(head=[[0, .86, .77]], tail=[[0, -.945, .875]]))
F4 = dict(fair=F4_FAIR, tail=F4_TAIL, p=.78, tp=.72, edge=lambda y: None if y > .14 else .22 + sat((y + .26) / .40) ** 1.8 * .50, edge_y=.14, nose=f4_nose,
          screen=(.13, .772, .865, .26, .22), seat=lambda: f4_seat(), frame=f4_frame, exhaust=f4_exhaust, single=True, arm_side=-1, face=1,
          paint=BM('MV paint', 'b3121b', .3, 4), belly_m=F4_SILVER, fw=.060, rw=.094, spokes=5, spoke_style='curve', rim=F4_SILVER, fork='usd', fork_m=BM('MV fork', '1e1f23', .4, 3),
          arm_m=F4_SILVER, head_m=F4_SILVER, title='MV Agusta-style four', lamps=dict(head=[[0, .895, .79]], tail=[[0, -.958, .885]]))
ALL = dict(cbr=CBR, r1=R1, f4=F4)


# ---------------------------------------------------------------- export (the format of game/media/3d.dat, as cars/tools/rig3d.py writes it)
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


def build(name):
 S = ALL[name]; global scarlet
 makecol('BIKE • ' + name)
 root = pivot('BIKE • ' + name)
 bike_wheel(False, S); w24 = done(name + ' • rear wheel', root)
 bike_wheel(True, S); w25 = done(name + ' • front wheel', root)
 fork(dict(S, fender_m=S['paint'])); f26 = done(name + ' • forks, calipers and mudguard', root)
 faired(S); b27 = done(name + ' • body, frame and powertrain', root)
 SP = specs(); parts = [dict(n=root.name, p=-1, m=[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0])]; blob = b''; tris = 0
 for r, o in ((24, w24), (25, w25), (26, f26), (27, b27)):
  q = dict(n=o.name, p=0, m=[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], r=r)
  for k, (v, ix, nv, ni) in pack_mesh(o, SP).items():
   q[k] = [len(blob), nv, ni]; blob += v + ix; tris += ni // 3
  parts.append(q)
 med = os.path.join(os.path.dirname(HERE), 'media')
 meta = dict(title=S['title'], kind='bike', name=name, wheelR=.304, wheelbase=1.408, size=[.76, 2.0, 1.1], lamps=S['lamps'], tris=tris, bytes=len(blob), parts=parts)
 open(os.path.join(med, name + '.dat'), 'wb').write(blob); json.dump(meta, open(os.path.join(med, name + '.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
 print('EXPORT', name, 'tris', tris, 'bytes', len(blob), {p['n']: p.get('s', [0, 0, 0])[2] // 3 for p in parts[1:]})


for _n in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []) or list(ALL): build(_n)
