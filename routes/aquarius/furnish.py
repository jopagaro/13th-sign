"""The garage's sofa and crates, from the game's own artist-made prop pack (read only, nothing there is changed):
  ../../props/pack   Poly Haven furniture, CC0 (../../props/CREDITS.md): `sofa` (Sofa 02, Kirill Sannikov, repainted oxblood) for the waiting corner by the small door,
                     `trunk` (Wooden Crate 02, James Ray Cock and Jurita Burger) for the crates by it.
The road's shader has no texture for them, so each triangle takes the colour of its atlas at its corners (sRGB to linear). Indoors they are lit as the shop is
(material 22, matte). Writes furniture.js (FURN: the meshes). As ../scorpio/furnish.py. Run from this folder:  python3 -B furnish.py"""
import json, base64
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; PACK = ROOT / 'props' / 'pack'
NAMES = ['sofa', 'trunk']
idx = json.loads((PACK / 'props13.json').read_text()); blob = (PACK / 'props13.bin').read_bytes()
col = [np.asarray(Image.open(PACK / ('props13_%d.webp' % l)).convert('RGB'), 'f4') / 255 for l in range(idx['layers'])]
def sample(im, u, v, r):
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
    c = np.zeros((vn, 3), 'f4')
    for l in range(idx['layers']):
        m = L == l
        if m.any(): c[m] = sample(col[l], u[m], v[m], 2)
    lin = np.clip(c, 0, 1) ** 2.2
    T = ix.reshape(-1, 3)
    P = V['p'][T.reshape(-1)]; N = V['n'][T.reshape(-1)]; C = np.round(np.sqrt(lin[T.reshape(-1)]) * 255).astype('u1')
    rec = np.zeros(len(P), dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('c', 'u1', 3)]); rec['p'] = P; rec['n'] = N; rec['c'] = C
    FURN[n] = {'min': e['min'], 'max': e['max'], 'n': len(P), 'v': base64.b64encode(rec.tobytes()).decode()}
    print('%-8s %5d triangles' % (n, len(T)))
js = ('// The garage\'s sofa and crates: made by furnish.py from ../../props/pack (Poly Haven, CC0; ../../props/CREDITS.md). Do not edit by hand.\n'
      'const FURN=' + json.dumps(FURN, separators=(',', ':')) + ';\n')
(HERE / 'furniture.js').write_text(js)
print('furniture.js', len(js) // 1024, 'kB')
