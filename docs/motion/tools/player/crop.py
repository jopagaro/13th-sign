# python3 crop.py out.jpg cols x0 y0 x1 y1 scale files... : crop the same box out of each frame and tile them, labelled
import sys,os
from PIL import Image,ImageDraw
out,cols=sys.argv[1],int(sys.argv[2]);x0,y0,x1,y1=map(int,sys.argv[3:7]);sc=float(sys.argv[7]);files=sys.argv[8:];W,H=int((x1-x0)*sc),int((y1-y0)*sc)
rows=(len(files)+cols-1)//cols;im=Image.new('RGB',(W*cols,H*rows));d=ImageDraw.Draw(im)
for i,f in enumerate(files):
  t=Image.open(f).convert('RGB').crop((x0,y0,x1,y1)).resize((W,H));x,y=(i%cols)*W,(i//cols)*H;im.paste(t,(x,y));d.rectangle([x,y,x+120,y+12],fill='black');d.text((x+2,y+1),os.path.basename(f)[:-4],fill='yellow')
im.save(out,quality=82)
