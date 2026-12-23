"""A light far version (LOD) of a kit car, by vertex clustering, written into the same files.

    python3 cars/tools/lod.py murci [fordgt ...]        cars/media/<name>.json + .dat
    python3 cars/tools/lod.py --cell .04 murci

Each part's solid and glass are clustered on a grid (cell metres in the part's own space; corners of different materials or facing
different ways stay apart, so lamps, trim and hard edges keep their colour), degenerate and repeated triangles go, and the result is
appended to the .dat. The json gains `lod`: one entry per part, {s:[offset, vertices, indices], g:[...]} or null (nothing far away:
the interior bits and the driver). racekit/engine.js kitCars() reads it; the far version is drawn past LOD_NEAR metres, cross-faded
by dither over the band (see LOD in engine.js). Run it again after every rebuild of the car (mk.sh does).
"""
import sys, json, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datio

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def cluster(v, idx, cell):
    p = v['p'].astype(np.float64) / 9000.0
    n = v['n'].astype(np.float64)
    ax = np.argmax(np.abs(n), 1); sg = np.sign(n[np.arange(len(n)), ax]).astype(int)
    face = ax * 2 + (sg > 0)
    fine = np.isin(v['k'], (2, 6, 7, 16, 19))   # chrome, the lamps, the dials and the lamp covers (r-cars) keep their small shapes
    q = np.floor(p / np.where(fine, cell * .3, cell)[:, None]).astype(np.int64)
    key = np.stack([q[:, 0], q[:, 1], q[:, 2], v['k'].astype(np.int64), face], 1)
    uk, inv = np.unique(key, axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    m = len(uk)
    cnt = np.bincount(inv, minlength=m).astype(np.float64)
    P = np.stack([np.bincount(inv, p[:, e], m) for e in range(3)], 1) / cnt[:, None]
    N = np.stack([np.bincount(inv, n[:, e], m) for e in range(3)], 1)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    first = np.full(m, -1); first[inv[::-1]] = np.arange(len(inv))[::-1]
    out = v[first].copy()
    out['p'] = np.clip(np.round(P * 9000), -32767, 32767).astype('<i2')
    out['n'] = np.clip(np.round(N * 126), -127, 127).astype('i1')
    t = inv[idx.astype(np.int64)].reshape(-1, 3)
    ok = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])
    t = t[ok]
    if len(t):
        s = np.sort(t, 1); _, keep = np.unique(s, axis=0, return_index=True); t = t[np.sort(keep)]
    used = np.unique(t.reshape(-1)) if len(t) else np.zeros(0, int)
    remap = np.full(m, -1); remap[used] = np.arange(len(used))
    return out[used], remap[t].reshape(-1).astype('<u2')


def build(name, cell=.035):
    jp = os.path.join(ROOT, 'cars/media', name + '.json'); dp = os.path.join(ROOT, 'cars/media', name + '.dat')
    meta = json.load(open(jp)); meta.pop('lod', None)
    _, parts = datio.load(jp, dp)
    raw = bytearray(open(dp, 'rb').read())
    end = 0
    for o in meta['parts']:
        for k in ('s', 'g'):
            if o.get(k): end = max(end, o[k][0] + 18 * o[k][1] + 2 * o[k][2])
    del raw[end:]
    skip = set((meta.get('optional') or {}).values())
    lod = []; before = after = 0
    for i, (o, e) in enumerate(zip(meta['parts'], parts)):
        nm = o['n'].lower()
        if i in skip or 'interior' in nm or 'steering' in nm or 'driver' in nm:
            lod.append(None); continue
        ent = {}
        for k in ('s', 'g'):
            if k not in e: continue
            v, ix = e[k]; before += len(ix) // 3
            c = cell * (1.6 if k == 'g' else 1.0)
            V, I = cluster(v, ix, c)
            if len(I) == 0: continue
            while len(raw) % 2: raw += b'\0'
            ent[k] = [len(raw), len(V), len(I)]; raw += V.tobytes() + I.tobytes(); after += len(I) // 3
        lod.append(ent or None)
    meta['lod'] = lod
    open(dp, 'wb').write(bytes(raw)); json.dump(meta, open(jp, 'w'), separators=(',', ':'))
    print(f'{name}: LOD {after} triangles (from {before} outside the cabin), .dat {len(raw)//1024} kB')


if __name__ == '__main__':
    a = sys.argv[1:]; cell = .035
    if a and a[0] == '--cell': cell = float(a[1]); a = a[2:]
    for n in a: build(n, cell)
