"""Step 2 (plain Python 3 with numpy and Pillow).

Reads what p1_process.py baked for each prop and writes the pack:
  pack/props13.bin        per prop: vertices (16 bytes: xyz uint16 spread over the prop's own bounding box, normal int8 x3,
                          atlas layer int8, uv uint16 x2, 2 spare) then uint16 indices
  pack/props13.json       index: where each prop's vertices and indices are, its size, collision boxes, seat anchor, source
  pack/props13_<n>.webp   colour atlases (2048 px): base colour with the baked top light
  pack/props13_<n>x.webp  companion atlases (1024 px): R gloss, G metal, B glow
  pack/props13_<n>n.webp  tangent-space normals (2048 px): the artist's carving, tufting and mouldings, lit live by the engine's lamps
  pack/sheet_<n>.jpg      nothing the game needs; the atlas with prop names drawn on it

  python3 p2_pack.py props.json <work dir> <pack dir>
"""
import site, sys
sys.path.append(site.getusersitepackages())
import json, os
import numpy as np
from PIL import Image, ImageDraw

CFG, WORK, OUT = sys.argv[1:4]
A = 2048
props = json.load(open(CFG))['props']
os.makedirs(OUT, exist_ok=True)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)


def fill(img, valid, rounds=24):
    """spread valid pixels outwards into the invalid ones (island gutters and the few texels the bake missed)"""
    img = img.copy(); v = valid.copy()
    for _ in range(rounds):
        if v.all():
            break
        acc = np.zeros_like(img); cnt = np.zeros(v.shape, 'f4')
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            sv = np.roll(np.roll(v, dy, 0), dx, 1); si = np.roll(np.roll(img, dy, 0), dx, 1)
            if dy == 1: sv[0] = False
            if dy == -1: sv[-1] = False
            if dx == 1: sv[:, 0] = False
            if dx == -1: sv[:, -1] = False
            acc += si * sv[..., None]; cnt += sv
        new = (~v) & (cnt > 0)
        img[new] = acc[new] / cnt[new][:, None]
        v |= new
    if not v.all() and v.any():
        img[~v] = img[v].mean(0)
    return img


def up(a, S):
    return np.asarray(Image.fromarray(a).resize((S, S), Image.BILINEAR)) if a.shape[0] != S else a


# ---- place the squares: biggest first, each atlas is split like a quadtree so every square sits on a multiple of its own size ----
loaded = []
for p in props:
    f = os.path.join(WORK, 'proc', p['name'] + '.json')
    if p.get('skip') or not os.path.exists(f):
        print('missing or skipped:', p['name']); continue
    loaded.append((p, json.load(open(f))))
free = []


def alloc(S):
    cands = [q for q in free if q[3] >= S]
    if not cands:
        layer = 1 + max([q[0] for q in free] + [r[0] for r in rects.values()] + [-1])
        free.append((layer, 0, 0, A)); cands = [free[-1]]
    q = min(cands, key=lambda q: (q[3], q[0], q[2], q[1])); free.remove(q)
    layer, x, y, s = q
    while s > S:
        s //= 2
        free.extend([(layer, x + s, y, s), (layer, x, y + s, s), (layer, x + s, y + s, s)])
    return layer, x, y


rects = {}
for p, info in sorted(loaded, key=lambda t: -t[1]['size']):
    rects[p['name']] = alloc(info['size'])
NLAY = 1 + max(r[0] for r in rects.values())
col_at = np.zeros((NLAY, A, A, 3), 'f4'); aux_at = np.zeros((NLAY, A // 2, A // 2, 3), 'f4')
col_at[:] = (.2, .15, .1)
nrm_at = np.zeros((NLAY, A, A, 3), 'f4'); nrm_at[:] = (.5, .5, 1)

index = {'atlas': A, 'layers': NLAY, 'vertex_bytes': 16, 'props': {}}
blob = bytearray()
total = 0
for p, info in loaded:
    name = p['name']; S = info['size']; layer, x0, y0 = rects[name]
    ld = lambda m: np.load(os.path.join(WORK, 'proc', '%s_%s.npy' % (name, m))).astype('f4')
    col, mask, aux, light = ld('col'), ld('mask'), ld('aux'), ld('light')
    valid = mask[..., 0] > .5
    H = S // 2 if aux.shape[0] != S else S
    vh = np.asarray(Image.fromarray((valid * 255).astype('u1')).resize((aux.shape[0],) * 2, Image.BOX)) > 127 if aux.shape[0] != S else valid
    vl = np.asarray(Image.fromarray((valid * 255).astype('u1')).resize((light.shape[0],) * 2, Image.BOX)) > 127 if light.shape[0] != S else valid
    lightf = fill(light[..., :1], vl)[..., 0]
    lightf = np.asarray(Image.fromarray(lightf).resize((S, S), Image.BILINEAR))
    # the bake's sky is 1.5 straight up, 0.9 at the horizon, 0.3 from below: scale so open sideways faces are about 0.8, and keep some of it only
    k = p.get('light', .8)
    shade = 1 - k + k * np.clip(lightf / 1.12, .22, 1.25)
    c = col[..., :3].copy()
    lum = c @ np.array([.2126, .7152, .0722], 'f4')
    if 'recolor' in p:      # give the dull (unsaturated) part of the piece another colour, keeping its light and dark: black leather -> oxblood
        r = p['recolor']; sat = (c.max(-1) - c.min(-1)) / (c.max(-1) + 1e-4)
        wgt = np.clip((r.get('sat', .35) - sat) / .15, 0, 1) * np.clip((r.get('below', 9.0) - lum) / .05, 0, 1) * np.clip((lum - r.get('above', -1.0)) / .05, 0, 1)
        lr = np.maximum(lum, r.get('floor', 0) * np.median(lum[valid]))      # bake misses come out black: lift them to the piece's own dark
        tgt = (lr ** r.get('gamma', 1.0))[..., None] * np.array(r['color'], 'f4') * r.get('gain', 1.0)
        c = c * (1 - wgt[..., None]) + tgt * wgt[..., None]
    c = c * p.get('gain', 1.0) * np.array(p.get('tint', [1, 1, 1]), 'f4')
    c = srgb(c * shade[..., None])
    c = fill(c, valid)
    col_at[layer, y0:y0 + S, x0:x0 + S] = c
    a = aux[..., :3].copy(); a[..., 0] *= p.get('gloss', 1.0); a[..., 2] /= 3.0      # glow is stored as a third of its strength
    if 'glow_lum' in p:     # light parts of the piece glow (lamp shades lit from inside)
        t0, g = p['glow_lum']; lh = np.asarray(Image.fromarray(lum).resize((aux.shape[0],) * 2, Image.BILINEAR))
        a[..., 2] = np.where(a[..., 2] >= 2.0 / 3.0, a[..., 2], np.clip((lh - t0) / .12, 0, 1) * g / 3.0)
    a = fill(np.clip(a, 0, 1), vh)
    h = aux.shape[0]; s2 = S // 2
    if h != s2:
        a = np.asarray(Image.fromarray((a * 255).astype('u1')).resize((s2, s2), Image.BILINEAR)).astype('f4') / 255
    aux_at[layer, y0 // 2:y0 // 2 + s2, x0 // 2:x0 // 2 + s2] = a

    nf = os.path.join(WORK, 'proc', name + '_nrm.npy')
    if os.path.exists(nf):
        nm = np.load(nf).astype('f4')[..., :3]
        if nm.shape[0] == S: nrm_at[layer, y0:y0 + S, x0:x0 + S] = np.clip(fill(nm, valid), 0, 1)

    # ---- mesh: weld identical corners, remap the UVs into the atlas ----
    z = np.load(os.path.join(WORK, 'proc', name + '.npz'))
    pos = z['pos'].reshape(-1, 3); nrm = z['nrm'].reshape(-1, 3); uv = z['uv'].reshape(-1, 2)
    nrm = nrm / np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
    u = (x0 + np.clip(uv[:, 0], 0, 1) * S) / A; v = (y0 + (1 - np.clip(uv[:, 1], 0, 1)) * S) / A
    rec = np.zeros(len(pos), dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('l', 'i1'), ('t', '<u2', 2), ('z', '<u2')])
    lo3 = np.array(info['mn'], 'f8'); ext = np.maximum(np.array(info['mx'], 'f8') - lo3, 1e-6)
    rec['p'] = np.round(np.clip((pos - lo3) / ext, 0, 1) * 65535); rec['n'] = np.round(nrm * 127); rec['l'] = layer
    rec['t'][:, 0] = np.round(u * 65535); rec['t'][:, 1] = np.round(v * 65535)
    uniq, inv = np.unique(rec, return_inverse=True)
    assert len(uniq) < 65536, name
    while len(blob) % 4: blob.append(0)
    vo = len(blob); blob += uniq.tobytes()
    io = len(blob); blob += inv.astype('<u2').tobytes()
    mn, mx = info['mn'], info['mx']
    e = dict(v=[vo, len(uniq)], i=[io, len(inv)], tris=len(inv) // 3, src=info['src'], src_tris=info['src_tris'], anchor=info['anchor'], min=mn, max=mx,
             rect=[layer, x0, y0, S])
    if info['anchor'] == 'floor':
        e['box'] = [mn[0], mn[1], mx[0], mx[1]]
        tops = [h for y, h in info['profile'] if h is not None]
        e['top'] = round(float(np.median(tops)), 3) if tops else mx[2]
        e['profile'] = info['profile']
    if 'seat' in p:
        e['seat'] = dict(h=p['seat'][0], front=p['seat'][1], back=p['seat'][2])
    index['props'][name] = e
    total += len(inv) // 3
    print('%-20s %6d -> %5d tris  %4d px  layer %d  empty %.0f%%' % (name, info['src_tris'], len(inv) // 3, S, layer, 100 * (1 - valid.mean())))

open(os.path.join(OUT, 'props13.bin'), 'wb').write(bytes(blob))
json.dump(index, open(os.path.join(OUT, 'props13.json'), 'w'), separators=(',', ':'))
for l in range(NLAY):
    im = Image.fromarray((np.clip(col_at[l], 0, 1) * 255 + .5).astype('u1'))
    im.save(os.path.join(OUT, 'props13_%d.webp' % l), quality=82, method=6)
    Image.fromarray((np.clip(aux_at[l], 0, 1) * 255 + .5).astype('u1')).save(os.path.join(OUT, 'props13_%dx.webp' % l), quality=80, method=6)
    Image.fromarray((np.clip(nrm_at[l], 0, 1) * 255 + .5).astype('u1')).save(os.path.join(OUT, 'props13_%dn.webp' % l), quality=76, method=6)
    sh = im.copy().resize((1024, 1024)); d = ImageDraw.Draw(sh)
    for n, (ly, x, y) in rects.items():
        if ly == l:
            S = index['props'][n]['rect'][3]; d.rectangle([x // 2, y // 2, (x + S) // 2 - 1, (y + S) // 2 - 1], outline=(255, 255, 0)); d.text((x // 2 + 3, y // 2 + 2), n, fill=(255, 255, 0))
    sh.save(os.path.join(WORK, 'sheet_%d.jpg' % l), quality=85)
sz = lambda f: os.path.getsize(os.path.join(OUT, f)) // 1024
print('props', len(index['props']), 'triangles', total, 'layers', NLAY, 'bin', sz('props13.bin'), 'kB', 'atlases', [sz('props13_%d.webp' % l) + sz('props13_%dx.webp' % l) for l in range(NLAY)], 'kB')
