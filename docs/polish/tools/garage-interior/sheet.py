# python3 sheet.py out.jpg cols width img... : contact sheet with file names
import sys
from PIL import Image, ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs];h=int(w*ims[0].height/ims[0].width)
S=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*h),(0,0,0));d=ImageDraw.Draw(S)
for i,(f,im) in enumerate(zip(fs,ims)):
    x,y=(i%cols)*w,(i//cols)*h;S.paste(im.resize((w,h)),(x,y));d.rectangle([x,y,x+len(f.split('/')[-1])*6+6,y+12],fill=(0,0,0));d.text((x+3,y+1),f.split('/')[-1],fill=(255,255,0))
S.save(out,quality=85)
