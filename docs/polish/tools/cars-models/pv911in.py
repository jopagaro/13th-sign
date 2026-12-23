"""911 cabin without its roof: python3 pv911in.py <folder> <out.png>"""
import sys, os
sys.path.insert(0, '/Users/johnpaulroche/coding projects/Racing/wt-master/cars/tools')
import preview
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
d = preview.gather(os.path.join(src, 'parts.json'), os.path.join(src, '3d.dat'), 0, tuple([11] + list(range(20, 94))))
W = (800, 560); sh = []
sh.append(preview.render(d, (180, 35, .45), W, at=[0, .3, .75], title='dash from the back seat'))
sh.append(preview.render(d, (0, 50, .55), W, at=[0, -.5, .7], title='seats from ahead'))
sh.append(preview.render(d, (90, 70, .7), W, at=[0, -.3, .7], title='cabin from above'))
sh.append(preview.render(d, (-120, 25, .4), W, at=[.55, -.1, .6], title='right door card'))
img = Image.new('RGB', (W[0] * 2, W[1] * 2), 'white')
for i, im in enumerate(sh): img.paste(im, ((i % 2) * W[0], (i // 2) * W[1]))
img.save(out); print(out)
