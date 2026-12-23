"""Saturday morning on the quad (saturday.js, sat-quad): the Keep Off the Grass board Ashby pulled up so that Tripp could park on the lawn, the empty post
it came off, and the M6's tyre marks across the grass. Small meshes in the courtyard's car format (../courtyard/src/car_export.py: 14 bytes a vertex,
then the indices), so the quad draws them like its parked cars. Axes as the cars': x right, y forward, z up; heights are built in. Nothing is written to disk."""
import struct
from PIL import Image, ImageDraw, ImageFont

def pack(V, I):
    """V: (position, normal, rgba with alpha the shader's kind); I: triangles"""
    out = bytearray()
    for p, n, c in V:
        out += struct.pack('<3h3bB4B', *(max(-32767, min(32767, round(v * 9000))) for v in p), *(max(-127, min(127, round(v * 126))) for v in n), 0, *c)
    out += struct.pack('<%dI' % len(I), *I)
    mn = [round(min(v[0][i] for v in V), 3) for i in range(3)]; mx = [round(max(v[0][i] for v in V), 3) for i in range(3)]
    return {'verts': len(V), 'opaque': [0, len(I)], 'glass': [len(I), 0], 'min': mn, 'max': mx}, bytes(out)

def box(V, I, x0, y0, z0, x1, y1, z1, c):
    for n, q in (((1, 0, 0), [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)]), ((-1, 0, 0), [(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)]),
                 ((0, 1, 0), [(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)]), ((0, -1, 0), [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]),
                 ((0, 0, 1), [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]), ((0, 0, -1), [(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)])):
        b = len(V); V += [(p, n, c) for p in q]; I += [b, b + 1, b + 2, b, b + 2, b + 3]

WHITE, GREEN, WOOD, IRON = (226, 224, 214, 1), (22, 74, 40, 1), (52, 70, 46, 1), (40, 40, 40, 3)

def board():
    """the board, held in front of him: its face toward +y, its foot 0.6 m up. KEEP OFF / THE GRASS in green on white, with a green edge"""
    W, H, T, Z = .58, .36, .022, .60
    V, I = [], []
    box(V, I, -W / 2, -T / 2, Z, W / 2, T / 2, Z + H, WHITE)
    e = .022
    for x0, z0, x1, z1 in ((-W / 2, Z, W / 2, Z + e), (-W / 2, Z + H - e, W / 2, Z + H), (-W / 2, Z, -W / 2 + e, Z + H), (W / 2 - e, Z, W / 2, Z + H)):
        box(V, I, x0, T / 2, z0, x1, T / 2 + .003, z1, GREEN)
    f = ImageFont.load_default_imagefont(); im = Image.new('L', (64, 26), 255); d = ImageDraw.Draw(im)
    for row, s in enumerate(('KEEP OFF', 'THE GRASS')):
        w = d.textlength(s, font=f); d.text(((64 - w) / 2, 1 + row * 12), s, font=f, fill=0)
    px = (W - 2 * e - .03) / 64
    for j in range(26):
        i = 0
        while i < 64:
            if im.getpixel((i, j)) < 128:
                k = i
                while k < 64 and im.getpixel((k, j)) < 128: k += 1
                x0 = 32 * px - k * px; z1 = Z + H - e - .02 - j * px
                box(V, I, x0, T / 2, z1 - px, x0 + (k - i) * px, T / 2 + .004, z1, GREEN); i = k
            else: i += 1
    return pack(V, I)

def post():
    """the post the board came off: a green stake with the two empty brackets at the top"""
    V, I = [], []
    box(V, I, -.025, -.025, -.05, .025, .025, .92, WOOD)
    for z in (.62, .86): box(V, I, -.05, .025, z, .05, .045, z + .03, IRON)
    return pack(V, I)

def marks():
    """two tyre tracks, 3.2 m of them, a little darker than the grass and pressed flat; laid end to end along the way the car came"""
    V, I = [], []
    for x in (-.78, .78):
        b = len(V); c = (44, 60, 24, 1)
        for p in ((x - .11, -1.6, .012), (x + .11, -1.6, .012), (x + .11, 1.6, .012), (x - .11, 1.6, .012)): V.append((p, (0, 0, 1), c))
        I += [b, b + 1, b + 2, b, b + 2, b + 3]
    return pack(V, I)

def quad_props():
    return {'board': board(), 'post': post(), 'marks': marks()}

if __name__ == '__main__':
    for k, (i, b) in quad_props().items(): print(k, i, len(b))
