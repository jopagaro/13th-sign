"""transitions: docs/polish/shots/transitions/sheet.jpg: the four before/now sheets of the joins the user named, with the wait table's headline."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
D = Path(__file__).resolve().parents[2] / 'shots/transitions'
try: FB = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 26); F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 19)
except Exception: FB = F = ImageFont.load_default()
ims = [Image.open(D / f'{i}-before-now.jpg') for i in ('FR5', 'FR2', 'FR8', 'SU4')]
w = max(i.width for i in ims); h = sum(i.height for i in ims) + 150
s = Image.new('RGB', (w, h), (12, 14, 20)); d = ImageDraw.Draw(s)
d.text((20, 16), 'Joins without the wait (Mac app): the next scene is opened ahead and parked, then shown in about 0.4 s', font=FB, fill=(240, 220, 170))
d.text((20, 56), 'All 29 joins of the weekend, WebKit, from the end of a step to the next scene fully shown: before median 5.9 s (2.5 to 11 s), now 0.38 to 0.78 s (median 0.44 s).', font=F, fill=(220, 220, 220))
d.text((20, 84), 'Top row of each: before (the held picture while the page loads). Bottom: now. Recording slows both; clean numbers: transitions-inventory.md', font=F, fill=(180, 180, 180))
y = 130
for im in ims: s.paste(im, (0, y)); y += im.height
s.save(D / 'sheet.jpg', quality=86); print(D / 'sheet.jpg')
