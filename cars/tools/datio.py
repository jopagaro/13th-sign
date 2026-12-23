"""Read, compare and write the race meshes (.dat + parts/json): 18-byte vertices '<hhhbbbBHHBBBB'
(position *9000, normal *126, pad, uv u16 u16, rgb, material id), then 16-bit indices, per part 's' (solid) and 'g' (glass).

    python3 cars/tools/datio.py compare a.json a.dat b.json b.dat     part by part: vertices, triangles, bounds, materials
    python3 cars/tools/datio.py info a.json a.dat
"""
import sys, json, struct
import numpy as np

VT = np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('pad', 'u1'), ('uv', '<u2', 2), ('c', 'u1', 3), ('k', 'u1')])
assert VT.itemsize == 18


def load(jpath, dpath):
    meta = json.load(open(jpath)); parts = meta['parts'] if isinstance(meta, dict) else meta; raw = open(dpath, 'rb').read()
    out = []
    for o in parts:
        e = {'n': o['n'], 'p': o['p'], 'm': o.get('m') or (o['k'][-1] if o.get('k') else None)}
        for k in ('s', 'g'):
            if o.get(k):
                off, nv, ni = o[k]
                v = np.frombuffer(raw, VT, nv, off).copy(); i = np.frombuffer(raw, '<u2', ni, off + 18 * nv).copy()
                e[k] = (v, i)
        out.append(e)
    return meta, out


def write(meta, parts, jpath, dpath):
    """parts as from load(); rewrites offsets. meta is a dict (cars) or the parts list itself (game/media/parts.json)"""
    blob = bytearray(); lst = meta['parts'] if isinstance(meta, dict) else meta; tris = 0
    for o, e in zip(lst, parts):
        for k in ('s', 'g'):
            o.pop(k, None)
            if k in e:
                v, i = e[k]; o[k] = [len(blob), len(v), len(i)]; blob += v.astype(VT).tobytes() + np.asarray(i, '<u2').tobytes(); tris += len(i) // 3
                if not isinstance(meta, dict): blob += bytes(-len(blob) % 2)
    if isinstance(meta, dict): meta['tris'] = tris; meta['bytes'] = len(blob)
    open(dpath, 'wb').write(bytes(blob)); json.dump(meta, open(jpath, 'w'), separators=(',', ':'), ensure_ascii=False)
    return tris, len(blob)


def summary(e):
    r = {}
    for k in ('s', 'g'):
        if k in e:
            v, i = e[k]; p = v['p'] / 9000.
            r[k] = dict(nv=len(v), nt=len(i) // 3, lo=p.min(0).round(3).tolist(), hi=p.max(0).round(3).tolist(), mats=sorted(set(map(int, v['k']))))
    return r


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'info':
        meta, P = load(*sys.argv[2:4])
        for j, e in enumerate(P): print(j, e['n'], e['p'], summary(e))
    elif cmd == 'compare':
        ma, A = load(*sys.argv[2:4]); mb, B = load(*sys.argv[4:6])
        print('parts', len(A), len(B))
        for j, (a, b) in enumerate(zip(A, B)):
            sa, sb = summary(a), summary(b)
            same = {}
            for k in ('s', 'g'):
                if k in a and k in b:
                    va, ia = a[k]; vb, ib = b[k]
                    same[k] = dict(bytes=va.tobytes() == vb.tobytes() and ia.tobytes() == ib.tobytes(), pos=bool(len(va) == len(vb) and (va['p'] == vb['p']).all()),
                                   nrm=float((np.abs(va['n'].astype(int) - vb['n'].astype(int)) > 1).mean()) if len(va) == len(vb) else None)
            print(j, a['n'], '|', b['n'], 'm', a['m'] == b['m'])
            print('   A', sa); print('   B', sb); print('   =', same)
