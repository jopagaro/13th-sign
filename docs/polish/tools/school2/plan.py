"""fix-school-2: draws the school's layout diagram (docs/CAMPUS.md "Inside, floor by floor") -> docs/polish/shots/school-2/school-layout.png
python3 docs/polish/tools/school2/plan.py"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / 'docs/polish/shots/school-2/school-layout.png'
F = lambda s, b=False: ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc', s, index=1 if b else 0) if True else None
def font(s, b=False):
    try: return ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc', s, index=(2 if b else 0))
    except Exception: return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', s)
W, H = 2700, 1840
im = Image.new('RGB', (W, H), (24, 28, 26)); d = ImageDraw.Draw(im)
C = dict(athl=(64, 128, 138), nh=(66, 96, 150), carrow=(122, 44, 32), whit=(120, 150, 112), main=(201, 176, 128), chapel=(118, 96, 152), admin=(214, 140, 60),
         serv=(120, 120, 118), pave=(176, 168, 150), lawn=(92, 128, 70), asph=(78, 78, 80), forest=(31, 48, 36), new=(255, 214, 74), open=(80, 230, 110), shut=(230, 70, 70), white=(240, 236, 226), dim=(170, 170, 160))

class Panel:
    def __init__(s, x0, y0, x1, y1, px, ox, oy, title):
        s.X, s.Y, s.px, s.ox, s.oy = x0, y0, px, ox, oy        # panel's top-left pixel, px per metre, campus point at the panel's top-left
        d.rectangle([x0 - 2, y0 - 34, x1 + 2, y1 + 2], outline=(90, 96, 90)); d.text((x0 + 4, y0 - 31), title, font=font(20, True), fill=C['white'])
        s.box = (x0, y0, x1, y1)
    def p(s, x, y): return (s.X + (x - s.ox) * s.px, s.Y + (s.oy - y) * s.px)
    def rect(s, x0, y0, x1, y1, fill=None, outline=None, w=1, dash=False):
        a, b = s.p(x0, y1), s.p(x1, y0)
        if fill: d.rectangle([a, b], fill=fill)
        if outline:
            if dash:
                x_, y_ = a; X_, Y_ = b
                for (u0, v0, u1, v1) in ((x_, y_, X_, y_), (x_, Y_, X_, Y_), (x_, y_, x_, Y_), (X_, y_, X_, Y_)):
                    n = int(max(abs(u1 - u0), abs(v1 - v0)) // 10) + 1
                    for i in range(0, n, 2): d.line([(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n), (u0 + (u1 - u0) * min(n, i + 1) / n, v0 + (v1 - v0) * min(n, i + 1) / n)], fill=outline, width=w)
            else: d.rectangle([a, b], outline=outline, width=w)
    def text(s, x, y, t, size=14, col=None, b=False, anchor='mm'):
        d.multiline_text(s.p(x, y), t, font=font(size, b), fill=col or C['white'], anchor=anchor, align='center', spacing=2)
    def door(s, x, y, kind='open', label=None, dx=0, dy=0, size=13):
        X, Y = s.p(x, y); r = 6 if kind != 'shut' else 4
        col = {'open': C['open'], 'shut': C['shut'], 'new': C['new']}[kind]
        d.ellipse([X - r, Y - r, X + r, Y + r], fill=col, outline=(10, 10, 10), width=2)
        if label:
            tx, ty = X + dx, Y + dy
            if dx or dy: d.line([(X, Y), (tx, ty)], fill=(200, 200, 190), width=1)
            d.multiline_text((tx, ty), label, font=font(size, True), fill=col, anchor='lm' if dx >= 0 else 'rm', spacing=1)
    def route(s, pts, col=(240, 240, 240)):
        P = [s.p(*q) for q in pts]
        for (a, b) in zip(P, P[1:]):
            n = int(((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5 // 8) + 1
            for i in range(0, n, 2): d.line([(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n), (a[0] + (b[0] - a[0]) * min(n, i + 1) / n, a[1] + (b[1] - a[1]) * min(n, i + 1) / n)], fill=col, width=2)

d.text((40, 18), 'REDWOOD ACADEMY · the school plan (fix-school-2, 23 Dec 2026)', font=font(34, True), fill=C['white'])
d.text((40, 60), 'Campus frame: origin = armillary in the quad, x east, y north, metres. Solid colour = a real interior you can walk; outline only = seen from outside / shut. Gold outline = NEW this pass.', font=font(17), fill=C['dim'])

# ---------------- ground floor, whole campus ----------------
G = Panel(40, 130, 1560, 1330, 10, -80, 50, 'GROUND FLOOR · the whole campus (10 px = 1 m)')
G.rect(-80, -70, 72, 50, fill=C['forest'])
for i in range(0, 340):                       # redwood dots
    import math
    x = -80 + (i * 37.3) % 152; y = -70 + (i * 23.7 + (i * i) % 17) % 120
    if -36 < x < 36 and -58 < y < 44: continue
    if 36 < x < 72 and -45 < y < 1: continue
    X, Y = G.p(x, y); d.ellipse([X - 4, Y - 4, X + 4, Y + 4], fill=(44, 68, 46))
# grounds
G.rect(-60.5, -15, -38.5, 29, fill=C['lawn'], outline=C['new'], w=3); G.text(-50, 20, 'west lawn (NEW)', 13, C['white'], True); G.rect(-43, -40.4, -38.6, 29, fill=(150, 140, 118)); G.rect(-60.5, .1, -43, 1.9, fill=(150, 140, 118))
G.rect(-22, -20, 22, 23.6, fill=C['pave'])
for (a, b, c, e) in ((-20, 2, -2, 18), (2, 2, 20, 18), (-20, -18, -2, -2), (2, -18, 20, -2)): G.rect(a, b, c, e, fill=C['lawn'])
G.text(0, 0, 'THE QUAD\n44 × 40 m', 18, C['white'], True)
G.rect(-22, 20, 22, 23.6, fill=(196, 188, 170)); G.text(-12, 21.8, 'cloister walk', 12, (60, 50, 40)); G.door(-20.6, 23.6, 'new')
G.rect(-15, -57, 15, -28.7, fill=C['asph']); G.text(0, -40, 'STUDENT CAR PARK', 15, C['white'], True); G.text(-11, -48.6, '911', 12, C['shut'], True)
G.rect(-3.3, -70, 3.3, -57, fill=C['asph']); G.text(0, -67, 'lane to the city', 12, C['white'], anchor='mm')
G.rect(3.3, -66.2, 56.2, -59.3, fill=C['asph']); G.rect(49.6, -59.3, 56.2, -18, fill=C['asph']); G.text(30, -62.7, 'the drive > Front Gates', 12)
G.rect(44, -44, 70, -18, fill=C['asph']); G.text(57, -31, 'faculty\nparking', 13)
G.rect(38.5, -20, 60, 8, fill=(150, 140, 118), outline=C['new'], w=3); G.rect(49.6, 8, 56.2, 46.5, fill=C['asph']); G.text(44, 4, 'forecourt (NEW)', 12, (40, 40, 40), True); X0, Y0 = G.p(49, -5.8); d.ellipse([X0 - 62, Y0 - 62, X0 + 62, Y0 + 62], fill=C['lawn'], outline=(220, 214, 196), width=3); G.text(49, -5.8, 'founder', 10, C['white'], True)
G.rect(60, -9.3, 72, -2.3, fill=C['asph']); G.text(66, -14.5, 'redwood\navenue >\nFront Gates', 11)
G.rect(-66, 29, -34.5, 50, fill=C['asph'], outline=C['new'], w=3); G.text(-47, 40, 'service yard (NEW)', 12, C['white'], True)
G.rect(-38, 46.5, 56.2, 50, fill=C['asph']); G.text(25, 48.3, 'service lane (NEW) > drive’s north fork', 12, C['white']); G.rect(-38.6, 46.5, -37.4, 50, fill=C['serv']); G.text(-38, 44.8, 'arch', 10, C['white'])
G.rect(-26, 30.5, 8.8, 37, fill=C['pave'], outline=C['new'], w=3); G.rect(-6, 37, 8.8, 46.5, fill=C['pave']); G.text(-12, 33.7, 'Kitchen Court (NEW)', 12, (40, 40, 40), True)
# buildings
B = [(-38, -20, -22, 20, 'nh', 'NORTH HALL\n(boys)'), (-34.5, 20, -22, 33, 'main', 'NW block:\nstudy hall'), (-34.5, 33, -26, 43.8, 'serv', 'laundry\nboot rm'), (-64.5, 30.5, -56, 37.5, 'serv', 'workshop'),
     (-22, 23.6, 8.8, 30.5, 'admin', ''), (22, 20, 34.5, 35, 'main', 'Main north:\nstaff room'), (22, -35, 34.5, -20, 'main', 'Main south:\nclassrooms'),
     (-22, -28, -5.2, -20, 'admin', 'Masters’ wing'), (5.2, -28, 22, -20, 'carrow', 'CARROW HOUSE'), (-5.2, -28.7, 5.2, -19.3, None, ''),
     (9.2, -56.9, 14.9, -51.6, 'serv', 'Lodge'), (-26, 37, -6, 43.8, 'serv', 'Kitchens'), (-76.5, -12, -60.5, 14, 'whit', 'WHITCOMBE\nHOUSE\n(girls)'),
     ]
for (a, b, c, e, k, t) in B:
    if k: G.rect(a, b, c, e, fill=C[k], outline=(20, 20, 20), w=2)
    elif t: G.rect(a, b, c, e, outline=C['dim'], w=2, dash=True)
    if t: G.text((a + c) / 2, (b + e) / 2, t, 13, C['white'] if k not in ('main', 'whit', 'admin') else (30, 26, 20), True)
G.rect(-5.2, -28.7, 5.2, -19.3, fill=C['pave'], outline=(20, 20, 20), w=2); G.text(0, -24, 'arch', 11, (40, 40, 40))
G.rect(-9.3, 23.8, -3.9, 30.2, fill=(240, 170, 90), outline=(20, 20, 20), w=2); G.text(-6.6, 27, 'Pembroke', 11, (30, 20, 10), True)
G.text(-15, 27, 'Dean’s row\n(Long Room above)', 10, (30, 20, 10), True); G.text(3, 27, 'Bursar', 11, (30, 20, 10), True)
# the Athletic Building, its paths and the car park's side doors
G.rect(-29, -43.3, -15, -40.9, fill=(150, 140, 118)); G.rect(-40, -50, -29, -40, fill=(150, 140, 118)); G.text(-34.5, -47.5, 'forecourt', 10, (40, 40, 40))
G.rect(15, -43.3, 27.3, -40.9, fill=(150, 140, 118)); G.rect(15, -44.5, 27.3, -43.3, fill=(40, 80, 44)); G.rect(15, -40.9, 27.3, -39.7, fill=(40, 80, 44))
G.rect(-69.65, -65.65, -40.35, -50.1, fill=C['athl'], outline=C['new'], w=4); G.text(-55, -58, 'GYM / COURT\nbalcony along the north side', 13, C['white'], True)
G.rect(-46.9, -49.9, -40.35, -40.35, fill=(96, 160, 168), outline=C['new'], w=3); G.text(-43.6, -45.5, 'lobby', 11, C['white'], True)
G.rect(-57.9, -49.9, -47.1, -40.35, fill=(84, 146, 156), outline=C['new'], w=3); G.text(-52.5, -45, 'changing\nroom', 11, C['white'], True)
G.rect(-69.65, -49.9, -58.1, -40.35, fill=(84, 146, 156), outline=C['new'], w=3); G.text(-63.9, -45, 'boat & kit\nstore', 11, C['white'], True)
G.text(-55, -37.5, 'ATHLETIC BUILDING (1964)', 13, C['white'], True)
G.text(-90 + 25, -69, '', 10)
G.door(-40, -45, 'new'); G.door(27.3, -42.1, 'shut')
# Main, walked
G.rect(22.4, -19.6, 34.1, -4.4, fill=C['main'], outline=(20, 20, 20), w=2); G.text(28.2, -12, 'LIBRARY', 13, (30, 26, 20), True)
G.rect(20.9, -3.8, 28.4, 3.8, fill=(222, 204, 160), outline=(20, 20, 20), w=2); G.text(24.6, 0, 'tower\nstair', 11, (30, 26, 20), True)
G.rect(22.4, 4.4, 34.1, 19.6, fill=C['main'], outline=C['new'], w=4); G.text(28.2, 12, 'GREAT\nHALL', 14, (30, 26, 20), True)
G.rect(28.8, -4.2, 34.3, 4.2, fill=(230, 220, 196), outline=C['new'], w=4); G.text(31.6, 0, 'entrance\nhall', 11, (30, 26, 20), True)
G.rect(8.8, 23.6, 22, 42, fill=C['chapel'], outline=C['new'], w=4); G.text(15.4, 33, 'CHAPEL', 15, C['white'], True)
G.text(15.4, 21.8, 'rose window above', 11, (60, 40, 90), True)
G.text(23, 39.5, 'clock tower on Main (27.5 m)', 11, C['dim'], anchor='lm')
# doors
G.door(-22, 0, 'open', 'Porch > North Hall lobby', -130, -40)
G.door(-38, 1, 'open', 'West door > lawn walk', -150, 30)
G.door(-22, -13.3, 'open', 'Service door (night return)\n> boot passage > stair foot', -150, 10)
G.door(-22, -17.6, 'open', 'Green door > back stair\n> 2nd floor by Room 207', -150, 52)
G.door(20.4, 0, 'open')
G.door(11, 23.6, 'new')
G.door(-6.6, 23.6, 'open'); G.door(-7.95, 23.6, 'open')
G.door(11, -20, 'open', 'Carrow door (Black Tie)', -25, 105)
G.door(0, -57, 'open', 'LODGE GATE', 40, 8, 14)
G.door(9.2, -53.1, 'shut'); G.door(-15, -42.1, 'new', 'side door (NEW)\nMon: service gate', -30, 60); G.door(15, -42.1, 'new', 'side door (NEW) > hedged path', 30, 75)
G.door(34.5, 0, 'shut', 'front door (locked)', 40, 40)
G.door(24.7, 4.36, 'new'); G.door(28.4, 0, 'new'); G.door(27.65, -4.36, 'open')
G.text(-2, 60 - 13, '', 10)
# labels with leader lines for the door names that sit in the dense middle
def call(x, y, txt, tx, ty, col):
    X, Y = G.p(x, y); d.line([(X, Y), (tx, ty)], fill=col, width=1); d.multiline_text((tx, ty), txt, font=font(13, True), fill=col, anchor='lm', spacing=1)
call(11, 23.6, 'Chapel door (NEW)', 1040, 120 + 0 + 180, C['new'])
call(-7, 23.6, 'Pembroke’s office doors (Sunday)', 1075, 272, C['open'])
call(20.4, 0, 'Tower west door > stair, library,\nGreat Hall + entrance hall (NEW)', 1195, 768, C['open'])
# routes
G.route([(-11, -48.6), (0, -40), (0, -24), (-10, -15), (-21.5, -13.3)], (255, 255, 255))
G.route([(0, -24), (0, 0), (-21.5, 0)], (200, 220, 255))
G.route([(0, 0), (11, 15), (11, 23.2)], C['new'])
G.route([(0, 0), (20, 0)], C['new'])
G.route([(-12, -42.1), (-15, -42.1), (-29, -42.1), (-34, -45), (-40, -45)], C['new'])
G.route([(-5, 10), (-20.6, 23.2)], C['new'])
# compass + scale
X, Y = G.p(64, 44); d.polygon([(X, Y - 26), (X - 9, Y + 4), (X + 9, Y + 4)], fill=C['white']); d.text((X, Y + 18), 'N', font=font(18, True), fill=C['white'], anchor='mm')
X, Y = G.p(-76, -68); d.rectangle([X, Y - 5, X + 200, Y], fill=C['white']); d.text((X, Y - 22), '20 m', font=font(13), fill=C['white'])

# ---------------- right column: insets ----------------
M = Panel(1600, 130, 1600 + 19 * 16, 130 + 44 * 16, 16, 18, 22, 'MAIN · ground floor')
M.rect(18, -22, 37, 22, fill=C['forest'])
M.rect(22, -20, 34.5, 20, fill=(150, 130, 96))
M.rect(22.4, -19.6, 34.1, -4.4, fill=C['main'], outline=(20, 20, 20), w=2); M.text(28.2, -9, 'LIBRARY\n2 storeys\ngallery z 3.9\n(east side)', 13, (30, 26, 20), True)
M.rect(25, -19.4, 30.6, -18.4, fill=(120, 90, 60)); M.text(27.8, -16.9, 'gallery stair', 11, (30, 26, 20))
M.rect(20.9, -3.8, 28.4, 3.8, fill=(222, 204, 160), outline=(20, 20, 20), w=2); M.text(24.5, -1.2, 'TOWER\nSTAIR\n45 steps\nto z 8.1', 11, (30, 26, 20), True)
M.rect(28.8, -4.2, 34.3, 4.2, fill=(236, 228, 206), outline=C['new'], w=4); M.text(31.55, 0, 'ENTRANCE\nHALL\nporter · war\nmemorial\nfounder', 11, (30, 26, 20), True)
M.rect(22.4, 4.4, 34.1, 19.6, fill=C['main'], outline=C['new'], w=4); M.text(28.2, 11, 'GREAT HALL\ndining & assembly\n3 long tables\nfireplace', 13, (30, 26, 20), True)
M.rect(22.4, 16.6, 34.1, 19.6, fill=(170, 140, 96)); M.text(28.2, 18.1, 'dais · high table', 11, (30, 26, 20), True)
M.rect(22.4, 4.4, 34.1, 6.4, fill=(185, 160, 115)); M.text(28.2, 5.4, 'minstrels’ gallery over', 10, (30, 26, 20))
M.door(20.4, 0, 'open'); M.door(24.7, 4.36, 'new'); M.door(28.4, 0, 'new'); M.door(27.65, -4.36, 'open')
M.door(34.5, 0, 'shut'); M.door(32, 4.2, 'shut'); M.door(29.5, -4.2, 'shut'); M.door(30, 19.6, 'shut')
M.text(20.2, 0, 'quad\ndoor', 10, C['open'], True, 'rm'); M.text(34.9, 0, 'front\n(locked)', 10, C['shut'], True, 'lm')
M.text(32, 6.9 - 2.6, '', 9)
M.text(33.4, 3.0, 'HEADMASTER', 9, C['shut'], True); M.text(29.6, -3.3, 'office hatch', 9, C['shut'], True); M.text(30, 20.4, 'kitchens', 9, C['shut'], True, 'mm')
for y in (6.83, 12.1, 17.37, -6.83, -12.1, -17.37): M.rect(21.6, y - 1.35, 22.4, y + 1.35, fill=(170, 210, 240))

U = Panel(1950, 130, 1950 + 19 * 16, 130 + 44 * 16, 16, 18, 22, 'MAIN · third floor (z 8.1)')
U.rect(18, -22, 37, 22, fill=C['forest']); U.rect(22, -20, 34.5, 20, fill=(110, 100, 86))
U.rect(22.26, 7, 30.26, 17, fill=C['main'], outline=(20, 20, 20), w=2); U.text(26.3, 12, 'ROOM 12\nEnglish\n(Vera, Fri 3:15)', 13, (30, 26, 20), True)
U.rect(22.45, 4.6, 33.8, 6.8, fill=(222, 204, 160), outline=(20, 20, 20), w=2); U.text(28, 5.7, 'corridor', 11, (30, 26, 20), True)
U.rect(29.2, .4, 33.8, 4.6, fill=(222, 204, 160), outline=(20, 20, 20), w=2); U.text(31.5, 2.5, 'bay', 11, (30, 26, 20))
U.rect(20.9, -3.8, 28.4, 3.8, fill=(200, 184, 140), outline=(20, 20, 20), w=2); U.text(24.6, -1, 'stair well\n(top landing\nnorth-west)', 11, (30, 26, 20), True)
U.rect(30.26, 7, 34.1, 17, outline=C['dim'], w=2, dash=True); U.text(32.2, 12, 'Rooms\n9–11\n(shut)', 11, C['dim'])
U.rect(22.26, -19.6, 34.1, -4.4, outline=C['dim'], w=2, dash=True); U.text(28, -12, 'classrooms over\nthe library\n(shut)', 12, C['dim'])
U.door(29.06, 6.8, 'open'); U.door(23.4, 4.2, 'open'); U.door(33.8, 5.7, 'shut')
U.text(29.4, 7.6, 'Room 12 door', 10, C['open'], True, 'lm'); U.text(33.9, 3.6 + 2.8, 'to the east\nfront (shut)', 9, C['shut'], True, 'lm')
U.text(28, 21, 'clock room above (z 13.3): iron gate + spiral stair (NEW)', 10, C['new']); U.door(22.5, 2.7, 'new')

N = Panel(2300, 130, 2300 + 20 * 18, 130 + 44 * 16, 16, -40, 22, 'NORTH HALL · 2nd floor')
N.rect(-40, -22, -17.5, 22, fill=C['forest']); N.rect(-38, -20, -22, 20, fill=(48, 70, 110))
N.rect(-32.3, -20, -28.7, 18, fill=(200, 184, 150), outline=(20, 20, 20), w=2); N.text(-30.5, 0, 'C\nO\nR\nR\nI\nD\nO\nR', 12, (30, 26, 20), True)
for (y, n) in ((7, 201), (3, 202), (-1, 203), (-14.5, 207), (-18.5, 209)): N.rect(-38, y - 1.8, -32.3, y + 1.8, fill=(90, 120, 170) if n != 207 else (240, 200, 90), outline=(20, 20, 20)); N.text(-35.2, y, str(n), 11, C['white'] if n != 207 else (30, 20, 10), True)
for (y, n) in ((4, 204), (-5, 205), (-9, 206), (-14.5, 208), (-18.5, 210)): N.rect(-28.7, y - 1.8, -22, y + 1.8, fill=(90, 120, 170), outline=(20, 20, 20)); N.text(-25.4, y, str(n), 11, C['white'], True)
N.rect(-38, -11, -32.3, -3, fill=(150, 120, 60), outline=(20, 20, 20)); N.text(-35.2, -7, 'common\nroom', 11, C['white'], True)
N.rect(-28.7, 11, -24.3, 18, fill=(200, 184, 150), outline=(20, 20, 20)); N.text(-26.5, 14.5, 'main\nstair', 11, (30, 26, 20), True)
N.rect(-28.7, -20, -22, -19, fill=(70, 140, 80)); N.text(-21.6, -19.5, 'back stair', 10, C['open'], True, 'lm')
N.door(-32.3, -14.5, 'open'); N.text(-38.4, -14.5, 'Eli', 10, (240, 200, 90), True, 'rm')
N.text(-29, 20.8, 'lobby below: porch (-22,0);\nservice door > stair foot', 10, C['dim'])
N.text(-29, -21.3, '3rd floor: rooms 301–310 (not walked)', 10, C['dim'])

# south range upper floor: Carrow House
S = Panel(1600, 900, 1600 + 50 * 13, 900 + 15 * 13, 13, -25, -15.5, 'CARROW HOUSE · upper floor of the south range')
S.rect(-25, -29.5, 25, -15.5, fill=C['forest']); S.rect(-22, -28, 22, -20, fill=(90, 38, 30)); S.rect(-25, -20, 25, -15.5, fill=C['pave']); S.text(-15, -17.5, 'the quad (north)', 12, (40, 40, 40))
S.rect(-20, -25.8, 20, -22.2, fill=(150, 80, 58), outline=(20, 20, 20), w=2); S.text(5, -24, 'CORRIDOR · mahogany, oxblood runner', 11, C['white'], True)
for (x, n) in ((9, 1), (5, 2), (1, 3), (-12.5, 7), (-16.5, 9)): S.rect(x - 1.8, -22.2, x + 1.8, -20, fill=(110, 50, 38), outline=(20, 20, 20)); S.text(x, -21.1, str(n), 11, C['white'], True)
for (x, n) in ((6, 8), (-3, 5), (-7, 6), (-12.5, 4), (-16.5, 10)): S.rect(x - 1.8, -28, x + 1.8, -25.8, fill=(110, 50, 38), outline=(20, 20, 20)); S.text(x, -26.9, str(n) + (' Fitz' if n == 4 else ''), 11, C['white'], True)
S.rect(-9, -22.2, -1, -18.5, fill=(60, 90, 62), outline=C['new'], w=3); S.text(-5, -20.3, 'common room\nover the arch', 11, C['white'], True)
S.rect(13, -28, 20, -25.8, fill=(170, 120, 80)); S.text(16.5, -26.9, 'landing + stair', 11, (30, 20, 10), True)
S.text(0, -29.6, 'corridor runs east > west over the Masters’ wing and the arch · lobby below at x 9–13, door (11, −20)', 11, C['dim'])

# chapel inset
P = Panel(2300, 900, 2300 + 15 * 20, 900 + 25 * 11.6, 11.6, 8, 43, 'CHAPEL (NEW)')
P.rect(8, 18, 23, 43, fill=C['forest']); P.rect(8.8, 20, 22, 42, fill=C['chapel'])
P.rect(8.8, 20, 22, 23.6, fill=(196, 188, 170)); P.text(15.4, 21.6, 'cloister walk', 10, (40, 40, 40))
P.rect(8.8, 23.6, 22, 27.5, fill=(140, 110, 170)); P.text(15.4, 25.6, 'antechapel · organ loft above', 10, C['white'], True)
P.rect(9.5, 28.5, 12.5, 37, fill=(110, 70, 50)); P.rect(18.3, 28.5, 21.3, 37, fill=(110, 70, 50)); P.text(15.4, 32.7, 'stalls\nface\nacross\nthe aisle', 10, C['white'], True)
P.rect(8.8, 37.5, 22, 42, fill=(160, 130, 190)); P.text(15.4, 39.7, 'sanctuary · altar\ngreat north window', 10, C['white'], True)
P.door(11, 23.6, 'new')

# legend + how to reach
L0, LY = 40, 1360
d.text((L0, LY), 'KEY', font=font(20, True), fill=C['white'])
items = [(C['nh'], 'North Hall — boys (worn oak, navy & gold, kit and posters)'), (C['carrow'], 'Carrow House — the Regents (dark mahogany, green leather, brass, portraits)'), (C['whit'], 'Whitcombe House — girls (sage; exterior only)'),
         (C['main'], 'Main — teaching, library, Great Hall'), (C['chapel'], 'Chapel'), (C['admin'], 'Offices: Dean’s row (Pembroke), Bursar, Masters’ wing'), (C['serv'], 'Service: Lodge, kitchens'), (C['athl'], 'Athletic Building: gym, changing room, boat store')]
for i, (c, t) in enumerate(items):
    y = LY + 34 + i * 30; d.rectangle([L0, y, L0 + 26, y + 20], fill=c, outline=(10, 10, 10)); d.text((L0 + 36, y + 10), t, font=font(16), fill=C['white'], anchor='lm')
x2 = 760
for i, (k, t) in enumerate([('open', 'door you can walk through'), ('new', 'NEW door this pass'), ('shut', 'door drawn shut / locked')]):
    y = LY + 44 + i * 30; c = C[k]; d.ellipse([x2, y - 7, x2 + 14, y + 7], fill=c, outline=(10, 10, 10), width=2); d.text((x2 + 26, y), t, font=font(16), fill=C['white'], anchor='lm')
y = LY + 44 + 3 * 30; d.rectangle([x2, y - 8, x2 + 26, y + 8], outline=C['new'], width=4); d.text((x2 + 36, y), 'NEW walkable room', font=font(16), fill=C['white'], anchor='lm')
y += 30; d.line([(x2, y), (x2 + 26, y)], fill=C['white'], width=2); d.text((x2 + 36, y), 'Friday 3:30 AM way home (car > arch > service door)', font=font(16), fill=C['white'], anchor='lm')
y += 30; d.line([(x2, y), (x2 + 26, y)], fill=C['new'], width=2); d.text((x2 + 36, y), 'new walks from the quad', font=font(16), fill=C['white'], anchor='lm')
# row 3: the Long Room, the clock room
LR = Panel(1600, 1150, 1600 + 33 * 13, 1150 + 13 * 13, 13, -23, 32, 'LONG ROOM (NEW) · north range, upstairs')
LR.rect(-23, 19, 10, 32, fill=C['forest']); LR.rect(-22, 20, 8.8, 30.5, fill=(150, 118, 80), outline=C['new'], w=4)
LR.rect(-22, 20, -17, 30.5, fill=(120, 92, 62)); LR.text(-19.5, 25.2, 'stair ·\nscreens\npassage', 10, C['white'], True)
LR.rect(3, 20, 8.8, 30.5, fill=(175, 140, 96)); LR.text(5.9, 25.2, 'dais ·\nhigh\ntable', 10, (30, 20, 10), True)
LR.text(-6, 25.2, 'exam tables · fireplace · honours boards · cups · oars', 11, C['white'], True)
for i in range(7): LR.rect(-18 + i * 3.6, 19.6, -16.4 + i * 3.6, 20.2, fill=(170, 210, 240))
LR.door(-20.6, 20.4, 'new'); LR.door(8.8, 27.2, 'new'); LR.text(9.3, 28.6, 'chapel\nloft', 10, C['new'], True, 'lm'); LR.text(-20.6, 21.6, 'from the\ncloister', 9, C['new'], True)
CK = Panel(2100, 1150, 2100 + 8 * 20, 1150 + 8 * 20, 20, 19.5, 4, 'CLOCK ROOM (NEW)')
CK.rect(19.5, -4, 27.5, 4, fill=C['forest']); CK.rect(20.85, -2.7, 26.25, 2.7, fill=(150, 128, 96), outline=C['new'], w=4)
CK.rect(22.8, -.9, 24.6, .9, fill=(70, 90, 70)); CK.text(23.7, 0, 'move-\nment', 9, C['white'], True)
X0, Y0 = CK.p(21.9, 2.05); d.ellipse([X0 - 20, Y0 - 20, X0 + 20, Y0 + 20], outline=C['white'], width=2); CK.text(21.9, 2.05, 'spiral', 8, C['white'])
for (a, b, c, e) in ((20.6, -1.95, 20.9, 1.95), (26.2, -1.95, 26.5, 1.95), (21.6, 2.65, 25.5, 2.95), (21.6, -2.95, 25.5, -2.65)): CK.rect(a, b, c, e, fill=(240, 236, 210))
CK.text(23.5, -3.5, 'dials on 4 sides · VII pane opens west', 9, C['dim'])
HX = 1600; d.text((HX, 1400), 'HOW TO REACH THE NEW ROOMS (by day: Fri 3:30 PM walk, Sat morning, Monday)', font=font(18, True), fill=C['new'])
for i, t in enumerate(['Chapel: walk north across the quad to the cloister’s east door (11, 23.6); it opens as you come. Organ loft by the stair at the back.',
                       'Great Hall: in through the tower’s west door, then the double doors in the stair hall’s north wall (24.7, 4.4).',
                       'Entrance hall: through the arch under the east flight of the tower stair (28.4, 0). Front door to the forecourt stays locked.',
                       'Library (as before): the doors under the stair’s corner landing (27.65, −4.4).',
                       'Carrow House (Sat 6:30 PM): its door in the south range (11, −20); North Hall: porch, service door or green door.',
                       'Pembroke’s office (Sun 10 AM): the cloister door (−6.6, 23.6); its window now looks north over the Kitchen Court.',
 'Long Room: up the stair behind the cloister’s west door (−20.6, 23.6), or through the chapel’s organ loft.',
 'Clock room: third-floor landing, the iron gate in the corner by the great window, then the spiral stair.',
 'Athletic Building: the car park’s west side door (−15, −42.1), the gravel track, the front door (−40, −45).',
 'East side door (15, −42.1): a hedged path to the faculty drive’s gates (shut).',
 'Grounds (NEW): car park west door > west walk > lawn, Whitcombe > hedge gate > service yard > arch > lane >',
 '      carriageway > Kitchen Court; or lane east > drive > forecourt > redwood avenue to the Front Gates.']):
    d.text((HX, 1434 + i * 26), '• ' + t, font=font(15), fill=C['white'])
d.text((HX, 1752), 'Walkable outside, no interior yet (next for missions): Whitcombe House, the kitchens, the laundry, the playing field,', font=font(15), fill=C['dim'])
d.text((HX, 1776), 'the Masters’ common room, the Headmaster’s study (2nd floor over the entrance hall), the tower’s lantern.', font=font(15), fill=C['dim'])
im.save(OUT); print(OUT, im.size)
