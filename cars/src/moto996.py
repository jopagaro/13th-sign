# Vera's Ducati 996 (and the player's bike): the rig of game/media/3d.dat, root 20, remade (cars-models, polish 23 Dec 2026).
# Run after game/src/core.py and car.py, in place of game/src/moto.py:   python3 cars/tools/rig3d.py write bike --src cars/src/moto996.py
# Same part names and pivots as moto.py; the lettering parts (DUCATI / 996) are left empty (no badges). What makes it the 996:
# the 916 nose with two small lamps side by side under one cover and the air intakes beside them, the half-height side fairing
# that ends under the tank so the red trellis frame and the rear cylinder show, the single-sided swingarm on the left with the
# right side of the three-spoke wheel open, twin round silencers under the monoposto tail, Showa forks with gold Brembo calipers.
exec(compile(open(str(ROOT.parent.parent / 'cars' / 'src' / 'bikekit.py')).read(), 'bikekit.py', 'exec'))
SPEC = dict(fw=.060, rw=.094, spokes=3, spoke_style='blade', rim=BM('996 wheel', '1d1e22', .35, 1), single=True, arm_side=-1, face=1,
            fork='usd', fork_m=BM('Showa tube', 'b98a3a', .45, 3), fender_m=scarlet, arm_m=BM('996 arm', '8f9196', .45, 3))
makecol('02 • 996 | Superbike')
bike = pivot('BIKE • line and heading')
lean = pivot('996 • banking frame', bike)
frame = pivot('996 • suspension travel', lean)
fork_p = pivot('996 • steering head', lean, (0, .704, .304))
bike_wheel(False, SPEC); done('996 • rear wheel', lean, (0, -.704, .304))
bike_wheel(True, SPEC); done('996 • front wheel', fork_p)
fork(SPEC); done('996 • forks calipers and fender', fork_p)

# ---------------------------------------------------------------- bodywork
tank = [(-.25, .80, 0, .10, .76, .72, .09), (-.2, .85, 0, .125, .78, .71, .11), (-.1, .925, 0, .15, .82, .70, .13), (.0, .965, 0, .172, .85, .70, .15),
        (.12, .98, 0, .188, .86, .71, .17), (.24, .965, 0, .18, .86, .74, .16), (.31, .935, 0, .15, .86, .78, .13), (.345, .90, 0, .08, .86, .82, .07)]
skin(tank, scarlet, 30, .8)
tube((0, .092, .972), (0, .092, .985), .058, steel, 26); ring((0, .092, .984), Z, .041, .005, anod, 28)
for i in range(6):
 a = T * i / 6; disc((.041 * cos(a), .092 + .041 * sin(a), .9865), Z, .0045, polish, 6)
# side fairing and nose: blunt sides that reach down to the belly pan; behind the front wheel the side panel ends in a diagonal
# under the knee, so the frame, the rear cylinder and the exhausts show between it and the swingarm
fair = [(-.30, .30, .15, .155, .22, .165, .07), (-.18, .40, .195, .205, .30, .145, .07), (-.05, .56, .20, .215, .40, .14, .07), (.10, .70, .19, .222, .48, .145, .08),
        (.25, .80, .165, .222, .55, .16, .12), (.33, .84, .16, .22, .57, .19, .15), (.40, .86, .158, .218, .61, .29, .17), (.412, .885, .158, .217, .63, .33, .17),
        (.428, .935, .158, .216, .645, .37, .17), (.45, .978, .157, .214, .66, .40, .17), (.509, .958, .157, .21, .70, .50, .165), (.584, .913, .157, .203, .72, .585, .15),
        (.684, .827, .157, .19, .75, .65, .10), (.706, .842, .13, .18, .765, .68, .0), (.732, .858, .0, .17, .772, .688, 0), (.781, .84, 0, .155, .772, .698, 0),
        (.818, .82, 0, .138, .772, .71, 0), (.836, .806, 0, .116, .772, .722, 0), (.846, .797, 0, .075, .774, .735, 0), (.851, .788, 0, .02, .776, .755, 0)]
EDGE = lambda y: None if y > .16 else .25 + sat((y + .30) / .46) ** 1.6 * .44     # the side panel's trailing edge
skin(fair, scarlet, 70, zcap=EDGE)
# belly pan under the engine
ys = [-.30 + i * .70 / 16 for i in range(17)]
grid([[(s * lofty(fair, y, 6), y, lofty(fair, y, 5)) for s in (-1, 1)] for y in ys], scarlet, rev=True)
for s in (-1, 1):
 # black rubber edging along the trailing edge, and the panel's inside face (dark) so it reads as a shell
 pts = [on_side(fair, s, y, EDGE(y) - .004, .001) for y in [-.30 + i * .455 / 14 for i in range(15)]]
 path3(pts, .0045, satin, 5)
 # shadow gap between upper and lower panels, the cooling slots, fasteners
 side_patch(fair, s, .02, .36, lambda y: .44 + .30 * y, lambda y: .452 + .30 * y, satin, 10, 1, .002)
 for j in range(5):
  path3([on_side(fair, s, .30 + j * .028, .53, .002), on_side(fair, s, .285 + j * .028, .47, .002), on_side(fair, s, .27 + j * .028, .42, .002)], .0055, satin, 6)
 for y, z in [(.24, .522), (.312, .722), (.144, .3), (.343, .26), (-.2, .2), (.6, .7), (.05, .62)]: ball(on_side(fair, s, y, z, 0), (.004, .006, .006), steel, 10, 6)
# the 916 nose: one clear cover over two small lamps side by side, the intakes either side of them, a dark brow over them
grid([[on_side(fair, s, .842 - .01 * abs(u), z, .002) if False else V((u * .135, .842 - .055 * u * u, z)) for u in (-1, -.5, 0, .5, 1)] for z in (.745, .806)], satin, smooth=False)
for s in (-1, 1):
 c = V((s * .060, .853, .776))
 ball(c, (.050, .012, .021), lensc, 20, 8, R(z=-.16 * s), .5)          # reflector
 ball(c + Y * .005, (.030, .010, .012), lamp, 14, 6, R(z=-.16 * s), .5)   # the bulb's bright core
 # ram-air intakes outboard, low
 q = V((s * .128, .812, .708)); ball(q, (.040, .010, .026), satin, 14, 6, R(z=-.45 * s), .45)
ball((0, .858, .778), (.125, .016, .034), glass, 26, 8, None, .55)            # the one clear cover
# screen: smoked double bubble, its frame in body colour
pts = [[(.161 * sin(a), .732 - .25 * t - .062 * (1 - cos(a)), .858 + .25 * t - .09 * t * t - .04 * (1 - cos(a))) for a in [i * 1.34 / 12 for i in range(-12, 13)]] for t in [j / 13 for j in range(14)]]
grid(pts[:6], scarlet); grid(pts[5:], glass); grid([[(x * f, y - g, z - h) for x, y, z in pts[0]] for f, g, h in [(1, .004, .004), (.97, .12, .0), (.9, .25, -.03)]], satin)
path3(pts[-1], .005, satin, 7)
for i in [0, -1]: path3([row[i] for row in pts], .009, scarlet, 7)
dash(.53, .90)
radiator(.47, .32, .64, .19)
for s in (-1, 1):
 mirror(fair, s, .53, .93, scarlet, .11)
 ball(on_side(fair, s, .50, .91, .10) + V((s * .02, -.005, .045)), (.028, .008, .010), amber, 10, 6)
clipons(SPEC)
rearsets(SPEC)
# monoposto tail rising over the silencers, the seat pad
tail = [(-.965, .895, 0, .035, .878, .862, .03), (-.94, .905, 0, .09, .872, .84, .08), (-.86, .92, 0, .132, .862, .805, .13), (-.75, .925, 0, .152, .85, .765, .15),
        (-.62, .915, 0, .158, .83, .73, .156), (-.52, .885, 0, .152, .80, .705, .148), (-.44, .80, 0, .14, .75, .69, .13), (-.36, .765, 0, .135, .74, .69, .125)]
skin(tail, scarlet, 30, .7)
ball((0, -.33, .775), (.135, .20, .045), seat_m, 18, 8, R(x=-.12), .73)
for x in (-.06, 0, .06): path3([(x, -.16, .80), (x, -.33, .822), (x, -.49, .846)], .0025, satin, 4)
tail_light(-.962, .870, .052, .014)
indicators(0, 0, 0, -.83, .76, .145)
# ---------------------------------------------------------------- frame, engine, swingarm, exhausts
trellis({'H1': (.045, .47, .90), 'H2': (.05, .44, .72), 'T1': (.13, .20, .70), 'T2': (.142, -.04, .715), 'T3': (.132, -.21, .74),
         'L1': (.14, .24, .52), 'L2': (.15, -.02, .505), 'L3': (.14, -.17, .50), 'S1': (.10, -.60, .79), 'S2': (.075, -.84, .82)},
        [('H1', 'T1'), ('H2', 'T1'), ('H2', 'L1'), ('T1', 'L1'), ('T1', 'T2'), ('L1', 'T2'), ('L1', 'L2'), ('T2', 'L2'), ('T2', 'T3'), ('L2', 'T3'),
         ('L2', 'L3'), ('T3', 'L3'), ('T3', 'S1'), ('L3', 'S1'), ('S1', 'S2')])
tube((-.05, .44, .72), (.05, .44, .72), .012, TRELLIS, 8); tube((-.045, .47, .90), (.045, .47, .90), .012, TRELLIS, 8)
tube((0, .47, .92), (0, .43, .70), .034, TRELLIS, 14)     # the steering head tube
l_twin(SPEC)
swingarm_single(SPEC)
shock((.07, -.20, .70), (.07, -.34, .40))
# exhausts: front header under the engine, rear header down behind the rear cylinder, the two joined on the right and up into the
# twin round silencers under the seat that come out side by side under the tail
path3([(.03, .30, .36), (.05, .27, .22), (.07, .10, .15), (.09, -.20, .18), (.10, -.36, .30)], .022, steel, 10)
path3([(.02, -.22, .66), (.07, -.27, .52), (.10, -.33, .40), (.10, -.38, .34)], .022, steel, 10)
for s in (-1, 1):
 a = V((s * .074, -.45, .605)); b = V((s * .080, -.915, .775)); d = (b - a).normalized()
 path3([(.10, -.38, .34), (s * .07, -.42, .50), a], .022, steel, 10)
 tube(a, b, .052, steel, 22); tube(b, b + d * .018, .050, polish, 22); ring(b + d * .018, d, .042, .005, polish, 20, 4)
 tube(b + d * .012, b + d * .020, .038, satin, 18)
 for u in (.08, .5, .92): ring(a.lerp(b, u), d, .052, .004, polish, 18, 4)
 # heat shield
 grid([[a.lerp(b, t) + V((s * .047, 0, .02)) + V((0, 0, h)) for h in (-.028, .028)] for t in (.15, .45, .75)], satin)
# airbox / battery box under the tank and seat front
box((0, -.18, .73), (.17, .2, .10), satin)
done('996 • body, frame and powertrain', frame)
# the lettering of before stays as parts (so the part numbers hold) but with nothing in them
for n in ('DUCATI fairing -1', '996 -1', 'DUCATI fairing 1', '996 1'): done(n + ' outline', frame)
