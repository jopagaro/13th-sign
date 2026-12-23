# python3 sheet.py out.jpg cols img1 img2 ...  -> labelled contact sheet, each tile 640x360
import sys
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W, H = 640, 360
rows = (len(files) + cols - 1) // cols
im = Image.new('RGB', (W * cols, H * rows), 'black')
d = ImageDraw.Draw(im)
for i, f in enumerate(files):
    t = Image.open(f).convert('RGB').resize((W, H))
    x, y = (i % cols) * W, (i // cols) * H
    im.paste(t, (x, y))
    name = f.split('/')[-1]
    d.rectangle([x, y, x + 8 * len(name) + 8, y + 16], fill='black')
    d.text((x + 4, y + 2), name, fill='yellow')
im.save(out, quality=85)
