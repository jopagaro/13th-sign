"""Museum art for the hall (plain Python 3 with numpy and Pillow).

  python3 a1_hallart.py ../../art ../pack ../hall/media/art

Turns the public-domain pictures and object photographs of ../../art into solid pieces in the same format as the furniture pack,
so the hall places them with the same props.put():
  pic_<id>    a framed picture: carved gilt (the pack's frame_gilt, cut into corners and repeated lengths, never stretched), walnut or
              ebonised moulding with a gilt slip, and an engraved plate under the portraits
  obj_<id>    clocks, cups, globes and busts: real solids (turned, swept or carved in the round) coloured from the museum's photograph
Also writes the two carpets into the atlas (index.maps) and the damask as a tile of its own.

art13.bin    16-byte vertices as in p2_pack.py; a layer >= 0 is an art layer, a layer < 0 is furniture-pack layer -1-l
art13.json   index (props, maps); art13_<n>.webp colour, art13_<n>x.webp gloss / metal / glow; damask.webp
"""
import site, sys
sys.path.append(site.getusersitepackages())
import json, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ART, PACK, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
A = 2048
src = json.load(open(os.path.join(ART, 'art.json')))
rng = np.random.default_rng(13)

# ------------------------------------------------------------------ images and the atlas
IM = {}          # name -> (PIL RGB image, gloss, metal)


def put(name, im, gloss, metal=0.0):
    IM[name] = (im.convert('RGB'), gloss, metal)


def noise(h, w, cy, cx, octaves=4):
    """smooth noise, stretched: cy, cx = cells down and across"""
    out = np.zeros((h, w), 'f4'); amp = .5
    for o in range(octaves):
        g = rng.random((max(2, int(cy * 2 ** o)) + 1, max(2, int(cx * 2 ** o)) + 1)).astype('f4')
        out += amp * np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC)); amp *= .5
    return out / .94


def wood(name, dark, light, gloss, w=512, h=96, cells=(9, 2)):
    n = noise(h, w, cells[0], cells[1], 4); f = noise(h, w, 40, 3, 2)
    t = np.clip((n - .5) * 1.7 + .5, 0, 1) * .75 + f * .25
    c = np.array(dark)[None, None] * (1 - t[..., None]) + np.array(light)[None, None] * t[..., None]
    put(name, Image.fromarray(np.clip(c, 0, 255).astype('u1')), gloss)


wood('walnut', (38, 19, 10), (104, 60, 33), .5)
wood('mahog', (52, 20, 11), (128, 58, 30), .55)
wood('ebony', (13, 11, 10), (34, 29, 27), .6)
wood('gold', (120, 80, 28), (205, 158, 76), .62); IM['gold'] = (*IM['gold'][:2], .6)
wood('brass', (128, 94, 40), (196, 156, 84), .7); IM['brass'] = (*IM['brass'][:2], .7)
wood('marble', (188, 181, 168), (226, 220, 208), .45, cells=(3, 4))


def ringmap():
    """the paper horizon ring of a globe: u = around, v = from the inner to the outer edge"""
    w, h = 1024, 48; n = noise(h, w, 2, 30)
    im = Image.fromarray(np.clip(np.array([196, 170, 118])[None, None] * (.75 + .4 * n[..., None]), 0, 255).astype('u1')); d = ImageDraw.Draw(im)
    for y in (3, 12, 14, 30, 41):
        d.line((0, y, w, y), fill=(92, 62, 34), width=1)
    for k in range(360):
        x = k * w / 360; d.line((x, 4, x, 11 if k % 5 else 8), fill=(96, 66, 38))
    for k in range(12):
        x = k * w / 12; d.line((x, 14, x, 41), fill=(150, 60, 40), width=2)
        d.text((x + 30, 16), ('ARIES TAVRVS GEMINI CANCER LEO VIRGO LIBRA SCORPIVS SAGITTARIVS CAPRICORNVS AQVARIVS PISCES').split()[k], fill=(70, 44, 26), font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf', 11))
    d.rectangle((0, 44, w, h), fill=(58, 26, 14))
    put('ring', im, .4)


ringmap()
pics = {p['id']: p for p in src['pictures']}
objs = {p['id']: p for p in src['cutouts']}
sheets = {}


def sheet(n):
    if n not in sheets:
        sheets[n] = Image.open(os.path.join(ART, n)).convert('RGB')
    return sheets[n]


USE = ['A-01', 'A-07', 'A-03', 'A-05', 'A-02', 'A-06', 'A-08', 'A-15', 'A-16', 'B-01', 'B-02', 'B-06', 'B-10', 'C-01', 'E-01', 'B-18', 'E-02',
       'D-01', 'D-30', 'D-11', 'D-04', 'D-05', 'D-07', 'D-08', 'D-09', 'D-10', 'D-20', 'D-21', 'B-21', 'B-22', 'D-14', 'D-15', 'C-14', 'C-11', 'C-04', 'C-06', 'C-07', 'C-08',
       'D-19', 'D-25']      # North Hall's lobby (dorm/media/art only; fix-school-2)
for i in USE:
    p = pics[i]; x, y, w, h = p['rect']
    im = sheet(p['sheet']).crop((x + 1, y + 1, x + w - 1, y + h - 1))
    s = p['size_m']; f = min(1, 640 * s[0] / im.width)           # 640 pixels to the metre is past what a 1080p view shows at arm's length
    if f < .97:
        im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    put(i, im, .34 if p['kind'] == 'painting' else .42)


def bleed(im, rounds=40):
    """push the object's edge colours out into the empty surround, so the outline never shows the photograph's background"""
    a = np.asarray(im.convert('RGBA')).astype('f4'); v = np.asarray(im.split()[-1].filter(ImageFilter.MinFilter(5))) > 200; c = a[..., :3].copy()
    for _ in range(rounds):
        acc = np.zeros_like(c); n = np.zeros(v.shape, 'f4')
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            sv = np.roll(v, (dy, dx), (0, 1)); acc += np.roll(c, (dy, dx), (0, 1)) * sv[..., None]; n += sv
        new = ~v & (n > 0)
        if not new.any():
            break
        c[new] = acc[new] / n[new][:, None]; v |= new
    c[~v] = c[v].mean(0)
    return Image.fromarray(c.astype('u1'))


MASK = {}
OG = {'G-03': (.5, 0), 'G-04': (.5, 0), 'G-07': (.35, 0), 'G-08': (.4, 0), 'G-11': (.75, .7), 'G-12': (.75, .7), 'G-13': (.75, .7), 'F-01': (.4, 0), 'F-03': (.35, 0), 'F-05': (.42, 0), 'F-06': (.55, .2), 'F-08': (.35, 0)}
for i, o in objs.items():
    im = Image.open(os.path.join(ART, o['file'])).convert('RGBA'); MASK[i] = np.asarray(im.split()[-1]) > 128
    b = bleed(im)
    if i == 'G-07':        # the museum's only photograph is black and white: tint it as old paper
        g = np.clip((np.asarray(b).astype('f4')[..., :1] / 255 - .30) / .52, 0, 1); c = np.array([.30, .15, .06]) * (1 - g) + np.array([.80, .58, .32]) * g; b = Image.fromarray(np.clip(c * 255 * (.15 + .9 * g), 0, 255).astype('u1'))
    put(i, b, *OG[i])

# carpets: the photographs squared up to the woven edge
k = Image.open(os.path.join(ART, 'textures/carpet_kashan_H-03.jpg')).convert('RGB')
put('kashan', k.transform((912, 1340), Image.QUAD, (31, 3, 11, 1357, 957, 1357, 943, 3), Image.BICUBIC), .03)
k = Image.open(os.path.join(ART, 'textures/carpet_runner_H-01.jpg')).convert('RGB')
put('runner', k.resize((492, 1916), Image.LANCZOS), .03)
# damask: even out the photograph's shading, drop the folded rows at top and bottom (the shader mirrors the tile)
k = np.asarray(Image.open(os.path.join(ART, 'textures/damask_green_H-07.jpg')).convert('RGB')).astype('f4')[34:990]
big = Image.fromarray(k.astype('u1')).filter(ImageFilter.GaussianBlur(70)); k = k / np.maximum(np.asarray(big).astype('f4'), 1) * np.array([38, 88, 70])
Image.fromarray(np.clip(k, 0, 255).astype('u1')).resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'damask.webp'), quality=78, method=6)


def plate(name, l1, l2):
    """a small engraved brass plate"""
    w, h = 300, 78; n = noise(h, w, 3, 2); c = np.array([176, 140, 74])[None, None] * (.72 + .45 * n[..., None]) * np.linspace(1.12, .86, h)[:, None, None]
    im = Image.fromarray(np.clip(c, 0, 255).astype('u1')); d = ImageDraw.Draw(im); d.rectangle((4, 4, w - 5, h - 5), outline=(96, 68, 28))
    for t, y, s in ((l1, 27, 23), (l2, 54, 15)):
        f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf', s)
        d.text((w / 2 + .8, y + .8), t, font=f, fill=(226, 196, 130), anchor='mm'); d.text((w / 2, y), t, font=f, fill=(52, 33, 12), anchor='mm')
    for x in (12, w - 13):
        d.ellipse((x - 3, h / 2 - 3, x + 3, h / 2 + 3), fill=(90, 64, 28))
    put(name, im, .7, .6)


# invented names: none of them is the sitter's
PLATES = {'A-01': ('Dr. Josiah Harrow', 'First Visitor'), 'A-07': ('Elias Penhallow', 'Benefactor'), 'A-03': ('Col. Amos Thorne', 'Trustee'), 'A-05': ('The Rev. Silas Whitcombe', 'Chaplain'),
          'A-02': ('Lord Ansel Redmayne', 'Founder'), 'A-06': ('Gideon Marsh', 'Headmaster'), 'A-08': ('Julian Ashgrove', 'Master of Letters'), 'A-15': ('Cornelius Vane', 'Headmaster'), 'A-16': ('Edmund Larkspur', 'Headmaster')}
for i, t in PLATES.items():
    plate('plate_' + i, *t)

# ---- shelf packing, with a 6-pixel gutter of repeated edge colour ----
PAD = 6
order = sorted(IM, key=lambda n: (-IM[n][0].height, n)); shelves = []; POS = {}; nl = 0; tops = []
for n in order:
    w, h = IM[n][0].width + 2 * PAD, IM[n][0].height + 2 * PAD
    for s in shelves:
        if s['h'] >= h and s['x'] + w <= A:
            break
    else:
        for l, t in enumerate(tops):
            if t + h <= A:
                break
        else:
            tops.append(0); l = len(tops) - 1
        s = dict(l=l, y=tops[l], h=h, x=0); tops[l] += h; shelves.append(s)
    POS[n] = (s['l'], s['x'] + PAD, s['y'] + PAD); s['x'] += w
NL = len(tops)
col = np.zeros((NL, A, A, 3), 'u1'); aux = np.zeros((NL, A, A, 3), 'u1')
for n, (im, g, m) in IM.items():
    l, x, y = POS[n]; a = np.pad(np.asarray(im), ((PAD, PAD), (PAD, PAD), (0, 0)), 'edge'); h, w = a.shape[:2]
    col[l, y - PAD:y - PAD + h, x - PAD:x - PAD + w] = a; aux[l, y - PAD:y - PAD + h, x - PAD:x - PAD + w] = (int(g * 255), int(m * 255), 0)


def UV(name, u, v):
    """atlas coordinates of a picture's own (u, v), both 0..1 from its top left; returns n x 3 with the layer last"""
    l, x, y = POS[name]; im = IM[name][0]
    u = np.clip(np.asarray(u, 'f8'), .004, .996); v = np.clip(np.asarray(v, 'f8'), .004, .996)
    return np.stack([(x + u * im.width) / A, (y + v * im.height) / A, np.full(u.shape, float(l))], -1)


# ------------------------------------------------------------------ meshes
class Mesh:
    def __init__(s): s.p, s.n, s.t, s.f, s.c = [], [], [], [], 0

    def add(s, p, n, t, f):
        p = np.asarray(p, 'f8').reshape(-1, 3); s.p.append(p); s.n.append(np.asarray(n, 'f8').reshape(-1, 3)); s.t.append(np.asarray(t, 'f8').reshape(-1, 3)); s.f.append(np.asarray(f, int).reshape(-1, 3) + s.c); s.c += len(p)

    def grid(s, P, T, close=False, flip=False, N=None):
        """a sheet of points P[rows, cols, 3] with smooth normals"""
        R, C = P.shape[:2]
        if N is None:
            du = np.gradient(P, axis=1) if not close else (np.roll(P, -1, 1) - np.roll(P, 1, 1))
            if close: du[:, 0] = P[:, 1] - P[:, -2]; du[:, -1] = du[:, 0]
            dv = np.gradient(P, axis=0); N = np.cross(du, dv); l = np.linalg.norm(N, axis=-1, keepdims=True)
            bad = l[..., 0] < 1e-9; N = N / np.maximum(l, 1e-9)
            for r in (0, R - 1):
                if bad[r].any(): N[r][bad[r]] = N[r + (1 if r == 0 else -1)].mean(0)
            if flip: N = -N
        i = np.arange(R * C).reshape(R, C); a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
        F = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])
        if flip: F = F[:, ::-1]
        s.add(P, N, T, F)

    def quad(s, a, b, c, d, t):
        """corners anticlockwise seen from the front; t = 4 x 3 atlas coordinates"""
        P = np.array([a, b, c, d], 'f8'); n = np.cross(P[1] - P[0], P[3] - P[0]); s.add(P, np.repeat((n / np.linalg.norm(n))[None], 4, 0), t, [[0, 1, 2], [0, 2, 3]])

    def lathe(s, prof, name, seg=24, uv=None, at=(0, 0), sharp=40):
        """turn a profile [(radius, z)...] about the vertical through `at`. uv(phi, r, z) gives the picture coordinates; default: wood grain up the piece"""
        prof = np.array(prof, 'f8'); ph = np.linspace(0, 2 * np.pi, seg + 1); runs = [[0]]
        for k in range(1, len(prof) - 1):        # break the shading at sharp corners
            d0, d1 = prof[k] - prof[k - 1], prof[k + 1] - prof[k]; a = abs((math.atan2(d1[1], d1[0]) - math.atan2(d0[1], d0[0]) + math.pi) % (2 * math.pi) - math.pi)
            runs[-1].append(k)
            if a > math.radians(sharp): runs.append([k])
        runs[-1].append(len(prof) - 1)
        for r in runs:
            q = prof[r]; R, Z = q[:, :1], q[:, 1:]
            P = np.stack([at[0] + R * np.sin(ph), at[1] + R * np.cos(ph), np.repeat(Z, seg + 1, 1)], -1)
            d = np.gradient(q, axis=0) if len(q) > 2 else np.repeat((q[1:] - q[:1]), 2, 0); nr, nz = d[:, 1], -d[:, 0]; l = np.hypot(nr, nz) + 1e-9
            sg = 1 if np.sum(prof[1:, 1] - prof[:-1, 1]) >= 0 else -1
            nr, nz = sg * nr / l, sg * nz / l
            N = np.stack([nr[:, None] * np.sin(ph), nr[:, None] * np.cos(ph), np.repeat(nz[:, None], seg + 1, 1)], -1)
            PH = np.repeat(ph[None], len(q), 0); RR = np.repeat(R, seg + 1, 1); ZZ = np.repeat(Z, seg + 1, 1)
            T = uv(PH, RR, ZZ) if uv else UV(name, (ZZ - prof[:, 1].min()) * 2.2 % 1 * .98, PH / (2 * np.pi))
            s.grid(P, T, N=N, flip=False)

    def tube(s, path, ra, rb, name, seg=8, uv=None, up=(0, 0, 1)):
        """sweep an oval section (half-axes ra sideways, rb along `up`; numbers or one per point) along a path"""
        path = np.array(path, 'f8'); n = len(path); d = np.gradient(path, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12; up = np.array(up, 'f8')
        ra = np.broadcast_to(ra, n); rb = np.broadcast_to(rb, n); P = np.zeros((n, seg + 1, 3)); N = np.zeros_like(P)
        for i in range(n):
            x = np.cross(d[i], up); x /= np.linalg.norm(x) + 1e-12; y = np.cross(x, d[i])
            for k in range(seg + 1):
                a = 2 * np.pi * k / seg; P[i, k] = path[i] + x * ra[i] * math.cos(a) + y * rb[i] * math.sin(a); q = x * math.cos(a) / ra[i] + y * math.sin(a) / rb[i]; N[i, k] = q / np.linalg.norm(q)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); KK = np.repeat(np.arange(seg + 1)[None] / seg, n, 0)
        T = uv(P) if uv else UV(name, np.repeat(L[:, None], seg + 1, 1) * 1.5 % 1, KK)
        s.grid(P, T, N=N)
        for e, sg in ((0, -1), (n - 1, 1)):
            c = len(P[e]); s.add(np.vstack([P[e], path[e]]), np.repeat((d[e] * sg)[None], c + 1, 0), np.vstack([T[e], T[e].mean(0)]), [[k, k + 1, c] for k in range(c - 1)])

    def box(s, lo, hi, name, scale=2.0):
        lo, hi = np.array(lo, 'f8'), np.array(hi, 'f8')
        for ax in range(3):
            for sg in (0, 1):
                u, v = (ax + 1) % 3, (ax + 2) % 3; c = np.zeros((4, 3)); c[:, ax] = hi[ax] if sg else lo[ax]
                qs = [(0, 0), (1, 0), (1, 1), (0, 1)]
                if not sg: qs = qs[::-1]
                for i, (a, b) in enumerate(qs): c[i, u] = hi[u] if a else lo[u]; c[i, v] = hi[v] if b else lo[v]
                e = (hi - lo)
                T = UV(name, np.array([q[0] for q in qs]) * min(1, e[u] * scale), np.array([q[1] for q in qs]) * min(1, e[v] * scale * 2)); s.quad(*c, T)

    def done(s):
        p, n, t, f = np.vstack(s.p), np.vstack(s.n), np.vstack(s.t), np.vstack(s.f)
        # every triangle's winding follows its normals (the engine does not cull, but shadows and tools may)
        g = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); ar = np.linalg.norm(g, axis=1); f, g = f[ar > 1e-12], g[ar > 1e-12]
        w = (g * n[f].mean(1)).sum(1) < 0; f[w] = f[w][:, ::-1]
        return p, n, t, f


OUTP = {}


def emit(name, m, anchor, **kw):
    OUTP[name] = (m.done(), anchor, kw)


# ------------------------------------------------------------------ picture frames
ix = json.load(open(os.path.join(PACK, 'props13.json'))); pbin = open(os.path.join(PACK, 'props13.bin'), 'rb').read()
DT = np.dtype([('p', '<u2', 3), ('n', 'i1', 3), ('l', 'i1'), ('t', '<u2', 2), ('z', '<u2')])


def packmesh(n):
    e = ix['props'][n]; v = np.frombuffer(pbin, DT, e['v'][1], e['v'][0]); i = np.frombuffer(pbin, '<u2', e['i'][1], e['i'][0]).reshape(-1, 3).astype(int); lo, hi = np.array(e['min']), np.array(e['max'])
    return lo + v['p'] / 65535 * (hi - lo), v['n'] / 127., np.column_stack([v['t'] / 65535., -1. - v['l']]), i


def clip(tris, ax, c, sign):
    """keep the part of the triangles (n x 3 x 9: position, normal, atlas) where sign * (x[ax] - c) >= 0"""
    d = sign * (tris[:, :, ax] - c); ins = d >= 0; k = ins.sum(1); out = [tris[k == 3]]
    for t, dd, ii in zip(tris[(k == 1) | (k == 2)], d[(k == 1) | (k == 2)], ins[(k == 1) | (k == 2)]):
        poly = []
        for a in range(3):
            b = (a + 1) % 3
            if ii[a]: poly.append(t[a])
            if ii[a] != ii[b]: f = dd[a] / (dd[a] - dd[b]); poly.append(t[a] + (t[b] - t[a]) * f)
        for j in range(1, len(poly) - 1): out.append(np.array([[poly[0], poly[j], poly[j + 1]]]))
    return np.concatenate(out)


def carved(name, cx, cz, inner):
    """splits a frame into corners and side lengths. cx, cz = half-size of the repeated middle; inner = half-size of the opening (from the mesh)"""
    p, n, t, i = packmesh(name); T = np.concatenate([p, n, t], 1)[i]
    T = T[~((T[:, :, 4].mean(1) < -.8) & (T[:, :, 1].max(1) < .006))]                                # its back
    T = T[~((np.abs(T[:, :, 0]).max(1) <= inner[0] + .001) & (np.abs(T[:, :, 2]).max(1) <= inner[1] + .001))]      # the board behind the canvas
    big = np.ptp(T[:, :, 0], axis=1) * np.ptp(T[:, :, 2], axis=1) > .6 * 4 * inner[0] * inner[1]; T = T[~big]
    parts = {}
    for sx in (-1, 1):
        for sz in (-1, 1): parts[sx, sz] = clip(clip(T, 0, sx * cx, sx), 2, sz * cz, sz)
        parts[sx, 0] = clip(clip(clip(T, 0, sx * cx, sx), 2, -cz, 1), 2, cz, -1)
        parts[0, sx] = clip(clip(clip(T, 2, sx * cz, sx), 0, -cx, 1), 0, cx, -1)
    return parts


GILT = None


def gilt(m, w, h, s):
    """the carved frame round an opening w x h, at scale s; returns (outer half width, outer half height, depth of the picture)"""
    global GILT
    if GILT is None: GILT = carved('frame_gilt', .135, .19, (.199, .253))
    ix_, iz_ = .192 * s, .246 * s; ox, oz = w / 2 - ix_, h / 2 - iz_      # how far each corner moves out from where the artist put it
    cx, cz = .135 * s, .19 * s; Lx, Lz = 2 * (cx + ox), 2 * (cz + oz)
    nx, nz = max(1, round(Lx / (2 * cx))), max(1, round(Lz / (2 * cz)))

    def addt(T):
        if len(T): p = T.reshape(-1, 9); m.add(p[:, :3], p[:, 3:6], p[:, 6:], np.arange(len(p)).reshape(-1, 3))
    for (sx, sz), T in GILT.items():
        T = T.copy(); T[:, :, :3] *= s
        if sx and sz: T[:, :, 0] += sx * ox; T[:, :, 2] += sz * oz; addt(T)
        elif sz:
            for k in range(nx): U = T.copy(); U[:, :, 0] = U[:, :, 0] * (Lx / nx / (2 * cx)) + (k + .5) * Lx / nx - Lx / 2; U[:, :, 2] += sz * oz; addt(U)
        else:
            for k in range(nz): U = T.copy(); U[:, :, 2] = U[:, :, 2] * (Lz / nz / (2 * cz)) + (k + .5) * Lz / nz - Lz / 2; U[:, :, 0] += sx * ox; addt(U)
    # a straight gilt slip over the liner's inner edge: the artist's frame is slightly out of square, which shows where lengths repeat
    for sx, sz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        b, t = .016, .030 * s + .002; L = (h if sx else w) / 2 + b; O = (w if sx else h) / 2; prof = [(O + b, 0), (O + b, t * .8), (O + b * .7, t), (O + b * .25, t), (O - .009, t * .7), (O - .010, 0)]
        for (o0, y0), (o1, y1) in zip(prof, prof[1:]):
            n = np.array([y1 - y0, -(o1 - o0)]); n = -n if n[1] < 0 or (n[1] == 0 and (n[0] > 0) != (o0 > O)) else n; n = n / (np.hypot(*n) + 1e-9)
            e = [L - b + max(0, o - O) for o in (o0, o0, o1, o1)]; V = [(sx * o0, y0, -e[0]), (sx * o0, y0, e[1]), (sx * o1, y1, e[2]), (sx * o1, y1, -e[3])] if sx else [(-e[0], y0, sz * o0), (e[1], y0, sz * o0), (e[2], y1, sz * o1), (-e[3], y1, sz * o1)]
            m.add(V, np.repeat([[n[0] * sx, n[1], n[0] * sz]], 4, 0), UV('gold', np.array([0, .95, .95, 0]), np.array([.2, .2, .8, .8])), [[0, 1, 2], [0, 2, 3]])
    return w / 2 + (.3305 - .192) * s, h / 2 + (.385 - .246) * s, .010 * s


def moulding(m, w, h, wd, tex, slip=True):
    """a mitred moulding of width wd round an opening w x h, with a narrow gilt slip next to the picture"""
    prof = [(wd, 0), (wd, .42 * wd), (.93 * wd, .5 * wd), (.8 * wd, .5 * wd), (.72 * wd, .42 * wd), (.5 * wd, .36 * wd), (.3 * wd, .30 * wd), (.2 * wd, .32 * wd), (.13 * wd, .28 * wd)]
    seq = [(prof, tex)] + ([([(.13 * wd, .28 * wd), (.10 * wd, .30 * wd), (.04 * wd, .27 * wd), (-.02 * wd, .16 * wd)], 'gold')] if slip else [([(.13 * wd, .28 * wd), (0, .16 * wd)], tex)])
    for pr, tx in seq:
        pr = np.array(pr); d = np.diff(pr, axis=0); V = np.concatenate([[0], np.cumsum(np.hypot(d[:, 0], d[:, 1]))]) / max(.06, np.hypot(d[:, 0], d[:, 1]).sum())
        for q in range(4):       # right, top, left, bottom
            a = q * math.pi / 2; c, s = round(math.cos(a)), round(math.sin(a)); hl, ho = (h / 2, w / 2) if q % 2 == 0 else (w / 2, h / 2)
            for k in range(len(pr) - 1):
                (o0, y0), (o1, y1) = pr[k], pr[k + 1]; pts = []
                for o, y, e in ((o0, y0, -1), (o0, y0, 1), (o1, y1, 1), (o1, y1, -1)):
                    u, v = ho + o, e * (hl + o); pts.append((u * c - v * s, y, u * s + v * c))
                n = np.array([(y1 - y0) * -1, (o1 - o0) * -1]) * -1; n = np.array([-(y1 - y0), (o1 - o0)]); n = n / (np.hypot(*n) + 1e-9)
                if n[1] < 0 or (abs(n[1]) < 1e-6 and n[0] < 0 and o0 == wd): n = -n
                N = np.array([n[0] * c, n[1], n[0] * s]); L = 2 * hl
                T = UV(tx, np.array([0, min(1, L * .9), min(1, L * .9), 0]), np.array([V[k], V[k], V[k + 1], V[k + 1]]))
                m.add(pts, np.repeat(N[None], 4, 0), T, [[0, 1, 2], [0, 2, 3]])
    return w / 2 + wd, h / 2 + wd, .12 * wd + .003


def canvas(m, name, w, h, y):
    m.quad((w / 2, y, -h / 2), (-w / 2, y, -h / 2), (-w / 2, y, h / 2), (w / 2, y, h / 2), UV(name, np.array([0., 1, 1, 0]), np.array([1., 1, 0, 0])))


SIZE = {'C-01': .88, 'B-01': .93, 'A-02': .94, 'D-01': .85, 'C-06': .88, 'C-07': .88, 'C-08': .88}      # a few hung a little smaller than the plan, to clear the picture rail
for i in USE:
    p = pics[i]; w, h = [v * SIZE.get(i, 1) for v in p['size_m']]; m = Mesh()
    if p['frame'] == 'gilt':
        ox, oz, y = gilt(m, w, h, .80 if max(w, h) > 1.1 else .66); canvas(m, i, w + .012, h + .012, y)
    else:
        wd = {'wood': .062 if p['kind'] == 'painting' else .038, 'black': .026}[p['frame']]
        ox, oz, y = moulding(m, w, h, wd, 'walnut' if p['frame'] == 'wood' else 'ebony', True); canvas(m, i, w, h, y)
    if i in PLATES:
        # the plate sits on the lower rail of the frame
        yy = (.062 if p['frame'] == 'gilt' else .036); zc = -h / 2 - (oz - h / 2) * (.52 if p['frame'] == 'gilt' else .56); pw, ph = .155, .040
        m.box((-pw / 2, .012, zc - ph / 2), (pw / 2, yy, zc + ph / 2), 'brass'); e = .0006
        m.quad((pw / 2, yy + e, zc - ph / 2), (-pw / 2, yy + e, zc - ph / 2), (-pw / 2, yy + e, zc + ph / 2), (pw / 2, yy + e, zc + ph / 2), UV('plate_' + i, np.array([0., 1, 1, 0]), np.array([1., 1, 0, 0])))
    emit('pic_' + i, m, 'wall', src=p['title'] + ' (' + p['museum'] + ')')


# ------------------------------------------------------------------ objects
def front(i, cx=.5, squeeze=.97, zb=None):
    """picture coordinates for a solid seen from the front: the far side repeats the near side"""
    W, H = objs[i]['size_m']
    return lambda x, z: UV(i, cx - np.asarray(x) * squeeze / W, 1 - np.asarray(z) / H)


def turned(i, prof, cx=.5, seg=40, inner=None, handles=(), hr=(.01, .008)):
    W, H = objs[i]['size_m']; m = Mesh(); P = [(r * W, (1 - y) * H) for y, r in prof][::-1]; z0 = P[0][1]; P = [(r, z - z0) for r, z in P]
    f = lambda ph, r, z: UV(i, cx - r * np.sin(ph) * .97 / W, 1 - (z + z0) / H)
    m.lathe([(0.0, 0.0)] + P + ([] if inner else [(0.0, P[-1][1])]), i, seg, f, sharp=50)
    if inner:
        q = [(r * W, (1 - y) * H - z0) for y, r in inner]; m.lathe([(P[-1][0], P[-1][1])] + q, i, seg, lambda ph, r, z: UV(i, .5 - r * np.sin(ph) / W * .9, np.full_like(r, inner[0][0] + .01) + .012 * np.cos(ph)), sharp=60)
        # an inner wall faces the axis
        p, n, t, fc = m.p[-1], m.n[-1], m.t[-1], m.f[-1]; m.n[-1] = -n if n[0][1] > 0 else n
    for sg in (1, -1):
        for path in handles:
            q = np.array([((cx - u) * W, 0, (1 - v) * H - z0) for u, v in spline(path, 22)]); xs = q[:, 0].copy(); q[:, 0] *= sg
            m.tube(q, hr[1], hr[0], i, 8, uv=lambda V, sg=sg: UV(i, cx - V[..., 0] * sg / W, 1 - (V[..., 2] + z0) / H), up=(0, 1, 0))
    return m


def spline(pts, n):
    pts = np.array(pts, 'f8'); P = np.vstack([2 * pts[0] - pts[1], pts, 2 * pts[-1] - pts[-2]]); out = []
    for t in np.linspace(0, len(pts) - 1 - 1e-9, n):
        k = int(t); f = t - k; a, b, c, d = P[k:k + 4]; out.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(out)


m = turned('G-12', [(.165, .283), (.2, .284), (.24, .28), (.252, .266), (.35, .25), (.45, .222), (.53, .188), (.6, .128), (.655, .072), (.69, .055), (.715, .046), (.76, .05), (.8, .072), (.835, .115), (.852, .165), (.885, .19), (.90, .215), (.955, .228), (.985, .222)],
           inner=[(.17, .272), (.3, .235), (.45, .19), (.6, .1), (.64, 0)], handles=[[(.225, .18), (.18, .12), (.172, .055), (.14, .022), (.095, .018), (.04, .045), (.026, .11), (.045, .2), (.095, .31), (.15, .41), (.21, .47), (.28, .56), (.36, .635), (.42, .665)]], hr=(.0085, .0075))
emit('obj_G-12', m, 'floor')
m = turned('G-11', [(.01, .012), (.04, .05), (.08, .078), (.12, .06), (.145, .045), (.165, .075), (.19, .125), (.23, .155), (.255, .2), (.275, .28), (.31, .31), (.335, .285), (.35, .305), (.368, .338), (.385, .3), (.41, .268), (.5, .27), (.58, .268), (.63, .258), (.67, .225), (.72, .165), (.765, .1), (.79, .08), (.815, .092), (.84, .085), (.858, .14), (.885, .235), (.93, .262), (.97, .25), (.985, .24)],
           handles=[[(.235, .585), (.185, .55), (.13, .505), (.1, .455), (.095, .41), (.075, .375), (.045, .378)]], hr=(.0115, .0095))
emit('obj_G-11', m, 'floor')
m = turned('G-13', [(.006, .012), (.02, .018), (.042, .021), (.055, .012), (.08, .026), (.105, .056), (.13, .05), (.15, .02), (.168, .03), (.18, .085), (.205, .13), (.24, .155), (.275, .172), (.3, .222), (.34, .256), (.362, .25), (.378, .28), (.396, .28), (.405, .25), (.45, .24), (.54, .23), (.555, .235), (.575, .225), (.68, .225), (.73, .21), (.77, .175), (.8, .125), (.82, .09), (.845, .072), (.865, .09), (.885, .165), (.9, .182), (.915, .17), (.93, .2), (.97, .208), (.985, .18)],
           handles=[[(.25, .45), (.2, .43), (.14, .425), (.07, .445), (.034, .5), (.04, .56), (.085, .615), (.15, .65), (.21, .655), (.265, .685), (.285, .72), (.262, .755)]], hr=(.0078, .0065))
emit('obj_G-13', m, 'floor')


def slab(m, i, x0, x1, z0, z1, y0, y1, pix=None, bev=.004):
    """a block of case furniture: photograph on the front, its edge colour carried round the sides. pix = (u0, u1, v0, v1) in the photograph"""
    W, H = objs[i]['size_m']; u0, u1, v0, v1 = pix or (.5 - x0 / W, .5 - x1 / W, 1 - z1 / H, 1 - z0 / H)      # x0 > x1: +x is on the viewer's left
    P = lambda x, y, z: (x, y, z); e = .03 * (u1 - u0)
    Q = lambda a, b, c, d: UV(i, np.array([a[0], b[0], c[0], d[0]]), np.array([a[1], b[1], c[1], d[1]])); b = bev; f = y1 - b
    m.quad((x0 - b, y1, z0 + b), (x1 + b, y1, z0 + b), (x1 + b, y1, z1 - b), (x0 - b, y1, z1 - b), Q((u0, v1), (u1, v1), (u1, v0), (u0, v0)))
    m.quad((x1 + b, y1, z0 + b), (x1, f, z0), (x1, f, z1), (x1 + b, y1, z1 - b), Q((u1 - e, v1), (u1, v1), (u1, v0), (u1 - e, v0)))
    m.quad((x0, f, z0), (x0 - b, y1, z0 + b), (x0 - b, y1, z1 - b), (x0, f, z1), Q((u0, v1), (u0 + e, v1), (u0 + e, v0), (u0, v0)))
    m.quad((x0 - b, y1, z1 - b), (x1 + b, y1, z1 - b), (x1, f, z1), (x0, f, z1), Q((u0, v0 + .004), (u1, v0 + .004), (u1, v0), (u0, v0)))
    m.quad((x0, f, z0), (x1, f, z0), (x1 + b, y1, z0 + b), (x0 - b, y1, z0 + b), Q((u0, v1), (u1, v1), (u1, v1 - .004), (u0, v1 - .004)))
    s = min(.9, (f - y0) / abs(x0 - x1)) * (u1 - u0) * .12
    m.quad((x1, f, z0), (x1, y0, z0), (x1, y0, z1), (x1, f, z1), Q((u1 - e, v1), (u1 - e - s, v1), (u1 - e - s, v0), (u1 - e, v0)))
    m.quad((x0, y0, z0), (x0, f, z0), (x0, f, z1), (x0, y0, z1), Q((u0 + e + s, v1), (u0 + e, v1), (u0 + e, v0), (u0 + e + s, v0)))
    m.quad((x0, y0, z1), (x0, f, z1), (x1, f, z1), (x1, y0, z1), Q((u0, v0 + .01), (u0, v0), (u1, v0), (u1, v0 + .01)))
    m.quad((x0, f, z0), (x0, y0, z0), (x1, y0, z0), (x1, f, z0), Q((u0, v1), (u0, v1 - .01), (u1, v1 - .01), (u1, v1)))


def case(i, parts):
    """parts: (u0, u1, v0, v1, back depth, front depth) of the photograph, each one a block"""
    W, H = objs[i]['size_m']; m = Mesh()
    for u0, u1, v0, v1, y0, y1 in parts: slab(m, i, (.5 - u0) * W, (.5 - u1) * W, (1 - v1) * H, (1 - v0) * H, y0, y1, (u0, u1, v0, v1))
    return m


m = case('G-04', [(.02, .985, .008, .032, 0, .185), (.04, .965, .032, .056, .006, .178), (.065, .94, .056, .088, .012, .168), (.085, .915, .088, .148, .016, .158), (.07, .93, .148, .168, .012, .166), (.085, .915, .168, .188, .016, .160),
                  (.092, .91, .188, .885, .018, .150), (.075, .925, .885, .905, .014, .160), (.045, .955, .905, .92, .006, .172), (.022, .978, .92, .99, 0, .182)])
emit('obj_G-04', m, 'floor')
# Willard's tall clock: base, trunk and hood are separate depths, as the cabinet-maker made it; scrolls and finials on top
m = case('G-03', [(.055, .955, .955, .988, .0, .262), (.07, .93, .80, .955, .008, .252), (.085, .915, .787, .80, .012, .244), (.13, .86, .772, .787, .02, .226), (.175, .835, .405, .772, .03, .205), (.16, .85, .378, .405, .026, .214), (.12, .89, .36, .378, .018, .236),
                  (.05, .95, .343, .36, .0, .272), (.085, .92, .15, .343, .010, .262), (.03, .975, .137, .15, .0, .285), (.055, .95, .112, .137, .004, .272)])
W, H = objs['G-03']['size_m']
# the arched pediment and scrolled crest, cut from the photograph's own outline
msk = MASK['G-03']; hh, ww = msk.shape


def outline(v0, v1, u0=0., u1=1., rows=26):
    out = []
    for v in np.linspace(v0, v1, rows):
        r = msk[min(hh - 1, int(v * hh)), int(u0 * ww):int(u1 * ww)]; ks = np.flatnonzero(r); out.append((v, (ks[0] / ww + u0, (ks[-1] + 1) / ww + u0) if len(ks) else None))
    return [o for o in out if o[1]]


def cut(m, i, rows, y0, y1):
    """a fretted board: front, back edge and side walls that follow an outline given row by row"""
    L = np.array([((.5 - a) * W, z) for (v, (a, b)) in rows for z in [(1 - v) * H]]); R = np.array([((.5 - b) * W, (1 - v) * H) for (v, (a, b)) in rows]); va = np.array([v for v, _ in rows]); ua = np.array([s[0] for _, s in rows]); ub = np.array([s[1] for _, s in rows]); n = len(rows)
    P = np.stack([np.column_stack([L[:, 0], np.full(n, y1), L[:, 1]]), np.column_stack([R[:, 0], np.full(n, y1), R[:, 1]])], 1); T = np.stack([UV(i, ua + .01, va), UV(i, ub - .01, va)], 1)
    m.grid(P, T, N=np.broadcast_to(np.array([0, 1., 0]), P.shape))
    for X, u, sg in ((L, ua + .02, 1), (R, ub - .02, -1)):
        P = np.stack([np.column_stack([X[:, 0], np.full(n, y0), X[:, 1]]), np.column_stack([X[:, 0], np.full(n, y1), X[:, 1]])], 1); d = np.gradient(X, axis=0); N = np.column_stack([-d[:, 1] * sg, np.zeros(n), d[:, 0] * sg]) * 1.; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        N[N[:, 0] * sg < 0] *= -1; m.grid(P, np.stack([UV(i, u, va)] * 2, 1), N=np.stack([N] * 2, 1))
    z = (1 - va[0]) * H; m.quad((L[0, 0], y0, z), (L[0, 0], y1, z), (R[0, 0], y1, z), (R[0, 0], y0, z), UV(i, np.array([ua[0], ua[0], ub[0], ub[0]]), np.full(4, va[0] + .004)))


# arch: an ellipse from the cornice up to the crest
arch = [(v, (.5 - .42 * math.sqrt(max(0, 1 - ((.1125 - v) / .0385) ** 2)) - .02, .5 + .42 * math.sqrt(max(0, 1 - ((.1125 - v) / .0385) ** 2)) + .02)) for v in np.linspace(.0745, .1125, 12)]
cut(m, 'G-03', arch, .01, .268)
for a, b in ((.26, .435), (.555, .745)): cut(m, 'G-03', outline(.0655, .098, a, b, 14), .222, .244)        # the two scrolls
cut(m, 'G-03', [(v, (.455, .55)) for v in (.066, .082)], .205, .255)                                         # the centre block
for u, v0, v1 in ((.5, .002, .066), (.095, .057, .112), (.905, .057, .112)):                                # brass balls and spires
    zt, zb = (1 - v0) * H, (1 - v1) * H; q = zt - zb; rb = .031
    m.lathe([(.012, zb), (.014, zb + .16 * q), (.02, zb + .2 * q), (.012, zb + .26 * q)] + [(rb * math.sin(a), zb + .44 * q - rb * math.cos(a)) for a in np.linspace(.45, 2.75, 8)] + [(.010, zb + .68 * q), (.007, zb + .75 * q), (.004, zb + .88 * q), (0., zt)], 'brass', 14, at=((.5 - u) * W, .23))
for u in (.1, .905): m.lathe([(.016, (1 - .342) * H), (.017, (1 - .335) * H), (.0125, (1 - .325) * H), (.0125, (1 - .17) * H), (.017, (1 - .16) * H), (.016, (1 - .151) * H)], 'mahog', 12, at=((.5 - u) * W, .272))
emit('obj_G-03', m, 'floor')


def globe(m, i, R, cz, cu, cv, ru, rv, mir, az, ring, tint=None):
    """sphere coloured from the photograph (the band hidden by the horizon ring repeats what is above it), brass meridian, horizon ring"""
    th = np.linspace(0, math.pi, 25); ph = np.linspace(0, 2 * math.pi, 41); TH, PH = np.meshgrid(th, ph, indexing='ij'); n = np.stack([np.sin(TH) * np.sin(PH), np.sin(TH) * np.cos(PH), np.cos(TH)], -1)
    P = n * R + np.array([0, 0, cz])
    zz = n[..., 2]; zm = np.where(zz < mir, 2 * mir - zz, zz); sc = np.sqrt(np.maximum(1 - zm ** 2, 0) / np.maximum(1 - zz ** 2, 1e-6)); sc = np.where(zz < mir, np.minimum(sc, 1.6), 1)
    if tint:        # the 1746 world map's two hemispheres, one on each side of the sphere
        for j, cu_ in ((slice(0, 21), .7298), (slice(20, 41), .2684)):
            lon = PH[:, j] - PH[:, j].mean(); lat = math.pi / 2 - TH[:, j]; ca = np.clip(np.cos(lat) * np.cos(lon), -1, 1); an = np.arccos(ca); k = an / (math.pi / 2) / np.maximum(np.sin(an), 1e-6) * .222
            m.grid(P[:, j], UV('D-11', cu_ - np.cos(lat) * np.sin(lon) * k, .5007 - np.sin(lat) * k * 803 / 673), N=n[:, j])
    else: m.grid(P, UV(i, cu - n[..., 0] * sc * ru * .965, cv - zm * rv * .965), N=n)
    a = np.linspace(0, 2 * math.pi, 49); ux = np.array([math.sin(az), math.cos(az), 0]); r = R + .007; path = np.array([ux * r * math.sin(t) + np.array([0, 0, cz + r * math.cos(t)]) for t in a]); m.tube(path, .0032, .006, 'brass', 6, up=np.cross(ux, (0, 0, 1)))
    r0, r1, z0, z1, rim = ring; ph = np.linspace(0, 2 * math.pi, 49); c = np.stack([np.sin(ph), np.cos(ph)], -1)
    P = np.stack([np.column_stack([c * r0, np.full(49, z1)]), np.column_stack([c * r1, np.full(49, z1)])]); m.grid(P, np.stack([UV('ring', ph / 2 / math.pi, np.full(49, .03)), UV('ring', ph / 2 / math.pi, np.full(49, .9))]), N=np.broadcast_to([0, 0, 1.], P.shape))
    m.lathe([(r0, z1), (r0, z0)], rim, 48); m.n[-1] = -np.abs(m.n[-1]) * np.sign(m.p[-1]) * np.array([1, 1, 0]) + 1e-6
    m.lathe([(r0, z0), (r1 - .006, z0), (r1 + .003, z0 + .3 * (z1 - z0)), (r1 + .003, z0 + .7 * (z1 - z0)), (r1, z1)], rim, 48)


W, H = objs['G-08']['size_m']; m = Mesh(); R = .1535
globe(m, 'G-08', R, .293, .505, .3525, .353, .297, -.1, math.radians(48), (.163, .213, .272, .290, 'mahog'))
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2; at = (.190 * math.sin(a), .190 * math.cos(a)); b = .021
    m.lathe([(0, 0)] + [(b * math.sin(t), b - b * math.cos(t)) for t in np.linspace(.35, 2.7, 8)] + [(.009, .043), (.022, .046), (.022, .056)], 'ebony', 14, at=at)
    m.lathe([(.018, .056), (.019, .064), (.014, .068), (.0135, .075), (.0155, .12), (.0165, .155), (.0185, .16), (.0165, .166), (.0135, .172), (.0125, .235), (.015, .24), (.011, .246), (.016, .256), (.018, .272)], 'ebony', 14, at=at)
    m.box((at[0] - .024, at[1] - .024, .046), (at[0] + .024, at[1] + .024, .0565), 'mahog')
m.lathe([(0, .052), (.165, .052), (.176, .056), (.178, .063), (.172, .068), (.168, .074), (.140, .077), (.135, .072), (.105, .070), (.1, .076), (.07, .078), (.064, .072), (.03, .072), (.014, .078), (.011, .10), (.016, .112), (.008, .122), (.007, .142)], 'mahog', 40)
emit('obj_G-08', m, 'floor')

m = Mesh(); R = .1425; cz = .600
globe(m, 'G-07', R, cz, .46, .186, .32, .161, -.07, math.radians(-34), (.153, .205, .582, .602, 'mahog'), tint=1)
m.lathe([(0, .15), (.02, .15), (.026, .165), (.036, .17), (.038, .24), (.034, .262), (.037, .285), (.022, .29), (.024, .30), (.033, .318), (.035, .345), (.027, .352), (.022, .365), (.027, .378), (.018, .385), (.024, .402), (.026, .42), (.037, .43), (.039, .448), (.012, .455), (.008, .462)], 'mahog', 24)
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2; q = np.array([(r * math.sin(a), r * math.cos(a), z) for r, z in spline([(.028, .436), (.09, .452), (.145, .49), (.178, .54), (.186, .583)], 16)]); m.tube(q, .0065, .011, 'mahog', 8, up=(-math.sin(a) * .7, -math.cos(a) * .7, .7))
for k in range(3):
    a = k * 2 * math.pi / 3; q = np.array([(r * math.sin(a), r * math.cos(a), z) for r, z in spline([(.03, .215), (.062, .232), (.094, .205), (.112, .155), (.142, .105), (.185, .072), (.225, .046)], 22)]); t = np.linspace(0, 1, 22)
    side = np.array([math.cos(a), -math.sin(a), 0]); m.tube(q, .034 - .018 * t, .0125 - .003 * t, 'mahog', 10, up=side)
    f = np.array([(r * math.sin(a), r * math.cos(a), z) for r, z in [(.212, .052), (.226, .046), (.24, .036), (.248, .022), (.250, .012)]]); m.tube(f, np.array([.017, .019, .02, .018, .012]), np.array([.013, .016, .018, .017, .012]), 'brass', 10, up=side)
emit('obj_G-07', m, 'floor')


def carve(i, keys, bumps=(), rows=52, cols=22):
    """a bust in the round: every row of the outline becomes an oval (or squarish) section, deeper or shallower down the figure.
    keys: (v, half-depth in picture widths, how far the section's middle sits forward, squareness 2 = oval, 6 = block)"""
    W, H = objs[i]['size_m']; mk = MASK[i]; hh, ww = mk.shape; vs = []; ks = np.array(keys, 'f8')
    for v in np.linspace(.004, .985, rows):
        r = np.flatnonzero(mk[int(v * hh)]);
        if len(r) > 2: vs.append((v, r[0] / ww, (r[-1] + 1) / ww))
    vs = np.array(vs); ker = np.array([1, 2, 1]) / 4
    for c in (1, 2): vs[1:-1, c] = np.convolve(vs[:, c], ker, 'valid')
    m = Mesh(); th = np.linspace(0, 2 * math.pi, 2 * cols + 1); P = np.zeros((len(vs), len(th), 3)); U = np.zeros((len(vs), len(th))); V = np.zeros_like(U)
    for r, (v, a, b) in enumerate(vs):
        d, f, q = [np.interp(v, ks[:, 0], ks[:, j]) for j in (1, 2, 3)]; hw = (b - a) / 2; d = min(d, hw * 1.35 + .02 if v < .05 else 9)
        c, s = np.cos(th), np.sin(th); sx = np.sign(c) * np.abs(c) ** (2 / q); sy = np.sign(s) * np.abs(s) ** (2 / q); u = (a + b) / 2 + hw * sx; y = f + d * sy
        for bu, bv, su, sv, amp in bumps: y += np.where(s > 0, amp * np.exp(-((u - bu) / su) ** 2 - ((v - bv) / sv) ** 2), 0)
        P[r] = np.column_stack([(.5 - u) * W, y * W, np.full(len(th), (1 - v) * H)]); U[r] = (a + b) / 2 + hw * sx * .97; V[r] = v
    P[:, -1] = P[:, 0]; m.grid(P, UV(i, U, V), close=True); top = len(vs) - 1
    n = m.n[-1]; ctr = (P - P.mean(1, keepdims=True)).reshape(-1, 3)
    if (n * ctr).sum() < 0: m.n[-1] = -n
    for r, sg in ((0, 1), (top, -1)): m.add(np.vstack([P[r], P[r].mean(0)]), np.repeat([[0, 0, sg]], len(th) + 1, 0), np.vstack([UV(i, U[r], V[r]), UV(i, U[r:r + 1].mean(1), V[r, :1])]), [[k, k + 1, len(th)] for k in range(len(th) - 1)])
    p = m.p[0]; lo = min(x[:, 2].min() for x in m.p)
    for x in m.p: x[:, 2] -= lo
    return m


emit('obj_F-03', carve('F-03', [(0, .12, .02, 2), (.08, .30, .02, 2), (.2, .36, .02, 2), (.35, .35, .03, 2), (.48, .31, .05, 2.2), (.55, .27, .03, 3), (.68, .24, -.01, 5), (1, .24, -.02, 7)],
     [(.485, .33, .05, .07, .10), (.485, .225, .22, .025, .03), (.47, .60, .13, .10, .13), (.47, .48, .16, .07, .08)]), 'floor')
emit('obj_F-05', carve('F-05', [(0, .10, 0, 2), (.08, .24, 0, 2), (.2, .29, 0, 2), (.34, .25, 0, 2), (.42, .17, -.02, 2), (.5, .20, -.02, 2), (.62, .22, -.02, 2.2), (.71, .18, -.02, 2.4), (.74, .13, -.03, 2.6), (.79, .22, -.02, 2), (.84, .17, -.02, 2), (.94, .26, -.02, 2), (1, .26, -.02, 2)],
     [(.24, .27, .05, .05, .06), (.25, .37, .08, .04, .03)]), 'floor')
emit('obj_F-01', carve('F-01', [(0, .08, 0, 2), (.08, .20, 0, 2), (.2, .24, .0, 2), (.34, .19, .01, 2), (.42, .15, -.02, 2), (.52, .22, -.02, 2), (.66, .25, -.01, 2.2), (.78, .18, -.01, 2.2), (.82, .13, -.02, 2), (.86, .21, -.02, 2), (.9, .18, -.02, 2), (.96, .23, -.02, 2), (1, .22, -.02, 2)],
     [(.37, .23, .04, .05, .05), (.42, .31, .08, .04, .03)]), 'floor')
emit('obj_F-06', carve('F-06', [(0, .10, 0, 2), (.08, .24, 0, 2), (.25, .27, .02, 2), (.36, .20, .0, 2), (.45, .26, 0, 2), (.65, .28, 0, 2), (.78, .18, 0, 2), (.85, .14, 0, 2), (1, .20, 0, 2)], [(.6, .22, .05, .05, .06)]), 'floor')
emit('obj_F-08', carve('F-08', [(0, .10, 0, 2), (.08, .23, 0, 2), (.2, .26, 0, 2), (.34, .2, 0, 2), (.45, .2, 0, 2), (.6, .24, 0, 2), (.72, .18, 0, 2), (.78, .15, 0, 2), (1, .22, 0, 2)], [(.5, .2, .05, .05, .05)]), 'floor')

# ------------------------------------------------------------------ write
index = {'atlas': A, 'layers': NL, 'vertex_bytes': 16, 'props': {}, 'maps': {n: [POS[n][0], POS[n][1] / A, POS[n][2] / A, (POS[n][1] + IM[n][0].width) / A, (POS[n][2] + IM[n][0].height) / A] for n in ('kashan', 'runner')}}
blob = bytearray()
for name, ((p, n, t, f), anchor, kw) in OUTP.items():
    if anchor == 'floor': p[:, 2] -= p[:, 2].min(); p[:, 1] -= (p[:, 1].min() + p[:, 1].max()) / 2 if name not in ('obj_G-03', 'obj_G-04') else 0
    if name in ('obj_G-03', 'obj_G-04'): p[:, 1] -= (p[:, 1].min() + p[:, 1].max()) / 2
    lo, hi = p.min(0), p.max(0); ext = np.maximum(hi - lo, 1e-6); rec = np.zeros(len(p), DT); n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    rec['p'] = np.round((p - lo) / ext * 65535); rec['n'] = np.round(n * 127); rec['l'] = np.round(t[:, 2]); rec['t'] = np.round(np.clip(t[:, :2], 0, 1) * 65535)
    u, inv = np.unique(rec[f.ravel()], return_inverse=True); assert len(u) < 65536
    while len(blob) % 4: blob.append(0)
    vo = len(blob); blob += u.tobytes(); io = len(blob); blob += inv.astype('<u2').tobytes()
    e = dict(v=[vo, len(u)], i=[io, len(inv)], tris=len(f), anchor=anchor, min=[round(float(v), 4) for v in lo], max=[round(float(v), 4) for v in hi], top=round(float(hi[2]), 3), **kw)
    index['props'][name] = e
    print('%-10s %5d tris  %s' % (name, len(f), np.round(ext, 3)))
open(os.path.join(OUT, 'art13.bin'), 'wb').write(bytes(blob)); json.dump(index, open(os.path.join(OUT, 'art13.json'), 'w'), separators=(',', ':'))
for l in range(NL):
    Image.fromarray(col[l]).save(os.path.join(OUT, 'art13_%d.webp' % l), quality=80, method=6)
    Image.fromarray(aux[l]).resize((1024, 1024), Image.BOX).save(os.path.join(OUT, 'art13_%dx.webp' % l), quality=70, method=6)
print('layers', NL, 'fill', [round(t / A, 2) for t in tops], 'bin kB', len(blob) // 1024, 'webp kB', [os.path.getsize(os.path.join(OUT, 'art13_%d.webp' % l)) // 1024 for l in range(NL)], os.path.getsize(os.path.join(OUT, 'damask.webp')) // 1024)
