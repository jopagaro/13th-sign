# contact sheet: python3 sheet.py DIR [cols] [step] [crop x0,y0,x1,y1]  -> DIR.jpg (numbered frames)
import sys,glob,os
from PIL import Image,ImageDraw
d=sys.argv[1].rstrip('/');cols=int(sys.argv[2]) if len(sys.argv)>2 else 6;step=int(sys.argv[3]) if len(sys.argv)>3 else 1
crop=tuple(map(int,sys.argv[4].split(','))) if len(sys.argv)>4 else None
fs=sorted(glob.glob(d+'/*.jpg'))[::step];ims=[Image.open(f).convert('RGB') for f in fs]
if crop:ims=[i.crop(crop) for i in ims]
w,h=ims[0].size;s=min(1,1920/(w*cols));W,H=int(w*s),int(h*s);rows=(len(ims)+cols-1)//cols
out=Image.new('RGB',(W*cols,H*rows));dr=ImageDraw.Draw(out)
for i,(f,im) in enumerate(zip(fs,ims)):x,y=(i%cols)*W,(i//cols)*H;out.paste(im.resize((W,H)),(x,y));dr.text((x+3,y+2),os.path.basename(f)[:-4],fill='yellow')
out.save(d+'.jpg',quality=82);print(d+'.jpg',out.size)
