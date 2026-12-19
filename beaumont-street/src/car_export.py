"""Bakes the 911 from the race demo (../game/media) into one static mesh for the street scene.
Reads parts.json + 3d.dat, applies each part's place in the car, and writes media/car.bin + media/car.json.
Layout of car.bin: int16 position x3 (metres * 9000) per vertex, int8 normal x3 per vertex, uint8 palette index per vertex,
padding to a multiple of 4, then uint32 indices. The glass is kept (drawn opaque here); the cabin and the driver are left out."""
import json
import numpy as np
from pathlib import Path
here = Path(__file__).resolve().parent.parent
src = here.parent / 'game' / 'media'
P = json.loads((src / 'parts.json').read_text())
raw = (src / '3d.dat').read_bytes()
dt = np.dtype({'names': ['p', 'n', 'uv', 'c'], 'formats': [('<i2', 3), ('i1', 3), ('<u2', 2), ('u1', 4)], 'offsets': [0, 6, 10, 14], 'itemsize': 18})

def mat(a):
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = a[0:3], a[3:6], a[6:9], a[9:12]
    return m

def world(i):
    m = mat(P[i]['m'])
    return m if P[i]['p'] < 0 else world(P[i]['p']) @ m

keep = [3, 5, 7, 9, 10, 11, 17, 18]          # wheels, bodywork, roof and glass, number plate
pos, nor, pal, idx, colours = [], [], [], [], {}
base = 0
for i in keep:
    m = world(i)
    for key in ('s', 'g'):
        if not P[i].get(key):
            continue
        start, n, t = P[i][key]
        v = np.frombuffer(raw, dt, n, start)
        ix = np.frombuffer(raw, '<u2', t, start + 18 * n).astype(np.uint32)
        p = v['p'].astype(np.float64) / 9000
        p = p @ m[:3, :3].T + m[:3, 3]
        q = v['n'].astype(np.float64) @ m[:3, :3].T
        q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9)
        pos.append(p); nor.append(q)
        pal.append(np.array([colours.setdefault(tuple(c), len(colours)) for c in v['c'].tolist()], np.uint8))
        idx.append(ix + base); base += n
pos = np.concatenate(pos); nor = np.concatenate(nor); pal = np.concatenate(pal); idx = np.concatenate(idx)
print('verts', len(pos), 'tris', len(idx) // 3, 'bbox', pos.min(0).round(3), pos.max(0).round(3), 'colours', len(colours))
b = np.round(pos * 9000).astype('<i2').tobytes() + np.round(nor * 127).astype('i1').tobytes() + pal.tobytes()
b += b'\0' * (-len(b) % 4) + idx.astype('<u4').tobytes()
(here / 'media' / 'car.bin').write_bytes(b)
(here / 'media' / 'car.json').write_text(json.dumps({'verts': len(pos), 'indices': len(idx), 'pal': [list(c) for c in colours]}))
print('wrote', len(b) // 1024, 'kB')
