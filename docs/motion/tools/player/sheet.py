# python3 sheet.py out.jpg cols w files...  : contact sheet with file names
import sys,os
from PIL import Image,ImageDraw
out,cols,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);files=sys.argv[4:];H=W*9//16
rows=(len(files)+cols-1)//cols;im=Image.new('RGB',(W*cols,H*rows));d=ImageDraw.Draw(im)
for i,f in enumerate(files):
  t=Image.open(f).convert('RGB').resize((W,H));x,y=(i%cols)*W,(i//cols)*H;im.paste(t,(x,y));d.rectangle([x,y,x+150,y+12],fill='black');d.text((x+2,y+1),os.path.basename(f)[:-4],fill='yellow')
im.save(out,quality=82)
