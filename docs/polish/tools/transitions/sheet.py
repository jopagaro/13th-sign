"""transitions: a before/now sheet of one join from two WebKit recordings (wkjoin.sh ... <rec folder>).
python3 -B sheet.py <out.jpg> <title> <before folder> <before caption> <now folder> <now caption>
Each row: A's last picture, the picture 1 s after the hand-off (held still, or the next scene), and the next scene's first picture fully shown."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, bdir, bcap, ndir, ncap = sys.argv[1:7]
try: F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 15); FB = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 18)
except Exception: F = FB = ImageFont.load_default()
def frames(d):
    rows = [l.split() for l in open(d + '/frames.txt') if l.strip()]
    rows = [(r[0], int(r[1]), [float(x) for x in r[2].split(',')]) for r in rows]
    # the hand-off: the first frame with two views; shown: the first frame back to one view after it
    two = next((i for i, r in enumerate(rows) if len(r[2]) > 1), None)
    if two is None: return None
    blend = next((i for i in range(two, len(rows)) if len(rows[i][2]) > 1 and rows[i][2][-1] < .98), None)
    shown = next((i for i in range(blend or two, len(rows)) if len(rows[i][2]) == 1), len(rows) - 1)
    last = max(0, two - 1); mid = min(len(rows) - 1, next((i for i in range(two, len(rows)) if rows[i][1] - rows[two][1] >= 1000), shown))
    return [(d + '/' + rows[i][0], '%+.1f s' % ((rows[i][1] - rows[two][1]) / 1000)) for i in (last, mid, shown)], (rows[shown][1] - rows[two][1]) / 1000
W, H = 420, 236
sheet = Image.new('RGB', (W * 3 + 40, 60 + 2 * (H + 54)), (12, 14, 20)); d = ImageDraw.Draw(sheet)
d.text((20, 18), title, font=FB, fill=(240, 220, 170))
for row, (folder, cap) in enumerate(((bdir, bcap), (ndir, ncap))):
    got = frames(folder); y = 60 + row * (H + 54)
    if not got: d.text((20, y + 20), cap + ': no hand-off recorded', font=F, fill=(255, 120, 120)); continue
    pics, wait = got
    d.text((20, y), '%s  (hand-off to the next scene fully shown: %.1f s)' % (cap, wait), font=F, fill=(230, 230, 230))
    for i, (p, t) in enumerate(pics):
        im = Image.open(p).resize((W - 10, H - 10)); sheet.paste(im, (20 + i * W, y + 22))
        d.text((26 + i * W, y + 26), ['last picture of A', '1 s after the hand-off', 'B fully shown'][i] + '  ' + t, font=F, fill=(255, 235, 120))
sheet.save(out, quality=88); print(out)
