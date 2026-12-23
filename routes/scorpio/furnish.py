"""Orpheus's furniture and pictures for the Scorpio page, from the game's own artist-made sets (read only, nothing there is changed):
  ../../props/pack       Poly Haven furniture (CC0; ../../props/CREDITS.md): the oxblood sofa for the booths, the round table, dining chairs,
                         candlesticks, the chandelier, oil lamps, plants, the long-case clock, a bust, a mirror, a screen
  ../../art              museum pictures (CC0, The Met; ../../art/CREDITS.md): four paintings, the damask (recoloured red) and a Kashan carpet
The road's own shader has no texture for the furniture, so each corner takes the colour of its atlas there (sRGB to linear) and each triangle a
material: matte (25), polished (26: gloss or metal in the atlas) or lit from inside (22: the atlas's glow, the flames and the lamp shades).
Writes furniture.js (FURN: the meshes, ART: the pictures as JPEG data). Run from this folder:  python3 -B furnish.py"""
import json, base64, io, struct
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; PACK = ROOT / 'props' / 'pack'; ART = ROOT / 'art'
NAMES = ['sofa', 'round_table', 'dining_chair', 'candlestick', 'candelabra_small', 'chandelier', 'oil_lamp', 'plant_tree', 'plant_leafy',
         'longcase_clock', 'bust', 'mirror', 'screen']
idx = json.loads((PACK / 'props13.json').read_text()); blob = (PACK / 'props13.bin').read_bytes()
col = [np.asarray(Image.open(PACK / ('props13_%d.webp' % l)).convert('RGB'), 'f4') / 255 for l in range(idx['layers'])]
aux = [np.asarray(Image.open(PACK / ('props13_%dx.webp' % l)).convert('RGB'), 'f4') / 255 for l in range(idx['layers'])]
def sample(im, u, v, r):
    """the mean of the picture in a little square round (u, v) (0..1 from the top left), r pixels across"""
    H, W = im.shape[:2]; out = np.zeros((len(u), 3), 'f4')
    for dy in (-r, 0, r):
        for dx in (-r, 0, r):
            x = np.clip((u * W + dx).astype(int), 0, W - 1); y = np.clip((v * H + dy).astype(int), 0, H - 1); out += im[y, x]
    return out / 9
FURN = {}
for n in NAMES:
    e = idx['props'][n]; vo, vn = e['v']; io_, inn = e['i']
    V = np.frombuffer(blob, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('l', 'i1'), ('t', '<u2', 2), ('z', '<u2')], count=vn, offset=vo)
    ix = np.frombuffer(blob, '<u2', count=inn, offset=io_)
    u = V['t'][:, 0] / 65535; v = V['t'][:, 1] / 65535; L = V['l']
    c = np.zeros((vn, 3), 'f4'); a = np.zeros((vn, 3), 'f4')
    for l in range(idx['layers']):
        m = L == l
        if m.any(): c[m] = sample(col[l], u[m], v[m], 2); a[m] = sample(aux[l], u[m], v[m], 1)
    lin = np.clip(c, 0, 1) ** 2.2
    # each triangle: lit from inside if any corner glows, polished where the atlas is glossy or metal, else matte. Its corners are copied (no welding
    # across materials), so a triangle keeps one material
    T = ix.reshape(-1, 3); glow = a[:, 2] * 3; gl = a[:, 0]; me = a[:, 1]
    tk = np.where(glow[T].max(1) > .5, 22, np.where((gl[T].mean(1) > .55) | (me[T].mean(1) > .5), 26, 25)).astype('u1')
    P = V['p'][T.reshape(-1)]; N = V['n'][T.reshape(-1)]; C = np.round(np.sqrt(lin[T.reshape(-1)]) * 255).astype('u1'); K = np.repeat(tk, 3)
    rec = np.zeros(len(P), dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('c', 'u1', 3), ('k', 'u1')]); rec['p'] = P; rec['n'] = N; rec['c'] = C; rec['k'] = K
    # a lamp's shade or a flame comes out a little brighter than its bake
    FURN[n] = {'min': e['min'], 'max': e['max'], 'n': len(P), 'v': base64.b64encode(rec.tobytes()).decode()}
    print('%-16s %5d triangles  %4.0f%% matte %4.0f%% polished %4.0f%% lit' % (n, len(T), 100 * (tk == 25).mean(), 100 * (tk == 26).mean(), 100 * (tk == 22).mean()))
art = json.loads((ART / 'art.json').read_text()); pics = {p['id']: p for p in art['pictures']}
def jpeg(im, q=86):
    b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q, optimize=True); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
ART_OUT = {}
# Homer's moonlight over the big booth, Church's red sky and Heade's shore on the walls, a still life by the bar
for k, i, w in [('moon', 'B-10', 340), ('twilight', 'B-06', 340), ('shore', 'B-18', 300), ('vanitas', 'E-01', 240)]:
    p = pics[i]; x, y, W, H = p['rect']; im = Image.open(ART / p['sheet']).crop((x, y, x + W, y + H)); im = im.resize((w, round(w * H / W)), Image.LANCZOS)
    ART_OUT[k] = {'src': jpeg(im), 'size': p['size_m'], 'title': p['title'], 'artist': p['artist']}
# the damask, from green to a deep oxblood (its light and dark kept), one repeat
d = np.asarray(Image.open(ART / 'textures' / 'damask_green_H-07.jpg').convert('RGB').resize((256, 256), Image.LANCZOS), 'f4') / 255
lum = d @ np.array([.2126, .7152, .0722], 'f4'); lo, hi = np.percentile(lum, 3), np.percentile(lum, 97); q = np.clip((lum - lo) / (hi - lo), 0, 1)
red = (np.array([.16, .018, .022]) * (1 - q[..., None]) + np.array([.48, .09, .075]) * q[..., None]) ** (1 / 2.2)
ART_OUT['damask'] = {'src': jpeg(Image.fromarray((red * 255).astype('u1')), 88), 'size': [.55, .55]}
k = Image.open(ART / 'textures' / 'carpet_kashan_H-03.jpg'); ART_OUT['rug'] = {'src': jpeg(k.resize((360, round(360 * k.height / k.width)), Image.LANCZOS), 84), 'size': [2.6, 3.7]}
js = ('// Orpheus\'s furniture and pictures: made by furnish.py from ../../props/pack (Poly Haven, CC0) and ../../art (The Met, CC0). Do not edit by hand.\n'
      'const FURN=' + json.dumps(FURN, separators=(',', ':')) + ';\nconst ART=' + json.dumps(ART_OUT, separators=(',', ':')) + ';\n')
(HERE / 'furniture.js').write_text(js)
print('furniture.js', len(js) // 1024, 'kB')
