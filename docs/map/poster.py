#!/usr/bin/env python3
"""Lays out the two map posters, docs/map/redwood-academy-day.png and -night.png, from the plates render.py and mountain.py made.

    python3 docs/map/render.py && python3 docs/map/mountain.py && python3 docs/map/poster.py

Labels, pins and routes are placed by campus coordinates (render.ANCHORS, ROUTES below), so they follow the model when it changes.
Photographs from the game itself, if present in out/ (game-day-*.png, game-night-*.png, made by shoot.mjs), go in the bottom row.
"""
import json, math, os, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from render import HERE, OUT, PLATE, GATES, LANE, LANE_PPM, project, keep_up_lane, PPM, TILT

FONTS = '/System/Library/Fonts/Supplemental/'
def font(kind, size):
    f = {'r': 'Georgia.ttf', 'b': 'Georgia Bold.ttf', 'i': 'Georgia Italic.ttf', 'bi': 'Georgia Bold Italic.ttf'}[kind]
    try:
        return ImageFont.truetype(FONTS + f, size)
    except OSError:
        return ImageFont.load_default()

W, H = 2400, 2600
CROP_T, CROP_B = 14, 46          # the plate's edges show the sides of the trees cut off by the model's border: trimmed
ROUTE_C = {'keepup': (236, 172, 58), 'home': (92, 164, 232), 'regents': (206, 58, 48), 'walk': (250, 246, 232)}

# the races at the school, intended layout (docs/CAMPUS.md and the gate changes of 21-22 Dec 2026)
PINS = [
    ('1', 'Keep Up start', 'keepup', 'Keep Up, Fri 11 PM. The grid is on the lane 8 m outside the Lodge Gate. Out down the drive, through the Academy gates, past Summit Gas onto the city road; the finish is at Altair in Port Aurelia.'),
    ('2', 'Porsche', 'home', 'Going Home, Sat 3:15 AM. Back the way Keep Up left: past Summit Gas, in at the Academy gates, up the drive and through the Lodge Gate; Eli reverses the Porsche into its bay.'),
    ('3', 'Regents start', 'regents', 'The Regents, Sat 11 AM. Out the other way: from the car park round the wall and through faculty parking (dashed) to the forecourt, then along the avenue, through the Front Gates and down the bay road to the finish at Ellery Cove.'),
]


class Poster:
    def __init__(s, night):
        s.night = night
        s.ink = (236, 228, 210) if night else (38, 32, 28)
        s.soft = (168, 176, 190) if night else (112, 100, 86)
        s.halo = (10, 14, 24) if night else (250, 245, 232)
        s.paper = (14, 19, 30) if night else (236, 229, 212)
        s.im = Image.new('RGB', (W, H), s.paper)
        s.paper_texture()
        s.d = ImageDraw.Draw(s.im, 'RGBA')
        s.boxes = []

    def paper_texture(s):
        r = np.random.default_rng(3)
        a = np.asarray(s.im, np.float32)
        n = r.normal(0, 1, (H // 4, W // 4)).astype(np.float32)
        n = np.asarray(Image.fromarray(n, 'F').resize((W, H), Image.BICUBIC))
        g = np.linspace(0, 1, H)[:, None]
        if s.night:
            a = a * (1 + .05 * n[..., None]) + np.array([4, 6, 12]) * (1 - g[..., None])
        else:
            a = a * (1 + .018 * n[..., None]) - 10 * (np.abs(np.linspace(-1, 1, W))[None, :] ** 3)[..., None]
        s.im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

    # ---------- text with a halo, placed clear of what is already there ----------
    def text(s, xy, t, f, fill=None, anchor='la', halo=3, box=True):
        fill = fill or s.ink
        s.d.text(xy, t, font=f, fill=fill, anchor=anchor, stroke_width=halo, stroke_fill=s.halo if halo else None)
        bb = s.d.textbbox(xy, t, font=f, anchor=anchor, stroke_width=halo)
        if box:
            s.boxes.append(bb)
        return bb

    def free(s, bb, pad=3):
        x0, y0, x1, y1 = bb
        for a in s.boxes:
            if x0 - pad < a[2] and x1 + pad > a[0] and y0 - pad < a[3] and y1 + pad > a[1]:
                return False
        return True

    def label(s, p, t, f, prefer=('e', 'w', 'n', 's', 'ne', 'nw', 'se', 'sw'), dist=10, fill=None, leader=False, clip=None, halo=3):
        """put t next to point p, trying sides in order; leader: a fine line from the point to a label set further off"""
        off = {'e': (1, 0, 'lm'), 'w': (-1, 0, 'rm'), 'n': (0, -1, 'mb'), 's': (0, 1, 'mt'), 'ne': (.8, -.8, 'lb'), 'nw': (-.8, -.8, 'rb'), 'se': (.8, .8, 'lt'), 'sw': (-.8, .8, 'rt')}
        for k in (1, 2.4, 3.8) if leader else (1, 1.8):
            for side in prefer:
                ox, oy, an = off[side]
                q = (p[0] + ox * dist * k, p[1] + oy * dist * k)
                bb = s.d.textbbox(q, t, font=f, anchor=an, stroke_width=halo)
                if clip and not (bb[0] >= clip[0] and bb[2] <= clip[2] and bb[1] >= clip[1] and bb[3] <= clip[3]):
                    continue
                if s.free(bb):
                    if k > 1 or leader:
                        s.d.line([p, q], fill=s.ink + (200,), width=1)
                    return s.text(q, t, f, fill, an, halo)
        ox, oy, an = off[prefer[0]]
        return s.text((p[0] + ox * dist, p[1] + oy * dist), t, f, fill, an, halo)

    def pin(s, p, n, colour, r=15):
        x, y = p
        s.d.ellipse([x - r - 3, y - r - 3, x + r + 3, y + r + 3], fill=(0, 0, 0, 90))
        s.d.ellipse([x - r, y - r, x + r, y + r], fill=colour + (255,), outline=(255, 255, 255, 255), width=3)
        s.d.text((x, y + 1), n, font=font('b', 18), fill=(255, 255, 255), anchor='mm')
        s.boxes.append((x - r, y - r, x + r, y + r))

    def route(s, pts, colour, width=7, dash=None, arrow=True, alpha=235, casing=True):
        pts = [tuple(map(float, p)) for p in pts]
        if casing:
            s.d.line(pts, fill=(0, 0, 0, 120), width=width + 4, joint='curve')
        if dash:
            acc = 0; on = True
            for a, b in zip(pts, pts[1:]):
                L = math.dist(a, b); t = 0
                while t < L:
                    seg = min(dash - acc, L - t)
                    p0 = (a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L); t += seg
                    p1 = (a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)
                    if on:
                        s.d.line([p0, p1], fill=colour + (alpha,), width=width)
                    acc += seg
                    if acc >= dash - 1e-6:
                        acc = 0; on = not on
        else:
            s.d.line(pts, fill=colour + (alpha,), width=width, joint='curve')
        if arrow:
            (ax, ay), (bx, by) = pts[-2], pts[-1]
            a = math.atan2(by - ay, bx - ax); L = width * 3.2
            tip = (bx + math.cos(a) * L * .6, by + math.sin(a) * L * .6)
            l = (bx + math.cos(a + 2.5) * L, by + math.sin(a + 2.5) * L); r = (bx + math.cos(a - 2.5) * L, by + math.sin(a - 2.5) * L)
            s.d.polygon([tip, l, r], fill=colour + (255,), outline=(0, 0, 0, 160))

    def frame(s, box, w=2):
        x0, y0, x1, y1 = box
        sh = Image.new('L', s.im.size, 0); ImageDraw.Draw(sh).rectangle([x0 + 6, y0 + 8, x1 + 6, y1 + 8], fill=110 if not s.night else 200)
        sh = sh.filter(ImageFilter.GaussianBlur(9))
        s.im.paste(Image.new('RGB', s.im.size, (0, 0, 0)), (0, 0), sh)
        s.d = ImageDraw.Draw(s.im, 'RGBA')

    def border(s, box):
        x0, y0, x1, y1 = box
        s.d.rectangle(box, outline=s.ink + (255,), width=2)
        s.d.rectangle([x0 - 5, y0 - 5, x1 + 5, y1 + 5], outline=s.ink + (120,), width=1)


def compose(night):
    tag = 'night' if night else 'day'
    P = Poster(night)
    A = json.load(open(os.path.join(OUT, 'anchors.json')))
    M = json.load(open(os.path.join(OUT, 'mountain.json')))
    def load(name):
        im = Image.open(os.path.join(OUT, '%s-%s.png' % (name, tag)))
        return im.crop((0, CROP_T, im.width, im.height - CROP_B))
    plate, gates, lane = load('plate'), load('gates'), load('lane')
    PX, PY = 56, 178
    pw, ph = plate.size
    def at(x, y, z=0.0, region=PLATE, ox=PX, oy=PY, ppm=PPM):
        u, v = project(region, x, y, z, ppm); return (ox + u, oy + v - CROP_T)

    # ---------- title ----------
    P.text((PX, 52), 'REDWOOD  ACADEMY', font('b', 64), halo=0)
    sub = ('By night  ·  Friday, 11 PM  ·  the grounds, the two gates, and the roads that leave them' if night else
           'By day  ·  Saturday, 11 AM  ·  the grounds, the two gates, and the roads that leave them')
    P.text((PX + 2, 130), sub, font('i', 27), P.soft, halo=0)
    P.text((W - 56, 62), 'Founded 1887', font('i', 22), P.soft, 'ra', halo=0)
    P.text((W - 56, 94), 'north is up', font('i', 22), P.soft, 'ra', halo=0)

    # ---------- panels: the campus, the Front Gates at the end of the avenue, the drive below the Lodge Gate ----------
    GX = PX + pw + 64
    GY = int(at(168, -5.8)[1] - (project(GATES, 428, -5.8)[1] - CROP_T))
    lane_x = at(-1, -118)[0]
    LX = int(lane_x - project(LANE, -1, -118, 0, LANE_PPM)[0])
    LY = PY + ph + 96
    for im, x, y in ((plate, PX, PY), (gates, GX, GY), (lane, LX, LY)):
        P.frame((x, y, x + im.width, y + im.height))
    for im, x, y in ((plate, PX, PY), (gates, GX, GY), (lane, LX, LY)):
        P.im.paste(im, (x, y))
    P.d = ImageDraw.Draw(P.im, 'RGBA')
    for im, x, y in ((plate, PX, PY), (gates, GX, GY), (lane, LX, LY)):
        P.border((x, y, x + im.width, y + im.height))
    H_ = LY + lane.height
    # breaks: the avenue's 260 m left out, the drive at half the scale
    yv = at(168, -5.8)[1]
    for k in range(4):
        x = PX + pw + 16 + k * 9
        P.d.line([(x, yv - 16), (x + 6, yv + 16)], fill=P.ink + (220,), width=2)
    P.text((PX + pw + 32, yv - 26), '260 m', font('i', 16), P.soft, 'mb', halo=0)
    ly0 = PY + ph + 10
    for k in range(4):
        y = ly0 + 18 + k * 9
        P.d.line([(lane_x - 16, y), (lane_x + 16, y + 6)], fill=P.ink + (220,), width=2)
    P.text((lane_x + 30, ly0 + 34), 'the drive, at half the scale', font('i', 16), P.soft, 'lm', halo=0)

    clip = (PX + 6, PY + 6, PX + pw - 6, PY + ph - 6)
    gclip = (GX + 4, GY + 4, GX + gates.width - 4, GY + gates.height - 4)
    lclip = (LX + 4, LY + 4, LX + lane.width - 4, LY + lane.height - 4)
    # ---------- routes ----------
    from render import lane_frame, GATE_S
    lat, lhd = lane_frame()
    out_pl = [(x + 1.6, y) for x, y in keep_up_lane() if y > PLATE[2] + 4]
    in_pl = [(x - 1.8, y) for x, y in reversed(keep_up_lane()) if y > PLATE[2] + 4]
    walk = [(-19.5, 0), (-6.5, 0), (-3.2, -3.2), (-1.2, -12), (0, -20), (0, -30), (-6, -44), (-11, -47.2)]
    P.route([at(x, y) for x, y in walk], ROUTE_C['walk'], 3, dash=9, arrow=True, alpha=255)
    P.route([at(x, y) for x, y in [(1.6, -45), (1.6, -57.5)] + out_pl], ROUTE_C['keepup'], 7)
    P.route([at(x, y) for x, y in in_pl + [(-1.8, -57.5), (-1.8, -51), (-9.5, -49.6)]], ROUTE_C['home'], 6, dash=16)
    lpt = lambda s_, x: at(*lat(s_, x), 0, LANE, LX, LY, LANE_PPM)
    P.route([lpt(s_, -1.6) for s_ in range(-40, 476, 4) if LANE[2] + 22 < lat(s_)[1] < LANE[3] - 2], ROUTE_C['keepup'], 5)
    P.route([lpt(s_, 1.8) for s_ in range(476, -40, -4) if LANE[2] + 22 < lat(s_)[1] < LANE[3] - 2], ROUTE_C['home'], 4, dash=12)
    # the Regents' drive before the clock starts (DRIVE in routes/regents/route.js): out of the Porsche's bay, through the Lodge Gate, left at once
    # off the lane, along the outside of the car park wall, up through faculty parking and round on to the avenue
    drive = [(-9.5, -48.2), (-2, -47), (1.2, -52), (1.2, -60), (4, -64), (10, -65.3), (48, -65.3), (52.6, -61), (52.6, -14), (56, -8.6), (62, -7.6), (70, -7.6)]
    P.route([at(x, y) for x, y in drive], ROUTE_C['regents'], 4, dash=12, arrow=False)
    P.route([at(x, y) for x, y in [(70, -7.6), (168, -7.6)]], ROUTE_C['regents'], 7, arrow=False)
    P.route([at(x, y, 0, GATES, GX, GY) for x, y in [(392, -7.6), (466, -7.6)]], ROUTE_C['regents'], 7)

    # ---------- labels ----------
    big, mid, small, it = font('b', 19), font('b', 16), font('r', 15), font('i', 16)
    def an(k):
        u, v = A['anchors'][k]; return (PX + u, PY + v - CROP_T)
    for k, p, kind in (('1', an('Keep Up start'), 'keepup'), ('2', an('Porsche'), 'home'), ('3', at(76, -5.8), 'regents')):
        P.pin((p[0] + (14 if k == '1' else 0), p[1] - (16 if k == '1' else 0)), k, ROUTE_C[kind])
    lg = an('Lodge Gate')
    P.label((lg[0] + 4, lg[1] + 4), 'LODGE GATE', font('b', 22), prefer=('se', 'e'), dist=40, leader=True, clip=clip)
    P.text((GX + gates.width / 2, GY - 18), 'FRONT GATES', font('b', 22), anchor='mb', halo=0)
    P.text((GX + gates.width / 2, GY + gates.height + 12), '392 m down the avenue from the steps', font('i', 16), P.soft, 'mt', halo=0)
    P.text((GX + gates.width / 2, GY + gates.height + 38), 'then the bay road, down to Ellery Cove', font('bi', 18), anchor='mt', halo=0)
    majors = [('North Hall', 'NORTH HALL', ('w', 'n')), ('Main', 'MAIN', ('e', 'n')), ('Clock tower', 'CLOCK TOWER', ('nw', 'n', 'w')),
              ('Chapel', 'CHAPEL', ('n', 'ne')), ('Dining Hall', 'DINING HALL', ('n',)), ('Whitcombe House', 'WHITCOMBE', ('n', 's')),
              ('Athletic Building', 'ATHLETIC BUILDING', ('n', 's')), ('The quad', 'THE QUAD', ('n', 's'))]
    for k, t, pref in majors:
        P.label(an(k), t, big if k != 'The quad' else mid, prefer=pref, dist=12, clip=clip, halo=2)
    P.label(an('Whitcombe House'), 'girls\' house', font('i', 14), prefer=('s',), dist=36, clip=clip, halo=2)
    P.label(an('North Hall'), 'boys\' house', font('i', 14), prefer=('sw', 's'), dist=26, clip=clip, halo=2)
    minors = [('Gatehouse', 'Gatehouse', ('n', 'ne')), ("Masters' wing", "Masters'", ('n',)), ('Carrow House', 'Carrow House', ('n', 'ne')),
              ('Studies', 'Studies', ('n', 'w')), ('Kitchens', 'Kitchens', ('n',)), ('Kitchen yard', 'Kitchen yard', ('n', 's')),
              ('Service lane', 'service lane', ('n',)), ('Student car park', 'Student car park', ('e', 'w')), ('Lodge', 'Lodge', ('e', 'se')),
              ('Forecourt', 'Forecourt', ('n', 's')), ('Faculty parking', 'Faculty parking', ('s', 'n')), ('Library', 'Library', ('e',)),
              ('West lawn', 'west lawn', ('s',)), ('Arch', 'arch', ('ne', 'e'))]
    for k, t, pref in minors:
        P.label(an(k), t, it if k in ('Service lane', 'West lawn', 'Arch') else small, prefer=pref, dist=10, leader=k in ('Library', 'Lodge', 'Arch'), clip=clip, halo=2)
    av = at(122, -5.8)
    P.text((av[0], av[1] - 30), 'the avenue', font('bi', 18), anchor='mb', halo=2)
    # the drive
    L_ = A['anchors']['_lane']
    la = lambda k: (LX + L_[k][0], LY + L_[k][1] - CROP_T)
    P.label(la('Drive house W'), 'a house of the Academy', font('r', 15), prefer=('w', 'n', 'e'), dist=12, clip=lclip, halo=2)
    P.label(la('Drive house E'), 'a house of the Academy', font('r', 15), prefer=('e', 'n', 'w'), dist=12, clip=lclip, halo=2)
    P.label(la('Drive chapel'), 'chapel on the drive', font('r', 15), prefer=('n', 'e', 's'), dist=12, clip=lclip, halo=2)
    P.label(la('Academy gates'), 'ACADEMY GATES', font('b', 19), prefer=('e', 'w'), dist=40, clip=lclip, halo=2)
    P.label((la('Academy gates')[0], la('Academy gates')[1] + 22), '392 m from the Lodge Gate', font('i', 14), prefer=('e', 'w'), dist=40, clip=lclip, halo=2)
    P.label(la('Drive mid'), 'the drive', font('bi', 17), prefer=('e', 'w'), dist=14, clip=lclip, halo=2)
    le = (LX + lane.width / 2, LY + lane.height + 18)
    P.text(le, 'then Summit Gas (545 m), the city road over the ridge,', font('bi', 18), anchor='mt', halo=0)
    P.text((le[0], le[1] + 26), 'the bridge and Port Aurelia', font('bi', 18), anchor='mt', halo=0)

    # ---------- north and scale ----------
    nx_, ny_ = PX + pw - 46, PY + 64
    P.d.polygon([(nx_, ny_ - 36), (nx_ - 13, ny_ + 8), (nx_, ny_), (nx_ + 13, ny_ + 8)], fill=P.ink + (255,), outline=P.halo + (255,))
    P.text((nx_, ny_ + 14), 'N', font('b', 20), anchor='mt', halo=3)
    def scalebar(x, y, ppm, metres, n, label):
        seg = metres / n * ppm
        for i in range(n):
            P.d.rectangle([x + i * seg, y, x + (i + 1) * seg, y + 8], fill=(P.ink if i % 2 == 0 else P.paper) + (255,), outline=P.ink + (255,))
        P.text((x, y + 14), '0', font('r', 14), anchor='mt', halo=0)
        P.text((x + metres * ppm, y + 14), '%d m' % metres, font('r', 14), anchor='mt', halo=0)
        P.text((x, y - 10), label, font('i', 14), P.soft, 'lb', halo=0)
    scalebar(PX + 4, PY + ph + 44, PPM, 50, 5, 'the campus')
    scalebar(PX + 4, LY + 60, LANE_PPM, 50, 5, 'the drive')
    wrap(P, 'Scales run east–west; north–south is shortened a little by the view, tilted %d° from overhead.' % round(math.degrees(TILT)), (PX + 4, LY + 110), LX - PX - 30, font('i', 14), P.soft)

    # ---------- right column: down the mountain ----------
    RX = GX
    RW = W - 56 - RX
    my = GY + gates.height + 130
    P.text((RX, my - 14), 'DOWN THE MOUNTAIN', font('b', 22), anchor='lb', halo=0)
    P.text((RX + RW, my - 14), 'both roads, from their code', font('i', 15), P.soft, 'rb', halo=0)
    mimg = Image.open(os.path.join(OUT, 'mountain-%s.png' % tag))
    k = RW / mimg.width
    mimg = mimg.resize((int(mimg.width * k), int(mimg.height * k)), Image.LANCZOS)
    P.frame((RX, my, RX + mimg.width, my + mimg.height))
    P.im.paste(mimg, (RX, my)); P.d = ImageDraw.Draw(P.im, 'RGBA'); P.border((RX, my, RX + mimg.width, my + mimg.height))
    mp = lambda p: (RX + p[0] * k, my + p[1] * k)
    mclip = (RX + 4, my + 4, RX + mimg.width - 4, my + mimg.height - 4)
    sch = mp(M['school'])
    P.d.rectangle([sch[0] - 7, sch[1] - 7, sch[0] + 7, sch[1] + 7], fill=(150, 60, 48, 255), outline=(255, 255, 255, 255), width=2)
    P.label(sch, 'Redwood Academy', font('b', 16), prefer=('w', 'nw', 'n'), dist=12, clip=mclip, halo=2)
    for key, t, c, pref in (('lodge', 'Lodge Gate', ROUTE_C['keepup'], ('sw', 'w')), ('front', 'Front Gates', ROUTE_C['regents'], ('s', 'se'))):
        q = mp(M[key]); P.d.ellipse([q[0] - 5, q[1] - 5, q[0] + 5, q[1] + 5], fill=c + (255,), outline=(255, 255, 255, 255), width=2)
        P.label(q, t, font('r', 15), prefer=pref, dist=10, clip=mclip, halo=2)
    P.label(mp(M['ku_mid']), 'Keep Up', font('bi', 16), fill=ROUTE_C['keepup'] if night else (120, 74, 6), prefer=('w', 'e'), dist=16, clip=mclip, halo=2)
    P.label(mp(M['rg_mid']), 'The Regents', font('bi', 16), fill=ROUTE_C['regents'] if night else (140, 30, 24), prefer=('s', 'n'), dist=14, clip=mclip, halo=2)
    b0, b1 = mp(M['bridge'][0]), mp(M['bridge'][1])
    P.label(((b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2), 'the bridge', font('i', 15), prefer=('e', 'w'), dist=10, clip=mclip, halo=2)
    P.label(mp(M['city']), 'PORT AURELIA', font('b', 16), prefer=('e', 'se'), dist=16, clip=mclip, halo=2)
    P.label(mp(M['altair']), 'Altair', font('i', 15), prefer=('e', 'n'), dist=8, clip=mclip, halo=2)
    P.label(mp(M['village']), 'ELLERY COVE', font('b', 16), prefer=('s', 'se'), dist=14, clip=mclip, halo=2)
    P.label(mp(M['bay']), 'the bay', font('i', 22), fill=(226, 236, 242) if not night else (150, 175, 200), prefer=('e',), dist=0, clip=mclip, halo=0)
    sb = (RX + 16, my + mimg.height - 24)
    P.d.line([sb, (sb[0] + M['scale_px'] * k, sb[1])], fill=(255, 255, 255, 255), width=3)
    P.text((sb[0] + M['scale_px'] * k + 8, sb[1]), '1 km', font('r', 14), (255, 255, 255), 'lm', halo=2)
    ry = my + mimg.height + 18
    ry = wrap(P, 'Keep Up leaves by the Lodge Gate and the drive, crosses the strait by the bridge and ends in Port Aurelia; Going Home comes back the same way. The Regents leaves by the Front Gates and runs down to the shore at Ellery Cove. The coast is drawn to fit the roads.', (RX, ry), RW, font('i', 14), P.soft)

    # what is inside the buildings (docs/CAMPUS.md, 'What is behind which windows')
    ry += 34
    P.text((RX, ry), 'WHAT IS WHERE', font('b', 20), anchor='la', halo=0); ry += 36
    for t1, t2 in (('North Hall', 'the boys\' house: lobby, common room, Room 207 on the second floor'), ('Whitcombe House', 'the girls\' house, across the west lawn'),
                   ('Main', 'classrooms (English, Room 12, third floor), the library, the Great Hall, the headmaster\'s study'),
                   ('Clock tower', 'the stair from the teaching floor; west door to the quad, east door to the forecourt'),
                   ('North range', 'the cloister, with the Dining Hall over it; the chapel at its east end'),
                   ('Kitchens and yard', 'reached by the service lane; the back door leads to North Hall\'s cellar stairs'),
                   ('Gatehouse', 'the arch from the quad to the student car park; Masters\' wing and Carrow House either side'),
                   ('Lodge', 'the porter\'s cottage by the Lodge Gate, lit all night')):
        P.text((RX, ry), t1, font('b', 16), anchor='la', halo=0)
        ry = wrap(P, t2, (RX, ry + 21), RW, font('i', 15), P.soft) + 10
    # ---------- the pins and the roads, beside the drive ----------
    BX = LX + lane.width + 60
    BW = GX - 60 - BX
    by = LY
    P.text((BX, by), 'WHERE THE RACES START AND END', font('b', 20), anchor='la', halo=0)
    by += 40
    for n, key, kind, t in PINS:
        P.pin((BX + 16, by + 16), n, ROUTE_C[kind], 15)
        by = wrap(P, t, (BX + 46, by), BW - 46, font('r', 16), P.ink) + 22
    by += 16
    P.text((BX, by), 'THE ROADS', font('b', 20), anchor='la', halo=0)
    by += 38
    for kind, t1, t2, dash in (('keepup', 'Keep Up', 'Friday 11 PM  ·  out by the Lodge Gate and the drive', None),
                               ('home', 'Going Home', 'Saturday 3:15 AM  ·  back in the same way, to the Porsche\'s bay', 14),
                               ('regents', 'The Regents', 'Saturday 11 AM  ·  out by the avenue and the Front Gates', None),
                               ('walk', 'On foot', 'Eli, North Hall to the Porsche, Friday 10:50 PM', 8)):
        P.route([(BX, by + 10), (BX + 56, by + 10)], ROUTE_C[kind], 6 if kind != 'walk' else 3, dash=dash, arrow=False)
        P.text((BX + 72, by), t1, font('b', 17), anchor='la', halo=0)
        P.text((BX + 72, by + 22), t2, font('i', 15), P.soft, 'la', halo=0)
        by += 56
    # photographs from the game
    caps = json.load(open(os.path.join(OUT, 'game.json'))) if os.path.exists(os.path.join(OUT, 'game.json')) else {}
    shots = [f for f in sorted(glob.glob(os.path.join(OUT, 'game-%s-*.png' % tag)))]
    if shots:
        by += 20
        P.text((BX, by), 'THE SAME PLACE IN THE GAME', font('b', 20), anchor='la', halo=0)
        by += 36
        for f in shots:
            g = Image.open(f).convert('RGB'); gh = int(g.height * BW / g.width)
            g = g.resize((BW, gh), Image.LANCZOS)
            P.frame((BX, by, BX + BW, by + gh)); P.im.paste(g, (BX, by)); P.d = ImageDraw.Draw(P.im, 'RGBA'); P.border((BX, by, BX + BW, by + gh))
            by = wrap(P, caps.get(os.path.basename(f), ''), (BX, by + gh + 10), BW, font('i', 15), P.soft) + 30
    bottom = max(H_ + 90, by + 30, ry + 120)
    P.im = P.im.crop((0, 0, W, bottom)); P.d = ImageDraw.Draw(P.im, 'RGBA')
    P.text((W - 56, bottom - 28), 'Drawn from docs/CAMPUS.md, the drive in routes/keep-up/pass.js and the race roads as traced from their code  ·  docs/map', font('i', 14), P.soft, 'rb', halo=0)
    P.im.save(os.path.join(HERE, 'redwood-academy-%s.png' % tag), optimize=True)
    print('poster', tag, P.im.size)


def wrap(P, t, xy, w, f, fill):
    x, y = xy; line = ''
    for word in t.split():
        test = (line + ' ' + word).strip()
        if P.d.textlength(test, font=f) > w and line:
            P.text((x, y), line, f, fill, halo=0); y += f.size + 6; line = word
        else:
            line = test
    if line:
        P.text((x, y), line, f, fill, halo=0); y += f.size + 6
    return y


if __name__ == '__main__':
    import sys
    for t in sys.argv[1:] or ['day', 'night']:
        compose(t == 'night')
