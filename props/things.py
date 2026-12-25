"""props/things.py: the small things the dialogue talks about, built once, chunky and readable in the game's PS2 look.

Every thing is a small mesh in the courtyard's car format (../courtyard/src/car_export.py: 14 bytes a vertex: int16 x,y,z metres*9000, int8 normal*126,
a pad byte, sRGB r,g,b, a kind; then uint32 indices; kinds 0 matte, 1 dark trim, 2 chrome, 3 satin metal). That format is the interchange format:
  - the opening's yard draws them as it draws its parked cars (opening/build.py puts them in PACK.yard.cars, under their own names);
  - ../props/hold.js decodes the same bytes (window.THINGS, written by js() below) and turns them into whatever a page draws: a Leaf of the rooms
    (Room 207, Pembroke's office) with the room's own flat colours, or plain triangles for a page with a shader of its own.
Axes: x right, y forward (the face you read), z up; metres. Origin: where it is held (the middle of the grip), or, for things that lie or stand, the
middle of the underside. Each builder says which.

Nothing here is drawn from somebody else's model: no licensed walkie-talkie, key or paper prop was found that is small enough and in this style
(see CREDITS.md, "Built in code"). Run `python3 props/things.py` to list them with their sizes.
"""
import base64, json, struct
from math import sin, cos, pi, sqrt

# ---------------------------------------------------------------- the mesh builder
class M:
    def __init__(s): s.V, s.I = [], []
    def quad(s, a, b, c, d, n, col):
        o = len(s.V); s.V += [(p, n, col) for p in (a, b, c, d)]; s.I += [o, o + 1, o + 2, o, o + 2, o + 3]
    def tri(s, a, b, c, col):
        n = _nrm(_cross(_sub(b, a), _sub(c, a))); o = len(s.V); s.V += [(a, n, col), (b, n, col), (c, n, col)]; s.I += [o, o + 1, o + 2]
    def box(s, x0, y0, z0, x1, y1, z1, col, T=None):
        """an upright box, then put through T (a function of a point, and of a direction) if given"""
        f = T or (lambda p, d=False: p)
        for n, q in (((1, 0, 0), [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)]), ((-1, 0, 0), [(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)]),
                     ((0, 1, 0), [(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)]), ((0, -1, 0), [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]),
                     ((0, 0, 1), [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]), ((0, 0, -1), [(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)])):
            s.quad(*[f(p) for p in q], f(n, True), col)
    def tube(s, a, b, r, col, sides=8, r1=None, caps=True):
        """a round rod from a to b, radius r (r1 at b)"""
        r1 = r if r1 is None else r1
        d = _nrm(_sub(b, a)); u = (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0); x = _nrm(_cross(d, u)); y = _cross(d, x)
        ring = lambda c, rr, k: tuple(c[i] + (x[i] * cos(k) + y[i] * sin(k)) * rr for i in range(3))
        for j in range(sides):
            k0, k1 = j / sides * 2 * pi, (j + 1) / sides * 2 * pi; km = (k0 + k1) / 2
            n = tuple(x[i] * cos(km) + y[i] * sin(km) for i in range(3))
            s.quad(ring(a, r, k0), ring(a, r, k1), ring(b, r1, k1), ring(b, r1, k0), n, col)
            if caps:
                s.tri(a, ring(a, r, k1), ring(a, r, k0), col); s.tri(b, ring(b, r1, k0), ring(b, r1, k1), col)
    def blob(s, c, R, col, nu=10, nv=6, squash=None):
        """an ellipsoid at c with half sizes R; squash(u,v)->scale lets it sag"""
        P = []
        for j in range(nv + 1):
            v = j / nv * pi - pi / 2; row = []
            for i in range(nu + 1):
                u = i / nu * 2 * pi; k = squash(u, v) if squash else 1
                row.append(((cos(v) * sin(u), cos(v) * cos(u), sin(v)), k))
            P.append(row)
        for j in range(nv):
            for i in range(nu):
                q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]
                pts = [tuple(c[m] + e[0][m] * R[m] * e[1] for m in range(3)) for e in q]
                nn = _nrm(tuple(sum(e[0][m] for e in q) / R[m] for m in range(3)))
                s.quad(*pts, nn, col)
    def pack(s):
        out = bytearray()
        for p, n, c in s.V:
            out += struct.pack('<3h3bB4B', *(max(-32767, min(32767, round(v * 9000))) for v in p), *(max(-127, min(127, round(v * 126))) for v in n), 0, *c)
        out += struct.pack('<%dI' % len(s.I), *s.I)
        mn = [round(min(v[0][i] for v in s.V), 3) for i in range(3)]; mx = [round(max(v[0][i] for v in s.V), 3) for i in range(3)]
        return {'verts': len(s.V), 'opaque': [0, len(s.I)], 'glass': [len(s.I), 0], 'min': mn, 'max': mx}, bytes(out)

_sub = lambda a, b: (a[0] - b[0], a[1] - b[1], a[2] - b[2])
_cross = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def _nrm(a):
    l = sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) or 1; return (a[0] / l, a[1] / l, a[2] / l)
def turn(yaw=0, pitch=0, roll=0, at=(0, 0, 0)):
    """a transform for M.box: roll about y, pitch about x, yaw about z, then moved to at"""
    cy, sy, cp, sp, cr, sr = cos(yaw), sin(yaw), cos(pitch), sin(pitch), cos(roll), sin(roll)
    def f(p, d=False):
        x, y, z = p; x, z = x * cr + z * sr, -x * sr + z * cr; y, z = y * cp - z * sp, y * sp + z * cp; x, y = x * cy + y * sy, -x * sy + y * cy
        return (x, y, z) if d else (x + at[0], y + at[1], z + at[2])
    return f

# a 3x5 pixel font, enough for numbers, a few letters and the key-tag marks
FONT = {'0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111',
        '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', 'C': '111100100100111', 'H': '101101111101101',
        'S': '111100111001111', 'I': '111010010010111', 'N': '101111111111101', 'L': '100100100100111', 'A': '010101111101101', 'R': '110101110101101',
        'E': '111100110100111', 'F': '111100110100100', 'O': '111101101101111', 'T': '111010010010010', 'P': '111101111100100', 'Y': '101101010010010',
        'M': '101111111101101', 'W': '101101111111101', 'K': '101110100110101', 'U': '101101101101111', 'V': '101101101101010', ' ': '000000000000000',
        '.': '000000000000010', '-': '000000111000000', '+': '000010111010000', "'": '010010000000000', 'Z': '111001010100111'}
def _flat(m, a, b, z0, z1, y, col, face):
    """one face-on rectangle (no sides): x from a to b, z from z0 to z1, on the plane y, seen from +y (face 1) or -y"""
    if face > 0: m.quad((a, y, z0), (b, y, z0), (b, y, z1), (a, y, z1), (0, 1, 0), col)
    else: m.quad((b, y, z0), (a, y, z0), (a, y, z1), (b, y, z1), (0, -1, 0), col)
def _runs(m, cells, px, y, col, face):
    """cells: {(row, col)} of a pixel picture, x of col 0 and z of row 0 given by cells' own origin; each row's runs of pixels become one rectangle"""
    rows = {}
    for (j, i), (x, z) in cells.items(): rows.setdefault(j, []).append((i, x, z))
    for j, L in rows.items():
        L.sort(); k = 0
        while k < len(L):
            e = k
            while e + 1 < len(L) and L[e + 1][0] == L[e][0] + 1: e += 1
            xs = sorted((L[k][1], L[e][1] + px * face)); _flat(m, xs[0] if face > 0 else xs[1], xs[1] if face > 0 else xs[0], L[k][2] - px, L[k][2], y, col, face); k = e + 1
def text(m, s, x0, z0, px, y, col, face=1):
    """pixel letters on a plane facing +y (face=1) or -y (face=-1): x0,z0 the top left of the first letter, px one pixel"""
    cells = {}
    for ci, ch in enumerate(s):
        g = FONT.get(ch, FONT[' '])
        for j in range(5):
            for i in range(3):
                if g[j * 3 + i] == '1': cells[(j, ci * 4 + i)] = (x0 + (ci * 4 + i) * px * face, z0 - j * px)
    _runs(m, cells, px, y, col, face)
def glyph(m, rows, cx, cz, px, y, col, face=1):
    """a small picture from rows of '#'/'.', centred on cx, cz, on a plane facing +y or -y"""
    H, W = len(rows), len(rows[0]); cells = {}
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '#': cells[(j, i)] = (cx + (i - W / 2) * px * face, cz + (H / 2 - j) * px)
    _runs(m, cells, px, y, col, face)

# ---------------------------------------------------------------- colours (sRGB, kind)
YELLOW, RUBBER, GRILLE, LCD, LCDINK = (184, 132, 16, 0), (26, 26, 28, 1), (44, 46, 50, 1), (176, 214, 150, 0), (24, 40, 20, 0)
CANVAS, CANVAS2, STRAP = (112, 96, 62, 0), (88, 74, 48, 0), (64, 46, 30, 1)
SILVER, STEEL, BRASS, IRON, GREENRUST = (196, 198, 204, 3), (150, 154, 160, 3), (190, 150, 70, 3), (58, 52, 46, 3), (40, 62, 44, 1)
PAPER, PAPER2, INK, CREAM, GOLD = (238, 234, 220, 0), (224, 219, 200, 0), (40, 44, 60, 0), (232, 222, 196, 0), (204, 164, 72, 3)
NAVY, BLACK, BLACKLEATHER, BROWN, TAN, WHITE = (22, 34, 72, 0), (18, 18, 20, 1), (24, 20, 18, 1), (74, 42, 22, 1), (146, 100, 56, 0), (236, 236, 230, 0)
PIPEGREY, RED, LEATHERS = (78, 84, 76, 3), (170, 28, 26, 0), [(120, 70, 30, 1), (28, 26, 24, 1), (110, 18, 22, 1), (22, 40, 70, 1), (40, 70, 44, 1)]

# ---------------------------------------------------------------- the things
def radio():
    """Charlie's dad's marine VHF handheld (sat-radios, every 'channel thirteen' afterwards). Held: origin in the middle of the body. Yellow, as marine
    radios are, so it reads across a car park; a black antenna, a black grille, and a pale screen that says 13. 9 x 5 x 19 cm (a little over life)."""
    m = M(); W, D, H = .045, .025, .095
    m.box(-W, -D, -H, W, D, H, YELLOW)
    m.box(-W - .004, -D + .004, -H + .02, -W, D - .004, H - .03, RUBBER); m.box(W, -D + .004, -H + .02, W + .004, D - .004, H - .03, RUBBER)   # side grips
    m.box(-W + .006, D, -H + .012, W - .006, D + .004, -H + .085, GRILLE)                           # the speaker
    for k in range(5): m.box(-W + .012, D + .004, -H + .02 + k * .013, W - .012, D + .0055, -H + .025 + k * .013, RUBBER)
    m.box(-W + .008, D, H - .07, W - .008, D + .003, H - .012, RUBBER)                              # the screen's bezel
    m.box(-W + .012, D + .003, H - .066, W - .012, D + .0045, H - .016, LCD)
    text(m, '13', -.0135, H - .024, .0042, D + .0047, LCDINK)                                     # big: CH 13
    text(m, 'CH', -W + .014, H - .056, .0019, D + .0047, LCDINK)
    m.tube((-W + .016, 0, H), (-W + .016, 0, H + .16), .0065, RUBBER, 6, .004)                      # the antenna
    m.tube((W - .016, 0, H), (W - .016, 0, H + .022), .009, RUBBER, 8)                              # the knob
    m.box(-.016, -D - .006, -.02, .016, -D, .05, RUBBER)                                            # belt clip
    m.box(-.02, D, -H - .004, .02, D + .003, -H + .004, RUBBER)
    return m

def radio_bag():
    """Charlie's canvas bag, the radios in it, their antennas and yellow tops out of the mouth. Origin: where his hand holds the straps, the bag hangs below it."""
    m = M(); W, D, H, top = .2, .09, .32, -.18
    z0, z1 = top - H, top
    m.box(-W, -D, z0, W, D, z1, CANVAS)
    m.box(-W - .002, -D - .002, z0, W + .002, D + .002, z0 + .04, CANVAS2)                           # the bottom, a darker band
    m.box(-W - .003, -D - .003, z1 - .03, W + .003, D + .003, z1, CANVAS2)                          # the hem
    for x in (-.11, .11):                                                                           # the two straps up to the hand
        m.box(x - .018, -D - .006, z1 - .12, x + .018, -D - .002, z1, STRAP); m.box(x - .018, D + .002, z1 - .12, x + .018, D + .006, z1, STRAP)
    m.tube((-.11, -D - .004, z1), (0, -.004, .01), .01, STRAP, 5); m.tube((.11, -D - .004, z1), (0, -.004, .01), .01, STRAP, 5)
    m.tube((-.11, D + .004, z1), (0, .004, .01), .01, STRAP, 5); m.tube((.11, D + .004, z1), (0, .004, .01), .01, STRAP, 5)
    for i, (x, y) in enumerate(((-.12, -.03), (-.04, .03), (.05, -.02), (.13, .025))):           # radios standing in it
        m.box(x - .035, y - .02, z1 - .08, x + .035, y + .02, z1 + .03, YELLOW)
        m.tube((x - .02, y, z1 + .03), (x - .02 + .01 * (i - 1.5), y, z1 + .16), .006, RUBBER, 5, .004)
    m.box(-.07, D + .002, z0 + .12, .07, D + .004, z0 + .2, (60, 64, 80, 0))                         # a stencilled name tag: the boat's
    text(m, 'SEA', -.034, z0 + .185, .0062, D + .0045, WHITE)
    return m

def keyring(tag='none', fob=None, n=2, scale=1.0):
    """a key ring held between finger and thumb: origin at the ring. Keys hang down (-z); the tag hangs beside them facing +y.
    tag: 'crab' (Coralie: two curls, a '69' if you read it wrong), 'bull', 'arrow', 'm' (Vera: M with a loop), 'mtail' (Scarlett), 'none'; fob: a leather colour"""
    m = M(); s = scale
    m.tube((0, 0, .012 * s), (0, 0, -.012 * s), .016 * s, SILVER, 10, caps=False)                    # the ring, as a short tube
    for i in range(n):
        a = (i - (n - 1) / 2) * .35; T = turn(roll=a, at=(sin(a) * .016 * s, 0, -.012 * s))
        m.box(-.011 * s, -.003 * s, -.03 * s, .011 * s, .003 * s, 0, BRASS if i else SILVER, T)    # the bow
        m.box(-.004 * s, -.002 * s, -.075 * s, .005 * s, .002 * s, -.03 * s, BRASS if i else SILVER, T)   # the blade
        for k in range(3): m.box(.005 * s, -.002 * s, (-.07 + k * .013) * s, .008 * s, .002 * s, (-.064 + k * .013) * s, BRASS if i else SILVER, T)
    if fob is not None:
        T = turn(roll=-.5, at=(-.02 * s, 0, -.014 * s))
        m.box(-.016 * s, -.006 * s, -.085 * s, .016 * s, .006 * s, -.01 * s, LEATHERS[fob], T)
        m.box(-.01 * s, .006 * s, -.05 * s, .01 * s, .008 * s, -.03 * s, SILVER, T)
    if tag != 'none':
        R, cz, cx = .03 * s, -.05 * s, .035 * s                                                   # a silver disc, 6 cm across: you are meant to read it
        m.tube((cx, -.002 * s, cz), (cx, .002 * s, cz), R, SILVER, 16)
        m.tube((cx, -.002 * s, cz + R), (0, 0, -.012 * s), .002 * s, SILVER, 4)
        art = {'crab': ['..........', '.##....##.', '#..#..#..#', '#.....#...', '#..#..#..#', '.##....##.', '..........', '.########.', '#.#.##.#.#', '..........'],
               'bull': ['#........#', '##......##', '.##....##.', '..######..', '..#.##.#..', '..######..', '...####...', '...#..#...', '....##....', '..........'],
               'arrow': ['......#...', '......##..', '#########.', '#########.', '......##..', '......#...', '..........', '..........', '..........', '..........'],
               'm': ['..........', '#...#.....', '##.##.....', '#.#.#.###.', '#...#.#.#.', '#...#.###.', '#...#...#.', '......###.', '..........', '..........'],
               'mtail': ['..........', '#...#.....', '##.##.....', '#.#.#.....', '#...#.....', '#...#.#...', '#...#..##.', '.........#', '..........', '..........']}[tag]
        if tag == 'arrow': art = art[:7] + ['..........'] * 3
        for f in (1, -1): glyph(m, art, cx, cz + .002 * s, .0052 * s, .0025 * s * f, BLACK, face=f)
    return m

OLDBRASS = (150, 116, 58, 3)                                                                        # pond-dulled brass, satin metal

def oldkeys():
    """Theo's five old keys from the pond, on one iron ring, one of them slimy (green-black). Origin at the ring."""
    m = M(); m.tube((0, 0, .014), (0, 0, -.014), .028, IRON, 10, caps=False)
    for i in range(5):
        a = (i - 2) * .32; T = turn(roll=a, at=(sin(a) * .028, 0, -.02))
        col = GREENRUST if i == 3 else OLDBRASS
        m.tube((0, 0, -.005), (0, 0, -.032), .013, col, 6)                                         # a round bow
        m.box(-.004, -.003, -.12, .004, .003, -.03, col, T)
        m.box(.004, -.003, -.12, .02, .003, -.1, col, T); m.box(.004, -.003, -.095, .014, .003, -.085, col, T)
    m.V = [((x * 1.5, y * 1.5, z * 1.5), n, c) for (x, y, z), n, c in m.V]                       # chunky: reads at a glance in a hand at 2 m
    return m

def oldkey():
    """one of Theo's old pond keys, lying flat where a set of keys was (Pembroke's tray, after the swap): origin under its middle"""
    m = M(); m.tube((0, -.035, 0), (0, -.035, .006), .014, IRON, 8); m.box(-.004, -.022, 0, .004, .05, .006, IRON); m.box(.004, .034, 0, .016, .05, .006, IRON)
    return m

def keyset(fob=0, helmet=False, pipe=False):
    """one of the five sets of keys on Pembroke's silver tray: lies flat, origin under the ring. A coloured leather fob; one has a little helmet,
    one a bit of drainpipe tied on (sun-carpet: 'Four motor cars. One motorcycle. One drainpipe.')"""
    m = M(); m.tube((0, 0, 0), (0, 0, .006), .02, SILVER, 10)
    m.box(-.009, .02, 0, .009, .095, .006, SILVER); m.box(-.014, .02, 0, .014, .04, .007, SILVER)
    m.box(-.022, -.075, 0, .022, -.02, .012, LEATHERS[fob]); m.box(-.012, -.06, .012, .012, -.034, .014, SILVER)
    if helmet: m.blob((.04, -.02, .022), (.024, .026, .022), RED, 8, 5)
    if pipe: m.tube((.035, -.06, .012), (.035, .03, .012), .012, PIPEGREY, 8)
    return m

def tray():
    """Pembroke's silver tray (it is in the office; this is a spare for pages that have none). Origin under its middle."""
    m = M(); m.box(-.2, -.13, 0, .2, .13, .006, SILVER)
    for x0, y0, x1, y1 in ((-.2, -.13, .2, -.12), (-.2, .12, .2, .13), (-.2, -.13, -.19, .13), (.19, -.13, .2, .13)): m.box(x0, y0, .006, x1, y1, .02, SILVER)
    return m

def sheet(lines=12, title=None, w=.105, h=.148, ear=False, col=PAPER, fold=0):
    """a sheet of paper, held up to be read: origin in its middle, its face toward +y. lines of ink; a title; an ear print (the essay, sat-mail-done)"""
    m = M(); m.box(-w, -.0008, -h, w, .0008, h, col)
    z = h - .025
    if title: text(m, title, -w + .012, z, .0036, .0017, INK); z -= .03
    for i in range(lines):
        L = w * 2 - .03 - (.04 if i % 4 == 3 else 0) - (.02 * ((i * 7) % 3))
        for f in (1,):
            _flat(m, -w + .014, -w + .014 + L, z - .003, z, .0012, INK, 1)
        z -= .019
    if ear:
        for j, (a, b) in enumerate(((.03, .04), (.026, .03), (.02, .02))):
            for k in range(14):
                t = k / 14 * 2 * pi; x, zz = .03 + a * cos(t) * .8, -.04 + b * sin(t)
                _flat(m, x - .0025, x + .0025, zz - .0025, zz + .0025, .0018, (176, 150, 116, 0), 1)
    return m

def pages():
    """Mrs. Thayer's four pages (sat-dinner, the steps, Sunday under the tray): four sheets folded once, fanned a little. Origin where it is held."""
    m = M()
    for i in range(4):
        T = turn(roll=(i - 1.5) * .07, at=((i - 1.5) * .006, -i * .002, 0))
        m.box(-.1, -.0008, -.07, .1, .0008, .07, PAPER if i % 2 else PAPER2, T)
        for k in range(5): m.box(-.085, .0008, .05 - k * .022, .06 - (k % 2) * .03, .0016, .053 - k * .022, INK, T)
    m.box(-.1, -.006, .065, .1, .002, .072, PAPER2)                                                 # the fold
    return m

def note():
    """Fitz's note on the hanger: a card, 'Borrowed this. Knew you'd be cool. Fitz.' in a fast hand. Origin at its top middle, where it is pinned"""
    m = M(); m.box(-.06, -.0008, -.085, .06, .0008, 0, CREAM)
    for k, L in enumerate((.09, .07, .1, .05)): m.box(-.05, .0008, -.02 - k * .017, -.05 + L, .0018, -.016 - k * .017, INK)
    m.box(-.005, -.001, -.008, .005, .002, .002, SILVER)                                             # the pin
    return m

def envelope():
    """the Black Tie invitation's envelope, 'the size of a menu', gold edged. Origin in its middle, face +y"""
    m = M(); m.box(-.11, -.002, -.16, .11, .002, .16, CREAM)
    for x0, z0, x1, z1 in ((-.11, -.16, .11, -.152), (-.11, .152, .11, .16), (-.11, -.16, -.102, .16), (.102, -.16, .11, .16)): m.box(x0, .002, z0, x1, .003, z1, GOLD)
    text(m, 'B', -.012, .03, .008, .0031, INK)
    return m

def clutch():
    """Mrs. Thayer's very small handbag, black with a gold clasp. Origin under its middle"""
    m = M(); m.box(-.09, -.025, 0, .09, .025, .1, BLACKLEATHER); m.box(-.09, -.03, .06, .09, .03, .105, BLACKLEATHER)
    m.box(-.012, .03, .07, .012, .034, .09, GOLD); return m

def scarf():
    """Bianca's mother's silk scarf, navy with a gold border, folded long and hanging from a hand. Origin where it is held; it hangs to -z"""
    m = M(); seg = 10; W = .07
    for i in range(seg):
        z0, z1 = -i * .045, -(i + 1) * .045; x0, x1 = .012 * sin(i * .9), .012 * sin((i + 1) * .9); y0, y1 = .01 * sin(i * 1.3), .01 * sin((i + 1) * 1.3)
        for side in (-1, 1):
            a, b, c, d = (x0 - W, y0, z0), (x0 + W, y0, z0), (x1 + W, y1, z1), (x1 - W, y1, z1)
            if side < 0: a, b, c, d = b, a, d, c
            m.quad(a, b, c, d, (0, side, 0), NAVY)
        for e in (-1, 1):
            m.box(x0 + e * W - .008, y0 - .003, z1, x0 + e * W + .008, y0 + .003, z0, GOLD)
    m.box(-W - .008, -.003, -seg * .045 - .01, W + .008, .003, -seg * .045, GOLD)
    return m

def scarf_corner():
    """a corner of the same scarf showing out of a breast pocket: a small folded triangle. Origin at the pocket's mouth"""
    m = M(); m.tri((-.03, 0, 0), (.03, 0, 0), (0, .002, .05), NAVY); m.tri((.03, -.002, 0), (-.03, -.002, 0), (0, 0, .05), NAVY)
    m.box(-.03, -.002, -.004, .03, .004, .004, GOLD); m.box(-.004, -.002, .04, .004, .004, .052, GOLD); return m

def flashlight():
    """Mrs. Caldwell's flashlight (and Marcus's): black, the lens toward +y, origin at the grip"""
    m = M(); m.tube((0, -.1, 0), (0, .06, 0), .017, BLACK, 10); m.tube((0, .06, 0), (0, .1, 0), .024, BLACK, 10)
    m.box(-.017, .1, -.017, .017, .101, .017, (250, 244, 214, 0)); m.box(-.004, -.02, .017, .004, .01, .021, (120, 120, 124, 1)); return m

def cassette():
    """a tape cassette, face +y, origin in its middle"""
    m = M(); m.box(-.05, -.006, -.032, .05, .006, .032, BLACK); m.box(-.04, .006, -.005, .04, .007, .026, WHITE)
    for x in (-.02, .02): m.tube((x, .006, .002), (x, .008, .002), .007, (90, 90, 96, 1), 8)
    return m

def drainpipe(length=2.8):
    """a cast-iron downpipe off North Hall's wall: lying along y, origin in its middle on the ground (it lies on the lawn), or carried on a shoulder.
    Painted the walls' dark green-grey, a bracket still on it, the swan-neck at the top end, the shoe at the bottom"""
    m = M(); L = length / 2; r = .045
    m.tube((0, -L, r), (0, L, r), r, PIPEGREY, 10)
    for y in (-L + .02, L - .02, -.4, .5): m.tube((0, y - .03, r), (0, y + .03, r), r + .008, PIPEGREY, 10)   # the collars
    m.tube((0, L, r), (.0, L + .16, r + .12), r, PIPEGREY, 10); m.tube((0, L + .16, r + .12), (0, L + .3, r + .14), r, PIPEGREY, 10)   # swan neck
    m.tube((0, -L, r), (0, -L - .1, r + .0), r * 1.15, PIPEGREY, 10, r * 1.3)                       # the shoe
    m.box(-.07, .3, r * 2, .07, .32, r * 2 + .05, IRON); m.box(-.012, .29, r * 2 + .04, .012, .33, r * 2 + .1, IRON)   # a bracket, bent
    return m

def shoe(col=BLACK, sole=(30, 26, 22, 1), welt=None):
    """one shoe, toe toward +y, origin under the heel's middle. The sole is a foot's outline (narrow heel, wide ball, round toe) so that it reads as a
    shoe from underneath too, as when it sticks out of the end of a bed"""
    m = M(); welt = welt or sole
    O = [(0, -.03), (.03, -.022), (.04, .03), (.042, .1), (.05, .17), (.048, .22), (.036, .255), (.015, .272), (0, .275)]
    O = O + [(-x, y) for x, y in reversed(O[1:-1])]
    def ring(z, k=1.0, dy=0):
        return [(x * k, y * (1 if y < .05 else k) + dy, z) for x, y in O]
    a, b = ring(0), ring(.024)
    n = len(O)
    for i in range(n):
        j = (i + 1) % n
        m.quad(a[i], a[j], b[j], b[i], _nrm((O[i][0] + O[j][0], O[i][1] + O[j][1] - .12, 0)), welt)
        m.tri((0, .12, 0), a[j], a[i], sole); m.tri((0, .12, .024), b[i], b[j], sole)
    m.blob((0, .17, .05), (.042, .095, .045), col, 8, 5); m.box(-.04, -.022, .02, .04, .13, .08, col)
    m.box(-.038, -.024, .02, .038, .02, .1, col)
    return m

def loafers():
    """a pair of brown penny loafers, toes up and splayed (sticking out of the end of a bed): origin between the heels"""
    m = M()
    for x in (-.075, .075):
        T = turn(pitch=1.3, roll=(.3 if x > 0 else -.3), at=(x, 0, 0)); s = shoe((150, 92, 46, 0), (84, 56, 30, 0), (190, 150, 100, 0))
        o = len(m.V); m.V += [(T(p), T(n, True), c) for p, n, c in s.V]; m.I += [i + o for i in s.I]
        m.box(-.03, .06, .095, .03, .075, .105, (90, 52, 24, 0), T)                                       # the penny strap
    return m

def eli_shoes():
    """his own black shoes, toes up, on his feet at the end of the bed: origin between the heels; grey trouser hems over the ankles"""
    m = M()
    for x in (-.08, .08):
        T = turn(pitch=1.25, roll=(.22 if x > 0 else -.22), at=(x, 0, 0)); s = shoe((34, 34, 38, 1), (20, 20, 22, 1), (150, 140, 120, 0))
        o = len(m.V); m.V += [(T(p), T(n, True), c) for p, n, c in s.V]; m.I += [i + o for i in s.I]
        m.tube(T((0, -.02, .1)), T((0, -.06, .22)), .045, (70, 72, 80, 0), 8)                          # an ankle in a trouser hem
    return m

def pillow_lump():
    """the pillow under the duvet that is meant to be Eli: a long soft lump in the duvet's navy, origin at its middle on the mattress, long along y"""
    m = M(); m.blob((0, 0, .06), (.19, .42, .1), (27, 42, 82, 0), 12, 6, lambda u, v: 1 - .15 * sin(v * 2) ** 2)
    m.blob((0, .38, .05), (.16, .16, .08), (27, 42, 82, 0), 10, 5)
    return m

def hanger(note_on=True):
    """a wooden coat hanger with nothing on it (sat-hanger), Fitz's note pinned to it. Origin at the hook's top, it hangs to -z"""
    m = M(); m.tube((0, 0, 0), (0, 0, -.05), .003, SILVER, 5)
    m.tube((0, 0, 0), (.015, 0, .012), .003, SILVER, 5)
    for sgn in (-1, 1): m.tube((0, 0, -.06), (sgn * .21, 0, -.12), .012, TAN, 8)
    m.tube((-.2, 0, -.13), (.2, 0, -.13), .005, TAN, 6)
    if note_on:
        n = note(); T = turn(at=(.0, .014, -.075))
        o = len(m.V); m.V += [(T(p), n_, c) for p, n_, c in n.V]; m.I += [i + o for i in n.I]
    return m

def ledger():
    """Ashby's book (the Regents' ledger), open, with a pencil on a string: held in front, origin at its spine's middle, open face +z"""
    m = M(); m.box(-.15, -.1, 0, .15, .1, .012, (70, 24, 20, 1)); m.box(-.14, -.095, .012, -.003, .095, .022, PAPER); m.box(.003, -.095, .012, .14, .095, .022, PAPER)
    for k in range(6): m.box(-.13, .07 - k * .025, .022, -.02, .066 - k * .025, .0225, INK); m.box(.015, .07 - k * .025, .022, .12, .066 - k * .025, .0225, INK)
    m.tube((.05, -.02, .024), (.13, .03, .024), .004, (200, 170, 60, 0), 6)
    return m

def notebook():
    """a small reporter's notebook and pencil (Naomi, Conrad): held, origin in its middle, face +y"""
    m = M(); m.box(-.045, -.004, -.07, .045, .004, .07, PAPER)
    m.box(-.046, -.006, .06, .046, .006, .075, BLACK)
    for k in range(5): m.box(-.035, .004, .04 - k * .02, .03, .005, .043 - k * .02, INK)
    m.tube((.05, 0, -.05), (.05, 0, .07), .004, (200, 170, 60, 0), 6); return m

def laminated_pass():
    """Teddy's laminated roof pass: a card in a shiny sleeve, held, face +y"""
    m = M(); m.box(-.045, -.001, -.03, .045, .001, .03, (240, 240, 236, 2)); m.box(-.04, .001, .005, .04, .0016, .022, (40, 70, 140, 0))
    text(m, 'ROOF', -.026, .0, .0035, .0018, BLACK); return m

def pocketwatch():
    m = M(); m.tube((0, -.006, 0), (0, .006, 0), .024, GOLD, 14); m.tube((0, .006, 0), (0, .007, 0), .021, WHITE, 14)
    m.box(-.001, .007, -.002, .001, .008, .015, BLACK); m.box(-.001, .007, -.002, .012, .008, .0, BLACK); m.tube((0, 0, .024), (0, 0, .034), .005, GOLD, 6); return m

def crate():
    m = M(); m.box(-.25, -.2, 0, .25, .2, .38, (120, 90, 52, 0))
    for z in (.04, .18, .32): m.box(-.252, -.202, z, .252, .202, z + .05, (96, 70, 40, 0))
    return m

def bottle():
    """a beer bottle, brown, held: origin at the grip"""
    m = M(); m.tube((0, 0, -.1), (0, 0, .04), .03, (70, 40, 14, 0), 10); m.tube((0, 0, .04), (0, 0, .1), .03, (70, 40, 14, 0), 10, .012)
    m.box(-.025, -.031, -.07, .025, -.029, -.02, CREAM); return m

def cereal():
    """a cereal box (Julian, Friday night): stands, origin under its middle, face +y"""
    m = M(); m.box(-.1, -.035, 0, .1, .035, .29, (214, 60, 40, 0)); m.box(-.08, .035, .16, .08, .037, .26, (250, 210, 60, 0))
    text(m, 'OATS', -.07, .245, .009, .0375, (160, 30, 30, 0)); return m

def pizza_box():
    """Adrian's large pizza (Friday 9:30, the Lodge Gate to North Hall's common room; visual-places): Tony's kraft box, the one already open on the
    common-room table (dorm.js's lid picture). Lies flat; origin under its middle, the flap side +y, the print read from the flap side."""
    KR, KR2, RD = (170, 140, 100, 0), (126, 96, 62, 0), (146, 32, 34, 0)
    m = M(); w, h = .18, .046; m.box(-w, -w, 0, w, w, h, KR)
    m.box(-w - .002, -w - .002, .031, w + .002, w + .002, .034, KR2)            # where the lid closes over the base
    m.box(-.1, w, .008, .1, w + .003, .03, KR2)                                   # the flap's thumb notch
    top = h + .0012
    def on_top(f):                                                                # drawn upright facing +y as the cereal's print is, then tipped back onto the lid
        t = M(); f(t)                                                             # (mirrored in x, as the yard draws it, and so wound the other way)
        for p, n, c in t.V: m.V.append(((-p[0], -p[2], top), (0, 0, 1), c))
        o = len(m.V) - len(t.V)
        for i in range(0, len(t.I), 3): m.I += [o + t.I[i], o + t.I[i + 2], o + t.I[i + 1]]
    def ring(t, r0, r1, cx, cz, col, seg=28):
        for i in range(seg):
            a0, a1 = 2 * pi * i / seg, 2 * pi * (i + 1) / seg
            P = lambda r, a: (cx + r * cos(a), 0, cz + r * sin(a))
            t.quad(P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1), (0, 1, 0), col)
    on_top(lambda t: ring(t, .118, .128, 0, 0, RD))
    on_top(lambda t: text(t, "TONY'S", -.0975, .046, .0085, 0, RD))
    on_top(lambda t: text(t, 'PIZZA', -.0475, -.018, .005, 0, RD))
    on_top(lambda t: ring(t, 0, .026, .12, -.12, (150, 116, 76, 0), 10))           # a grease spot coming through, by the corner
    return m

def bell():
    m = M(); m.tube((0, 0, 0), (0, 0, .25), .14, BRASS, 12, .07); return m

THINGS = {
    'radio': radio, 'radio_bag': radio_bag, 'oldkeys': oldkeys, 'oldkey': oldkey, 'tray': tray, 'pages': pages, 'note': note, 'envelope': envelope, 'clutch': clutch,
    'scarf': scarf, 'scarf_corner': scarf_corner, 'flashlight': flashlight, 'cassette': cassette, 'drainpipe': drainpipe, 'shoe_white': lambda: shoe(WHITE, (210, 206, 196, 0)),
    'loafers': loafers, 'eli_shoes': eli_shoes, 'pillow_lump': pillow_lump, 'hanger': hanger, 'ledger': ledger, 'notebook': notebook,
    'pass': laminated_pass, 'pocketwatch': pocketwatch, 'crate': crate, 'bottle': bottle, 'cereal': cereal, 'pizza_box': pizza_box,
    'essay': lambda: sheet(14, 'PIGEON', ear=False), 'essay_ear': lambda: sheet(14, 'PIGEON', ear=True), 'sheet': lambda: sheet(12), 'chart': lambda: sheet(0, None, .12, .16, col=(30, 34, 60, 0)),
    'key_crab': lambda: keyring('crab', 1), 'key_bull': lambda: keyring('bull', 2), 'key_arrow': lambda: keyring('arrow', 1), 'key_m': lambda: keyring('m', None, 1),
    'key_mtail': lambda: keyring('mtail', None, 1), 'key': lambda: keyring('none', 0, 1), 'key_bike': lambda: keyring('none', 2, 1),
    **{'keyset%d' % i: (lambda i=i: keyset(i, helmet=(i == 3), pipe=(i == 3))) for i in range(5)},
}


def build(names=None):
    """{name: (info, bytes)} for the names asked for (all of them by default)"""
    return {k: f().pack() for k, f in THINGS.items() if names is None or k in names}


def js(names=None):
    """window.THINGS: the same meshes for ../props/hold.js, base64 of the plain bytes (not gzipped: they are a few kilobytes)"""
    return 'window.THINGS=' + json.dumps({k: {'info': i, 'bin': base64.b64encode(b).decode()} for k, (i, b) in build(names).items()}, separators=(',', ':')) + ';'


if __name__ == '__main__':
    tot = 0
    for k, (i, b) in build().items():
        tot += len(b); print('%-14s %5d verts %6d bytes  %s .. %s' % (k, i['verts'], len(b), i['min'], i['max']))
    print('all', tot // 1024, 'kB')
