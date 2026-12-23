"""world-proposed-v2b.png: the atlas's v2 map (docs/polish/tools/atlas/render_v2.py, left untouched) with Port Aurelia where the game builds it.

The v2 render draws downtown to the plan, south-east of the bridge's foot. The game builds it south-west: Keep Up's downtown runs from the
bridge's end to Altair (Keep Up 8900); Scorpio's and Gemini's docks and Orpheus's street are tied to it by KCITY.place (Keep Up's metre 8745
is the crossing of Kessler Street and Orpheus's street); Libra's two ways (Harbour Heights to Orpheus) are traced from WAYS. This script
reads render_v2.py, swaps its city, its routes and its city names for the 3D map's (map3d/data/city-lines.json, written by map3d/build.py),
and runs it. Every replacement is checked, so a change to render_v2.py that breaks one stops here with the line it could not find.
    python3 -B map3d/build.py && python3 -B map3d/tools/render_v2b.py   -> docs/polish/map/world-proposed-v2b.png"""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
ATLAS = os.path.join(ROOT, 'docs', 'polish', 'tools', 'atlas'); SRC = os.path.join(ATLAS, 'render_v2.py')
CL_PATH = os.path.join(ROOT, 'map3d', 'data', 'city-lines.json')
src = open(SRC).read()
def rep(a, b):
    global src
    if src.count(a) != 1: sys.exit('render_v2b: expected one of %r in render_v2.py, found %d' % (a[:80], src.count(a)))
    src = src.replace(a, b)
def rep_line(prefix, b):
    """replace the whole line that starts with prefix"""
    global src
    L = src.split('\n'); hit = [i for i, l in enumerate(L) if l.startswith(prefix)]
    if len(hit) != 1: sys.exit('render_v2b: expected one line starting %r, found %d' % (prefix[:60], len(hit)))
    L[hit[0]] = b; src = '\n'.join(L)
def rep_block(start, end, b):
    """replace from the line starting `start` up to (not including) the line starting `end`"""
    global src
    L = src.split('\n'); i = [k for k, l in enumerate(L) if l.startswith(start)]; j = [k for k, l in enumerate(L) if l.startswith(end)]
    if len(i) != 1 or len(j) != 1 or j[0] <= i[0]: sys.exit('render_v2b: block %r .. %r not found once' % (start[:50], end[:50]))
    L[i[0]:j[0]] = b.rstrip('\n').split('\n'); src = '\n'.join(L)

# ---- the city's land: the inner harbour cut out of it (water beyond Orpheus's quay and along the container terminal)
_CITYCUT = """CL = json.load(open(%r))
HARB = [tuple(v) for v in CL['harbour']]   # quay side (0-3), the far end (4), the mouth (5, 6), the Presidio's shore (7-9)
_a = CITY.index((-4.05, -5.6)); _b = CITY.index((-4.25, -8.2))
CITY = CITY[:_a + 1] + [(-4.1, -5.78)] + HARB[7:10] + HARB[0:5] + [(-4.22, -7.43)] + CITY[_b:]
LANDS = [NORTH, CITY, EAST]
""" % CL_PATH
rep("LANDS = [NORTH, CITY, EAST]\n", "LANDS = [NORTH, CITY, EAST]\n" + _CITYCUT)
# ---- the city's dressing: the Presidio's woods on the strip north of the harbour, towers along Keep Up's downtown, cranes on the quay
rep("park = (X < -1.7) & (Y > -6.3) & city", "park = (X < -2.9) & (Y > -5.75) & city")
rep("cx, cy = rng.normal(1.75, .22), rng.normal(-6.15, .16)", "cx, cy = rng.normal(-1.75, .26), rng.normal(-5.62, .17)")
rep_block("for y_ in np.arange(-8.75, -7.65, .16):", "for x_ in np.arange(-0.1, 1.9, .25):",
"""for cx_, cy_ in zip(*CL['cranes']):
    ax.add_patch(Rectangle((cx_ + .02, cy_ - .03), .16, .05, angle=-60, color='#8d8b86', zorder=3.3))
    ax.plot(cx_ - .03, cy_ + .03, marker='$\\u03A0$', ms=9, color='#b5432f', zorder=3.5)""")
rep("for x_ in np.arange(-0.1, 1.9, .25): ax.add_patch(Rectangle((x_, -5.11), .035, .14, color='#8d8b86', zorder=3.3))",
    "for x_ in np.arange(-1.7, -0.75, .19): ax.add_patch(Rectangle((x_, -5.02), .035, .12, color='#8d8b86', zorder=3.3))")
# ---- the roads: the city's streets from the 3D map (traced), the rest as v2 had them
P_ = lambda k: "np.array(CL['streets'][%r])" % k
rep_block("KUC = S(", "HEIGHTS = S(",
"KUC = %s\nJ = np.array(CL['places']['PLAZA'])\nATOS = np.array(CL['routes'][2]['parts'][0]['P'])\nGEM = %s\nKESSLER = np.array(CL['routes'][4]['parts'][0]['P'])\n"
"WATERFRONT = np.array(CL['routes'][1]['parts'][0]['P']); WATERFRONT = WATERFRONT[WATERFRONT[:, 1] > -9.62]\nFWY = KUC" % (P_('KUCITY'), P_('GEMI')))
rep_block("HEIGHTS = S(", "REG = T(", "HEIGHTS = %s\nHILL = %s\nHARBOR = %s\nSCORP = %s\nPRESIDIO = %s" % (P_('HL'), P_('HILL'), P_('HARB'), P_('SCO'), P_('LWH')))
rep_line("ELY = np.array([0.0, -5.25])", "ELY = np.array(CL['places']['ELY'])")
rep_line("TOELY = S((-0.53, -5.0)", "TOELY = %s" % P_('TOELY'))
rep_line("ROADS = [KU, KUC, FWY,", "ROADS = [KU, KUC, GEM, KESSLER, HEIGHTS, HILL, HARBOR, SCORP, PRESIDIO, REG, AQ, COAST, CANCER, COUNTY, VALLEY, LAP, ARROYO, HWY, HWYS, SCHOOLHILL, SHORE_E,")
rep("t = S((3.45, -9.1), (3.9, -9.05)); ax.plot(t[:, 0], t[:, 1], color='#3b3a36', lw=2.2, ls=(0, (2, 1.5)), zorder=5.3)          # Coal Road tunnel\n", "")
rep("t = S((-2.4, -5.3), (-3.0, -5.62));", "t = np.array(CL['tunnels'][0]);")
# ---- the scenes: the 3D map's lines, part by part (dotted = not placed by the game's shared frame, or drawn to plan)
rep_block("ROUTES = [  # (number, day, name, time, polyline, dotted)", "LWH_DREAM = [",
"""ROUTES = [(r['n'], r['day'], r['name'], r['time'], np.vstack([np.array(q['P']) for q in r['parts']]), int(all(q['dotted'] for q in r['parts']))) for r in CL['routes']]
PARTS = {r['n']: [(np.array(q['P']), q['dotted']) for q in r['parts']] for r in CL['routes']}""")
rep("for n, d, name, t, P, dot in ROUTES: draw(P, DAY[d], LANE[d], dot)\n", "for n, d, name, t, P, dot in ROUTES:\n    for Q, dq in PARTS[n]: draw(Q, DAY[d], LANE[d], dq)\n")
rep_block("draw(HARBOR, DAY['sat'], 0, 1)", "for a, b in [(GATEH, (3.3, -8.15)),", "lwh = DAY['sun']")
rep("for a, b in [(GATEH, (3.3, -8.15)), ((-3.85, -8.6), (-0.5, -5.25))]:", "for a, b in [(GATEH, np.array(CL['places']['SIBERIA']))]:")
# ---- the city's names
C = "np.array(CL['places'][%r])"
rep_block("place(np.array([0.45, -5.73]), '13 Beaumont Street'", "# what moves: ghost of Beaumont Street before the bridge",
f"""place({C % 'HOUSE13'}, '13 Beaumont Street', .0, -.12, 10.5, '#9a1b1b', SANS2, 'bold', mk='s', ms=7, mc='#b91c1c', ha='center')
area(0.42, -5.45, 'Harbour Heights', 12, '#7a1717', SERIF, 'italic', weight='bold')
place(np.array([1.15, -5.98]), 'Signal Hill', 0, -.11, 10, ha='center', mk='^', ms=6)
place({C % 'LITTLEITALY'}, 'Little Italy (the Piazza)', .08, 0, 9.5, mk='s', ms=5)
place({C % 'ALTAIR'}, 'ALTAIR\\nMarlowe St', .09, -.06, 10.5, '#2a2418', SANS2, 'bold', mk='D', ms=6)
place({C % 'CITYHALL'}, 'City Hall square', .08, .03, 9.5)
place({C % 'ORPHEUS'}, 'ORPHEUS', -.08, .07, 10.5, '#2a2418', SANS2, 'bold', ha='right', mk='D', ms=6)
place({C % 'SIBERIA'}, 'SIBERIA\\nKessler Street', -.09, -.05, 10.5, '#2a2418', SANS2, 'bold', ha='right', mk='D', ms=6)
place({C % 'CT5'}, 'the docks: CT5', -.08, .02, 10, ha='right', mk=None); place({C % 'NORTHYARD'}, 'North Yard', -.08, -.02, 9.5, mk=None, ha='right')
place({C % 'COALROAD'}, 'the Coal Road', 0, -.12, 9.5, mk=None, ha='center')
place({C % 'EMB'}, 'Embarcadero', -.04, .13, 9.5, mk=None, ha='right'); place({C % 'FERRY'}, 'Ferry Terminal', .03, .13, 9, mk=None)
place({C % 'OLDQ'}, 'Old Quarter (placed by hand)', .08, 0, 9, mk='s', ms=4)
place({C % 'PRESIDIO'}, 'headland tunnel', 0, -.12, 9, mk=None, ha='center'); area(-3.3, -6.35, 'the inner harbour', 12, '#2f5670')
text(ax, -1.75, -9.5, 'Aries and the drive to Siberia run on south (dotted): their pages build their own\\ncities from Altair, and do not meet Scorpio\\u2019s Siberia or Ascension Bridge', 9.5, '#5b4a2a', SANS2, ha='center')
place(J + [0, 0], 'the bridge\\u2019s end (no fork)', .07, .1, 9)
""")
rep("ax.add_patch(FancyArrowPatch(ghost + [.03, -.05], (0.4, -5.62),", "ax.add_patch(FancyArrowPatch(ghost + [.03, -.05], tuple(CL['places']['HOUSE13']),")
rep("area(1.3, -7.6, 'P O R T   A U R E L I A', 19,", "area(1.0, -7.4, 'P O R T   A U R E L I A', 19,")
rep("area(-2.9, -6.2, 'the Presidio', 11, '#e8efe0')", "area(-3.5, -5.3, 'the Presidio', 11, '#e8efe0')")
# ---- the words
rep("'One world: the proposed map, v2'", "'One world: the proposed map, v2b'")
rep_line("fig.text(.012, .917,", "fig.text(.012, .917, 'then a short Big Sur stretch before the gold hills, the Solarium and the lighthouse. v2b: downtown moved to match the game, south-west of the bridge\\u2019s foot (Altair, Orpheus, Siberia and the docks where Keep Up, Scorpio and Gemini build them, round an inner harbour).', family=SANS2, fontsize=12.5, color='#4a4234')")
rep_line("fig.text(.012, .902,", "fig.text(.012, .902, 'Traced from the game\\u2019s code: Keep Up (and Leo, Virgo, the race home on it), Scorpio and Gemini, Libra\\u2019s two ways from Beaumont Street, the Regents, Aquarius. Dotted: drawn to plan, or a page not placed by the shared frame (Aries, the drive to Siberia). Campus km, north up.', family=SANS2, fontsize=12.5, color='#4a4234')")
DESC = {r['n']: r['desc'] for r in json.load(open(CL_PATH))['routes']}
rep("cur = None\nfor n, d, name, t, P, dot in ROUTES:", "DESC.update(%r)\ncur = None\nfor n, d, name, t, P, dot in ROUTES:" % {k: DESC[k] for k in ['1', '2', '3', '4', '5', '13', '14', '15', '16', '23']})
rep("fig.savefig(os.path.join(OUT, 'world-proposed-v2.png')", "fig.savefig(os.path.join(OUT, 'world-proposed-v2b.png')")
sys.path.insert(0, ATLAS); os.chdir(ATLAS)
exec(compile(src, SRC.replace('render_v2.py', 'render_v2b(generated)'), 'exec'), {'__file__': SRC, '__name__': '__main__'})
