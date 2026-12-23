"""The city pages set down where the game builds them (campus metres): Keep Up's frame is the reference (its downtown is south-west of
the bridge's foot). Scorpio's world is tied to Keep Up's by its own KCITY.place (Keep Up's metre 8745 is Scorpio's crossing, 160 m up
Orpheus's street); Gemini's lap is the same docks as Scorpio's (fitted on their shared landmarks); Going Home, Virgo and Pisces by their
bridge (deck start and landing on Keep Up's); Aries and the drive to Siberia leave from Altair's kerb (Keep Up 8900); Leo by its bridge.
    python3 map3d/tools/city.py   -> map3d/data/city.json"""
import json, math, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '..', 'data')
L = lambda k: json.load(open(os.path.join(DATA, k + '.json')))
D = {k: L(k) for k in ['keep-up', 'scorpio', 'gemini', 'aries', 'altair-to-siberia', 'leo', 'going-home', 'virgo', 'pisces']}
def arr(k): return np.array([q[:4] for q in D[k]['pts']], float)
def at(k, s):
    P = arr(k); i = int(np.argmin(abs(P[:, 0] - s))); return P[i, 1:3].copy()
def head(k, s, d=10):
    a, b = at(k, s - d), at(k, s + d); return math.atan2(b[0] - a[0], b[1] - a[1])
KU = lambda p: np.array([-1 - p[0], -65 - p[1]])                    # Keep Up world -> campus
def rot(v, th):                                                     # clockwise turn by th
    c, s = math.cos(th), math.sin(th); return np.array([v[0] * c + v[1] * s, -v[0] * s + v[1] * c])
def rigid2(pa, pb, qa, qb):
    """page points pa, pb -> Keep Up points qa, qb: a turn about pa (no scale), pa on qa; returns f and the length mismatch"""
    th = math.atan2(*(pb - pa)) - math.atan2(*(qb - qa))
    return (lambda p: qa + rot(np.asarray(p) - pa, -th) * 1), np.hypot(*(pb - pa)) - np.hypot(*(qb - qa))
def kfit(A, B, reflect=False):
    """least-squares rigid fit A -> B (2D), optionally with a mirror"""
    A = np.asarray(A, float); B = np.asarray(B, float)
    if reflect: A = A * [-1, 1]
    ca, cb = A.mean(0), B.mean(0); H = (A - ca).T @ (B - cb); U, S, Vt = np.linalg.svd(H); R = (U @ Vt).T
    if np.linalg.det(R) < 0: Vt[-1] *= -1; R = (U @ Vt).T
    f = lambda p: (R @ ((np.asarray(p, float) * ([-1, 1] if reflect else [1, 1])) - ca)) + cb
    return f
out = {}
# ---- Keep Up: its whole road, campus
kuP = arr('keep-up'); out['keep-up'] = [[q[0], *KU(q[1:3]), q[3] + 268] for q in kuP]
def kat(s, x=0):
    p = at('keep-up', s); h = head('keep-up', s); return p + x * np.array([math.cos(h), -math.sin(h)])
# ---- Scorpio's world is Gemini's lap (routes/scorpio/world.js runs it backwards, Gemini metre g = 3930 - s). Kessler Street (x = 0, Siberia's
# door at (0, 0)) runs on south to the crossing with Orpheus's street at (0, -272) (SC.cross); Orpheus's street runs east from it along
# y = -272 (Orpheus at x 156, the quay at 236). KCITY.place puts the crossing on Keep Up's metre 8745 with Kessler Street along Keep Up's
# heading there (Scorpio leaves the crossing on Keep Up's road backwards, to City Hall): lap +y is Keep Up's way on, lap +x its right.
O = at('keep-up', 8745); hk = head('keep-up', 8745); FW = np.array([math.sin(hk), math.cos(hk)]); RT = np.array([math.cos(hk), -math.sin(hk)])
GK = lambda p: KU(O + RT * p[0] + FW * (p[1] + 272))                  # Gemini/Scorpio lap -> campus
out['gemini'] = [[q[0], *GK(q[1:3]), 25.0] for q in arr('gemini')]
Lg = D['gemini']['length'] or 4032
G = arr('gemini')
def gat(g):
    g = g % Lg; i = int(np.argmin(abs(G[:, 0] - g))); return G[i, 1:3]
sc = []
for s_ in range(-80, 200, 4): sc.append([s_, *GK([156 - s_, -272])])                       # Orpheus's street, the quay -> Canal Street
for s_ in range(200, 4160, 10): sc.append([s_, *GK(gat(3930 - s_))])                        # the lap backwards to Kessler Street
for s_ in range(4160, 4202, 4): sc.append([s_, *GK([0, -230 - (s_ - 4160)])])               # Kessler Street to the crossing
for s_ in range(4202, 4400, 6): sc.append([s_, *KU(at('keep-up', 8745 - (s_ - 4202)))])     # Union Street, Keep Up's road backwards, to City Hall
out['scorpio'] = [[q[0], q[1], q[2], 25.0] for q in sc]
GF = GK; gerr = 0; grefl = False
# ---- Going Home, Virgo: deck start (1090) on Keep Up's 6170, landing (2380) on 4880; Pisces likewise (1090 -> 6170, land 2170 -> 4880)
fits = {}
for k, a, b in [('going-home', 1090, 2380), ('virgo', 1090, 2380), ('pisces', 1090, 2170)]:
    f, mis = rigid2(at(k, a), at(k, b), at('keep-up', 6170), at('keep-up', 4880)); fits[k] = round(mis)
    out[k] = [[q[0], *KU(f(q[1:3])), q[3]] for q in arr(k)]
# ---- Leo: its bridge (2300 is on the deck going north; 3590 Ascension Head) on Keep Up's
f, mis = rigid2(at('leo', 2300), at('leo', 3590), at('keep-up', 5525), at('keep-up', 4720)); fits['leo'] = round(mis)
out['leo'] = [[q[0], *KU(f(q[1:3])), q[3]] for q in arr('leo')]
# ---- Aries and the drive to Siberia (w3-city, 23 Dec): both pages lay their road in Keep Up's world itself, so no fitting
for k in ['aries', 'altair-to-siberia']:
    out[k] = [[q[0], *KU(q[1:3]), 25.0] for q in arr(k)]
# ---- places, campus
gs = dict((n, s_) for s_, n in D['gemini']['sections'])
P = {'altair': KU(at('keep-up', 8900)), 'orpheus': GK([156, -272]), 'quay': GK([236, -272]), 'crossing': GK([0, -272]), 'cityhall': KU(at('keep-up', 8520)),
     'siberia': GK([0, 0]), 'ct5': GK(gat(gs['Container Terminal 5'] + 250)), 'northyard': GK(gat(gs['North Yard'] + 200)), 'coalroad': GK(gat(gs['The Coal Road'] + 80)) if 'The Coal Road' in gs else GK(gat(1850)),
     'slip': GK(gat(gs['Slip Road'])), 'refinery': GK(gat(gs['Refinery Road'] + 200)), 'canal': GK(gat(gs['Canal Street'] + 200)), 'oldquarter': None}
# the drive to Siberia's Old Quarter (its houses on Ramp Street past Vallejo), its end at Siberia's door; Aries under the bridge and at the pier end
a2 = np.array([q[:3] for q in out['altair-to-siberia']]); i = int(np.argmin(abs(a2[:, 0] - 1700))); P['oldquarter'] = a2[i, 1:3]
P['a2s_end'] = a2[int(np.argmin(abs(a2[:, 0] - 4490))), 1:3]
ar = np.array([q[:3] for q in out['aries']]); P['aries_bridge'] = ar[int(np.argmin(abs(ar[:, 0] - 3640))), 1:3]; P['aries_end'] = ar[int(np.argmin(abs(ar[:, 0] - 4491))), 1:3]
for k in ['going-home', 'virgo', 'pisces']:
    g = np.array([q[:3] for q in out[k]]); P[k + '_start'] = g[0, 1:3]
pz = np.array([q[:3] for q in out['pisces']]); P['pisces_docks'] = pz[int(np.argmin(abs(pz[:, 0] + 6630))), 1:3]; P['pisces_water'] = pz[int(np.argmin(abs(pz[:, 0] + 4620))), 1:3]
lz = np.array([q[:3] for q in out['leo']]); P['leo_start'] = lz[0, 1:3]; P['leo_end'] = lz[-1, 1:3]
# the inner harbour: the water beyond Orpheus's quay (routes/libra/ocity.js OC_WATER) and along the container terminal's side of the lap
# (Gemini's x ~ 226: CT5, the quay line), opening west to the Pacific; the Presidio's strip between it and the strait
harb = [GK([175, -440]), GK([200, -150]), GK([245, 300]), GK([252, 1080]), np.array([-3300., -7350.]), np.array([-4600., -7450.]), np.array([-4600., -5800.]),
        np.array([-3400., -5730.]), np.array([-2800., -5730.]), np.array([-2520., -5790.])]
cranes = [GK([238, y]) for y in range(420, 1060, 125)]
res = {'routes': out, 'places': {k: [round(float(v[0]), 1), round(float(v[1]), 1)] for k, v in P.items() if v is not None},
       'harbour': [[round(float(v[0]), 1), round(float(v[1]), 1)] for v in harb], 'cranes': [[round(float(v[0]), 1), round(float(v[1]), 1)] for v in cranes],
       'fit': {'gemini_rms_m': round(gerr), 'gemini_mirrored': grefl, 'length_mismatch_m': fits}}
json.dump(res, open(os.path.join(DATA, 'city.json'), 'w'))
if __name__ == '__main__':
    for k, v in res['places'].items(): print(k.ljust(16), '(%.2f, %.2f) km' % (v[0] / 1000, v[1] / 1000))
    print(res['fit'])
