"""map3d copy of docs/polish/tools/atlas/frames.py (reads/writes map3d/data)."""
"""Puts every traced road into one frame: campus metres (x east, y north, origin the quad), as docs/CAMPUS.md and docs/map/mountain.py do.
Pages that share a frame are moved together; a page with a frame of its own is set down at the place where the story hands over to it."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
def load(p):
    o = json.load(open(os.path.join(HERE, '..', 'data', p + '.json'))); o['P'] = {round(q[0]): q[1:] for q in o['pts']}; return o
def near(o, s):
    k = min(o['P'], key=lambda t: abs(t - s)); return o['P'][k]
def head(o, s, d=10):
    a, b = near(o, s - d), near(o, s + d); return math.atan2(b[0] - a[0], b[1] - a[1])
def rigid(th, ox, oy, sx=0, sy=0):
    """clockwise turn th about the page point (sx, sy), which lands on (ox, oy)"""
    c, s_ = math.cos(th), math.sin(th)
    return lambda x, y: (ox + (x - sx) * c + (y - sy) * s_, oy - (x - sx) * s_ + (y - sy) * c)
def anchor(o, s, to, hd):
    """page o's metre s lands on campus point `to`, its heading there becomes hd (clockwise from campus north)"""
    p = near(o, s); return rigid(hd - head(o, s), to[0], to[1], p[0], p[1])
FRONT = (428.0, -5.8)
def build():
    T = {}; D = {k: load(k) for k in [f[:-5] for f in os.listdir(os.path.join(HERE, '..', 'data')) if f.endswith('.json')]}
    ku = lambda x, y: (-1 - x, -65 - y)                         # Keep Up's world -> campus
    for k in ['keep-up', 'libra', 'leo']: T[k] = ku
    rg = D['regents']; g = near(rg, 356)
    reg = lambda x, y: (FRONT[0] + (y - g[1]), FRONT[1] - (x - g[0]))
    for k in ['regents', 'rivalry', 'aquarius']: T[k] = reg
    # Going Home (and Virgo, Pisces from JB on): its Lodge Gate (M.lodge 5880) on campus (0,-57), heading north up the lane
    T['going-home'] = anchor(D['going-home'], 5880, (0, -57), 0.0)
    T['virgo'] = anchor(D['virgo'], 5880, (0, -57), 0.0)
    T['pisces'] = anchor(D['pisces'], 5480 - 400 + 400, (0, -57), 0.0) if False else None
    # Pisces' line ends where Going Home's does: same shape from JB on; fit on its last 300 m to Going Home's
    gh = D['going-home']; ps = D['pisces']
    pe = ps['pts'][-1]; ge = gh['pts'][-1]
    T['pisces'] = (lambda f: (lambda x, y: f(x - pe[1] + ge[1], y - pe[2] + ge[2])))(T['going-home'])
    # Cancer starts where the Regents page leaves the Cove (Eli drives on out of the village, the race's way)
    kp = T['regents'](*near(rg, 4825)[:2]); hR = head(rg, 4790) + math.pi / 2
    T['cancer'] = anchor(D['cancer'], -1000, kp, hR)
    # Sagittarius (and Taurus, the same frame): its Front Gates (SG.gates 9440) on the campus Front Gates, driving in westward
    T['sagittarius'] = anchor(D['sagittarius'], 9440, FRONT, -math.pi / 2)
    T['taurus'] = T['sagittarius']
    # Capricorn: its gate piers (M.gate, s -4250) on the Front Gates, driving out eastward
    T['capricorn'] = anchor(D['capricorn'], -4250, FRONT, math.pi / 2)
    # the observatory road: its upper gate (G 1909) is Capricorn's upper gate (4575); going up there is coming down there, turned round
    cp = T['capricorn'](*near(D['capricorn'], 4575)[:2]); hc = head(D['capricorn'], 4575) + 0
    # Capricorn's own heading in campus at 4575:
    a = T['capricorn'](*near(D['capricorn'], 4565)[:2]); b = T['capricorn'](*near(D['capricorn'], 4585)[:2])
    hcc = math.atan2(b[0] - a[0], b[1] - a[1])
    T['observatory-road'] = anchor(D['observatory-road'], 1909, cp, hcc + math.pi)
    # the city: Aries and the drive to Siberia start at Altair's kerb (Keep Up's 8900), the way Keep Up arrives
    ka = ku(*near(D['keep-up'], 8900)[:2]); a = ku(*near(D['keep-up'], 8890)[:2]); b = ku(*near(D['keep-up'], 8910)[:2]); hk = math.atan2(b[0] - a[0], b[1] - a[1])
    T['aries'] = anchor(D['aries'], 0, ka, hk)
    T['altair-to-siberia'] = anchor(D['altair-to-siberia'], 0, ka, hk)
    # Gemini's lap starts and ends at Siberia's door: the drive to Siberia ends there
    ae = D['altair-to-siberia']; e = T['altair-to-siberia'](*near(ae, 2940)[:2]); a = T['altair-to-siberia'](*near(ae, 2930)[:2]); b = T['altair-to-siberia'](*near(ae, 2950)[:2])
    T['gemini'] = anchor(D['gemini'], 4035, e, math.atan2(b[0] - a[0], b[1] - a[1]))
    out = {}
    for k, o in D.items():
        f = T.get(k)
        if not f: continue
        out[k] = {'pts': [[q[0], *f(q[1], q[2]), q[3]] for q in o['pts']], 'title': o.get('title'), 'sections': o.get('sections'), 'A': o.get('A'), 'M': o.get('M'), 'SG': o.get('SG')}
    return out
if __name__ == '__main__':
    W = build(); json.dump(W, open(os.path.join(HERE, '..', 'data', 'world.json'), 'w'))
    def at(k, s):
        p = min(W[k]['pts'], key=lambda q: abs(q[0] - s)); return '(%.2f, %.2f) km z %.0f' % (p[1] / 1000, p[2] / 1000, p[3])
    for k, s, n in [('keep-up', 0, 'KU start'), ('keep-up', 545, 'Summit Gas'), ('keep-up', 3620, 'tunnel 1'), ('keep-up', 4720, 'Harbour Heights'), ('keep-up', 4880, 'bridge N'), ('keep-up', 6170, 'bridge S'), ('keep-up', 8900, 'Altair'),
                    ('libra', 4978, 'Beaumont 13'), ('regents', 356, 'Front Gates'), ('regents', 3000, 'Hale Farm'), ('regents', 4700, 'Cove finish'), ('aquarius', 0, 'Naomi garage'), ('aquarius', 3160, 'Vista Pt'), ('aquarius', 4000, 'Aq summit'),
                    ('going-home', 0, 'GH Kessler'), ('going-home', 1090, 'GH deck'), ('going-home', 2170, 'GH land'), ('virgo', 0, 'Virgo Altair'), ('cancer', 0, 'Solarium'), ('cancer', 2020, 'lighthouse'),
                    ('sagittarius', 0, 'vineyard'), ('sagittarius', 2390, 'T junction'), ('sagittarius', 7250, 'headland'), ('capricorn', 0, 'gatehouse'), ('capricorn', 4465, 'Capr top'), ('capricorn', 7200, 'Capr city'),
                    ('observatory-road', 0, 'Elysium (obs road)'), ('aries', 2640, 'Aries bridge'), ('aries', 4000, 'Long Pier'), ('altair-to-siberia', 2940, 'Siberia'), ('leo', 4880, 'Leo island')]:
        try: print(n.ljust(22), at(k, s))
        except Exception as x: print(n, 'ERR', x)
