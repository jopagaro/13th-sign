"""transitions fork: <ID>-match-before-now.jpg, A's last picture and B's first picture side by side, before and now. python3 sheet.py <ID> <title> <dir of caps> [note]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ID, title, d = sys.argv[1], sys.argv[2], Path(sys.argv[3]); note = sys.argv[4] if len(sys.argv) > 4 else ''
out = Path(__file__).resolve().parents[3] / 'shots/transitions' / f'{ID}-match-before-now.jpg'
try: FB = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 22); F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 17)
except Exception: FB = F = ImageFont.load_default()
W, H = 640, 360
s = Image.new('RGB', (2 * W + 30, 90 + 2 * (H + 40)), (12, 14, 20)); g = ImageDraw.Draw(s)
g.text((10, 10), f'{ID}  {title}', font=FB, fill=(240, 220, 170)); g.text((10, 42), note or "headless Chrome; A played to its own end; B's first picture at release, the held picture hidden", font=F, fill=(190, 190, 190))
for r, k in enumerate(('before', 'now')):
    y = 80 + r * (H + 40); g.text((10, y), k.upper() + ':  A, its last picture (the held picture)          B, its first picture', font=F, fill=(220, 220, 220))
    for c, sfx in enumerate(('A', 'B')):
        s.paste(Image.open(d / f'{ID}-{k}-{sfx}.jpg').convert('RGB').resize((W, H)), (10 + c * (W + 10), y + 26))
s.save(out, quality=86); print(out)
