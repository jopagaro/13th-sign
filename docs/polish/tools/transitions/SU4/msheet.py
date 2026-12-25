"""transitions (SU4/SA10 fork): <ID>-match-before-now.jpg: A's last frame and B's first frame side by side, before and now (headless Chrome).
python3 -B msheet.py <ID> <dir with before-A-last.jpg before-B-first.jpg now-A-last.jpg now-B-first.jpg> <title> <verdict now>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
idn, d, title, verdict = sys.argv[1], Path(sys.argv[2]), sys.argv[3], sys.argv[4]
out = Path(__file__).resolve().parents[3] / 'shots/transitions' / f'{idn}-match-before-now.jpg'
try: FB = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 22); F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 17)
except Exception: FB = F = ImageFont.load_default()
W, H, P = 640, 360, 16
s = Image.new('RGB', (2 * W + 3 * P, 2 * H + 4 * P + 70), (12, 14, 20)); g = ImageDraw.Draw(s)
g.text((P, 10), f'{idn}  {title}', font=FB, fill=(240, 220, 170))
for row, (k, lab) in enumerate([('before', 'BEFORE'), ('now', 'NOW: ' + verdict)]):
    y = 48 + row * (H + 2 * P + 12)
    g.text((P, y), lab, font=F, fill=(220, 220, 220))
    for col, (f, cap) in enumerate([('A-last', "A's last frame (the picture it hands over)"), ('B-first', "B's first frame (at release)")]):
        p = d / f'{k}-{f}.jpg'
        if not p.exists(): p = d / f'{k}-{f}.png'
        im = Image.open(p).convert('RGB').resize((W, H)); x = P + col * (W + P); s.paste(im, (x, y + 24))
        g.text((x + 8, y + 30), cap, font=F, fill=(255, 235, 150))
s.save(out, quality=88); print(out)
