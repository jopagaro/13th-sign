#!/usr/bin/env python3
"""Renders Redwood Academy from the air, by day and by night, for the map posters (poster.py).

The model is built from docs/CAMPUS.md (campus metres: x east, y north, z up, origin the armillary sphere) and the race roads traced
from their own code (trace.cjs -> data/*.json). It is drawn as a height field and seen from the south, tilted TILT degrees off the
vertical, so the roofs read as a plan and the south faces of the buildings show their windows. Light: the sun at 11 AM on Saturday,
the moon and the lamps at 11 PM on Friday. Shadows are cast through the height field.

    python3 docs/map/render.py            # writes docs/map/out/plate-day.png, plate-night.png, gates-*.png and anchors.json

Everything the posters label is listed in ANCHORS at the bottom; change a position here and the labels follow.
"""
import json, math, os, sys, time
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
TILT = math.radians(22)
CA, SA = math.cos(TILT), math.sin(TILT)
SS = 2                      # supersampling: the plate is rendered at SS times the poster's pixels
PPM = 5.9                   # poster pixels per metre
R = PPM * SS                # render cells per metre
ZTOP = 48.0

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
def lin(c):
    c = np.asarray(c, np.float32); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def L(h, k=1.0):
    return lin(hexc(h)) * k

# CAMPUS.md materials, in linear light
BRICK, STONE, SLATE, LEAD, SASH, SHUTTER, OAK, IRON, GILT = (L(h) for h in ('#7a3f34', '#b3a78f', '#5f6670', '#7c8086', '#d9d2c2', '#1d2422', '#5b3822', '#1f2023', '#b58a3c'))
FLAG, SETTS, ASPHALT, LAWN = L('#8c8577'), L('#6f6a64'), L('#4d4c4c'), L('#5d6e34')
GRAVEL, FOREST_FLOOR, HEDGE, REDWOOD, MAPLE, YEW = L('#a39a86'), L('#3b3528'), L('#2d4423'), L('#2c4429'), L('#c98a2a'), L('#22351f')
METAL, GLASS_DAY, WINDOW_LIT, LAMP = L('#80868a'), L('#2f3a44'), L('#ffc47a'), L('#ffc47a')

# material ids
GROUND, PAVE, ROAD, ROOF, PARAPET, WALLTOP, HEDGEM, TREE, CAR, POST, WATER, LAWNM, FLOOR = range(13)


def noise(ny, nx, cell, seed):
    """value noise in 0..1, features about `cell` cells across"""
    r = np.random.default_rng(seed)
    gy, gx = int(ny / cell) + 3, int(nx / cell) + 3
    im = Image.fromarray(r.random((gy, gx)).astype(np.float32), 'F').resize((max(2, int(gx * cell)), max(2, int(gy * cell))), Image.BICUBIC)
    a = np.asarray(im, np.float32)[:ny, :nx]
    if a.shape != (ny, nx):
        a = np.pad(a, ((0, ny - a.shape[0]), (0, nx - a.shape[1])), mode='edge')
    return a

def fbm(ny, nx, cell, octaves, seed):
    t, amp, s = np.zeros((ny, nx), np.float32), 1.0, 0.0
    for o in range(octaves):
        t += amp * noise(ny, nx, max(1.5, cell / 2 ** o), seed + o); s += amp; amp *= .5
    return t / s

def blur(a, r):
    """three box blurs of radius r cells (about a Gaussian), along both axes"""
    r = int(max(1, r))
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'), axis=ax, dtype=np.float64)
            n = a.shape[ax]
            hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax); lo = np.take(c, np.arange(0, n), axis=ax)
            a = ((hi - lo) / (2 * r + 1)).astype(np.float32)
    return a

def hsh(*k):
    h = 0
    for v in k:
        h = (h * 1000003 + int(round(v * 977))) & 0xffffffff
    h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / 0xffffff


class Field:
    """the height field: height, top colour, material, normal, building id, light given off"""
    def __init__(s, X0, X1, Y0, Y1):
        s.X0, s.X1, s.Y0, s.Y1 = X0, X1, Y0, Y1
        s.nx, s.ny = int(round((X1 - X0) * R)), int(round((Y1 - Y0) * R))
        s.xs = (X0 + (np.arange(s.nx) + .5) / R).astype(np.float32)
        s.ys = (Y0 + (np.arange(s.ny) + .5) / R).astype(np.float32)
        s.H = np.zeros((s.ny, s.nx), np.float32)
        s.A = np.zeros((s.ny, s.nx, 3), np.float32); s.A[:] = LAWN
        s.M = np.full((s.ny, s.nx), LAWNM, np.uint8)
        s.N = np.zeros((s.ny, s.nx, 3), np.float32); s.N[..., 2] = 1
        s.B = np.full((s.ny, s.nx), -1, np.int16)
        s.E = np.zeros((s.ny, s.nx, 3), np.float32)
        s.faces, s.lamps, s.spots = [], [], []
        s.night = False

    def win(s, x0, y0, x1, y1):
        i0 = max(0, int(math.floor((min(x0, x1) - s.X0) * R))); i1 = min(s.nx, int(math.ceil((max(x0, x1) - s.X0) * R)))
        j0 = max(0, int(math.floor((min(y0, y1) - s.Y0) * R))); j1 = min(s.ny, int(math.ceil((max(y0, y1) - s.Y0) * R)))
        if i1 <= i0 or j1 <= j0:
            return None
        return (slice(j0, j1), slice(i0, i1)), s.xs[None, i0:i1], s.ys[j0:j1, None]

    def put(s, sl, mask, z, alb, mat, nrm=None, bid=-1, force=False, emit=None):
        """write where mask holds and z is above what is there (or always, with force)"""
        H = s.H[sl]
        z = np.broadcast_to(np.asarray(z, np.float32), H.shape)
        m = mask & (True if force else (z > H))
        if not m.any():
            return m
        H[m] = z[m]
        a = np.broadcast_to(np.asarray(alb, np.float32), H.shape + (3,))
        s.A[sl][m] = a[m]
        s.M[sl][m] = mat
        if nrm is None:
            s.N[sl][m] = (0, 0, 1)
        else:
            s.N[sl][m] = np.broadcast_to(nrm, H.shape + (3,))[m]
        s.B[sl][m] = bid
        s.E[sl][m] = 0 if emit is None else np.broadcast_to(np.asarray(emit, np.float32), H.shape + (3,))[m]
        return m

    # ---- ground ----
    def ground(s, x0, y0, x1, y1, alb, mat=PAVE, z=.0, tex=None):
        w = s.win(x0, y0, x1, y1)
        if not w:
            return
        sl, X, Y = w
        a = np.broadcast_to(alb, (Y.shape[0], X.shape[1], 3)).copy()
        if tex is not None:
            a *= tex(X, Y)[..., None]
        s.put(sl, np.ones(a.shape[:2], bool), z, a, mat, force=True)

    def disc(s, cx, cy, r, alb, mat=PAVE, z=0., r0=0):
        w = s.win(cx - r, cy - r, cx + r, cy + r)
        if not w:
            return
        sl, X, Y = w
        d = np.hypot(X - cx, Y - cy)
        s.put(sl, (d <= r) & (d >= r0), z, alb, mat, force=True)

    def band(s, pts, hw, alb, mat=ROAD, z=.02, kerb=None, edge=None):
        """a road or path along a polyline, half width hw; kerb: colour of a pale edge .3 m wide"""
        pts = [tuple(p) for p in pts]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            w = s.win(min(ax, bx) - hw - 1, min(ay, by) - hw - 1, max(ax, bx) + hw + 1, max(ay, by) + hw + 1)
            if not w:
                continue
            sl, X, Y = w
            dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((X - ax) * dx + (Y - ay) * dy) / l2, 0, 1)
            d = np.hypot(X - (ax + t * dx), Y - (ay + t * dy))
            if kerb is not None:
                s.put(sl, (d <= hw) & (d > hw - .35), z + .06, kerb, PAVE, force=True)
                s.put(sl, d <= hw - .35, z, alb, mat, force=True)
            else:
                s.put(sl, d <= hw, z, alb, mat, force=True)

    # ---- solids ----
    def block(s, x0, y0, x1, y1, z1, alb, mat=WALLTOP, bid=-1, emit=None):
        w = s.win(x0, y0, x1, y1)
        if w:
            sl, X, Y = w
            s.put(sl, np.ones((Y.shape[0], X.shape[1]), bool), z1, alb, mat, bid=bid, emit=emit)

    def wall(s, pts, h, thick=.45, alb=None, cap=True, bid=-2):
        """a brick wall with a stone cap along a polyline"""
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            w = s.win(min(ax, bx) - 1, min(ay, by) - 1, max(ax, bx) + 1, max(ay, by) + 1)
            if not w:
                continue
            sl, X, Y = w
            dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((X - ax) * dx + (Y - ay) * dy) / l2, 0, 1)
            d = np.hypot(X - (ax + t * dx), Y - (ay + t * dy))
            s.put(sl, d <= thick / 2 + (.06 if cap else 0), h, STONE * .95 if cap else (alb if alb is not None else BRICK), WALLTOP, bid=bid)

    def cyl(s, cx, cy, r, z0, z1, alb, mat=WALLTOP, cap=None, cap_h=0, bid=-1, emit=None):
        """an upright round (or octagonal) post; cap: colour of a cone on top"""
        w = s.win(cx - r, cy - r, cx + r, cy + r)
        if not w:
            return
        sl, X, Y = w
        d = np.hypot(X - cx, Y - cy)
        if cap is None:
            s.put(sl, d <= r, z1, alb, mat, bid=bid, emit=emit)
        else:
            k = np.clip(1 - d / r, 0, 1)
            nx_, ny_ = (X - cx) / (d + 1e-6), (Y - cy) / (d + 1e-6)
            sl_ = cap_h / r
            n = np.stack(np.broadcast_arrays(nx_ * sl_, ny_ * sl_, np.ones_like(d)), -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
            s.put(sl, d <= r, z1 + cap_h * k, cap, mat, nrm=n, bid=bid)

    def car(s, x, y, ang, col, lng=4.6, wid=1.85):
        c, sn = math.cos(ang), math.sin(ang)
        rr = lng / 2 + .2
        w = s.win(x - rr, y - rr, x + rr, y + rr)
        if not w:
            return
        sl, X, Y = w
        u = (X - x) * c + (Y - y) * sn; v = -(X - x) * sn + (Y - y) * c
        body = (np.abs(u) <= lng / 2) & (np.abs(v) <= wid / 2)
        rnd = np.clip(1 - ((np.abs(u) / (lng / 2)) ** 6 + (np.abs(v) / (wid / 2)) ** 6), 0, 1)
        z = .25 + .55 * rnd ** .3
        cab = (u > -lng * .28) & (u < lng * .12) & (np.abs(v) < wid * .40)
        z = np.where(cab, 1.38, z)
        alb = np.where(cab[..., None], GLASS_DAY * .7, np.broadcast_to(col, z.shape + (3,)))
        s.put(sl, body, z, alb, CAR)

    def tree(s, x, y, h, r, kind='redwood', seed=0):
        """a crown: redwoods are cones with whorls of branches, maples and yews domes of leaf clusters"""
        w = s.win(x - r, y - r, x + r, y + r)
        if not w:
            return
        sl, X, Y = w
        dx, dy = X - x, Y - y
        d = np.hypot(dx, dy) + 1e-6
        rnd = np.random.default_rng(abs(int(seed)))
        if kind == 'redwood':
            ang = np.arctan2(dy, dx)
            ph, ph2 = rnd.random() * 6.28, rnd.random() * 6.28
            lobes = .5 + .5 * np.sin(ang * 11 + ph + 2.2 * np.sin(ang * 3 + ph2))
            edge = r * (.74 + .26 * lobes)
            k = np.clip(1 - d / edge, 0, 1)
            nt = 5 + int(h / 7)
            tier = np.mod(k * nt + .45 * lobes + ph, 1.0)            # 0 at the drooping tip of a whorl, 1 at its root
            z = h * (.2 + .8 * k ** 1.1) - h * .055 * (1 - tier)
            m = d <= edge
            slope = h * .8 / r * (.45 + 1.3 * (1 - tier)) * (.7 + .5 * lobes)
            n = np.stack(np.broadcast_arrays(dx / d * slope, dy / d * slope, np.ones_like(d)), -1)
            fine = noise(Y.shape[0], X.shape[1], max(1.5, R * .3), abs(int(seed)) + 1)
            tone = (.55 + .55 * tier) * (.75 + .5 * fine) * (.85 + .3 * rnd.random())
            tint = .8 + .4 * s.tint[min(s.ny - 1, max(0, int((y - s.Y0) * R))), min(s.nx - 1, max(0, int((x - s.X0) * R)))]
            alb = REDWOOD[None, None, :] * (tone * tint)[..., None] * np.array([.95 + .1 * rnd.random(), 1.0 + .12 * rnd.random(), .9 + .1 * rnd.random()], np.float32)
        else:
            nb = noise(Y.shape[0], X.shape[1], max(2, R * .9), abs(int(seed)))
            edge = r * (.86 + .2 * nb)
            k = np.clip(1 - (d / edge) ** 2, 0, 1)
            z = h - (h * .55) * (1 - np.sqrt(k)) + .9 * (nb - .5)
            m = d <= edge
            g = np.sqrt(k) + 1e-3
            n = np.stack(np.broadcast_arrays(dx / edge / g * .9 + (nb - .5) * .8, dy / edge / g * .9, np.ones_like(d)), -1)
            base = MAPLE if kind == 'maple' else (YEW if kind == 'yew' else REDWOOD * 1.15)
            hue = np.array([1, .9 + .2 * rnd.random(), .8 + .3 * rnd.random()], np.float32) if kind == 'maple' else 1
            alb = base[None, None, :] * hue * (.75 + .5 * nb[..., None])
        n = n / np.linalg.norm(n, axis=-1, keepdims=True)
        s.put(sl, m, z, alb, TREE, nrm=n)

    def building(s, bid, x0, y0, x1, y1, wall, ridge, roof='y', battle=False, slate=SLATE, face=None, eave=.0):
        """a range: brick walls to `wall`, then a slate roof to `ridge` whose ridge runs along x or y ('hip', 'lean', 'flat' too).
        battle: a stone parapet with battlements round the eaves. face: how its south wall looks (windows), see FACES"""
        w = s.win(x0, y0, x1, y1)
        if not w:
            return
        sl, X, Y = w
        X = np.broadcast_to(X, (Y.shape[0], X.shape[1])); Y = np.broadcast_to(Y, X.shape)
        xc, yc, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        up = ridge - wall
        one = np.ones_like(X)
        if roof == 'y':
            d = np.abs(X - xc) / hx; z = wall + up * (1 - d); sx = np.sign(X - xc) * up / hx; n = np.stack([sx, 0 * one, one], -1); rows = np.abs(X - xc)
            ridge_m = np.abs(X - xc) < .22
        elif roof == 'x':
            d = np.abs(Y - yc) / hy; z = wall + up * (1 - d); sy = np.sign(Y - yc) * up / hy; n = np.stack([0 * one, sy, one], -1); rows = np.abs(Y - yc)
            ridge_m = np.abs(Y - yc) < .22
        elif roof == 'hip':
            h = min(hx, hy); ex, ey = hx - np.abs(X - xc), hy - np.abs(Y - yc)
            e = np.minimum(ex, ey); z = wall + up * np.minimum(1, e / h)
            alongx = ex < ey
            n = np.stack([np.where(alongx, np.sign(X - xc) * up / h, 0), np.where(alongx, 0, np.sign(Y - yc) * up / h), one], -1)
            n[e >= h] = (0, 0, 1); rows = e
            ridge_m = (np.abs(ex - ey) < .18) | (e >= h - .2)
        elif roof == 'lean':      # high on the south side
            z = wall + up * (y1 - Y) / (y1 - y0); n = np.stack([0 * one, -up / (y1 - y0) * one, one], -1); rows = Y; ridge_m = Y > y1 - .3
        else:
            z = wall * one; n = np.stack([0 * one, 0 * one, one], -1); rows = X * 0; ridge_m = np.zeros_like(X, bool)
        n = n / np.linalg.norm(n, axis=-1, keepdims=True)
        # slates in rows, each slate a little different, lichen and soot in patches
        cells = noise(X.shape[0], X.shape[1], max(1.5, R * .45), bid * 7 + 1)
        rowpat = .9 + .1 * np.cos(rows * 2 * math.pi / .5)
        patch = fbm(X.shape[0], X.shape[1], R * 6, 3, bid * 7 + 2)
        alb = slate[None, None, :] * (rowpat * (.86 + .28 * cells) * (.85 + .3 * patch))[..., None]
        if roof == 'flat':
            alb = LEAD[None, None, :] * (.8 + .3 * cells)[..., None] * (.9 + .2 * patch)[..., None]
        alb = np.where(ridge_m[..., None], LEAD * 1.05, alb)
        s.put(sl, np.ones_like(X, bool), z, alb, ROOF, nrm=n, bid=bid)
        if battle:
            t = .5
            rim = (X - x0 < t) | (x1 - X < t) | (Y - y0 < t) | (y1 - Y < t)
            along = np.where((X - x0 < t) | (x1 - X < t), Y, X)
            merlon = (np.mod(along, 1.35) < .8)
            zr = wall + .55 + .6 * merlon
            s.put(sl, rim, zr, STONE * (.85 + .2 * cells[..., None]), PARAPET, bid=bid, force=True)
        if face is not None:
            s.faces.append(dict(bid=bid, x0=x0, x1=x1, y=y0, wall=wall, **face))

    def rbuilding(s, bid, cx, cy, ang, length, depth, wall, ridge, battle=True, slate=SLATE, face=None, alb=None, mat=ROOF):
        """a range turned by ang (radians, its length along (cos ang, sin ang)); gable roof along its length"""
        c, sn = math.cos(ang), math.sin(ang)
        rr = math.hypot(length, depth) / 2 + .5
        w = s.win(cx - rr, cy - rr, cx + rr, cy + rr)
        if not w:
            return
        sl, X, Y = w
        X = np.broadcast_to(X, (Y.shape[0], X.shape[1])); Y = np.broadcast_to(Y, X.shape)
        u = (X - cx) * c + (Y - cy) * sn; v = -(X - cx) * sn + (Y - cy) * c
        m = (np.abs(u) <= length / 2) & (np.abs(v) <= depth / 2)
        up = ridge - wall; hd = depth / 2
        z = wall + up * (1 - np.abs(v) / hd)
        g = np.sign(v) * up / hd                      # slope across, in the v direction
        n = np.stack([g * -sn, g * c, np.ones_like(u)], -1)
        n = n / np.linalg.norm(n, axis=-1, keepdims=True)
        cells = noise(X.shape[0], X.shape[1], max(1.5, R * .45), bid * 7 + 1)
        rowpat = .9 + .1 * np.cos(np.abs(v) * 2 * math.pi / .5)
        a = (slate if alb is None else alb)[None, None, :] * (rowpat * (.86 + .28 * cells))[..., None]
        a = np.where((np.abs(v) < .22)[..., None], LEAD * 1.05, a)
        s.put(sl, m, z, a, mat, nrm=n, bid=bid)
        if battle:
            t = .5
            rim = m & ((length / 2 - np.abs(u) < t) | (hd - np.abs(v) < t))
            along = np.where(length / 2 - np.abs(u) < t, v, u)
            zr = wall + .45 + .6 * (np.mod(along, 1.4) < .8)
            s.put(sl, rim, zr, STONE * (.85 + .2 * cells[..., None]), PARAPET, bid=bid, force=True)
        if face is not None:
            s.faces.append(dict(bid=bid, **face))

    def rblock(s, cx, cy, ang, length, depth, z1, alb, mat=WALLTOP, bid=-1):
        c, sn = math.cos(ang), math.sin(ang)
        rr = math.hypot(length, depth) / 2 + .5
        w = s.win(cx - rr, cy - rr, cx + rr, cy + rr)
        if not w:
            return
        sl, X, Y = w
        u = (X - cx) * c + (Y - cy) * sn; v = -(X - cx) * sn + (Y - cy) * c
        s.put(sl, (np.abs(u) <= length / 2) & (np.abs(v) <= depth / 2), z1, alb, mat, bid=bid)

    def lamp(s, x, y, z=3.2, i=1.0, r=11.0, glass=True):
        s.lamps.append((x, y, z, i, r))
        if glass:
            s.cyl(x, y, .2, 0, z + .3, IRON * 1.5 if not s.night else LAMP * .3, POST, emit=LAMP * 6 if s.night else None)


# ---------------------------------------------------------------- the campus ----------------------------------------------------------------
# South faces: what the camera sees of each building's walls. rows: window sill heights, cols: window centres along x,
# w, h: window size, kind: 'gothic' (stone mullions), 'sash' (white sashes and shutters), 'ribbon', 'arcade'; lit: share lit at 11 PM
BUILDINGS = {}

def campus(F, night):
    t0 = time.time()
    F.night = night
    ny, nx = F.ny, F.nx
    # ---- the ground: lawn everywhere, forest floor under the woods, then paving, roads and paths ----
    grass = fbm(ny, nx, R * 9, 4, 11)
    stripes = .95 + .05 * np.sign(np.sin(F.xs[None, :] * 2 * math.pi / 9.0))
    mottle = fbm(ny, nx, R * 1.2, 2, 13)
    F.A[:] = LAWN * ((.7 + .38 * grass) * (.88 + .24 * mottle) * stripes)[..., None] * np.array([1.0, .97, .9], np.float32)
    woods = woods_mask(F)
    F.tint = fbm(ny, nx, R * 30, 2, 31)
    floor = fbm(ny, nx, R * 2.5, 3, 12)
    F.A[woods] = (FOREST_FLOOR[None, :] * (.7 + .6 * floor[..., None]))[woods]
    F.M[woods] = FLOOR
    flag = lambda X, Y: .88 + .12 * ((np.mod(np.floor(X / .9) + np.floor(Y / .6) * 3, 5) / 4))
    setts = lambda X, Y: .85 + .15 * ((np.floor(X / .25) + np.floor(Y / .18)) % 2)
    tarmac = lambda X, Y: .9 + .2 * noise(Y.shape[0], X.shape[1], R * .6, 5)
    # the quad: flagstones, four lawns with a ring cut round the sphere
    F.ground(-22, -20, 22, 23.6, FLAG, tex=flag)
    for sx in (-1, 1):
        for sy in (-1, 1):
            xa, xb = sorted((sx * 2.5, sx * 18.0)); ya, yb = sorted((sy * 2.5, sy * 16.2))
            w = F.win(xa, ya, xb, yb)
            if not w:
                continue
            sl, X, Y = w
            m = np.hypot(X, Y) > 5.75
            F.put(sl, m & np.ones((Y.shape[0], X.shape[1]), bool), .01, LAWN * 1.12 * (.85 + .3 * grass[sl][..., None]), LAWNM, force=True)
    F.disc(0, 0, 2.1, STONE, PAVE, .16)
    # car park, Lodge Gate apron, gatehouse passage
    F.ground(-15, -57.5, 15, -28.4, ASPHALT * 1.05, ROAD, tex=tarmac)
    F.ground(-2.1, -28.7, 2.1, -19.3, SETTS, PAVE, tex=setts)
    # the service lane: from the north fork of the drive, behind the chapel and the kitchens, to the yard
    F.band([(69.5, -1), (69.5, 47.5), (-34, 47.5)], 3.5, ASPHALT, ROAD)
    F.ground(-60, 36, -34, 54, SETTS, PAVE, tex=setts)
    F.ground(-26, 33, 9, 37, FLAG * .9, PAVE, tex=flag)
    # the forecourt, the east steps, the avenue to the Front Gates, the faculty car park
    F.ground(36, -16, 62, 4.4, GRAVEL, PAVE, tex=lambda X, Y: .9 + .2 * noise(Y.shape[0], X.shape[1], 2, 6))
    F.disc(49, -5.8, 6.5, LAWN * 1.15, LAWNM, .02)
    F.disc(49, -5.8, 2.2, STONE, PAVE, .25)
    F.band([(62, -5.8), (470, -5.8)], 4.9, ASPHALT, ROAD, kerb=STONE * 1.1)
    F.ground(44, -44, 70, -18, ASPHALT, ROAD, tex=tarmac)
    F.band([(66, -18), (66, -10.5)], 3.2, ASPHALT, ROAD)
    for k in range(8):
        for y in (-41, -21):
            F.ground(46.5 + k * 3, y - 2.5, 46.62 + k * 3, y + 2.5, STONE * 1.5, PAVE, .03)
    F.ground(34.5, -3.2, 36.2, 3.2, STONE, PAVE, .45)
    # footpaths: from the car park's side doors east to the faculty car park and west to the Athletic Building, North Hall's porch to Whitcombe
    F.band([(15.3, -42.1), (44, -42.1)], 1.1, FLAG * .95, PAVE, .01)
    F.band([(-15.3, -42.1), (-40, -42.1)], 1.1, FLAG * .95, PAVE, .01)
    F.band([(-34.5, 0), (-60.5, 0)], 1.1, FLAG * .95, PAVE, .01)
    F.band([(-40, -45), (-40, -42.1)], 1.1, FLAG * .95, PAVE, .01)
    # the Lodge lane: out of the Lodge Gate and south down the race road (Keep Up), traced from routes/keep-up/route.js
    F.ground(-2.9, -71, 2.9, -57.4, ASPHALT, ROAD, tex=tarmac)
    lane = keep_up_lane()
    F.band(lane, 3.4, ASPHALT, ROAD, .02)
    at_, hd_ = lane_frame()
    F.band([at_(s_) for s_ in range(16, GATE_S + 2, 4)], 6.35, STONE * .9, PAVE, .03)
    F.band([at_(s_) for s_ in range(16, GATE_S + 2, 4)], 6.05, ASPHALT, ROAD, .04)
    print('  ground', round(time.time() - t0, 1), 's'); t0 = time.time()

    # ---- buildings (CAMPUS.md, "Buildings") ----
    B = 0
    def b(name, *a, **k):
        nonlocal B
        B += 1; BUILDINGS[B] = name; F.building(B, *a, **k); return B
    gothic = lambda rows, cols, w=1.5, h=1.9, lit=.5, **k: dict(kind='gothic', rows=rows, cols=cols, w=w, h=h, lit=lit, **k)
    sash = lambda rows, cols, w=1.15, h=2.0, lit=.6, **k: dict(kind='sash', rows=rows, cols=cols, w=w, h=h, lit=lit, **k)
    b('North Hall', -34.5, -20, -22, 20, 11.4, 17.1, 'y', battle=True, face=gothic([1.05, 4.5, 8.0], [-31.5, -28.2, -25], lit=.7, strings=[3.75, 7.3]))
    b('Studies', -34.5, 20, -22, 33, 8.0, 12.0, 'y')
    nr = b('Dining Hall', -22, 20, 8.8, 33, 11.0, 16.0, 'x', battle=True,
           face=dict(kind='cloister', rows=[6.3], cols=[-22 + 3.1 * (i + .5) * 44 / 31 for i in range(7)], w=2.1, h=2.4, lit=.6, arcade=[-22 + 4.4 * (i + .5) for i in range(7)]))
    b('Chapel', 8.8, 20, 22, 42, 11.6, 19.8, 'y', face=dict(kind='chapel', rows=[], cols=[], w=0, h=0, lit=1, rose=(15.4, 10.9, 2.1)))
    b('Main', 22, -35.1, 34.5, 35.1, 12.1, 15.2, 'y', face=sash([1.25, 5.1, 8.9], [24.1, 26.9, 29.7, 32.5], lit=.5))
    for sgn in (-1, 1):
        ya, yb = sorted((sgn * 18.9, sgn * 24.3))
        b('Main bay', 34.5, ya, 36.15, yb, 12.1, 13.3, 'x', face=sash([1.25, 5.1, 8.9], [35.3], w=.9, lit=.5))
    b('Masters', -22, -28, -4.4, -20, 7.9, 12.4, 'x', face=gothic([1.0, 4.6], [-19.6, -15.2, -10.8, -6.6], lit=.5, strings=[3.9]))
    b('Carrow House', 4.4, -28, 22, -20, 7.9, 12.4, 'x', face=gothic([1.0, 4.6], [6.6, 10.8, 15.2, 19.6], lit=.6, strings=[3.9]))
    b('Gatehouse', -5.2, -28.7, 5.2, -19.3, 12.2, 12.6, 'flat', battle=True,
      face=dict(kind='gate', rows=[6.4, 9.3], cols=[-2.3, 2.3], w=1.2, h=1.9, lit=.5, arch=(0, 4.0, 2.5, 5.2)))
    b('Lodge', 9.2, -56.9, 14.9, -51.6, 3.2, 5.9, 'y', face=dict(kind='sash', rows=[.9], cols=[11.0, 13.6], w=1.0, h=1.4, lit=1.0, door=12.3))
    b('Kitchens', -26, 37, 9, 43.8, 4.6, 7.4, 'lean', face=dict(kind='sash', rows=[1.2], cols=[-22 + 4 * i for i in range(8)], w=1.0, h=1.6, lit=.1))
    b('Whitcombe House', -76.5, -12, -60.5, 14, 7.3, 11.0, 'hip', face=sash([1.0, 4.2], [-74.1, -71.1, -68.5, -65.9, -62.9], w=1.1, h=1.9, lit=.6, strings=[3.6]))
    b('Athletic Building', -70, -66, -40, -40, 8.0, 9.6, 'x', slate=METAL, face=dict(kind='ribbon', rows=[4.3], cols=[], w=0, h=2.2, lit=0, base=1.3))
    # the tower (CAMPUS.md, "The clock tower"): lower stage on the quad face, the clock stage, roof, lantern, cap and finial
    tw = b('Clock tower', 20.4, -4.2, 28.8, 4.2, 13.0, 13.2, 'flat', battle=True, face=dict(kind='tower', rows=[], cols=[], w=0, h=0, lit=1))
    ct = b('Clock stage', 20.4, -3.15, 26.7, 3.15, 18.3, 20.45, 'hip', face=dict(kind='clock', rows=[], cols=[], w=0, h=0, lit=1, dial=(23.55, 15.7)))
    b('Lantern', 22.2, -1.35, 24.9, 1.35, 22.8, 25.9, 'hip', slate=SLATE * .9, face=dict(kind='lantern', rows=[21.0], cols=[23.55], w=.95, h=1.45, lit=1))
    F.block(22.05, -1.6, 25.05, 1.6, 20.66, STONE, PARAPET)
    F.cyl(23.55, 0, .16, 25.9, 27.5, GILT * 1.4, POST)
    for x, y in ((20.4, -4.2), (20.4, 4.2), (28.8, -4.2), (28.8, 4.2)):
        F.cyl(x, y, .95, 0, 13.3, STONE, PARAPET, cap=SLATE, cap_h=1.2)
    # chapel turrets, North Hall's chimneys, Main's dormers and chimneys, the kitchen flue and vents
    for x in (9.4, 21.4):
        F.cyl(x, 20, .72, 0, 14.5, STONE, PARAPET, cap=SLATE, cap_h=3.0)
    for x, y, n in ((-28, -8.7, 4), (-28, 7.6, 4), (-26, 17, 2)):
        F.block(x - .5, y - .28 - n * .22, x + .5, y + .28 + n * .22, 19.0, BRICK * .9, WALLTOP)
        for i in range(n):
            F.cyl(x, y + (i - (n - 1) / 2) * .5, .2, 0, 19.6, L('#3a3330'), POST)
    for k in range(-6, 7):
        if k == 0:
            continue
        y = k * 5.4
        F.block(31.0, y - .85, 33.2, y + .85, 14.2, SLATE * 1.05, ROOF)
        F.block(32.9, y - .75, 33.25, y + .75, 13.9, SASH, WALLTOP)
        if k % 2 == 0:
            F.block(27.7, y - .5, 28.7, y + .5, 16.9, BRICK * .9, WALLTOP)
    F.cyl(-19, 40, .5, 0, 13, BRICK * .8, POST)
    for y in (-6, 8):
        F.block(-69.2, y - .7, -67.8, y + .7, 12.6, BRICK * .9, WALLTOP)
    F.car(-50, 47, .1, L('#d8d8d2'), 5.6, 2.1)
    for k in range(4):
        F.block(-40 - k * 1.6, 37, -38.8 - k * 1.6, 38.2, 1.3, L('#2c4a3a'), POST)
    for k in range(6):
        F.block(-66 + k * 4.4, -60, -64 + k * 4.4, -46, 9.75, GLASS_DAY * 2.2, ROOF)
    for x in (-12, 0):
        F.block(x - 1, 39.5, x + 1, 41, 8.4, LEAD, WALLTOP)
    # the arch over the service lane (sign: KITCHENS) and the walls of the lane and the yard
    BUILDINGS[50] = 'Kitchen arch'
    F.building(50, -11.2, 43.6, -8.8, 51.4, 5.6, 6.4, 'x', face=dict(kind='gate', rows=[], cols=[], w=0, h=0, lit=0, arch=(-10, 1.6, 2.8, 4.4)))
    F.block(-11.2, 43.6, -8.8, 51.4, 5.0, BRICK, WALLTOP, bid=50)
    F.wall([(-34, 51.2), (66, 51.2), (66, 64)], 2.4); F.wall([(9, 43.9), (66, 43.9), (66, 4.6)], 2.4); F.wall([(73.2, 64), (73.2, 4.6)], 2.4)
    F.wall([(-60, 36), (-60, 54), (-34, 54)], 2.4); F.wall([(-60, 36), (-34.5, 36)], 2.4)
    # car park walls with the side doors, the Lodge Gate's piers and the railings, the turning circle
    F.wall([(-15, -57.2), (-15, -28.4)], 2.5); F.wall([(15, -57.2), (15, -28.4)], 2.5)
    F.wall([(-15, -57.2), (-3.75, -57.2)], 2.1); F.wall([(3.75, -57.2), (15, -57.2)], 2.1)
    for s_ in (-1, 1):
        F.block(s_ * 3.3 - .5, -57.9, s_ * 3.3 + .5, -56.7, 3.8, STONE, WALLTOP)
        F.ground(s_ * 15.2, -42.9, s_ * 14.8, -41.3, OAK, PAVE, 2.0)
        F.block(s_ * 14.15 - .35, -41.0, s_ * 14.15 + .35, -31.2, 1.15, HEDGE, HEDGEM)
        F.block(s_ * 14.15 - .35, -55.6 if s_ < 0 else -49.6, s_ * 14.15 + .35, -43.2, 1.15, HEDGE, HEDGEM)
        F.block(s_ * 1.6 - .06, -59.8 + .9 * (s_ > 0), s_ * 1.6 + .06, -57.2, 2.8, IRON * 2, POST)          # the leaves stand open
    F.disc(0, -42.5, 1.75, STONE, PAVE, .17)
    F.tree(0, -42.5, 1.0, 1.55, 'yew', 3)
    # quad hedges and yews, the sphere
    for sx in (-1, 1):
        for sy in (-1, 1):
            for xa, ya, xb, yb in ((6.9, 2.75, 11.8, 3.4), (14.2, 2.75, 17.4, 3.4), (2.75, 6.9, 3.4, 10.6), (2.75, 13, 3.4, 15.4)):
                F.block(sx * xa, sy * ya, sx * xb, sy * yb, .82, HEDGE, HEDGEM)
            F.tree(sx * 17.6, sy * 15.8, 2.6, 1.8, 'yew', int(10 + sx * 3 + sy))
            F.tree(sx * 6.2, sy * 3.1, 2.0, 1.5, 'yew', int(20 + sx * 3 + sy)); F.tree(sx * 3.1, sy * 6.2, 2.0, 1.5, 'yew', int(30 + sx * 3 + sy))
    F.cyl(0, 0, .6, 0, 1.4, STONE, PARAPET); F.cyl(0, 0, .95, 1.4, 2.6, GILT, POST)
    # forecourt balustrades, the avenue's clipped hedges near the house, faculty car park hedges
    for y in (-16, 4.4):
        F.block(36, y - .25, 62, y + .25, 1.0, STONE * 1.05, WALLTOP)
    for y in (-12.3, .7):
        F.block(62, y - .5, 120, y + .5, 1.3, HEDGE, HEDGEM)
    F.block(43.4, -44.5, 70.5, -43.9, 1.2, HEDGE, HEDGEM); F.block(70, -44.5, 70.6, -18, 1.2, HEDGE, HEDGEM)
    # the Front Gates, 392 m down the avenue from the steps: stone piers, iron leaves open, the estate wall curving away
    gx = 428.0
    for s_ in (-1, 1):
        F.block(gx - 1.1, -5.8 + s_ * 5.6 - 1.1, gx + 1.1, -5.8 + s_ * 5.6 + 1.1, 3.5, STONE, WALLTOP)
        F.block(gx - .8, -5.8 + s_ * 5.6 - .8, gx + .8, -5.8 + s_ * 5.6 + .8, 4.3, IRON * 1.5, POST, emit=LAMP * (5 if night else 0))
        pts = [(gx, -5.8 + s_ * (6.7 + j * 1.6)) for j in range(1)] + [(gx - 18 * (1 - math.cos(a)), -5.8 + s_ * (6.7 + 22 * math.sin(a))) for a in np.linspace(0, 1.25, 12)]
        F.wall(pts, 1.5, .6)
        F.block(gx - 3.4 if s_ < 0 else gx + .2, -5.8 + s_ * 4.5 - .06, gx - .2 if s_ < 0 else gx + 3.4, -5.8 + s_ * 4.5 + .06, 2.6, IRON * 2, POST)
    print('  buildings', round(time.time() - t0, 1), 's'); t0 = time.time()

    drive(F, night)
    # ---- cars (Friday night: the Porsche's bay stands empty; it is on the grid) ----
    for x, y, h, c in ((-11.2, -35.2, 0, '#666b72'), (-11.1, -38.9, math.pi, '#14261c'), (11.3, -34.3, math.pi, '#6b6d70'), (11.2, -41.6, math.pi, '#121214'), (11.1, -45.4, 0, '#172036')):
        F.car(x, y, h, L(c))
    if not night:
        F.car(-11, -48.6, 0, L('#8f1d1b'))
    for k, c in enumerate(('#7a7f86', '#20262e', '#5a2a22', '#d7d6d0', '#2a3a52', '#3d3f41', '#8a8a80', '#1c1c1c')):
        if hsh(k, 3) < (.55 if night else .85):
            F.car(46.5 + k * 3 + 1.5, -41 if k % 2 else -21, math.pi / 2, L(c), 4.5, 1.8)
    # ---- trees ----
    trees(F)
    print('  trees', round(time.time() - t0, 1), 's'); t0 = time.time()
    # ---- lamps (one pattern: iron post 3.9 m, four-sided lantern) ----
    for x, y in ((-4.5, -4.5), (4.5, -4.5), (-4.5, 4.5), (4.5, 4.5), (-3.05, -11.8), (3.05, 11.8), (13, -3.05), (-13, 3.05)):
        F.lamp(x, y, 3.2, 1.0, 10)
    for x, y in ((0, -42.5), (-14.2, -33.2), (14.2, -38.2), (-14.2, -44.9), (-13.9, -52.6), (6.2, -55.6)):
        F.lamp(x, y, 3.2, 1.0, 12)
    for x in (-3.3, 3.3):
        F.lamp(x, -57.4, 4.1, 1.5, 14)
    for x in (-15.4, -4.4, 6.6, 15.4):
        F.lamp(x, 22.05, 2.9, .9, 7, glass=False)
    F.lamp(0, -24, 3.4, 1.0, 8, glass=False)             # the gatehouse passage
    F.lamp(-20.6, 0, 3.1, .9, 7, glass=False)            # North Hall's porch
    F.lamp(36.5, -1, 3.0, 1.1, 10, glass=False)          # the east door
    for x in (38, 60):
        for y in (-15, 3.4):
            F.lamp(x, y, 3.2, 1.0, 11)
    for x in range(78, 426, 32):
        for s_ in (-1, 1):
            F.lamp(x + (8 if s_ > 0 else 0), -5.8 + s_ * 6.2, 3.2, .9, 10)
    for x, y in ((50, -31), (64, -31)):
        F.lamp(x, y, 4.5, 1.0, 14)
    for x in (-34, -10, 20, 50):
        F.lamp(x, 47.5, 3.0, .55, 8, glass=False)
    F.lamp(-60, 1, 2.8, .7, 7, glass=False); F.lamp(-55, -40, 3.0, .5, 7, glass=False)
    for s_ in (-1, 1):
        F.lamp(gx, -5.8 + s_ * 5.6, 4.6, 1.3, 13, glass=False)
    print('  lamps', round(time.time() - t0, 1), 's')


def lane_frame():
    """Keep Up's road near the school: at(s, x) in campus coordinates, x to the right going down (west, at first)"""
    d = json.load(open(os.path.join(HERE, 'data', 'keepup.json')))
    pts = [p for p in d['pts'] if -10 <= p[0] <= 1200]
    S = np.array([p[0] for p in pts], float); RX = np.array([p[1] for p in pts]); RY = np.array([p[2] for p in pts])
    def at(s_, x=0.0):
        rx, ry = np.interp(s_, S, RX), np.interp(s_, S, RY)
        dx, dy = np.interp(s_ + 1, S, RX) - np.interp(s_ - 1, S, RX), np.interp(s_ + 1, S, RY) - np.interp(s_ - 1, S, RY)
        l = math.hypot(dx, dy) or 1; dx, dy = dx / l, dy / l
        rx, ry = rx + x * dy, ry - x * dx                  # road +x is the right hand going down
        return (-1 - rx, -65 - ry)
    def heading(s_):                                        # direction of travel, campus angle
        a, b = at(s_ - 1), at(s_ + 1); return math.atan2(b[1] - a[1], b[0] - a[0])
    return at, heading


GATE_S = 392            # Keep Up's Academy gates, metres from its start line (routes/keep-up/pass.js, A.gate)


def drive(F, night):
    """Outside the Lodge Gate, as Keep Up and Going Home draw it (routes/keep-up/pass.js buildPass): the lawned drive with its hedges and
    lanterns, two houses of the Academy and a chapel across the grass, the Academy gates at 392 m; Summit Gas is beyond, at 545 m"""
    at, hd = lane_frame()
    rnd = np.random.default_rng(17)
    for e in (-1, 1):
        for s_ in range(20, GATE_S - 12, 6):
            if s_ % 30 in (26, 2):
                continue
            p = at(s_ + 2.8, e * 8.7); F.rblock(p[0], p[1], hd(s_), 5.7, 1.1, 1.15, HEDGE, HEDGEM)
        for s_ in range(38 if e > 0 else 26, GATE_S - 8, 24):
            p = at(s_, e * 7.15); F.lamp(p[0], p[1], 3.5, 1.15, 13)
        for s_ in (2, 16):
            p = at(s_, e * 7.2); F.lamp(p[0], p[1], 3.2, .95, 12)
        for s_ in range(-4, 14, 2):
            p = at(s_ + 1, e * 11); F.rblock(p[0], p[1], hd(s_), 2.1, .45, .9, STONE * .8, WALLTOP)
        # the gate piers and the curved wing walls with railings
        p = at(GATE_S, e * 7.6); F.rblock(p[0], p[1], hd(GATE_S), 2.6, 2.6, 4.6, STONE, WALLTOP)
        F.lamp(p[0], p[1], 6.2, 1.6, 18, glass=False)
        F.cyl(p[0], p[1], .45, 0, 6.6, IRON if not night else LAMP * .4, POST, emit=LAMP * 6 if night else None)
        wing = [at(GATE_S - .045 * j * j, e * (8.7 + j * 2.6)) for j in range(10)]
        F.wall(wing, 1.6, .5)
        leaf = [at(GATE_S + 1.2 + j, e * (6.15 + j * .14)) for j in (0, 4.2)]
        F.wall(leaf, 3.2, .12, cap=False, alb=IRON * 2)
    # two houses of the Academy and the chapel on the drive (pass.js hallBlock and the chapel)
    BUILDINGS[60] = 'Drive house (west)'; BUILDINGS[61] = 'Drive house (east)'; BUILDINGS[62] = 'Drive chapel'
    for bid, s_, x, n in ((60, 140, 44, 11), (61, 235, -50, 8)):
        e = 1 if x > 0 else -1
        c = at(s_, x + e * 5.5)
        F.rbuilding(bid, c[0], c[1], hd(s_), n * 5.4, 11, 11.46, 15.5, battle=True, face=dict(kind='generic', floors=3, bay=5.4, phase=c[0], lit=.58))
        for i in range(1, n, 3):
            q = at(s_ + (i - n / 2) * 5.4, x + e * 5.5); F.block(q[0] - .5, q[1] - .5, q[0] + .5, q[1] + .5, 17.6, BRICK * .9, WALLTOP)
    c = at(318, 40 + 11); a = hd(318) + math.pi / 2
    F.rbuilding(62, c[0], c[1], a, 22, 10, 7.6, 14.6, battle=False, face=dict(kind='generic', floors=1, bay=2.2, phase=0, lit=1))
    t = at(318 - 7, 40 + 3); F.cyl(t[0], t[1], 2.0, 0, 13.6, STONE * .8, PARAPET, cap=SLATE, cap_h=10)
    # specimen trees on the lawns, the forest beyond
    for e in (-1, 1):
        for i in range(26):
            s_ = 26 + rnd.random() * (GATE_S - 30); x = e * (17 + rnd.random() * 45)
            p = at(s_, x)
            if any(math.hypot(p[0] - b[0], p[1] - b[1]) < r for b, r in ((at(140, 49.5), 34), (at(235, -55.5), 26), (at(318, 51), 18))):
                continue
            if rnd.random() < .55:
                h = 24 + rnd.random() * 17; F.tree(p[0], p[1], h, h * .085 + 1.4 + h * .04, 'redwood', int(rnd.integers(1 << 30)))
            else:
                h = 10 + rnd.random() * 8; F.tree(p[0], p[1], h, h * .2, 'redwood', int(rnd.integers(1 << 30)))


def keep_up_lane():
    """the race road out of the Lodge Gate, campus coordinates: road (x, y) is campus (-1 - x, -65 - y)"""
    d = json.load(open(os.path.join(HERE, 'data', 'keepup.json')))
    return [(-1 - p[1], -65 - p[2]) for p in d['pts'] if -8 <= p[0] <= 900]


def woods_mask(F):
    """where the redwoods stand: everywhere but the school's clearing, the lawns along the avenue and the lane's verges"""
    X, Y = F.xs[None, :], F.ys[:, None]
    edge = fbm(F.ny, F.nx, R * 14, 3, 21) * 14
    clear = (X > -96 + edge * .6) & (X < 82 - edge * .5) & (Y > -80 + edge * .5) & (Y < 58 - edge * .4)
    clear |= (np.abs(Y + 5.8) < 19 + edge * .4) & (X > 60)
    clear |= (X > 395) & (X < 460) & (np.abs(Y + 5.8) < 26)
    d = json.load(open(os.path.join(HERE, 'data', 'keepup.json')))
    lane = [(-1 - p[1], -65 - p[2], p[0]) for p in d['pts'] if -8 <= p[0] <= 900]
    for (ax, ay, sa), (bx, by, sb) in zip(lane, lane[1:]):
        half = 11 if sa < 16 else (78 + 10 * math.sin(sa * .05) if sa < GATE_S + 6 else 16)
        w = F.win(min(ax, bx) - half - 2, min(ay, by) - half - 2, max(ax, bx) + half + 2, max(ay, by) + half + 2)
        if not w:
            continue
        sl, Xs, Ys = w
        dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((Xs - ax) * dx + (Ys - ay) * dy) / l2, 0, 1)
        clear[sl] |= np.hypot(Xs - (ax + t * dx), Ys - (ay + t * dy)) < half + edge[sl] * .3
    F.clear = clear
    return ~clear


def trees(F):
    rnd = np.random.default_rng(5)
    # the woods: a jittered grid of redwoods, tallest in the middle of the wood
    sp = 6.6
    for gy in np.arange(F.Y0 - 4, F.Y1 + 4, sp):
        for gx in np.arange(F.X0 - 4, F.X1 + 4, sp):
            x, y = gx + rnd.uniform(-2.4, 2.4), gy + rnd.uniform(-2.4, 2.4)
            i, j = int((x - F.X0) * R), int((y - F.Y0) * R)
            if not (0 <= i < F.nx and 0 <= j < F.ny) or F.clear[j, i]:
                continue
            h = rnd.uniform(26, 42)
            if rnd.random() < .035:
                F.tree(x, y, rnd.uniform(11, 16), rnd.uniform(3.5, 5), 'maple', int(rnd.integers(1 << 30)))
                continue
            F.tree(x, y, h, h * rnd.uniform(.13, .17), 'redwood', int(rnd.integers(1 << 30)))
            if rnd.random() < .35:
                x2, y2 = x + rnd.uniform(-3, 3), y + rnd.uniform(-3, 3)
                F.tree(x2, y2, h * .55, h * .55 * .2, 'redwood', int(rnd.integers(1 << 30)))
    # the campus trees, after routes/keep-up/academy.js and courtyard/scene.js
    T = [(-11, 10.6, 23), (11.6, -9.8, 20), (11.2, 10.8, 15)]
    for i in range(0, 13, 2):
        T.append((-17.8 - rnd.random() * 2 - (i % 3) * 6, -30 - i * 2.9 + rnd.random() * 2, 27 + rnd.random() * 16))
        T.append((18 + rnd.random() * 2 + (i % 3) * 6, -30 - i * 2.9 + rnd.random() * 2, 15 + rnd.random() * 6 if i > 4 else 24 + rnd.random() * 12))
    T = [t for t in T if not (abs(t[1] + 42.1) < 1.8 and abs(t[0]) > 15)]                      # keep the side paths clear
    for i in range(0, 9, 2):
        T.append((-44 - (i % 2) * 6 - rnd.random() * 4, -24 + i * 9 + rnd.random() * 3, 30 + rnd.random() * 14))
    for i in range(3):                                                                        # redwoods round the forecourt
        T.append((41 + i * 8.5, 14 + (i % 2) * 3 + rnd.random() * 2, 30 + rnd.random() * 10))
        T.append((76 + i * 3, -24 - i * 7, 28 + rnd.random() * 10))
    for x, y, h in T:
        F.tree(x, y, h, h * .085 + 1.4 + h * .04, 'redwood', int(x * 100 + y))
    # maples along the avenue (gold in October), redwoods behind them
    for x in np.arange(70, 470, 15.5):
        for s_ in (-1, 1):
            xx = x + (7.7 if s_ > 0 else 0) + rnd.uniform(-1, 1)
            if 395 < xx < 440 and abs(xx - 428) < 8:
                continue
            h = rnd.uniform(12, 16)
            F.tree(xx, -5.8 + s_ * rnd.uniform(9.3, 10.6), h, rnd.uniform(4.2, 5.4), 'maple', int(xx * 10 + s_))
    # maples at the Lodge Gate, as Keep Up has them
    for x, y in ((-9, -66), (8.5, -66), (-9.5, -80), (9, -80)):
        F.tree(x, y, 13, 4.4, 'maple', int(x * 7 - y))


# ---------------------------------------------------------------- the camera and the light ----------------------------------------------------------------
def shadow_top(F, sun):
    """height of the shadow over each cell: a point (x, y, z) is lit if z is above it"""
    sx, sy, sz = sun
    hl = math.hypot(sx, sy); dx, dy = sx / hl, sy / hl; tanE = sz / hl
    Hs = np.full_like(F.H, -1e9)
    steps = int(ZTOP / tanE * R) + 2
    for k in range(1, steps):
        t = k / R
        di, dj = int(round(t * dx * R)), int(round(t * dy * R))
        drop = t * tanE
        # cell (j, i) looks at (j + dj, i + di)
        src = F.H[max(0, dj):F.ny + min(0, dj), max(0, di):F.nx + min(0, di)] - drop
        dst = Hs[max(0, -dj):F.ny + min(0, -dj), max(0, -di):F.nx + min(0, -di)]
        np.maximum(dst, src, out=dst)
    return Hs


def view(F):
    """march every pixel's ray down through the field: which cell it meets, at what height, roof or wall"""
    wmax = F.Y1 * CA + 22 * SA
    wmin = F.Y0 * CA
    nv = int((wmax - wmin) * R)
    ws = wmax - (np.arange(nv) + .5) / R
    dz = CA / (SA * R) * .9
    zhit = np.full((nv, F.nx), -1.0, np.float32)
    jhit = np.zeros((nv, F.nx), np.int32)
    z = ZTOP
    cols = np.arange(F.nx)
    while z > -dz:
        zz = max(z, 0.0)
        y = (ws - zz * SA) / CA
        j = np.floor((y - F.Y0) * R).astype(np.int64)
        ok = (j >= 0) & (j < F.ny)
        jc = np.clip(j, 0, F.ny - 1)
        Hrow = F.H[jc]                                      # (nv, nx)
        hit = (Hrow >= zz) & ok[:, None] & (zhit < 0)
        zhit[hit] = zz
        jhit[hit] = np.broadcast_to(jc[:, None], hit.shape)[hit]
        z -= dz
    miss = zhit < 0
    jhit[miss] = 0; zhit[miss] = 0
    top = (F.H[jhit, cols[None, :]] - zhit) < dz * 1.6
    return dict(nv=nv, wmax=wmax, zhit=zhit, jhit=jhit, top=top, miss=miss)


def wall_colour(F, V, sel, night):
    """the south faces: brick, stone courses, windows (dark glass by day, some lit at night), the cloister, the rose window, the clock"""
    n = sel.sum()
    col = np.zeros((n, 3), np.float32); emit = np.zeros((n, 3), np.float32)
    jj = V['jhit'][sel]; ii = np.nonzero(sel)[1]
    x = F.xs[ii]; z = V['zhit'][sel]
    bid = F.B[jj, ii]
    mat = F.M[jj, ii]
    top = F.A[jj, ii]
    # not a building: the side of a hedge, a tree, a wall, a car
    col[:] = top * .8
    brick_n = (np.sin(z * 2 * math.pi / .155 * 2) > .7) * .06
    bw = (bid == -2)
    col[bw] = BRICK * (.85 + brick_n[bw, None])
    for f in F.faces:
        m = bid == f['bid']
        if not m.any():
            continue
        xs, zs = x[m], z[m]
        c = np.broadcast_to(BRICK, (m.sum(), 3)).copy()
        rb = np.modf(np.sin(np.floor(xs * 4.4 + np.floor(zs * 12.9) * .5) * 12.9898 + np.floor(zs * 12.9) * 78.233) * 43758.5453)[0]
        c *= ((.9 + .12 * (np.sin(zs * 40.5) > .85)) * (.9 + .2 * np.abs(rb)))[:, None]
        e = np.zeros_like(c)
        k = f['kind']
        for zs_ in f.get('strings', []):
            c[np.abs(zs - zs_ - .08) < .1] = STONE
        c[zs < .5] = STONE * .8
        if k in ('gothic', 'sash', 'cloister', 'gate', 'lantern') and f['cols']:
            w, h = f['w'], f['h']
            for ri, z0 in enumerate(f['rows']):
                for ci, xc in enumerate(f['cols']):
                    inw = (np.abs(xs - xc) < w / 2) & (zs > z0) & (zs < z0 + h)
                    frame = (np.abs(xs - xc) < w / 2 + .14) & (zs > z0 - .16) & (zs < z0 + h + .14) & ~inw
                    if k == 'sash':
                        sh = (np.abs(np.abs(xs - xc) - (w / 2 + .4)) < .24) & (zs > z0) & (zs < z0 + h)
                        c[sh] = SHUTTER
                    c[frame] = SASH if k == 'sash' else STONE
                    lit = hsh(f['bid'], ri, ci, 3) < f['lit']
                    g = GLASS_DAY * (1.0 + .5 * (zs - z0) / h)[:, None]
                    if night:
                        g = np.where(lit, 1, 0) * WINDOW_LIT * 1.0 + GLASS_DAY * .25
                        if lit:
                            e[inw] = WINDOW_LIT * (2.6 + 1.2 * hsh(f['bid'], ri, ci))
                    c[inw] = g[inw] if np.ndim(g) == 2 else g
                    bars = inw & ((np.abs(xs - xc) < .04) | (np.abs(zs - (z0 + h * (.5 if k == 'sash' else .36))) < .04))
                    c[bars] = SASH if k == 'sash' else STONE
                    e[bars] *= .2
        if k == 'cloister':
            for xc in [-22 + 4.4 * (i + .5) for i in range(10)]:
                op = (np.abs(xs - xc) < 1.65) & (zs < 1.95 + np.sqrt(np.clip(1.65 ** 2 - (xs - xc) ** 2, 0, None)) * 1.3)
                c[op] = L('#1b1714') * (1 if not night else .6)
                if night:
                    e[op] = WINDOW_LIT * .55 * np.clip(1 - zs[op, None] / 4, 0, 1)
            c[(zs > 4.6) & (zs < 4.85)] = STONE
        if k == 'chapel' and 'rose' in f:
            rx, rz, rr = f['rose']
            d = np.hypot(xs - rx, zs - rz)
            ring = (d < rr + .25) & (d > rr)
            c[ring] = STONE
            glass = d <= rr
            spoke = glass & ((np.abs(np.sin(np.arctan2(zs - rz, xs - rx) * 6)) < .2) | (np.abs(d - rr * .45) < .08))
            c[glass] = L('#283048') if not night else L('#c0763a')
            if night:
                e[glass] = L('#ff9b4a') * 2.2
            c[spoke] = STONE; e[spoke] = 0
            for xd in (11.0,):
                door = (np.abs(xs - xd) < .8) & (zs < 2.6)
            c[(np.abs(xs - 15.4) < 1.3) & (zs < 3.4)] = OAK
        if k == 'gate' and 'arch' in f:
            ax_, aw, spring, top_ = f['arch']
            op = (np.abs(xs - ax_) < aw / 2) & (zs < spring + (top_ - spring) * np.sqrt(np.clip(1 - ((xs - ax_) / (aw / 2)) ** 2, 0, 1)))
            c[op] = L('#16120f')
            if night:
                e[op] = WINDOW_LIT * .9 * np.clip(1.2 - zs[op, None] / 5, 0, 1)
        if k == 'clock':
            cx_, cz = f['dial']
            d = np.hypot(xs - cx_, zs - cz)
            c[(zs > 13.05)] = BRICK * .95
            q = (np.abs(xs - 20.4) < .45) | (np.abs(xs - 26.7) < .45)
            c[q & (np.mod(zs, .92) < .46)] = STONE
            c[d < 2.25] = GILT * 1.3
            face = d < 1.96
            c[face] = L('#efe6cf') if not night else L('#f4d9a0')
            if night:
                e[face] = L('#ffd89a') * 3.2
            ang = np.arctan2(xs - cx_, zs - cz)                  # clockwise from twelve
            for a, ln, wd in ((-math.pi / 6, 1.05, .09), (0, 1.6, .06)):      # 11:00
                along = (xs - cx_) * math.sin(a) + (zs - cz) * math.cos(a)
                across = (xs - cx_) * math.cos(a) - (zs - cz) * math.sin(a)
                hand = face & (along > -.15) & (along < ln) & (np.abs(across) < wd)
                c[hand] = L('#1a1a1c'); e[hand] = 0
            ticks = face & (d > 1.55) & (np.abs(np.sin(ang * 6)) < .09)
            c[ticks] = L('#1a1a1c'); e[ticks] = 0
            c[(zs > 18.0) & (zs < 18.4)] = STONE
        if k == 'tower':
            c[zs > 12.6] = STONE
            dr = (np.abs(xs - 21.2) < .6) & (zs < 3.2)
            c[dr] = OAK
        if k == 'lantern' and night:
            pass
        if k == 'generic':
            for j in range(f['floors']):
                z0 = .95 + j * 3.82
                inw = (np.abs(np.mod(xs - f['phase'], f['bay']) - f['bay'] / 2) < .8) & (zs > z0) & (zs < z0 + 2.05)
                c[inw] = GLASS_DAY * 1.2
                if night:
                    litm = inw & (np.mod(np.floor((xs - f['phase']) / f['bay']) * 7 + j * 3, 5) < 3)
                    c[litm] = WINDOW_LIT; e[litm] = WINDOW_LIT * 2.6
            c[(np.abs(zs - 3.8) < .08) | (np.abs(zs - 7.6) < .08)] = STONE
        if k == 'ribbon':
            band = (zs > f['rows'][0]) & (zs < f['rows'][0] + f['h'])
            c[band] = GLASS_DAY * 1.2
            c[band & (np.mod(xs, 1.6) < .12)] = L('#c9c6bd')
            c[zs < f['base']] = L('#4a2a24')
            c[(zs > 7.6)] = L('#c9c6bd')
        if 'door' in f:
            c[(np.abs(xs - f['door']) < .5) & (zs < 2.1)] = OAK
        col[m] = c; emit[m] = e
    return col, emit


def shade(F, V, sun, night, Hs):
    jj, zh, top = V['jhit'], V['zhit'], V['top']
    cols = np.arange(F.nx)[None, :]
    alb = F.A[jj, cols]
    N = F.N[jj, cols]
    emit = F.E[jj, cols]
    mat = F.M[jj, cols]
    wall = ~top
    # the walls seen: south faces
    wc, we = wall_colour(F, V, wall, night)
    alb[wall] = wc; emit[wall] = np.maximum(emit[wall], we)
    N[wall & (mat != TREE)] = (0, -1, 0)
    # light
    s = np.asarray(sun, np.float32); s = s / np.linalg.norm(s)
    lam = np.clip((N * s).sum(-1), 0, 1)
    lit = (zh >= Hs[jj, cols] - .12).astype(np.float32)
    lit = blur(lit, 1.2)
    # sky light: open sky above, less at the foot of walls and under the trees
    Hb = blur(F.H, R * 2.5); Hb2 = blur(F.H, R * 8)
    occ = np.clip(1 - (np.maximum(0, Hb - F.H) * .055 + np.maximum(0, Hb2 - F.H) * .02), .35, 1)
    ao = occ[jj, cols]
    ao = np.where(wall, np.clip(.55 + zh / 9, .55, 1) * (.9 if not night else 1), ao)
    ao = np.where(mat == TREE, np.clip(.45 + .55 * (zh / np.maximum(F.H[jj, cols], 1)), .3, 1), ao)
    up = np.clip(N[..., 2] * .5 + .5, 0, 1)
    if not night:
        sunC = np.array([1.0, .93, .80], np.float32) * 2.7
        sky = np.array([.50, .60, .78], np.float32) * .85
        light = sunC * (lam * lit)[..., None] + sky * (ao * (.55 + .45 * up))[..., None]
        col = alb * light
    else:
        moonC = np.array([.36, .48, .88], np.float32) * .25
        sky = np.array([.045, .06, .10], np.float32)
        light = moonC * (lam * lit)[..., None] + sky * (ao * (.5 + .5 * up))[..., None]
        # lamps: warm pools on whatever faces them
        wmax = V['wmax']
        xw = F.xs[cols[0]][None, :].repeat(V['nv'], 0)
        yw = F.ys[jj]
        for (lx, ly, lz, li, lr) in F.lamps:
            u0 = int((lx - lr * 1.6 - F.X0) * R); u1 = int((lx + lr * 1.6 - F.X0) * R)
            v0 = int((wmax - ((ly + lr * 1.6) * CA + (lz + 6) * SA)) * R); v1 = int((wmax - ((ly - lr * 1.6) * CA)) * R)
            u0, u1, v0, v1 = max(0, u0), min(F.nx, u1), max(0, v0), min(V['nv'], v1)
            if u1 <= u0 or v1 <= v0:
                continue
            sl = (slice(v0, v1), slice(u0, u1))
            dx, dy, dzz = lx - xw[sl], ly - yw[sl], lz - zh[sl]
            d = np.sqrt(dx * dx + dy * dy + dzz * dzz) + .3
            nd = (N[sl][..., 0] * dx + N[sl][..., 1] * dy + N[sl][..., 2] * dzz) / d
            k = li * 6.0 / (1 + (d / (lr * .38)) ** 2) ** 1.6 * np.clip(nd * .8 + .2, 0, 1)
            light[sl] += LAMP * k[..., None]
        col = alb * light
    col += emit
    # haze over the low ground: none needed by day; at night a little blue in the woods
    if night:
        col = col * .9 + np.array([.004, .006, .012], np.float32)
    return col


def tonemap(col, night):
    ex = 1.0 if not night else 2.2
    c = col * ex
    c = c / (1 + c * .18)                                   # soft shoulder
    c = np.clip(c, 0, 1)
    c = np.where(c <= .0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - .055)
    return np.clip(c * 255 + .5, 0, 255).astype(np.uint8)


def bloom(col, night):
    if not night:
        return col
    hi = np.maximum(col - .9, 0)
    b = np.zeros_like(col)
    for r, k in ((R * .35, .5), (R * 1.4, .35), (R * 4, .25)):
        b += np.stack([blur(hi[..., c], r) for c in range(3)], -1) * k
    return col + b


def render(region, night, name, ppm=PPM):
    global R
    R = ppm * SS
    t0 = time.time()
    F = Field(*region)
    campus(F, night)
    sun = (.27, -.74, .616) if not night else (math.cos(-.678) * math.cos(.74), math.sin(-.678) * math.cos(.74), math.sin(.74))
    Hs = shadow_top(F, sun)
    print('  shadows', round(time.time() - t0, 1), 's')
    V = view(F)
    print('  view', round(time.time() - t0, 1), 's')
    col = shade(F, V, sun, night, Hs)
    col = bloom(col, night)
    img = Image.fromarray(tonemap(col, night))
    img = img.resize((img.width // SS, img.height // SS), Image.LANCZOS)
    R = PPM * SS
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, name + '.png'))
    print(name, img.size, round(time.time() - t0, 1), 's')
    return F, V


def project(region, x, y, z=0.0, ppm=PPM):
    """campus (x, y, z) to poster pixels on a plate rendered over `region`"""
    X0, X1, Y0, Y1 = region
    wmax = Y1 * CA + 22 * SA
    return ((x - X0) * ppm, (wmax - (y * CA + z * SA)) * ppm)


PLATE = (-112, 168, -124, 70)          # the campus: x west to east, y south to north, metres
GATES = (392, 470, -44, 30)            # the Front Gates at the end of the avenue
LANE = (-140, 95, -478, -112)         # the drive outside the Lodge Gate, to the Academy gates
LANE_PPM = PPM / 2

# what the posters label, campus (x, y, z)
ANCHORS = {
    'North Hall': (-28.2, 0, 17.1), 'Whitcombe House': (-68.5, 1, 11), 'Main': (30.5, 22, 15.2), 'Clock tower': (23.55, 0, 27.5),
    'The quad': (-9, -8, 0), 'Chapel': (15.4, 33, 19.8), 'Dining Hall': (-8, 27, 16), 'Studies': (-28.2, 27, 12),
    'Kitchens': (-12, 40.5, 7.4), 'Kitchen yard': (-47, 45, 0), 'Service lane': (40, 47.5, 0), 'Gatehouse': (0, -24, 12.6),
    "Masters' wing": (-13, -24, 12.4), 'Carrow House': (13, -24, 12.4), 'Student car park': (0, -36, 0), 'Lodge': (12, -54, 5.9),
    'Lodge Gate': (0, -57.2, 4.5), 'Athletic Building': (-55, -53, 9.6), 'Forecourt': (49, -5.8, 0), 'Faculty parking': (57, -31, 0),
    'Avenue': (110, -5.8, 0), 'Library': (28, -12, 15.2), 'Porsche': (-11, -48.6, 1.4), 'Keep Up start': (-1, -65, 0),
    'Lodge lane': (-1, -110, 0), 'East door': (35.5, 0, 0), 'Arch': (-10, 47.5, 6.4), 'West lawn': (-48, -8, 0), 'Regents start': (75, -5.8, 0),
    'Front Gates': (428, -5.8, 4.3), 'Bay road': (455, -5.8, 0),
}


if __name__ == '__main__':
    only = sys.argv[1:] or ['day', 'night']
    for t in [t for t in only if t in ('day', 'night')]:
        render(PLATE, t == 'night', 'plate-' + t)
        render(GATES, t == 'night', 'gates-' + t)
        render(LANE, t == 'night', 'lane-' + t, LANE_PPM)
    anchors = {k: project(PLATE, *v) for k, v in ANCHORS.items()}
    anchors['_gates'] = {k: project(GATES, *v) for k, v in ANCHORS.items() if v[0] > 390}
    at, hd = lane_frame()
    L = {'Drive house W': (*at(140, 49.5), 15.5), 'Drive house E': (*at(235, -55.5), 15.5), 'Drive chapel': (*at(318, 51), 14.6),
         'Academy gates': (*at(GATE_S), 4.6), 'Lodge Gate': (0, -57.2, 4.5), 'Drive mid': (*at(200), 0), 'Lane end': (*at(470), 0)}
    anchors['_lane'] = {k: project(LANE, *v, ppm=LANE_PPM) for k, v in L.items()}
    json.dump(dict(anchors=anchors, plate=PLATE, gates=GATES, ppm=PPM, tilt=math.degrees(TILT),
                   lane=[project(PLATE, x, y) for x, y in keep_up_lane()]), open(os.path.join(OUT, 'anchors.json'), 'w'), indent=1)
