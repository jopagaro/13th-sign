"""Quick look at a race mesh without a browser: a sheet of views drawn with PIL (painter's algorithm, flat shading by the vertex normals).

    python3 cars/tools/preview.py cars/media/v10.json out.png [--views side,front34,rear34,front,rear,top,wheel] [--size 900]
    python3 cars/tools/preview.py game/media/parts.json out.png --root 0      (the 911 from 3d.dat; --root 20 the bike)
    python3 cars/tools/preview.py a.json out.png --dat other.dat              (a .dat next to the json is the default)
    --skip 15,16  part numbers to leave out      --zoom 2.2 --at x,y,z   close-ups

Not the game's shading: for shape, proportions and detail. Check the result in the game (docs/polish/tools/cars/carshots.mjs).
"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import datio, warnings
warnings.filterwarnings("ignore")


def mat12(m):
    M = np.eye(4); R = np.array(m[:9]).reshape(3, 3).T; M[:3, :3] = R; M[:3, 3] = m[9:12]; return M


def gather(jpath, dpath=None, root=None, skip=()):
    dpath = dpath or jpath.replace('.json', '.dat').replace('parts.dat', '3d.dat')
    meta, P = datio.load(jpath, dpath); W = {}
    def world(i):
        if i in W: return W[i]
        o = P[i]; m = o['m'] if o['m'] else [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
        if isinstance(m[0], list): m = m[0]
        M = mat12(m)
        if isinstance(meta, dict) and meta.get('kind') == 'bike' and 'r' in meta['parts'][i]:   # a bike of cars/media: its parts sit where the rig's do
            M = M.copy(); M[:3, 3] = {24: (0, -.704, .304), 25: (0, .704, .304), 26: (0, .704, .304)}.get(meta['parts'][i]['r'], (0, 0, 0))
        W[i] = M if o['p'] < 0 else world(o['p']) @ M; return W[i]
    def under(i):
        j = i
        while P[j]['p'] >= 0: j = P[j]['p']
        return j == root
    tris = []
    for i, o in enumerate(P):
        if i in skip or (root is not None and not under(i)): continue
        for k in ('s', 'g'):
            if k not in o: continue
            v, ix = o[k]; M = world(i)
            p = (v['p'] / 9000.) @ M[:3, :3].T + M[:3, 3]; n = (v['n'] / 126.) @ M[:3, :3].T
            t = ix.reshape(-1, 3)
            tris.append((p[t], n[t], v['c'][t[:, 0]].astype(float) / 255, v['k'][t[:, 0]], k == 'g'))
    P3 = np.concatenate([a[0] for a in tris]); N3 = np.concatenate([a[1] for a in tris]); C = np.concatenate([a[2] for a in tris])
    K = np.concatenate([a[3] for a in tris]); G = np.concatenate([np.full(len(a[0]), a[4]) for a in tris])
    return P3, N3, C, K, G


VIEWS = {  # yaw of the camera round the car (0 = looking at the nose from ahead), pitch, distance factor
    'side': (90, 4, 1.0), 'front34': (35, 12, 1.0), 'rear34': (145, 14, 1.0), 'front': (0, 6, 1.0), 'rear': (180, 8, 1.0), 'top': (90, 88, 1.0),
    'side_l': (-90, 4, 1.0), 'low34': (30, 3, 0.9), 'wheel': (70, 6, .32), 'cabin': (160, 45, .55)}


def render(data, view, size=(900, 520), zoom=1.0, at=None, title=''):
    P3, N3, C, K, G = data
    yaw, pitch, dist = VIEWS[view] if isinstance(view, str) else view
    lo, hi = P3.reshape(-1, 3).min(0), P3.reshape(-1, 3).max(0); ctr = (lo + hi) / 2 if at is None else np.array(at)
    a, b = math.radians(yaw), math.radians(pitch)
    f = np.array([math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b)])  # from the centre towards the camera
    eye = ctr + f * 12.0
    fwd = -f; right = np.cross(fwd, [0, 0, 1.0]); right = right / (np.linalg.norm(right) + 1e-9) if np.linalg.norm(right) > 1e-6 else np.array([1.0, 0, 0])
    up = np.cross(right, fwd)
    rel = P3 - eye; x = rel @ right; y = rel @ up; z = rel @ fwd
    ext = max(hi - lo) * .62 * dist / zoom; W, H = size; s = min(W, H * 1.75) / (2 * ext) * (H / W * 1.75 if W / H > 1.75 else 1)
    s = H / (2 * ext * .62) if W / H > 1.75 else W / (2 * ext)
    sx = W / 2 + x * s * 12 / z; sy = H / 2 - y * s * 12 / z
    # shading
    L1 = np.array([.45, .55, .70]); L1 /= np.linalg.norm(L1); L2 = np.array([-.6, -.3, .25]); L2 /= np.linalg.norm(L2)
    n = N3.mean(1); nl = np.linalg.norm(n, axis=1, keepdims=True); n = n / np.maximum(nl, 1e-9)
    facing = (n * -fwd).sum(1)
    d = np.clip(n @ L1, 0, 1) * .75 + np.clip(n @ L2, 0, 1) * .2 + .22
    spec = np.clip((n @ ((L1 - fwd) / np.linalg.norm(L1 - fwd))), 0, 1) ** 40
    col = C * d[:, None]
    gloss = np.isin(K, (1, 2, 4)); col = col + (spec * np.where(gloss, .55, .12))[:, None]
    chrome = K == 2; col[chrome] = col[chrome] * .6 + (.35 + .45 * np.clip(n[chrome, 2], 0, 1))[:, None]
    lamp = np.isin(K, (6, 7)); col[lamp] = np.clip(C[lamp] * 1.15 + .1, 0, 1)
    gl = G; col[gl] = col[gl] * .5 + np.array([.10, .13, .17]) + (np.clip(n[gl] @ L1, 0, 1) * .25)[:, None]
    col = np.clip(col, 0, 1) ** (1 / 1.25)
    # z-buffer, flat colour per triangle; glass blended over the solids afterwards
    SS = 2; Wb, Hb = W * SS, H * SS; X = sx * SS; Yp = sy * SS
    zb = np.full((Hb, Wb), np.inf); cb = np.zeros((Hb, Wb, 3)); cb[:] = np.array([205, 208, 212]) / 255
    def raster(sel, blend=False):
        for i in sel:
            x0, x1 = X[i].min(), X[i].max(); y0, y1 = Yp[i].min(), Yp[i].max()
            if x1 < 0 or y1 < 0 or x0 >= Wb or y0 >= Hb: continue
            ix0, ix1 = max(0, int(x0)), min(Wb - 1, int(x1) + 1); iy0, iy1 = max(0, int(y0)), min(Hb - 1, int(y1) + 1)
            if ix1 < ix0 or iy1 < iy0: continue
            gx, gy = np.meshgrid(np.arange(ix0, ix1 + 1) + .5, np.arange(iy0, iy1 + 1) + .5)
            (ax, bx, cx), (ay, by, cy) = X[i], Yp[i]
            d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
            if abs(d) < 1e-9: continue
            w1 = ((gx - ax) * (cy - ay) - (cx - ax) * (gy - ay)) / d; w2 = ((bx - ax) * (gy - ay) - (gx - ax) * (by - ay)) / d; w0 = 1 - w1 - w2
            m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
            if not m.any(): continue
            zz = w0 * z[i, 0] + w1 * z[i, 1] + w2 * z[i, 2]
            sub = zb[iy0:iy1 + 1, ix0:ix1 + 1]; m &= zz < sub
            if blend:
                cb[iy0:iy1 + 1, ix0:ix1 + 1][m] = cb[iy0:iy1 + 1, ix0:ix1 + 1][m] * .3 + col[i] * .7
            else:
                sub[m] = zz[m]; cb[iy0:iy1 + 1, ix0:ix1 + 1][m] = col[i]
    vis = np.flatnonzero(z.min(1) > .05)
    raster([i for i in vis if not gl[i]]); raster([i for i in vis if gl[i]], True)
    img = Image.fromarray((np.clip(cb, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS); dr = ImageDraw.Draw(img)
    if title: dr.text((8, 6), title, fill=(30, 30, 40))
    return img


def sheet(data, views, size=900, title='', zoom=1.0, at=None):
    w = size; h = int(size * .52); cols = 2 if len(views) > 1 else 1; rows = (len(views) + cols - 1) // cols
    out = Image.new('RGB', (w * cols, h * rows), (255, 255, 255))
    for j, v in enumerate(views):
        im = render(data, v, (w, h), zoom=zoom, at=at, title=(title + '  ' if j == 0 else '') + (v if isinstance(v, str) else ''))
        out.paste(im, ((j % cols) * w, (j // cols) * h))
    return out


if __name__ == '__main__':
    a = sys.argv[1:]; jp, outp = a[0], a[1]
    opt = {a[i][2:]: a[i + 1] for i in range(2, len(a) - 1) if a[i].startswith('--')}
    root = int(opt['root']) if 'root' in opt else None
    skip = tuple(int(x) for x in opt.get('skip', '').split(',') if x)
    data = gather(jp, opt.get('dat'), root, skip)
    if 'rider' in opt:   # --rider game/media/parts.json: put Vera of the rig on it
        R = gather(opt['rider'], None, 20, tuple(range(21, 32)))
        data = tuple(np.concatenate([a, b]) for a, b in zip(data, R))
    views = opt.get('views', 'side,front34,rear34,front,rear,top').split(',')
    at = [float(x) for x in opt['at'].split(',')] if 'at' in opt else None
    sheet(data, views, int(opt.get('size', 900)), os.path.basename(jp), float(opt.get('zoom', 1)), at).save(outp)
    print(outp, len(data[0]), 'tris')
