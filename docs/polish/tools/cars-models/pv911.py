"""911 preview sheets: python3 pv911.py <folder with parts.json+3d.dat> <out prefix>"""
import sys, os
sys.path.insert(0, '/Users/johnpaulroche/coding projects/Racing/wt-master/cars/tools')
import preview
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
skip = tuple([15] + list(range(20, 94)))   # driver and everything past the car; Club leather drawn separately
skip_nc = tuple(range(20, 94))
full = preview.gather(os.path.join(src, 'parts.json'), os.path.join(src, '3d.dat'), 0, skip_nc)
preview.sheet(full, ['side', 'front34', 'rear34', 'rear'], 800, 'body').save(out + '-body.png')
W = (800, 560)
sh = []
sh.append(preview.render(full, (62, 4, .30), W, at=[.69, 1.106, .33], title='front wheel'))
sh.append(preview.render(full, (-118, 8, .30), W, at=[-.71, -1.165, .33], title='rear wheel, left'))
sh.append(preview.render(full, (25, 10, .45), W, at=[.6, 1.9, .55], title='head lamp, bonnet'))
sh.append(preview.render(full, (160, 12, .45), W, at=[-.45, -2.05, .45], title='tail, exhaust'))
sh.append(preview.render(full, (68, 22, .40), W, at=[.85, .30, .80], title='mirror, handle'))
sh.append(preview.render(full, (180, 30, .42), W, at=[0, -.2, .85], title='cabin through rear glass'))
sh.append(preview.render(full, (0, 18, .42), W, at=[-.2, .25, .85], title='cabin through screen'))
sh.append(preview.render(full, (90, 60, .55), W, at=[0, 1.3, .75], title='bonnet shut lines'))
img = Image.new('RGB', (W[0] * 2, W[1] * 4), 'white')
for i, im in enumerate(sh): img.paste(im, ((i % 2) * W[0], (i // 2) * W[1]))
img.save(out + '-detail.png'); print(out)
