"""Frame strips: python3 sheet.py OUT.jpg COLS 'glob' ['glob' ...]  each glob one block of rows (frames in name order), frames at 480x270."""
import sys,glob
from PIL import Image,ImageDraw
out,cols,*pats=sys.argv[1:];cols=int(cols);W,H=480,270
rows=[]
for p in pats:
    fs=sorted(glob.glob(p))
    for i in range(0,len(fs),cols):rows.append(fs[i:i+cols])
im=Image.new('RGB',(W*cols,H*len(rows)),(0,0,0));d=ImageDraw.Draw(im)
for r,row in enumerate(rows):
    for c,f in enumerate(row):
        im.paste(Image.open(f).convert('RGB').resize((W,H)),(c*W,r*H));d.text((c*W+6,r*H+4),f.split('/')[-1][:-4],fill=(255,255,0))
im.save(out,quality=85);print(out,im.size)
