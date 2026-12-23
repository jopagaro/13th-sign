"""Sunday morning in the car park (../sunday.js, sun-car-park): Vera's helmet, on the wall beside her and then on her head. A small mesh in the courtyard's
car format, as ../quadprops.py makes them. Axes as the cars': x right, y forward (the visor), z up; its origin under the middle of the shell. Red, as her
Ducati is red (the bike itself is out of sight in the redwoods this morning: writing/sunday-CLARITY.md)."""
import importlib.util
from math import sin, cos, pi
from pathlib import Path

_spec = importlib.util.spec_from_file_location('quadprops_', Path(__file__).resolve().parent.parent / 'quadprops.py')
_q = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_q)
pack = _q.pack

RED, VISOR, BLACK = (150, 16, 14, 1), (14, 16, 20, 3), (22, 22, 24, 1)


def helmet():
    V, I = [], []
    R, H, Z0 = .148, .17, .0          # the shell: a dome over a short cylinder, slightly longer front to back
    nu, nv = 24, 9
    def shell(u, v):                  # u round, v from the rim (0) to the crown (1)
        a = u * 2 * pi
        if v < .3:
            r, z = R, Z0 + v / .3 * .1
        else:
            t = (v - .3) / .7 * pi / 2
            r, z = R * cos(t), Z0 + .1 + H * sin(t)
        return (r * sin(a) * .97, r * cos(a) * 1.08, z)
    P = [[shell(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu):
            a, b, c, d = P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]
            m = [(a[k] + c[k]) / 2 for k in range(3)]
            n = (m[0] / .97, m[1] / 1.08, m[2] - Z0 - .1 if j >= 3 else 0)
            l = sum(x * x for x in n) ** .5 or 1; n = tuple(x / l for x in n)
            ang = (i + .5) / nu * 2 * pi
            front = cos(ang) > .55 and 1 <= j <= 4          # the visor: a band across the face
            col = VISOR if front else RED
            base = len(V); V += [(p, n, col) for p in (a, b, c, d)]; I += [base, base + 1, base + 2, base, base + 2, base + 3]
    # the rim, a black lip all round
    for i in range(nu):
        a0, a1 = i / nu * 2 * pi, (i + 1) / nu * 2 * pi
        p = lambda a, r, z: (r * sin(a) * .97, r * cos(a) * 1.08, z)
        q = [p(a0, R - .02, Z0), p(a1, R - .02, Z0), p(a1, R + .004, Z0), p(a0, R + .004, Z0)]
        base = len(V); V += [(x, (0, 0, -1), BLACK) for x in q]; I += [base, base + 2, base + 1, base, base + 3, base + 2]
    return pack(V, I)


def props():
    return {'helmet': helmet()}


if __name__ == '__main__':
    for k, (i, b) in props().items(): print(k, i, len(b))
