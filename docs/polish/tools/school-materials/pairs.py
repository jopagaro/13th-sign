"""pairs.py <before-prefix> <after-prefix> <out.jpg> [names...]: before | after side by side, one row per view, labelled"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
D = Path(__file__).resolve().parents[2] / "shots" / 'school-materials'
b, a, out = sys.argv[1:4]
names = sys.argv[4:] or sorted({p.stem[len(a):] for p in D.glob(a + '*.jpg')})
W = 640; rows = []
for n in names:
    pa, pb = D / (b + n + '.jpg'), D / (a + n + '.jpg')
    if not (pa.exists() and pb.exists()): continue
    ims = [Image.open(p).convert('RGB').resize((W, W * 9 // 16)) for p in (pa, pb)]
    r = Image.new('RGB', (W * 2 + 6, W * 9 // 16 + 18), (18, 18, 18)); d = ImageDraw.Draw(r)
    for i, im in enumerate(ims): r.paste(im, (i * (W + 6), 18)); d.text((i * (W + 6) + 4, 3), ('before ' if i == 0 else 'now ') + n, fill=(230, 220, 190))
    rows.append(r)
S = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)), (18, 18, 18)); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height
S.save(D / out, quality=84); print('wrote', D / out, len(rows))
