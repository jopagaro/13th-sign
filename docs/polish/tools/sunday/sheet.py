# python3 sheet.py out.jpg cols img... : contact sheet with labels, each tile 640x360
import sys
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W,H=640,360; rows=(len(files)+cols-1)//cols
S=Image.new('RGB',(W*cols,H*rows),'black'); d=ImageDraw.Draw(S)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGB').resize((W,H)); x,y=(i%cols)*W,(i//cols)*H; S.paste(im,(x,y))
    lab=f.split('/')[-1]; d.rectangle([x,y,x+8*len(lab)+8,y+16],fill='black'); d.text((x+4,y+2),lab,fill='yellow')
S.save(out,quality=85)
