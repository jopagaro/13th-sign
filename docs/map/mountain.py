#!/usr/bin/env python3
"""The inset 'Down the mountain': both roads from the school's gates to the bay, by day and by night.

The roads are the races' own, traced from their code (trace.cjs -> data/*.json) and set down at their gates in campus coordinates:
Keep Up from the Lodge Gate, the Regents from the Front Gates (its road turned to leave eastward). The land and the water are drawn
to fit them: the bridge on Keep Up's road crosses the strait into the city, the Regents' road reaches the shore at Ellery Cove.

    python3 docs/map/mountain.py          # writes out/mountain-day.png, out/mountain-night.png and out/mountain.json
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw
from render import blur, fbm, noise, lin, hexc, HERE, OUT

X0, X1, Y0, Y1 = -3100, 4300, -7100, 1700
S = .082                      # pixels per metre
W, H = int((X1 - X0) * S), int((Y1 - Y0) * S)
FRONT = (428.0, -5.8)         # the Front Gates


def roads():
    k = json.load(open(os.path.join(HERE, 'data', 'keepup.json')))
    r = json.load(open(os.path.join(HERE, 'data', 'regents.json')))
    ku = [(-1 - p[1], -65 - p[2]) for p in k['pts'] if p[0] >= -8]
    g = r['a']['gate']; pg = min(r['pts'], key=lambda q: abs(q[0] - g))
    rg = [(FRONT[0] + (p[2] - pg[2]), FRONT[1] - (p[1] - pg[1])) for p in r['pts'] if p[0] >= g]
    at = lambda pts, a, s: min(pts, key=lambda q: abs(q[0] - s))
    kA = {n: (-1 - p[1], -65 - p[2]) for n in k['a'] for p in [min(k['pts'], key=lambda q: abs(q[0] - k['a'][n]))]}
    rA = {n: (FRONT[0] + (p[2] - pg[2]), FRONT[1] - (p[1] - pg[1])) for n in r['a'] for p in [min(r['pts'], key=lambda q: abs(q[0] - r['a'][n]))]}
    return ku, rg, kA, rA


def px(p):
    return ((p[0] - X0) * S, (Y1 - p[1]) * S)


# the bay: its shore runs from the strait under Keep Up's bridge round to Ellery Cove; the city on the far side of the strait
WATER = [(-3300, -3560), (-1500, -3530), (-560, -3600), (200, -3380), (1100, -2780), (1800, -2000), (2350, -1100), (2560, -300), (2660, 420),
         (2900, 600), (3400, 770), (3900, 950), (4400, 1100), (4400, -7300), (2600, -7300), (1500, -6000), (300, -5250), (-560, -4990),
         (-1400, -5060), (-2400, -5150), (-3300, -5100)]


def make(night):
    ku, rg, kA, rA = roads()
    land = Image.new('L', (W, H), 255); d = ImageDraw.Draw(land)
    d.polygon([px(p) for p in WATER], fill=0)
    land = np.asarray(land, np.float32) / 255
    # a ragged shore: coves and points
    land = (blur(land, 12) + (fbm(H, W, 22, 4, 8) - .5) * 1.3 > .5).astype(np.float32)
    road_m = Image.new('L', (W, H), 0); ImageDraw.Draw(road_m).line([px(p) for p in ku if not (kA['br0'][1] > p[1] > kA['br1'][1])], fill=255, width=9)
    ImageDraw.Draw(road_m).line([px(p) for p in rg], fill=255, width=9)
    land = np.maximum(land, (np.asarray(road_m) > 0).astype(np.float32))            # the roads stay on land
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    X = X0 + xx / S; Y = Y1 - yy / S
    # the mountain: highest round the school, a ridge running north-west, the coast low; the city's side low and rolling
    dome = 300 * np.exp(-((X - 300) ** 2 + (Y + 300) ** 2) / (2 * 2300 ** 2)) + 160 * np.exp(-((X + 1600) ** 2 + (Y - 600) ** 2) / (2 * 1600 ** 2))
    south = Y < -4900
    dome = np.where(south, 40 + 30 * fbm(H, W, 40, 3, 4), dome)
    rough = fbm(H, W, 26, 5, 3)
    coast = np.clip(blur(land, 9), 0, 1)
    e = (dome * (.75 + .5 * rough) + 25) * np.clip(coast * 1.6 - .2, 0, 1) ** 1.2
    e = np.where(land > .5, e, -30 * (1 - blur(land, 14)))
    # light from the north-west, as maps are lit
    gy, gx = np.gradient(e)
    nx_, ny_ = -gx * S * 2.2, gy * S * 2.2
    n = np.stack([nx_, ny_, np.ones_like(e)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    sun = np.array([-.6, .55, .58]); sun /= np.linalg.norm(sun)
    hs = np.clip((n * sun).sum(-1), 0, 1)
    if not night:
        lo, hi = lin(hexc('#5f7a45')), lin(hexc('#8e8a63'))
        t = np.clip(e / 380, 0, 1)[..., None]
        col = lo * (1 - t) + hi * t
        trees = (noise(H, W, 1.6, 9) * .6 + fbm(H, W, 18, 3, 10) * .6)
        woods = np.clip((trees - .45) * 3, 0, 1) * np.clip((e - 30) / 60, 0, 1)
        col = col * (1 - woods[..., None]) + lin(hexc('#2f4a2c')) * (.7 + .5 * noise(H, W, 1.2, 11))[..., None] * woods[..., None]
        col = col * (.35 + 1.05 * hs[..., None])
        sea_s, sea_d = lin(hexc('#8fb6c4')), lin(hexc('#3f6f88'))
    else:
        lo, hi = lin(hexc('#1b2a24')), lin(hexc('#2b3136'))
        t = np.clip(e / 380, 0, 1)[..., None]
        col = (lo * (1 - t) + hi * t) * (.65 + .55 * noise(H, W, 1.6, 9)[..., None])
        col = col * (.25 + .9 * hs[..., None])
        sea_s, sea_d = lin(hexc('#1c3346')), lin(hexc('#0a1624'))
    depth = np.clip(1 - blur(land, 10) * 1.6, 0, 1)[..., None]
    sea = sea_s * (1 - depth) + sea_d * depth
    sea = sea * (.92 + .1 * noise(H, W, 6, 2)[..., None])
    col = np.where((land > .5)[..., None], col, sea)
    shore = (np.abs(blur(land, 1) - .5) < .35) & (land > .5)
    col[shore] = col[shore] * .6 + (lin(hexc('#d9cfb0')) if not night else lin(hexc('#3c3a33'))) * .4
    # the city and the village: streets of lit blocks by night
    rnd = np.random.default_rng(4)
    img = None
    out = np.clip(col, 0, 1)
    out = np.where(out <= .0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - .055)
    img = Image.fromarray((out * 255).astype(np.uint8))
    dr = ImageDraw.Draw(img, 'RGBA')
    def blocks(cx, cy, rx, ry, n, size, seed, ang=0):
        r_ = np.random.default_rng(seed)
        for _ in range(n):
            u, v = r_.normal(0, rx), r_.normal(0, ry)
            x, y = cx + u * math.cos(ang) - v * math.sin(ang), cy + u * math.sin(ang) + v * math.cos(ang)
            if land[min(H - 1, max(0, int((Y1 - y) * S))), min(W - 1, max(0, int((x - X0) * S)))] < .5:
                continue
            p = px((x, y)); s_ = size * (.6 + .8 * r_.random())
            c = (226, 214, 190, 230) if not night else ((255, 196, 122, 255) if r_.random() < .55 else (70, 70, 80, 200))
            dr.rectangle([p[0] - s_, p[1] - s_, p[0] + s_, p[1] + s_], fill=c)
    blocks(-1700, -5900, 700, 420, 520, 1.6, 1, -.55)          # Port Aurelia
    blocks(3250, 830, 230, 90, 60, 1.3, 2, .3)                 # Ellery Cove
    # the roads: a dark casing, then the colour of the race
    def road(pts, colr, w):
        P = [px(p) for p in pts]
        dr.line(P, fill=(20, 18, 16, 200) if not night else (0, 0, 0, 220), width=w + 3, joint='curve')
        dr.line(P, fill=colr, width=w, joint='curve')
    road(ku, (232, 170, 60, 255), 4)
    road(rg, (196, 52, 44, 255), 4)
    br = [p for p in ku]
    a, b = kA['br0'], kA['br1']
    dr.line([px(a), px(b)], fill=(245, 240, 225, 255) if not night else (255, 214, 150, 255), width=3)
    img.save(os.path.join(OUT, 'mountain-%s.png' % ('night' if night else 'day')))
    return dict(size=[W, H], school=px((10, -10)), lodge=px((0, -57)), front=px(FRONT), bridge=[px(a), px(b)], city=px(kA['city']), altair=px(kA['altair']),
                village=px(rA['village']), fin=px(rA['fin']), coast=px(rA['coast']), bay=px((1800, -4300)), strait=px((-1900, -4350)),
                ku_mid=px(kA['look']), rg_mid=px(rA['wood']), scale_m=1000, scale_px=1000 * S)


if __name__ == '__main__':
    info = {}
    for night in (False, True):
        info = make(night)
    json.dump(info, open(os.path.join(OUT, 'mountain.json'), 'w'), indent=1)
    print('mountain', W, H)
