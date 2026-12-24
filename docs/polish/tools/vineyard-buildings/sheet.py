# python3 sheet.py out.jpg cols img1 img2 ... : a contact sheet, each image at 640x360 with its name
import sys
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W, H = 640, 360
rows = (len(files) + cols - 1) // cols
S = Image.new('RGB', (W * cols, (H + 18) * rows), (20, 20, 20))
d = ImageDraw.Draw(S)
for i, f in enumerate(files):
    try: im = Image.open(f).convert('RGB').resize((W, H))
    except Exception as e: continue
    x, y = (i % cols) * W, (i // cols) * (H + 18)
    S.paste(im, (x, y + 18)); d.text((x + 4, y + 3), f.split('/')[-1], fill=(230, 230, 230))
S.save(out, quality=82)
