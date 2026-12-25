"""economy, 24 Dec 2026: the phone's paper map, drawn from the approved world (map3d/The-13th-Sign-World-Map.html's WORLD:
the land's heights and cover, the roads, the places). Moves nothing: it is a picture of the map that is already approved.

    python3 -B docs/polish/tools/economy/papermap.py      -> systems/map13-paper.js (the picture as a data URL, the places, the race lines)
                                                           + docs/polish/shots/economy/papermap.jpg (to look at)
"""
import base64, io, json, math, os, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
s = open(os.path.join(R, 'map3d', 'The-13th-Sign-World-Map.html'), encoding='utf8').read()
i = s.index('window.WORLD=') + len('window.WORLD=')
W, _ = json.JSONDecoder().raw_decode(s[i:])
g = W['grid']; NX, NY, X0, Y0, DX = g['nx'], g['ny'], g['x0'], g['y0'], g['dx']
unz = lambda b, dt: np.frombuffer(zlib.decompress(base64.b64decode(b)), dt)
H = unz(W['heights'], '<u2').reshape(NY, NX).astype(float) / 20 - 200
COV = unz(W['cover'], np.uint8).reshape(NY, NX, 4).astype(float) / 255

# the sheet: what a folded road map of the north county and the city would show (m, campus frame, north up)
EX = (-5900.0, 4700.0, -8300.0, 3500.0)        # x0, x1, y0 (south), y1 (north)
PW = 900; PH = int(round(PW * (EX[3] - EX[2]) / (EX[1] - EX[0])))
SS = 2                                           # drawn at twice the size, then scaled down (smooth lines)
w, h = PW * SS, PH * SS
def px(x, y): return ((x - EX[0]) / (EX[1] - EX[0]) * w, (EX[3] - y) / (EX[3] - EX[2]) * h)

# sample the grids at the sheet's pixels (bilinear)
xs = EX[0] + (np.arange(w) + .5) / w * (EX[1] - EX[0]); ys = EX[3] - (np.arange(h) + .5) / h * (EX[3] - EX[2])
gx = (xs - X0) / DX; gy = (ys - Y0) / DX
def samp(A):
    x0 = np.clip(np.floor(gx).astype(int), 0, NX - 2); y0 = np.clip(np.floor(gy).astype(int), 0, NY - 2)
    fx = np.clip(gx - x0, 0, 1)[None, :]; fy = np.clip(gy - y0, 0, 1)[:, None]
    a = A[y0][:, x0]; b = A[y0][:, x0 + 1]; c = A[y0 + 1][:, x0]; d = A[y0 + 1][:, x0 + 1]
    if A.ndim == 3: fx = fx[..., None]; fy = fy[..., None]
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy
Hs = samp(H); Cs = samp(COV)
land = Hs > 0.8
rng = np.random.default_rng(13)

# colours of an old printed road map: cream paper, a pale sea, green woods, gold hills, grey town
paper = np.array([238, 229, 204], float); sea = np.array([176, 198, 196], float)
col = np.where(land[..., None], paper, sea)
hills = np.clip((Hs - 60) / 300, 0, 1)[..., None] * land[..., None]
col = col * (1 - .18 * hills) + np.array([222, 200, 150]) * .18 * hills
red, oak, vine, urb = [Cs[..., k:k + 1] for k in range(4)]
col = col * (1 - .55 * red) + np.array([150, 172, 128]) * .55 * red
col = col * (1 - .35 * vine) + np.array([190, 196, 140]) * .35 * vine
col = col * (1 - .45 * urb) + np.array([214, 206, 192]) * .45 * urb
# hill shade (light from the north-west), soft
gyH, gxH = np.gradient(Hs)
shade = np.clip(1 + (gxH * .6 - gyH * .6) * -.012, .82, 1.1)[..., None]
col = np.where(land[..., None], col * shade, col)
# the sea gets darker off the coast, as printed (a shallow band)
dist = np.asarray(Image.fromarray((land * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14 * SS)), float)[..., None] / 255
col = np.where(land[..., None], col, col * (1 - .12 * (1 - np.clip(dist * 3, 0, 1))))
# contours every 50 m, faint brown
c50 = (np.floor(Hs / 50) != np.floor(np.roll(Hs, 1, 0) / 50)) | (np.floor(Hs / 50) != np.floor(np.roll(Hs, 1, 1) / 50))
col = np.where((c50 & land)[..., None], col * .9 + np.array([150, 110, 70]) * .1, col)
# the coastline, a dark ink line
edge = land ^ np.roll(land, 1, 0) | land ^ np.roll(land, 1, 1)
edge = np.asarray(Image.fromarray((edge * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)), float)[..., None] / 255
col = col * (1 - .55 * edge) + np.array([70, 88, 92]) * .55 * edge
img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(img)

# woods: little tree marks, as printed
tr = np.argwhere(Cs[::10 * SS, ::10 * SS, 0] > .6)
for (yy, xx) in tr:
    if rng.random() > .55: continue
    cx, cy = xx * 10 * SS + rng.uniform(-3, 3) * SS, yy * 10 * SS + rng.uniform(-3, 3) * SS
    d.ellipse([cx - 1.5 * SS, cy - 1.5 * SS, cx + 1.5 * SS, cy + 1.5 * SS], outline=(118, 142, 104), width=SS)
# town: a fine street grid where the city is
for yy in range(0, h, 9 * SS):
    for xx in range(0, w, 9 * SS):
        if Cs[min(h - 1, yy), min(w - 1, xx), 3] > .5 and land[min(h - 1, yy), min(w - 1, xx)]:
            d.rectangle([xx + SS, yy + SS, xx + 6 * SS, yy + 6 * SS], outline=(196, 186, 170), width=1)

# roads
def line(pts, fill, width, case=None):
    P = [px(pts[k], pts[k + 1]) for k in range(0, len(pts), 3)]
    if len(P) < 2: return
    if case: d.line(P, fill=case, width=width + 2 * SS, joint='curve')
    d.line(P, fill=fill, width=width, joint='curve')
for r in W['roads']:
    k = r['kind']
    if k == 'hwy': line(r['pts'], (196, 74, 48), 3 * SS, (110, 50, 36))
    elif k == 'road': line(r['pts'], (238, 196, 92), 2 * SS, (120, 90, 50))
    else: line(r['pts'], (120, 96, 70), SS)
# the race roads too (every road the weekend drives is on the map; the overlay inks the ones he has raced)
for r in W['routes']:
    for p in r['parts']:
        if p.get('dream') or p.get('dotted'): continue
        line(p['pts'], (238, 196, 92), 2 * SS, (120, 90, 50))
# the bridge
lm = W['lm']['bridge']
d.line([px(lm['x'], lm['y0']), px(lm['x'], lm['y1'])], fill=(178, 58, 40), width=4 * SS)

# labels
F = '/System/Library/Fonts/Supplemental/'
def font(name, size): return ImageFont.truetype(F + name, size * SS)
fP, fPb, fA, fAs, fT = font('Georgia.ttf', 11), font('Georgia Bold.ttf', 12), font('Georgia Italic.ttf', 15), font('Georgia Italic.ttf', 11), font('Georgia Bold.ttf', 20)
def label(x, y, t, f, fill=(52, 40, 30), dx=6, anchor='lm', halo=(238, 229, 204)):
    X, Y = px(x, y); d.text((X + dx * SS, Y), t, font=f, fill=fill, anchor=anchor, stroke_width=2 * SS, stroke_fill=halo)
SKIP = {'Blackwood Pass', 'the Big Sur stretch', 'Lantern Street', 'Little Italy', 'The Embarcadero', 'Mountain Tunnels', 'The Old Quarter', 'Highway 1', 'School Hill', 'East Head', 'Harbour Heights', 'City Hall square', 'Orpheus', 'Ferry Terminal', 'The Presidio', 'Signal Hill', 'Lodge Gate', 'Front Gates'}
LEFT = {'Siberia', 'Altair', 'The docks', 'The lighthouse', 'Conrad\u2019s gatehouse', 'Long Pier', 'The Solarium', 'Sterling Vineyard', 'Ascension Head', 'Cypress Point', 'Redwood Academy', '13 Beaumont Street'}
for p in W['places']:
    if p['name'] in SKIP: continue
    x, y = p['p'][0], p['p'][1]
    X, Y = px(x, y); d.ellipse([X - 2.6 * SS, Y - 2.6 * SS, X + 2.6 * SS, Y + 2.6 * SS], fill=(52, 40, 30))
    big = p['kind'] in ('school', 'village', 'bridge')
    if p['name'] in LEFT: label(x, y, p['name'], fPb if big else fP, dx=-6, anchor='rm')
    else: label(x, y, p['name'], fPb if big else fP)
for a in W['areas']:
    if a['name'] in ('Downtown', 'East Bay hills'): continue
    if a['name'] == 'PACIFIC OCEAN': a = dict(a, p=[-5250, -1500])
    water = a['name'].isupper() and a['name'] != 'PORT AURELIA' or a['name'].startswith('the ') and a['name'] in ('the Strait', 'the North Bay')
    X, Y = px(a['p'][0], a['p'][1])
    f = fA if a['name'].isupper() else fAs
    d.text((X, Y), a['name'], font=f, fill=(58, 92, 104) if water else (96, 78, 54), anchor='mm', stroke_width=2 * SS if not water else 0, stroke_fill=(238, 229, 204))

# the cartouche and the compass
cx, cy = 26 * SS, h - 92 * SS
d.rectangle([cx, cy, cx + 250 * SS, cy + 66 * SS], fill=(240, 232, 210), outline=(70, 52, 36), width=2 * SS)
d.rectangle([cx + 4 * SS, cy + 4 * SS, cx + 246 * SS, cy + 62 * SS], outline=(70, 52, 36), width=SS)
d.text((cx + 125 * SS, cy + 22 * SS), 'THE BAY COUNTIES', font=fT, fill=(60, 44, 30), anchor='mm')
d.text((cx + 125 * SS, cy + 46 * SS), 'Road map \u00b7 Port Aurelia and the north county', font=fAs, fill=(80, 62, 44), anchor='mm')
nx_, ny_ = w - 46 * SS, 58 * SS
d.polygon([(nx_, ny_ - 26 * SS), (nx_ - 8 * SS, ny_ + 6 * SS), (nx_, ny_), (nx_ + 8 * SS, ny_ + 6 * SS)], fill=(60, 44, 30))
d.text((nx_, ny_ + 18 * SS), 'N', font=fPb, fill=(60, 44, 30), anchor='mm')
# 1 km bar
k1 = px(1000 + EX[0], 0)[0] - px(EX[0], 0)[0]; bx, by = w - 40 * SS - k1, h - 30 * SS
d.rectangle([bx, by, bx + k1, by + 4 * SS], fill=(60, 44, 30)); d.text((bx + k1 / 2, by - 9 * SS), '1 km', font=fP, fill=(60, 44, 30), anchor='mm')

img = img.resize((PW, PH), Image.LANCZOS)
# paper: grain, a little foxing, folds (the sheet was folded in three across and in half down)
a = np.asarray(img, float)
a *= (1 + rng.normal(0, .018, (PH, PW, 1)))
yy, xx = np.mgrid[0:PH, 0:PW]; vig = 1 - .10 * (((xx - PW / 2) / (PW / 2)) ** 2 + ((yy - PH / 2) / (PH / 2)) ** 2)
a *= vig[..., None]
for fx in (PW / 3, 2 * PW / 3):
    a *= (1 - .10 * np.exp(-((xx - fx) / 2.2) ** 2))[..., None]; a *= (1 + .05 * np.exp(-((xx - fx - 4) / 3) ** 2))[..., None]
a *= (1 - .10 * np.exp(-((yy - PH / 2) / 2.2) ** 2))[..., None]; a *= (1 + .05 * np.exp(-((yy - PH / 2 - 4) / 3) ** 2))[..., None]
img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
buf = io.BytesIO(); img.save(buf, 'JPEG', quality=70, optimize=True, progressive=True)
os.makedirs(os.path.join(R, 'docs/polish/shots/economy'), exist_ok=True); img.save(os.path.join(R, 'docs/polish/shots/economy/papermap.jpg'), quality=90)

# places the overlay pins (sheet pixels, 0..1) and the race lines (simplified), by Races13 id
def norm(x, y): return [round((x - EX[0]) / (EX[1] - EX[0]), 4), round((EX[3] - y) / (EX[3] - EX[2]), 4)]
places = {p['name']: norm(p['p'][0], p['p'][1]) for p in W['places']}
RID = {'1': 'keep-up', '2': 'aries', '4': 'gemini', '5': 'race-home', '6': 'regents', '8': 'cancer', '10': 'taurus', '11': 'sagittarius', '13': 'libra-race', '14': 'scorpio',
       '15': 'leo', '16': 'virgo', '18': 'aquarius', '19': 'rivalry', '20': 'capricorn', '23': 'long-way-home'}
lines = {}
for r in W['routes']:
    if r['n'] not in RID: continue
    out = []
    for p in r['parts']:
        if p.get('dream'): continue
        P = [norm(p['pts'][k], p['pts'][k + 1]) for k in range(0, len(p['pts']), 3)]
        step = max(1, len(P) // 70); out.append(P[::step] + [P[-1]])
    lines[RID[r['n']]] = out
js = ('/* systems/map13-paper.js: the phone\'s paper map (economy). Made by docs/polish/tools/economy/papermap.py from map3d\'s approved world; do not edit. */\n'
      'window.Map13Paper=' + json.dumps({'w': PW, 'h': PH, 'ext': EX, 'places': places, 'lines': lines, 'src': 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()}, separators=(',', ':')) + ';\n')
open(os.path.join(R, 'systems', 'map13-paper.js'), 'w').write(js)
print('map', PW, PH, len(buf.getvalue()) // 1024, 'KB', 'js', len(js) // 1024, 'KB')
